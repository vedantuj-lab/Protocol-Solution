import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  dbPath: string;
  geminiApiKey: string;
  urlIntelApiKey: string;
  appUrl: string;
  corsOrigins: string[];
  sessionTtlHours: number;
}

function parseCorsOrigins(): string[] {
  const origins = new Set<string>();
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    origins.add(appUrl.replace(/\/+$/, ''));
  }

  const rawCors = (process.env.RUKO_CORS_ORIGINS || '').trim();
  if (rawCors) {
    for (const part of rawCors.split(',')) {
      const cleaned = part.trim().replace(/\/+$/, '');
      if (cleaned) origins.add(cleaned);
    }
  }

  if ((process.env.NODE_ENV || 'development') !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return Array.from(origins);
}

const rawTtl = Number(process.env.RUKO_SESSION_TTL_HOURS);
const sessionTtlHours =
  Number.isFinite(rawTtl) && rawTtl >= 1 && rawTtl <= 168 ? Math.floor(rawTtl) : 24;

export const serverConfig: ServerConfig = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath: path.resolve(process.cwd(), process.env.RUKO_DB_PATH || './data/ruko.db'),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  urlIntelApiKey: (process.env.URL_INTEL_API_KEY || '').trim(),
  appUrl: (process.env.APP_URL || '').trim(),
  corsOrigins: parseCorsOrigins(),
  sessionTtlHours,
};

export function isGeminiConfigured(): boolean {
  return (
    serverConfig.geminiApiKey.length > 0 &&
    serverConfig.geminiApiKey !== 'MY_GEMINI_API_KEY'
  );
}

export function isUrlIntelConfigured(): boolean {
  return serverConfig.urlIntelApiKey.length > 0;
}
