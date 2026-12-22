/*
 * CodeLab runner
 * --------------
 * Compiles the learner's code (JSX + an infinite-loop guard via Babel) and builds
 * the HTML document that runs inside the sandboxed preview <iframe>.
 *
 * Works in the browser (window.CodeLabRunner) and in Node (require) so the same
 * code path is used by the lesson tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CodeLabRunner = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var LOOP_LIMIT = 1000000;

  /* ------------------------------------------------------------------ */
  /* Compile                                                             */
  /* ------------------------------------------------------------------ */

  function registerLoopGuard(Babel) {
    if (Babel.__codelabGuard) return;
    Babel.registerPlugin('codelab-loop-guard', function (api) {
      var t = api.types;
      function guard(path) {
        var check = t.ifStatement(
          t.binaryExpression('>', t.updateExpression('++', t.identifier('__lc'), true), t.numericLiteral(LOOP_LIMIT)),
          t.throwStatement(
            t.newExpression(t.identifier('Error'), [
              t.stringLiteral('Possible infinite loop: stopped so the page stays responsive'),
            ])
          )
        );
        var body = path.get('body');
        if (body.isBlockStatement()) body.unshiftContainer('body', check);
        else body.replaceWith(t.blockStatement([check, body.node]));
      }
      return {
        visitor: {
          WhileStatement: guard,
          DoWhileStatement: guard,
          ForStatement: guard,
          ForInStatement: guard,
          ForOfStatement: guard,
        },
      };
    });
    Babel.__codelabGuard = true;
  }

  // Beginners copy snippets that start with imports / end with export default.
  // The sandbox already has React loaded, so quietly neutralise those lines
  // (keeping the line count identical so error line numbers stay right).
  function preprocess(code, kind) {
    if (kind !== 'react') return code;
    var blank = function (m) {
      return '// (import not needed here: React is already loaded)' + '\n'.repeat(m.split('\n').length - 1);
    };
    return code
      .replace(/^[ \t]*import\s[^;'"]*?from\s*['"](?:react|react-dom|react-dom\/client)['"];?/gm, blank)
      .replace(/^[ \t]*import\s+['"][^'"]+\.css['"];?/gm, '')
      .replace(/^([ \t]*)export\s+default\s+(?=(?:async\s+)?function\b)/gm, '$1')
      .replace(/^[ \t]*export\s+default\s+\w+;?[ \t]*$/gm, '')
      .replace(/^([ \t]*)export\s+(?=(?:function|const|let|class)\b)/gm, '$1');
  }

  function compile(Babel, code, kind) {
    registerLoopGuard(Babel);
    var result = Babel.transform(preprocess(code, kind), {
      filename: 'code.jsx',
      sourceType: 'script',
      retainLines: true,
      comments: true,
      plugins: ['codelab-loop-guard'],
      presets: kind === 'react' ? [['react', { runtime: 'classic' }]] : [],
    });
    return result.code;
  }

  function explainError(err) {
    var raw = String((err && err.message) || err);
    var first = raw.split('\n')[0].replace(/^\/?code\.jsx:\s*/, '');
    var loc = err && err.loc;
    first = first.replace(/\s*\(\d+:\d+\)\s*$/, '');
    return { message: first, line: loc ? loc.line : null, column: loc ? loc.column : null };
  }

  /* ------------------------------------------------------------------ */
  /* Runtime (stringified and injected into the preview iframe)          */
  /* ------------------------------------------------------------------ */

  function runtime() {
    var cfg = window.__CONFIG__;
    var logs = [];
    var errorCount = 0;
    var api = (window.__codelab = { logs: logs, results: null, done: false });
    window.__lc = 0;

    function post(msg) {
      msg.codelab = true;
      msg.runId = cfg.runId;
      try {
        parent.postMessage(msg, '*');
      } catch (e) {}
    }

    /* ---- pretty printer for console output ---- */
    function isIdent(k) {
      return /^[A-Za-z_$][\w$]*$/.test(k);
    }
    function inspect(v, depth, seen) {
      depth = depth || 0;
      seen = seen || [];
      var t = typeof v;
      if (v === null) return 'null';
      if (t === 'undefined') return 'undefined';
      if (t === 'string') return depth ? "'" + v.replace(/'/g, "\\'") + "'" : v;
      if (t === 'number' || t === 'boolean') return String(v);
      if (t === 'bigint') return String(v) + 'n';
      if (t === 'symbol') return v.toString();
      if (t === 'function') return '\u0192 ' + (v.name || '(anonymous)') + '()';
      try {
        if (v instanceof Error) return v.name + ': ' + v.message;
        if (typeof Node !== 'undefined' && v instanceof Node) {
          if (v.nodeType === 1)
            return '<' + v.tagName.toLowerCase() + (v.id ? ' id="' + v.id + '"' : '') + (v.className && typeof v.className === 'string' ? ' class="' + v.className + '"' : '') + '>';
          return v.nodeName;
        }
        if (seen.indexOf(v) > -1) return '[Circular]';
        if (depth > 3) return Array.isArray(v) ? '[\u2026]' : '{\u2026}';
        seen = seen.concat([v]);
        if (Array.isArray(v)) {
          var items = v.slice(0, 100).map(function (x) {
            return inspect(x, depth + 1, seen);
          });
          if (v.length > 100) items.push('\u2026 ' + (v.length - 100) + ' more');
          return '[' + items.join(', ') + ']';
        }
        if (v instanceof Map) {
          var m = [];
          v.forEach(function (val, key) {
            m.push(inspect(key, depth + 1, seen) + ' => ' + inspect(val, depth + 1, seen));
          });
          return 'Map(' + v.size + ') {' + m.join(', ') + '}';
        }
        if (v instanceof Set) {
          var s = [];
          v.forEach(function (val) {
            s.push(inspect(val, depth + 1, seen));
          });
          return 'Set(' + v.size + ') {' + s.join(', ') + '}';
        }
        if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
        if (v instanceof RegExp) return String(v);
        if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise {\u2026}';
        var keys = Object.keys(v);
        var ctor = v.constructor && v.constructor.name && v.constructor.name !== 'Object' ? v.constructor.name + ' ' : '';
        if (!keys.length) return ctor + '{}';
        return (
          ctor +
          '{ ' +
          keys
            .slice(0, 100)
            .map(function (k) {
              var val;
              try {
                val = inspect(v[k], depth + 1, seen);
              } catch (e) {
                val = '[Getter threw]';
              }
              return (isIdent(k) ? k : JSON.stringify(k)) + ': ' + val;
            })
            .join(', ') +
          ' }'
        );
      } catch (e) {
        return '[Object]';
      }
    }

    function format(args) {
      var a = Array.prototype.slice.call(args);
      if (typeof a[0] === 'string' && a[0].indexOf('%') > -1 && a.length > 1) {
        var i = 1;
        var s = a[0].replace(/%([sdifoOjc%])/g, function (m, c) {
          if (c === '%') return '%';
          if (i >= a.length) return m;
          var v = a[i++];
          if (c === 'c') return '';
          if (c === 's') return typeof v === 'string' ? v : inspect(v, 1);
          if (c === 'd' || c === 'i') return String(parseInt(v, 10));
          if (c === 'f') return String(parseFloat(v));
          return inspect(v, 1);
        });
        a = [s].concat(a.slice(i));
      }
      return a
        .map(function (x) {
          return inspect(x, 0);
        })
        .join(' ');
    }

    /* ---- console / dialogs / errors ---- */
    ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
      var orig = console[level];
      console[level] = function () {
        var text = format(arguments);
        if (/^Download the React DevTools/.test(text)) return;
        if (level === 'error') errorCount++;
        logs.push(text);
        post({ type: 'console', level: level === 'debug' ? 'log' : level, text: text });
        try {
          orig && orig.apply(console, arguments);
        } catch (e) {}
      };
    });
    console.clear = function () {
      logs.length = 0;
      post({ type: 'clear' });
    };
    console.table = function (d) {
      console.log(d);
    };
    window.alert = function (m) {
      console.log('[alert] ' + m);
    };
    window.confirm = function (m) {
      console.log('[confirm] ' + m + ' \u2192 true');
      return true;
    };
    window.prompt = function (m, d) {
      console.log('[prompt] ' + m + ' \u2192 ' + (d || '(empty)'));
      return d || '';
    };

    function reportError(prefix, err, line) {
      errorCount++;
      var text = prefix + (err instanceof Error ? err.name + ': ' + err.message : inspect(err, 1));
      logs.push(text);
      post({ type: 'console', level: 'error', text: text, line: line || null });
    }
    window.addEventListener(
      'error',
      function (e) {
        if (e.target && e.target !== window) {
          errorCount++;
          post({ type: 'console', level: 'error', text: 'Could not load ' + (e.target.src || e.target.href) });
          return;
        }
        reportError('Uncaught ', e.error || new Error(e.message), e.lineno);
      },
      true
    );
    window.addEventListener('unhandledrejection', function (e) {
      reportError('Uncaught (in promise) ', e.reason);
    });

    /* ---- helpers handed to the checks ---- */
    function find(sel, text) {
      var list = [].slice.call(document.querySelectorAll(sel));
      if (text == null) return list[0] || null;
      for (var i = 0; i < list.length; i++) if ((list[i].textContent || '').trim() === text) return list[i];
      return null;
    }
    function all(sel) {
      return [].slice.call(document.querySelectorAll(sel));
    }
    function describe(sel, text) {
      return sel + (text != null ? ' with the text "' + text + '"' : '');
    }
    function need(target, text) {
      if (typeof target !== 'string') return target;
      var el = find(target, text);
      if (!el) throw new Error('Could not find ' + describe(target, text) + ' on the page');
      return el;
    }
    function text(sel, label) {
      return (need(sel, label).textContent || '').trim();
    }
    function sleep(ms) {
      return new Promise(function (r) {
        setTimeout(r, ms == null ? 30 : ms);
      });
    }
    function click(target, label) {
      need(target, label).click();
      return sleep(30);
    }
    function type(target, value) {
      var el = need(target);
      var proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return sleep(30);
    }
    function show(v) {
      return typeof v === 'string' ? JSON.stringify(v) : inspect(v, 1);
    }
    function same(a, b) {
      if (a && b && typeof a === 'object' && typeof b === 'object') {
        try {
          return JSON.stringify(a) === JSON.stringify(b);
        } catch (e) {
          return false;
        }
      }
      return a === b || (a !== a && b !== b);
    }
    function eq(actual, expected, label) {
      if (!same(actual, expected))
        throw new Error((label ? label + ': ' : '') + 'expected ' + show(expected) + ' but got ' + show(actual));
    }
    function ok(cond, msg) {
      if (!cond) throw new Error(msg || 'Not quite there yet');
    }

    async function runTests() {
      var results = [];
      for (var i = 0; i < cfg.tests.length; i++) {
        var t = cfg.tests[i];
        var res = { name: t.name, pass: true, message: '' };
        try {
          var fn = new Function('q', 'qa', 'text', 'click', 'type', 'sleep', 'eq', 'ok', 'logs', 'source', 'return (async function(){' + t.run + '\n})()');
          var timer;
          var out = await Promise.race([
            fn(find, all, text, click, type, sleep, eq, ok, logs, cfg.source),
            new Promise(function (_, rej) {
              timer = setTimeout(function () {
                rej(new Error('Timed out after 4 seconds'));
              }, 4000);
            }),
          ]);
          clearTimeout(timer);
          if (out === false) throw new Error('Not quite there yet');
        } catch (e) {
          res.pass = false;
          res.message = e && e.message ? e.message : String(e);
          if (e && e.name && e.name !== 'Error') res.message = e.name + ': ' + res.message;
        }
        results.push(res);
      }
      return results;
    }

    /* ---- React mounting ---- */
    var userMadeRoot = false;
    var realCreateRoot = null;
    function prepareReact() {
      Object.keys(React).forEach(function (k) {
        if (/^(use[A-Z]|createContext$|Fragment$|memo$|forwardRef$|lazy$|Suspense$)/.test(k)) window[k] = React[k];
      });
      realCreateRoot = ReactDOM.createRoot;
      ReactDOM.createRoot = function () {
        userMadeRoot = true;
        return realCreateRoot.apply(ReactDOM, arguments);
      };
    }
    async function mountReact() {
      var rootEl = document.getElementById('root');
      if (!userMadeRoot) {
        var Comp;
        try {
          Comp = window.eval('typeof App !== "undefined" ? App : undefined');
        } catch (e) {}
        if (!Comp) {
          if (!errorCount) console.error('Define a component named App. The preview renders <App /> for you.');
          return;
        }
        realCreateRoot.call(ReactDOM, rootEl).render(React.createElement(Comp));
      }
      for (var i = 0; i < 100 && !rootEl.childNodes.length; i++) await sleep(10);
    }

    api.start = async function () {
      try {
        if (cfg.kind === 'react') prepareReact();
        var s = document.createElement('script');
        s.textContent = cfg.compiled;
        document.body.appendChild(s);
        await sleep(0); // let the learner's script finish defining things
        if (cfg.kind === 'react') await mountReact();
        if (cfg.runTests) {
          if (errorCount) {
            api.results = { crashed: true, results: [] };
          } else {
            api.results = { crashed: false, results: await runTests() };
          }
          post({ type: 'tests', crashed: api.results.crashed, results: api.results.results });
        }
      } catch (e) {
        reportError('Uncaught ', e);
        if (cfg.runTests) {
          api.results = { crashed: true, results: [] };
          post({ type: 'tests', crashed: true, results: [] });
        }
      }
      api.done = true;
      post({ type: 'ran' });
    };
  }

  /* ------------------------------------------------------------------ */
  /* Preview document                                                    */
  /* ------------------------------------------------------------------ */

  var BASE_CSS =
    '*,*::before,*::after{box-sizing:border-box}' +
    'html{color-scheme:light}' +
    'body{margin:0;padding:18px;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1b2330;background:#fff}' +
    'h1,h2,h3{line-height:1.2;margin:0 0 .5em}' +
    'p{margin:0 0 .75em}' +
    'button{font:inherit;padding:6px 14px;border-radius:8px;border:1px solid #c5cdd8;background:#f1f4f8;color:inherit;cursor:pointer}' +
    'button:hover{background:#e6ebf2}' +
    'input,select,textarea{font:inherit;padding:6px 10px;border-radius:8px;border:1px solid #c5cdd8;max-width:100%}' +
    'ul,ol{padding-left:1.25em}';

  function safeJson(obj) {
    return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }

  function buildSrcdoc(o) {
    var kind = o.kind;
    var cfg = {
      kind: kind,
      compiled: o.compiled,
      source: o.source || '',
      runTests: !!o.runTests,
      tests: o.tests || [],
      runId: o.runId || 0,
    };
    var vendor = o.vendorBase == null ? '/vendor/' : o.vendorBase;
    var body = kind === 'react' ? '<div id="root"></div>' : o.stage || '<p style="color:#7b849c">This lesson has no page. Your output appears in the Console below.</p>';
    var libs =
      kind === 'react'
        ? '<script src="' + vendor + 'react.development.js"></script>' + '<script src="' + vendor + 'react-dom.development.js"></script>'
        : '';
    return (
      '<!doctype html><html><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Preview</title>' +
      '<style>' + BASE_CSS + '</style>' +
      '<style id="user-css">' + String(o.css || '').replace(/<\/style/gi, '<\\/style') + '</style>' +
      '</head><body>' +
      body +
      '<script>window.__CONFIG__=' + safeJson(cfg) + ';</script>' +
      '<script>(' + runtime.toString() + ')();</script>' +
      libs +
      '<script>window.__codelab.start();</script>' +
      '</body></html>'
    );
  }

  return { compile: compile, explainError: explainError, buildSrcdoc: buildSrcdoc, preprocess: preprocess };
});
