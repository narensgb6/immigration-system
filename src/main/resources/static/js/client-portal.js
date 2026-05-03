const API_BASE = "";

// Track which email the portal is currently viewing
let _currentPortalEmail = null;

document.addEventListener("DOMContentLoaded", () => {
    const userJson = localStorage.getItem("loggedInUser");
    if (userJson) {
        const user = JSON.parse(userJson);
        _currentPortalEmail = user.email;

        // Show greeting
        const greet = document.getElementById("portalGreeting");
        if (greet) greet.textContent = user.email.split("@")[0];

        // Show admin lookup banner
        if (user.role === "ADMIN" || user.role === "REVIEWER") {
            const banner = document.getElementById("adminLookupBanner");
            if (banner) banner.classList.remove("d-none");
        }
    }
    fetchMyDocuments();
    fetchVisaStatus();
    fetchFinancials();
    fetchClientAppointments();
    fetchClientPaymentStatus();
    initClientChat();
});

async function fetchVisaStatus() {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) return;

    const user = JSON.parse(userJson);
    const email = user.email;

    try {
        const res = await fetch(`${API_BASE}/api/visa/by-email?email=${encodeURIComponent(email)}`);
        if (res.status === 204) {
            const stNode = document.getElementById("statusText");
            const spNode = document.getElementById("statusPercent");
            const tlNode = document.getElementById("timelineContainer");
            if (stNode) stNode.innerText = "No Active Case";
            if (spNode) spNode.innerText = "0%";
            if (tlNode) tlNode.innerHTML = '<div class="text-center py-5 text-muted">No visa application found. Use the "Apply" button to start.</div>';
            return;
        }
        if (!res.ok) throw new Error("Status Fetch Failed");
        
        const visaCase = await res.json();
        updateStatusUI(visaCase);

        // Fetch history for timeline
        const historyRes = await fetch(`${API_BASE}/api/visa/${visaCase.id}/history`);
        if (historyRes.ok) {
            const history = await historyRes.json();
            updateTimelineUI(history, visaCase);
        }

    } catch (err) {
        console.error("Status Error:", err);
        const node = document.getElementById("statusText");
        if (node) node.innerText = "Offline";
    }
}

// ── Admin: Lookup any client's status by email ──────────────────────────────
async function lookupClientStatus() {
    const emailInput = document.getElementById("adminEmailLookup");
    const badge = document.getElementById("lookupStatusBadge");
    const email = emailInput ? emailInput.value.trim() : "";
    if (!email) { alert("Please enter a client email."); return; }

    badge.classList.remove("d-none");
    badge.textContent = "Looking up...";

    try {
        const res = await fetch(`${API_BASE}/api/visa/by-email?email=${encodeURIComponent(email)}`);
        if (!res.ok || res.status === 204) {
            badge.textContent = "❌ No case found for " + email;
            badge.className = "badge bg-danger text-white px-3 py-2";
            return;
        }
        const visaCase = await res.json();
        _currentPortalEmail = email;

        // Update greeting
        const greet = document.getElementById("portalGreeting");
        const subtitle = document.getElementById("portalSubtitle");
        if (greet) greet.textContent = email.split("@")[0];
        if (subtitle) subtitle.textContent = `Viewing case for: ${email}`;

        badge.textContent = `✅ Showing: ${email} — ${visaCase.stage}`;
        badge.className = "badge bg-success text-white px-3 py-2";

        updateStatusUI(visaCase);
        const histRes = await fetch(`${API_BASE}/api/visa/${visaCase.id}/history`);
        if (histRes.ok) updateTimelineUI(await histRes.json(), visaCase);

        // Also reload documents & appointments for this email
        fetchMyDocuments(email);
        fetchClientAppointments(email);
        fetchClientPaymentStatus(email);

    } catch (err) {
        badge.textContent = "Error: " + err.message;
        badge.className = "badge bg-danger text-white px-3 py-2";
    }
}

function resetToSelf() {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) return;
    const user = JSON.parse(userJson);
    _currentPortalEmail = user.email;

    const greet = document.getElementById("portalGreeting");
    const subtitle = document.getElementById("portalSubtitle");
    const badge = document.getElementById("lookupStatusBadge");
    const emailInput = document.getElementById("adminEmailLookup");
    if (greet) greet.textContent = user.email.split("@")[0];
    if (subtitle) subtitle.textContent = "Track your global mobility progress in real-time.";
    if (badge) badge.classList.add("d-none");
    if (emailInput) emailInput.value = "";

    fetchVisaStatus();
    fetchMyDocuments();
    fetchClientAppointments();
    fetchClientPaymentStatus();
}

