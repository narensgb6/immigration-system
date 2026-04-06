const API_BASE = "";

let pieChart, barChart;
let _actionModal = null;
let _pendingAction = null;

window.onerror = function(message, source, lineno, colno, error) {
    console.error(`[JS ERROR] ${message}\nAt ${source}:${lineno}`, error);
    return false;
};

document.addEventListener("DOMContentLoaded", () => {
    loadSummaryStats();
    loadClients();
    loadDocuments();

    // Set up modal confirm button
    document.getElementById("modalConfirmBtn").addEventListener("click", () => {
        if (_pendingAction) {
            _pendingAction();
            _pendingAction = null;
        }
        _actionModal.hide();
    });
});

/* ── Show Bootstrap Modal ─────────────────────────────────────────────────── */
function showConfirmModal({ type, title, subtitle, chipText, onConfirm }) {
    const modalEl = document.getElementById("actionModal");
    if (!_actionModal) _actionModal = new bootstrap.Modal(modalEl);

    const circle  = document.getElementById("modalIconCircle");
    const icon    = document.getElementById("modalIcon");
    const titleEl = document.getElementById("modalTitle");
    const subEl   = document.getElementById("modalSubtitle");
    const chipEl  = document.getElementById("modalChipText");
    const btn     = document.getElementById("modalConfirmBtn");
    const btnIcon = document.getElementById("modalBtnIcon");
    const btnText = document.getElementById("modalBtnText");

    // Reset circle classes
    circle.className = "action-icon-circle";

    if (type === "approve") {
        circle.classList.add("approve");
        icon.className = "bi bi-check-lg";
        btn.className = "btn btn-success px-4 py-2 fw-semibold text-white";
        btnIcon.className = "bi bi-check-circle me-1";
        btnText.textContent = "Yes, Approve";
    } else if (type === "reject") {
        circle.classList.add("reject");
        icon.className = "bi bi-x-lg";
        btn.className = "btn btn-danger px-4 py-2 fw-semibold text-white";
        btnIcon.className = "bi bi-x-circle me-1";
        btnText.textContent = "Yes, Reject";
    } else {
        circle.classList.add("case");
        icon.className = "bi bi-person-check-fill";
        btn.className = "btn btn-primary px-4 py-2 fw-semibold text-white";
        btnIcon.className = "bi bi-check2-circle me-1";
        btnText.textContent = "Approve Case";
    }

    titleEl.textContent = title;
    subEl.textContent   = subtitle;
    chipEl.textContent  = chipText;

    _pendingAction = onConfirm;
    _actionModal.show();
}

