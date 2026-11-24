// Data-layer selector. Both implementations expose the SAME async API
// (listStudents, saveStudentStats, …), so routes/sync/ingest don't care which
// one is live. Switch with DB_DRIVER=supabase (else local SQLite).
import { config } from './config.js';

let mod = null;

export async function initStore() {
  if (!mod) {
    mod = config.dbDriver === 'supabase'
      ? await import('./pgstore.js')
      : await import('./db.js');
    if (mod.initStore) {
      await mod.initStore();
    }
  }
  return mod;
}

export const store = new Proxy({}, {
  get(_target, prop) {
    if (!mod) {
      throw new Error(`Store accessed before initStore() completed (accessing ${String(prop)})`);
    }
    return mod[prop];
  }
});

