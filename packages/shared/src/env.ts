import { z } from "zod";

export const port = z.coerce.number().int().min(1).max(65535);

export const parseEnv = <T extends z.ZodType>(schema: T): z.infer<T> => {
  const parsed = schema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(parsed.error)}`,
    );
  }

  return parsed.data;
};
