import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { createWorker } from 'tesseract.js';
import { isGeminiConfigured, serverConfig } from '../config/env.ts';
import type { SupportedLanguage } from '../../src/shared/rukoTypes.ts';

export type AllowedImageMime = 'image/png' | 'image/jpeg' | 'image/webp';

export interface ImageIntegrityCheck {
  valid: boolean;
  mimeType: AllowedImageMime | null;
  width?: number;
  height?: number;
  isLowResolution?: boolean;
  errorReason?: string;
}

export interface OcrExtractionOutcome {
  ok: boolean;
  extractedText: string;
  ocrSource: 'tesseract_and_gemini' | 'tesseract_only' | 'gemini_vision_fallback' | null;
  notes: string[];
  errorCode?: 'invalid_image' | 'ocr_failed' | 'no_readable_text' | 'unsupported_language';
  errorMessage?: string;
}

const OCR_TEMP_DIR = path.resolve(os.tmpdir(), 'ruko-ocr-temp');
const TEMP_FILE_RETENTION_MS = 5 * 60 * 1000;

export function inspectImageIntegrity(
  buffer: Buffer,
  claimedMime: string,
): ImageIntegrityCheck {
  if (buffer.length < 24) {
    return {
      valid: false,
      mimeType: null,
      errorReason: 'Image file is truncated or empty.',
    };
  }

  // PNG: signature + IHDR chunk dimensions
  if (
    claimedMime === 'image/png' &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    if (buffer.subarray(12, 16).toString('ascii') !== 'IHDR') {
      return { valid: false, mimeType: null, errorReason: 'Corrupt PNG header.' };
    }
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    if (width <= 0 || height <= 0 || width > 12000 || height > 12000) {
      return { valid: false, mimeType: null, errorReason: 'Invalid PNG image dimensions.' };
    }
    return {
      valid: true,
      mimeType: 'image/png',
      width,
      height,
      isLowResolution: width < 240 || height < 240,
    };
  }

  // JPEG: SOI (FF D8) + SOF marker parsing for width/height & EOF check
  if (
    (claimedMime === 'image/jpeg' || claimedMime === 'image/jpg') &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    let offset = 2;
    let width = 0;
    let height = 0;
    while (offset + 4 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
        offset += 2;
        continue;
      }
      const segLen = buffer.readUInt16BE(offset + 2);
      if (segLen < 2 || offset + 2 + segLen > buffer.length) {
        return { valid: false, mimeType: null, errorReason: 'Corrupt JPEG segment.' };
      }
      // SOF0 (C0), SOF1 (C1), SOF2 (C2)
      if ((marker === 0xc0 || marker === 0xc1 || marker === 0xc2) && segLen >= 7) {
        height = buffer.readUInt16BE(offset + 5);
        width = buffer.readUInt16BE(offset + 7);
        break;
      }
      offset += 2 + segLen;
    }

    if (width <= 0 || height <= 0 || width > 12000 || height > 12000) {
      // Allow valid JPEG without parsed SOF if EOI exists, or reject clearly corrupt files
      const hasValidTail = buffer.length > 64;
      if (!hasValidTail) {
        return { valid: false, mimeType: null, errorReason: 'Corrupt or truncated JPEG file.' };
      }
      return { valid: true, mimeType: 'image/jpeg', isLowResolution: false };
    }

    return {
      valid: true,
      mimeType: 'image/jpeg',
      width,
      height,
      isLowResolution: width < 240 || height < 240,
    };
  }

  // WebP: RIFF....WEBP
  if (
    claimedMime === 'image/webp' &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    const chunkHeader = buffer.subarray(12, 16).toString('ascii');
    let width = 0;
    let height = 0;
    if (chunkHeader === 'VP8X' && buffer.length >= 30) {
      width = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
      height = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
    }
    return {
      valid: true,
      mimeType: 'image/webp',
      width: width || undefined,
      height: height || undefined,
      isLowResolution: Boolean(width && height && (width < 240 || height < 240)),
    };
  }

  return {
    valid: false,
    mimeType: null,
    errorReason: 'The uploaded file is corrupted or does not match PNG, JPEG, or WebP format.',
  };
}

