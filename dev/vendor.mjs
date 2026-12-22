// Copies the third-party libraries from node_modules into public/vendor so the
// deployed site has zero runtime CDN dependencies. Run:  cd dev && npm run vendor
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const nm = (...p) => path.join(here, 'node_modules', ...p);
const out = path.join(here, '..', 'public', 'vendor');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const copy = (from, to) => fs.copyFileSync(from, path.join(out, to));

copy(nm('react', 'umd', 'react.development.js'), 'react.development.js');
copy(nm('react-dom', 'umd', 'react-dom.development.js'), 'react-dom.development.js');
copy(nm('@babel', 'standalone', 'babel.min.js'), 'babel.min.js');

// CodeMirror 5: one JS bundle (core + the few modes/addons we use) and one CSS file.
const cm = (...p) => nm('codemirror', ...p);
const parts = [
  'lib/codemirror.js',
  'mode/xml/xml.js',
  'mode/javascript/javascript.js',
  'mode/jsx/jsx.js',
  'mode/css/css.js',
  'addon/edit/closebrackets.js',
  'addon/edit/closetag.js',
  'addon/edit/matchbrackets.js',
  'addon/selection/active-line.js',
  'addon/comment/comment.js',
];
fs.writeFileSync(
  path.join(out, 'codemirror.bundle.js'),
  parts.map((p) => `/* ${p} */\n` + fs.readFileSync(cm(p), 'utf8')).join('\n;\n')
);
copy(cm('lib', 'codemirror.css'), 'codemirror.css');

// Fonts (latin subset, variable weight)
const fonts = path.join(here, '..', 'public', 'fonts');
fs.rmSync(fonts, { recursive: true, force: true });
fs.mkdirSync(fonts, { recursive: true });
fs.copyFileSync(
  nm('@fontsource-variable', 'bricolage-grotesque', 'files', 'bricolage-grotesque-latin-wght-normal.woff2'),
  path.join(fonts, 'bricolage-grotesque.woff2')
);
fs.copyFileSync(
  nm('@fontsource-variable', 'jetbrains-mono', 'files', 'jetbrains-mono-latin-wght-normal.woff2'),
  path.join(fonts, 'jetbrains-mono.woff2')
);
console.log('vendored ->', out);
