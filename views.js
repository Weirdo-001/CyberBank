import { fmtLocal } from './store.js';

export const secure = (text) => {
    if (text == null) return '';
    return String(text);
};

export const getLandingTemplate = () => `
<div class="landing-hero">
    <div class="hero-content">
        <h1>🏦 Citadel National Bank</h1>
        <p>Your trusted partner in secure digital banking. Experience next-generation security protocols protecting every transaction, every login, every rupee.</p>
        <div class="hero-actions">
            <a href="#" onclick="navigate('login')" class="btn btn-primary">Sign In to Your Account</a>
            <a href="#" onclick="navigate('register')" class="btn btn-outline">Open New Account</a>
        </div>
    </div>
</div>

<div class="rbi-section">
    <h2>🏛️ Regulatory Compliance & Banking Policies</h2>
    <p class="rbi-subtitle">Citadel National Bank operates under the strict supervision of the Reserve Bank of India (RBI) and adheres to all applicable banking regulations.</p>
    <div class="compliance-grid">
        <div class="compliance-card"><div class="cc-icon">🏛️</div><h3>RBI Regulated</h3><p>Licensed under the Banking Regulation Act, 1949. Governed by RBI Master Directions on Interest Rate, KYC Norms, and Cyber Security Framework.</p></div>
        <div class="compliance-card"><div class="cc-icon">🛡️</div><h3>DICGC Insurance</h3><p>All deposits insured up to ₹5,00,000 per depositor under the Deposit Insurance & Credit Guarantee Corporation (DICGC), a subsidiary of RBI.</p></div>
        <div class="compliance-card"><div class="cc-icon">📋</div><h3>KYC/AML Compliance</h3><p>Compliant with PMLA Act 2002 and RBI's Master Direction on KYC. Customer identity verification is mandatory as per regulatory requirements.</p></div>
        <div class="compliance-card"><div class="cc-icon">🔒</div><h3>IT Act 2000 & CERT-In</h3><p>Compliant with Information Technology Act, 2000 and CERT-In guidelines for incident reporting. All systems follow RBI's Cyber Security Framework.</p></div>
        <div class="compliance-card"><div class="cc-icon">📊</div><h3>DPSI Act 2023</h3><p>Adheres to the Digital Personal Data Protection Act, 2023. Customer data is processed only for lawful purposes with appropriate consent.</p></div>
        <div class="compliance-card"><div class="cc-icon">⚖️</div><h3>Banking Ombudsman</h3><p>Customers can escalate unresolved grievances to the RBI Banking Ombudsman under the Integrated Ombudsman Scheme, 2021.</p></div>
        <div class="compliance-card"><div class="cc-icon">💳</div><h3>RBI Tokenisation</h3><p>Card-on-file tokenisation as per RBI circular dated 07.09.2021. No actual card data stored — only encrypted tokens.</p></div>
        <div class="compliance-card"><div class="cc-icon">📱</div><h3>NPCI & UPI Guidelines</h3><p>Registered with National Payments Corporation of India (NPCI). All digital transactions comply with UPI & IMPS safety protocols.</p></div>
    </div>
</div>
`;

export const getLoginTemplate = () => `
<div class="auth-container">
    <div class="auth-card">
        <h2>🔒 Secure Login</h2>
        <p class="auth-subtitle">Enter your credentials to access your account</p>
        <form id="loginForm">
            <div class="form-group"><label>Username</label><input type="text" id="username" class="form-control" placeholder="Enter your username" required autocomplete="username"></div>
            <div class="form-group"><label>Password</label><input type="password" id="password" class="form-control" placeholder="Enter your password" required autocomplete="current-password"></div>
            <button type="submit" class="btn btn-primary btn-block">Sign In</button>
        </form>
        <div class="auth-footer">Don't have an account? <a href="#" onclick="navigate('register')">Open a new account</a></div>
        <div class="security-tips">
            <h4>🛡️ Security Tips (As per RBI Guidelines)</h4>
            <ul>
                <li>Never share your password, OTP, or PIN with anyone</li>
                <li>Citadel Bank will never ask for your credentials via phone or email</li>
                <li>Always check for 🔒 in the address bar before entering credentials</li>
                <li>Report unauthorized transactions within 3 working days to limit your liability (RBI Circular, 2017)</li>
                <li>Use strong passwords with uppercase, lowercase, numbers & special characters</li>
                <li>Your account will be locked for 24 hours after 3 failed login attempts</li>
            </ul>
        </div>
    </div>
</div>
`;

