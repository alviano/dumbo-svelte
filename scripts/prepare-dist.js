// Turn dist/ (the output of svelte-package) into a publishable package:
// the exports in package.json are relative to dist/, so package.json goes there too.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
delete pkg.scripts; // prepublishOnly guards against publishing the repository root
delete pkg.devDependencies;

writeFileSync('dist/package.json', JSON.stringify(pkg, null, '\t') + '\n');
copyFileSync('README.md', 'dist/README.md');
copyFileSync('LICENSE', 'dist/LICENSE');
console.log(`dist/ is ready to publish ${pkg.name}@${pkg.version}`);
