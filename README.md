# Markdown Section Numbers

A VS Code extension that adds and removes decimal section numbers from headings in Markdown documents.

## Features

- **Add Section Numbers** — prefixes each heading with a decimal outline number (e.g. `1.`, `1.1.`, `2.3.1.`)
- **Remove Section Numbers** — strips previously added section numbers from headings
- Both commands are available via the right-click context menu in any Markdown file

## Configuration

| Setting | Default | Description |
| --- | --- | --- |
| `md-section-numbers.includeH1` | `false` | When enabled, H1 headings (`#`) are included in the numbering scheme. When disabled, H1 is treated as the document title and left unnumbered. |

## Development

### Prerequisites

- [Node.js](https://nodejs.org/)
- [VS Code](https://code.visualstudio.com/)

### Setup

```bash
npm install
npm run compile
```

### Previewing the Extension

1. Open this folder in VS Code.
2. Press **F5** (or go to **Run > Start Debugging**) to open a new VS Code window — the **Extension Development Host** — with the extension loaded.
3. In the Extension Development Host window, open any `.md` file.
4. Right-click in the editor and select **Markdown: Add Section Numbers** or **Markdown: Remove Section Numbers**.

To watch for file changes and recompile automatically, run:

```bash
npm run watch
```

After saving a source file, reload the Extension Development Host window with **Ctrl+R** (or **Cmd+R** on macOS) to pick up the changes.

### Packaging

```bash
npx vsce package
```

This produces a `.vsix` file that can be installed manually via **Extensions: Install from VSIX...** in VS Code.
