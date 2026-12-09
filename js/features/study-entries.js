import Storage from '../core/storage.js';
import { Constants } from '../core/constants.js';

const createId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
};

export const StudyEntries = {
  getAll() {
    return Storage.get(Constants.STORAGE_KEYS.STUDY_ENTRIES) || [];
  },

  getById(id) {
    return this.getAll().find(entry => entry.id === id) || null;
  },

  // Repairs records saved by older builds that used millisecond timestamps as ids
  // (several records could share one id, so deleting one deleted them all).
  ensureUniqueIds() {
    const entries = this.getAll();
    const seen = new Set();
    let changed = false;

    entries.forEach(entry => {
      if (!entry.id || seen.has(entry.id)) {
        entry.id = createId();
        changed = true;
      }
      seen.add(entry.id);
    });

    if (changed) {
      Storage.set(Constants.STORAGE_KEYS.STUDY_ENTRIES, entries);
    }
    return changed;
  },

  save(entry) {
    const entries = this.getAll();
    const timestamp = Date.now();

    if (entry.id) {
      const index = entries.findIndex(e => e.id === entry.id);
      if (index !== -1) {
        entries[index] = { ...entries[index], ...entry, updatedAt: timestamp };
      } else {
        // Unknown id (for example seeded demo data) — store it as a new record
        entries.push({ ...entry, createdAt: timestamp, updatedAt: timestamp });
      }
    } else {
      entries.push({
        ...entry,
        id: createId(),
        createdAt: timestamp,
        updatedAt: timestamp
      });
    }

    Storage.set(Constants.STORAGE_KEYS.STUDY_ENTRIES, entries);
    return entries;
  },

  delete(id) {
    const entries = this.getAll().filter(entry => entry.id !== id);
    Storage.set(Constants.STORAGE_KEYS.STUDY_ENTRIES, entries);
    return entries;
  }
};
