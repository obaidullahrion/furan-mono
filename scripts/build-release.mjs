// Builds the release zip: build/webfuran-<version>.zip, with the theme files at
// the root of the archive (manifest.json at the top level), as FOSSBilling
// expects when it extracts a theme into themes/<id>/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const outDir = join(root, 'build');
const zipPath = join(outDir, `${manifest.id}-${manifest.version}.zip`);

if (!existsSync(join(root, 'assets', 'libs'))) {
  console.error('assets/libs is missing, run npm install first');
  process.exit(1);
}

const exclude = [
  '.git/*', '.gitignore', '.DS_Store', '*/.DS_Store',
  'preview/*', 'node_modules/*', 'build/*', 'scripts/*',
  'package.json', 'package-lock.json', 'AGENTS.md',
];

mkdirSync(outDir, { recursive: true });
rmSync(zipPath, { force: true });
execFileSync('zip', ['-r', '-q', '-X', zipPath, '.', '-x', ...exclude], { cwd: root, stdio: 'inherit' });
console.log(`created ${zipPath}`);
