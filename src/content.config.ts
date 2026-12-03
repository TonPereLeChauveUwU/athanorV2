import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { isHttpUrl } from "./utils/http-url";

// Champs string optionnels émis par n8n : tolère null/undefined/clé absente
// et les normalise vers une chaîne par défaut (le .default() de Zod ne couvre
// que les clés absentes, pas un null explicite).
const optionalString = (fallback = "") =>
  z
    .string()
    .nullish()
    .transform((value) => value ?? fallback);

const categorySlugs = ["ia", "infosec", "devops", "diy", "societe"] as const;
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "Expected a valid ISO date");
const httpUrlSchema = z
  .string()
  .url()
  .refine(isHttpUrl, "Expected an HTTP(S) URL");

const sourceSchema = z.object({
  feed: z.string(),
  date: z.string(),
  url: httpUrlSchema,
  title: z.string(),
});

const topicSchema = z.object({
  title: z.string(),
  lede_html: z.string(),
  sources: z.array(sourceSchema),
});

const categorySchema = z.object({
  slug: z.enum(categorySlugs),
  name: z.string(),
  tagline: optionalString(),
  topics: z.array(topicSchema),
});

const appendixItemSchema = z.object({
  url: httpUrlSchema,
  title: z.string(),
  note: optionalString(),
});

const windowSchema = z.object({
  from: z.string(),
  to: z.string(),
  count: z.string(),
});

const digestSchema = z.object({
  date: dateSchema,
  title_tag: optionalString(),
  headline: z.string(),
  window: windowSchema,
  alert: optionalString(),
  categories: z.array(categorySchema),
  appendix: z.array(appendixItemSchema).default([]),
  footer: optionalString(),
});

const digests = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/digests" }),
  schema: z.preprocess(
    (input) => (Array.isArray(input) ? input[0] : input),
    digestSchema,
  ),
});

export const collections = { digests };
