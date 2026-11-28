# SP Notes — Online Notes & Document Manager (multi-page static SEO version)

Bengali-first personal notes app that works fully in the visitor's browser.
Live base URL: https://sp-notes-bd.netlify.app

## What it is
- 46 pages: home, all notes, new-note editor, 8 original sample notes,
  6 notebooks + 6 notebook pages, tag index + 8 tag pages, document manager
  (+ how-it-works), archive, trash, search, guides index + 6 guides,
  about, privacy, terms, contact, developer, features, FAQ.
- One shared template + `build.py` regenerates every page, `sitemap.xml`
  and `robots.txt` from the data in `build.py`.
- Shared CSS (`assets/css/style.css`, warm paper-white + deep teal, dark mode)
  and shared JS (`assets/js/app.js`).

## How it works (all client-side)
- Notes and document entries live ONLY in the visitor's browser localStorage.
  No account, no server, no sync, no tracking.
- New-note editor: title, notebook, tags, body with bold/italic/list/heading
  helpers, word count, save to localStorage, export .txt/.md, print.
- Notes list: search, notebook/tag filters, sort, pin / archive / trash /
  restore / delete-forever. History of the visitor's own notes only.
- Sample notes are static pages, clearly labelled "নমুনা নোট"; the visitor
  can load or hide them from the notes list. They are separate from the
  visitor's own notes.
- Documents: only the entry (title, type, note) is saved in the browser.
  No file is ever uploaded anywhere — there is no upload feature at all.

## Honest limits
- **No cloud backup or sync.** Clearing browser data, uninstalling the
  browser, or switching devices loses the notes. Every page says so, and
  the editor urges exporting important notes as .txt/.md.
- **No fake content.** No reviews, testimonials, user counts or ratings.
  Sample notes and guides are original Bengali writing for this site.
- **Contact form is a demo** — it says so on the page and sends nothing;
  no reply-time promise is made.
- Search, filters, pin/archive/trash and documents all work only in the
  visitor's own browser, on data that browser has saved.

## Build
```
python3 build.py   # regenerates all pages + sitemap.xml + robots.txt
```
