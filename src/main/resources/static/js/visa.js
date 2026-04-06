const API_BASE = "http://localhost:9091";

async function loadVisaTable() {
  const tbody = document.getElementById("visaTable");
  if (!tbody) return; // prevents "null innerHTML" error

  try {
    const res = await fetch(`${API_BASE}/api/visa/all`);
    if (!res.ok) throw new Error("Visa list failed: " + res.status);
    const list = await res.json();

    tbody.innerHTML = list.map(v => `
      <tr>
        <td>${v.id}</td>
        <td>${v.clientEmail}</td>
        <td>${v.country}</td>
        <td>${v.visaType}</td>
        <td><span class="badge bg-primary">${v.stage}</span></td>
        <td>
          <button class="btn btn-sm btn-outline-dark" onclick="loadHistory(${v.id})">
            View
          </button>
        </td>
      </tr>
    `).join("");

  } catch (e) {
    console.error(e);
    alert("Visa UI error: " + e.message);
  }
}

async function loadHistory(id) {
  const box = document.getElementById("historyBox");
  box.innerHTML = "Loading history...";

  try {
    const res = await fetch(`${API_BASE}/api/visa/${id}/history`);
    if (!res.ok) throw new Error("History failed: " + res.status);
    const history = await res.json();

    if (!history.length) {
      box.innerHTML = `<div class="alert alert-warning">No history found for ID: ${id}</div>`;
      return;
    }

    box.innerHTML = `
      <div class="card p-3">
        <h6 class="fw-bold">Visa Timeline (ID: ${id})</h6>
        <ul class="list-group mt-2">
          ${history.map(h => `
            <li class="list-group-item d-flex justify-content-between">
              <span>${h.stage}</span>
              <small class="text-muted">${h.changedAt}</small>
            </li>
          `).join("")}
        </ul>
      </div>
    `;

  } catch (e) {
    box.innerHTML = `<div class="alert alert-danger">${e.message}</div>`;
  }
}

loadVisaTable();
