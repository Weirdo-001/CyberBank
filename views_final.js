// views.js - Automatically generated from CyberBank templates

export const getAdminEditUserTemplate = () => `
<div class="page-container">
    <h1 class="page-title">✏️ Edit User — ${target_user.username}</h1>

    <div class="card" style="max-width:520px;">
        <form method="POST" action="{{ url_for('admin_edit_user', uid=target_user.id) }}">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label>Username (read-only)</label>
                <input type="text" class="form-control" value="${target_user.username}" disabled>
            </div>

            <div class="form-group">
                <label for="full_name">Full Name</label>
                <input type="text" id="full_name" name="full_name" class="form-control"
                       value="${target_user.full_name}" required>
            </div>

            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" class="form-control"
                       value="${target_user.email}" required>
            </div>

            <div class="form-group">
                <label for="role">Role</label>
                <select id="role" name="role" class="form-control">
                    <option value="user" {{ 'selected' if target_user.role == 'user' }}>User</option>
                    <option value="banker" {{ 'selected' if target_user.role == 'banker' }}>Banker</option>
                    <option value="admin" {{ 'selected' if target_user.role == 'admin' }}>Admin</option>
                </select>
            </div>

            <div class="form-group">
                <label for="balance">Balance (₹)</label>
                <input type="number" id="balance" name="balance" class="form-control"
                       value="${target_user.balance}" step="0.01">
            </div>

            <div class="form-group">
                <label for="is_active">Account Status</label>
                <select id="is_active" name="is_active" class="form-control">
                    <option value="1" {{ 'selected' if target_user.is_active }}>Active</option>
                    <option value="0" {{ 'selected' if not target_user.is_active }}>Inactive</option>
                </select>
            </div>

            <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary" style="flex:1;">Save Changes</button>
                <a href="'#'" class="btn btn-outline" style="flex:1;">Cancel</a>
            </div>
        </form>
    </div>
</div>
`;

export const getAdminLogsTemplate = () => `
<div class="page-container">
    <h1 class="page-title">📋 Audit Logs</h1>

    <div class="card">
        <div class="card-header">Security Audit Trail (Last ${logs.length} Events)</div>
        {% if logs %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Timestamp</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Details</th>
                        <th>IP Address</th>
                        <th>Severity</th>
                    </tr>
                </thead>
                <tbody>
                    {% for log in logs %}
                    <tr>
                        <td>${log.id}</td>
                        <td style="white-space:nowrap;">{{ log.created_at[:19] }}</td>
                        <td>{{ log.username or '—' }}</td>
                        <td><strong>${log.action}</strong></td>
                        <td style="font-size:0.8rem; max-width:300px;">${log.details}</td>
                        <td style="font-family:monospace; font-size:0.8rem;">{{ log.ip_address or '—' }}</td>
                        <td>
                            <span class="badge badge-{% if log.severity == 'CRITICAL' %}critical{% elif log.severity == 'WARNING' %}warning{% else %}info{% endif %}">
                                ${log.severity}
                            </span>
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        {% else %}
        <p style="color:var(--text-secondary); text-align:center; padding:40px;">No audit logs recorded yet.</p>
        {% endif %}
    </div>
</div>
<script>
    // Auto-refresh the page every 5 seconds to keep the logs updated
    setTimeout(function() {
        window.location.reload();
    }, 5000);
</script>
`;

export const getAdminUsersTemplate = () => `
<div class="page-container">
    <h1 class="page-title">👥 User Management</h1>

    <div class="card">
        <div class="card-header">All Registered Users (${users.length})</div>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Username</th>
                        <th>Account</th>
                        <th>Role</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th>Failed Attempts</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {% for u in users %}
                    <tr>
                        <td>${u.id}</td>
                        <td>${u.full_name}</td>
                        <td>@${u.username}</td>
                        <td style="font-family:monospace; font-size:0.8rem;">${u.account_number}</td>
                        <td><span class="badge badge-${u.role}">${u.role}</span></td>
                        <td class="amount-credit">₹{{ "{:,.2f}".format(u.balance) }}</td>
                        <td>
                            {% if u.locked_until %}<span class="badge badge-locked">Locked</span>
                            {% elif u.is_active %}<span class="badge badge-active">Active</span>
                            {% else %}<span class="badge badge-locked">Inactive</span>{% endif %}
                        </td>
                        <td>${u.failed_attempts}</td>
                        <td>
                            <div class="d-flex gap-1 flex-wrap">
                                <a href="{{ url_for('admin_edit_user', uid=u.id) }}" class="btn btn-sm btn-outline">Edit</a>
                                {% if u.locked_until %}
                                <form method="POST" action="{{ url_for('admin_unlock_user', uid=u.id) }}" style="display:inline;">
                                    <input type="hidden" name="csrf_token" value="""">
                                    <button type="submit" class="btn btn-sm btn-warning">Unlock</button>
                                </form>
                                {% endif %}
                                {% if u.id != session.get('user_id') %}
                                <form method="POST" action="{{ url_for('admin_delete_user', uid=u.id) }}" style="display:inline;"
                                      onsubmit="return confirm('Are you sure you want to permanently delete ${u.username}? This cannot be undone.');">
                                    <input type="hidden" name="csrf_token" value="""">
                                    <button type="submit" class="btn btn-sm btn-danger">Delete</button>
                                </form>
                                {% endif %}
                            </div>
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
    </div>
</div>
`;

