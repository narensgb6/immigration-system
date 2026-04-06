const API_BASE = "";

console.log("eligibility.js loaded ✅ (v3 — country-specific)");

/* ── Visa type options per country ─────────────────────────── */
const VISA_OPTIONS = {
  "Canada": [
    { value: "Express Entry", label: "Express Entry (Federal Skilled Worker)" },
    { value: "Provincial Nominee", label: "Provincial Nominee Program (PNP)" },
    { value: "Canadian Experience", label: "Canadian Experience Class (CEC)" },
  ],
  "Australia": [
    { value: "Subclass 189", label: "Subclass 189 — Independent Skilled" },
    { value: "Subclass 190", label: "Subclass 190 — State Nominated" },
    { value: "Subclass 491", label: "Subclass 491 — Regional Skilled" },
  ],
  "United Kingdom": [
    { value: "Skilled Worker", label: "Skilled Worker Visa" },
    { value: "Global Talent", label: "Global Talent Visa" },
    { value: "Health & Care", label: "Health and Care Worker Visa" },
  ],
  "USA": [
    { value: "H-1B", label: "H-1B — Specialty Occupation" },
    { value: "EB-2", label: "EB-2 — Advanced Degree Professional" },
    { value: "EB-3", label: "EB-3 — Skilled Worker / Professional" },
  ],
  "Germany": [
    { value: "EU Blue Card", label: "EU Blue Card" },
    { value: "Skilled Worker Visa", label: "Skilled Worker Visa" },
    { value: "Job Seeker Visa", label: "Job Seeker Visa" },
    { value: "Student Visa", label: "Student Visa" }
  ],
  "Japan": [
    { value: "Highly Skilled Professional", label: "Highly Skilled Professional" },
    { value: "Working Visa", label: "Working Visa" },
    { value: "General Visa (Student)", label: "General Visa (Student)" },
    { value: "Specified Skilled Worker", label: "Specified Skilled Worker" }
  ],
  "Singapore": [
    { value: "Employment Pass", label: "Employment Pass" },
    { value: "S Pass", label: "S Pass" },
    { value: "EntrePass", label: "EntrePass" },
    { value: "Student's Pass", label: "Student's Pass" }
  ],
  "United Arab Emirates": [
    { value: "Golden Visa", label: "Golden Visa" },
    { value: "Green Visa", label: "Green Visa" },
    { value: "Standard Work Visa", label: "Standard Work Visa" },
    { value: "Freelance Visa", label: "Freelance Visa" }
  ],
  "Ireland": [
    { value: "Critical Skills Employment Permit", label: "Critical Skills Employment Permit" },
    { value: "General Employment Permit", label: "General Employment Permit" },
    { value: "Study Visa", label: "Study Visa" }
  ],
  "New Zealand": [
    { value: "Skilled Migrant Category", label: "Skilled Migrant Category" },
    { value: "Essential Skills Work Visa", label: "Essential Skills Work Visa" },
    { value: "Partner of a Worker Work Visa", label: "Partner of a Worker Work Visa" }
  ],
  "South Africa": [
    { value: "Critical Skills Work Visa", label: "Critical Skills Work Visa" },
    { value: "General Work Visa", label: "General Work Visa" },
    { value: "Study Visa", label: "Study Visa" },
    { value: "Business Visa", label: "Business Visa" }
  ]
};

// COUNTRIES list is now imported from js/locations.js

const COUNTRY_FLAGS = {
  "Canada": "🇨🇦",
  "Australia": "🇦🇺",
  "United Kingdom": "🇬🇧",
  "USA": "🇺🇸",
  "Germany": "🇩🇪",
  "Japan": "🇯🇵",
  "Singapore": "🇸🇬",
  "United Arab Emirates": "🇦🇪",
  "Ireland": "🇮🇪",
  "New Zealand": "🇳🇿",
  "South Africa": "🇿🇦"
};