export const getRegisterTemplate = () => `
<div class="auth-container">
    <div class="auth-card">
        <h2>📋 Open New Account</h2>
        <p class="auth-subtitle">Join Citadel National Bank today</p>
        <form id="registerForm">
            <div class="form-group"><label>Full Name</label><input type="text" id="reg_name" class="form-control" placeholder="As per official records" required></div>
            <div class="form-group"><label>Choose Username</label><input type="text" id="reg_username" class="form-control" placeholder="Minimum 3 characters" required></div>
            <div class="form-group"><label>Email Address</label><input type="email" id="reg_email" class="form-control" placeholder="your.email@example.com" required></div>
            <div class="form-group"><label>Password</label><input type="password" id="reg_pwd" class="form-control" placeholder="Min 8 chars, uppercase, lowercase, digit, special" required></div>
            <div class="form-group"><label>Confirm Password</label><input type="password" id="reg_pwd2" class="form-control" placeholder="Re-enter your password" required></div>
            <button type="submit" class="btn btn-primary btn-block">Create Account</button>
        </form>
        <div class="auth-footer">Already have an account? <a href="#" onclick="navigate('login')">Sign in here</a></div>
    </div>
</div>
`;

export const getVerifyOtpTemplate = (purpose = 'login') => `
<div class="auth-container">
    <div class="auth-card">
        <h2>🔑 OTP Verification</h2>
        <p class="auth-subtitle">${purpose === 'login' ? 'A one-time password has been generated for your login.' : 'A one-time password has been generated to authorize this transaction.'}</p>
        <div style="background: var(--info-light); padding: 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 0.85rem; color: var(--info);">
            📱 <strong>Demo Mode:</strong> In a real banking app, the OTP would be sent to your registered mobile/email.
            <br>For this demo, <a href="?page=show_otp" target="_blank" style="font-weight:700;">click here to view your OTP</a> (opens in new tab).
        </div>
        <form id="verifyOtpForm">
            <div class="form-group">
                <label>Enter 6-Digit OTP</label>
                <input type="text" id="otp_code" class="form-control" required maxlength="6" autocomplete="one-time-code" style="text-align:center; font-size:1.3rem; letter-spacing:8px; font-weight:bold;" placeholder="000000">
            </div>
            ${purpose === 'transfer' ? '<button type="button" id="cancelBtn" class="btn btn-outline btn-block mb-2">Cancel Transfer</button>' : ''}
            <button type="submit" class="btn btn-primary btn-block">Verify & ${purpose === 'login' ? 'Login' : 'Transfer'}</button>
        </form>
        <div class="auth-footer">
            <a href="#" onclick="navigate('login')">← Back to Login</a>
        </div>
    </div>
</div>
`;

