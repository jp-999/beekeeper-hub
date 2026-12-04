# Beekeeper Hub

The contributor hub for the Beekeeper project, Canada and Australia mobile batch. It is built like the [Beehive CBs Hub](https://github.com/jp-999/beehive-cbs-hub): a top navigation (Start, Task, Quality, Help), a home page with the hub's sections, and page text in Markdown that a static site is built from.

| Page | What it shows |
| --- | --- |
| Home | The welcome hero (three hives, one per agent, with bees), the latest update and the hub sections |
| Start here | What to read and set up before the first task, then the first task step by step |
| Updates | Project news, newest first |
| Task guide | All 14 sections of the guidelines on one page, with "Page contents" on the left |
| Issue taxonomy | Section 6 on its own, with a filter. Tap a tag to copy it |
| Rated examples | Section 12: the column templates and the 5 rated examples |
| Easy fixes | Section 13 |
| Pre-submission checklist | Section 14, as a checklist contributors can tick |
| Help & contacts | Where to ask, the QMs, and what to put in a message |

Search works on every page (press `/` or Ctrl K).

> **The guidelines are confidential.** Keep this repository private, and share the site only with people who are allowed to see the guidelines. The site also asks search engines not to index it.

## For QMs: updating the hub

Everything you edit is plain text. On GitHub, open the file, click the pencil icon, make the change and commit to `main`. The site rebuilds by itself in about two minutes, and goes live if GitHub Pages is turned on (see below). If a build fails, the **Actions** tab names the file with the problem.

| To change… | Edit |
| --- | --- |
| The guidelines (any section) | `content/source/guidelines.md` |
| Project news, newest first (the home page shows the newest one) | `content/source/updates.md` |
| The "Start here" page | `content/source/start.md` |
| The text of the "Help & contacts" page | `content/source/help.md` |
| Links: war room, community, threads hub, launch thread, reimbursement form, guidelines | `site.config.ts` → `links` |
| QM contact cards | `site.config.ts` → `qms` |
| The "Updated" date in the footer | `site.config.ts` → `updated` |
| Home page text, menu labels, card titles and descriptions, page intros | `messages/en.json` |
| The top menus, the home page cards, and which sections get their own page | `lib/sections.ts` |

### Links that aren't published yet

The war room, community, threads hub, launch thread and reimbursement form links weren't in the sources the hub was built from. In `site.config.ts` they are placeholders, so the hub shows their names with a "not published yet" badge and never a broken link. When you have a link, change its entry from

```ts
warRoom: { status: 'placeholder', note: 'War room' },
```

to

```ts
warRoom: { status: 'ready', value: 'https://…' },
```

and it becomes a working link everywhere it is used. QM cards appear on the Help page as soon as `qms` has entries (there is an example line in the file).

### Writing the Markdown

- **Sections.** In `guidelines.md`, every `## N. Title` heading is one section: one card in the Task guide. Keep the number, because links use it. A `###` heading inside a section is a sub-section and shows under "Page contents".
- **Tables.** Use normal Markdown tables. Write `<br>` for a line break inside a cell. A cell that holds only a tag, such as `[Context bleed]`, becomes a button that copies the tag. Known tags inside sentences are highlighted.
- **Callout boxes.** Start a quote with a type: `NOTE` (blue), `TIP` (green), `IMPORTANT` (honey), `WARNING` (amber) or `CAUTION` (red). A bold first line becomes the box title.

  ```md
  > [!WARNING]
  > **Rule: flagging never changes your score.**
  > Still mark Yes or No strictly as written, then append the flag.
  ```

- **Checklists.** Lines that start with `- [ ]` become a checklist that contributors can tick. Their ticks are saved in their browser.
- **Links.**
  - `[text](section:6)` links to section 6 (its own page if it has one, otherwise its card in the Task guide).
  - `[text](section:1#accounts-and-subscriptions)` links to a heading in the Task guide. The part after `#` is the heading in lower case with dashes.
  - `[text](config:warRoom)` uses a link from `site.config.ts`.
  - `[text](/start/)` links to a hub page.
  - Full `https://` links open in a new tab.
  - "section 4", and quoted sub-section titles such as "Task attachments", become links by themselves.
- **Code blocks** (between three backticks) are shown as templates with a Copy button.
- **Updates.** Start each one with `## 4 Dec 2026 · Title`, newest first.
- **Images.** Put the file in `public/media/` and write `![What it shows](media/file.png)`.
- **Notes to other editors.** Anything inside `<!-- … -->` is never shown on the site.

## Publishing with GitHub Pages

> **Read this first.** A GitHub Pages site is **public on the internet**, even when the repository is private. Only GitHub Enterprise Cloud can limit a Pages site to signed-in members. Because the hub restates confidential guidelines, check with the project team before you turn Pages on.

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`, or run the workflow from the **Actions** tab. The site publishes at `https://<owner>.github.io/beekeeper-hub/`.

GitHub Pages for a private repository needs a paid GitHub plan. On the free plan, Pages works only for public repositories.

Until Pages is turned on, every push still runs the build. That checks that the content is valid, but nothing is published.

To look at the hub without publishing it, run it on your own computer (see "For developers" below) and open `http://localhost:3000`.

## For developers

Next.js (App Router, static export) and TypeScript. There is no server and no database.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm start        # preview ./out
```

```text
app/               pages: home, start, updates, guidelines (task guide), taxonomy, examples,
                   easy-fixes, checklist, contact, search.json
components/        interface: Nav (top navigation + search), Hero (apiary scene + bees),
                   FeaturedPage (one section on its own page), Enhance (copy buttons,
                   checklists, tag filter), Toc (page contents)
content/source/    the Markdown the hub is built from
lib/content/       the Markdown pipeline (callouts, links, tags, checklists) and the search index
lib/sections.ts    top menus, home cards, single-section pages
messages/en.json   interface text
site.config.ts     links and contacts
.github/workflows  build and deploy to GitHub Pages
```

The deploy workflow sets `PAGES_BASE_PATH=/<repo>` so the site works under the project's sub-path. Locally the path is empty and the site is served at `/`.
