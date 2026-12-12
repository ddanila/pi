import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fetchRevision, hydrateModelCatalogBytes } from "./update-model-catalog-pin.mjs";

// Use this fork's release (pi 1.4.0) for routing and tool capabilities.
// The Nix pin supplies refreshed Fireworks IDs and newer image
// classifier metadata without switching OpenRouter chat aliases to Messages.
const releaseRevision = "sha256-7fe1b41feaf43a7aad4bc832e6b306c7ced56e6d41bbc724b74e91eeacff6edf";
const { revision } = JSON.parse(readFileSync(new URL("../nix/model-catalog.json", import.meta.url), "utf8"));
const [release, pinned] = await Promise.all([fetchRevision(releaseRevision), fetchRevision(revision)]);
const catalog = JSON.parse(release);
const updates = JSON.parse(pinned);
catalog.fireworks = updates.fireworks;
catalog.typesafe = updates.typesafe;
catalog["cloudflare-workers-ai"] = updates["cloudflare-workers-ai"];
catalog.openrouter = [
	...catalog.openrouter.filter((model) => model.type !== "classifier"),
	...updates.openrouter.filter((model) => model.type === "classifier"),
];
hydrateModelCatalogBytes(fileURLToPath(new URL("../", import.meta.url)), JSON.stringify(catalog));
