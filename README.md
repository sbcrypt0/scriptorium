# Scriptorium

A local-first "second brain" in a single HTML file. Notes, journal, flashcards, reading tracker and a knowledge graph — no account, no server, no tracking.

**[Live demo](https://sbcrypt0.github.io/scriptorium/)**

---

## Why I built it

I wanted one place for everything I'm thinking about, rather than notes in one app, flashcards in another and a journal in a third. Obsidian and Anki each do part of this well, but they don't talk to each other, and both want you inside their ecosystem.

Scriptorium is one file. It runs from a local folder or a URL, stores everything in the browser, and exports to JSON whenever I want a backup. If every app I use disappeared tomorrow, the file would still open.

## What it does

**Notes** — permanent notes in my own words, linked with `[[double brackets]]`. Links resolve both ways: open a note and it shows every other note that references it, with the surrounding line for context. Linking to a note that doesn't exist yet creates it.

**Knowledge graph** — a force-directed visualisation of the note network, drawn on canvas. Nodes repel each other, links pull connected notes together, and the layout settles into shape on its own. Colour-coded by subject, sized by how many connections a note has. Pan, zoom, drag a node, click to open it.

**Flashcards** — spaced repetition with a scheduler based on SM-2. Each card carries an ease factor and an interval; grading a card as Again, Hard, Good or Easy adjusts both, so cards you find difficult come back sooner and ones you know drift further out. Supports basic question/answer cards and cloze deletions.

**Journal** — one entry per day, autosaving as you type, searchable across every past entry. Entries can reference notes with `[[brackets]]` like anything else.

**Reading tracker** — what I'm reading, page progress, and a rating when finished.

**Dashboard** — cards due, review streak, journal streak, and how my notes and cards are distributed across subjects.

**Ask** — ask a question and get an answer drawn only from my own notes, with a link to each source. The search (BM25 keyword ranking) runs in the browser; only the best-matching passages go to Claude, and the journal is left out unless I switch it on. Without an API key it finds the passages and builds a prompt to copy.

**Weekly review** — what I wrote this week, notes that aren't linked to anything, one old note to revisit, and whether I moved forward compared with last week.

**AI synthesis** — optional. Point it at a note or a subject and it will find connections, generate study questions, identify gaps, or turn a note into flashcards. Works either by copying a prepared prompt to the clipboard, or by calling the Anthropic API directly if you add your own key. The key is stored only in your browser and never leaves it except to Anthropic.

## Running it

Download `index.html` and open it in a browser. That's the whole installation.

Or use the [hosted version](https://sbcrypt0.github.io/scriptorium/).

Your data is stored in that browser's IndexedDB, so it stays on your machine and doesn't sync between devices. In Chrome or Edge, choose a folder in Settings and a dated JSON backup is written there while the app is open. In other browsers, use Settings → Export. Backups never include your API key.

Upgrading from the localStorage version is automatic, and the old copy is left untouched.

## Tests

`node --test tests/core.test.js` covers the scheduler, search, weekly review, backups and upgrade merge. No dependencies.

## Built with

Plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies beyond two Google Fonts. Canvas 2D for the graph. IndexedDB for persistence.

The single-file constraint was deliberate — it's what makes the thing portable and durable.

## Notes on how it was built

I built this with AI assistance, then worked through the code to understand it. The graph physics and the spaced-repetition scheduler are the two parts I'm still reading properly — the honest position is that I can explain what they do and why, and I'm working toward being able to rewrite them from scratch.

I'd rather say that plainly than claim otherwise.

## What I'd change

- **Search.** Keyword ranking misses notes that use different words for the same idea. Embeddings would catch those.
- **Sync.** Notes still live in one browser. Backups protect them, but don't sync devices.
- **Structure.** It's one file, which was the point, but at this size the JavaScript would be easier to work on split into modules.
- **Testing.** The logic is covered, but there are no automated tests for the interface in the repo.

## Licence

MIT — do what you like with it.
