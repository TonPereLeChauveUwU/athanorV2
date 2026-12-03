import { z } from "zod";

const categorySchema = z.enum(["ia", "infosec", "devops", "diy", "societe"]);
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "Expected a valid ISO date");
export const trendsSchema = z.object({
  updated_at: dateSchema,
  synthesis: z.object({
    headline: z.string(),
    narrative: z.string(),
  }),
  currents: z.array(
    z.object({
      label: z.string(),
      note: z.string(),
      categories: z.array(categorySchema).min(2),
    }),
  ),
  themes: z.array(
    z.object({
      label: z.string(),
      category: categorySchema,
      first_seen: dateSchema,
      last_seen: dateSchema,
      momentum: z.enum(["montant", "stable", "déclin", "nouveau"]),
      note: z.string(),
    }),
  ),
  watchlist: z.array(
    z.object({
      label: z.string(),
      category: categorySchema,
      since: dateSchema,
      note: z.string(),
    }),
  ),
  tensions: z.array(
    z.object({
      label: z.string(),
      note: z.string(),
    }),
  ),
});
