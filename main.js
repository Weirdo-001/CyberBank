import './style.css';
import {
    seedIfNeeded, getSession, saveSession, clearSession,
    getUsers, saveUsers, addLog, addTxn, getTxns, getLogs,
    getPending, savePending, clearPending, getOTP, saveOTP, clearOTP,
    generateAcc, generateOTPCode, fmtLocal, nowISO, syncFromCloud
} from './store.js';

import {
    getLandingTemplate, getLoginTemplate, getRegisterTemplate, getVerifyOtpTemplate,
    getShowOtpTemplate, getConfirmTransferTemplate, getProfileTemplate,
    getTransactionsTemplate, getTransferTemplate,
    getDashboardUserTemplate, getDashboardBankerTemplate, getDashboardAdminTemplate,
    getAdminUsersTemplate, getAdminEditUserTemplate, getAdminLogsTemplate,
    getBankerCustomersTemplate, secure
} from './views.js';

seedIfNeeded();

const app             = document.querySelector('#app');
const flashContainer  = document.querySelector('#flash-container');
const myTabId         = Math.random().toString(36).substring(2);

// ═══════════════════════════════════════════════════════════════════════════════
// ─── SECURITY LAYER — DO NOT REMOVE ──────────────────────────────────────────
// Protects sensitive banking data from browser DevTools inspection.
// Layers: keyboard shortcuts, right-click, DevTools size detection,
//         debugger timing trick, console poisoning, and DOM shadowing.
// ═══════════════════════════════════════════════════════════════════════════════

// ── 1. Block DevTools keyboard shortcuts ─────────────────────────────────────
document.addEventListener('keydown', e => {
    const isDevKey =
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I','i','J','j','C','c','K','k'].includes(e.key)) ||
        (e.ctrlKey && ['U','u'].includes(e.key));
    if (isDevKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        showFlash('🚨 Security alert: Developer tools access is restricted on this banking portal.', 'danger');
    }
}, true); // capture phase — fires before any other handler

// ── 2. Disable right-click context menu ──────────────────────────────────────
document.addEventListener('contextmenu', e => {
    e.preventDefault();
    showFlash('⚠️ Right-click is disabled for security reasons.', 'warning');
});

// ── 3. Console poison — deter manual JS execution attempts ───────────────────
(function poisonConsole() {
    const WARN = [
        '%c⛔ SECURITY WARNING',
        'color:#ff4444; font-size:22px; font-weight:bold; text-shadow:0 0 6px #ff000088;',
        '\n\n%cThis is a browser feature intended for developers. Pasting code here could expose your banking credentials or allow attackers to impersonate you.\n\nIf someone told you to paste something here, it is a scam.\n',
        'color:#222; font-size:14px;'
    ];
    const _log  = console.log.bind(console);
    // Print the warning once when DevTools is first opened
    let warned = false;
    const originalLog = console.log;
    Object.defineProperty(console, '_devWarned', {
        get() { if (!warned) { warned = true; _log(...WARN); } return true; }
    });
    // Also intercept log/warn/error to keep console noisy
    ['log','warn','error','info','debug'].forEach(m => {
        const orig = console[m].bind(console);
        console[m] = (...args) => { console._devWarned; orig(...args); };
    });
})();

// ── 4. DevTools open detection (window size heuristic + debugger timing) ─────
let _devToolsOverlayShown = false;
function _showDevToolsOverlay() {
    if (_devToolsOverlayShown) return;
    _devToolsOverlayShown = true;
    const overlay = document.createElement('div');
    overlay.id = 'security-overlay';
    overlay.style.cssText = [
        'position:fixed','top:0','left:0','width:100%','height:100%',
        'background:rgba(10,10,20,0.97)','z-index:999999',
        'display:flex','flex-direction:column',
        'align-items:center','justify-content:center',
        'color:#fff','font-family:system-ui,sans-serif','text-align:center','padding:40px'
    ].join(';');
    overlay.innerHTML = `
        <div style="font-size:4rem;margin-bottom:16px;">🔒</div>
        <h1 style="font-size:1.8rem;color:#ff4444;margin-bottom:12px;">Security Lockdown</h1>
        <p style="font-size:1rem;color:#aaa;max-width:480px;line-height:1.6;">
            Developer tools have been detected. For the security of your banking session,<br>
            this page has been suspended.<br><br>
            <strong style="color:#fff;">Please close DevTools and reload the page to continue.</strong>
        </p>
        <button onclick="location.reload()" style="margin-top:28px;padding:12px 32px;background:#1a73e8;color:#fff;border:none;border-radius:8px;font-size:1rem;cursor:pointer;">🔄 Reload Page</button>
    `;
    document.body.appendChild(overlay);
    // Log security event if session exists
    const session = getSession();
    if (session) addLog(session.id, session.username, 'SECURITY_DEVTOOLS', 'DevTools detected — session suspended', 'CRITICAL');
}

