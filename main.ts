// Worst-advice one-liner, rebuilt from the design brief alone.
//
// Why this joke works, beat by beat:
//   1. A named relative gives the bad advice, so it feels like a real
//      family story rather than a generic proverb.
//   2. The advice is quoted verbatim and is specifically about saving
//      money by skipping a professional and watching a video instead.
//   3. The middle proves the narrator actually obeyed it, repeatedly:
//      not one mishap but three flooded Sundays in a row. Repetition is
//      what turns a mistake into stubborn, funny loyalty to bad advice.
//   4. The ending reverses the saving: a plumber is hired anyway, for
//      $900, and the bill covers both the video's damage and the ceiling.
//      Ending on the ceiling lands the physical cost last, as the punch.
//
// The program assembles those beats, checks the competition gate
// (a single line of 1-140 characters), and writes the line to entry.txt.

import { accessSync, constants, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// --- The four beats of the joke -------------------------------------------

const advisor = "Uncle Ray";
const quotedAdvice = "'never pay a plumber, YouTube it'";
const repeatedDamage = "three flooded Sundays later";
const finalBill = "I paid one $900 to fix the tutorial and my ceiling";

// Joining with "; " keeps the advice and its consequences in one breath,
// which is where the rhythm of the line comes from.
function assembleLine(): string {
  const setup = `${advisor} said ${quotedAdvice}`;
  return `${setup}; ${repeatedDamage} ${finalBill}.`;
}

// --- Gate validation --------------------------------------------------------

const MIN_CHARS = 1;
const MAX_CHARS = 140;

function checkGate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate failed: entry must be a single line");
  }
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    throw new Error(
      `gate failed: entry is ${line.length} chars, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (line.trim() !== line) {
    throw new Error("gate failed: entry has leading or trailing whitespace");
  }
}

// --- Output directory -------------------------------------------------------
// Prefer an explicitly provided directory, then a shared /output when it
// already exists and is writable, and finally an output folder beside this
// program. The shared folder is never created here, and nothing is deleted.

function isWritableDir(path: string): boolean {
  try {
    if (!existsSync(path)) return false;
    accessSync(path, constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  if (isWritableDir("/output")) return "/output";
  const programDir = dirname(fileURLToPath(import.meta.url));
  return join(programDir, "output");
}

// --- Main -------------------------------------------------------------------

function main(): void {
  const line = assembleLine();
  checkGate(line);

  const outputDir = pickOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, `${line}\n`, "utf8");

  console.log(`entry.txt written to ${entryPath} (${line.length} chars): ${line}`);
}

main();