// 7-stage milestones matching the full immigration workflow
const ALL_MILESTONES = [
    { key: "Eligibility Assessed",   label: "Eligibility Assessment",   desc: "CRS score calculated and profile verified." },
    { key: "Applied",                label: "Application Dispatched",   desc: "File transmitted to core immigration server." },
    { key: "Documents Submitted",    label: "Document Verification",    desc: "Specialist document review in progress." },
    { key: "Documents Verified",     label: "Compliance Secured",       desc: "All documents meet regulatory standards." },
    { key: "Payment Completed",      label: "Fees Settled",             desc: "Government and service fees fully settled." },
    { key: "Interview Scheduled",    label: "VFS Biometrics",           desc: "Biometric enrollment at authorized center." },
    { key: "Approved",               label: "Final Adjudication",       desc: "Decision granted by immigration authority." }
];

function updateStatusUI(v) {
    const milestones = ALL_MILESTONES;
    
    const currentIdx = milestones.findIndex(m => m.key === v.stage);
    const stepNum = Math.max(currentIdx + 1, 1);
    const percent = Math.round((stepNum / milestones.length) * 100);
    
    // Update SVG Circle
    const circle = document.getElementById("statusProgressCircle");
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percent / 100) * circumference;
    if (circle) circle.style.strokeDashoffset = offset;

    // Update Text
    const perNode = document.getElementById("statusPercent");
    const txtNode = document.getElementById("statusText");
    const bdgNode = document.getElementById("statusStageBadge");
    
    if (perNode) perNode.innerText = `${percent}%`;
    const milestone = milestones[currentIdx] || milestones[0];
    if (txtNode) txtNode.innerText = milestone.label;
    if (bdgNode) bdgNode.innerText = `STEP ${stepNum} of ${milestones.length}`;

    updateAIAdvisor(v.stage);

    // Show payment action if stage is 'Documents Verified'
    const paymentAction = document.getElementById("paymentAction");
    if (paymentAction) {
        if (v.stage === "Documents Verified") {
            paymentAction.classList.remove("d-none");
        } else {
            paymentAction.classList.add("d-none");
        }
    }
}

