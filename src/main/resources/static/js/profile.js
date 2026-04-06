const API = 'http://localhost:9091/api';

function getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

function getLoggedInUser() {
    try {
        return JSON.parse(localStorage.getItem('loggedInUser'));
    } catch (e) {
        return null;
    }
}

async function loadProfile() {
    const loggedInUser = getLoggedInUser();
    const targetEmail = getQueryParam('email') || (loggedInUser ? loggedInUser.email : null);

    if (!targetEmail) {
        window.location.href = 'login.html';
        return;
    }

    const isAdminViewingOthers = loggedInUser && loggedInUser.role === 'ADMIN' && targetEmail !== loggedInUser.email;

    try {
        // 1. Fetch Basic Profile
        const res = await fetch(`${API}/users/profile?email=${encodeURIComponent(targetEmail)}`);
        if (!res.ok) throw new Error('Profile not found');
        const data = await res.json();

        renderHero(data);
        renderBasicInfo(data);

        // Hide edit/password sections if Admin is viewing others
        if (isAdminViewingOthers) {
            if (document.getElementById('editProfileSection')) document.getElementById('editProfileSection').style.display = 'none';
            if (document.getElementById('passwordForm')) document.getElementById('passwordForm').closest('.settings-card').parentElement.style.display = 'none';
            // Change title
            document.querySelector('.profile-hero h2').innerHTML = `<i class="bi bi-shield-lock me-2"></i>Admin View: ${data.name}`;
        } else {
            // Pre-fill edit form
            if (document.getElementById('editName')) document.getElementById('editName').value = data.name;
            if (document.getElementById('editEmail')) document.getElementById('editEmail').value = data.email;
        }

        // 2. Fetch Eligibility Result
        fetchEligibility(targetEmail);

        // 3. Fetch Visa Case & Timeline
        fetchVisaCase(targetEmail);

        // 4. Fetch Documents
        fetchDocuments(targetEmail);

    } catch (e) {
        console.error('Profile load error:', e);
        document.getElementById('profileName').textContent = "Error Loading Profile";
    }
}

