/*
 * CodeLab lessons
 *
 * Every lesson has:
 *   code / css   starter code the learner edits (css is optional: adds a CSS tab)
 *   solution     the reference answer (cssSolution if the CSS tab needs changes)
 *   tests        the "Check my answer" requirements. Each test body runs inside the
 *                preview after the learner's code and can use:
 *                  q(sel[, text])  first matching element (or null)
 *                  qa(sel)         array of matching elements
 *                  text(sel)       trimmed textContent (throws if missing)
 *                  click(sel[, text]) / type(sel, value)   (async: use await)
 *                  sleep(ms), eq(actual, expected, label), ok(cond, message)
 *                  logs (console lines), source (the learner's code)
 *
 * Writing HTML inside the template strings below: use &#96; for a backtick and
 * $&#123; for "${" so they are not treated as template syntax.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CodeLabLessons = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var TRACKS = [
    { id: 'js', label: 'JavaScript' },
    { id: 'react', label: 'React' },
  ];

  var LESSONS = [
    /* ================================================================ */
    /* JAVASCRIPT                                                        */
    /* ================================================================ */
    {
      id: 'js-variables',
      track: 'js',
      title: 'Variables and text',
      blurb: 'Store values, build sentences',
      learn: `
<p>A <b>variable</b> is a named box that holds a value. Use <code>const</code> when the value will not be reassigned and <code>let</code> when it will.</p>
<p>Text in backticks (&#96;like this&#96;) is a <b>template literal</b>. Anything inside <code>$&#123;&#125;</code> is replaced by its value.</p>`,
      try: [
        'Change <code>userName</code> to your own name. Watch the first and third console lines change.',
        'Change <code>age</code> to <code>40</code>. The "next year" number updates by itself.',
        'Add <code>age = age + 1;</code> on a new line before the logs. Now change <code>let</code> to <code>const</code> and read the error.',
      ],
      challenge:
        'Create a <code>const</code> called <code>city</code> (a string) and a <code>let</code> called <code>temperature</code> (a number). Then log <b>one</b> sentence that uses both, like <code>It is 24°C in Paris</code>.',
      hints: [
        'Declare them with <code>const city = \'Paris\';</code> and <code>let temperature = 24;</code>.',
        'Log with a template literal: <code>console.log(&#96;It is $&#123;temperature&#125;°C in $&#123;city&#125;&#96;);</code>',
      ],
      code: `// Change these values, then watch the Console on the right.
const userName = 'Ada';
let age = 36;

console.log('Name:', userName);
console.log('Age:', age);
console.log(\`Hi \${userName}, next year you will be \${age + 1}.\`);

// YOUR TURN
// 1) Create a const called city (a string)
//    and a let called temperature (a number).
// 2) Log ONE sentence that uses both, e.g.  It is 24°C in Paris
`,
      solution: `const userName = 'Ada';
let age = 36;

console.log('Name:', userName);
console.log('Age:', age);
console.log(\`Hi \${userName}, next year you will be \${age + 1}.\`);

const city = 'Paris';
let temperature = 24;
console.log(\`It is \${temperature}°C in \${city}\`);
`,
      tests: [
        { name: 'city is a string, declared with const', run: `ok(/const\\s+city\\b/.test(source), 'Declare it with const city = ...'); eq(typeof city, 'string');` },
        { name: 'temperature is a number, declared with let', run: `ok(/let\\s+temperature\\b/.test(source), 'Declare it with let temperature = ...'); eq(typeof temperature, 'number');` },
        { name: 'one log line contains both values', run: `ok(typeof city === 'string' && typeof temperature === 'number', 'Create city and temperature first'); ok(logs.some(function (l) { return l.includes(city) && l.includes(String(temperature)); }), 'Log one line that contains both the city and the temperature');` },
      ],
    },

    {
      id: 'js-functions',
      track: 'js',
      title: 'Functions',
      blurb: 'Reusable steps with inputs',
      learn: `
<p>A <b>function</b> packages steps you can run again and again. It takes <b>parameters</b> (inputs) and gives something back with <code>return</code>.</p>
<p>There are two common ways to write one: a <code>function</code> declaration and a shorter <b>arrow function</b> <code>(a, b) =&gt; a + b</code>.</p>`,
      try: [
        'Call <code>add</code> with different numbers in the <code>console.log</code>.',
        'Delete the word <code>return</code> in <code>add</code> and see what gets logged.',
        'Rewrite <code>add</code> as an arrow function: <code>const add = (a, b) =&gt; a + b;</code>',
      ],
      challenge:
        'Write <code>double(n)</code> that returns <code>n</code> times 2. Then write an <b>arrow function</b> <code>greet(person)</code> that returns <code>"Hello, Sam!"</code> when called with <code>\'Sam\'</code>.',
      hints: [
        '<code>function double(n) { return n * 2; }</code>',
        'Arrow syntax: <code>const greet = (person) =&gt; \'Hello, \' + person + \'!\';</code>',
      ],
      code: `function add(a, b) {
  return a + b;
}

console.log(add(2, 3)); // try your own numbers

// YOUR TURN
// 1) Write a function  double(n)  that returns n times 2.
// 2) Write an ARROW function  greet(person)  that returns  "Hello, <person>!"
//    greet('Sam') -> "Hello, Sam!"

console.log(typeof double, typeof greet);
`,
      solution: `function add(a, b) {
  return a + b;
}

console.log(add(2, 3));

function double(n) {
  return n * 2;
}

const greet = (person) => \`Hello, \${person}!\`;

console.log(double(4), greet('Sam'));
`,
      tests: [
        { name: 'double(4) returns 8', run: `eq(typeof double, 'function', 'double should be a function'); eq(double(4), 8); eq(double(-1.5), -3);` },
        { name: "greet('Sam') returns \"Hello, Sam!\"", run: `eq(typeof greet, 'function', 'greet should be a function'); eq(greet('Sam'), 'Hello, Sam!'); eq(greet('Ada'), 'Hello, Ada!');` },
        { name: 'greet is written as an arrow function', run: `ok(/greet\\s*=\\s*(\\([^)]*\\)|\\w+)\\s*=>/.test(source), 'Use arrow syntax: const greet = (person) => ...');` },
      ],
    },

    {
      id: 'js-conditionals',
      track: 'js',
      title: 'Making decisions',
      blurb: 'if, else and comparisons',
      learn: `
<p><code>if</code> / <code>else if</code> / <code>else</code> choose which code runs. Conditions use comparisons: <code>&lt;</code>, <code>&gt;=</code>, <code>===</code> (strictly equal), and can be combined with <code>&amp;&amp;</code> (and) / <code>||</code> (or).</p>
<p>JavaScript checks the branches <b>from top to bottom</b> and runs the first one that is true.</p>`,
      try: [
        'Change <code>hour</code> to <code>9</code>, then <code>20</code>.',
        'Swap the first two conditions around. Does the output still make sense?',
        'Replace the whole chain with a ternary: <code>console.log(hour &lt; 12 ? \'Morning\' : \'Later\')</code>',
      ],
      challenge: 'Write <code>grade(score)</code>: return <code>\'A\'</code> for 90 and above, <code>\'B\'</code> for 80 to 89, <code>\'C\'</code> for 70 to 79, otherwise <code>\'F\'</code>.',
      hints: ['Check the highest score first: <code>if (score &gt;= 90) return \'A\';</code>', 'Add <code>else if (score &gt;= 80)</code> and <code>else if (score &gt;= 70)</code>, then a final <code>return \'F\'</code>.'],
      code: `const hour = 14;

if (hour < 12) {
  console.log('Good morning');
} else if (hour < 18) {
  console.log('Good afternoon');
} else {
  console.log('Good evening');
}

// YOUR TURN
// grade(score) returns:
//   'A' for 90 and above, 'B' for 80-89, 'C' for 70-79, otherwise 'F'
function grade(score) {
  return '?';
}

console.log(grade(95), grade(85), grade(72), grade(10));
`,
      solution: `const hour = 14;

if (hour < 12) {
  console.log('Good morning');
} else if (hour < 18) {
  console.log('Good afternoon');
} else {
  console.log('Good evening');
}

function grade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return 'F';
}

console.log(grade(95), grade(85), grade(72), grade(10));
`,
      tests: [
        { name: '90 and above is an A', run: `eq(grade(100), 'A'); eq(grade(90), 'A');` },
        { name: '80 to 89 is a B', run: `eq(grade(89), 'B'); eq(grade(80), 'B');` },
        { name: '70 to 79 is a C', run: `eq(grade(79), 'C'); eq(grade(70), 'C');` },
        { name: 'anything lower is an F', run: `eq(grade(69), 'F'); eq(grade(0), 'F');` },
      ],
    },

    {
      id: 'js-loops',
      track: 'js',
      title: 'Loops',
      blurb: 'Repeat work without copy-paste',
      learn: `
<p>A <code>for</code> loop has three parts: where to start, when to keep going, and how to step forward.</p>
<pre><code>for (let i = 1; i &lt;= 5; i++) { ... }</code></pre>
<p>Use loops to build up a result: start with a variable (a total, an empty array) and update it each time around.</p>`,
      try: [
        'Change <code>i &lt;= 5</code> to <code>i &lt;= 10</code>.',
        'Change <code>i++</code> to <code>i += 2</code>. What do you get?',
        'Make the loop count down: <code>for (let i = 5; i &gt;= 1; i--)</code>',
      ],
      challenge: 'Write <code>sumTo(n)</code> that adds <code>1 + 2 + ... + n</code> (<code>sumTo(4)</code> is 10). Then write <code>evens(max)</code> that returns an <b>array</b> of the even numbers from 2 up to <code>max</code> (<code>evens(7)</code> is <code>[2, 4, 6]</code>).',
      hints: ['Keep a running <code>let total = 0;</code> and do <code>total += i</code> inside the loop.', 'In <code>evens</code>, loop from 1 to <code>max</code> and <code>result.push(i)</code> when <code>i % 2 === 0</code>.'],
      code: `for (let i = 1; i <= 5; i++) {
  console.log('Step', i);
}

// YOUR TURN
// 1) sumTo(n): add up 1 + 2 + ... + n      sumTo(4) -> 10
// 2) evens(max): an ARRAY of even numbers from 2 up to max
//                evens(7) -> [2, 4, 6]
function sumTo(n) {
  // use a loop!
  return 0;
}

function evens(max) {
  const result = [];
  // loop here
  return result;
}

console.log(sumTo(4), evens(7));
`,
      solution: `for (let i = 1; i <= 5; i++) {
  console.log('Step', i);
}

function sumTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}

function evens(max) {
  const result = [];
  for (let i = 1; i <= max; i++) {
    if (i % 2 === 0) result.push(i);
  }
  return result;
}

console.log(sumTo(4), evens(7));
`,
      tests: [
        { name: 'sumTo(4) is 10 and sumTo(100) is 5050', run: `eq(sumTo(4), 10); eq(sumTo(100), 5050); eq(sumTo(0), 0);` },
        { name: 'evens(7) is [2, 4, 6]', run: `eq(evens(7), [2, 4, 6]); eq(evens(1), []);` },
        { name: 'evens(10) includes 10', run: `eq(evens(10), [2, 4, 6, 8, 10]);` },
      ],
    },

    {
      id: 'js-arrays',
      track: 'js',
      title: 'Arrays: map, filter, reduce',
      blurb: 'Transform lists of data',
      learn: `
<p>Arrays hold ordered lists. Three methods do most of the daily work:</p>
<p><code>map</code> turns every item into something else. <code>filter</code> keeps only the items that pass a test. <code>reduce</code> boils the list down to a single value.</p>
<p>None of them change the original array. They give you a new one.</p>`,
      try: [
        'Change the numbers in <code>numbers</code> and see all three results update.',
        'Change <code>n &gt; 2</code> to <code>n % 2 === 0</code> to keep only even numbers.',
        'Change the <code>0</code> at the end of <code>reduce</code> to <code>100</code>. That is the starting total.',
      ],
      challenge: 'For the <code>prices</code> list: <code>withTax</code> is every price plus 10% tax (multiply by 1.1), <code>cheap</code> is only the prices under 50, and <code>total</code> is the sum of all prices.',
      hints: ['<code>const withTax = prices.map(p =&gt; p * 1.1);</code>', '<code>const cheap = prices.filter(p =&gt; p &lt; 50);</code>', '<code>const total = prices.reduce((sum, p) =&gt; sum + p, 0);</code>'],
      code: `const numbers = [1, 2, 3, 4, 5];

const doubled = numbers.map((n) => n * 2);
const big = numbers.filter((n) => n > 2);
const sum = numbers.reduce((total, n) => total + n, 0);

console.log(doubled, big, sum);

// YOUR TURN: a shopping cart
const prices = [120, 45, 80, 15];

// 1) withTax: every price plus 10% tax (hint: map, p * 1.1)
const withTax = [];

// 2) cheap: only the prices under 50 (hint: filter)
const cheap = [];

// 3) total: the sum of all the prices (hint: reduce)
const total = 0;

console.log({ withTax, cheap, total });
`,
      solution: `const numbers = [1, 2, 3, 4, 5];

const doubled = numbers.map((n) => n * 2);
const big = numbers.filter((n) => n > 2);
const sum = numbers.reduce((total, n) => total + n, 0);

console.log(doubled, big, sum);

const prices = [120, 45, 80, 15];

const withTax = prices.map((p) => p * 1.1);
const cheap = prices.filter((p) => p < 50);
const total = prices.reduce((sum, p) => sum + p, 0);

console.log({ withTax, cheap, total });
`,
      tests: [
        { name: 'withTax adds 10% to every price', run: `ok(Array.isArray(withTax) && withTax.length === 4, 'withTax should be an array with 4 prices'); eq(withTax.map(function (x) { return Math.round(x * 100) / 100; }), [132, 49.5, 88, 16.5]);` },
        { name: 'cheap keeps only prices under 50', run: `eq(cheap, [45, 15]);` },
        { name: 'total is the sum of the prices', run: `eq(total, 260);` },
      ],
    },

    {
      id: 'js-objects',
      track: 'js',
      title: 'Objects',
      blurb: 'Group related data together',
      learn: `
<p>An <b>object</b> groups named values (<i>properties</i>). Read them with <code>user.first</code> or <code>user['first']</code>.</p>
<p><b>Destructuring</b> pulls properties out into variables. The <b>spread</b> operator <code>{ ...user }</code> copies an object so you can change the copy without touching the original. React relies on this idea a lot.</p>`,
      try: [
        'Add a new property, like <code>city: \'NYC\'</code>, to <code>user</code> and log it.',
        'Change <code>age: user.age + 1</code> to <code>age: 99</code> in <code>older</code>. Notice <code>user</code> stays the same.',
        'Remove the <code>...user</code> from <code>older</code> and see what is lost.',
      ],
      challenge: 'Write <code>fullName(person)</code> that returns <code>"Grace Hopper"</code> for the user above, and <code>birthday(person)</code> that returns a <b>new</b> object with <code>age</code> increased by 1. The original must not change.',
      hints: ['<code>return person.first + \' \' + person.last;</code>', '<code>return { ...person, age: person.age + 1 };</code>'],
      code: `const user = { first: 'Grace', last: 'Hopper', age: 85 };

console.log(user.first);      // dot access
console.log(user['last']);    // bracket access

const { first, age } = user;  // destructuring
console.log(first, age);

const older = { ...user, age: user.age + 1 }; // copy, then change one thing
console.log(older, user);

// YOUR TURN
// 1) fullName(person)  ->  "Grace Hopper"
// 2) birthday(person)  ->  a NEW object with age + 1 (do not change the original)
function fullName(person) {
  return '';
}

function birthday(person) {
  return person;
}
`,
      solution: `const user = { first: 'Grace', last: 'Hopper', age: 85 };

console.log(user.first);
console.log(user['last']);

const { first, age } = user;
console.log(first, age);

const older = { ...user, age: user.age + 1 };
console.log(older, user);

function fullName(person) {
  return person.first + ' ' + person.last;
}

function birthday(person) {
  return { ...person, age: person.age + 1 };
}
`,
      tests: [
        { name: 'fullName joins first and last name', run: `eq(fullName({ first: 'Ada', last: 'Lovelace' }), 'Ada Lovelace'); eq(fullName({ first: 'Grace', last: 'Hopper' }), 'Grace Hopper');` },
        { name: 'birthday returns an object with age + 1', run: `var r = birthday({ first: 'A', last: 'B', age: 10 }); eq(r.age, 11); eq(r.first, 'A'); eq(r.last, 'B');` },
        { name: 'birthday does not change the original object', run: `var p = { first: 'A', last: 'B', age: 10 }; var r = birthday(p); eq(p.age, 10, 'The original age changed'); ok(r !== p, 'Return a new object instead of the same one');` },
      ],
    },

    {
      id: 'js-dom',
      track: 'js',
      title: 'Changing the page (DOM)',
      blurb: 'Select elements and edit them',
      stage: `<h1 id="title">Hello, DOM!</h1>
<p id="msg">I am a paragraph.</p>
<button id="btn">A button</button>`,
      learn: `
<p>The <b>DOM</b> is the live tree of elements that makes up the page. JavaScript can find an element with <code>document.querySelector('#id')</code> and change its text, styles or classes. The preview updates straight away.</p>
<p>Handy properties: <code>textContent</code>, <code>style.color</code>, and <code>classList.add('name')</code>.</p>`,
      try: [
        'Change the text assigned to <code>title.textContent</code>.',
        'Remove the <code>//</code> in front of the <code>title.style.color</code> line, then try <code>\'royalblue\'</code> and <code>\'#ff7a00\'</code>.',
        'Switch to the <b>styles.css</b> tab and change the <code>.highlight</code> colours.',
      ],
      challenge: 'Using JavaScript: (1) change the paragraph <code>#msg</code> to say <code>I changed this with JavaScript</code>, (2) give it the CSS class <code>highlight</code>, (3) change the button <code>#btn</code> text to <code>Click me</code>.',
      hints: ['<code>const msg = document.querySelector(\'#msg\');</code> then <code>msg.textContent = \'...\';</code>', '<code>msg.classList.add(\'highlight\');</code>', 'Do the same for <code>#btn</code> with <code>textContent</code>.'],
      code: `const title = document.querySelector('#title');
title.textContent = 'Hello, DOM!'; // change this text

// title.style.color = 'tomato';   // remove the // to try me

// YOUR TURN
// 1) Change the paragraph (#msg) text to: I changed this with JavaScript
// 2) Give the paragraph the CSS class "highlight" (see the CSS tab)
// 3) Change the button (#btn) text to: Click me
`,
      css: `.highlight {
  background: #ffe27a;
  padding: 2px 8px;
  border-radius: 6px;
}
`,
      solution: `const title = document.querySelector('#title');
title.textContent = 'Hello, DOM!';

const msg = document.querySelector('#msg');
msg.textContent = 'I changed this with JavaScript';
msg.classList.add('highlight');

document.querySelector('#btn').textContent = 'Click me';
`,
      tests: [
        { name: 'the paragraph says "I changed this with JavaScript"', run: `eq(text('#msg'), 'I changed this with JavaScript');` },
        { name: 'the paragraph has the class "highlight"', run: `ok(q('#msg') && q('#msg').classList.contains('highlight'), 'Add the class with msg.classList.add(\\'highlight\\')');` },
        { name: 'the button says "Click me"', run: `eq(text('#btn'), 'Click me');` },
      ],
    },

    {
      id: 'js-events',
      track: 'js',
      title: 'Reacting to clicks',
      blurb: 'Event listeners and state in a variable',
      stage: `<button id="inc">+1</button>
<button id="reset">Reset</button>
<p>Count: <strong id="count">0</strong></p>`,
      learn: `
<p>An <b>event listener</b> runs your function when something happens: <code>button.addEventListener('click', () =&gt; { ... })</code>.</p>
<p>The page does not update on its own when a variable changes. You have to write the new value into the page yourself. (Remember this: it is exactly the problem React solves later.)</p>`,
      try: [
        'Click <b>+1</b> in the preview and look at the console.',
        'Change the <code>console.log</code> message to something else.',
        'Add <code>alert(\'hi\')</code> inside the listener. (Alerts show up in the console here.)',
      ],
      challenge: 'When <b>+1</b> is clicked, add 1 to <code>count</code> and show it inside <code>#count</code>. When <b>Reset</b> is clicked, set <code>count</code> back to 0 and show that.',
      hints: ['Inside the click function: <code>count = count + 1;</code> then <code>countEl.textContent = count;</code>', 'Add a second <code>addEventListener</code> for <code>#reset</code> that sets <code>count = 0</code> and updates the text too.'],
      code: `const incBtn = document.querySelector('#inc');
const resetBtn = document.querySelector('#reset');
const countEl = document.querySelector('#count');
let count = 0;

incBtn.addEventListener('click', () => {
  console.log('clicked!');
});

// YOUR TURN
// 1) When +1 is clicked: add 1 to count and show it in #count.
// 2) When Reset is clicked: set count back to 0 and show it.
`,
      solution: `const incBtn = document.querySelector('#inc');
const resetBtn = document.querySelector('#reset');
const countEl = document.querySelector('#count');
let count = 0;

incBtn.addEventListener('click', () => {
  count = count + 1;
  countEl.textContent = count;
});

resetBtn.addEventListener('click', () => {
  count = 0;
  countEl.textContent = count;
});
`,
      tests: [
        { name: '+1 increases the number on the page', run: `await click('#inc'); await click('#inc'); await click('#inc'); eq(text('#count'), '3');` },
        { name: 'Reset sets it back to 0', run: `await click('#reset'); eq(text('#count'), '0');` },
        { name: 'counting works again after a reset', run: `await click('#inc'); eq(text('#count'), '1');` },
      ],
    },

    {
      id: 'js-create',
      track: 'js',
      title: 'Building elements from data',
      blurb: 'Loop over an array to make a list',
      stage: `<h2>Fruit</h2>
<ul id="list"></ul>`,
      learn: `
<p>You rarely type every element by hand. Instead you keep data in an array and <b>generate</b> the elements: <code>document.createElement('li')</code>, set its text, then <code>list.appendChild(li)</code>.</p>
<p>Change the data, run again, and the page follows. That "UI is a function of data" idea is the heart of React.</p>`,
      try: [
        'Change the text of the one <code>li</code> to your own.',
        'Add <code>li.style.color = \'tomato\'</code> before <code>appendChild</code>.',
        'Copy the last three lines to add a second item by hand. Then think about why a loop is better.',
      ],
      challenge: 'Replace the hand-built item with a loop: for each entry of <code>fruits</code>, add one <code>&lt;li&gt;</code> showing its name. Afterwards, add <code>\'Date\'</code> to the array. The page should grow without any other change.',
      hints: ['<code>for (const fruit of fruits) { ... }</code>', 'Inside the loop: <code>const li = document.createElement(\'li\'); li.textContent = fruit; list.appendChild(li);</code>'],
      code: `const fruits = ['Apple', 'Banana', 'Cherry'];
const list = document.querySelector('#list');

// One list item, built by hand:
const li = document.createElement('li');
li.textContent = 'Hello from JS';
list.appendChild(li);

// YOUR TURN
// Replace the code above with a loop over fruits that adds one <li> per fruit.
// Then add 'Date' to the array: the page updates without other changes.
`,
      solution: `const fruits = ['Apple', 'Banana', 'Cherry', 'Date'];
const list = document.querySelector('#list');

for (const fruit of fruits) {
  const li = document.createElement('li');
  li.textContent = fruit;
  list.appendChild(li);
}
`,
      tests: [
        { name: 'one <li> for every fruit', run: `eq(qa('#list li').length, fruits.length, 'Number of list items');` },
        { name: 'each <li> shows its fruit name', run: `eq(qa('#list li').map(function (li) { return li.textContent.trim(); }), fruits);` },
        { name: "'Date' is in the fruits array", run: `ok(fruits.includes('Date'), "Add 'Date' to the fruits array");` },
      ],
    },

    {
      id: 'js-closures',
      track: 'js',
      title: 'Closures',
      blurb: 'Functions that remember',
      learn: `
<p>A function remembers the variables that were around when it was <b>created</b>. That is called a <b>closure</b>.</p>
<p>In <code>makeCounter</code>, the returned function keeps access to <code>count</code> even after <code>makeCounter</code> has finished. Every call to <code>makeCounter()</code> creates a separate <code>count</code>. React hooks lean on this idea.</p>`,
      try: [
        'Create a second counter, <code>const b = makeCounter();</code> and log <code>b()</code>. It starts from 1 because it has its own <code>count</code>.',
        'Change <code>count++</code> to <code>count += 10</code>.',
        'Move <code>let count = 0;</code> out of the function (above it) and watch what changes.',
      ],
      challenge: 'Write <code>makeAdder(x)</code> that returns a function. That function takes <code>y</code> and returns <code>x + y</code> (<code>makeAdder(5)(3)</code> is 8). Then write <code>makeCounterFrom(start)</code>: like <code>makeCounter</code>, but the first call returns <code>start + 1</code>.',
      hints: ['<code>function makeAdder(x) { return function (y) { return x + y; }; }</code>', 'Start from <code>let count = start;</code> and use the same pattern as <code>makeCounter</code>.'],
      code: `function makeCounter() {
  let count = 0;
  return function () {
    count++;
    return count;
  };
}

const a = makeCounter();
console.log(a(), a(), a()); // 1 2 3

// YOUR TURN
// 1) makeAdder(x) returns a function that takes y and returns x + y
//      const add5 = makeAdder(5);   add5(3) -> 8
// 2) makeCounterFrom(start): like makeCounter, but the first call returns start + 1
function makeAdder(x) {
}

function makeCounterFrom(start) {
}
`,
      solution: `function makeCounter() {
  let count = 0;
  return function () {
    count++;
    return count;
  };
}

const a = makeCounter();
console.log(a(), a(), a());

function makeAdder(x) {
  return function (y) {
    return x + y;
  };
}

function makeCounterFrom(start) {
  let count = start;
  return function () {
    count++;
    return count;
  };
}
`,
      tests: [
        { name: 'makeAdder(5)(3) is 8', run: `eq(makeAdder(5)(3), 8);` },
        { name: 'each adder remembers its own x', run: `var one = makeAdder(1); var ten = makeAdder(10); eq(one(1), 2); eq(ten(1), 11); eq(one(5), 6);` },
        { name: 'makeCounterFrom(10) returns 11, then 12', run: `var c = makeCounterFrom(10); eq(c(), 11); eq(c(), 12);` },
        { name: 'two counters do not share their count', run: `var c1 = makeCounterFrom(0); var c2 = makeCounterFrom(100); c1(); c1(); eq(c2(), 101);` },
      ],
    },

    {
      id: 'js-json',
      track: 'js',
      title: 'Errors and JSON',
      blurb: 'try/catch and turning data into text',
      learn: `
<p><code>JSON.stringify</code> turns data into text you can store or send. <code>JSON.parse</code> turns it back. If the text is not valid JSON, <code>JSON.parse</code> <b>throws an error</b>.</p>
<p><code>try { ... } catch (err) { ... }</code> lets your program recover from an error instead of crashing.</p>`,
      try: [
        'Change the broken JSON string so it is valid, for example <code>\'{ "ok": true }\'</code>. The catch no longer runs.',
        'Log <code>err.message</code> in the <code>catch</code> block.',
        'Add another skill to the <code>skills</code> array and see it in the JSON.',
      ],
      challenge: 'Write <code>safeParse(str)</code>: return the parsed value, or <code>null</code> when <code>str</code> is not valid JSON. (<code>safeParse(\'{"a":1}\')</code> gives <code>{ a: 1 }</code>, and <code>safeParse(\'nope\')</code> gives <code>null</code>.)',
      hints: ['Wrap <code>JSON.parse(str)</code> in <code>try { ... }</code>.', 'In the <code>catch</code> block, <code>return null;</code>'],
      code: `try {
  JSON.parse('{ oops }');
} catch (err) {
  console.log('Caught:', err.name);
}

const text = JSON.stringify({ name: 'Ada', skills: ['math', 'code'] });
console.log(text);
console.log(JSON.parse(text).skills[1]);

// YOUR TURN
// safeParse(str): return the parsed value, or null if str is not valid JSON
//   safeParse('{"a":1}') -> { a: 1 }     safeParse('nope') -> null
function safeParse(str) {
  return JSON.parse(str);
}
`,
      solution: `try {
  JSON.parse('{ oops }');
} catch (err) {
  console.log('Caught:', err.name);
}

const text = JSON.stringify({ name: 'Ada', skills: ['math', 'code'] });
console.log(text);
console.log(JSON.parse(text).skills[1]);

function safeParse(str) {
  try {
    return JSON.parse(str);
  } catch (err) {
    return null;
  }
}
`,
      tests: [
        { name: 'valid JSON is parsed', run: `eq(safeParse('{"a":1}'), { a: 1 }); eq(safeParse('[1,2]'), [1, 2]);` },
        { name: 'invalid JSON gives null instead of crashing', run: `eq(safeParse('nope'), null); eq(safeParse(''), null);` },
      ],
    },

    {
      id: 'js-async',
      track: 'js',
      title: 'Waiting for things (async)',
      blurb: 'Promises and async/await',
      learn: `
<p>Some things take time: a network request, a timer. JavaScript does not freeze while it waits. It carries on and comes back later.</p>
<p>A <b>Promise</b> represents a future result. <code>async</code> functions can <code>await</code> a promise, which reads top to bottom like normal code.</p>`,
      try: [
        'Look at the console order: 1, 2, then 3. Change <code>wait(500)</code> to <code>wait(2000)</code> and re-run.',
        'Change the <code>wait(500)</code> to <code>wait(0)</code>. Is "3" still last?',
        'Change the user id in <code>loadName(7)</code>.',
      ],
      challenge: 'Write <code>async function loadName(id)</code>: <code>await</code> <code>fakeFetchUser(id)</code> and return the user\'s <code>name</code> in UPPERCASE (<code>loadName(7)</code> resolves to <code>"USER7"</code>).',
      hints: ['<code>const user = await fakeFetchUser(id);</code>', '<code>return user.name.toUpperCase();</code>'],
      code: `// A pretend "server": waits a bit, then hands back data.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fakeFetchUser(id) {
  return wait(300).then(() => ({ id, name: 'user' + id }));
}

console.log('1. before');
wait(500).then(() => console.log('3. after 500ms'));
console.log('2. runs BEFORE number 3!');

// YOUR TURN
// loadName(id): await fakeFetchUser(id), then return the name in UPPERCASE
//   loadName(7) resolves to "USER7"
async function loadName(id) {
  return '';
}

loadName(7).then((n) => console.log('Loaded:', n));
`,
      solution: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fakeFetchUser(id) {
  return wait(300).then(() => ({ id, name: 'user' + id }));
}

console.log('1. before');
wait(500).then(() => console.log('3. after 500ms'));
console.log('2. runs BEFORE number 3!');

async function loadName(id) {
  const user = await fakeFetchUser(id);
  return user.name.toUpperCase();
}

loadName(7).then((n) => console.log('Loaded:', n));
`,
      tests: [
        { name: 'loadName(7) resolves to "USER7"', run: `eq(await loadName(7), 'USER7');` },
        { name: 'it works for other ids too', run: `eq(await loadName(12), 'USER12');` },
        { name: 'it uses await', run: `ok(/\\bawait\\s+fakeFetchUser/.test(source), 'Use await fakeFetchUser(id) inside loadName');` },
      ],
    },

    /* ================================================================ */
    /* REACT                                                             */
    /* ================================================================ */
    {
      id: 'react-jsx',
      track: 'react',
      title: 'JSX and components',
      blurb: 'Describe UI with a function',
      learn: `
<p>A React <b>component</b> is a function that returns what should appear on screen. The tag-like syntax is <b>JSX</b>. Anything inside <code>&#123;curly braces&#125;</code> is plain JavaScript.</p>
<p>Component names start with a capital letter. The preview renders your <code>App</code> component automatically. React and its hooks (<code>useState</code> and friends) are already loaded, so you do not need any <code>import</code> lines.</p>`,
      try: [
        'Change <code>name</code> and watch the heading update as you type.',
        'Change <code>&lt;h1&gt;</code> to <code>&lt;h3&gt;</code> and back.',
        'Put an expression in the paragraph: <code>&#123;new Date().getFullYear()&#125;</code>',
      ],
      challenge: 'Set <code>name</code> to your own name (not "World"). Then add a <code>&lt;p&gt;</code> that shows <code>2 + 3 = 5</code> where the <code>5</code> is calculated by JavaScript with <code>&#123;2 + 3&#125;</code>.',
      hints: ['<code>const name = \'Sam\';</code> (any name except World).', 'Add <code>&lt;p&gt;2 + 3 = &#123;2 + 3&#125;&lt;/p&gt;</code> inside the <code>div</code>.'],
      code: `function App() {
  const name = 'World';

  return (
    <div>
      <h1>Hello, {name}!</h1>
      <p>Edit the name above and watch the preview.</p>
    </div>
  );
}

// YOUR TURN
// 1) Change name to your own name (not "World").
// 2) Add a <p> that shows:  2 + 3 = 5
//    The 5 must come from JavaScript: {2 + 3}
`,
      solution: `function App() {
  const name = 'Sam';

  return (
    <div>
      <h1>Hello, {name}!</h1>
      <p>Edit the name above and watch the preview.</p>
      <p>2 + 3 = {2 + 3}</p>
    </div>
  );
}
`,
      tests: [
        { name: 'the heading greets you (not "World")', run: `var h = text('h1'); ok(h.indexOf('Hello, ') === 0, 'The heading should start with "Hello, "'); ok(h !== 'Hello, World!', 'Change the name from World to your own name');` },
        { name: 'a paragraph shows "2 + 3 = 5"', run: `ok(qa('p').some(function (p) { return p.textContent.trim() === '2 + 3 = 5'; }), 'Add <p>2 + 3 = {2 + 3}</p>');` },
        { name: 'the 5 is calculated with {2 + 3}', run: `ok(/\\{\\s*2\\s*\\+\\s*3\\s*\\}/.test(source), 'Let JavaScript do the math with {2 + 3}');` },
      ],
    },

    {
      id: 'react-props',
      track: 'react',
      title: 'Props',
      blurb: 'Pass data into components',
      learn: `
<p><b>Props</b> are the inputs of a component, written like HTML attributes: <code>&lt;Badge label="HTML" /&gt;</code>. Inside the component they arrive as one object, usually destructured: <code>function Badge(&#123; label, color &#125;)</code>.</p>
<p>One component, many different results. Props flow <b>down</b> from parent to child and are read-only.</p>`,
      try: [
        'Change the text inside the <code>Badge</code> function. All three badges change.',
        'Open <b>styles.css</b> and change <code>.badge</code> colours or <code>gap</code>.',
        'Add a fourth <code>&lt;Badge /&gt;</code> to the row.',
      ],
      challenge: 'Make <code>Badge</code> accept <code>label</code> and <code>color</code> props. Show the label as its text and use <code>color</code> as its background (<code>style=&#123;&#123; background: color &#125;&#125;</code>). Render three badges: <b>HTML</b>, <b>CSS</b> and <b>JS</b>, each with a different colour.',
      hints: ['<code>function Badge({ label, color })</code>', '<code>&lt;span className="badge" style=&#123;&#123; background: color &#125;&#125;&gt;&#123;label&#125;&lt;/span&gt;</code>', '<code>&lt;Badge label="HTML" color="#fcd34d" /&gt;</code> and so on for CSS and JS.'],
      code: `function Badge() {
  return <span className="badge">React</span>;
}

function App() {
  return (
    <div className="row">
      <Badge />
      <Badge />
      <Badge />
    </div>
  );
}

// YOUR TURN
// Give Badge two props: label and color.
// Show three badges: HTML, CSS and JS, each with its own background color.
`,
      css: `.row {
  display: flex;
  gap: 8px;
}

.badge {
  padding: 4px 14px;
  border-radius: 999px;
  background: #e0e7ff;
  color: #1e1b4b;
  font-weight: 600;
}
`,
      solution: `function Badge({ label, color }) {
  return (
    <span className="badge" style={{ background: color }}>
      {label}
    </span>
  );
}

function App() {
  return (
    <div className="row">
      <Badge label="HTML" color="#fcd34d" />
      <Badge label="CSS" color="#93c5fd" />
      <Badge label="JS" color="#86efac" />
    </div>
  );
}
`,
      tests: [
        { name: 'three badges: HTML, CSS and JS', run: `eq(qa('.badge').map(function (b) { return b.textContent.trim(); }), ['HTML', 'CSS', 'JS']);` },
        { name: 'each badge has its own background colour', run: `var colors = qa('.badge').map(function (b) { return b.style.backgroundColor; }); ok(colors.length === 3 && colors.every(Boolean), 'Set style={{ background: color }} on every badge'); ok(new Set(colors).size === 3, 'Give each badge a different color');` },
      ],
    },

    {
      id: 'react-state',
      track: 'react',
      title: 'State: useState',
      blurb: 'Make the screen react to change',
      learn: `
<p>A normal variable does not update the screen. <b>State</b> does. <code>const [count, setCount] = useState(0)</code> gives you the current value and a function to change it.</p>
<p>When you call <code>setCount(...)</code>, React re-runs your component and the screen updates. Always use the setter. Never change state directly.</p>`,
      try: [
        'Click <b>+1</b> in the preview. Check the console: the variable changes but the screen does not.',
        'Once you have <code>useState</code>, change <code>useState(0)</code> to <code>useState(10)</code>.',
        'Make +1 add 5 instead of 1.',
      ],
      challenge: 'Fix the counter with <code>useState</code>. Then add a <b>-1</b> button and a <b>Reset</b> button (back to 0). The text must read <code>Count: 3</code> and so on.',
      hints: ['Replace <code>let count = 0;</code> with <code>const [count, setCount] = useState(0);</code>', '<code>onClick=&#123;() =&gt; setCount(count + 1)&#125;</code>', 'Reset: <code>setCount(0)</code>. Add the buttons with the exact texts <code>-1</code> and <code>Reset</code>.'],
      code: `function App() {
  let count = 0; // a plain variable: React never re-renders when it changes

  function add() {
    count = count + 1;
    console.log('count is now', count); // the console changes, the screen does not
  }

  return (
    <div>
      <p id="count">Count: {count}</p>
      <button onClick={add}>+1</button>
    </div>
  );
}

// YOUR TURN
// 1) Fix it with useState.
// 2) Add a "-1" button and a "Reset" button (back to 0).
`,
      solution: `function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p id="count">Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(count - 1)}>-1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`,
      tests: [
        { name: 'the +1 button updates the screen', run: `await click('button', '+1'); await click('button', '+1'); await click('button', '+1'); eq(text('#count'), 'Count: 3');` },
        { name: 'a -1 button counts down', run: `await click('button', '-1'); eq(text('#count'), 'Count: 2');` },
        { name: 'a Reset button goes back to 0', run: `await click('button', 'Reset'); eq(text('#count'), 'Count: 0');` },
      ],
    },

    {
      id: 'react-input',
      track: 'react',
      title: 'Typing: controlled inputs',
      blurb: 'Connect an input to state',
      learn: `
<p>In React the input\'s text lives in <b>state</b>. A <b>controlled input</b> gets its text from <code>value=&#123;text&#125;</code> and reports changes through <code>onChange</code>, where you call the setter with <code>e.target.value</code>.</p>
<p>The screen always shows exactly what the state says.</p>`,
      try: [
        'Type in the box. Nothing shows up yet because the input is not connected.',
        'Change <code>useState(\'\')</code> to <code>useState(\'hello\')</code> once it is wired up.',
        'Show <code>text.toUpperCase()</code> in the paragraph instead.',
      ],
      challenge: 'Connect the input: set its <code>value</code> and <code>onChange</code>. Show the length in <code>&lt;p id="len"&gt;</code> as <code>Length: 5</code>. Add a <b>Clear</b> button that empties the box.',
      hints: ['<code>&lt;input value=&#123;text&#125; onChange=&#123;(e) =&gt; setText(e.target.value)&#125; /&gt;</code>', '<code>&lt;p id="len"&gt;Length: &#123;text.length&#125;&lt;/p&gt;</code>', '<code>&lt;button onClick=&#123;() =&gt; setText(\'\')&#125;&gt;Clear&lt;/button&gt;</code>'],
      code: `function App() {
  const [text, setText] = useState('');

  return (
    <div>
      <input id="box" placeholder="Type here..." />
      <p id="echo">You typed: {text}</p>
    </div>
  );
}

// YOUR TURN
// 1) Make the input controlled (value + onChange).
// 2) Show its length in <p id="len">, like:  Length: 5
// 3) Add a "Clear" button that empties the input.
`,
      solution: `function App() {
  const [text, setText] = useState('');

  return (
    <div>
      <input
        id="box"
        placeholder="Type here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button onClick={() => setText('')}>Clear</button>
      <p id="echo">You typed: {text}</p>
      <p id="len">Length: {text.length}</p>
    </div>
  );
}
`,
      tests: [
        { name: 'typing updates "You typed: ..."', run: `await type('#box', 'hello'); eq(text('#echo'), 'You typed: hello');` },
        { name: 'the input shows the state value', run: `eq(q('#box').value, 'hello', 'The input value');` },
        { name: 'a paragraph shows the length', run: `eq(text('#len'), 'Length: 5');` },
        { name: 'Clear empties the input', run: `await click('button', 'Clear'); eq(q('#box').value, '', 'The input value'); eq(text('#echo'), 'You typed:');` },
      ],
    },

    {
      id: 'react-conditional',
      track: 'react',
      title: 'Showing and hiding',
      blurb: 'Conditional rendering',
      learn: `
<p>JSX can decide what to show. Two common patterns:</p>
<pre><code>&#123;open &amp;&amp; &lt;p&gt;Only when open&lt;/p&gt;&#125;
&#123;open ? 'Hide' : 'Show'&#125;</code></pre>
<p><code>&amp;&amp;</code> renders the right side only if the left side is true. The ternary <code>? :</code> picks one of two things.</p>`,
      try: [
        'Click Toggle. Nothing hides yet, so wire it up first.',
        'Change <code>useState(false)</code> to <code>useState(true)</code> to start open.',
        'Swap <code>&amp;&amp;</code> for a ternary that shows a different message when closed.',
      ],
      challenge: 'Show <code>#secret</code> only while <code>open</code> is true. The button should say <b>Show</b> while closed and <b>Hide</b> while open.',
      hints: ['<code>&#123;open &amp;&amp; &lt;p id="secret"&gt;...&lt;/p&gt;&#125;</code>', 'Button text: <code>&#123;open ? \'Hide\' : \'Show\'&#125;</code>'],
      code: `function App() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      <p id="secret">Surprise! You found me.</p>
    </div>
  );
}