export const getBankerCustomersTemplate = () => `
<div class="page-container">
    <h1 class="page-title">🏦 Customer Accounts</h1>

    <div class="card">
        <div class="card-header">All Customers (${customers.length})</div>
        {% if customers %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Full Name</th>
                        <th>Username</th>
                        <th>Account Number</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th>Joined</th>
                    </tr>
                </thead>
                <tbody>
                    {% for c in customers %}
                    <tr>
                        <td>${c.id}</td>
                        <td>${c.full_name}</td>
                        <td>@${c.username}</td>
                        <td style="font-family:monospace;">${c.account_number}</td>
                        <td class="amount-credit">₹{{ "{:,.2f}".format(c.balance) }}</td>
                        <td>
                            {% if c.locked_until %}<span class="badge badge-locked">Locked</span>
                            {% elif c.is_active %}<span class="badge badge-active">Active</span>
                            {% else %}<span class="badge badge-locked">Inactive</span>{% endif %}
                        </td>
                        <td>{{ c.created_at[:10] }}</td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        {% else %}
        <p style="color:var(--text-secondary); text-align:center; padding:40px;">No customer accounts found.</p>
        {% endif %}
    </div>
</div>
`;

export const getBaseTemplate = () => `

`;

export const getDashboardAdminTemplate = () => `
<div class="page-container">
    <h1 class="page-title">🛡️ Admin Dashboard</h1>

    <!-- Stats -->
    <div class="stats-row">
        <div class="stat-card balance">
            <div class="stat-value">₹{{ "{:,.2f}".format(user.balance) }}</div>
            <div class="stat-label">Your Balance</div>
        </div>
        <div class="stat-card accent">
            <div class="stat-value">${users.length}</div>
            <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">{{ users|selectattr('locked_until')|list|length }}</div>
            <div class="stat-label">Locked Accounts</div>
        </div>
        <div class="stat-card danger">
            <div class="stat-value">${logs.length}</div>
            <div class="stat-label">Recent Log Events</div>
        </div>
    </div>

    <!-- Quick Actions -->
    <div class="card">
        <div class="card-header">⚡ Admin Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="'#'" class="btn btn-primary">👥 Manage Users</a>
            <a href="'#'" class="btn btn-secondary">📋 View Audit Logs</a>
            <a href="'#'" class="btn btn-outline">🏦 Customer Accounts</a>
            <a href="'#'" class="btn btn-outline">💸 Send Money</a>
        </div>
    </div>

    <!-- Recent Audit Logs -->
    <div class="card">
        <div class="card-header">📋 Recent Audit Activity</div>
        {% if logs %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr><th>Time</th><th>User</th><th>Action</th><th>Details</th><th>Severity</th></tr>
                </thead>
                <tbody>
                    {% for log in logs %}
                    <tr>
                        <td>{{ log.created_at[:16] }}</td>
                        <td>{{ log.username or 'System' }}</td>
                        <td>${log.action}</td>
                        <td style="font-size:0.8rem;">{{ log.details[:60] }}{% if log.details|length > 60 %}...{% endif %}</td>
                        <td><span class="badge badge-{{ log.severity|lower }}">${log.severity}</span></td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        <div class="mt-2"><a href="'#'" class="btn btn-sm btn-outline">View All Logs →</a></div>
        {% else %}
        <p style="color: var(--text-secondary); text-align:center; padding:20px;">No logs yet.</p>
        {% endif %}
    </div>
</div>
`;

