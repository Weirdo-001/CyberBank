// store.js — localStorage-based simulated banking backend
const USERS_KEY = 'cb_users';
const LOGS_KEY  = 'cb_logs';
const TXNS_KEY  = 'cb_txns';
const SESSION_KEY = 'cb_session';
const PENDING_KEY = 'cb_pending';
const OTP_KEY   = 'cb_otp';

function encodeData(data) {
    if (data === null || data === undefined) return "";
    return JSON.stringify(data);
}

function decodeData(str, fallback) {
    if (!str) return fallback;
    const trimmed = str.trim();
    // Step 1: If it's raw JSON, parse directly
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try { return JSON.parse(trimmed); } catch { /* proceed */ }
    }
    // Step 2: Try standard base64 decoding
    try {
        const decoded = atob(trimmed);
        return JSON.parse(decodeURIComponent(escape(decoded)));
    } catch {
        // Step 3: Ultimate raw fallback
        try { return JSON.parse(trimmed); } catch { return fallback; }
    }
}

function loadJSON(key, fallback) { 
    try { 
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        return decodeData(raw, fallback);
    } catch { 
        return fallback; 
    } 
}

function saveJSON(key, data) { 
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch { /* ignore */ }
}

// Returns a human-readable local timestamp string (IST-aware via browser locale)
export function nowISO() {
    return new Date().toISOString();
}