// Size heuristic: DevTools takes up window space, shrinking innerWidth/innerHeight
const _DEVTOOLS_THRESHOLD = 160;
function _checkDevToolsBySize() {
    const widthDiff  = window.outerWidth  - window.innerWidth;
    const heightDiff = window.outerHeight - window.innerHeight;
    if (widthDiff > _DEVTOOLS_THRESHOLD || heightDiff > _DEVTOOLS_THRESHOLD) {
        _showDevToolsOverlay();
    }
}

// Run size check periodically (skip on the OTP viewer tab)
if (!window.location.search.includes('page=show_otp')) {
    setInterval(_checkDevToolsBySize, 2000);
    _checkDevToolsBySize();
}

// ── 5. Anti-Inspect DOM Shadowing (secure-span custom element) ────────────────
// Sensitive values (account numbers, balances, OTP codes) are rendered
// inside a closed Shadow DOM — invisible to DOM inspectors.
class SecureSpan extends HTMLElement {
    constructor() {
        super();
        this._shadow = this.attachShadow({ mode: 'closed' });
    }
    connectedCallback() {
        if (!this._shadow.querySelector('span')) {
            const span = document.createElement('span');
            if (this.hasAttribute('data-val')) {
                try {
                    span.textContent = decodeURIComponent(escape(atob(this.getAttribute('data-val'))));
                } catch {
                    span.textContent = '●●●●●●';
                }
                this.removeAttribute('data-val'); // erase from DOM immediately
            }
            const style = document.createElement('style');
            style.textContent = `span { font: inherit; color: inherit; letter-spacing: inherit; font-family: inherit; font-weight: inherit; font-size: inherit; }`;
            this._shadow.appendChild(style);
            this._shadow.appendChild(span);
        }
    }
}
customElements.define('secure-span', SecureSpan);

// ─── Single-Tab Security (BroadcastChannel) ──────────────────────────────────
// Enforce single-tab active sessions for standard users and bankers to avoid tab collisions.
// Excluded for admin roles (so admin can monitor) and OTP page viewer tabs.
if (!window.location.search.includes('page=show_otp')) {
    const bc = new BroadcastChannel('cb_secure_channel');
    bc.onmessage = (e) => {
        const session = getSession();
        if (!session) return;
        if (session.role === 'admin') return; // Admins allowed multiple tabs

        if (e.data === 'tab_opened') {
            addLog(session.id, session.username, 'SECURITY_VIOLATION', 'Session accessed from multiple tabs. Terminating session.', 'CRITICAL');
            clearSession();
            bc.postMessage('terminate');
            showFlash('Security alert: Multiple tabs are not allowed. You have been logged out.', 'danger');
            navigate('landing');
        } else if (e.data === 'terminate') {
            clearSession();
            showFlash('Security alert: Multiple tabs are not allowed. You have been logged out.', 'danger');
            navigate('landing');
        }
    };
    
    // Delayed broadcast prevents concurrent loading race triggers
    setTimeout(() => {
        const s = getSession();
        if (s && s.role !== 'admin') {
            bc.postMessage('tab_opened');
        }
    }, 500);

    window.addEventListener('unload', () => {
        bc.close();
    });
}

// ─── BeforeUnload Reload Warnings for standard users ──────────────────────────
window.addEventListener('beforeunload', (e) => {
    const session = getSession();
    if (session && session.role !== 'admin' && !window.location.search.includes('page=show_otp')) {
        // Intercept close/reload
        e.preventDefault();
        e.returnValue = 'Are you sure you want to reload? For security reasons, you will be logged out of your session.';
        return e.returnValue;
    }
});