/* ── Dynamic visa type dropdown ────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    const countrySelect = document.getElementById("country");
    if(countrySelect) {
        COUNTRIES.forEach(c => {
            let option = document.createElement("option");
            option.value = c;
            
            // Add emoji flags to core countries
            if(c === "Canada") option.textContent = "🇨🇦 Canada — Express Entry (CRS)";
            else if(c === "Australia") option.textContent = "🇦🇺 Australia — Skilled Migration (189/190)";
            else if(c === "United Kingdom") option.textContent = "🇬🇧 United Kingdom — Skilled Worker Visa";
            else if(c === "United States of America") option.textContent = "🇺🇸 USA — H-1B / EB Category";
            else if(c === "Germany") option.textContent = "🇩🇪 Germany — Skilled Worker";
            else if(c === "Japan") option.textContent = "🇯🇵 Japan — Highly Skilled / General";
            else if(c === "Singapore") option.textContent = "🇸🇬 Singapore — Employment Pass";
            else if(c === "United Arab Emirates") option.textContent = "🇦🇪 UAE — Golden Visa";
            else if(c === "Ireland") option.textContent = "🇮🇪 Ireland — Critical Skills";
            else if(c === "New Zealand") option.textContent = "🇳🇿 New Zealand — Skilled Migrant";
            else if(c === "South Africa") option.textContent = "🇿🇦 South Africa — Critical Skills";
            else option.textContent = c;
            
            countrySelect.appendChild(option);
        });
    }
});

document.getElementById("country").addEventListener("change", function () {
  const visaSelect = document.getElementById("visaType");
  const selectedCountry = this.value;
  
  // Try exact match, then map mapping to match constant
  let lookupKey = selectedCountry;
  if(selectedCountry === "United States of America") lookupKey = "USA";
  
  const options = VISA_OPTIONS[lookupKey] || [
      { value: "General Work Visa", label: "General Work Visa" },
      { value: "Student Visa", label: "Student Visa" },
      { value: "Visitor Visa", label: "Visitor Visa" },
      { value: "Business/Invest", label: "Business/Invest" },
      { value: "Family Sponsorship", label: "Family Sponsorship" },
  ];

  if (!selectedCountry) {
    visaSelect.innerHTML = '<option value="">— Select country first —</option>';
    return;
  }

  visaSelect.innerHTML = options
    .map(o => `<option value="${o.value}">${o.label}</option>`)
    .join("");
});

/* ── Form submission ───────────────────────────────────────── */
document.getElementById("eligForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const resultEl = document.getElementById("eligResult");
  resultEl.textContent = "";

  const country = document.getElementById("country").value;
  const visaType = document.getElementById("visaType").value;
  const age = document.getElementById("age").value;
  const ielts = document.getElementById("ielts").value;
  const experience = document.getElementById("experience").value;
  const education = document.getElementById("education").value;
  const salary = document.getElementById("salary").value;
  const jobOffer = document.querySelector('input[name="jobOffer"]:checked').value;

  if (!country) {
    resultEl.innerHTML = '<div class="alert alert-warning">Please select a target country.</div>';
    return;
  }

  const btn = e.target.querySelector("button[type='submit']");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Analyzing…';

  const url = `${API_BASE}/api/eligibility/check?country=${encodeURIComponent(country)}&visaType=${encodeURIComponent(visaType)}&age=${encodeURIComponent(age)}&ielts=${encodeURIComponent(ielts)}&experience=${encodeURIComponent(experience)}&education=${encodeURIComponent(education)}&salary=${encodeURIComponent(salary)}&hasJobOffer=${encodeURIComponent(jobOffer)}`;

  try {
    const res = await fetch(url);

    if (!res.ok) {
      const text = await res.text();
      resultEl.innerHTML = `<div class="alert alert-danger">❌ Error: ${res.status} — ${text}</div>`;
      return;
    }

    const data = await res.json();
    renderScoreCard(data);
  } catch (err) {
    resultEl.innerHTML = `<div class="alert alert-danger">❌ Connection error: ${err.message}<br><small>Make sure the backend is running on port 9091.</small></div>`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-calculator me-2"></i>Calculate Eligibility Score';
  }
});

