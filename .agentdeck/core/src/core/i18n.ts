import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import dictionaries from "./i18n.json" with { type: "json" };

export const deckLabels = dictionaries;
export type DeckLang = keyof typeof deckLabels;
export type DeckLabels = (typeof deckLabels)[DeckLang];

export function isDeckLang(value: unknown): value is DeckLang {
  return value === "en" || value === "zh";
}

export function resolveDeckLang(options: {
  lang?: DeckLang;
  projectRoot?: string;
  stateDir?: string;
  vaultRoot?: string;
  env?: NodeJS.ProcessEnv;
  fallback?: DeckLang;
} = {}): DeckLang {
  const env = options.env ?? process.env;
  if (isDeckLang(options.lang)) return options.lang;
  if (isDeckLang(env.AGENTDECK_LANG)) return env.AGENTDECK_LANG;
  const root = options.projectRoot ?? process.cwd();
  const state = options.stateDir ?? env.AGENTDECK_STATE_DIR ?? join(root, ".agentdeck", "state");
  const vault = options.vaultRoot ?? env.AGENTDECK_OBSIDIAN_DIR ?? root;
  try {
    const config = JSON.parse(readFileSync(join(state, "deck.config.json"), "utf8").replace(/^\uFEFF/, ""));
    if (isDeckLang(config?.lang)) return config.lang;
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  for (const lang of ["en", "zh"] as const) {
    const { dashboard, projects, inbox } = deckLabels[lang];
    if ([dashboard, projects, inbox].some(name => existsSync(join(vault, name)))) return lang;
  }
  return options.fallback ?? "zh";
}

export const cardFolders = [...new Set(Object.values(deckLabels).flatMap(({ projects, inbox }) => [projects, inbox]))];
