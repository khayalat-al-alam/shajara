import { API_URL, DEFAULTS } from './config.js';

export const isDemo = !API_URL || !/^https:\/\//.test(API_URL);

const TOKEN_KEY = 'tree_owner_code';
let token = '';
try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { token = ''; }

function saveToken(v) {
  token = v || '';
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
}

async function post(payload) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error('http-' + res.status);
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error((data && data.error) || 'request-failed');
  return data;
}

/* ---------- demo store ---------- */

const LS = {
  msgs: 'tree_demo_messages_v1',
  settings: 'tree_demo_settings_v1',
  code: 'tree_demo_code_v1',
};

function seed() {
  const now = Date.now();
  const rows = [
    { id: 'd1', text: 'كل سنة وانت طيب يا عدي، وعقبال ما نشوف شجرتك مليانة رسايل كل سنة 🌟', name: 'سارة', createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString() },
    { id: 'd2', text: 'انت أحسن واحد في الدنيا، وشكراً إنك دايماً موجود.', name: '', createdAt: new Date(now - 1000 * 60 * 60 * 27).toISOString() },
    { id: 'd3', text: 'يا رب السنة الجاية تكون أحلى من اللي فاتت، وتنجح في كل حاجة بتحبها.', name: 'محمد', createdAt: new Date(now - 1000 * 60 * 60 * 52).toISOString() },
  ];
  try { localStorage.setItem(LS.msgs, JSON.stringify(rows)); } catch (e) {}
  return rows;
}

function demoRows() {
  try {
    const raw = localStorage.getItem(LS.msgs);
    if (!raw) return seed();
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows : seed();
  } catch (e) {
    return seed();
  }
}

function demoWrite(rows) {
  try { localStorage.setItem(LS.msgs, JSON.stringify(rows)); } catch (e) {}
}

/* ---------- public API ---------- */

export async function getSettings() {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LS.settings);
      return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
    } catch (e) {
      return { ...DEFAULTS };
    }
  }
  const url = API_URL + (API_URL.indexOf('?') === -1 ? '?' : '&') + 'action=config&t=' + Date.now();
  const res = await fetch(url, { redirect: 'follow' });
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('config-failed');
  return { treeName: data.treeName || DEFAULTS.treeName, note: data.note || DEFAULTS.note };
}

export async function getStats() {
  if (isDemo) return { count: demoRows().length };
  const url = API_URL + (API_URL.indexOf('?') === -1 ? '?' : '&') + 'action=stats&t=' + Date.now();
  const res = await fetch(url, { redirect: 'follow' });
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('stats-failed');
  return { count: Number(data.count) || 0 };
}

export async function saveSettings({ treeName, note }) {
  const data = { treeName: String(treeName || '').slice(0, 60), note: String(note || '').slice(0, 200) };
  if (isDemo) {
    try { localStorage.setItem(LS.settings, JSON.stringify(data)); } catch (e) {}
    return data;
  }
  const r = await post({ action: 'saveConfig', token, ...data });
  return { treeName: r.treeName, note: r.note };
}

export async function addMessage({ text, name }) {
  const payload = { action: 'add', text: String(text).slice(0, 800) };
  const cleanName = String(name || '').trim().slice(0, 60);
  if (cleanName) payload.name = cleanName;

  if (isDemo) {
    const rows = demoRows();
    rows.push({ id: 'd' + Date.now(), text: payload.text, name: cleanName, createdAt: new Date().toISOString() });
    demoWrite(rows);
    return;
  }
  await post(payload);
}

export async function listMessages() {
  if (isDemo) {
    return demoRows()
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((r) => ({ ...r, createdAt: new Date(r.createdAt) }));
  }
  const r = await post({ action: 'list', token });
  return (r.messages || []).map((m) => ({ ...m, createdAt: new Date(m.createdAt) }));
}

export async function deleteMessage(id) {
  if (isDemo) {
    demoWrite(demoRows().filter((r) => r.id !== id));
    return;
  }
  await post({ action: 'delete', token, id });
}

export async function signIn(code) {
  const value = String(code || '').trim();
  if (isDemo) {
    const saved = localStorage.getItem(LS.code) || '463921';
    if (value !== saved) throw new Error('bad-code');
    saveToken(value);
    return;
  }
  await post({ action: 'verify', token: value });
  saveToken(value);
}

export async function signOutUser() {
  saveToken('');
}

export async function changeCode(newCode) {
  const value = String(newCode || '').trim();
  if (isDemo) {
    try { localStorage.setItem(LS.code, value); } catch (e) {}
    saveToken(value);
    return;
  }
  await post({ action: 'changeCode', token, newCode: value });
  saveToken(value);
}

export function onAuthState(cb) {
  cb(token ? { code: true } : null);
  return () => {};
}
