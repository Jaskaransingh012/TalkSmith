const { z } = require('zod');

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().min(1),
  STT_PROVIDER: z.enum(['google', 'deepgram', 'whisper']).default('google'),
  TTS_PROVIDER: z.enum(['elevenlabs', 'google']).default('elevenlabs'),
  LLM_PROVIDER: z.enum(['openai']).default('openai'),
  OPENAI_API_KEY: z.string().min(1).optional().or(z.literal('')),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  ELEVENLABS_API_KEY: z.string().optional(),
  ELEVENLABS_VOICE_ID: z.string().default('EXAVITQu4vr4xnSDxMaL'),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  MAX_SESSION_COST_USD: z.coerce.number().default(0.5),
  AUDIO_RETENTION_HOURS: z.coerce.number().default(24),
  JWT_SECRET: z.string().min(1).optional().or(z.literal('')),
  LOG_LEVEL: z.string().default('info'),
  NODE_ENV: z.string().default('development'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid environment variables:', JSON.stringify(parsed.error.format(), null, 2));
  process.exit(1);
}

module.exports = parsed.data;
