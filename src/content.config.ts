import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const guides = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/guides" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
    reviewed: z.coerce.date(),
    affiliate: z.boolean().default(false),
    /** Affiliate ids to show as a "tools we mention" box at the end. */
    partners: z.array(z.enum(["ledger", "trezor", "koinly", "cointracker", "coinbase", "kraken"])).default([]),
  }),
});

export const collections = { guides };
