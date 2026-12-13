async function shouldConfirmManyTabs() {
  const storage = await browser.storage.local.get('suppressConfirm');
  return !storage.suppressConfirm;
}

async function shouldMarkRead() {
  const storage = await browser.storage.local.get('markRead');
  return storage.markRead;
}

async function shouldOpenSaved() {
  const storage = await browser.storage.local.get('openSaved');
  return storage.openSaved;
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

async function open() {
  let hrefs;
  if (await shouldOpenSaved()) {
    const saved = new Set();
    for (const marker of document.querySelectorAll('.EntryMetadataReadLater')) {
      const article = marker.closest('article.entry');
      if (article) saved.add(article);
    }
    hrefs = articleLinks(saved);
  } else {
    hrefs = articleLinks(document.querySelectorAll('article.entry:not(.entry--read)'));
  }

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
async function addButton(parent) {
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
  button.style.textAlign = 'center';
  button.style.lineHeight = '1rem';
  button.style.marginRight = '10px';
  button.style.borderColor = '#2bb24c';
  button.style.borderStyle = 'solid';
  button.style.position = 'relative'
  button.classList.add('secondary', 'open-unread');

  button.type = 'button';
  button.textContent = 'Open Unread';
  button.onclick = open;
  // Insert synchronously so repeated observer callbacks don't add duplicates.
  parent.insertBefore(button, parent.firstChild);

  if (await shouldOpenSaved()) {
    button.textContent = 'Open Saved';
  }
}

const observer = new MutationObserver(() => {
  const parent = document.querySelector('header.Header .Header__actions');

  if (parent && !parent.querySelector('.open-unread')) {
    addButton(parent);
  }
});

observer.observe(document.querySelector('body'), {
  childList: true,
  subtree: true,
});