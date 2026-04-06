const API_BASE = "";

async function fetchNotifications() {
    const table = document.getElementById('notificationLogs');
    const totalEl = document.getElementById('totalNotifications');
    const unreadEl = document.getElementById('unreadNotifications');

    try {
        const res = await fetch(`${API_BASE}/api/notifications/all`);
        const data = await res.json();

        totalEl.textContent = data.length;
        unreadEl.textContent = data.filter(n => !n.isRead).length;

        if (data.length === 0) {
            table.innerHTML = `<tr><td colspan="4" class="text-center py-5 text-muted">No tactical logs identified.</td></tr>`;
            return;
        }

        table.innerHTML = data.map(n => `
            <tr>
                <td class="ps-3">
                    <div class="fw-bold">${n.clientEmail || 'System Wide'}</div>
                    <div class="small text-muted">${n.type || 'Alert'}</div>
                </td>
                <td>
                    <div class="small text-wrap" style="max-width: 400px;">${n.message}</div>
                </td>
                <td>
                    <span class="badge ${n.isRead ? 'bg-success' : 'bg-warning'} bg-opacity-10 ${n.isRead ? 'text-success' : 'text-warning'} rounded-pill">
                        ${n.isRead ? 'Read' : 'Pending'}
                    </span>
                </td>
                <td>
                    <div class="small fw-bold">${new Date(n.sentAt || n.createdAt).toLocaleDateString()}</div>
                    <div class="small text-muted">${new Date(n.sentAt || n.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                </td>
            </tr>
        `).reverse().join('');

    } catch (e) {
        table.innerHTML = `<tr><td colspan="4" class="text-center text-danger">Backend Connection Error</td></tr>`;
    }
}

async function sendNotification() {
    const target = document.getElementById('notifyTarget').value;
    const channel = document.getElementById('notifyChannel').value;
    const content = document.getElementById('notifyContent').value;

    if (!target || !content) { alert("Please complete all tactical fields."); return; }

    try {
        const res = await fetch(`${API_BASE}/api/notifications/send`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                clientEmail: target === 'all@users.com' ? null : target,
                message: content,
                type: channel
            })
        });

        if (res.ok) {
            alert("Notification dispatched successfully ✅");
            bootstrap.Modal.getInstance(document.getElementById('broadcastModal')).hide();
            fetchNotifications();
            // Reset form
            document.getElementById('notifyTarget').value = '';
            document.getElementById('notifyContent').value = '';
        } else {
            alert("Dispatch failed.");
        }
    } catch (e) {
        alert("Tactical connection failure.");
    }
}

async function clearAllNotifications() {
    if (!confirm("Wipe all notification records from logs?")) return;
    try {
        await fetch(`${API_BASE}/api/notifications/clear-all`, { method: 'POST' });
        fetchNotifications();
    } catch (e) {
        alert("Operation failed.");
    }
}

document.addEventListener('DOMContentLoaded', fetchNotifications);