/* ── Render score card ─────────────────────────────────────── */
function renderScoreCard(data) {
  const isUSA = data.country === "USA";
  const flag = COUNTRY_FLAGS[data.country] || "🌍";

  // Score details
  let currentScore = isUSA ? (data.result === "Eligible" ? 100 : 33) : data.score;
  let passScore = data.passScore || 67; // default fallback
  let maxScore = isUSA ? 100 : Math.max(passScore * 1.3, data.score, 100);
  let reqScoreDisplay = isUSA ? "PASS" : passScore;
  let scoreDisplay = isUSA ? (data.result === "Eligible" ? "PASS" : "FAIL") : data.score;
  
  let percentage = Math.min((currentScore / maxScore) * 100, 100);
  if (isNaN(percentage)) percentage = 0;
  
  // Ring logic (dasharray = 691)
  const ringProgress = document.getElementById("scoreRingProgress");
  const ringScoreVal = document.getElementById("ringScoreVal");
  
  let offset = 691 - (691 * percentage) / 100;
  
  // Update ring visually
  if (data.result === "Eligible") {
    ringProgress.style.stroke = "url(#gradientRing)";
  } else {
    ringProgress.style.stroke = "#fb7185";
  }
  
  // Small timeout to allow CSS transition to trigger
  setTimeout(() => {
    ringProgress.style.strokeDashoffset = offset;
  }, 100);

  ringScoreVal.innerHTML = isUSA ? `${scoreDisplay}` : `${Math.round(percentage)}%<br><span style="font-size:1rem;opacity:0.7">${data.score} Points</span>`;
  
  // Update bottom text
  document.getElementById("bottomCurrentScore").textContent = isUSA ? scoreDisplay : data.score;
  document.getElementById("bottomReqScore").textContent = reqScoreDisplay;
  document.getElementById("bottomReqLabel").textContent = isUSA ? "Requirement:" : "Required Points:";
  
  // Update badge and title
  const badgeWrapper = document.getElementById("programBadgeWrapper");
  const badge = document.getElementById("programBadge");
  const resultText = document.getElementById("resultBadgeText");
  
  badge.textContent = `${flag} ${data.programName}`;
  
  if (data.result === "Eligible") {
    resultText.textContent = "ELIGIBLE";
    resultText.className = "fw-bold mt-2 mb-0 text-success";
  } else {
    resultText.textContent = "NOT ELIGIBLE";
    resultText.className = "fw-bold mt-2 mb-0 text-danger";
  }
  
  badgeWrapper.classList.remove("d-none");

  // Breakdown cards
  const breakdownContainer = document.getElementById("breakdownContainer");
  const breakdown = data.breakdown || {};
  
  // Provide icons based on labels
  const getIcon = (key) => {
    const k = key.toLowerCase();
    if (k.includes("age")) return "bi-calendar-event";
    if (k.includes("education") || k.includes("degree")) return "bi-mortarboard";
    if (k.includes("experience") || k.includes("work")) return "bi-briefcase";
    if (k.includes("language") || k.includes("ielts")) return "bi-translate";
    if (k.includes("offer") || k.includes("sponsor")) return "bi-file-earmark-check";
    return "bi-check2-circle";
  };

  let htmlElements = [];
  let index = 1;
  
  for (const [key, val] of Object.entries(breakdown)) {
    const displayVal = isUSA ? (val === 1 ? "✅ Met" : "❌ Not Met") : `+${val} Points`;
    const iconClass = getIcon(key);
    
    htmlElements.push(`
      <div class="el-bd-card">
        <div class="el-bd-num">${index}</div>
        <div class="el-bd-info">
          <div class="el-bd-label">${key}</div>
          <div class="el-bd-points">${displayVal}</div>
        </div>
        <div class="el-bd-icon"><i class="bi ${iconClass}"></i></div>
      </div>
    `);
    index++;
  }
  
  if (htmlElements.length === 0) {
    htmlElements.push(`<div class="text-muted text-center p-3">No breakdown available.</div>`);
  }

  breakdownContainer.innerHTML = htmlElements.join("");

  // End button state gracefully
  const btn = document.querySelector("#eligForm button[type='submit']");
  if(btn) {
    btn.disabled = false;
    btn.type = "button"; // 🔀 Switch to button type so it doesn't trigger form submit again
    btn.innerHTML = 'SAVE & CONTINUE <i class="bi bi-arrow-right"></i>';
    
    // Attach one-time listener for the actual application
    btn.onclick = async (e) => {
        e.preventDefault();
        if (data.result !== "Eligible") {
            window.location.href = "client-portal.html";
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Applying...';
        
        const userJson = localStorage.getItem("loggedInUser");
        if (!userJson) {
            alert("Session expired. Please log in again.");
            window.location.href = "login.html";
            return;
        }
        const user = JSON.parse(userJson);

        const applicationData = {
            fullName: user.name,
            passport: "TBC-UPDATE-IN-PORTAL",
            country: data.country,
            visaStream: data.programName,
            clientEmail: user.email,
            vfsCenter: "To be selected"
        };

        try {
            const applyRes = await fetch(`${API_BASE}/api/visa/apply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(applicationData)
            });

            if (applyRes.ok) {
                // Success! Redirect to see the status
                window.location.href = "client-portal.html";
            } else {
                alert("Failed to create visa application. Please try again.");
                btn.disabled = false;
                btn.innerHTML = 'SAVE & CONTINUE <i class="bi bi-arrow-right"></i>';
            }
        } catch (err) {
            console.error("Application Error:", err);
            window.location.href = "client-portal.html"; // Redirect anyway as fallback
        }
    };
  }

  // Scroll gracefully
  document.querySelector(".el-ring-container").scrollIntoView({ behavior: "smooth", block: "center" });
}