export const getShowOtpTemplate = (otpData) => {
    // On the show_otp page, display OTP as plain text.
    // This page opens in a dedicated tab specifically for viewing the OTP,
    // so hiding it from inspect is unnecessary — and using secure() here
    // caused silent decode failures that showed *** instead of the real OTP.
    const plainCode = otpData ? String(otpData.code) : null;
    return `
<div class="page-container" style="display:flex; justify-content:center; align-items:center; min-height:60vh;">
    <div class="otp-display-card" style="background:white; padding:40px; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.1); text-align:center; max-width:400px; width:100%;">
        ${plainCode ? `
        <div style="font-size:3rem; margin-bottom:12px;">📱</div>
        <h2 style="color: var(--primary); margin-bottom:6px;">OTP Delivery</h2>
        <p style="color: var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">
            Simulated ${otpData.purpose || 'login'} OTP for <strong>${otpData.username || otpData.user_id}</strong>
        </p>
        <div class="otp-code" id="otpCodeDisplay" style="font-size:3rem; letter-spacing:8px; font-weight:800; background:var(--bg); padding:20px; border-radius:8px; margin-bottom:12px; color:var(--text); cursor:pointer; user-select:all;" title="Click to select" onclick="this.focus(); document.execCommand('selectAll', false, null);">${plainCode}</div>
        <button onclick="navigator.clipboard.writeText('${plainCode}').then(()=>{this.textContent='✅ Copied!'; setTimeout(()=>this.textContent='📋 Copy OTP',2000)}).catch(()=>{})" style="margin-bottom:16px; padding:8px 20px; border:1px solid var(--primary); background:transparent; color:var(--primary); border-radius:6px; cursor:pointer; font-size:0.9rem;">📋 Copy OTP</button>
        <p style="color: var(--text-secondary); font-size:0.8rem;">
            This OTP expires in <strong>5 minutes</strong>.<br>
            Do not share this code with anyone.
        </p>
        <div style="background: var(--warning-light); padding:12px; border-radius: var(--radius-sm); margin-top:16px; font-size:0.8rem; color: var(--warning);">
            ⚠️ In a real banking application, this OTP would be delivered via SMS or email — never displayed on-screen.
        </div>
        ` : `
        <div style="font-size:3rem; margin-bottom:12px;">❌</div>
        <h2 style="color: var(--danger);">OTP Unavailable</h2>
        <p style="color: var(--text-secondary); margin-top:12px;">No active OTP found. Please request a new one.</p>
        `}
    </div>
</div>
`;};

export const getConfirmTransferTemplate = (pending, otpData) => `
<div class="page-container">
    <h1 class="page-title">🔒 Confirm Transaction</h1>
    <div class="card" style="max-width: 520px;">
        <div class="card-header">Transaction Summary</div>
        
        <div class="transfer-summary">
            <div class="summary-row">
                <span class="label">To Account</span>
                <span class="value" style="font-family:monospace;">${secure(pending.to_account)}</span>
            </div>
            <div class="summary-row">
                <span class="label">Recipient</span>
                <span class="value">${secure(pending.to_name)}</span>
            </div>
            <div class="summary-row">
                <span class="label">Description</span>
                <span class="value">${secure(pending.description || '—')}</span>
            </div>
            <div class="summary-row summary-total" style="border-top:1px solid var(--border-light); margin-top:10px; padding-top:10px;">
                <span class="label" style="font-weight:600;">Amount</span>
                <span class="value" style="color:var(--success); font-size:1.2rem;">₹${secure(pending.amount.toFixed(2))}</span>
            </div>
        </div>

        <div style="background: var(--info-light); padding: 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 0.85rem; color: var(--info);">
            📱 <strong>Transaction OTP required.</strong>
            <a href="?page=show_otp" target="_blank" style="font-weight:700;">Click here to view your OTP</a> (opens in new tab).
        </div>

        <form id="otpForm">
            <div class="form-group">
                <label for="otp">Enter 6-Digit OTP</label>
                <input type="text" id="otp" name="otp" class="form-control" maxlength="6"
                       placeholder="000000" required autocomplete="one-time-code"
                       style="text-align:center; font-size:1.3rem; letter-spacing:8px; font-weight:700;">
            </div>

            <div class="d-flex gap-2" style="display: flex; gap: 8px;">
                <button type="submit" class="btn btn-success" style="flex:1;">✅ Confirm & Transfer</button>
                <button type="button" id="cancelBtn" class="btn btn-danger" style="flex:1;"
                        onclick="return confirm('Are you sure you want to cancel? Transaction will not be completed.');">
                    ❌ Cancel
                </button>
            </div>
        </form>
    </div>
</div>
`;

