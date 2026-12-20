# node_modules removed: migrate this project to Bun

**What happened:** On **2026-10-10**, this folder's `node_modules` (0.7 GB) was deleted to free space on the T7 drive. The project hadn't been touched in 6+ months. Its build caches (Android `build` / `.cxx` / `.gradle`, iOS `build` / `Pods`, `.next`, Xcode DerivedData) were also cleared, since they were built against the old `node_modules` and rebuild automatically. Source code, git history, lockfiles and the `android` / `ios` folders were **not** touched.

**From 2026-10-09 onwards, all projects use [Bun](https://bun.sh) as the package manager** instead of npm/yarn. Node.js stays installed and still runs Metro / Expo / Next / scripts. Only installing packages moves to Bun.

Bun's package cache is on the T7 (`BUN_INSTALL_CACHE_DIR=/Volumes/T7Shield/Developer_Cache/bun`, set in `~/.zshrc`), so all projects share one copy of each package instead of each having its own full copy.

- **Project type:** Expo / React Native
- **Lockfile found:** package-lock.json

## When you work on this project again

1. Plug in the T7 and open a **new** terminal tab (so `~/.zshrc` is loaded).
2. Install with Bun:
   ```bash
   cd "/Volumes/T7Shield/Projects/Factify-Ai"
   bun install
   ```
3. Bun reads the existing `package-lock.json` and creates `bun.lock` with the same versions. After it works, delete `package-lock.json` and commit `bun.lock`:
   ```bash
   rm package-lock.json
   ```
4. Run the app as usual and check it works. If a package acts broken because its install script didn't run, see which ones Bun blocked and allow them:
   ```bash
   bun pm untrusted
   bun pm trust <package-name>
   ```

## Day-to-day commands
| Instead of | Use |
|---|---|
| `npm install` / `yarn` | `bun install` |
| `npm install <pkg>` | `bun add <pkg>` |
| `npm install -D <pkg>` | `bun add -d <pkg>` |
| `npm uninstall <pkg>` | `bun remove <pkg>` |
| `npm run <script>` | `bun run <script>` |
| `npx <tool>` | `bunx <tool>` |

Once migrated, you can delete this file.