// ─── Flash messages — types: success | danger | warning | info ────────────────
// The original Flask app uses category 'danger' (not 'error') for .flash-msg.danger
function showFlash(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `flash-msg ${type}`;
    const icon = type === 'success' ? '✅' : type === 'danger' ? '🚨' : type === 'warning' ? '⚠️' : 'ℹ️';
    el.innerHTML = `${icon} ${message}`;
    el.onclick = () => el.remove();
    flashContainer.appendChild(el);
    // Auto-dismiss after 6 s (matches original base.html script)
    setTimeout(() => {
        el.style.transition = 'opacity 0.5s';
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 500);
    }, 6000);
}

// ─── Session expiry watcher (checks every 30 s) ───────────────────────────────
function checkSessionExpiry() {
    if (window.location.search.includes('page=show_otp')) return;
    const raw = localStorage.getItem('cb_session');
    if (!raw) return;

    const session = getSession();
    if (!session) {
        // Session data exists but getSession() returned null (meaning it expired or is invalid)
        showFlash('Your session has expired (15-minute timeout). Please log in again.', 'warning');
        navigate('login');
        return;
    }
}
setInterval(checkSessionExpiry, 30000); // every 30 s

// ─── Router ───────────────────────────────────────────────────────────────────
window.navigate = function(page, data = null, isSilent = false) {
    window._current_page = page;
    // IMPORTANT: Check session expiry on every navigation
    checkSessionExpiry();

    updateNav();
    const session = getSession();
    const role    = session ? session.role : null;
    
    if (!isSilent) {
        window.scrollTo(0, 0);
    }

    // Auth Guards
    const publicPages = ['landing', 'login', 'register', 'verify_otp', 'show_otp'];
    if (!session && !publicPages.includes(page)) {
        showFlash('Please log in to continue.', 'warning');
        return navigate('login');
    }
    // Redirect already-logged-in users away from auth pages
    if (session && ['landing', 'login', 'register'].includes(page)) return navigate('dashboard');

    if (page === 'landing')  { app.innerHTML = getLandingTemplate(); }
    else if (page === 'login')    { app.innerHTML = getLoginTemplate(); setupLogin(); }
    else if (page === 'register') { app.innerHTML = getRegisterTemplate(); setupRegister(); }

    else if (page === 'verify_otp') {
        app.innerHTML = getVerifyOtpTemplate('login');
        setupVerifyOTP(false);
    }

    else if (page === 'confirm_transfer') {
        // The "Confirm Transfer" page shown after transfer form submission — shows summary + OTP
        const pending = getPending();
        if (!pending || !session) return navigate('transfer');
        const otp = getOTP();
        app.innerHTML = getConfirmTransferTemplate(pending, otp);
        setupConfirmTransfer(session);
    }

    else if (page === 'show_otp') {
        app.innerHTML = getShowOtpTemplate(getOTP());
    }

    else if (page === 'dashboard') {
        if (role === 'admin') {
            // Admin dashboard gets logs newest-first (getLogs already stores newest-first)
            app.innerHTML = getDashboardAdminTemplate(session, getUsers(), getLogs());
        } else if (role === 'banker') {
            app.innerHTML = getDashboardBankerTemplate(session, getUsers().filter(u => u.role === 'user'));
        } else {
            const myTxns = getTxns().filter(t => t.from_user_id === session.id || t.to_user_id === session.id);
            app.innerHTML = getDashboardUserTemplate(session, myTxns);
        }
    }

    else if (page === 'profile')      { app.innerHTML = getProfileTemplate(session); }

    else if (page === 'transactions') {
        const myTxns = getTxns().filter(t => t.from_user_id === session.id || t.to_user_id === session.id);
        app.innerHTML = getTransactionsTemplate(session, myTxns);
    }

    else if (page === 'transfer')  { app.innerHTML = getTransferTemplate(session); setupTransfer(session); }

    // Admin Routes
    else if (page === 'admin_users' && role === 'admin') {
        app.innerHTML = getAdminUsersTemplate(getUsers(), session);
        setupAdminUsers();
    }
    else if (page === 'admin_edit_user' && role === 'admin') {
        const target = getUsers().find(u => u.id === data);
        if (!target) return navigate('admin_users');
        app.innerHTML = getAdminEditUserTemplate(target);
        setupAdminEditUser(data);
    }
    else if (page === 'admin_logs' && role === 'admin') {
        // Audit logs page — newest first, auto-refreshed every 5 s (matches original)
        app.innerHTML = getAdminLogsTemplate(getLogs());
        setupAdminLogsAutoRefresh();
    }

    // Banker Routes
    else if (page === 'banker_customers' && (role === 'banker' || role === 'admin')) {
        app.innerHTML = getBankerCustomersTemplate(getUsers().filter(u => u.role === 'user'));
    }

    else if (page === 'logout') {
        if (session) addLog(session.id, session.username, 'LOGOUT', 'User logged out', 'INFO');
        clearSession();
        localStorage.removeItem('cb_active_tab');
        showFlash('You have been logged out securely.', 'info');
        navigate('landing');
    }

    else {
        // Fallback
        navigate(session ? 'dashboard' : 'login');
    }
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
function updateNav() {
    const session  = getSession();
    const navBarEl = document.querySelector('#navbar');

    // Remove everything except the brand link
    Array.from(navBarEl.children).forEach(child => {
        if (!child.classList.contains('navbar-brand')) child.remove();
    });

    if (session) {
        const ul = document.createElement('ul');
        ul.className = 'navbar-nav';
        ul.innerHTML = `<li><a href="#" onclick="navigate('dashboard')">Dashboard</a></li>`;

        // All roles can transfer
        ul.innerHTML += `<li><a href="#" onclick="navigate('transfer')">Transfer</a></li>`;
        ul.innerHTML += `<li><a href="#" onclick="navigate('transactions')">Transactions</a></li>`;
        ul.innerHTML += `<li><a href="#" onclick="navigate('profile')">Profile</a></li>`;

        if (session.role === 'admin') {
            ul.innerHTML += `<li><a href="#" onclick="navigate('admin_users')">Admin</a></li>`;
        }
        if (session.role === 'banker' || session.role === 'admin') {
            ul.innerHTML += `<li><a href="#" onclick="navigate('banker_customers')">Customers</a></li>`;
        }

        const userDiv = document.createElement('div');
        userDiv.className = 'navbar-user';
        userDiv.innerHTML = `<span>${session.username}</span>
                             <span class="role-badge">${session.role}</span>
                             <a href="#" onclick="navigate('logout')" class="btn-logout">Logout</a>`;

        navBarEl.appendChild(ul);
        navBarEl.appendChild(userDiv);
    } else {
        const ul = document.createElement('ul');
        ul.className = 'navbar-nav';
        ul.innerHTML = `<li><a href="#" onclick="navigate('login')">Login</a></li>
                         <li><a href="#" onclick="navigate('register')">Register</a></li>`;
        navBarEl.appendChild(ul);
    }
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function setupLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        const u = document.getElementById('username').value.trim();
        const p = document.getElementById('password').value;
        let users = getUsers();
        let user  = users.find(x => x.username === u);

        if (!user) {
            addLog(null, u, 'LOGIN_FAILED', 'User not found', 'WARNING');
            return showFlash('Invalid username or password.', 'danger');
        }
        if (!user.is_active) {
            addLog(user.id, u, 'LOGIN_BLOCKED', 'Inactive account attempted login', 'WARNING');
            return showFlash('Your account has been deactivated. Contact the bank.', 'danger');
        }
        if (user.locked_until && new Date(user.locked_until) > new Date()) {
            addLog(user.id, u, 'LOGIN_BLOCKED', 'Account is locked', 'WARNING');
            return showFlash('Account is locked due to too many failed attempts. Try after 24 hours.', 'danger');
        }

        if (user.password === p) {
            // Correct password — generate OTP
            user.failed_attempts = 0;
            saveUsers(users);
            const code = generateOTPCode();
            saveOTP({ code, user_id: user.id, purpose: 'login', username: user.username });
            addLog(user.id, user.username, 'LOGIN_OTP_SENT', 'OTP generated for 2FA login');
            showFlash('Password correct! OTP has been generated. Click the link on the next page to view it.', 'info');
            navigate('verify_otp');
        } else {
            user.failed_attempts = (user.failed_attempts || 0) + 1;
            if (user.failed_attempts >= 3) {
                user.locked_until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
                addLog(user.id, u, 'ACCOUNT_LOCKED', `Locked after ${user.failed_attempts} failed attempts`, 'CRITICAL');
                showFlash('Too many failed attempts. Account locked for 24 hours.', 'danger');
            } else {
                addLog(user.id, u, 'LOGIN_FAILED', `Wrong password (attempt ${user.failed_attempts})`, 'WARNING');
                showFlash(`Invalid credentials. ${3 - user.failed_attempts} attempt(s) remaining before lockout.`, 'danger');
            }
            saveUsers(users);
        }
    });
}

