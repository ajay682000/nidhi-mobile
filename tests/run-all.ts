// Loads a repo's src/lib from disk and runs every case on it.

import path from "node:path";
import { pathToFileURL } from "node:url";
import { NAMES, runCases } from "./cases";

export async function runAll(root: string) {
  const load = async (name: string) => {
    const m = await import(pathToFileURL(path.join(root, "src/lib", `${name}.ts`)).href);
    return [name, { ...(m.default ?? {}), ...m }];
  };
  return runCases(Object.fromEntries(await Promise.all(NAMES.map(load))));
}