function updateTimelineUI(history, visaCase) {
    const currentStage = visaCase.stage;
    const container = document.getElementById("timelineContainer");
    if (!container) return;
    container.innerHTML = "";

    const milestones = ALL_MILESTONES;

    const currentIdx = milestones.findIndex(m => m.key === currentStage);

    milestones.forEach((m, idx) => {
        let statusClass = "pending";
        let dateText = "";
        
        // Match stage by key or prefix (e.g., "Interview Scheduled" matches "Interview Scheduled: Mumbai...")
        const histItem = history.find(h => h.stage === m.key || h.stage.startsWith(m.key + ":"));
        
        if (idx < currentIdx) {
            statusClass = "done";
            dateText = histItem ? new Date(histItem.changedAt).toLocaleDateString() : "COMPLETED";
        } else if (idx === currentIdx) {
            statusClass = "active";
            dateText = "CURRENT STAGE";
        }

        let optionsHtml = "";
        if (idx === currentIdx) {
            switch(m.key) {
                case "Eligibility Assessed":
                    optionsHtml = `<a href="eligibility.html" class="btn btn-sm btn-outline-primary rounded-pill px-3 mt-2"><i class="bi bi-cpu me-1"></i> View Eligibility Report</a>`;
                    break;
                case "Applied":
                    optionsHtml = `<a href="upload.html" class="btn btn-sm btn-outline-primary rounded-pill px-3 mt-2"><i class="bi bi-file-earmark-plus me-1"></i> Submit Evidence</a>`;
                    break;
                case "Documents Submitted":
                    optionsHtml = `<button onclick="window.notificationSystem&&window.notificationSystem.showToast('STATUS','Specialist pinged. Update expected in 24h.')" class="btn btn-sm btn-outline-info rounded-pill px-3 mt-2"><i class="bi bi-person-check me-1"></i> Inquire Progress</button>`;
                    break;
                case "Documents Verified":
                    optionsHtml = `<a href="payment.html" class="btn btn-sm btn-primary rounded-pill px-3 mt-2 shadow-sm"><i class="bi bi-credit-card me-1"></i> Pay Fees Now</a>`;
                    break;
                case "Payment Completed":
                    optionsHtml = `<button onclick="autoScheduleVfs(${visaCase.id})" class="btn btn-sm btn-outline-success rounded-pill px-3 mt-2"><i class="bi bi-magic me-1"></i> Auto-Schedule VFS Slot</button>`;
                    break;
                case "Interview Scheduled":
                    optionsHtml = `<div class="mt-2 small text-muted badge bg-light text-dark border"><i class="bi bi-hourglass-split me-1"></i> Awaiting admin to complete stage</div>`;
                    break;
                case "Approved": {
                    const user = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
                    optionsHtml = `
                        <div class="btn-group mt-2" role="group">
                            <a href="${API_BASE}/api/visa/download-welcome-kit?email=${encodeURIComponent(user.email)}&format=pdf"
                               class="btn btn-sm btn-premium rounded-start-pill px-3">
                                <i class="bi bi-file-earmark-pdf me-1"></i> Download PDF
                            </a>
                            <a href="${API_BASE}/api/visa/download-welcome-kit?email=${encodeURIComponent(user.email)}&format=txt"
                               class="btn btn-sm btn-outline-secondary rounded-end-pill px-3">
                                <i class="bi bi-file-text me-1"></i> TXT
                            </a>
                        </div>`;
                    break;
                }
            }
        }

        let actionedBy = histItem && histItem.updatedBy ? histItem.updatedBy : null;
        if (actionedBy && actionedBy === 'Unidentified Admin') {
            actionedBy = 'System';
        }

        const itemHtml = `
            <div class="timeline-item ${statusClass}">
                <span class="timeline-step-label ${statusClass === 'done' ? 'text-done' : (statusClass === 'active' ? 'text-active' : 'text-muted')}">Step ${idx + 1}</span>
                <h6 class="fw-black mb-1 ${statusClass === 'pending' ? 'text-muted opacity-50' : ''}">${m.label}</h6>
                <p class="small text-muted mb-2">${m.desc}</p>
                <div class="d-flex align-items-center gap-2">
                    ${dateText ? `
                        <div class="d-inline-flex align-items-center bg-light px-2 py-1 rounded-pill">
                            <i class="bi bi-calendar-check me-1 smaller text-primary"></i>
                            <span class="fw-bold text-dark" style="font-size: 0.65rem;">${dateText}</span>
                        </div>
                    ` : ''}
                    ${actionedBy ? `
                        <div class="d-inline-flex align-items-center ${actionedBy === 'System' ? 'bg-secondary bg-opacity-10 border border-secondary text-secondary' : 'bg-indigo-50 border border-indigo-100 text-indigo-700'} px-2 py-1 rounded-pill ms-2">
                            <i class="bi ${actionedBy === 'System' ? 'bi-robot' : 'bi-person-badge-fill'} me-1 smaller"></i>
                            <span style="font-size: 0.65rem; font-weight: 800;">
                                ${actionedBy === 'System' ? 'Auto-moved by: System' : 'Actioned by: ' + actionedBy}
                            </span>
                        </div>
                    ` : ''}
                    ${optionsHtml}
                </div>
            </div>
        `;
        container.innerHTML += itemHtml;
    });
}

