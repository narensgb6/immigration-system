/**
 * Notification System - Frontend Logic
 * Polls the backend for new alerts and updates the bell UI.
 */

class NotificationSystem {
    constructor() {
        this.apiBase = "http://localhost:9091/api/notifications";
        this.notifications = [];
        this.init();
    }

    init() {
        this.injectToastStyles();
        this.fetchNotifications();
        // Poll for new notifications every 15 seconds
        setInterval(() => this.fetchNotifications(), 15000);
    }

    injectToastStyles() {
        const styles = `
            .elite-toast-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10005;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .elite-toast {
                background: rgba(255, 255, 255, 0.9);
                backdrop-filter: blur(10px);
                border-left: 4px solid #4f46e5;
                border-radius: 12px;
                padding: 16px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                min-width: 300px;
                animation: slideInRight 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                display: flex;
                align-items: center;
                gap: 15px;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        const sheet = document.createElement("style");
        sheet.innerText = styles;
        document.head.appendChild(sheet);

        const container = document.createElement("div");
        container.id = "eliteToastContainer";
        container.className = "elite-toast-container";
        document.body.appendChild(container);
    }

    async fetchNotifications() {
        try {
            const userJson = localStorage.getItem("loggedInUser");
            const email = userJson ? JSON.parse(userJson).email : "";
            
            const res = await fetch(`${this.apiBase}/active?email=${encodeURIComponent(email)}`);
            if (res.ok) {
                const newNotifs = await res.json();
                
                // Detect NEW notifications to show toasts
                if (this.notifications.length > 0) {
                    newNotifs.forEach(n => {
                        if (!this.notifications.some(existing => existing.id === n.id)) {
                            this.showToast(n.type || "ALERT", n.message);
                        }
                    });
                }

                this.notifications = newNotifs;
                this.updateUI();
            }
        } catch (e) {
            console.error("Failed to fetch notifications", e);
        }
    }

    showToast(title, message) {
        const container = document.getElementById("eliteToastContainer");
        const toast = document.createElement("div");
        toast.className = "elite-toast";
        toast.innerHTML = `
            <div class="bg-indigo-100 p-2 rounded-circle">
                <i class="bi bi-bell-fill text-indigo-700"></i>
            </div>
            <div class="flex-grow-1">
                <div class="fw-bold small text-uppercase">${title}</div>
                <div class="small text-muted">${message}</div>
            </div>
            <button class="btn-close small" style="font-size: 0.6rem" onclick="this.parentElement.remove()"></button>
        `;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 6000);
    }

    updateUI() {
        // ... (existing updateUI code remains same, just ensuring this.notifications is used)
        const dot = document.getElementById("notifDot");
        const count = document.getElementById("notifCount");
        const list = document.getElementById("notifList");

        if (!dot || !count || !list) return;

        if (this.notifications.length > 0) {
            dot.style.display = "block";
            count.innerText = this.notifications.length;
            count.className = "badge bg-danger rounded-pill";

            list.innerHTML = this.notifications.map(n => `
                <div class="p-3 border-bottom notif-item" style="cursor: pointer" onclick="notificationSystem.markAsRead(${n.id})">
                    <div class="d-flex justify-content-between">
                        <span class="small fw-bold text-primary">${n.type || 'SYSTEM'}</span>
                        <small class="text-muted">${this.formatTime(n.createdAt)}</small>
                    </div>
                    <div class="small mt-1 text-dark">${n.message}</div>
                </div>
            `).join("");
        } else {
            dot.style.display = "none";
            count.innerText = "0";
            count.className = "badge bg-secondary rounded-pill";
            list.innerHTML = `<div class="p-4 text-center text-muted small">No new notifications</div>`;
        }
    }

    async markAsRead(id) {
        try {
            await fetch(`${this.apiBase}/mark-read/${id}`, { method: 'POST' });
            this.fetchNotifications();
        } catch (e) {
            console.error("Failed to mark notification as read", e);
        }
    }

    async clearAll() {
        try {
            await fetch(`${this.apiBase}/clear-all`, { method: 'POST' });
            this.fetchNotifications();
        } catch (e) {
            console.error("Failed to clear notifications", e);
        }
    }

    formatTime(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
}

const notificationSystem = new NotificationSystem();
window.notificationSystem = notificationSystem;

function clearNotifications() {
    if (window.notificationSystem) {
        window.notificationSystem.clearAll();
    }
}
