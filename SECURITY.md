# Security notice

Between May and December 2026, attackers used stolen GitHub accounts to plant malware in repositories of the `ecell-iitb` organisation. They rewrote recent commits, kept the original author, date and message, and force-pushed them. On 10 December 2026 the malware was removed from every infected branch of this organisation, and the affected history was rewritten.

**If you cloned or pulled this repo before 11 December 2026, delete your copy and clone it again.** Do not merge an old copy into the cleaned branch, because that brings the malware back.

## How the malware got in

| Where | What to look for |
|---|---|
| A file called `init` at the top of the repo | The real code is hidden far to the right, after hundreds of spaces. |
| `package.json` scripts | `"start": "node init && ng serve"`, `"build": "node init && …"`, plus `node-fetch` or `dotenv` that nobody added on purpose. |
| `src/main.ts`, `babel.config.js`, `karma.conf.js`, `tailwind.config.js`, `postcss.config.*`, `eslint.config.js` | A line that ends in a long run of spaces followed by code, `import 'dotenv/config'`, or `createRequire` that nobody added. |
| `.env` | `AUTH_API_KEY="aHR0c…"`, which is a hidden download link. |
| `asgi.py` | `import common.session`, `import common.net` and similar lines, plus new `common/` or `utils/` modules that read Ethereum wallet addresses. |
| `.vscode/tasks.json`, `.vscode/settings.json` | `"runOn": "folderOpen"` or `"task.allowAutomaticTasks": true`. These run code the moment you open the folder. |
| Font files (`.ttf`, `.woff`, `.orc`) | A "font" that is really a script, run by `node path/to/font`. |
| `.gitignore` | A `config.bat` line added, or the `.env` and `.vscode/*` lines removed. |

## Rules for everyone who works on these repos

1. **Read the diff before you pull, build or run anything.** Turn on word wrap or scroll right in diffs: the malware hides after long runs of spaces.
2. **Never run a file you don't recognise**, especially `node <something>` that points at a font, an image or an extensionless file.
3. **Open repos in VS Code in Restricted Mode first.** Click "No, I don't trust the authors" until you have checked `.vscode/`. Never turn on `task.allowAutomaticTasks`.
4. **Never commit `.env` or other secrets.** Keep `.env` and `.vscode/*` in `.gitignore`.
5. **Protect your GitHub account:** use 2FA, don't leave tokens on shared machines, and revoke tokens you no longer use at <https://github.com/settings/tokens>.
6. **Never force-push to `main`/`master`.** If you see a force-push or a commit you did not expect, tell the admins straight away.
7. **If you ran this repo between May and December 2026**, change your GitHub password and tokens from another device, and ask the admins for the incident checklist.

## Reporting

If you find something suspicious, don't open, run or "fix" it yourself. Tell the E-Cell tech team admins with the repo name, branch and file path.