export const getDashboardBankerTemplate = () => `
<div class="page-container">
    <h1 class="page-title">🏦 Banker Dashboard</h1>

    <div class="stats-row">
        <div class="stat-card balance">
            <div class="stat-value">₹{{ "{:,.2f}".format(user.balance) }}</div>
            <div class="stat-label">Your Balance</div>
        </div>
        <div class="stat-card accent">
            <div class="stat-value">${customers.length}</div>
            <div class="stat-label">Total Customers</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${user.account_number}</div>
            <div class="stat-label">Your Account</div>
        </div>
    </div>

    <div class="card">
        <div class="card-header">⚡ Banker Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="'#'" class="btn btn-primary">👥 View Customers</a>
            <a href="'#'" class="btn btn-outline">💸 Send Money</a>
            <a href="'#'" class="btn btn-outline">📄 My Transactions</a>
        </div>
    </div>

    <!-- Recent customer list -->
    <div class="card">
        <div class="card-header">👥 Customer Accounts</div>
        {% if customers %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr><th>Name</th><th>Account</th><th>Balance</th><th>Status</th></tr>
                </thead>
                <tbody>
                    {% for c in customers[:10] %}
                    <tr>
                        <td>${c.full_name}</td>
                        <td style="font-family:monospace;">${c.account_number}</td>
                        <td class="amount-credit">₹{{ "{:,.2f}".format(c.balance) }}</td>
                        <td>
                            {% if c.locked_until %}<span class="badge badge-locked">Locked</span>
                            {% elif c.is_active %}<span class="badge badge-active">Active</span>
                            {% else %}<span class="badge badge-locked">Inactive</span>{% endif %}
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        {% else %}
        <p style="color:var(--text-secondary);text-align:center;padding:20px;">No customers found.</p>
        {% endif %}
    </div>
</div>
`;

export const getDashboardUserTemplate = () => `
<div class="page-container">
    <h1 class="page-title">👋 Welcome, ${user.full_name}</h1>

    <!-- Balance & Stats -->
    <div class="stats-row">
        <div class="stat-card balance">
            <div class="stat-value">₹{{ "{:,.2f}".format(user.balance) }}</div>
            <div class="stat-label">Available Balance</div>
        </div>
        <div class="stat-card accent">
            <div class="stat-value">${user.account_number}</div>
            <div class="stat-label">Account Number</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${transactions.length}</div>
            <div class="stat-label">Recent Transactions</div>
        </div>
    </div>

    <!-- Quick Actions -->
    <div class="card">
        <div class="card-header">⚡ Quick Actions</div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="'#'" class="btn btn-primary">💸 Send Money</a>
            <a href="'#'" class="btn btn-outline">📄 Full Statement</a>
            <a href="'#'" class="btn btn-outline">👤 My Profile</a>
        </div>
    </div>

    <!-- Recent Transactions -->
    <div class="card">
        <div class="card-header">📊 Recent Transactions</div>
        {% if transactions %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>From</th>
                        <th>To</th>
                        <th style="text-align:right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {% for txn in transactions %}
                    <tr>
                        <td>{{ txn.created_at[:16] }}</td>
                        <td>${txn.description}</td>
                        <td>{{ txn.from_name or txn.from_account }}</td>
                        <td>{{ txn.to_name or txn.to_account }}</td>
                        <td style="text-align:right">
                            {% if txn.from_user_id == user.id %}
                            <span class="amount-debit">- ₹{{ "{:,.2f}".format(txn.amount) }}</span>
                            {% else %}
                            <span class="amount-credit">+ ₹{{ "{:,.2f}".format(txn.amount) }}</span>
                            {% endif %}
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        {% else %}
        <p style="color: var(--text-secondary); text-align:center; padding:20px;">No transactions yet.</p>
        {% endif %}
    </div>
</div>
`;

export const getErrorTemplate = () => `
<div class="error-container">
    <div>
        <h1>${code}</h1>
        <p style="font-size:1.1rem;">${message}</p>
        <a href="{{ url_for('dashboard') if session.get('user_id') else url_for('landing') }}"
           class="btn btn-primary mt-3">← Go Back Home</a>
    </div>
</div>
`;

