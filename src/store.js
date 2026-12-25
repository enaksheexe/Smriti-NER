const DB_KEY = 'smriti_ner_db_v2';
const SESSION_KEY = 'smriti_ner_session_v2';

function createEmptyUserData({ name, email, password = '', language = 'as' }) {
  return {
    user: {
      signedIn: true,
      name,
      caregiverName: '',
      email,
      password,
      language,
      photo: ''
    },
    routines: [],
    heatmap: Array(30).fill(0),
    memories: [],
    sessions: [],
    geofence: {
      enabled: false,
      radiusMeters: 500,
      homeLat: 26.1445,
      homeLng: 91.7362
    },
    alerts: []
  };
}

export function getSignedOutState() {
  return {
    user: {
      signedIn: false,
      name: '',
      caregiverName: '',
      email: '',
      password: '',
      language: 'as',
      photo: ''
    },
    routines: [],
    heatmap: Array(30).fill(0),
    memories: [],
    sessions: [],
    geofence: {
      enabled: false,
      radiusMeters: 500,
      homeLat: 26.1445,
      homeLng: 91.7362
    },
    alerts: []
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors
  }
}

export function loadState() {
  try {
    const activeEmail = localStorage.getItem(SESSION_KEY);
    if (!activeEmail) return getSignedOutState();
    const db = loadDb();
    const record = db[activeEmail.toLowerCase()];
    if (!record) return getSignedOutState();
    record.user.signedIn = true;
    return record;
  } catch {
    return getSignedOutState();
  }
}

export function saveState(state) {
  if (!state.user || !state.user.signedIn || !state.user.email) return;
  const key = state.user.email.trim().toLowerCase();
  const db = loadDb();
  db[key] = state;
  saveDb(db);
  try {
    localStorage.setItem(SESSION_KEY, key);
  } catch {
    // Ignore storage errors
  }
}

export function createAccount({ name, email, password, language }) {
  const key = email.trim().toLowerCase();
  const db = loadDb();
  if (db[key]) {
    return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
  }
  const record = createEmptyUserData({ name: name.trim(), email: key, password, language });
  db[key] = record;
  saveDb(db);
  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, state: record };
}

export function signInAccount({ email, password }) {
  const key = email.trim().toLowerCase();
  const db = loadDb();
  const record = db[key];
  if (!record) {
    return { ok: false, error: 'No account found for this email. Please create an account first.' };
  }
  if (record.user.password && record.user.password !== password) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }
  record.user.signedIn = true;
  db[key] = record;
  saveDb(db);
  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, state: record };
}

export function signInWithGoogle({ language }) {
  const key = 'google.family@smriti.local';
  const db = loadDb();
  let record = db[key];
  if (!record) {
    record = createEmptyUserData({ name: 'Family Member', email: key, password: '', language });
  } else {
    record.user.signedIn = true;
    if (language) record.user.language = language;
  }
  db[key] = record;
  saveDb(db);
  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, state: record };
}

export function signOutAccount() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
  return getSignedOutState();
}

export function getGameStats(sessions, gameKey) {
  const list = sessions.filter((s) => s.game === gameKey);
  if (list.length === 0) {
    return { count: 0, avg: 0, suggestedLevel: 1 };
  }
  const avg = Math.round(list.reduce((sum, s) => sum + s.accuracy, 0) / list.length);
  const recent = list.slice(-3);
  const recentAvg = recent.reduce((sum, s) => sum + s.accuracy, 0) / recent.length;
  let suggestedLevel = 1;
  if (recentAvg >= 85) suggestedLevel = 4;
  else if (recentAvg >= 65) suggestedLevel = 3;
  else if (recentAvg >= 45) suggestedLevel = 2;
  return { count: list.length, avg, suggestedLevel };
}

export function updateTodayHeatmap(state) {
  const total = state.routines.length;
  const doneCount = state.routines.filter((r) => r.done).length;
  let status = 0;
  if (total > 0) {
    if (doneCount === 0) status = 1;
    else if (doneCount >= Math.max(1, total - 1)) status = 3;
    else status = 2;
  }
  const nextHeatmap = [...state.heatmap];
  nextHeatmap[nextHeatmap.length - 1] = status;
  state.heatmap = nextHeatmap;
}
