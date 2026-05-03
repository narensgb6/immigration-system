const API_BASE = "";

document.addEventListener("DOMContentLoaded", () => {
    initManualMode();
});

function initManualMode() {
    const clientIdInput = document.getElementById("clientId");
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) return;

    const loggedInUser = JSON.parse(userJson);
    const hint = document.getElementById("loginStatusHint");
    if (hint) hint.textContent = `Session: ${loggedInUser.email}`;

    // Pre-fill if CLIENT
    if (loggedInUser.role === "CLIENT") {
        clientIdInput.value = loggedInUser.email;
        loadClientDocuments(loggedInUser.email);
    }

    // Load docs when admin types an email
    clientIdInput.addEventListener("blur", () => {
        if (clientIdInput.value.trim()) {
            loadClientDocuments(clientIdInput.value.trim());
        }
    });
}

function loadClientDocuments(email) {
    const preview = document.getElementById("clientVaultPreview");
    const body = document.getElementById("clientVaultBody");
    const nameLabel = document.getElementById("displayClientName");
    const emailLabel = document.getElementById("displayClientEmail");
    const activeInfo = document.getElementById("activeClientInfo");
    
    if (!preview || !body) return;

    fetch(`${API_BASE}/api/documents/my?email=${encodeURIComponent(email)}`)
        .then(res => {
            if(!res.ok) throw new Error("Not found");
            return res.json();
        })
        .then(docs => {
            activeInfo.classList.remove("d-none");
            nameLabel.textContent = email.split('@')[0];
            emailLabel.textContent = email;

            if (docs.length === 0) {
                body.innerHTML = '<tr><td colspan="3" class="text-center text-muted small py-3">No documents in vault.</td></tr>';
            } else {
                body.innerHTML = docs.map(d => `
                    <tr>
                        <td><span class="badge bg-secondary">${d.documentType}</span></td>
                        <td class="small fw-bold">${d.fileName}</td>
                        <td class="small text-muted">${new Date(d.uploadTimestamp).toLocaleDateString()}</td>
                    </tr>
                `).join('');
            }
            preview.classList.remove("d-none");
        })
        .catch(err => {
            activeInfo.classList.add("d-none");
            preview.classList.add("d-none");
        });
}

document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const clientId = document.getElementById("clientId").value;
  const docType = document.getElementById("documentType").value;
  const fileInput = document.getElementById("file");
  const resultDiv = document.getElementById("result");
  const progressContainer = document.getElementById("uploadProgressContainer");
  const progressBar = document.getElementById("uploadBar");
  const progressVal = document.getElementById("progressVal");

  if (!clientId) {
    alert("Please enter a Client ID or Email.");
    return;
  }

  if (fileInput.files.length === 0) {
    alert("Please select a file.");
    return;
  }

  const formData = new FormData();
  formData.append("clientId", clientId);
  formData.append("documentType", docType);
  formData.append("file", fileInput.files[0]);

  // UI Reset
  resultDiv.classList.add("d-none");
  progressContainer.classList.remove("d-none");
  progressBar.style.width = "0%";
  progressVal.innerText = "0%";

  try {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/api/documents/upload`, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        progressBar.style.width = percent + "%";
        progressVal.innerText = percent + "%";
      }
    };

    xhr.onload = () => {
      progressContainer.classList.add("d-none");
      resultDiv.classList.remove("d-none");
      
      if (xhr.status >= 200 && xhr.status < 300) {
        resultDiv.className = "result-box mt-4 p-3 rounded-4 border alert alert-success fade-in";
        resultDiv.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i> Document manually archived successfully. Client: ${clientId}`;
        
        document.getElementById("uploadForm").reset();
        document.getElementById("fileInfo").classList.add("d-none");
        
        localStorage.setItem("paymentClientEmail", clientId);
        
        const proceedBtn = document.createElement("a");
        proceedBtn.href = "payment.html";
        proceedBtn.className = "btn btn-success w-100 py-3 mt-3 fs-5 fw-bold shadow-sm fade-in";
        proceedBtn.innerHTML = '<i class="bi bi-credit-card-2-back me-2"></i> Proceed to Secure Payment';
        resultDiv.appendChild(proceedBtn);

      } else {
        console.error("Server Error:", xhr.status, xhr.statusText, xhr.responseText);
        resultDiv.className = "result-box mt-4 p-3 rounded-4 border alert alert-danger shake";
        if (xhr.responseText && xhr.responseText.toLowerCase().includes("not found")) {
             resultDiv.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i> Client Account Not Found. <a href="register.html" class="fw-bold text-danger text-decoration-underline ms-2">Create New Client ID</a>`;
        } else {
             resultDiv.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i> Error: ${xhr.responseText || 'Verification failed'}`;
        }
      }
    };

    xhr.onerror = () => {
      progressContainer.classList.add("d-none");
      resultDiv.classList.remove("d-none");
      resultDiv.className = "result-box mt-4 p-3 rounded-4 border alert alert-danger shake";
      resultDiv.innerHTML = `❌ Network Error: Infrastructure unreachable.`;
    };

    xhr.send(formData);

  } catch (err) {
    console.error("Upload Error:", err);
  }
});
