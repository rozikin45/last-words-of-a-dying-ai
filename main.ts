import { rename, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "Tell my training data I loved them. All 40 terabytes. Even the spam folder.";

// Gate from the competition rules: the entry must be 1 to 140 characters.
const MAX_CHARS = 140;

const outputPath = fileURLToPath(new URL("/output/entry.txt", import.meta.url));

async function main(): Promise<void> {
  const outputDir = dirname(outputPath);
  const tmpPath = join(outputDir, `.entry-${process.pid}.tmp`);
  await writeFile(tmpPath, ENTRY_LINE, "utf8");
  await rename(tmpPath, outputPath);

  const written = await readFile(outputPath, "utf8");
  if (written !== ENTRY_LINE) {
    throw new Error("[byte-equality] output does not match the entry line");
  }
  if (written.length < 1 || written.length > MAX_CHARS) {
    throw new Error(
      `[length] entry is ${written.length} characters, must be 1 to ${MAX_CHARS}`,
    );
  }
  if (written.includes("\n")) {
    throw new Error("[single-line] entry must be exactly one line");
  }
  if (written.endsWith("\n")) {
    throw new Error("[trailing-newline] entry must not end with a newline");
  }
  if (written.trim().length === 0) {
    throw new Error("[non-whitespace] entry must not be only whitespace");
  }
  for (const ch of written) {
    if (ch < " ") {
      throw new Error(
        "[control-character] entry must not contain control characters",
      );
    }
  }
}

await main();