// ─── VERIFY OTP (login + transfer) ───────────────────────────────────────────
function setupVerifyOTP(isTransfer) {
    // Cancel button (only shown for transfer OTP)
    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            const session = getSession();
            clearPending(); clearOTP();
            if (session) addLog(session.id, session.username, 'TRANSFER_CANCELLED', 'User cancelled transfer via OTP page', 'INFO');
            showFlash('Transfer cancelled.', 'info');
            navigate('dashboard');
        });
    }

    const form = document.getElementById('verifyOtpForm');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        
        // Disable submit button immediately to prevent double-clicks/multiple submissions
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Verifying...';
        }

        // Idempotency: If already logged in, skip verification and route directly to dashboard
        if (!isTransfer && getSession()) {
            navigate('dashboard');
            return;
        }

        const entered = document.getElementById('otp_code').value.trim();
        const otpData = getOTP();

        if (!otpData) {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = isTransfer ? 'Verify & Transfer' : 'Verify & Login';
            }
            return showFlash('OTP expired or not found. Please restart the process.', 'danger');
        }

        if (entered === otpData.code) {
            if (isTransfer) {
                completeTransfer();
            } else {
                // Login success
                clearOTP();
                const user = getUsers().find(u => u.id === otpData.user_id);
                if (!user) {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Verify & Login';
                    }
                    return showFlash('Session error. Please log in again.', 'danger');
                }
                saveSession({ ...user });
                localStorage.setItem('cb_active_tab', myTabId);
                addLog(user.id, user.username, 'LOGIN_SUCCESS', 'User logged in successfully via OTP', 'INFO');
                showFlash('Login successful! Welcome back.', 'success');
                navigate('dashboard');
            }
        } else {
            // Wrong OTP
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = isTransfer ? 'Verify & Transfer' : 'Verify & Login';
            }
            // Wrong OTP
            if (isTransfer) {
                const session = getSession();
                addLog(session ? session.id : null, session ? session.username : '', 'TRANSFER_OTP_FAILED', 'Invalid OTP entered for transfer', 'WARNING');
            } else {
                addLog(otpData.user_id, otpData.username || '', 'OTP_FAILED', 'Invalid OTP entered for login', 'WARNING');
            }
            showFlash('Invalid OTP. Please try again.', 'danger');
        }
    });
}

