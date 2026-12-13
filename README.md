# <img src="icons/icon-128.png" width="40" height="40" align="absmiddle" alt=""> Feedly Open All

A Firefox add-on that adds a button to [Feedly](https://feedly.com) to open all unread or saved articles in new tabs.

**[Get it on Firefox Add-ons](https://addons.mozilla.org/firefox/addon/feedly-open-all/)**

![Open Unread button on a Feedly feed](docs/screenshots/window-open-unread.png)

## Features

- **Open Unread**: on any feed, folder or Today page, opens every unread article on the page in new tabs.
- **Open Saved**: on the Read later board, opens your saved articles instead.
- Asks for confirmation before opening 5 or more tabs, unless you turn that off.
- The button updates as you move between Feedly pages, with no reload needed.

![Open Saved button on the Read later board](docs/screenshots/window-open-saved.png)

## Settings

Click the add-on's toolbar icon (it may be under the Extensions puzzle-piece menu), or go to `about:addons` → Feedly Open All → Options. Settings save as soon as you change them.

| Setting | What it does |
|---|---|
| Open in foreground | Switch to each new tab as it opens |
| Skip confirmation | Don't ask before opening 5 or more tabs |
| Mark as read | Mark articles read after opening them |
| Unread only (Read later) | "Open Saved" skips saved articles you've already read |

![Settings popup](docs/screenshots/window-settings.png)

Only the articles currently loaded on the page are opened. Scroll down first if you want Feedly to load more.

## Development

Load it as a temporary add-on: open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and pick `manifest.json`. After editing files, click **Reload** on the add-on's card.

Lint and build with [web-ext](https://github.com/mozilla/web-ext):

```bash
npx web-ext lint
npx web-ext build -c web-ext-config.js -a web-ext-artifacts
```

The content script relies only on Feedly's readable class names (`Header__actions`, `entry--read`, `EntryTitleLink`, `EntryMetadataReadLater`), not its generated ones, which change with every Feedly release.
