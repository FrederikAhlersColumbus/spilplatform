# Tinker Arcade

The platform used to be called Spilplatform. The repository, the address and the `spilplatform:exit` message keep the old name, so links and games go on working.

My own little "Steam": a catalogue of games that can be played right in the browser.
Hosted for free on **GitHub Pages**. Each game is published in fixed versions with two channels:

- **Dev** – the newest release, for testing.
- **Live (Prod)** – the version everyone plays.

## How it works

```
spilplatform/
├── games.config.json   ← the games: title, description, cover, path to the game's project
├── covers/             ← cover images
├── portal/             ← the platform's website (catalogue, game page, player)
├── tools/              ← publish / promote / rollback / deploy
└── site/               ← what GitHub Pages shows (the gh-pages branch)
    ├── catalog.json            ← which versions exist, and what Dev/Live point to
    └── games/<game>/<version>/ ← every release, never changed
```

- A published version **never** changes. Raise the version in the game's `package.json` for every release.
- **Promoting does not build again**: Live gets exactly the files you tested on Dev.
- Visitors only see **Live**. The Dev/Live switch shows in developer mode: open the platform with `?dev` (remembered in the browser, turned off with `?dev=0`).
- Dev and Live have **separate saved games** (the game gets `?channel=dev|prod` and saves per channel).

## Workflow

> **Rule:** Claude never starts a release or deployment on its own (`publish-game`, `promote`, `rollback`,
> `notes`, `deploy` or push). It only happens when Frederik asks for it. Claude may suggest it and
> write the commands.

```bash
npm run publish-game -- bondegaarden --bump patch --notes "What is new"   # raise the version, build + publish to Dev
npm run preview                                         # see the platform locally at http://localhost:4300
npm run promote -- bondegaarden                              # the Dev version goes Live
npm run rollback -- bondegaarden                             # Live back to the previous version
npm run notes -- bondegaarden --version 0.9.3 --notes "…"  # correct the note on a version
npm run status                                          # all games, versions and channels
npm run deploy                                          # put site/ on GitHub Pages
```

## A new game

1. The game's build must use relative paths (Vite: `base: "./"`) and have a `version` in `package.json`.
2. Add it to `games.config.json` (and a cover in `covers/`).
3. `npm run publish-game -- <slug>`

The game runs in an iframe with `?channel=dev|prod`. If the game wants a "Back to menu" button, it sends
`window.parent.postMessage({ type: "spilplatform:exit" }, "*")`, and the platform shows the game's page again.

Phones only allow sound after a press inside the game's own frame. The press on **Play now** therefore starts an
`AudioContext`, and games published here may use it: `window.parent.arcadeAudio` (it is closed when the player leaves).

## The competition: colleagues' games, ratings and leaderboard

No server: colleagues use GitHub forms, a **referee** (the workflow `konkurrence.yml`) checks them and writes
the result to `ledger.json` on the **`data`** branch – the only source the portal counts from.

- **Rate a game** (the form `bedoem.yml`, opened with "★ Rate this game"): the referee only accepts it if the
  account is at least 30 days old and not blocked in **`voters.json`**, and the game exists and is not the voter's own.
  The vote is stored as it was when created; the issue is closed and locked. Later edits do not count. The latest vote
  per person per game applies. You (admin) can remove a vote with the label `afvist` on its issue.
- **Add your game** (the form `nyt-spil.yml`): people must choose whether the game is for PC, mobile or both, and it is
  shown as a tag. From an allowed account it goes on the site **right away** (the text at creation is stored, the issue
  is locked). From others it waits until **you** (admin) set the label `godkendt`. The label `afvist` takes a game off
  the site. Anyone else who sets those labels has them removed. The referee mentions you (`@owner`) in the issue,
  so GitHub sends you a mail. The game runs in a sandboxed frame.
- Issues made while the forms were in Danish are still understood.
- **Comments** per game: giscus (GitHub Discussions, the Announcements category). People write as the GitHub user
  they are logged in as. Comments give no points. Moderate under Discussions (delete, lock).
- **Leaderboard** (`#/topliste`): most points (the sum of stars on your games), best games (average, at least 3
  votes), most games. All votes are open on the game's page with a link to the issue.
- Own games get `developer` and `type` in `games.config.json`, and can be tagged with `"devices": ["mobil", "pc"]` and `"demo": true`; they are updated in the catalogue on every `deploy`.

Labels that must exist in the repository: `bedømmelse` (rating), `nyt-spil` (new game), `godkendt` (approved), `afvist` (rejected).

### Security – must be kept
- **Never give colleagues write access to the repository.** Then only you and the referee can write `main`, `data` and labels.
- `voters.json`: `"open": true` = anyone with a GitHub account at least `minAccountAgeDays` days old can take part.
  If someone cheats, put the username in `"blocked"` and remove their votes with the label `afvist`. Set `"open": false`
  to only let the names in `"voters"` take part.
- If a false vote gets in anyway, delete it in `ledger.json` on the `data` branch – that is the whole record.
- Known limits: with `open`, one person with several old accounts can vote several times – the votes are open, so it
  shows, and the account age makes it awkward. Colleagues trading votes can't be prevented technically, which is why
  all votes are public.

## First time (GitHub Pages)

```bash
git init -b main && git add -A && git commit -m "Tinker Arcade"
gh repo create <name> --public --source . --push
# site/ becomes the gh-pages branch:
mv site site.tmp
git worktree add --orphan -b gh-pages site
cp -R site.tmp/. site/ && rm -rf site.tmp
npm run deploy
gh api -X POST repos/{owner}/{repo}/pages -f "source[branch]=gh-pages" -f "source[path]=/"
```