export const getLandingTemplate = () => `
<div class="landing-hero">
    <div class="hero-content">
        <h1>🏦 Citadel National Bank</h1>
        <p>Your trusted partner in secure digital banking. Experience next-generation security protocols protecting every transaction, every login, every rupee.</p>
        <div class="hero-actions">
            <a href="'#'" class="btn btn-primary">Sign In to Your Account</a>
            <a href="'#'" class="btn btn-outline">Open New Account</a>
        </div>

    </div>
</div>z

<!-- RBI Compliance & Regulatory Section -->
<div class="rbi-section">
    <h2>🏛️ Regulatory Compliance & Banking Policies</h2>
    <p class="rbi-subtitle">Citadel National Bank operates under the strict supervision of the Reserve Bank of India (RBI) and adheres to all applicable banking regulations.</p>

    <div class="compliance-grid">
        <div class="compliance-card">
            <div class="cc-icon">🏛️</div>
            <h3>RBI Regulated</h3>
            <p>Licensed under the Banking Regulation Act, 1949. Governed by RBI Master Directions on Interest Rate, KYC Norms, and Cyber Security Framework.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">🛡️</div>
            <h3>DICGC Insurance</h3>
            <p>All deposits insured up to ₹5,00,000 per depositor under the Deposit Insurance & Credit Guarantee Corporation (DICGC), a subsidiary of RBI.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">📋</div>
            <h3>KYC/AML Compliance</h3>
            <p>Compliant with PMLA Act 2002 and RBI's Master Direction on KYC. Customer identity verification is mandatory as per regulatory requirements.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">🔒</div>
            <h3>IT Act 2000 & CERT-In</h3>
            <p>Compliant with Information Technology Act, 2000 and CERT-In guidelines for incident reporting. All systems follow RBI's Cyber Security Framework.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">📊</div>
            <h3>DPSI Act 2023</h3>
            <p>Adheres to the Digital Personal Data Protection Act, 2023. Customer data is processed only for lawful purposes with appropriate consent.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">⚖️</div>
            <h3>Banking Ombudsman</h3>
            <p>Customers can escalate unresolved grievances to the RBI Banking Ombudsman under the Integrated Ombudsman Scheme, 2021.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">💳</div>
            <h3>RBI Tokenisation</h3>
            <p>Card-on-file tokenisation as per RBI circular dated 07.09.2021. No actual card data stored — only encrypted tokens.</p>
        </div>
        <div class="compliance-card">
            <div class="cc-icon">📱</div>
            <h3>NPCI & UPI Guidelines</h3>
            <p>Registered with National Payments Corporation of India (NPCI). All digital transactions comply with UPI & IMPS safety protocols.</p>
        </div>
    </div>
</div>
`;