export const getProfileTemplate = (user) => `
<div class="page-container">
    <h1 class="page-title">👤 My Profile</h1>
    <div class="card" style="max-width:600px;">
        <div class="profile-header">
            <div class="profile-avatar">${user.full_name[0]}</div>
            <div class="profile-info">
                <h2>${user.full_name}</h2>
                <p>@${user.username} · <span class="badge badge-${user.role}">${user.role}</span></p>
            </div>
        </div>
        <div class="info-grid">
            <div class="info-item"><div class="info-label">Account Number</div><div class="info-value" style="font-family:monospace;">${secure(user.account_number)}</div></div>
            <div class="info-item"><div class="info-label">Available Balance</div><div class="info-value" style="color:var(--success);">₹${secure(user.balance.toFixed(2))}</div></div>
            <div class="info-item"><div class="info-label">Email</div><div class="info-value">${secure(user.email)}</div></div>
            <div class="info-item">
                <div class="info-label">Account Status</div>
                <div class="info-value">${user.locked_until ? '<span class="badge badge-locked">Locked</span>' : user.is_active ? '<span class="badge badge-active">Active</span>' : '<span class="badge badge-locked">Inactive</span>'}</div>
            </div>
            <div class="info-item"><div class="info-label">Member Since</div><div class="info-value">${fmtLocal(user.created_at)}</div></div>
            <div class="info-item"><div class="info-label">Role</div><div class="info-value" style="text-transform:capitalize;">${user.role}</div></div>
        </div>
    </div>
</div>
`;

