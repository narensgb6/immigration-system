const API_BASE = "http://localhost:9091";

document.addEventListener("DOMContentLoaded", () => {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) {
        window.location.href = "login.html";
        return;
    }
    const user = JSON.parse(userJson);
    initDashboard(user);
});

async function initDashboard(user) {
    // 1. Basic Info
    document.getElementById("dashName").textContent = user.name || "N/A";
    document.getElementById("dashEmail").textContent = user.email;
    document.getElementById("dashId").textContent = `#${user.id || '---'}`;

    // 2. Fetch Profile Details (for created date etc)
    try {
        const profileRes = await fetch(`${API_BASE}/api/users/profile?email=${user.email}`);
        if (profileRes.ok) {
            const profile = await profileRes.json();
            if (profile.createdAt) {
                const date = new Date(profile.createdAt).toLocaleDateString();
                document.getElementById("dashCreated").textContent = date;
                document.getElementById("logCreatedDate").textContent = date;
            }
        }
    } catch (e) { console.error("Profile fetch error", e); }

    // 3. Fetch Eligibility
    try {
        const eligRes = await fetch(`${API_BASE}/api/eligibility/result?email=${user.email}`);
        if (eligRes.ok) {
            const elig = await eligRes.json();
            const summary = document.getElementById("eligibilitySummary");
            const results = document.getElementById("eligibilityResults");
            summary.classList.add("d-none");
            results.classList.remove("d-none");

            document.getElementById("goalCountry").textContent = elig.country || "General";
            const scorePercent = (elig.score / 100) * 100; // Assuming max score is 100
            document.getElementById("eligibilityProgress").style.width = `${scorePercent}%`;
            document.getElementById("eligibilityRemark").innerHTML = `AI Assessment Score: <strong>${elig.score}</strong>. Strategy: <span class="text-primary">${elig.strategy || 'Standard'}</span>`;
            
            document.getElementById("logEligibilityDate").textContent = new Date(elig.createdAt).toLocaleDateString();
        } else {
            document.getElementById("eligibilitySummary").innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-shield-exclamation fs-1 text-muted opacity-25 d-block mb-3"></i>
                    <p class="text-muted small">No assessment data found.</p>
                    <a href="eligibility.html" class="btn btn-sm btn-outline-primary rounded-pill">Run AI Scan</a>
                </div>
            `;
        }
    } catch (e) { console.error("Eligibility fetch error", e); }

    // 4. Fetch Visa Status
    try {
        const visaRes = await fetch(`${API_BASE}/api/visa/by-email?email=${user.email}`);
        if (visaRes.status === 200) {
            const visa = await visaRes.json();
            document.getElementById("visaStatusSummary").classList.add("d-none");
            document.getElementById("visaStatusActive").classList.remove("d-none");
            document.getElementById("activeStage").textContent = visa.stage || "SUBMITTED";
        }
    } catch (e) { console.error("Visa fetch error", e); }

    // 5. Fetch Documents
    try {
        const docRes = await fetch(`${API_BASE}/api/documents/my?email=${user.email}`);
        if (docRes.ok) {
            const docs = await docRes.json();
            const table = document.getElementById("dashDocTable");
            table.innerHTML = "";
            
            if (docs.length === 0) {
                table.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">No documents uploaded yet.</td></tr>`;
            } else {
                docs.slice(0, 5).forEach(doc => {
                    const statusClass = doc.status === 'APPROVED' ? 'bg-success' : (doc.status === 'REJECTED' ? 'bg-danger' : 'bg-warning');
                    const complianceColor = doc.aiScore >= 80 ? 'text-success' : (doc.aiScore >= 40 ? 'text-warning' : 'text-danger');
                    
                    table.innerHTML += `
                        <tr>
                            <td>
                                <div class="fw-bold text-dark">${doc.documentType}</div>
                                <div class="smaller text-muted">Ref: D-${doc.id}</div>
                            </td>
                            <td class="text-end">
                                <button class="btn btn-sm btn-ghost" title="View Logs"><i class="bi bi-card-list"></i></button>
                            </td>
                        </tr>
                    `;
                });
                document.getElementById("logDocStatus").textContent = `${docs.length} Files Analyzed`;
            }
        }
    } catch (e) { console.error("Document fetch error", e); }
}