export const getLoginTemplate = () => `
<div class="auth-container">
    <div class="auth-card">
        <h2>🔒 Secure Login</h2>
        <p class="auth-subtitle">Enter your credentials to access your account</p>

        <form method="POST" action="'#'">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label for="username">Username</label>
                <input type="text" id="username" name="username" class="form-control"
                       placeholder="Enter your username" required autocomplete="username">
            </div>

            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" class="form-control"
                       placeholder="Enter your password" required autocomplete="current-password">
            </div>

            <button type="submit" class="btn btn-primary btn-block">Sign In</button>
        </form>

        <div class="auth-footer">
            Don't have an account? <a href="'#'">Open a new account</a>
        </div>

        <!-- RBI Security Tips -->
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

export const getProfileTemplate = () => `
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
            <div class="info-item">
                <div class="info-label">Account Number</div>
                <div class="info-value" style="font-family:monospace;">${user.account_number}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Available Balance</div>
                <div class="info-value" style="color:var(--success);">₹{{ "{:,.2f}".format(user.balance) }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">${user.email}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Account Status</div>
                <div class="info-value">
                    {% if user.locked_until %}
                    <span class="badge badge-locked">Locked</span>
                    {% elif user.is_active %}
                    <span class="badge badge-active">Active</span>
                    {% else %}
                    <span class="badge badge-locked">Inactive</span>
                    {% endif %}
                </div>
            </div>
            <div class="info-item">
                <div class="info-label">Member Since</div>
                <div class="info-value">{{ user.created_at[:10] }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Role</div>
                <div class="info-value" style="text-transform:capitalize;">${user.role}</div>
            </div>
        </div>
    </div>
</div>
`;

export const getRegisterTemplate = () => `
<div class="auth-container">
    <div class="auth-card">
        <h2>📋 Open New Account</h2>
        <p class="auth-subtitle">Join Citadel National Bank today</p>

        <form method="POST" action="'#'">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label for="full_name">Full Name</label>
                <input type="text" id="full_name" name="full_name" class="form-control"
                       placeholder="As per official records" required>
            </div>

            <div class="form-group">
                <label for="username">Choose Username</label>
                <input type="text" id="username" name="username" class="form-control"
                       placeholder="Minimum 3 characters" required>
            </div>

            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" name="email" class="form-control"
                       placeholder="your.email@example.com" required>
            </div>

            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" class="form-control"
                       placeholder="Min 8 chars, uppercase, lowercase, digit, special" required>
            </div>

            <div class="form-group">
                <label for="confirm_password">Confirm Password</label>
                <input type="password" id="confirm_password" name="confirm_password" class="form-control"
                       placeholder="Re-enter your password" required>
            </div>

            <button type="submit" class="btn btn-primary btn-block">Create Account</button>
        </form>

        <div class="auth-footer">
            Already have an account? <a href="'#'">Sign in here</a>
        </div>
    </div>
</div>
`;

export const getShowOtpTemplate = () => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Delivery — Citadel National Bank</title>
    <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body style="background: var(--bg);">
    <div class="otp-display-card">
        {% if otp %}
        <div style="font-size:2rem; margin-bottom:12px;">📱</div>
        <h2 style="color: var(--primary); margin-bottom:6px;">OTP Delivery</h2>
        <p style="color: var(--text-secondary); font-size:0.85rem; margin-bottom:6px;">
            Simulated {{ 'login' if purpose == 'login' else 'transaction' }} OTP for <strong>${username}</strong>
        </p>

        <div class="otp-code">${otp}</div>

        <p style="color: var(--text-secondary); font-size:0.8rem;">
            This OTP expires in <strong>5 minutes</strong>.<br>
            Do not share this code with anyone.
        </p>

        <div style="background: var(--warning-light); padding:12px; border-radius: var(--radius-sm); margin-top:16px; font-size:0.8rem; color: var(--warning);">
            ⚠️ In a real banking application, this OTP would be delivered via SMS or email — never displayed on-screen.
        </div>
        {% else %}
        <div style="font-size:2rem; margin-bottom:12px;">❌</div>
        <h2 style="color: var(--danger);">OTP Unavailable</h2>
        <p style="color: var(--text-secondary); margin-top:12px;">${error}</p>
        {% endif %}
    </div>
</body>
</html>

`;

export const getTransactionsTemplate = () => `
<div class="page-container">
    <h1 class="page-title">📄 Transaction History</h1>

    <div class="stats-row">
        <div class="stat-card balance">
            <div class="stat-value">₹{{ "{:,.2f}".format(user.balance) }}</div>
            <div class="stat-label">Current Balance</div>
        </div>
        <div class="stat-card accent">
            <div class="stat-value">${transactions.length}</div>
            <div class="stat-label">Total Transactions</div>
        </div>
    </div>

    <div class="card">
        <div class="card-header">📊 All Transactions</div>
        {% if transactions %}
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Date & Time</th>
                        <th>Description</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Status</th>
                        <th style="text-align:right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {% for txn in transactions %}
                    <tr>
                        <td>#${txn.id}</td>
                        <td>{{ txn.created_at[:19] }}</td>
                        <td>${txn.description}</td>
                        <td>{{ txn.from_name or txn.from_account }}</td>
                        <td>{{ txn.to_name or txn.to_account }}</td>
                        <td><span class="badge badge-active">${txn.status}</span></td>
                        <td style="text-align:right">
                            {% if txn.from_user_id == user.id %}
                            <span class="amount-debit">- ₹{{ "{:,.2f}".format(txn.amount) }}</span>
                            {% else %}
                            <span class="amount-credit">+ ₹{{ "{:,.2f}".format(txn.amount) }}</span>
                            {% endif %}
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
        {% else %}
        <p style="color: var(--text-secondary); text-align:center; padding:40px;">
            No transactions found. <a href="'#'">Make your first transfer →</a>
        </p>
        {% endif %}
    </div>
</div>
`;

export const getTransferTemplate = () => `
<div class="page-container">
    <h1 class="page-title">💸 Transfer Funds</h1>

    <div class="stats-row">
        <div class="stat-card balance">
            <div class="stat-value">₹{{ "{:,.2f}".format(user.balance) }}</div>
            <div class="stat-label">Available Balance</div>
        </div>
        <div class="stat-card accent">
            <div class="stat-value">${user.account_number}</div>
            <div class="stat-label">Your Account</div>
        </div>
    </div>

    <div class="card" style="max-width: 520px;">
        <div class="card-header">Send Money</div>

        <form method="POST" action="'#'" id="transferForm">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label for="to_account">Recipient Account Number</label>
                <input type="text" id="to_account" name="to_account" class="form-control"
                       placeholder="e.g. CNB1234567890" required>
            </div>

            <div class="form-group">
                <label for="amount">Amount (₹)</label>
                <input type="number" id="amount" name="amount" class="form-control"
                       placeholder="0.00" min="1" step="0.01" required>
            </div>

            <div class="form-group">
                <label for="description">Description (optional)</label>
                <input type="text" id="description" name="description" class="form-control"
                       placeholder="e.g. Rent payment" maxlength="100">
            </div>

            <button type="submit" class="btn btn-success btn-block">Proceed to Verify →</button>
        </form>
    </div>
</div>
`;

export const getVerifyOtpTemplate = () => `
<div class="auth-container">
    <div class="auth-card">
        <h2>🔑 OTP Verification</h2>
        <p class="auth-subtitle">
            {% if purpose == 'login' %}
            A one-time password has been generated for your login.
            {% else %}
            A one-time password has been generated to authorize this transaction.
            {% endif %}
        </p>

        <div style="background: var(--info-light); padding: 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 0.85rem; color: var(--info);">
            📱 <strong>Demo Mode:</strong> In a real banking app, the OTP would be sent to your registered mobile/email.
            <br>For this demo, <a href="{{ url_for('show_otp', token=token) }}" target="_blank" style="font-weight:700;">click here to view your OTP</a> (opens in new tab).
        </div>

        <form method="POST" action="'#'">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label for="otp">Enter 6-Digit OTP</label>
                <input type="text" id="otp" name="otp" class="form-control" maxlength="6"
                       placeholder="000000" required autocomplete="one-time-code"
                       style="text-align:center; font-size:1.3rem; letter-spacing:8px; font-weight:700;">
            </div>

            <button type="submit" class="btn btn-primary btn-block">Verify & Login</button>
        </form>

        <div class="auth-footer">
            <a href="'#'">← Back to Login</a>
        </div>
    </div>
</div>
`;

export const getVerifyTransferTemplate = () => `
<div class="page-container">
    <h1 class="page-title">🔐 Confirm Transaction</h1>

    <div class="card" style="max-width: 520px;">
        <div class="card-header">Transaction Summary</div>

        <div class="transfer-summary">
            <div class="summary-row">
                <span class="label">To Account</span>
                <span class="value" style="font-family:monospace;">${transfer.to_account}</span>
            </div>
            <div class="summary-row">
                <span class="label">Recipient</span>
                <span class="value">${transfer.to_name}</span>
            </div>
            <div class="summary-row">
                <span class="label">Description</span>
                <span class="value">${transfer.description}</span>
            </div>
            <div class="summary-row summary-total">
                <span class="label" style="font-weight:600;">Amount</span>
                <span class="value" style="color:var(--success); font-size:1.2rem;">₹{{ "{:,.2f}".format(transfer.amount) }}</span>
            </div>
        </div>

        <div style="background: var(--info-light); padding: 14px; border-radius: var(--radius-sm); margin-bottom: 20px; font-size: 0.85rem; color: var(--info);">
            📱 <strong>Transaction OTP required.</strong>
            <a href="{{ url_for('show_otp', token=token) }}" target="_blank" style="font-weight:700;">Click here to view your OTP</a> (opens in new tab).
        </div>

        <form method="POST" action="'#'" id="otpForm">
            <input type="hidden" name="csrf_token" value="""">

            <div class="form-group">
                <label for="otp">Enter 6-Digit OTP</label>
                <input type="text" id="otp" name="otp" class="form-control" maxlength="6"
                       placeholder="000000" required autocomplete="one-time-code"
                       style="text-align:center; font-size:1.3rem; letter-spacing:8px; font-weight:700;">
            </div>

            <div class="d-flex gap-2">
                <button type="submit" name="action" value="verify" class="btn btn-success" style="flex:1;">✅ Confirm & Transfer</button>
                <button type="submit" name="action" value="cancel" class="btn btn-danger" style="flex:1;"
                        onclick="return confirm('Are you sure you want to cancel? Transaction will not be completed.');">
                    ❌ Cancel
                </button>
            </div>
        </form>
    </div>
</div>
`;