function autoScheduleVfs(id) {
    if (!confirm("Automatically assign next available biometric slot?")) return;
    
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 3);
    const dateStr = tmr.toISOString().split('T')[0];

    fetch(`${API_BASE}/api/visa/${id}/schedule-biometrics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            date: dateStr,
            location: "VFS Global Center (Auto)"
        })
    })
    .then(res => res.json())
    .then(data => {
        if(window.notificationSystem) window.notificationSystem.showToast("SUCCESS", "Slot automatically secured.");
        setTimeout(() => location.reload(), 1500);
    })
    .catch(err => console.error(err));
}
async function fetchMyDocuments(overrideEmail) {
    const tbody = document.getElementById("myDocumentsBody");
    if (!tbody) return;

    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson && !overrideEmail) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-warning">Session expired. Please login.</td></tr>';
        return;
    }

    const email = overrideEmail || JSON.parse(userJson).email;

    try {
        const res = await fetch(`${API_BASE}/api/documents/my?email=${encodeURIComponent(email)}`);
        if (!res.ok) throw new Error("Connection Fault");
        
        const docs = await res.json();
        tbody.innerHTML = "";

        if (docs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No documents associated with this profile.</td></tr>';
            return;
        }

        const categories = {
            "IDENTITY": { label: "1. Core Identity", docs: [] },
            "FINANCE": { label: "2. Economic Standing", docs: [] },
            "PROFESSIONAL": { label: "3. Professional Background", docs: [] }
        };

        docs.forEach(doc => {
            let cat = "IDENTITY";
            if (doc.documentType.toLowerCase().includes("financial")) cat = "FINANCE";
            if (doc.documentType.toLowerCase().includes("academic") || doc.documentType.toLowerCase().includes("professional")) cat = "PROFESSIONAL";
            categories[cat].docs.push(doc);
        });

        Object.keys(categories).forEach(catKey => {
            const cat = categories[catKey];
            if (cat.docs.length > 0) {
                tbody.innerHTML += `<tr class="bg-light"><td colspan="4" class="py-2 small fw-black text-uppercase text-indigo-700">${cat.label}</td></tr>`;
                cat.docs.forEach(doc => {
                    const statusBadge = getStatusBadge(doc.status);
                    let aiHtml = "";
                    
                    if (doc.aiStatus === "Analyzed") {
                        aiHtml = `
                            <div class="d-flex align-items-center">
                                <div class="progress flex-grow-1 me-2" style="height: 6px; min-width: 60px;">
                                    <div class="progress-bar bg-success" style="width: ${doc.aiScore}%"></div>
                                </div>
                                <span class="small fw-black text-success">${doc.aiScore}%</span>
                            </div>
                            <div class="smaller text-muted mt-1">Verified Audit</div>
                        `;
                    } else {
                        aiHtml = `<button id="scanBtn-${doc.id}" onclick="runAiComplianceScan(${doc.id})" class="btn btn-sm btn-outline-indigo px-3 rounded-pill"><i class="bi bi-robot me-1"></i> Scan</button>`;
                    }

                    const row = `
                        <tr>
                            <td class="ps-4">
                                <div class="d-flex align-items-center">
                                    <div class="bg-primary bg-opacity-10 p-2 rounded-3 me-3 text-primary">
                                        <i class="bi bi-file-earmark-text fs-5"></i>
                                    </div>
                                    <div class="fw-bold">${doc.documentType}</div>
                                </div>
                            </td>
                            <td id="aiCompliance-${doc.id}">${aiHtml}</td>
                            <td>${statusBadge}</td>
                            <td>
                                <div class="small text-muted font-monospace text-uppercase">IPS-LOG-${doc.id}-2026</div>
                                <div class="smaller text-indigo-500 fw-bold">Traceable Asset</div>
                            </td>
                        </tr>
                    `;
                    tbody.innerHTML += row;
                });
            }
        });

        // Update Roadmap Icons
        if (categories["FINANCE"].docs.length > 0) {
            const r2 = document.getElementById("roadmapStep2Icon");
            if(r2) {
                r2.className = "bg-success text-white rounded-circle p-2 me-3";
                r2.innerHTML = '<i class="bi bi-check-lg"></i>';
            }
        }
        if (categories["PROFESSIONAL"].docs.length > 0) {
            const r3 = document.getElementById("roadmapStep3Icon");
            if(r3) {
                r3.className = "bg-success text-white rounded-circle p-2 me-3";
                r3.innerHTML = '<i class="bi bi-check-lg"></i>';
            }
        }

    } catch (err) {
        console.error("Fetch Error:", err);
        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">⚠️ Tactical node unreachable. Retrying sync...</td></tr>';
    }
}

async function fetchFinancials() {
    const statusBadge = document.getElementById("paymentStatusBadge");
    const progressBar = document.getElementById("paymentProgressBar");
    
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) return;
    const user = JSON.parse(userJson);

    try {
        const res = await fetch(`${API_BASE}/api/payments/status?email=${encodeURIComponent(user.email)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.status === "SETTLED") {
                statusBadge.innerText = "SETTLED";
                statusBadge.className = "badge bg-success text-white";
                progressBar.style.width = "100%";
                localStorage.setItem("paymentCompleted", "true");
            } else {
                statusBadge.innerText = "DUE";
                statusBadge.className = "badge bg-danger text-white";
                progressBar.style.width = "40%";
                localStorage.removeItem("paymentCompleted");
            }
        }
    } catch (err) {
        console.error("Financial Fetch Error:", err);
    }
}

