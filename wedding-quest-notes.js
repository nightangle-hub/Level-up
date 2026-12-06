/* Optional browser-local notes. The save/sync/backup record contains only generic choices. */
(function (root) {
  'use strict';
  const prefix = 'wedding-quest-encrypted-note-v1:';
  const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const decode = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));
  const utf8 = new TextEncoder();
  const store = () => root.localStorage;

  async function keyFor(phrase, salt) {
    const base = await crypto.subtle.importKey('raw', utf8.encode(phrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  async function open(raw, phrase, binding) {
    const { salt, iv, data } = JSON.parse(raw);
    const key = await keyFor(phrase, decode(salt));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(iv), additionalData: binding }, key, decode(data));
    return new TextDecoder().decode(plain);
  }

  async function edit(day, phrase, action, note) {
    if (!root.WeddingQuest.isDate(day) || !root.WeddingQuest.seasonal(day)) throw Error('Choose an event date.');
    if (!root.isSecureContext || !root.crypto?.subtle) throw Error('Private notes require HTTPS.');
    if (typeof phrase !== 'string' || phrase.length < 12 || phrase.length > 200) throw Error('Enter a passphrase of 12–200 characters.');
    const storageKey = prefix + day;
    const binding = utf8.encode(storageKey);
    const previous = store().getItem(storageKey);
    let oldNote = '';
    if (previous) {
      try { oldNote = await open(previous, phrase, binding); }
      catch { throw Error('Could not unlock this note. Check your passphrase.'); }
    }
    if (action === 'open') return { note: oldNote, status: previous ? 'Note unlocked.' : 'There is no note for this date.' };
    if (action !== 'save' && action !== 'delete') throw Error('Unknown note action.');
    let raw = null;
    if (action === 'save') {
      if (typeof note !== 'string' || !note.trim() || note.length > 500) throw Error('Enter a note of 1–500 characters.');
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await keyFor(phrase, salt);
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: binding }, key, utf8.encode(note.trim()));
      raw = JSON.stringify({ salt: encode(salt), iv: encode(iv), data: encode(data) });
    }
    if (store().getItem(storageKey) !== previous) throw Error('The note changed in another tab. Open it again.');
    if (raw === null) store().removeItem(storageKey);
    else store().setItem(storageKey, raw);
    return { note: '', status: raw === null ? 'Note deleted.' : 'Encrypted note saved on this device.' };
  }

  function savedDates() {
    try {
      const dates = [];
      const storage = store();
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(prefix)) continue;
        const day = key.slice(prefix.length);
        if (root.WeddingQuest.isDate(day) && root.WeddingQuest.seasonal(day)) dates.push(day);
      }
      return dates.sort();
    } catch {
      return [];
    }
  }

  root.WeddingQuestNotes = { edit, savedDates };
})(window);
