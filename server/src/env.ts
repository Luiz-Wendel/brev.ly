import "dotenv/config"
import { z } from "zod"

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().url(),
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1).optional(),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().min(1).optional(),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  CLOUDFLARE_BUCKET: z.string().min(1).optional(),
  CLOUDFLARE_PUBLIC_URL: z.string().url().optional(),
})

export const env = envSchema.parse(process.env)

const cloudflareEnvSchema = z.object({
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().min(1),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().min(1),
  CLOUDFLARE_BUCKET: z.string().min(1),
  CLOUDFLARE_PUBLIC_URL: z.string().url(),
})

export function getCloudflareEnv() {
  return cloudflareEnvSchema.parse(env)
}
