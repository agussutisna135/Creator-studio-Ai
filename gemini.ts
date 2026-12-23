import { GoogleGenAI } from '@google/genai';
import { ALLOWED_MODELS, type AiConfig } from './store.ts';

let sharedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

export function getGeminiApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  if (!key || key === 'MY_GEMINI_API_KEY') return '';
  return key;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey().length > 0;
}

function getClient(): GoogleGenAI | null {
  const key = getGeminiApiKey();
  if (!key) return null;
  if (!sharedClient || cachedApiKey !== key) {
    cachedApiKey = key;
    sharedClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedClient;
}

function resolveModel(requested?: string): AiConfig['model'] {
  if (requested && (ALLOWED_MODELS as ReadonlyArray<string>).includes(requested)) {
    return requested as AiConfig['model'];
  }
  return 'gemini-helium';
}

export interface GenerateTextParams {
  prompt: string;
  systemInstruction?: string;
  model?: AiConfig['model'];
  jsonSchema?: Record<string, unknown>;
}

export interface GenerateResult {
  ok: boolean;
  text?: string;
  data?: unknown;
  model?: string;
  error?: string;
  code?: 'NO_KEY' | 'RATE_LIMIT' | 'AUTH_ERROR' | 'PARSE_ERROR' | 'UPSTREAM_ERROR';
}

export async function generateWithGemini(params: GenerateTextParams): Promise<GenerateResult> {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      code: 'NO_KEY',
      error: 'GEMINI_API_KEY belum dikonfigurasi di environment server. Anda dapat mengaktifkannya di Settings > Secrets atau menggunakan Mode Lokal.',
    };
  }

  const model = resolveModel(params.model);

  try {
    const interaction = await client.interactions.create({
      model,
      input: params.prompt,
      system_instruction: params.systemInstruction,
      store: false,
      ...(params.jsonSchema
        ? {
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: params.jsonSchema,
            },
          }
        : {}),
    });

    const rawText = (interaction.output_text ?? '').trim();
    if (!rawText) {
      return {
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'Gemini mengembalikan respons kosong. Silakan coba lagi atau gunakan Mode Lokal.',
      };
    }

    if (params.jsonSchema) {
      try {
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        const parsed = JSON.parse(cleaned);
        return { ok: true, text: rawText, data: parsed, model };
      } catch {
        return {
          ok: false,
          code: 'PARSE_ERROR',
          error: 'Format respons AI tidak valid. Silakan coba generate ulang.',
        };
      }
    }

    return { ok: true, text: rawText, model };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      return {
        ok: false,
        code: 'RATE_LIMIT',
        error: 'Kuota Gemini API sedang penuh (429). Tunggu sebentar atau gunakan Mode Lokal.',
      };
    }
    if (message.includes('401') || message.includes('403') || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return {
        ok: false,
        code: 'AUTH_ERROR',
        error: 'API key Gemini tidak valid atau belum memiliki akses. Periksa GEMINI_API_KEY di Settings > Secrets.',
      };
    }
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      error: `Gagal menghubungi layanan AI: ${message.slice(0, 180)}`,
    };
  }
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function chatWithGemini(
  messages: ChatMessage[],
  systemInstruction: string,
  model?: AiConfig['model']
): Promise<GenerateResult> {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      code: 'NO_KEY',
      error: 'GEMINI_API_KEY belum dikonfigurasi di server. Silakan gunakan Mode Lokal atau atur API key di Settings > Secrets.',
    };
  }

  const resolved = resolveModel(model);
  const inputSteps = messages.slice(-16).map((msg) =>
    msg.role === 'user'
      ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: msg.content }] }
      : { type: 'model_output' as const, content: [{ type: 'text' as const, text: msg.content }] }
  );

  try {
    const interaction = await client.interactions.create({
      model: resolved,
      input: inputSteps,
      system_instruction: systemInstruction,
      store: false,
    });

    const text = (interaction.output_text ?? '').trim();
    if (!text) {
      return {
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'Respons AI kosong. Silakan kirim ulang pesan Anda.',
      };
    }
    return { ok: true, text, model: resolved };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      return {
        ok: false,
        code: 'RATE_LIMIT',
        error: 'Batas permintaan Gemini tercapai sementara. Coba lagi nanti atau gunakan Mode Lokal.',
      };
    }
    if (message.includes('401') || message.includes('403') || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return {
        ok: false,
        code: 'AUTH_ERROR',
        error: 'API key Gemini tidak valid atau ditolak. Periksa Settings > Secrets.',
      };
    }
    return {
      ok: false,
      code: 'UPSTREAM_ERROR',
      error: `Gagal terhubung ke Gemini: ${message.slice(0, 180)}`,
    };
  }
}