export const getTransactionsTemplate = (user, transactions) => `
<div class="page-container">
    <h1 class="page-title">📄 Transaction History</h1>
    <div class="stats-row">
        <div class="stat-card balance"><div class="stat-value">₹${secure(user.balance.toFixed(2))}</div><div class="stat-label">Current Balance</div></div>
        <div class="stat-card accent"><div class="stat-value">${transactions.length}</div><div class="stat-label">Total Transactions</div></div>
    </div>
    <div class="card">
        <div class="card-header">📊 All Transactions</div>
        ${transactions.length > 0 ? `
        <div class="table-wrapper">
            <table>
                <thead><tr><th>ID</th><th>Date & Time</th><th>Description</th><th>From</th><th>To</th><th>Status</th><th style="text-align:right">Amount</th></tr></thead>
                <tbody>
                    ${transactions.map(txn => `
                    <tr>
                        <td>#${txn.id}</td>
                        <td>${fmtLocal(txn.created_at)}</td>
                        <td>${secure(txn.description || '—')}</td>
                        <td>${secure(txn.from_name || txn.from_account)}</td>
                        <td>${secure(txn.to_name || txn.to_account)}</td>
                        <td><span class="badge badge-active">${txn.status}</span></td>
                        <td style="text-align:right">
                            ${txn.from_user_id === user.id ? `<span class="amount-debit">- ₹${secure(txn.amount.toFixed(2))}</span>` : `<span class="amount-credit">+ ₹${secure(txn.amount.toFixed(2))}</span>`}
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>` : `<p style="color: var(--text-secondary); text-align:center; padding:40px;">No transactions found. <a href="#" onclick="navigate('transfer')">Make your first transfer →</a></p>`}
    </div>
</div>
`;

export const getTransferTemplate = (user) => `
<div class="page-container">
    <h1 class="page-title">💸 Transfer Funds</h1>
    <div class="stats-row">
        <div class="stat-card balance"><div class="stat-value">₹${secure(user.balance.toFixed(2))}</div><div class="stat-label">Available Balance</div></div>
        <div class="stat-card accent"><div class="stat-value">${secure(user.account_number)}</div><div class="stat-label">Your Account</div></div>
    </div>
    <div class="card" style="max-width: 520px;">
        <div class="card-header">Send Money</div>
        <form id="transferForm">
            <div class="form-group"><label>Recipient Account Number</label><input type="text" id="to_account" class="form-control" placeholder="e.g. CNB1234567890" required></div>
            <div class="form-group"><label>Amount (₹)</label><input type="number" id="amount" class="form-control" placeholder="0.00" min="1" step="0.01" required></div>
            <div class="form-group"><label>Description (optional)</label><input type="text" id="description" class="form-control" placeholder="e.g. Rent payment" maxlength="100"></div>
            <button type="submit" class="btn btn-success btn-block">Proceed to Verify →</button>
        </form>
    </div>
</div>
`;

export const getDashboardUserTemplate = (user, transactions) => `
<div class="page-container">
    <h1 class="page-title">👋 Welcome, ${user.full_name}</h1>
    <div class="stats-row">
        <div class="stat-card balance"><div class="stat-value">₹${secure(user.balance.toFixed(2))}</div><div class="stat-label">Available Balance</div></div>
        <div class="stat-card accent"><div class="stat-value">${secure(user.account_number)}</div><div class="stat-label">Account Number</div></div>
        <div class="stat-card"><div class="stat-value">${transactions.length}</div><div class="stat-label">Recent Transactions</div></div>
    </div>
    <div class="card">
        <div class="card-header">⚡ Quick Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="#" onclick="navigate('transfer')" class="btn btn-primary">💸 Send Money</a>
            <a href="#" onclick="navigate('transactions')" class="btn btn-outline">📄 Full Statement</a>
            <a href="#" onclick="navigate('profile')" class="btn btn-outline">👤 My Profile</a>
        </div>
    </div>
    <div class="card">
        <div class="card-header">📊 Recent Transactions</div>
        ${transactions.length > 0 ? `
        <div class="table-wrapper">
            <table>
                <thead><tr><th>Date</th><th>Description</th><th>From</th><th>To</th><th style="text-align:right">Amount</th></tr></thead>
                <tbody>
                    ${transactions.map(txn => `
                    <tr>
                        <td>${fmtLocal(txn.created_at)}</td>
                        <td>${secure(txn.description || '—')}</td>
                        <td>${secure(txn.from_name || txn.from_account)}</td>
                        <td>${secure(txn.to_name || txn.to_account)}</td>
                        <td style="text-align:right">
                            ${txn.from_user_id === user.id ? `<span class="amount-debit">- ₹${secure(txn.amount.toFixed(2))}</span>` : `<span class="amount-credit">+ ₹${secure(txn.amount.toFixed(2))}</span>`}
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>` : `<p style="color: var(--text-secondary); text-align:center; padding:20px;">No transactions yet.</p>`}
    </div>
</div>
`;

export const getDashboardBankerTemplate = (user, customers) => `
<div class="page-container">
    <h1 class="page-title">🏦 Banker Dashboard</h1>
    <div class="stats-row">
        <div class="stat-card balance"><div class="stat-value">₹${secure(user.balance.toFixed(2))}</div><div class="stat-label">Your Balance</div></div>
        <div class="stat-card accent"><div class="stat-value">${customers.length}</div><div class="stat-label">Total Customers</div></div>
        <div class="stat-card"><div class="stat-value">${secure(user.account_number)}</div><div class="stat-label">Your Account</div></div>
    </div>
    <div class="card">
        <div class="card-header">⚡ Banker Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="#" onclick="navigate('banker_customers')" class="btn btn-primary">👥 View Customers</a>
            <a href="#" onclick="navigate('transfer')" class="btn btn-outline">💸 Send Money</a>
            <a href="#" onclick="navigate('transactions')" class="btn btn-outline">📄 My Transactions</a>
        </div>
    </div>
    <div class="card">
        <div class="card-header">👥 Customer Accounts</div>
        ${customers.length > 0 ? `
        <div class="table-wrapper">
            <table>
                <thead><tr><th>Name</th><th>Account</th><th>Balance</th><th>Status</th></tr></thead>
                <tbody>
                    ${customers.map(c => `
                    <tr>
                        <td>${secure(c.full_name)}</td><td style="font-family:monospace;">${secure(c.account_number)}</td><td class="amount-credit">₹${secure(c.balance.toFixed(2))}</td>
                        <td>${c.locked_until ? '<span class="badge badge-locked">Locked</span>' : c.is_active ? '<span class="badge badge-active">Active</span>' : '<span class="badge badge-locked">Inactive</span>'}</td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>` : `<p style="color:var(--text-secondary);text-align:center;padding:20px;">No customers found.</p>`}
    </div>
</div>
`;

export const getDashboardAdminTemplate = (user, users, logs) => `
<div class="page-container">
    <h1 class="page-title">🛡️ Admin Dashboard</h1>
    <div class="stats-row">
        <div class="stat-card balance"><div class="stat-value">₹${secure(user.balance.toFixed(2))}</div><div class="stat-label">Your Balance</div></div>
        <div class="stat-card accent"><div class="stat-value">${users.length}</div><div class="stat-label">Total Users</div></div>
        <div class="stat-card"><div class="stat-value">${users.filter(u => u.locked_until).length}</div><div class="stat-label">Locked Accounts</div></div>
        <div class="stat-card danger"><div class="stat-value">${logs.length}</div><div class="stat-label">Total Log Events</div></div>
    </div>
    <div class="card">
        <div class="card-header">⚡ Admin Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="#" onclick="navigate('admin_users')" class="btn btn-primary">👥 Manage Users</a>
            <a href="#" onclick="navigate('admin_logs')" class="btn btn-secondary">📋 View Audit Logs</a>
            <a href="#" onclick="navigate('banker_customers')" class="btn btn-outline">🏦 Customer Accounts</a>
            <a href="#" onclick="navigate('transfer')" class="btn btn-outline">💸 Send Money</a>
        </div>
    </div>
    <div class="card">
        <div class="card-header">📋 Recent Audit Activity</div>
        ${logs.length > 0 ? `
        <div class="table-wrapper">
            <table>
                <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Details</th><th>Severity</th></tr></thead>
                <tbody>
                    ${logs.map(log => `
                    <tr>
                        <td>${fmtLocal(log.created_at)}</td>
                        <td>${log.username || 'System'}</td><td>${log.action}</td>
                        <td style="font-size:0.8rem;">${secure(log.details.length > 60 ? log.details.slice(0, 60) + '...' : log.details)}</td>
                        <td><span class="badge badge-${log.severity.toLowerCase()}">${log.severity}</span></td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div><div class="mt-2"><a href="#" onclick="navigate('admin_logs')" class="btn btn-sm btn-outline">View All Logs →</a></div>` : `<p style="color: var(--text-secondary); text-align:center; padding:20px;">No logs yet.</p>`}
    </div>
</div>
`;

export const getAdminUsersTemplate = (users, session) => `
<div class="page-container">
    <h1 class="page-title">👥 User Management</h1>
    <div class="card">
        <div class="card-header">All Registered Users (${users.length})</div>
        <div class="table-wrapper">
            <table>
                <thead><tr><th>ID</th><th>Name</th><th>Username</th><th>Account</th><th>Role</th><th>Balance</th><th>Status</th><th>Failed Attempts</th><th>Actions</th></tr></thead>
                <tbody>
                    ${users.map(u => `
                    <tr>
                        <td>${u.id}</td><td>${secure(u.full_name)}</td><td>@${u.username}</td><td style="font-family:monospace; font-size:0.8rem;">${secure(u.account_number)}</td>
                        <td><span class="badge badge-${u.role}">${u.role}</span></td><td class="amount-credit">₹${secure(u.balance.toFixed(2))}</td>
                        <td>${u.locked_until ? '<span class="badge badge-locked">Locked</span>' : u.is_active ? '<span class="badge badge-active">Active</span>' : '<span class="badge badge-locked">Inactive</span>'}</td>
                        <td>${u.failed_attempts || 0}</td>
                        <td>
                            <div class="d-flex gap-1 flex-wrap">
                                <button onclick="navigate('admin_edit_user', ${u.id})" class="btn btn-sm btn-outline">Edit</button>
                                ${u.locked_until ? `<button onclick="window.unlockUser(${u.id})" class="btn btn-sm btn-warning">Unlock</button>` : ''}
                                ${u.id !== session.id ? `<button onclick="window.deleteUser(${u.id})" class="btn btn-sm btn-danger">Delete</button>` : ''}
                            </div>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>
    </div>
</div>
`;

export const getAdminEditUserTemplate = (target_user) => `
<div class="page-container">
    <h1 class="page-title">✏️ Edit User — ${target_user.username}</h1>
    <div class="card" style="max-width:520px;">
        <form id="editUserForm">
            <div class="form-group"><label>Username (read-only)</label><input type="text" class="form-control" value="${target_user.username}" disabled></div>
            <div class="form-group"><label>Full Name</label><input type="text" id="e_name" class="form-control" value="${target_user.full_name}" required></div>
            <div class="form-group"><label>Email</label><input type="email" id="e_email" class="form-control" value="${target_user.email}" required></div>
            <div class="form-group"><label>Role</label><select id="e_role" class="form-control">
                <option value="user" ${target_user.role === 'user' ? 'selected' : ''}>User</option>
                <option value="banker" ${target_user.role === 'banker' ? 'selected' : ''}>Banker</option>
                <option value="admin" ${target_user.role === 'admin' ? 'selected' : ''}>Admin</option>
            </select></div>
            <div class="form-group"><label>Balance (₹)</label><input type="number" id="e_bal" class="form-control" value="${target_user.balance}" step="0.01"></div>
            <div class="form-group"><label>Account Status</label><select id="e_active" class="form-control">
                <option value="1" ${target_user.is_active ? 'selected' : ''}>Active</option>
                <option value="0" ${!target_user.is_active ? 'selected' : ''}>Inactive</option>
            </select></div>
            <div class="d-flex gap-2" style="display: flex; gap: 8px;">
                <button type="submit" class="btn btn-primary" style="flex:1;">Save Changes</button>
                <button type="button" onclick="navigate('admin_users')" class="btn btn-outline" style="flex:1;">Cancel</button>
            </div>
        </form>
    </div>
</div>
`;

export const getAdminLogsTemplate = (logs) => `
<div class="page-container">
    <h1 class="page-title">📋 Audit Logs</h1>
    <div class="card">
        <div class="card-header">Security Audit Trail (Last ${logs.length} Events)</div>
        <div id="logsTableWrapper">
            ${window._buildLogsTableHTML ? window._buildLogsTableHTML(logs) : `
            <div class="table-wrapper">
                <table>
                    <thead><tr><th>ID</th><th>Timestamp</th><th>User</th><th>Action</th><th>Details</th><th>IP Address</th><th>Severity</th></tr></thead>
                    <tbody>
                        ${logs.map(log => `
                        <tr>
                            <td>${log.id}</td><td style="white-space:nowrap;">${fmtLocal(log.created_at)}</td>
                            <td>${log.username || '—'}</td><td><strong>${log.action}</strong></td>
                            <td style="font-size:0.8rem; max-width:300px;">${secure(log.details)}</td>
                            <td style="font-family:monospace; font-size:0.8rem;">${log.ip_address || '—'}</td>
                            <td><span class="badge badge-${log.severity === 'CRITICAL' ? 'critical' : log.severity === 'WARNING' ? 'warning' : 'info'}">${log.severity}</span></td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>`}
        </div>
    </div>
</div>
`;

export const getBankerCustomersTemplate = (customers) => `
<div class="page-container">
    <h1 class="page-title">🏦 Customer Accounts</h1>
    <div class="card">
        <div class="card-header">All Customers (${customers.length})</div>
        ${customers.length > 0 ? `
        <div class="table-wrapper">
            <table>
                <thead><tr><th>ID</th><th>Full Name</th><th>Username</th><th>Account Number</th><th>Balance</th><th>Status</th><th>Joined</th></tr></thead>
                <tbody>
                    ${customers.map(c => `
                    <tr>
                        <td>${c.id}</td><td>${secure(c.full_name)}</td><td>@${c.username}</td>
                        <td style="font-family:monospace;">${secure(c.account_number)}</td><td class="amount-credit">₹${secure(c.balance.toFixed(2))}</td>
                        <td>${c.locked_until ? '<span class="badge badge-locked">Locked</span>' : c.is_active ? '<span class="badge badge-active">Active</span>' : '<span class="badge badge-locked">Inactive</span>'}</td>
                        <td>${fmtLocal(c.created_at)}</td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>` : `<p style="color:var(--text-secondary); text-align:center; padding:40px;">No customer accounts found.</p>`}
    </div>
</div>
`;