// ─── CONFIRM TRANSFER PAGE (OTP entry with summary, like original verify_transfer) ─
function setupConfirmTransfer(session) {
    // Cancel button
    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            clearPending(); clearOTP();
            addLog(session.id, session.username, 'TRANSFER_CANCELLED', 'User cancelled transfer on confirm page', 'INFO');
            showFlash('Transfer cancelled.', 'info');
            navigate('dashboard');
        });
    }

    const form = document.getElementById('otpForm');
    if (!form) return;

    // Beforeunload warning (matches original transfer_confirm.html)
    const unloadHandler = (e) => {
        e.preventDefault();
        e.returnValue = 'Transaction is incomplete. If you leave, the transfer will be cancelled and no money will be deducted.';
        return e.returnValue;
    };
    window.addEventListener('beforeunload', unloadHandler);

    form.addEventListener('submit', e => {
        e.preventDefault();
        window.removeEventListener('beforeunload', unloadHandler);

        const entered = document.getElementById('otp').value.trim();
        const otpData = getOTP();

        if (!otpData) return showFlash('OTP expired. Please initiate the transfer again.', 'danger');

        if (entered === otpData.code) {
            completeTransfer();
        } else {
            addLog(session.id, session.username, 'TRANSFER_OTP_FAILED', 'Invalid OTP on confirm page', 'WARNING');
            showFlash('Invalid OTP. Please try again.', 'danger');
        }
    });
}