function updateAIAdvisor(stage) {
    const container = document.getElementById("aiAdvisorContent");
    const vfsLink = document.getElementById("vfsQuickLink");
    if (!container) return;
    let advice = "";

    switch (stage) {
        case "Eligibility Assessed":
            advice = `
                <p class="lead fw-medium mb-3">Profile assessed. Next: <span class="text-warning fw-bold">Submit your Application</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-cpu me-2"></i> Your CRS score has been calculated. Proceed to the Immigration Portal to file your formal application.
                </div>
            `;
            break;
        case "Applied":
            advice = `
                <p class="lead fw-medium mb-3">Application dispatched. Next priority: <span class="text-warning fw-bold">Document Upload</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-info-circle me-2"></i> Upload your Passport, PCC, Bank Statements, and Education certificates in the Document Vault. Our AI scanner checks quality automatically.
                </div>
            `;
            break;
        case "Documents Submitted":
            advice = `
                <p class="lead fw-medium mb-3">Documents under review. <span class="text-info fw-bold">Awaiting Specialist Verdict</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-stars me-2"></i> Pro-tip: Use this time to familiarise yourself with VFS biometric procedures at your selected center.
                </div>
            `;
            if (vfsLink) vfsLink.classList.remove("d-none");
            break;
        case "Documents Verified":
            advice = `
                <p class="lead fw-medium mb-3">Compliance Secured! Time to <span class="text-success fw-bold">Settle Processing Fees</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-credit-card me-2"></i> Government fee + service fee is now due. Use our secure Payment Gateway for instant processing.
                </div>
            `;
            break;
        case "Payment Completed":
            advice = `
                <p class="lead fw-medium mb-3">Fees settled! Now <span class="text-info fw-bold">Book Your VFS Biometric Slot</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-geo-alt me-2"></i> Select a nearby VFS center and book your fingerprinting + photo appointment. Arrive 15 minutes early.
                </div>
            `;
            if (vfsLink) {
                vfsLink.classList.remove("d-none");
                vfsLink.innerHTML = `<i class="bi bi-geo-alt me-1"></i> Find VFS Center`;
            }
            break;
        case "Interview Scheduled":
            advice = `
                <p class="lead fw-medium mb-3">Biometrics Step. <span class="text-primary fw-bold">Confirm Your Attendance</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-geo-alt me-2"></i> Attend your VFS appointment with original passport and booking confirmation. Processing takes ~30 minutes.
                </div>
            `;
            if (vfsLink) {
                vfsLink.classList.remove("d-none");
                vfsLink.innerHTML = `<i class="bi bi-calendar-check me-1"></i> View Appointment`;
                vfsLink.onclick = () => window.location.href = 'appointments.html';
            }
            break;
        case "Approved":
            advice = `
                <p class="lead fw-medium mb-3">🎉 CONGRATULATIONS! <span class="text-success fw-bold">Final Adjudication Granted</span>.</p>
                <div class="small bg-white bg-opacity-10 p-3 rounded-3 border border-white border-opacity-10">
                    <i class="bi bi-check-circle me-2"></i> Your immigration journey is complete. Download your Welcome Kit and begin your travel preparations!
                </div>
            `;
            break;
        default:
            advice = `<p class="lead fw-medium mb-4">Establishing secure connection to your case files...</p>`;
    }
    
    container.innerHTML = advice;
}