export function validateImageMagicBytes(
  buffer: Buffer,
  claimedMime: string,
): AllowedImageMime | null {
  return inspectImageIntegrity(buffer, claimedMime).mimeType;
}

async function sweepStaleTempFiles(): Promise<void> {
  try {
    await fs.mkdir(OCR_TEMP_DIR, { recursive: true });
    const entries = await fs.readdir(OCR_TEMP_DIR);
    const now = Date.now();
    for (const entry of entries) {
      const target = path.resolve(OCR_TEMP_DIR, entry);
      if (!target.startsWith(OCR_TEMP_DIR + path.sep)) continue;
      const stat = await fs.stat(target).catch(() => null);
      if (stat && now - stat.mtimeMs > TEMP_FILE_RETENTION_MS) {
        await fs.unlink(target).catch(() => {});
      }
    }
  } catch {
    // Non-fatal temp cleanup sweep
  }
}

async function writeScopedTempImage(buffer: Buffer, mimeType: AllowedImageMime): Promise<string> {
  await fs.mkdir(OCR_TEMP_DIR, { recursive: true });
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.resolve(OCR_TEMP_DIR, filename);
  if (!fullPath.startsWith(OCR_TEMP_DIR + path.sep)) {
    throw new Error('Invalid temporary image path.');
  }
  await fs.writeFile(fullPath, buffer);
  return fullPath;
}

async function runTesseractExtraction(
  tempImagePath: string,
  language: SupportedLanguage,
): Promise<{ text: string; confidence: number; error?: string }> {
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  const langCodes =
    language === 'hi'
      ? ['eng', 'hin']
      : language === 'ta'
        ? ['eng', 'tam']
        : ['eng'];

  try {
    worker = await createWorker(langCodes);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Tesseract OCR timed out.')), 14000),
    );
    const recognizePromise = worker.recognize(tempImagePath);
    const result = await Promise.race([recognizePromise, timeoutPromise]);
    return {
      text: (result.data.text || '').trim(),
      confidence: Number(result.data.confidence ?? 0),
    };
  } catch (err) {
    // Fallback to English-only Tesseract if regional traineddata could not be loaded
    if (langCodes.length > 1) {
      if (worker) {
        await worker.terminate().catch(() => {});
        worker = null;
      }
      try {
        worker = await createWorker('eng');
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Tesseract OCR timed out.')), 10000),
        );
        const result = await Promise.race([worker.recognize(tempImagePath), timeoutPromise]);
        return {
          text: (result.data.text || '').trim(),
          confidence: Number(result.data.confidence ?? 0),
          error: `Regional OCR language pack (${langCodes.join('+')}) fell back to English + multimodal OCR.`,
        };
      } catch (innerErr) {
        return {
          text: '',
          confidence: 0,
          error: innerErr instanceof Error ? innerErr.message : 'Tesseract OCR failed.',
        };
      }
    }
    return {
      text: '',
      confidence: 0,
      error: err instanceof Error ? err.message : 'Tesseract OCR failed.',
    };
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
}

async function runGeminiScreenshotVerification(params: {
  buffer: Buffer;
  mimeType: AllowedImageMime;
  tesseractText: string;
}): Promise<{ text: string; error?: string }> {
  if (!isGeminiConfigured()) {
    return { text: '', error: 'Gemini API key is not configured on the server.' };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: serverConfig.geminiApiKey,
      httpOptions: { timeout: 12000, headers: { 'User-Agent': 'aistudio-build' } },
    });

    const prompt = [
      'Transcribe all visible text from this screenshot accurately (including English, Hindi, Tamil, and visible URLs/links).',
      'Handle multiple lines in reading order. Do NOT fabricate, guess missing words, or add commentary.',
      'If the image is completely blurry or contains no legible text, return an empty string "".',
      'If any numeric OTP, PIN, or full bank/Aadhaar number is visible, mask only those digits as [REDACTED-CODE].',
      params.tesseractText
        ? `Draft OCR pass extracted:\n${params.tesseractText}`
        : 'No draft OCR text was extracted; transcribe directly if legible.',
    ].join('\n\n');

    const interactionPromise = ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: params.mimeType,
          data: params.buffer.toString('base64'),
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            extractedText: {
              type: 'string',
              description:
                'Exact visible text transcribed from the screenshot, or empty string if blurry/unreadable.',
            },
          },
          required: ['extractedText'],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Multimodal OCR verification timed out.')), 12000),
    );

    const interaction = await Promise.race([interactionPromise, timeoutPromise]);
    const raw = interaction.output_text?.trim();
    if (!raw) {
      return { text: '', error: 'Multimodal verification returned an empty response.' };
    }
    const parsed = JSON.parse(raw) as { extractedText?: string };
    return { text: (parsed.extractedText || '').trim() };
  } catch (err) {
    return {
      text: '',
      error: err instanceof Error ? err.message : 'Multimodal screenshot verification failed.',
    };
  }
}