// Format an ISO string into "YYYY-MM-DD HH:MM:SS" in local time
export function fmtLocal(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const BUCKET_URL = 'https://kvdb.io/7njMUc5Jdeb7VWnozeYKcS/';

function mergeUsers(local, remote, remoteWins = false) {
    const map = new Map();
    if (remoteWins) {
        if (Array.isArray(local)) local.forEach(u => map.set(u.id, u));
        if (Array.isArray(remote)) {
            remote.forEach(u => {
                const loc = map.get(u.id);
                if (!loc) {
                    map.set(u.id, u);
                } else {
                    map.set(u.id, { ...loc, ...u });
                }
            });
        }
    } else {
        if (Array.isArray(remote)) remote.forEach(u => map.set(u.id, u));
        if (Array.isArray(local)) {
            local.forEach(u => {
                const rem = map.get(u.id);
                if (!rem) {
                    map.set(u.id, u);
                } else {
                    map.set(u.id, { ...rem, ...u });
                }
            });
        }
    }
    return Array.from(map.values()).sort((a, b) => a.id - b.id);
}

function mergeLogs(local, remote, remoteWins = false) {
    const map = new Map();
    if (remoteWins) {
        if (Array.isArray(local)) local.forEach(l => map.set(l.id, l));
        if (Array.isArray(remote)) remote.forEach(l => map.set(l.id, l));
    } else {
        if (Array.isArray(remote)) remote.forEach(l => map.set(l.id, l));
        if (Array.isArray(local)) local.forEach(l => map.set(l.id, l));
    }
    return Array.from(map.values()).sort((a, b) => b.id - a.id);
}

function mergeTxns(local, remote, remoteWins = false) {
    const map = new Map();
    if (remoteWins) {
        if (Array.isArray(local)) local.forEach(t => map.set(t.id, t));
        if (Array.isArray(remote)) remote.forEach(t => map.set(t.id, t));
    } else {
        if (Array.isArray(remote)) remote.forEach(t => map.set(t.id, t));
        if (Array.isArray(local)) local.forEach(t => map.set(t.id, t));
    }
    return Array.from(map.values()).sort((a, b) => b.id - a.id);
}

async function pushToCloud(key, localData) {
    try {
        const res = await fetch(BUCKET_URL + key + '?_t=' + Date.now(), { cache: 'no-store' });
        let merged = localData;
        if (res.status === 200) {
            const remoteData = await res.json();
            if (key === 'users') {
                merged = mergeUsers(localData, remoteData, false);
            } else if (key === 'logs') {
                merged = mergeLogs(localData, remoteData, false).slice(0, 100);
            } else if (key === 'txns') {
                merged = mergeTxns(localData, remoteData, false).slice(0, 100);
            }
        }
        saveJSON('cb_' + key, merged);
        await fetch(BUCKET_URL + key, {
            method: 'POST',
            body: JSON.stringify(merged)
        });
    } catch (e) {
        console.warn('Cloud sync push offline:', e);
    }
}

export async function syncFromCloud() {
    try {
        const usersRes = await fetch(BUCKET_URL + 'users?_t=' + Date.now(), { cache: 'no-store' });
        if (usersRes.status === 200) {
            const remoteUsers = await usersRes.json();
            if (remoteUsers && Array.isArray(remoteUsers) && remoteUsers.length > 0) {
                const localUsers = loadJSON(USERS_KEY, []);
                const merged = mergeUsers(localUsers, remoteUsers, true);
                saveJSON(USERS_KEY, merged);
            }
        } else if (usersRes.status === 404) {
            seedIfNeeded();
            await pushToCloud('users', getUsers());
        }

        const logsRes = await fetch(BUCKET_URL + 'logs?_t=' + Date.now(), { cache: 'no-store' });
        if (logsRes.status === 200) {
            const remoteLogs = await logsRes.json();
            if (remoteLogs && Array.isArray(remoteLogs)) {
                const localLogs = loadJSON(LOGS_KEY, []);
                const merged = mergeLogs(localLogs, remoteLogs, true).slice(0, 100);
                saveJSON(LOGS_KEY, merged);
            }
        }

        const txnsRes = await fetch(BUCKET_URL + 'txns?_t=' + Date.now(), { cache: 'no-store' });
        if (txnsRes.status === 200) {
            const remoteTxns = await txnsRes.json();
            if (remoteTxns && Array.isArray(remoteTxns)) {
                const localTxns = loadJSON(TXNS_KEY, []);
                const merged = mergeTxns(localTxns, remoteTxns, true).slice(0, 100);
                saveJSON(TXNS_KEY, merged);
            }
        }
    } catch (e) {
        console.warn('Cloud sync pull offline:', e);
    }
}

export function getUsers() { return loadJSON(USERS_KEY, []); }
export function saveUsers(u) { 
    saveJSON(USERS_KEY, u); 
    pushToCloud('users', u);
}
export function getLogs() { return loadJSON(LOGS_KEY, []); }
export function saveLogs(l) { 
    saveJSON(LOGS_KEY, l); 
    pushToCloud('logs', l);
}
export function getTxns() { return loadJSON(TXNS_KEY, []); }
export function saveTxns(t) { 
    saveJSON(TXNS_KEY, t); 
    pushToCloud('txns', t);
}

// ─── SESSION: strict 15-minute absolute timeout ───────────────────────────────
export function getSession() {
    const s = loadJSON(SESSION_KEY, null);
    if (!s) return null;
    // Absolute expiry check — no sliding window
    if (s._expires_at && new Date() > new Date(s._expires_at)) {
        clearSession();
        return null;
    }
    // Refresh session data from the latest local database (synced from cloud) to reflect dynamic balance updates instantly
    const users = getUsers();
    const fresh = users.find(u => u.id === s.id);
    if (fresh) {
        const expires = s._expires_at;
        Object.assign(s, fresh);
        s._expires_at = expires;
        saveJSON(SESSION_KEY, s);
    }
    return s;
}
export function saveSession(s) {
    if (s) s._expires_at = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    saveJSON(SESSION_KEY, s);
}
export function clearSession() { localStorage.removeItem(SESSION_KEY); }
// ──────────────────────────────────────────────────────────────────────────────

export function getPending() { return loadJSON(PENDING_KEY, null); }
export function savePending(p) { saveJSON(PENDING_KEY, p); }
export function clearPending() { localStorage.removeItem(PENDING_KEY); }

export function getOTP() {
    // Try sessionStorage first (per-tab, ultra-reliable), then localStorage (cross-tab sync).
    // Automatically uses the fault-tolerant decodeData to parse both base64 and raw fallback.
    try {
        const ss = sessionStorage.getItem(OTP_KEY);
        if (ss) {
            const parsed = decodeData(ss, null);
            if (parsed) return parsed;
        }
    } catch { /* ignore */ }
    try {
        const ls = localStorage.getItem(OTP_KEY);
        if (ls) {
            const parsed = decodeData(ls, null);
            if (parsed) return parsed;
        }
    } catch { /* ignore */ }
    return null;
}
export function saveOTP(o) {
    const encoded = encodeData(o);
    try { sessionStorage.setItem(OTP_KEY, encoded); } catch { /* ignore */ }
    try { localStorage.setItem(OTP_KEY, encoded); } catch { /* ignore */ }
}
export function clearOTP() {
    try { localStorage.removeItem(OTP_KEY); } catch { /* ignore */ }
    try { sessionStorage.removeItem(OTP_KEY); } catch { /* ignore */ }
}

export function generateAcc() { return 'CNB' + Math.floor(1000000000 + Math.random() * 9000000000); }
export function generateOTPCode() { return Math.floor(100000 + Math.random() * 900000).toString(); }

export function seedIfNeeded() {
    if (getUsers().length > 0) return;
    const users = [
        { id:1, username:'admin',      full_name:'System Administrator', email:'admin@citadel.com',  password:'Admin@123',  role:'admin',  balance:50000, account_number:'CNB1000000001', failed_attempts:0, locked_until:null, is_active:true, created_at:nowISO() },
        { id:2, username:'banker1',    full_name:'Rajesh Kumar',          email:'rajesh@citadel.com', password:'Banker@123', role:'banker', balance:25000, account_number:'CNB1000000002', failed_attempts:0, locked_until:null, is_active:true, created_at:nowISO() },
        { id:3, username:'john_doe',   full_name:'John Doe',              email:'john@example.com',   password:'User@1234',  role:'user',   balance:15000, account_number:'CNB1000000003', failed_attempts:0, locked_until:null, is_active:true, created_at:nowISO() },
        { id:4, username:'jane_smith', full_name:'Jane Smith',            email:'jane@example.com',   password:'User@5678',  role:'user',   balance:22000, account_number:'CNB1000000004', failed_attempts:0, locked_until:null, is_active:true, created_at:nowISO() },
    ];
    saveUsers(users);
}

// Logs are stored newest-first (unshift). getLogs() returns them in that order.
export function addLog(userId, username, action, details, severity='INFO') {
    const logs = getLogs();
    const newId = logs.length ? Math.max(...logs.map(l => l.id)) + 1 : 1;
    logs.unshift({
        id: newId,
        user_id: userId,
        username: username || '',
        action,
        details,
        ip_address: '127.0.0.1',
        severity,
        created_at: nowISO()          // ← real-time timestamp, always fresh
    });
    // Enforce a strict limit to prevent exceeding cloud KVDB payload limits
    const cappedLogs = logs.slice(0, 100);
    saveLogs(cappedLogs);
}

export function addTxn(fromAcc, toAcc, fromId, toId, amount, desc) {
    const txns = getTxns();
    const newId = txns.length ? Math.max(...txns.map(t => t.id)) + 1 : 1;
    txns.unshift({
        id: newId,
        from_account: fromAcc,
        to_account: toAcc,
        from_user_id: fromId,
        to_user_id: toId,
        amount,
        description: desc || '',
        status: 'completed',
        created_at: nowISO()
    });
    // Enforce a strict limit to prevent exceeding cloud KVDB payload limits
    const cappedTxns = txns.slice(0, 100);
    saveTxns(cappedTxns);
}
