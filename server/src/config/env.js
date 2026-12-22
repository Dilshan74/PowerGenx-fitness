import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32).refine(v => !v.startsWith('REPLACE_'), 'Set a generated secret'),
  JWT_EXPIRES_IN: z.string().default('8h').refine(v => /^\d+[smhd]$/.test(v), 'Use e.g. 8h'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  ALLOW_CLIENT_REGISTRATION: z.enum(['true','false']).default('false'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_NAME: z.string().default('Power GenX Fitness Admin'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash')
});
const result = schema.safeParse(process.env);
if (!result.success) {
  throw new Error('Invalid environment: ' + result.error.issues.map(i => i.path.join('.') + ': ' + i.message).join('; '));
}
export const env = result.data;
