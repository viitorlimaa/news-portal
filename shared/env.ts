import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  DATABASE_URL: z.string().trim().url("DATABASE_URL deve ser uma URL PostgreSQL")
    .refine((value) => ["postgres:", "postgresql:"].includes(new URL(value).protocol), "DATABASE_URL deve usar postgres://"),
  ADMIN_API_KEY: z.string().trim().min(32, "ADMIN_API_KEY deve ter pelo menos 32 caracteres"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;
