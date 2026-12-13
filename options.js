// Checkbox id -> storage key. Settings save as soon as a toggle changes.
const OPTIONS = {
  foreground: 'foreground',
  'suppress-confirm': 'suppressConfirm',
  'mark-read': 'markRead',
  'saved-unread-only': 'savedUnreadOnly',
};

let statusTimer;

function showSaved() {
  const status = document.querySelector('#status');
  status.classList.add('visible');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => status.classList.remove('visible'), 1200);
}

async function saveOption(event) {
  const key = OPTIONS[event.target.id];
  if (!key) return;
  await browser.storage.local.set({ [key]: event.target.checked });
  showSaved();
}

async function restoreOptions() {
  const storage = await browser.storage.local.get();
  for (const [id, key] of Object.entries(OPTIONS)) {
    document.getElementById(id).checked = !!storage[key];
  }
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.querySelector('form').addEventListener('change', saveOption);
document.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
