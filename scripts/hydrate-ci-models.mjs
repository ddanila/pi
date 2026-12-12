import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fetchRevision, hydrateModelCatalogBytes } from "./update-model-catalog-pin.mjs";

// The Nix pin includes the Fireworks models used here. OpenRouter switched
// its ~anthropic aliases to Messages upstream, while this fork still uses
// the completions API from pi 1.4.0. Use that release's OpenRouter data.
const { revision } = JSON.parse(readFileSync(new URL("../nix/model-catalog.json", import.meta.url), "utf8"));
const openRouterRevision = "sha256-7fe1b41feaf43a7aad4bc832e6b306c7ced56e6d41bbc724b74e91eeacff6edf";
const [base, release] = await Promise.all([fetchRevision(revision), fetchRevision(openRouterRevision)]);
const catalog = JSON.parse(base);
catalog.openrouter = JSON.parse(release).openrouter;
hydrateModelCatalogBytes(fileURLToPath(new URL("../", import.meta.url)), JSON.stringify(catalog));
