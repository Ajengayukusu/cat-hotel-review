import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Cat Hotel Review: one line, a cat reviewing its human like a hotel.
//
// Output contract: the grader mounts /output and runs this program
// unprivileged (uid 65534), so the program must never remove the output
// directory itself — removing a mount point fails with EPERM. It only
// creates the directory if missing (mkdirSync, recursive) and then writes
// entry.txt inside it. The entry text is validated first (length,
// single line, no control characters) so a bad line fails loudly
// instead of submitting a malformed entry.
const ENTRY =
  "Five stars for the heated bed, one for the staff, who keeps sitting in it, eating my room service, and calling it 'working from home.'";

const MAX_CHARS = 159;

function validate(line: string): void {
  if (line.length === 0) {
    throw new Error("entry is empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `entry is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      throw new Error("entry contains a control character");
    }
  }
}

// Write the validated entry line into the output directory.
function writeEntry(outDir: string, line: string): void {
  // Create the output directory if it is missing. Never delete it.
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, "entry.txt");
  writeFileSync(outFile, line, "utf8");
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  writeEntry(outDir, ENTRY);
}

main();
