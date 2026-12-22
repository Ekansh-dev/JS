# CodeLab

Learn JavaScript and React by editing real code. Change something, see the result instantly, then press **Check my answer**.

- 24 lessons: 12 JavaScript, 12 React (no `import` lines needed, React and hooks are preloaded)
- Live preview and console update as you type
- Every lesson: things to play with, a challenge, hints, a solution, automatic checks
- Progress and your code are saved in your browser
- No build step and no server. It is a plain static site (everything is in `public/`)

## Deploy on Vercel

**Option A: GitHub (recommended)**
1. Create a GitHub repo and push this folder to it.
2. Go to vercel.com, choose **Add New > Project**, and import the repo.
3. Leave the framework as **Other**. Vercel reads `vercel.json` (no build command, output folder `public`).
4. Click **Deploy**.

**Option B: Vercel CLI**
```bash
npm i -g vercel
cd codelab
vercel          # first deploy (preview)
vercel --prod   # production
```

`.vercelignore` keeps the `dev/` folder (test tooling) out of the deploy.

## Run it locally

```bash
cd public
python3 -m http.server 8000     # or: npx serve public
# open http://localhost:8000
```

## Project layout

```
public/
  index.html, styles.css, app.js   the app
  lessons.js                       all lessons (edit or add yours here)
  runner.js                        compiles code (Babel) and runs it in a sandboxed iframe
  vendor/                          React 18, Babel, CodeMirror (bundled, no CDN needed)
  fonts/
dev/                               tests and the script that refreshes vendor/ (not deployed)
vercel.json
```

## Add or change a lesson

Open `public/lessons.js` and copy an existing lesson. Each one has `code` (starter), `solution`, `tests` (the checks), `hints`, and optionally `css` and `stage` (page HTML for DOM lessons). Then verify everything:

```bash
cd dev
npm install
npm test        # every solution must pass, every starter must not
```