// YOUR TURN
// Show #secret only while open is true.
// The button says "Show" while closed and "Hide" while open.
`,
      solution: `function App() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>
      {open && <p id="secret">Surprise! You found me.</p>}
    </div>
  );
}
`,
      tests: [
        { name: 'at first the secret is hidden and the button says Show', run: `ok(!q('#secret'), 'The secret should be hidden at first'); eq(text('button'), 'Show');` },
        { name: 'clicking reveals the secret and the button says Hide', run: `await click('button'); ok(q('#secret'), 'The secret should appear after clicking'); eq(text('button'), 'Hide');` },
        { name: 'clicking again hides it', run: `await click('button'); ok(!q('#secret'), 'The secret should hide again'); eq(text('button'), 'Show');` },
      ],
    },

    {
      id: 'react-style',
      track: 'react',
      title: 'Styling with state',
      blurb: 'className, style and CSS together',
      learn: `
<p>Change how things look by changing state. Two tools:</p>
<p><code>className</code> switches CSS classes, for example <code>className=&#123;dark ? 'card dark' : 'card'&#125;</code>. The <code>style</code> prop takes an object with camelCase keys: <code>style=&#123;&#123; fontSize: size &#125;&#125;</code> (numbers become <code>px</code>).</p>`,
      try: [
        'Open <b>styles.css</b> and change the <code>.dark</code> colours. They only show once the class is applied.',
        'Change <code>border-radius</code> on <code>.card</code> to <code>0</code> or <code>40px</code>.',
        'Once wired, change the step size for the text buttons.',
      ],
      challenge: 'Add the class <code>dark</code> to the card when <code>dark</code> is true. Then add <b>A+</b> and <b>A-</b> buttons that grow and shrink the heading by 4px using a <code>size</code> state that starts at 24 and is applied with <code>style=&#123;&#123; fontSize: size &#125;&#125;</code>.',
      hints: ['<code>className=&#123;dark ? \'card dark\' : \'card\'&#125;</code>', '<code>const [size, setSize] = useState(24);</code> and <code>&lt;h2 style=&#123;&#123; fontSize: size &#125;&#125;&gt;</code>', '<code>onClick=&#123;() =&gt; setSize(size + 4)&#125;</code> for A+, <code>size - 4</code> for A-.'],
      code: `function App() {
  const [dark, setDark] = useState(false);

  return (
    <div className="card">
      <h2>Theme switcher</h2>
      <p>Click the button and watch the card change.</p>
      <button onClick={() => setDark(!dark)}>Switch theme</button>
    </div>
  );
}

// YOUR TURN
// 1) Add the class "dark" to the card when dark is true.
// 2) Add "A+" and "A-" buttons that change the heading size by 4px.
//    Use a size state that starts at 24 and style={{ fontSize: size }}.
`,
      css: `.card {
  max-width: 340px;
  padding: 24px;
  border-radius: 16px;
  border: 2px solid #d5dbe5;
  background: #fff;
  color: #1b2330;
}

.card.dark {
  background: #1b2330;
  color: #f4f6fa;
  border-color: #3a475c;
}
`,
      solution: `function App() {
  const [dark, setDark] = useState(false);
  const [size, setSize] = useState(24);

  return (
    <div className={dark ? 'card dark' : 'card'}>
      <h2 style={{ fontSize: size }}>Theme switcher</h2>
      <p>Click the button and watch the card change.</p>
      <button onClick={() => setDark(!dark)}>Switch theme</button>
      <button onClick={() => setSize(size + 4)}>A+</button>
      <button onClick={() => setSize(size - 4)}>A-</button>
    </div>
  );
}
`,
      tests: [
        { name: 'Switch theme adds the "dark" class', run: `await click('button', 'Switch theme'); ok(q('.card').classList.contains('dark'), 'The card should have the class dark');` },
        { name: 'clicking again removes it', run: `await click('button', 'Switch theme'); ok(!q('.card').classList.contains('dark'), 'The dark class should be removed again');` },
        { name: 'A+ makes the heading bigger (28px)', run: `await click('button', 'A+'); eq(q('h2').style.fontSize, '28px');` },
        { name: 'A- makes it smaller again (24px)', run: `await click('button', 'A-'); eq(q('h2').style.fontSize, '24px');` },
      ],
    },

    {
      id: 'react-lists',
      track: 'react',
      title: 'Lists and keys',
      blurb: 'Render arrays with map',
      learn: `
<p>To show a list, keep the data in state and <b>map</b> it to elements: <code>fruits.map(f =&gt; &lt;li key=&#123;f&#125;&gt;&#123;f&#125;&lt;/li&gt;)</code>.</p>
<p>Every item needs a stable, unique <b>key</b> so React can track which one is which. To change the list, build a <b>new</b> array: <code>[...fruits, 'Mango']</code> to add, <code>fruits.filter(...)</code> to remove.</p>`,
      try: [
        'Click <b>Add Mango</b>. The state changes but the hand-written list does not.',
        'Once mapped, remove the <code>key</code> and look at the console warning. React tells you why keys matter.',
        'Add another fruit to the initial state.',
      ],
      challenge: 'Render the list from <code>fruits</code> with <code>.map</code> (with a <code>key</code>) instead of hand-written items. Give each item a <b>x</b> button that removes it.',
      hints: ['<code>&#123;fruits.map((f) =&gt; &lt;li key=&#123;f&#125;&gt;&#123;f&#125;&lt;/li&gt;)&#125;</code>', 'Inside each <code>li</code>, add <code>&lt;button onClick=&#123;() =&gt; remove(f)&#125;&gt;x&lt;/button&gt;</code>', '<code>setFruits(fruits.filter((x) =&gt; x !== f))</code>'],
      code: `function App() {
  const [fruits, setFruits] = useState(['Apple', 'Banana', 'Cherry']);

  return (
    <div>
      <ul>
        <li>Apple</li>
        <li>Banana</li>
        <li>Cherry</li>
      </ul>
      <button onClick={() => setFruits([...fruits, 'Mango'])}>Add Mango</button>
    </div>
  );
}

// YOUR TURN
// 1) Render the list from fruits with .map (and a key).
// 2) Give every item an "x" button that removes it.
`,
      solution: `function App() {
  const [fruits, setFruits] = useState(['Apple', 'Banana', 'Cherry']);

  function remove(name) {
    setFruits(fruits.filter((f) => f !== name));
  }

  return (
    <div>
      <ul>
        {fruits.map((f) => (
          <li key={f}>
            {f} <button onClick={() => remove(f)}>x</button>
          </li>
        ))}
      </ul>
      <button onClick={() => setFruits([...fruits, 'Mango'])}>Add Mango</button>
    </div>
  );
}
`,
      tests: [
        { name: 'the list shows Apple, Banana and Cherry', run: `var items = qa('li'); eq(items.length, 3, 'Number of items'); eq(items.map(function (li) { return li.textContent.replace('x', '').trim(); }), ['Apple', 'Banana', 'Cherry']);` },
        { name: '"Add Mango" adds a new item', run: `await click('button', 'Add Mango'); var items = qa('li'); eq(items.length, 4, 'Number of items'); ok(items[3].textContent.indexOf('Mango') > -1, 'The new item should say Mango');` },
        { name: 'each item has an x button that removes it', run: `await click('li button', 'x'); var items = qa('li'); eq(items.length, 3, 'Number of items'); ok(items[0].textContent.indexOf('Apple') === -1, 'Apple should be gone');` },
        { name: 'every item has a unique key (no React warning)', run: `ok(!logs.some(function (l) { return /unique "key"/.test(l); }), 'Give every list item a unique key');` },
      ],
    },

    {
      id: 'react-lifting',
      track: 'react',
      title: 'Sharing state between components',
      blurb: 'Lift state up and pass functions down',
      learn: `
<p>When several components need the same data, keep the state in their <b>closest common parent</b> and pass down what they need: the value, and functions to change it.</p>
<p>A child cannot change a parent\'s state itself, but it can call a function the parent gave it, like <code>onAdd(amount)</code>.</p>`,
      try: [
        'Click the buttons. The console shows an error: <code>onAdd</code> was never passed in.',
        'Change an <code>amount</code> value, for example <code>amount=&#123;5&#125;</code>.',
        'Add a fourth <code>&lt;AddButton /&gt;</code> with amount 1000.',
      ],
      challenge: 'Give <code>App</code> a <code>total</code> state and show it as <code>Total: 111</code> style text in the heading. Pass each <code>AddButton</code> an <code>onAdd</code> function that adds the amount to the total.',
      hints: ['<code>const [total, setTotal] = useState(0);</code>', '<code>&lt;AddButton amount=&#123;1&#125; onAdd=&#123;(n) =&gt; setTotal(total + n)&#125; /&gt;</code>', 'Show it with <code>Total: &#123;total&#125;</code> in the heading.'],
      code: `function AddButton({ amount, onAdd }) {
  return <button onClick={() => onAdd(amount)}>+{amount}</button>;
}

function App() {
  // The parent should own the state. Children just call the function it passes down.
  return (
    <div>
      <h2 id="total">Total: 0</h2>
      <AddButton amount={1} />
      <AddButton amount={10} />
      <AddButton amount={100} />
    </div>
  );
}

// YOUR TURN
// 1) Add a total state in App and show it in the heading.
// 2) Pass every AddButton an onAdd function that adds the amount to the total.
`,
      solution: `function AddButton({ amount, onAdd }) {
  return <button onClick={() => onAdd(amount)}>+{amount}</button>;
}

function App() {
  const [total, setTotal] = useState(0);

  function add(n) {
    setTotal(total + n);
  }

  return (
    <div>
      <h2 id="total">Total: {total}</h2>
      <AddButton amount={1} onAdd={add} />
      <AddButton amount={10} onAdd={add} />
      <AddButton amount={100} onAdd={add} />
    </div>
  );
}
`,
      tests: [
        { name: 'the total starts at 0', run: `eq(text('#total'), 'Total: 0');` },
        { name: 'clicking +1, +10 and +100 gives 111', run: `await click('button', '+1'); await click('button', '+10'); await click('button', '+100'); eq(text('#total'), 'Total: 111');` },
      ],
    },

    {
      id: 'react-effect',
      track: 'react',
      title: 'Effects: useEffect',
      blurb: 'Run code after the screen updates',
      learn: `
<p><code>useEffect(() =&gt; &#123; ... &#125;, [count])</code> runs your function <b>after</b> the screen has updated, and again whenever something in the <b>dependency array</b> changes. Use it for side effects: timers, the page title, fetching data.</p>
<p>If the effect starts something (like a timer), <b>return a cleanup function</b> that stops it.</p>`,
      try: [
        'Click +1 and watch the console. The effect runs after every change of <code>count</code>.',
        'Change <code>[count]</code> to <code>[]</code>. Now it only runs once. Click +1 again.',
        'Remove the array entirely. It now runs after every render.',
      ],
      challenge: 'Inside the first effect set <code>document.title = \'Count: \' + count</code>. Then make the <code>#seconds</code> paragraph count up every second: use a second <code>useEffect</code> with <code>setInterval</code> and return a cleanup that calls <code>clearInterval</code>.',
      hints: ['<code>document.title = \'Count: \' + count;</code> goes inside the effect.', '<code>const [seconds, setSeconds] = useState(0);</code> and a <code>useEffect(..., [])</code> that creates <code>const id = setInterval(...)</code>.', 'Inside the interval use the updater form: <code>setSeconds((s) =&gt; s + 1)</code>. Then <code>return () =&gt; clearInterval(id);</code>'],
      code: `function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('effect ran, count =', count);
  }, [count]);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <p id="seconds">Seconds: 0</p>
    </div>
  );
}

// YOUR TURN
// 1) In the effect, set document.title to  "Count: <count>"
// 2) Make #seconds count up every second: add a second useEffect with
//    setInterval, and return a cleanup that calls clearInterval.
`,
      solution: `function App() {
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    document.title = 'Count: ' + count;
  }, [count]);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <p id="seconds">Seconds: {seconds}</p>
    </div>
  );
}
`,
      tests: [
        { name: 'the page title follows the count', run: `await click('button', '+1'); await click('button', '+1'); eq(document.title, 'Count: 2', 'document.title');` },
        { name: '#seconds counts up by itself', run: `await sleep(1300); var n = parseInt(text('#seconds').replace('Seconds:', ''), 10); ok(n >= 1, 'Seconds should have gone up after 1.3 seconds');` },
        { name: 'the timer is cleaned up with clearInterval', run: `ok(/clearInterval/.test(source), 'Return a cleanup function that calls clearInterval');` },
      ],
    },

    {
      id: 'react-hook',
      track: 'react',
      title: 'Your own hook',
      blurb: 'Reuse logic with a custom hook',
      learn: `
<p>A <b>custom hook</b> is a function whose name starts with <code>use</code> and that calls other hooks. It lets you reuse <i>logic</i> (not markup) across components. Each place that calls the hook gets its own separate state.</p>`,
      try: [
        'Click Lights. Nothing happens because <code>useToggle</code> is a stub.',
        'Once it works, change <code>useToggle(false)</code> to <code>useToggle(true)</code>.',
        'Change what the button shows: use "Lights on" and "Lights off".',
      ],
      challenge: 'Make <code>useToggle</code> work: keep a boolean in <code>useState</code> and return <code>[value, toggle]</code>. Then use the hook a <b>second</b> time for Music: a <b>Music</b> button and a <code>&lt;p id="music"&gt;</code> showing ON or OFF, independent from Lights.',
      hints: ['<code>const [value, setValue] = useState(initial);</code>', '<code>return [value, () =&gt; setValue(!value)];</code>', 'Copy the Lights block and rename: <code>const [music, toggleMusic] = useToggle(false);</code>'],
      code: `// A custom hook: a function that starts with "use" and calls other hooks.
function useToggle(initial = false) {
  // broken: it never changes
  return [initial, () => {}];
}

function App() {
  const [lights, toggleLights] = useToggle(false);

  return (
    <div>
      <button onClick={toggleLights}>Lights</button>
      <p id="lights">{lights ? 'ON' : 'OFF'}</p>

      {/* YOUR TURN: add a second toggle for Music here */}
    </div>
  );
}

// 1) Make useToggle work with useState.
// 2) Use it again for Music (button "Music" and <p id="music">).
`,
      solution: `function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  return [value, () => setValue(!value)];
}

function App() {
  const [lights, toggleLights] = useToggle(false);
  const [music, toggleMusic] = useToggle(false);

  return (
    <div>
      <button onClick={toggleLights}>Lights</button>
      <p id="lights">{lights ? 'ON' : 'OFF'}</p>

      <button onClick={toggleMusic}>Music</button>
      <p id="music">{music ? 'ON' : 'OFF'}</p>
    </div>
  );
}
`,
      tests: [
        { name: 'the Lights button toggles ON and OFF', run: `eq(text('#lights'), 'OFF'); await click('button', 'Lights'); eq(text('#lights'), 'ON'); await click('button', 'Lights'); eq(text('#lights'), 'OFF');` },
        { name: 'there is a Music toggle that starts OFF', run: `eq(text('#music'), 'OFF');` },
        { name: 'Music and Lights are independent', run: `await click('button', 'Music'); eq(text('#music'), 'ON'); eq(text('#lights'), 'OFF');` },
      ],
    },

    {
      id: 'react-fetch',
      track: 'react',
      title: 'Loading data',
      blurb: 'Fetch on mount with a loading state',
      learn: `
<p>To load data when a component first appears, call it in <code>useEffect</code> with an empty <code>[]</code> dependency array, then store the result in state.</p>
<p>While waiting, show a <b>loading</b> message so the screen is never empty. Real apps call <code>fetch(url)</code> the same way; here a fake server answers after 400ms.</p>`,
      try: [
        'Change the <code>400</code> in <code>fetchUsers</code> to <code>2000</code>. Slow servers make loading states obvious.',
        'Add a name to the array that <code>fetchUsers</code> returns.',
        'Make the fetch fail on purpose with <code>reject(new Error(\'oops\'))</code> and think about what the UI should show.',
      ],
      challenge: 'On first render call <code>fetchUsers()</code> in a <code>useEffect</code> and save the result with <code>setUsers</code>. Show <code>&lt;p id="loading"&gt;Loading...&lt;/p&gt;</code> until the data arrives. Then the names are listed.',
      hints: ['<code>useEffect(() =&gt; &#123; fetchUsers().then(setUsers); &#125;, []);</code>', 'Add <code>const [loading, setLoading] = useState(true);</code> and set it to <code>false</code> in the <code>.then</code>.', '<code>&#123;loading &amp;&amp; &lt;p id="loading"&gt;Loading...&lt;/p&gt;&#125;</code>'],
      code: `// Pretend server: answers after 400ms. A real app would call fetch(url).
function fetchUsers() {
  return new Promise((resolve) =>
    setTimeout(() => resolve(['Ada', 'Grace', 'Linus']), 400)
  );
}

function App() {
  const [users, setUsers] = useState([]);

  // YOUR TURN
  // 1) On first render (empty [] dependency array), call fetchUsers()
  //    and save the result with setUsers.
  // 2) Add a loading state. Show <p id="loading">Loading...</p> until data arrives.

  return (
    <div>
      <ul>
        {users.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
    </div>
  );
}
`,
      solution: `function fetchUsers() {
  return new Promise((resolve) =>
    setTimeout(() => resolve(['Ada', 'Grace', 'Linus']), 400)
  );
}

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers().then((list) => {
      setUsers(list);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      {loading && <p id="loading">Loading...</p>}
      <ul>
        {users.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
    </div>
  );
}
`,
      tests: [
        { name: 'a "Loading..." message shows at first', run: `ok(q('#loading'), 'Show <p id="loading">Loading...</p> while waiting'); ok(text('#loading').indexOf('Loading') > -1, 'The message should say Loading...');` },
        { name: 'the users appear when the data arrives', run: `await sleep(800); eq(qa('li').map(function (li) { return li.textContent.trim(); }), ['Ada', 'Grace', 'Linus']);` },
        { name: 'the loading message goes away', run: `ok(!q('#loading'), 'Hide the loading message once the data has arrived');` },
      ],
    },

    {
      id: 'react-todo',
      track: 'react',
      title: 'Mini project: Todo list',
      blurb: 'Put it all together',
      learn: `
<p>Time to combine everything: state for the list, a controlled input, a form, <code>map</code> with keys, and updates that build <b>new</b> arrays.</p>
<p>The skeleton below already renders the todos and has empty functions waiting for you. Fill them in one at a time and watch the preview each step.</p>`,
      try: [
        'Change the two starting todos to your own.',
        'Edit <b>styles.css</b>: colours, the strike-through on done items, spacing.',
        'Build one function at a time. <code>remove</code> is the easiest place to start.',
      ],
      challenge: 'Build the three functions. <b>addTodo</b> adds <code>&#123; id: Date.now(), text, done: false &#125;</code> and clears the input (ignore blank text). <b>toggleTodo</b> flips <code>done</code> for one todo. <b>remove</b> deletes a todo.',
      hints: ['<code>e.preventDefault();</code> first. Then <code>if (!text.trim()) return;</code>, then <code>setTodos([...todos, &#123; id: Date.now(), text, done: false &#125;]);</code> and <code>setText(\'\');</code>', '<code>setTodos(todos.map((t) =&gt; t.id === id ? &#123; ...t, done: !t.done &#125; : t));</code>', '<code>setTodos(todos.filter((t) =&gt; t.id !== id));</code>'],
      code: `function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn JSX', done: true },
    { id: 2, text: 'Learn state', done: false },
  ]);
  const [text, setText] = useState('');

  // YOUR TURN: build these three functions

  function addTodo(e) {
    e.preventDefault();
    // add { id: Date.now(), text, done: false } and clear the input
    // (ignore blank text)
  }

  function toggleTodo(id) {
    // flip done for the todo with this id
  }

  function remove(id) {
    // delete the todo with this id
  }

  return (
    <div className="todo">
      <h2>Todos ({todos.filter((t) => !t.done).length} left)</h2>

      <form onSubmit={addTodo}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
        />
        <button>Add</button>
      </form>

      <ul>
        {todos.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id)} />
            <span>{t.text}</span>
            <button onClick={() => remove(t.id)}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
      css: `.todo {
  max-width: 360px;
}

.todo form {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.todo form input {
  flex: 1;
}

.todo ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid #e5e9f0;
}

.todo li span {
  flex: 1;
}

.todo li.done span {
  text-decoration: line-through;
  opacity: 0.5;
}
`,
      solution: `function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn JSX', done: true },
    { id: 2, text: 'Learn state', done: false },
  ]);
  const [text, setText] = useState('');

  function addTodo(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: Date.now(), text, done: false }]);
    setText('');
  }

  function toggleTodo(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function remove(id) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  return (
    <div className="todo">
      <h2>Todos ({todos.filter((t) => !t.done).length} left)</h2>

      <form onSubmit={addTodo}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
        />
        <button>Add</button>
      </form>

      <ul>
        {todos.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <input type="checkbox" checked={t.done} onChange={() => toggleTodo(t.id)} />
            <span>{t.text}</span>
            <button onClick={() => remove(t.id)}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
      tests: [
        { name: 'blank todos are ignored', run: `await click('form button', 'Add'); eq(qa('li').length, 2, 'Number of todos');` },
        { name: 'typing a todo and pressing Add adds it', run: `await type('form input', 'Buy milk'); await click('form button', 'Add'); var items = qa('li'); eq(items.length, 3, 'Number of todos'); eq(items[2].querySelector('span').textContent, 'Buy milk');` },
        { name: 'the input is cleared after adding', run: `eq(q('form input').value, '', 'The input value');` },
        { name: 'the heading counts the todos that are left', run: `eq(text('h2'), 'Todos (2 left)');` },
        { name: 'ticking a checkbox marks it done', run: `await click(qa('li input[type=checkbox]')[2]); ok(qa('li')[2].classList.contains('done'), 'The todo should get the class done'); eq(text('h2'), 'Todos (1 left)');` },
        { name: 'x removes a todo', run: `await click(qa('li button')[0]); eq(qa('li').length, 2, 'Number of todos'); ok(qa('li')[0].textContent.indexOf('Learn JSX') === -1, 'The first todo should be gone');` },
      ],
    },
  ];

  LESSONS.forEach(function (l) {
    l.kind = l.track === 'react' ? 'react' : 'js';
    if (l.css != null && l.cssSolution == null) l.cssSolution = l.css;
  });

  return { TRACKS: TRACKS, LESSONS: LESSONS };
});
