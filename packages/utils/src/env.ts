import { z } from "zod";

const envSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  PYTHON_SERVICE_URL: z.string().url().default("http://localhost:8000"),
  NEXTAUTH_SECRET: z.string().min(1).optional(),
  NEXTAUTH_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

export function getEnv(): Env {
  if (_env) return _env;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    console.error(`Missing or invalid environment variables: ${missing}`);
    throw new Error(`Environment validation failed: ${missing}`);
  }
  _env = parsed.data;
  return _env;
}

export function getEnvSafe(): Partial<Env> {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) return {};
  return parsed.data;
}
