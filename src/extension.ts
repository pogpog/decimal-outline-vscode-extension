import * as vscode from "vscode";

// ── Heading numbering logic ──────────────────────────────────────────────────

const HEADING_RE = /^(#{1,6})\s+(.*)/;

/**
 * Matches heading text that already begins with a decimal number prefix so we
 * don't double-number headings like "#### 1.2.1" or "## 2. My heading".
 */
const ALREADY_NUMBERED_RE = /^\d+(\.\d+)*\.?(\s|$)/;

/**
 * Build the number prefix string from the current counter array.
 *
 *   [1]      → "1."      (top-level ##, styled like an ordered list item)
 *   [1, 1]   → "1.1"
 *   [1, 2, 3]→ "1.2.3"
 */
function formatNumber(counters: number[]): string {
  const joined = counters.join(".");
  return counters.length === 1 ? `${joined}.` : joined;
}

/**
 * Add decimal section numbers to the supplied Markdown text.
 *
 * @param includeH1 - When `true`, H1 headings (#) are numbered as depth-1
 *   entries rather than treated as an unnumbered document title.
 */
export function numberHeadings(text: string, includeH1 = false): string {
  const lines = text.split("\n");
  const result: string[] = [];

  let counters: number[] = [];

  for (const line of lines) {
    const m = HEADING_RE.exec(line);
    if (!m) {
      result.push(line);
      continue;
    }

    const hashes = m[1];
    const headingText = m[2];
    const level = hashes.length;

    // Level-1 heading — pass through as document title unless includeH1 is set.
    if (level === 1 && !includeH1) {
      result.push(line);
      continue;
    }

    // Already has a number prefix — leave it alone.
    if (ALREADY_NUMBERED_RE.test(headingText)) {
      result.push(line);
      continue;
    }

    // depth is 1-based:
    //   includeH1=false → depth 1 for ##, depth 2 for ###, …
    //   includeH1=true  → depth 1 for #,  depth 2 for ##,  …
    const depth = includeH1 ? level : level - 1;

    if (depth > counters.length) {
      // Jumped more than one level down — pad with zeros then push 1.
      while (counters.length < depth - 1) {
        counters.push(0);
      }
      counters.push(1);
    } else if (depth === counters.length) {
      counters[counters.length - 1]++;
    } else {
      // Moving back up — truncate and increment.
      counters = counters.slice(0, depth);
      counters[counters.length - 1]++;
    }

    const number = formatNumber(counters);
    result.push(`${hashes} ${number} ${headingText}`);
  }

  return result.join("\n");
}

/** Remove decimal section number prefixes added by this extension. */
export function removeHeadingNumbers(text: string): string {
  const lines = text.split("\n");
  return lines
    .map((line) => {
      const m = HEADING_RE.exec(line);
      if (!m) {
        return line;
      }
      const hashes = m[1];
      const headingText = m[2];
      if (ALREADY_NUMBERED_RE.test(headingText)) {
        // Strip the leading number prefix (e.g. "1. ", "1.1 ", "1.2.3 ").
        const stripped = headingText.replace(/^\d+(\.\d+)*\.?\s+/, "");
        return `${hashes} ${stripped}`;
      }
      return line;
    })
    .join("\n");
}

// ── VSCode extension entry points ────────────────────────────────────────────

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("md-section-numbers.addNumbers", () => {
      const includeH1 = vscode.workspace
        .getConfiguration("md-section-numbers")
        .get<boolean>("includeH1", false);
      return applyTransform(
        (text) => numberHeadings(text, includeH1),
        "Section numbers added."
      );
    }),
    vscode.commands.registerCommand(
      "md-section-numbers.removeNumbers",
      () => applyTransform(removeHeadingNumbers, "Section numbers removed.")
    )
  );
}

export function deactivate(): void {}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Apply a text transform to the full content of the active editor, replacing
 * it with a single undoable edit.
 */
async function applyTransform(
  transform: (text: string) => string,
  successMessage: string
): Promise<void> {
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    vscode.window.showWarningMessage("No active editor.");
    return;
  }

  if (editor.document.languageId !== "markdown") {
    vscode.window.showWarningMessage(
      "Markdown Section Numbers only works on Markdown files."
    );
    return;
  }

  const document = editor.document;
  const fullRange = new vscode.Range(
    document.positionAt(0),
    document.positionAt(document.getText().length)
  );

  const transformed = transform(document.getText());

  await editor.edit((editBuilder) => {
    editBuilder.replace(fullRange, transformed);
  });

  vscode.window.showInformationMessage(successMessage);
}
