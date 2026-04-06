const API = 'http://localhost:9091/api';
let allAppointments = [];
let currentFilter = 'all';

async function loadAppointments() {
  try {
    const res = await fetch(`${API}/appointments`);
    allAppointments = await res.json();
    renderAppointments();
  } catch (e) {
    console.error('Failed to load appointments:', e);
  }
}

function renderAppointments() {
  const grid = document.getElementById('appointmentsGrid');
  const empty = document.getElementById('emptyState');
  const userStr = localStorage.getItem("loggedInUser");
  const user = userStr ? JSON.parse(userStr) : {};
  const isAdmin = user.role === 'ADMIN';

  const filtered = currentFilter === 'all'
    ? allAppointments
    : allAppointments.filter(a => a.status === currentFilter);

  if (filtered.length === 0) {
    grid.innerHTML = '';
    grid.appendChild(createEmptyState());
    return;
  }

  grid.innerHTML = filtered.map((appt, i) => `
    <div class="col-lg-6 col-xl-4 fade-up" style="animation-delay: ${0.05 * i}s;">
      <div class="appt-card type-${appt.type}">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <span class="appt-type-badge bg-${getTypeColor(appt.type)} bg-opacity-10 text-${getTypeColor(appt.type)}">
            <i class="bi ${getTypeIcon(appt.type)} me-1"></i>${appt.type}
          </span>
          <div class="status-indicator status-${appt.status}">
            <span class="dot"></span>
            <span class="small">${appt.status}</span>
          </div>
        </div>
        <h6 class="fw-bold mb-2"><i class="bi bi-envelope me-2 text-muted"></i>${appt.clientEmail}</h6>
        <div class="d-flex align-items-center text-muted small mb-2">
          <i class="bi bi-calendar3 me-2"></i>${formatDate(appt.scheduledDate)}
        </div>
        <div class="d-flex align-items-center text-muted small mb-3">
          <i class="bi bi-geo-alt me-2"></i>${appt.location}
        </div>
        ${appt.notes ? `<p class="small text-muted mb-3 fst-italic">"${appt.notes}"</p>` : ''}
        <div class="d-flex gap-2 flex-wrap">
          ${(isAdmin && appt.status === 'Pending') ? `
            <button class="btn btn-sm btn-success flex-fill" onclick="approveAppt(${appt.id})">
              <i class="bi bi-check2-circle me-1"></i>Approve
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="cancelAppt(${appt.id})">
              <i class="bi bi-x-lg"></i>
            </button>
          ` : ''}
          ${(isAdmin && appt.status === 'Scheduled') ? `
            <button class="btn btn-sm btn-outline-success flex-fill" onclick="markCompleted(${appt.id})">
              <i class="bi bi-check-lg me-1"></i>Complete
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="cancelAppt(${appt.id})">
              <i class="bi bi-x-lg"></i>
            </button>
          ` : ''}
          ${(!isAdmin || (appt.status !== 'Scheduled' && appt.status !== 'Pending')) ? `
            <span class="badge ${appt.status === 'Cancelled' ? 'bg-danger text-danger' : (appt.status === 'Completed' ? 'bg-success text-success' : 'bg-primary text-primary')} bg-opacity-10 py-2 px-3 w-100">
               ${appt.status}
            </span>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function createEmptyState() {
  const div = document.createElement('div');
  div.className = 'col-12 text-center py-5';
  div.innerHTML = `
    <i class="bi bi-calendar-x fs-1 text-muted"></i>
    <h5 class="text-muted mt-3">No appointments found</h5>
    <p class="text-muted">No ${currentFilter === 'all' ? '' : currentFilter.toLowerCase() + ' '}appointments to show.</p>
  `;
  return div;
}

function getTypeColor(type) {
  switch (type) {
    case 'Consultation': return 'info';
    case 'Biometric': return 'primary';
    case 'Interview': return 'success';
    case 'Medical': return 'warning';
    default: return 'secondary';
  }
}

function getTypeIcon(type) {
  switch (type) {
    case 'Consultation': return 'bi-headset';
    case 'Biometric': return 'bi-fingerprint';
    case 'Interview': return 'bi-person-video3';
    case 'Medical': return 'bi-heart-pulse';
    default: return 'bi-calendar';
  }
}

function formatDate(dateStr) {
  if (!dateStr) return 'Not set';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function filterAppts(status, btn) {
  currentFilter = status;
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  renderAppointments();
}

async function fetchAvailableSlots() {
  const date = document.getElementById('apptDate').value;
  const slotArea = document.getElementById('slotSelectionArea');
  const slotGrid = document.getElementById('slotGrid');
  
  if (!date) {
    slotArea.style.display = 'none';
    return;
  }
  
  slotArea.style.display = 'block';
  slotGrid.innerHTML = '<span class="text-muted small"><i class="spinner-border spinner-border-sm me-2"></i>Loading slots...</span>';
  
  try {
    const res = await fetch(`${API}/appointments/available-slots?date=${date}`);
    if (res.ok) {
        const slots = await res.json();
        if (slots.length === 0) {
            slotGrid.innerHTML = '<span class="text-danger small"><i class="bi bi-x-circle me-1"></i>No slots available on this date.</span>';
        } else {
            slotGrid.innerHTML = slots.map(time => 
                `<button type="button" class="btn btn-outline-primary btn-sm slot-btn rounded-pill px-3 py-1" onclick="selectSlot(this, '${time}')">${time}</button>`
            ).join('');
        }
    }
  } catch(e) {
    slotGrid.innerHTML = '<span class="text-danger small">Failed to load slots.</span>';
  }
}

function selectSlot(btnElement, time) {
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('active', 'btn-primary', 'text-white'));
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.add('btn-outline-primary'));
    btnElement.classList.add('active', 'btn-primary', 'text-white');
    btnElement.classList.remove('btn-outline-primary');
    document.getElementById('apptTime').value = time;
}

async function createAppointment(e) {
  e.preventDefault();
  const btn = document.getElementById('apptSubmitBtn');
  const time = document.getElementById('apptTime').value;
  const date = document.getElementById('apptDate').value;

  if (!time) {
      alert("Please select an available time slot!");
      return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Requesting...';

  try {
    const payload = {
      clientEmail: document.getElementById('apptClientEmail').value,
      type: document.getElementById('apptType').value,
      scheduledDate: date + 'T' + time + ':00',
      location: document.getElementById('apptLocation').value,
      notes: document.getElementById('apptNotes').value || null,
      status: 'Pending'
    };

    const res = await fetch(`${API}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('createApptModal')).hide();
      document.getElementById('apptForm').reset();
      document.getElementById('slotSelectionArea').style.display = 'none';
      loadAppointments();
    } else {
      alert('Failed to request appointment. Please check all fields.');
    }
  } catch (e) {
    alert('Error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Request Booking';
  }
}

async function approveAppt(id) {
    try {
      await fetch(`${API}/appointments/${id}/approve`, { method: 'PUT' });
      loadAppointments();
    } catch(e) { alert('Approval failed: ' + e.message); }
}

async function markCompleted(id) {
  try {
    // 1. Find the appointment from the loaded list
    const appt = allAppointments.find(a => a.id === id);

    // 2. Mark appointment as Completed
    await fetch(`${API}/appointments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' })
    });

    // 3. If Biometric appointment, also advance visa case → Approved
    if (appt && appt.type === 'Biometric' && appt.clientEmail) {
      const visaRes = await fetch(`${API}/visa/by-email?email=${encodeURIComponent(appt.clientEmail)}`);
      if (visaRes.ok) {
        const visaCase = await visaRes.json();
        if (visaCase && visaCase.id && visaCase.stage === 'Interview Scheduled') {
          const actor = JSON.parse(localStorage.getItem('loggedInUser') || '{}').email || 'Admin';
          await fetch(`${API}/visa/${visaCase.id}/status-update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              stage: 'Approved',
              note: 'Biometric appointment completed and verified.',
              actorEmail: actor
            })
          });
          alert('✅ Biometrics confirmed. Visa case advanced to Approved!');
        }
      }
    }

    loadAppointments();
  } catch (e) { alert('Error: ' + e.message); }
}

async function cancelAppt(id) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  try {
    await fetch(`${API}/appointments/${id}/cancel`, { method: 'DELETE' });
    loadAppointments();
  } catch (e) { alert('Error: ' + e.message); }
}

function initClientContext() {
  const userJson = localStorage.getItem("loggedInUser");
  if (userJson) {
    const user = JSON.parse(userJson);
    const emailInput = document.getElementById('apptClientEmail');
    if (emailInput && user.email) {
      emailInput.value = user.email;
      if (user.role === "CLIENT") {
        emailInput.readOnly = true;
        emailInput.classList.add("bg-light");
        emailInput.title = "Your account is automatically selected for security.";
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
    initClientContext();
});
