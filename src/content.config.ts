import { defineCollection } from "astro:content";
import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Starlight reads UI string overrides from this collection. The site has
  // no translations, and `src/content/i18n/en.json` is an empty object, so
  // Starlight's built-in English strings apply. Without an entry Astro
  // warns on every build that the collection is missing or empty.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