function hasReadableWords(text: string): boolean {
  const tokens = text.match(/[\p{L}\p{N}]{2,}/gu);
  return Boolean(tokens && tokens.length >= 2);
}

export async function extractTextFromScreenshot(
  buffer: Buffer,
  claimedMime: string,
  language: SupportedLanguage = 'en',
): Promise<OcrExtractionOutcome> {
  const integrity = inspectImageIntegrity(buffer, claimedMime);
  if (!integrity.valid || !integrity.mimeType) {
    return {
      ok: false,
      extractedText: '',
      ocrSource: null,
      notes: [],
      errorCode: 'invalid_image',
      errorMessage:
        integrity.errorReason ||
        'The uploaded file is corrupt or not a valid PNG, JPEG, or WebP image.',
    };
  }

  const notes: string[] = [];
  if (integrity.isLowResolution && integrity.width && integrity.height) {
    notes.push(
      `Low-resolution image detected (${integrity.width}×${integrity.height}px); small text may be harder to read accurately.`,
    );
  }

  await sweepStaleTempFiles();
  let tempPath: string | null = null;

  try {
    tempPath = await writeScopedTempImage(buffer, integrity.mimeType);
    const tesseractOutcome = await runTesseractExtraction(tempPath, language);
    if (tesseractOutcome.error) {
      notes.push(tesseractOutcome.error);
    }
    if (tesseractOutcome.text && tesseractOutcome.confidence > 0 && tesseractOutcome.confidence < 35) {
      notes.push(
        'Initial OCR reported low text clarity (possible blur or compression). Please verify the extracted preview.',
      );
    }

    const geminiOutcome = await runGeminiScreenshotVerification({
      buffer,
      mimeType: integrity.mimeType,
      tesseractText: tesseractOutcome.text,
    });
    if (geminiOutcome.error) {
      notes.push(`Multimodal OCR verification unavailable (${geminiOutcome.error}).`);
    }

    const tesseractReadable = hasReadableWords(tesseractOutcome.text);
    const geminiReadable = hasReadableWords(geminiOutcome.text);

    if (tesseractReadable && geminiReadable) {
      return {
        ok: true,
        extractedText: geminiOutcome.text,
        ocrSource: 'tesseract_and_gemini',
        notes,
      };
    }

    if (geminiReadable) {
      return {
        ok: true,
        extractedText: geminiOutcome.text,
        ocrSource: 'gemini_vision_fallback',
        notes,
      };
    }

    if (tesseractReadable) {
      return {
        ok: true,
        extractedText: tesseractOutcome.text,
        ocrSource: 'tesseract_only',
        notes,
      };
    }

    const bothFailed = Boolean(tesseractOutcome.error && geminiOutcome.error);
    return {
      ok: false,
      extractedText: '',
      ocrSource: null,
      notes,
      errorCode: bothFailed ? 'ocr_failed' : 'no_readable_text',
      errorMessage: bothFailed
        ? 'Screenshot OCR could not extract text right now. Please upload a clearer image or paste the message manually in the Message tab.'
        : 'No readable text was found (the screenshot may be blurry, too low-resolution, or blank). Please upload a clearer screenshot or paste the message manually.',
    };
  } finally {
    if (tempPath) {
      await fs.unlink(tempPath).catch(() => {});
    }
  }
}