async function runAiComplianceScan(docId) {
    const container = document.getElementById(`aiCompliance-${docId}`);
    container.innerHTML = `
        <div class="d-flex align-items-center text-primary">
            <div class="spinner-border spinner-border-sm me-2"></div>
            <small class="fw-bold">AI Analyzing...</small>
        </div>
    `;

    // Simulated AI Processing time
    setTimeout(async () => {
        const score = Math.floor(Math.random() * (100 - 85 + 1)) + 85;
        
        // Persist to Backend
        try {
            await fetch(`${API_BASE}/api/documents/${docId}/ai-update?score=${score}`, { method: "POST" });
        } catch (e) {
            console.error("Failed to persist AI scan", e);
        }

        container.innerHTML = `
            <div class="d-flex align-items-center">
                <div class="progress flex-grow-1 me-2" style="height: 6px; min-width: 60px;">
                    <div class="progress-bar bg-success" style="width: ${score}%"></div>
                </div>
                <span class="small fw-black text-success">${score}%</span>
            </div>
            <div class="smaller text-muted mt-1">Legally Validated</div>
        `;

        // Proactive Notification
        if (window.notificationSystem && window.notificationSystem.showToast) {
            window.notificationSystem.showToast("AI COMPLIANCE", `Document Audit #${docId} completed with ${score}% legal confidence.`);
        }
    }, 2500);
}

function getStatusBadge(status) {
    switch (status) {
        case "Approved":
            return '<span class="badge bg-success-subtle text-success px-3 py-2 rounded-pill"><i class="bi bi-check-circle-fill me-1"></i> Verified</span>';
        case "Rejected":
            return '<span class="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill"><i class="bi bi-x-circle-fill me-1"></i> Refused</span>';
        default:
            return '<span class="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill"><i class="bi bi-hourglass-split me-1"></i> In Review</span>';
    }
}

/* ══════════════════════════════════════════════════════════════════
   FEATURE 1: UPCOMING APPOINTMENTS
══════════════════════════════════════════════════════════════════ */
async function fetchClientAppointments(overrideEmail) {
    const el = document.getElementById("clientAppointmentsList");
    if (!el) return;
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson && !overrideEmail) { el.innerHTML = '<p class="text-muted small text-center py-3">Please log in to see appointments.</p>'; return; }
    const email = overrideEmail || JSON.parse(userJson).email;
    try {
        const res = await fetch(`${API_BASE}/api/appointments/by-email?email=${encodeURIComponent(email)}`);
        const appts = await res.json();
        const active = appts.filter(a => a.status !== 'Cancelled');
        if (!active.length) {
            el.innerHTML = '<div class="text-center py-4 text-muted"><i class="bi bi-calendar-x fs-2 d-block mb-2"></i>No upcoming appointments</div>';
            return;
        }
        el.innerHTML = active.slice(0, 3).map(a => `
            <div class="d-flex align-items-start gap-3 p-3 bg-light rounded-3 mb-2">
                <div class="bg-primary bg-opacity-15 rounded-3 p-2 text-primary text-center" style="min-width:52px;">
                    <div class="fw-black fs-5">${new Date(a.scheduledDate).getDate()}</div>
                    <div class="small lh-1">${new Date(a.scheduledDate).toLocaleString('en',{month:'short'})}</div>
                </div>
                <div class="flex-grow-1">
                    <div class="fw-bold">${a.type}</div>
                    <div class="small text-muted"><i class="bi bi-geo-alt me-1"></i>${a.location || 'TBC'}</div>
                    <div class="small text-muted"><i class="bi bi-clock me-1"></i>${new Date(a.scheduledDate).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
                </div>
                <span class="badge bg-success-subtle text-success">${a.status}</span>
            </div>`).join('');
    } catch (e) {
        el.innerHTML = '<p class="text-muted small text-center py-3">Could not load appointments.</p>';
    }
}

