// Copies the theme's third-party libraries from node_modules into assets/libs.
// Only distributable files are kept: source folders, tests, demos and build
// configs are skipped. Run with `npm run libs` (also runs after `npm install`).
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const libsDir = join(root, 'assets', 'libs');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const SKIP_DIRS = new Set(['src', 'test', 'tests', 'demo', 'docs', 'coverage', 'tasks', 'node_modules', '.github']);
const SKIP_FILES = new Set([
  '.DS_Store', 'bower.json', 'composer.json', 'package.js', 'index.html',
  'karma.conf.js', 'webpack.config.js', 'rollup.config.mjs', 'jest.config.js',
  'gulpfile.js', 'tsconfig.json', 'cspell.json', 'CONTRIBUTING.md', 'contributing.md',
  'CODE_OF_CONDUCT.md',
]);

const keep = (path) => {
  const name = basename(path);
  return !SKIP_DIRS.has(name) && !SKIP_FILES.has(name);
};

let failed = false;
for (const name of Object.keys(pkg.dependencies)) {
  const from = join(root, 'node_modules', name);
  const to = join(libsDir, name);
  if (!existsSync(from)) {
    console.error(`missing node_modules/${name}, run npm install`);
    failed = true;
    continue;
  }
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true, filter: (src) => src === from || keep(src) });
  console.log(`synced ${name}`);
}
process.exit(failed ? 1 : 0);
