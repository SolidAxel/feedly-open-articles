async function shouldConfirmManyTabs() {
  const storage = await browser.storage.local.get('suppressConfirm');
  return !storage.suppressConfirm;
}

async function savedUnreadOnly() {
  const storage = await browser.storage.local.get('savedUnreadOnly');
  return !!storage.savedUnreadOnly;
}

async function shouldMarkRead() {
  const storage = await browser.storage.local.get('markRead');
  return storage.markRead;
}

// The Read later board lives at /i/saved or /i/board/content/user/<id>/tag/global.saved.
function isSavedPage() {
  if (/\/i\/saved\b|\/tag\/global\.saved\b/.test(location.pathname)) {
    return true;
  }
  const title = document.querySelector('#header-title');
  return !!title && title.textContent.trim() === 'Read later';
}

// Feedly's hashed CSS classes change on every deploy, so only rely on its
// readable BEM-style class names (entry, entry--read, EntryTitleLink, ...).
function articleLinks(articles) {
  const hrefs = [];
  for (const article of articles) {
    const link = article.querySelector('a.EntryTitleLink');
    if (link && link.href) {
      hrefs.push(link.href);
    }
  }
  return hrefs;
}

function savedArticles() {
  const saved = new Set();
  for (const marker of document.querySelectorAll('.EntryMetadataReadLater')) {
    const article = marker.closest('article.entry');
    if (article) saved.add(article);
  }
  return saved;
}

function unreadArticles() {
  return document.querySelectorAll('article.entry:not(.entry--read)');
}

async function openArticles(articles) {
  const hrefs = articleLinks(articles);

  if (hrefs.length >= 5 && await shouldConfirmManyTabs() && !confirm(`Are you sure you want to open ${hrefs.length} tabs`)) {
    return;
  }
  for (const href of hrefs) {
    // noinspection ES6MissingAwait
    browser.runtime.sendMessage({ href });
  }

  if (await shouldMarkRead()) {
    const markRead = document.querySelector('.MarkAsReadButton, button[aria-label^="Mark" i][aria-label*="read" i]');
    if (markRead) {
      markRead.click();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const confirmItem = document.querySelector('li.MenuItem:nth-child(2)');
      if (confirmItem) confirmItem.click();
    }
  }
}

function createButton(label, getArticles) {
  const button = document.createElement('button');
  button.style.borderRadius = '4px';
  button.style.paddingLeft = '11px';
  button.style.paddingRight = '11px';
  button.style.paddingBottom = '10px';
  button.style.paddingTop = '10px';
  button.style.fontWeight = '700';
  button.style.fontSize = '12px';
  button.style.color = '#FFFFFF';
  button.style.fontFamily = 'inherit';
  button.style.cursor = 'pointer';
  button.style.textAlign = 'center';
  button.style.minWidth = '50px';
  button.style.background = '#2bb24c';
  button.style.alignItems = 'center';
  button.style.display = 'inline-flex';
  button.style.lineHeight = '1rem';
  button.style.marginRight = '10px';
  button.style.borderColor = '#2bb24c';
  button.style.borderStyle = 'solid';
  button.style.position = 'relative';
  button.type = 'button';
  button.classList.add('secondary', 'open-articles');
  button.textContent = label;
  button.onclick = async () => openArticles(await getArticles());
  return button;
}

// Synchronous so repeated observer callbacks can't add duplicates. Feedly is a
// single-page app, so the buttons are rebuilt when the page kind changes.
function syncButtons() {
  const parent = document.querySelector('header.Header .Header__actions');
  if (!parent) return;

  const mode = isSavedPage() ? 'saved' : 'unread';
  const existing = parent.querySelector('.open-articles');
  if (existing && existing.dataset.mode === mode) return;
  if (existing) existing.remove();

  // One button. On Read later it opens all saved articles, or only the unread
  // ones when "savedUnreadOnly" is set in the options.
  const button = mode === 'saved'
    ? createButton('Open Saved', async () => ((await savedUnreadOnly()) ? unreadArticles() : savedArticles()))
    : createButton('Open Unread', unreadArticles);
  button.dataset.mode = mode;
  parent.insertBefore(button, parent.firstChild);
}

const observer = new MutationObserver(syncButtons);

observer.observe(document.querySelector('body'), {
  childList: true,
  subtree: true,
});
syncButtons();