function renderHero(data) {
    const initials = (data.name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const initialsEl = document.getElementById('avatarInitials');
    if (initialsEl) initialsEl.textContent = initials;
    
    const nameEl = document.getElementById('profileName');
    if (nameEl) nameEl.textContent = data.name || 'Unknown User';
    
    const emailEl = document.getElementById('profileEmail');
    if (emailEl) emailEl.textContent = data.email;
    
    const roleEl = document.getElementById('profileRole');
    if (roleEl) {
        roleEl.textContent = data.role === 'ADMIN' ? '⚡ Administrator' : '👤 Client';
        roleEl.className = `badge ${data.role === 'ADMIN' ? 'bg-primary' : 'bg-success'} bg-opacity-25 text-white px-3 py-2 rounded-pill`;
    }
}

function renderBasicInfo(data) {
    const nameVal = document.getElementById('infoName');
    if (nameVal) nameVal.textContent = data.name;
    
    const emailVal = document.getElementById('infoEmail');
    if (emailVal) emailVal.textContent = data.email;
    
    const roleVal = document.getElementById('infoRole');
    if (roleVal) roleVal.textContent = data.role;
    
    const createdVal = document.getElementById('infoCreated');
    if (createdVal) {
        createdVal.textContent = data.createdAt
            ? new Date(data.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
            : 'N/A';
    }
}

async function fetchEligibility(email) {
    const content = document.getElementById('eligibilityContent');
    if (!content) return;
    try {
        const res = await fetch(`${API}/eligibility/result?email=${encodeURIComponent(email)}`);
        if (res.ok) {
            const data = await res.json();
            content.innerHTML = `
                <div class="display-4 fw-black text-success mb-0">${data.score}</div>
                <div class="text-uppercase small fw-bold tracking-wider text-muted mb-3">Total CRS Points</div>
                <div class="badge ${data.result === 'Eligible' ? 'bg-success' : 'bg-danger'} px-4 py-2 rounded-pill fs-6 mb-3">
                    ${data.result}
                </div>
                <p class="small text-muted mb-0">Target: ${data.country} (${data.visaType})</p>
            `;
        } else {
            content.innerHTML = `<div class="py-3 text-muted small"><i class="bi bi-exclamation-triangle d-block mb-2 fs-4"></i>No eligibility assessment found for this user.</div>`;
        }
    } catch (e) {
        content.innerHTML = `<div class="text-danger small">Error loading eligibility.</div>`;
    }
}

async function fetchVisaCase(email) {
    const timeline = document.getElementById('visaTimeline');
    const badge = document.getElementById('visaStatusBadge');
    if (!timeline) return;

    try {
        const res = await fetch(`${API}/visa/by-email?email=${encodeURIComponent(email)}`);
        if (res.status === 200) {
            const visa = await res.json();
            badge.innerHTML = `<span class="badge bg-primary px-3 py-2 rounded-pill">${visa.stage}</span>`;
            
            // Fetch History for Timeline
            const hRes = await fetch(`${API}/visa/${visa.id}/history`);
            const history = await hRes.json();

            timeline.innerHTML = `
                <div class="col-md-5">
                    <div class="p-3 bg-light rounded-4">
                        <div class="small text-muted mb-1 text-uppercase fw-bold">Active Application</div>
                        <h5 class="fw-black mb-1">${visa.country}</h5>
                        <div class="text-primary fw-bold mb-3">${visa.visaType}</div>
                        <div class="d-flex align-items-center gap-2 small text-muted">
                            <i class="bi bi-clock"></i> Last updated: ${new Date().toLocaleDateString()}
                        </div>
                    </div>
                </div>
                <div class="col-md-7">
                    <div class="ps-3 border-start border-2 ms-2">
                        ${history.slice(0, 5).map(h => `
                            <div class="mb-4 position-relative">
                                <div class="position-absolute bg-primary rounded-circle" style="width:12px; height:12px; left:-23px; top:6px; border:3px solid white;"></div>
                                <div class="fw-bold small">${h.stage}</div>
                                <div class="text-muted" style="font-size: 0.75rem;">${new Date(h.changedAt).toLocaleString()}</div>
                                <div class="mt-1 small py-1 px-2 bg-light rounded d-inline-block" style="font-size: 0.7rem;">Actioned by: ${h.updatedBy || 'System'}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else {
            timeline.innerHTML = `<div class="col-12 text-center py-4 text-muted">No active visa case linked to this profile.</div>`;
        }
    } catch (e) {
        timeline.innerHTML = `<div class="col-12 text-danger small">Error loading visa history.</div>`;
    }
}

async function fetchDocuments(email) {
    const body = document.getElementById('profileDocsBody');
    if (!body) return;

    try {
        const res = await fetch(`${API}/documents/my?email=${encodeURIComponent(email)}`);
        const docs = await res.json();

        if (docs.length === 0) {
            body.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">No documents uploaded.</td></tr>`;
            return;
        }

        body.innerHTML = docs.map(d => `
            <tr>
                <td>
                    <div class="fw-bold mb-0 text-truncate" style="max-width:200px;">${d.fileName}</div>
                    <small class="text-muted">${(d.fileSize / 1024).toFixed(1)} KB</small>
                </td>
                <td><span class="badge bg-secondary bg-opacity-10 text-secondary">${d.documentType}</span></td>
                <td>
                    <button class="btn btn-sm btn-light border" onclick="window.open('${API}/documents/view/${d.id}')">
                        <i class="bi bi-eye"></i>
                    </button>
                    ${getLoggedInUser()?.role === 'ADMIN' ? `
                        <button class="btn btn-sm btn-outline-success ms-1" onclick="approveDoc(${d.id})"><i class="bi bi-check"></i></button>
                        <button class="btn btn-sm btn-outline-danger ms-1" onclick="rejectDoc(${d.id})"><i class="bi bi-x"></i></button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (e) {
        body.innerHTML = `<tr><td colspan="4" class="text-danger small text-center">Error loading documents.</td></tr>`;
    }
}

// Action Handlers
async function updateProfile(e) {
    e.preventDefault();
    const btn = document.getElementById('saveProfileBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';

    try {
        const res = await fetch(`${API}/users/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: document.getElementById('editName').value,
                email: document.getElementById('editEmail').value
            })
        });

        const data = await res.json();
        if (data.success) {
            const user = getLoggedInUser();
            if (user) {
                user.name = document.getElementById('editName').value;
                localStorage.setItem('loggedInUser', JSON.stringify(user));
            }
            showToast('Profile updated successfully!');
            loadProfile();
        } else {
            alert(data.message || 'Failed to update profile');
        }
    } catch (e) {
        alert('Error: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Save Changes';
    }
}

async function changePassword(e) {
    e.preventDefault();
    const newPass = document.getElementById('newPassword').value;
    const confirmPass = document.getElementById('confirmPassword').value;

    if (newPass !== confirmPass) {
        alert('New passwords do not match.');
        return;
    }

    const btn = document.getElementById('changePassBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Updating...';

    try {
        const res = await fetch(`${API}/users/change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: getLoggedInUser().email,
                currentPassword: document.getElementById('currentPassword').value,
                newPassword: newPass
            })
        });

        const data = await res.json();
        if (data.success) {
            showToast('Password changed successfully!');
            document.getElementById('passwordForm').reset();
        } else {
            alert(data.message || 'Failed to change password');
        }
    } catch (e) {
        alert('Error: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-shield-lock me-2"></i>Update Password';
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'success-toast';
    toast.innerHTML = '<i class="bi bi-check-circle me-2"></i>' + message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function handleLogout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', loadProfile);
