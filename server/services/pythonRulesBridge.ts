import { spawn } from 'node:child_process';
import path from 'node:path';
import type { RiskSignalLevel, TacticFinding } from '../../src/shared/rukoTypes.ts';
import { runDeterministicTacticRules } from './deterministicRules.ts';

export interface PythonRuleEngineOutput {
  engine: 'python' | 'typescript_fallback';
  assessmentLevel: RiskSignalLevel;
  lockMinimumLevel: RiskSignalLevel;
  tactics: TacticFinding[];
  highRiskRequests: string[];
  suspiciousCombinations: string[];
  promptInjectionDetected: boolean;
  errorNote?: string;
}

const SCRIPT_PATH = path.resolve(process.cwd(), 'server', 'python', 'ruko_rules_engine.py');

export async function runPythonRulesEngine(params: {
  text: string;
  urlFlags: string[];
  credentialKinds: string[];
}): Promise<PythonRuleEngineOutput> {
  try {
    const rawStdout = await new Promise<string>((resolve, reject) => {
      const child = spawn('python3', [SCRIPT_PATH], {
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: false,
      });

      let stdout = '';
      let stderr = '';
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error('Python rule engine timed out.'));
      }, 5000);

      child.stdout.on('data', (chunk: Buffer) => {
        stdout += chunk.toString('utf8');
      });
      child.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString('utf8');
      });
      child.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
      child.on('close', (code) => {
        clearTimeout(timer);
        if (code !== 0) {
          reject(new Error(stderr.trim() || `Python rule engine exited with code ${code}.`));
          return;
        }
        resolve(stdout);
      });

      child.stdin.write(
        JSON.stringify({
          text: params.text,
          url_flags: params.urlFlags,
          credential_kinds: params.credentialKinds,
        }),
      );
      child.stdin.end();
    });

    const parsed = JSON.parse(rawStdout) as {
      assessment_level?: RiskSignalLevel;
      lock_minimum_level?: RiskSignalLevel;
      tactics?: TacticFinding[];
      high_risk_requests?: string[];
      suspicious_combinations?: string[];
      prompt_injection_detected?: boolean;
    };

    return {
      engine: 'python',
      assessmentLevel: parsed.assessment_level || 'no_strong_indicators_detected',
      lockMinimumLevel: parsed.lock_minimum_level || 'no_strong_indicators_detected',
      tactics: Array.isArray(parsed.tactics) ? parsed.tactics : [],
      highRiskRequests: Array.isArray(parsed.high_risk_requests)
        ? parsed.high_risk_requests
        : [],
      suspiciousCombinations: Array.isArray(parsed.suspicious_combinations)
        ? parsed.suspicious_combinations
        : [],
      promptInjectionDetected: Boolean(parsed.prompt_injection_detected),
    };
  } catch (err) {
    const fallbackTactics = runDeterministicTacticRules(params.text);
    const level: RiskSignalLevel =
      fallbackTactics.length >= 2
        ? 'suspicious_indicators_detected'
        : fallbackTactics.length === 1 || params.urlFlags.length > 0
          ? 'potentially_risky'
          : 'no_strong_indicators_detected';

    return {
      engine: 'typescript_fallback',
      assessmentLevel: level,
      lockMinimumLevel: level,
      tactics: fallbackTactics,
      highRiskRequests: [],
      suspiciousCombinations: [],
      promptInjectionDetected: false,
      errorNote:
        err instanceof Error
          ? `Python rules worker fallback used (${err.message}).`
          : 'Python rules worker fallback used.',
    };
  }
}
