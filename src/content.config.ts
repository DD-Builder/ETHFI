import { NEXT_STEP_IDS } from "./data/nextSteps";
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
    partners: z.array(z.enum(["ledger", "trezor", "koinly", "cointracker", "zenledger", "coinbase", "kraken"])).default([]),
    /** Contextual "where to go from here" cards (see src/data/nextSteps.ts). */
    nextSteps: z.array(z.enum(NEXT_STEP_IDS)).default([]),
    /** Override the "Next" guide (a guide slug); defaults to the next by order. */
    next: z.string().optional(),
  }),
});

export const collections = { guides };
