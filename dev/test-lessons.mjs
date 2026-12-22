// Verifies every lesson end to end, using the same compile + preview document the app uses.
//   - the SOLUTION must pass every check
//   - the STARTER must NOT pass every check (otherwise the lesson is already "done")
// Run:  cd dev && npm install && npm test
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { JSDOM, ResourceLoader, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, '..', 'public');
const Babel = require('@babel/standalone');
const Runner = require(path.join(publicDir, 'runner.js'));
const { LESSONS } = require(path.join(publicDir, 'lessons.js'));

const BASE = 'http://localhost/';

class Loader extends ResourceLoader {
  fetch(url) {
    if (url.startsWith(BASE)) {
      const file = path.join(publicDir, decodeURIComponent(new URL(url).pathname));
      if (fs.existsSync(file)) return Promise.resolve(fs.readFileSync(file));
    }
    return Promise.reject(new Error('blocked ' + url));
  }
}

async function runCase(lesson, code, css, runTests) {
  const compiled = Runner.compile(Babel, code, lesson.kind);
  const html = Runner.buildSrcdoc({
    compiled, css, kind: lesson.kind, stage: lesson.stage,
    tests: lesson.tests, runTests, source: code, runId: 1, vendorBase: BASE + 'vendor/',
  });
  const vc = new VirtualConsole(); // swallow jsdom noise
  const dom = new JSDOM(html, {
    url: BASE, runScripts: 'dangerously', resources: new Loader(), pretendToBeVisual: true, virtualConsole: vc,
  });
  const w = dom.window;
  const t0 = Date.now();
  while (!(w.__codelab && w.__codelab.done) && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 20));
  const done = !!(w.__codelab && w.__codelab.done);
  const out = { done, logs: w.__codelab ? w.__codelab.logs.slice() : [], results: w.__codelab && w.__codelab.results, ms: Date.now() - t0 };
  w.close();
  return out;
}

let failures = 0;
const fail = (msg) => { failures++; console.log('   FAIL ' + msg); };

console.log('--- runner unit checks ---');
{
  // infinite loop guard
  const c = Runner.compile(Babel, 'let n = 0; while (true) { n++; }', 'js');
  const lesson = { kind: 'js', tests: [], stage: '' };
  const r = await runCase({ kind: 'js', tests: [], stage: '' }, 'while (true) {}', '', false);
  r.logs.some((l) => /infinite loop/i.test(l)) ? console.log(' ok  infinite loop is stopped') : fail('infinite loop was not stopped: ' + JSON.stringify(r.logs));
  const r2 = await runCase({ kind: 'js', tests: [], stage: '' }, 'for (;;) console.log(1)', '', false);
  r2.done ? console.log(' ok  for(;;) is stopped') : fail('for(;;) hung');
  // syntax errors are explained with a line number
  try { Runner.compile(Babel, 'const a = ;\nlet b = 2;', 'js'); fail('syntax error not thrown'); }
  catch (e) { const x = Runner.explainError(e); x.line === 1 ? console.log(' ok  syntax error reports line ' + x.line + ': ' + x.message) : fail('bad line: ' + JSON.stringify(x)); }
  // imports/exports are neutralised for React and line numbers are kept
  const pre = Runner.preprocess("import React, { useState } from 'react';\nimport {\n  useEffect,\n} from 'react';\nexport default function App() { return null }\n", 'react');
  pre.split('\n').length === 6 && !/import|export/.test(pre.replace(/\/\/.*$/gm, '')) ? console.log(' ok  imports/exports neutralised, line count kept') : fail('preprocess: ' + JSON.stringify(pre));
}

console.log('--- lessons ---');
for (const lesson of LESSONS) {
  const names = lesson.tests.map((t) => t.name);
  if (new Set(names).size !== names.length) fail(lesson.id + ': duplicate test names');
  const sol = await runCase(lesson, lesson.solution, lesson.cssSolution || lesson.css || '', true);
  const st = await runCase(lesson, lesson.code, lesson.css || '', true);

  const solFailed = !sol.done || !sol.results || sol.results.crashed || sol.results.results.some((r) => !r.pass);
  const stPassed = st.done && st.results && !st.results.crashed ? st.results.results.filter((r) => r.pass).length : 0;
  const total = lesson.tests.length;
  const stAllPass = stPassed === total;

  const label = lesson.id.padEnd(18);
  if (solFailed) {
    fail(label + 'SOLUTION does not pass');
    if (!sol.done) console.log('      (did not finish)');
    else if (sol.results && sol.results.crashed) console.log('      crashed. console:', sol.logs.join(' | '));
    else sol.results.results.filter((r) => !r.pass).forEach((r) => console.log('      x ' + r.name + ' -> ' + r.message));
  }
  if (stAllPass) fail(label + 'STARTER already passes every check');
  const solErrors = sol.logs.filter((l) => /^Uncaught|^Warning/.test(l));
  if (solErrors.length) fail(label + 'console errors/warnings in solution: ' + solErrors.join(' | ').slice(0, 300));

  console.log(
    (solFailed || stAllPass ? ' !!  ' : ' ok  ') + label +
    'solution ' + (solFailed ? 'FAILS' : total + '/' + total) + ' | starter ' + stPassed + '/' + total +
    (st.results && st.results.crashed ? ' (starter crashed)' : '') + ' | ' + sol.ms + 'ms'
  );
}

console.log(failures ? `\n${failures} problem(s)` : '\nAll lessons verified');
process.exit(failures ? 1 : 0);