/* ── Summary stats ─────────────────────────────────────────────────────────── */
async function loadSummaryStats() {
    try {
        const res = await fetch(`${API_BASE}/api/dashboard/summary`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        document.getElementById("totalClients").innerText  = data.totalClients  || 0;
        document.getElementById("eligibleCount").innerText = data.eligibleCount || 0;
        document.getElementById("pendingDocs").innerText   = data.pendingDocs   || 0;
    } catch (err) {
        console.error(err);
    }
}

/* ── Clients table ─────────────────────────────────────────────────────────── */
async function loadClients() {
    const tbody = document.getElementById("recentClients");
    if (!tbody) return;

    try {
        const res     = await fetch(`${API_BASE}/api/dashboard/clients`);
        const clients = await res.json();

        tbody.innerHTML = "";
        if (!clients.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No clients found</td></tr>';
        }

        const userRole = JSON.parse(localStorage.getItem('loggedInUser') || '{}').role;

        clients.forEach(c => {
            const canApprove = (userRole === "ADMIN");
            const actionCell = c.role === "CLIENT"
                ? (c.visaId
                    ? (canApprove 
                        ? `<button class="btn btn-sm btn-outline-primary" onclick="confirmQuickUpdate(${c.visaId}, '${c.name || c.email}')">Approve Case</button>`
                        : `<span class="badge bg-info bg-opacity-10 text-info">View Only</span>`)
                    : `<span class="badge bg-light text-dark border">No Case Yet</span>`)
                : `<span class="badge bg-success">System Admin</span>`;

            tbody.innerHTML += `
                <tr>
                    <td>#${c.id}</td>
                    <td class="fw-bold">${c.name || "Unknown"}</td>
                    <td>${c.email}</td>
                    <td><span class="badge bg-secondary">${c.visaStage || c.role}</span></td>
                    <td>${actionCell}</td>
                </tr>`;
        });

        updateCharts();
    } catch (err) {
        console.error(err);
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Error loading clients</td></tr>';
    }
}

/* ── Charts ─────────────────────────────────────────────────────────────────── */
async function updateCharts() {
    try {
        const res  = await fetch(`${API_BASE}/api/dashboard/visa-stats`);
        const data = await res.json();
        const labels = Object.keys(data);
        const counts = Object.values(data);

        Chart.defaults.color       = "#6c757d";
        Chart.defaults.borderColor = "#dee2e6";

        const barEl = document.getElementById("visaBar");
        if (barChart) barChart.destroy();
        if (barEl) {
            barChart = new Chart(barEl, {
                type: "bar",
                data: {
                    labels,
                    datasets: [{ label: "Visa Applications", data: counts, backgroundColor: "#0d6efd", borderRadius: 4 }]
                },
                options: { responsive: true, scales: { y: { beginAtZero: true } } }
            });
        }

        const pieEl = document.getElementById("visaPie");
        if (pieChart) pieChart.destroy();
        if (pieEl) {
            pieChart = new Chart(pieEl, {
                type: "pie",
                data: {
                    labels,
                    datasets: [{ data: counts, backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545", "#0dcaf0"] }]
                },
                options: { responsive: true, plugins: { legend: { position: "bottom" } } }
            });
        }
    } catch (err) {
        console.error("Chart data error", err);
    }
}

/* ── Documents ─────────────────────────────────────────────────────────────── */
async function loadDocuments() {
    const tbody = document.getElementById("documentTableBody");
    if (!tbody) return;

    try {
        const res  = await fetch(`${API_BASE}/api/documents/all`);
        const docs = await res.json();

        tbody.innerHTML = "";
        if (!docs.length) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No pending docs</td></tr>';
        }

        docs.forEach(d => {
            let badge = "bg-warning text-dark";
            if (d.status === "Approved") badge = "bg-success";
            if (d.status === "Rejected") badge = "bg-danger";

            const userRole = JSON.parse(localStorage.getItem('loggedInUser') || '{}').role;
            const actionButtons = (userRole === "ADMIN") ? `
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-success" onclick="confirmDocAction(${d.id}, 'approve', '${d.documentType}', '${d.clientName || d.clientEmail}')" title="Approve"><i class="bi bi-check-lg"></i></button>
                    <button class="btn btn-outline-danger"  onclick="confirmDocAction(${d.id}, 'reject',  '${d.documentType}', '${d.clientName || d.clientEmail}')" title="Reject"><i class="bi bi-x-lg"></i></button>
                </div>` : `<span class="text-muted small">Review Only</span>`;

            tbody.innerHTML += `
                <tr>
                    <td>
                        <div class="fw-bold">${d.documentType}</div>
                        <div class="small text-muted">${d.clientName || d.clientEmail}</div>
                    </td>
                    <td><span class="badge ${badge}">${d.status}</span></td>
                    <td>${actionButtons}</td>
                </tr>`;
        });
    } catch (err) {
        console.error(err);
        tbody.innerHTML = '<tr><td colspan="3" class="text-center text-danger">Error fetching documents</td></tr>';
    }
}

/* ── Modal triggers ─────────────────────────────────────────────────────────── */
function confirmDocAction(id, type, docType, clientName) {
    showConfirmModal({
        type,
        title:    type === "approve" ? "Approve Document?" : "Reject Document?",
        subtitle: type === "approve"
            ? "The client will be notified that their document has been successfully verified."
            : "The client will be notified. Please ensure the reason is communicated via their portal.",
        chipText: `${docType} — ${clientName}`,
        onConfirm: () => executeDocAction(id, type)
    });
}

function confirmQuickUpdate(visaId, applicantName) {
    showConfirmModal({
        type:     "case",
        title:    "Approve Visa Application?",
        subtitle: "This will instantly advance the applicant's case status to Approved.",
        chipText: applicantName,
        onConfirm: () => quickUpdate(visaId, "Approved", "Quick dashboard approval")
    });
}

/* ── API actions ─────────────────────────────────────────────────────────────── */
async function executeDocAction(id, type) {
    try {
        const res = await fetch(`${API_BASE}/api/documents/${id}/${type}`, { method: "POST" });
        if (!res.ok) throw new Error("Server error " + res.status);
        loadDocuments();
        loadSummaryStats();
    } catch (err) {
        alert("Failed: " + err.message);
    }
}

async function quickUpdate(id, newStage, note) {
    try {
        const res = await fetch(`${API_BASE}/api/visa/${id}/status-update`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                stage: newStage,
                note,
                actorEmail: localStorage.getItem("userEmail") || "Admin"
            })
        });
        if (res.ok) {
            loadClients();
            loadSummaryStats();
        } else {
            alert("Failed to update status.");
        }
    } catch (e) {
        console.error("QuickUpdate Error:", e);
    }
}