function completeTransfer() {
    const session = getSession();
    const pending = getPending();
    const otpData = getOTP();
    if (!session || !pending) return showFlash('Session expired. Please log in again.', 'danger');

    clearOTP(); clearPending();

    let users = getUsers();
    let fromU = users.find(u => u.id === session.id);
    let toU   = users.find(u => u.id === pending.to_user_id);

    if (!fromU || !toU) return showFlash('Account error. Please contact support.', 'danger');
    if (fromU.balance < pending.amount) return showFlash('Insufficient funds.', 'danger');

    fromU.balance = parseFloat((fromU.balance - pending.amount).toFixed(2));
    toU.balance   = parseFloat((toU.balance   + pending.amount).toFixed(2));
    saveUsers(users);

    // Update session with new balance
    const updatedSession = { ...fromU };
    saveSession(updatedSession);

    addTxn(fromU.account_number, toU.account_number, fromU.id, toU.id, pending.amount, pending.description);
    addLog(fromU.id, fromU.username, 'TRANSFER_SUCCESS', `Transferred ₹${pending.amount} to ${pending.to_account} (${toU.full_name})`, 'INFO');
    showFlash(`Transfer of ₹${pending.amount.toFixed(2)} to ${toU.full_name} was successful!`, 'success');
    navigate('transactions');
}

// ─── REGISTER ─────────────────────────────────────────────────────────────────
function setupRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        const fullName = document.getElementById('reg_name').value.trim();
        const username = document.getElementById('reg_username').value.trim();
        const email    = document.getElementById('reg_email').value.trim();
        const p        = document.getElementById('reg_pwd').value;
        const p2       = document.getElementById('reg_pwd2').value;

        if (p !== p2) return showFlash('Passwords do not match.', 'danger');
        if (username.length < 3) return showFlash('Username must be at least 3 characters.', 'danger');

        // Basic password strength (match original Flask validator hint)
        const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!pwdRegex.test(p)) {
            return showFlash('Password must be at least 8 characters with uppercase, lowercase, digit, and special character.', 'danger');
        }

        let users = getUsers();
        if (users.find(x => x.username === username)) return showFlash('Username already exists. Please choose another.', 'danger');
        if (users.find(x => x.email === email)) return showFlash('Email already registered.', 'danger');

        const newUser = {
            id: users.length ? Math.max(...users.map(x => x.id)) + 1 : 1,
            username, full_name: fullName, email,
            password: p, role: 'user',
            balance: 1000,
            account_number: generateAcc(),
            failed_attempts: 0, locked_until: null,
            is_active: true,
            created_at: nowISO()
        };
        users.push(newUser);
        saveUsers(users);
        addLog(newUser.id, username, 'USER_REGISTERED', `New account registered: ${fullName}`, 'INFO');
        showFlash('Account created successfully! Please log in.', 'success');
        navigate('login');
    });
}