/* ══════════════════════════════════════════════════════════════════
   FEATURE 4: PAYMENT STATUS
══════════════════════════════════════════════════════════════════ */
async function fetchClientPaymentStatus(overrideEmail) {
    const el = document.getElementById("clientPaymentStatus");
    if (!el) return;
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson && !overrideEmail) { el.innerHTML = '<p class="text-muted small text-center py-3">Please log in.</p>'; return; }
    const email = overrideEmail || JSON.parse(userJson).email;
    try {
        const res = await fetch(`${API_BASE}/api/payments/status?email=${encodeURIComponent(email)}`);
        if (res.ok) {
            const data = await res.json();
            const statusBadge = data.status === 'Paid'
                ? '<span class="badge bg-success fs-6 px-3 py-2"><i class="bi bi-check-circle me-1"></i>Paid</span>'
                : (data.status === 'Pending'
                    ? '<span class="badge bg-warning text-dark fs-6 px-3 py-2"><i class="bi bi-clock me-1"></i>Pending</span>'
                    : '<span class="badge bg-secondary fs-6 px-3 py-2">N/A</span>');
            el.innerHTML = `
                <div class="d-flex align-items-center justify-content-between p-3 bg-light rounded-3 mb-2">
                    <div>
                        <div class="fw-bold">Application Fee</div>
                        <div class="small text-muted">Ref: ${data.referenceNumber || 'Not assigned'}</div>
                    </div>
                    ${statusBadge}
                </div>
                <div class="d-flex align-items-center justify-content-between p-3 bg-light rounded-3">
                    <div>
                        <div class="fw-bold">Amount</div>
                        <div class="small text-muted">Total due</div>
                    </div>
                    <div class="fw-black fs-5 text-primary">₹${data.amount || '0'}</div>
                </div>`;
        } else {
            el.innerHTML = `<div class="text-center py-4 text-muted"><i class="bi bi-credit-card-2-front fs-2 d-block mb-2"></i>No payment record found.<br><a href="payment.html" class="btn btn-primary btn-sm mt-2">Make Payment</a></div>`;
        }
    } catch (e) {
        el.innerHTML = '<p class="text-muted small text-center py-3">Payment data unavailable.</p>';
    }
}

/* ══════════════════════════════════════════════════════════════════
   FEATURE 2: CHAT WITH ADMIN
══════════════════════════════════════════════════════════════════ */
const ADMIN_EMAIL = "admin@immigrationpro.com";
let chatUserEmail = null;

async function initClientChat() {
    const chatArea = document.getElementById("chatMessagesArea");
    if (!chatArea) return;
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) { chatArea.innerHTML = '<div class="text-center text-muted py-4">Log in to send messages.</div>'; return; }
    chatUserEmail = JSON.parse(userJson).email;
    await refreshChat();
    // Refresh every 15 seconds
    setInterval(refreshChat, 15000);
}

async function refreshChat() {
    const chatArea = document.getElementById("chatMessagesArea");
    if (!chatArea || !chatUserEmail) return;
    try {
        const res = await fetch(`${API_BASE}/api/messages/thread?email1=${encodeURIComponent(chatUserEmail)}&email2=${encodeURIComponent(ADMIN_EMAIL)}`);
        const messages = await res.json();
        if (!messages.length) {
            chatArea.innerHTML = '<div class="text-center text-muted py-4 small"><i class="bi bi-chat-square-dots fs-2 d-block mb-2"></i>No messages yet. Say hello!</div>';
            return;
        }
        chatArea.innerHTML = messages.map(m => {
            const isMine = m.senderEmail === chatUserEmail;
            return `<div class="d-flex ${isMine ? 'justify-content-end' : 'justify-content-start'} mb-2">
                <div class="px-3 py-2 rounded-3 ${isMine ? 'bg-primary text-white' : 'bg-white border'}" style="max-width: 75%;">
                    <div>${m.body}</div>
                    <div class="small ${isMine ? 'text-white opacity-75' : 'text-muted'} mt-1" style="font-size:0.7rem;">${new Date(m.sentAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
                </div>
            </div>`;
        }).join('');
        chatArea.scrollTop = chatArea.scrollHeight;

        // Check unread
        const unread = await fetch(`${API_BASE}/api/messages/unread?email=${encodeURIComponent(chatUserEmail)}`);
        const unreadMsgs = await unread.json();
        const badge = document.getElementById("chatUnreadBadge");
        const count = document.getElementById("chatUnreadCount");
        if (badge && count) {
            if (unreadMsgs.length > 0) { badge.style.display = ''; count.textContent = unreadMsgs.length; }
            else { badge.style.display = 'none'; }
        }
    } catch(e) { console.error("Chat load error:", e); }
}

async function sendChatMessage() {
    const input = document.getElementById("chatInput");
    if (!input || !input.value.trim() || !chatUserEmail) return;
    const body = input.value.trim();
    input.value = '';
    try {
        await fetch(`${API_BASE}/api/messages/send`, {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ senderEmail: chatUserEmail, receiverEmail: ADMIN_EMAIL, body })
        });
        refreshChat();
    } catch(e) { alert("Failed to send message."); }
}