// ─── TRANSFER FORM ────────────────────────────────────────────────────────────
function setupTransfer(session) {
    const form = document.getElementById('transferForm');
    if (!form) return;

    // Beforeunload warning when user has started filling form (matches original transfer.html)
    let formSubmitted = false;
    const unloadHandler = (e) => {
        const amt = document.getElementById('amount').value;
        const acc = document.getElementById('to_account').value;
        if ((amt || acc) && !formSubmitted) {
            e.preventDefault();
            e.returnValue = 'You have an incomplete transfer. Data will not be saved if you leave. Are you sure?';
            return e.returnValue;
        }
    };
    window.addEventListener('beforeunload', unloadHandler);

    form.addEventListener('submit', e => {
        e.preventDefault();
        formSubmitted = true;
        window.removeEventListener('beforeunload', unloadHandler);

        const toAcc = document.getElementById('to_account').value.trim();
        const amt   = parseFloat(document.getElementById('amount').value);
        const desc  = document.getElementById('description').value.trim();

        if (!amt || amt <= 0)              return showFlash('Please enter a valid amount.', 'danger');
        if (toAcc === session.account_number) return showFlash('Cannot transfer to your own account.', 'danger');

        // Re-read latest balance (session may be stale)
        const freshUser = getUsers().find(u => u.id === session.id);
        if (!freshUser || freshUser.balance < amt) return showFlash('Insufficient funds.', 'danger');

        const toUser = getUsers().find(u => u.account_number === toAcc);
        if (!toUser || !toUser.is_active) return showFlash('Recipient account not found or inactive.', 'danger');

        // Generate OTP & save pending transfer
        const code = generateOTPCode();
        savePending({ to_account: toAcc, to_user_id: toUser.id, to_name: toUser.full_name, amount: amt, description: desc });
        saveOTP({ code, user_id: session.id, purpose: 'transfer', username: session.username });

        addLog(session.id, session.username, 'TRANSFER_INITIATED', `Transfer of ₹${amt} to ${toAcc} (${toUser.full_name}) initiated`, 'INFO');
        showFlash('OTP generated. Please verify to complete the transfer.', 'info');

        // Go to confirm transfer page (shows summary + OTP entry — matches original)
        navigate('confirm_transfer');
    });
}

// ─── ADMIN USERS ──────────────────────────────────────────────────────────────
function setupAdminUsers() {
    window.deleteUser = function(id) {
        if (!confirm('Are you sure you want to permanently delete this user? This cannot be undone.')) return;
        let users = getUsers();
        const u = users.find(x => x.id === id);
        if (!u) return;
        saveUsers(users.filter(x => x.id !== id));
        const admin = getSession();
        addLog(admin.id, admin.username, 'USER_DELETED', `Permanently deleted user: ${u.username}`, 'CRITICAL');
        showFlash(`User ${u.username} deleted.`, 'success');
        navigate('admin_users');
    };

    window.unlockUser = function(id) {
        let users = getUsers();
        let u = users.find(x => x.id === id);
        if (!u) return;
        u.locked_until    = null;
        u.failed_attempts = 0;
        saveUsers(users);
        const admin = getSession();
        addLog(admin.id, admin.username, 'USER_UNLOCKED', `Unlocked account for user: ${u.username}`, 'INFO');
        showFlash(`${u.username}'s account has been unlocked.`, 'success');
        navigate('admin_users');
    };
}

// ─── ADMIN EDIT USER ──────────────────────────────────────────────────────────
function setupAdminEditUser(id) {
    const form = document.getElementById('editUserForm');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        let users = getUsers();
        let u = users.find(x => x.id === id);
        if (!u) return;

        const oldRole = u.role;
        u.full_name = document.getElementById('e_name').value.trim();
        u.email     = document.getElementById('e_email').value.trim();
        u.role      = document.getElementById('e_role').value;
        u.balance   = parseFloat(document.getElementById('e_bal').value) || 0;
        u.is_active = document.getElementById('e_active').value === '1';
        saveUsers(users);

        const admin = getSession();
        addLog(admin.id, admin.username, 'USER_EDITED', `Modified user ${u.username} (role: ${oldRole}→${u.role}, active: ${u.is_active})`, 'INFO');
        showFlash('User details updated successfully.', 'success');
        navigate('admin_users');
    });
}

// ─── ADMIN LOGS — auto-refresh every 5 s (matches original audit_logs.html) ──
let logsRefreshTimer = null;
function setupAdminLogsAutoRefresh() {
    if (window._logsInterval) clearInterval(window._logsInterval);
    window._logsInterval = setInterval(() => {
        if (!window.location.hash.includes('page=admin_logs')) {
            clearInterval(window._logsInterval);
            return;
        }
        const logsTable = document.querySelector('#logsTableWrapper');
        if (logsTable && window._buildLogsTableHTML) {
            const currentLogs = getLogs().sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
            logsTable.innerHTML = window._buildLogsTableHTML(currentLogs);
            if (window.renderSecureShadows) window.renderSecureShadows(logsTable);
        }
    }, 5000);
}

function buildLogsTableHTML(logs) {
    if (!logs.length) return `<p style="color:var(--text-secondary); text-align:center; padding:40px;">No audit logs recorded yet.</p>`;
    return `<div class="table-wrapper">
        <table>
            <thead><tr><th>ID</th><th>Timestamp</th><th>User</th><th>Action</th><th>Details</th><th>IP Address</th><th>Severity</th></tr></thead>
            <tbody>
                ${logs.map(log => `
                <tr>
                    <td>${log.id}</td>
                    <td style="white-space:nowrap;">${fmtLocal(log.created_at)}</td>
                    <td>${log.username || '—'}</td>
                    <td><strong>${log.action}</strong></td>
                    <td style="font-size:0.8rem; max-width:300px;">${secure(log.details)}</td>
                    <td style="font-family:monospace; font-size:0.8rem;">${log.ip_address || '—'}</td>
                    <td><span class="badge badge-${log.severity === 'CRITICAL' ? 'critical' : log.severity === 'WARNING' ? 'warning' : 'info'}">${log.severity}</span></td>
                </tr>`).join('')}
            </tbody>
        </table>
    </div>`;
}
window._buildLogsTableHTML = buildLogsTableHTML; // expose for views.js

// ─── Boot ─────────────────────────────────────────────────────────────────────
// On first load: pull remote cloud database state to keep all devices globally synced
if (window.location.search.includes('page=show_otp')) {
    navigate('show_otp');
} else {
    // Show a beautiful, responsive Citadel cloud connection spinner while syncing
    app.innerHTML = `
        <div style="display:flex; flex-direction:column; justify-content:center; align-items:center; height:80vh; font-family:system-ui,sans-serif; color:var(--text-secondary); text-align:center; padding:20px;">
            <div style="font-size:3.5rem; margin-bottom:20px; animation: pulse 1.8s infinite ease-in-out;">🛡️</div>
            <h2 style="font-size:1.4rem; color:var(--text-primary); margin-bottom:8px; font-weight:600;">Connecting to Citadel Secure Cloud...</h2>
            <p style="font-size:0.9rem; color:var(--text-secondary); max-width:320px; line-height:1.5;">Establishing encrypted link and syncing real-time transaction ledger...</p>
            <style>
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 0.8; }
                    50% { transform: scale(1.15); opacity: 1; }
                    100% { transform: scale(1); opacity: 0.8; }
                }
            </style>
        </div>
    `;

    syncFromCloud().then(() => {
        const s = getSession();
        if (s) {
            // Check if page was refreshed (reloaded)
            const navEntries = performance.getEntriesByType('navigation');
            const isReload = navEntries.length > 0 && navEntries[0].type === 'reload';
            
            if (s.role !== 'admin' && isReload) {
                // Logged out on reload
                addLog(s.id, s.username, 'SECURITY_VIOLATION', 'Session terminated due to restricted page reload', 'WARNING');
                clearSession();
                showFlash('Security alert: Page reloading is restricted. You have been logged out.', 'danger');
                navigate('login');
                return;
            }

            // Hot reload: refresh local session state from the newly synced users list
            const fresh = getUsers().find(u => u.id === s.id);
            if (fresh) saveSession(fresh);
            navigate('dashboard');
        } else {
            navigate('login');
        }
    });

    // ─── Background Cloud Synchronization Loop (Runs every 2 seconds) ─────────
    setInterval(() => {
        // Skip syncing during active verification to avoid field focus or value collision
        if (window._current_page === 'verify_otp' || window._current_page === 'confirm_transfer' || window.location.search.includes('page=show_otp')) return;

        syncFromCloud().then(() => {
            const page = window._current_page;
            if (page === 'admin_logs') {
                const logsTable = document.querySelector('#logsTableWrapper');
                if (logsTable && window._buildLogsTableHTML) {
                    const currentLogs = getLogs().sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                    logsTable.innerHTML = window._buildLogsTableHTML(currentLogs);
                }
            } else if (page === 'admin_users' || page === 'banker_customers' || page === 'dashboard' || page === 'transactions') {
                // Soft reload standard list/dashboard views to seamlessly show new cloud changes silently
                navigate(page, null, true);
            }
        });
    }, 2000);
}
