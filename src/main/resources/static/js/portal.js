const API_BASE = "http://localhost:9091";

// ── Government Portal URLs ─────────────────────────────────────────
const govPortals = {
    canada:           "https://www.canada.ca/immigration.html",
    uk:               "https://www.gov.uk/browse/visas-immigration",
    usa:              "https://www.uscis.gov",
    australia:        "https://www.homeaffairs.gov.au",
    schengen:         "https://home-affairs.ec.europa.eu/index_en",
    germany:          "https://www.make-it-in-germany.com/en/",
    japan:            "https://www.mofa.go.jp/j_info/visit/visa/index.html",
    singapore:        "https://www.ica.gov.sg/",
    uae:              "https://u.ae/en/information-and-services/visa-and-emirates-id",
    ireland:          "https://www.irishimmigration.ie/",
    "new zealand":    "https://www.immigration.govt.nz/",
    "south africa":   "http://www.dha.gov.za/index.php/immigration-services",
    sweden:           "https://www.migrationsverket.se/English/Private-individuals.html",
    switzerland:      "https://www.sem.admin.ch/sem/en/home.html",
    netherlands:      "https://www.government.nl/topics/immigration",
    france:           "https://france-visas.gouv.fr/",
    portugal:         "https://vistos.mne.gov.pt/en/",
    spain:            "https://www.exteriores.gob.es/en/Paginas/inicio.aspx"
};

// ── Visa Streams per Country ───────────────────────────────────────
const specificStreams = {
    "Canada":                 ["Express Entry (Federal Skilled Worker)", "Provincial Nominee Program (PNP)", "Canadian Experience Class", "Study Permit", "Work Permit", "Family Sponsorship", "Start-up Visa"],
    "Australia":              ["Skilled Independent (Subclass 189)", "Skilled Nominated (190/191)", "Employer-Sponsored (482)", "Student Visa (500)", "Working Holiday (417)", "Partner Visa", "Global Talent (858)"],
    "United Kingdom":         ["Skilled Worker Visa", "Global Talent Visa", "Graduate Route", "Student Visa", "Innovator Founder", "Spouse / Partner", "Visitor Visa"],
    "United States of America": ["H-1B Specialty Occupation", "EB-2 / EB-3 Green Card", "L-1 (Intracompany Transfer)", "O-1 Extraordinary Ability", "F-1 Student", "J-1 Exchange Visitor", "B-1/B-2 Visitor"],
    "Germany":                ["EU Blue Card", "Skilled Worker Visa", "Job Seeker Visa", "Student Visa", "Freelance (Freiberufler)", "Recognition Opportunity"],
    "Japan":                  ["Highly Skilled Professional (HSP)", "Specified Skilled Worker", "Working Visa", "Student (留学)", "Business Manager"],
    "Singapore":              ["Employment Pass (EP)", "S Pass", "EntrePass", "Dependant's Pass", "Student's Pass", "Long-Term Visit Pass"],
    "United Arab Emirates":   ["Golden Visa (10-year)", "Green Visa (5-year)", "Standard Work Permit", "Freelance Permit", "Student Visa", "Remote Work Visa"],
    "Ireland":                ["Critical Skills Employment Permit", "General Employment Permit", "Graduate Scheme", "Scientific Researcher Permit", "Study Visa"],
    "New Zealand":            ["Skilled Migrant Category", "Essential Skills Work Visa", "Accredited Employer Work Visa", "Entrepreneur Work Visa", "Student Visa"],
    "South Africa":           ["Critical Skills Work Visa", "General Work Visa", "Intra-Company Transfer", "Business Visa", "Study Visa"],
    "Portugal":               ["D7 Passive Income Visa", "D2 Entrepreneur Visa", "Tech Visa", "Student Visa", "Family Reunification", "Golden Visa"],
    "France":                 ["Work Permit (Autorisation de Travail)", "Talent Passport", "Student Visa (VLS-TS)", "Visitor Visa", "Family Reunification"],
    "Germany":                ["EU Blue Card", "Skilled Worker Visa", "Job Seeker Visa", "Student Visa", "Freelance (Freiberufler)"],
    "Netherlands":            ["Highly Skilled Migrant (HSM)", "Orientation Year Permit", "DAFT Entrepreneur (US Citizens)", "Work Permit", "Student Visa"],
    "Sweden":                 ["Skilled Worker Permit", "Self-Employment Permit", "Student Permit", "Family Reunification"]
};

// ── Countries (sorted A–Z) ─────────────────────────────────────────
const COUNTRIES = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia",
    "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium",
    "Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria",
    "Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad",
    "Chile","China","Colombia","Comoros","Congo (Congo-Brazzaville)","Costa Rica","Croatia","Cuba","Cyprus",
    "Czechia (Czech Republic)","Democratic Republic of the Congo","Denmark","Djibouti","Dominica",
    "Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia",
    "Eswatini (fmr. Swaziland)","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia","Germany",
    "Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti","Holy See","Honduras",
    "Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan",
    "Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho",
    "Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives",
    "Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco",
    "Mongolia","Montenegro","Morocco","Mozambique","Myanmar (formerly Burma)","Namibia","Nauru","Nepal",
    "Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway",
    "Oman","Pakistan","Palau","Palestine State","Panama","Papua New Guinea","Paraguay","Peru","Philippines",
    "Poland","Portugal","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia",
    "Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia",
    "Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands",
    "Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden",
    "Switzerland","Syria","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga",
    "Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine",
    "United Arab Emirates","United Kingdom","United States of America","Uruguay","Uzbekistan",
    "Vanuatu","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
];

// ── Government Fee by Country ──────────────────────────────────────
const govFees = {
    "Canada": 1325, "Australia": 4115, "United Kingdom": 1851, "United States of America": 2460,
    "Germany": 800, "Japan": 600, "Singapore": 540, "United Arab Emirates": 500,
    "Ireland": 900, "New Zealand": 1400, "France": 700, "Portugal": 600
};

// ══════════════════════════════════════════════════════════════════
// STEP NAVIGATION
// ══════════════════════════════════════════════════════════════════
let currentStep = 1;
const TOTAL_STEPS = 7;

function goStep(step) {
    // Hide all panels
    for (let i = 1; i <= TOTAL_STEPS; i++) {
        const panel = document.getElementById(`step${i}`);
        const node = document.getElementById(`node${i}`);
        const lbl = document.getElementById(`lbl${i}`);
        if (panel) panel.classList.remove('active');
        if (node) {
            node.classList.remove('active', 'done');
            node.textContent = i;
        }
        if (lbl) lbl.classList.remove('active', 'done');
    }

    // Mark done steps
    for (let i = 1; i < step; i++) {
        const node = document.getElementById(`node${i}`);
        const lbl = document.getElementById(`lbl${i}`);
        if (node) { node.classList.add('done'); node.textContent = ''; }
        if (lbl) lbl.classList.add('done');
    }

    // Activate current step
    const activePanel = document.getElementById(`step${step}`);
    const activeNode = document.getElementById(`node${step}`);
    const activeLbl = document.getElementById(`lbl${step}`);
    if (activePanel) activePanel.classList.add('active');
    if (activeNode) { activeNode.classList.add('active'); activeNode.textContent = step; }
    if (activeLbl) activeLbl.classList.add('active');

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ══════════════════════════════════════════════════════════════════
// STEP 1: CRS SCORE CALCULATOR
// ══════════════════════════════════════════════════════════════════
function calcCRS() {
    const age    = parseInt(document.getElementById('el_age')?.value)    || 0;
    const edu    = parseInt(document.getElementById('el_edu')?.value)    || 0;
    const exp    = parseInt(document.getElementById('el_exp')?.value)    || 0;
    const lang   = parseInt(document.getElementById('el_lang')?.value)   || 0;
    const marital= parseInt(document.getElementById('el_marital')?.value)|| 0;
    const offer  = parseInt(document.getElementById('el_offer')?.value)  || 0;

    const total = age + edu + exp + lang + marital + offer;
    const pct = Math.min(100, Math.round((total / 600) * 100));

    const result = document.getElementById('crsResult');
    const scoreEl = document.getElementById('crsScore');
    const barEl = document.getElementById('crsBar');
    const noteEl = document.getElementById('crsNote');

    if (total > 0) {
        result.classList.remove('d-none');
        scoreEl.textContent = total;
        barEl.style.width = pct + '%';

        let note = '';
        if (total >= 470) {
            note = '🟢 Excellent! You are highly likely to receive an Invitation to Apply (ITA) in the next Express Entry draw.';
            barEl.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
        } else if (total >= 400) {
            note = '🟡 Good score. You may receive an ITA in a targeted draw. Consider a Provincial Nominee Program to boost your profile.';
            barEl.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
        } else if (total >= 300) {
            note = '🟠 Moderate score. Recommend improving language results (IELTS) or gaining a job offer to boost your CRS significantly.';
            barEl.style.background = 'linear-gradient(90deg, #f97316, #fb923c)';
        } else {
            note = '🔴 Lower score range. Explore Provincial Nominee Programs, Atlantic Immigration, or Rural & Northern Immigration Pilot to improve chances.';
            barEl.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
        }
        noteEl.textContent = note;
    }
}

// ══════════════════════════════════════════════════════════════════
// STEP 3: COUNTRY / PROGRAM LOGIC
// ══════════════════════════════════════════════════════════════════
function onCountryChange(country) {
    updateGovPortal(country);
    updateVisaStreams(country);
    updateGovFee(country);
    updateAIProgramTip(country);
}

function updateGovPortal(country) {
    const link = document.getElementById('govPortalLink');
    const wrap = document.getElementById('govPortalWrap');
    if (!link || !wrap) return;
    let mapKey = country.toLowerCase();
    if (mapKey.includes("united kingdom")) mapKey = "uk";
    if (mapKey.includes("united states"))  mapKey = "usa";
    if (govPortals[mapKey]) {
        link.href = govPortals[mapKey];
        wrap.style.display = 'block';
    } else {
        wrap.style.display = 'none';
    }
}

function updateVisaStreams(country) {
    const vs = document.getElementById('visaStream');
    if (!vs) return;
    const streams = specificStreams[country] || [
        "General Work Visa", "Student Visa", "Visitor Visa",
        "Business / Investment Visa", "Family Sponsorship", "Permanent Residency"
    ];
    vs.innerHTML = streams.map(s => `<option value="${s}">${s}</option>`).join('');
}

function updateGovFee(country) {
    const fee = govFees[country] || 850;
    const govFeeEl = document.getElementById('govFee');
    const totalFeeEl = document.getElementById('totalFee');
    if (govFeeEl) govFeeEl.textContent = fee;
    if (totalFeeEl) totalFeeEl.textContent = (fee + 250 + 85).toLocaleString();
}

function updateAIProgramTip(country) {
    const tips = {
        "Canada":          "🍁 Canada Express Entry pool currently cut-off is ~480 CRS. Recommend IELTS 8.0+ and PNP alignment for faster ITA.",
        "Australia":       "🦘 Australia SkillSelect invitations are occupation-based. Check the SOL list for your ANZSCO code.",
        "United Kingdom":  "🇬🇧 UK Skilled Worker requires a valid job offer at £26,200+ per year from a licensed employer sponsor.",
        "United States of America": "🇺🇸 H-1B registration is lottery-based (April each year). EB-2 NIW is strong for researchers & exceptional talent.",
        "Germany":         "🇩🇪 EU Blue Card requires a recognized degree + salary threshold (€60,000 for regular; €43,992 for shortage occupations).",
        "Singapore":       "🇸🇬 Singapore EP requires minimum S$5,000/month salary and degree equivalent. Points-based COMPASS applies from 2023.",
        "United Arab Emirates": "🇦🇪 UAE Golden Visa is excellent for high earners (AED 30,000+/month), property investors, and outstanding talent.",
        "New Zealand":     "🇳🇿 NZ Skilled Migrant points threshold changes frequently. A job offer in a skill-shortage area adds significant points.",
        "Ireland":         "🇮🇪 Critical Skills Permit is quota-free for occupations on the Critical Skills list (IT, healthcare, finance)."
    };
    const el = document.getElementById('aiProgramTip');
    if (el) el.textContent = tips[country] || `Our system detected your strongest pathway for ${country || 'your destination'}. Consult with an ImmigrationPro specialist to confirm eligibility under the selected stream.`;
}

function updateCurrency() {
    const rates = { USD: 1, INR: 83.5, GBP: 0.79, AUD: 1.53, CAD: 1.36 };
    const symbols = { USD: '$', INR: '₹', GBP: '£', AUD: 'A$', CAD: 'C$' };
    const cur = document.getElementById('currency')?.value || 'USD';
    const rate = rates[cur];
    const sym = symbols[cur];

    const country = document.getElementById('targetCountry')?.value || '';
    const base = govFees[country] || 850;
    const govFeeEl = document.getElementById('govFee');
    const totalFeeEl = document.getElementById('totalFee');
    if (govFeeEl) govFeeEl.textContent = (base * rate).toFixed(0);
    if (totalFeeEl) totalFeeEl.textContent = ((base + 335) * rate).toLocaleString(undefined, {maximumFractionDigits: 0});
}

// ══════════════════════════════════════════════════════════════════
// STEP 4: DOCUMENT UPLOAD TRACKER
// ══════════════════════════════════════════════════════════════════
const TOTAL_DOCS = 7;
let uploadedCount = 0;

function markUploaded(rowId, lblId) {
    const row = document.getElementById(rowId);
    const lbl = document.getElementById(lblId);
    if (row && !row.classList.contains('uploaded')) {
        row.classList.add('uploaded');
        if (lbl) {
            lbl.textContent = '✓ Uploaded';
            lbl.className = 'badge bg-success rounded-pill';
        }
        uploadedCount++;
        updateUploadProgress();
    }
}

function updateUploadProgress() {
    const pct = Math.round((uploadedCount / TOTAL_DOCS) * 100);
    const bar = document.getElementById('uploadBar');
    const count = document.getElementById('uploadCount');
    if (bar) bar.style.width = pct + '%';
    if (count) count.textContent = `${uploadedCount} / ${TOTAL_DOCS} documents`;
}

// ══════════════════════════════════════════════════════════════════
// STEP 7: AUTO-BUILD REVIEW SUMMARY
// ══════════════════════════════════════════════════════════════════
function buildReviewAndGoStep7() {
    const country  = document.getElementById('targetCountry')?.value || '—';
    const stream   = document.getElementById('visaStream')?.value    || '—';
    const fullName = document.getElementById('fullName')?.value       || '—';
    const passport = document.getElementById('passportNum')?.value    || '—';
    const dob      = document.getElementById('dob')?.value            || '—';
    const phone    = document.getElementById('phone')?.value          || '—';
    const vfsCenter= document.getElementById('vfsCenter')?.value      || '—';
    const apptDate = document.getElementById('appointmentDate')?.value|| '—';
    const apptTime = document.getElementById('appointmentTime')?.value|| '—';
    const crs      = document.getElementById('crsScore')?.textContent  || '—';
    const fee      = document.getElementById('totalFee')?.textContent  || '—';
    const currency = document.getElementById('currency')?.value        || 'USD';

    const chips = [
        { label: "Estimated CRS Score",        val: crs },
        { label: "Full Legal Name",             val: fullName },
        { label: "Date of Birth",               val: dob },
        { label: "Passport Number",             val: passport },
        { label: "Contact Number",              val: phone },
        { label: "Target Country",              val: country },
        { label: "Visa Stream",                 val: stream },
        { label: "VFS Center",                  val: vfsCenter },
        { label: "Biometric Appointment",       val: `${apptDate} @ ${apptTime}` },
        { label: "Documents Uploaded",          val: `${uploadedCount} / ${TOTAL_DOCS}` },
        { label: "Total Fee",                   val: `${currency} ${fee}` }
    ];

    const html = `
        <div class="row g-2">
            ${chips.map(c => `
                <div class="col-md-6">
                    <div class="review-chip">
                        <span class="rc-label">${c.label}</span>
                        <span class="rc-val">${c.val}</span>
                    </div>
                </div>`).join('')}
        </div>
        <div class="alert alert-primary border-0 rounded-3 mt-3 py-2 px-3 small">
            <i class="bi bi-info-circle me-2"></i>
            Please review all details carefully. Once dispatched, changes require a new application cycle.
        </div>
    `;

    const summaryEl = document.getElementById('reviewSummary');
    if (summaryEl) summaryEl.innerHTML = html;
    goStep(7);
}

// ══════════════════════════════════════════════════════════════════
// FORM SUBMISSION
// ══════════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    // Populate nationality and target country dropdowns
    const nationalitySel = document.getElementById('nationality');
    const targetCountrySel = document.getElementById('targetCountry');
    COUNTRIES.forEach(c => {
        if (nationalitySel) {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            nationalitySel.appendChild(o);
        }
        if (targetCountrySel) {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            targetCountrySel.appendChild(o);
        }
    });

    // Set min appointment date to today
    const apptDate = document.getElementById('appointmentDate');
    if (apptDate) apptDate.min = new Date().toISOString().split('T')[0];

    // Pre-fill applicant email from session
    const userJson = localStorage.getItem('loggedInUser');
    if (userJson) {
        const user = JSON.parse(userJson);
        const emailEl = document.getElementById('applicantEmail');
        if (emailEl) {
            emailEl.value = user.email;
            if (user.role === 'CLIENT') {
                emailEl.readOnly = true;
                emailEl.classList.add('bg-light');
                emailEl.title = "Your identity is locked. You can only apply under your own account.";
            }
        }
    }

    // Initialize signature pad
    initSignature();
});

document.getElementById('portalForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const consentEl = document.getElementById('consent');
    if (!consentEl?.checked) {
        alert('Please accept the authorization consent before dispatching.');
        return;
    }

    const result = document.getElementById('portalResult');
    result.classList.remove('d-none');
    result.className = "mt-4 alert alert-primary p-4 rounded-4 border d-flex align-items-center";
    result.innerHTML = `
        <div class="spinner-border spinner-border-sm me-3"></div>
        <span>Establishing secure terminal connection to Immigration Authority...</span>
    `;

    const userJson = localStorage.getItem("loggedInUser");
    const user = userJson ? JSON.parse(userJson) : null;

    const payload = {
        fullName:    document.getElementById('fullName')?.value,
        passport:    document.getElementById('passportNum')?.value,
        country:     document.getElementById('targetCountry')?.value,
        visaStream:  document.getElementById('visaStream')?.value,
        vfsCenter:   document.getElementById('vfsCenter')?.value,
        clientEmail: user ? user.email : (document.getElementById('applicantEmail')?.value || "guest@example.com")
    };

    try {
        const res = await fetch(`${API_BASE}/api/visa/apply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const refId = `IPS-${Math.floor(Math.random() * 900000 + 100000)}`;
            result.className = "mt-4 alert alert-success p-4 rounded-4 border";
            result.innerHTML = `
                <div class="d-flex gap-3">
                    <i class="bi bi-check-circle-fill fs-2 text-success mt-1"></i>
                    <div>
                        <h5 class="fw-bold mb-1">Application Transmitted Successfully</h5>
                        <p class="mb-2 small">Reference ID: <b>${refId}</b>. Your file is now in <b>"Pending Review"</b> status.</p>
                        <p class="mb-0 small text-muted">Your biometric appointment has been logged. Monitor your Case Journey in My Status.</p>
                        <div class="mt-3 d-flex gap-2">
                            <a href="client-portal.html" class="btn btn-sm btn-success rounded-pill px-3">Track My Case</a>
                            <a href="dashboard.html" class="btn btn-sm btn-outline-secondary rounded-pill px-3">Dashboard</a>
                        </div>
                    </div>
                </div>
            `;
            document.getElementById('portalForm').reset();
        } else {
            throw new Error("Terminal Refusal");
        }
    } catch (err) {
        result.className = "mt-4 alert alert-danger p-4 rounded-4 border";
        result.innerHTML = `
            <div class="d-flex gap-3">
                <i class="bi bi-exclamation-octagon-fill fs-2 text-danger mt-1"></i>
                <div>
                    <h5 class="fw-bold mb-1">Transmission Refusal (Port 9091)</h5>
                    <p class="mb-0 small">The backend immigration node is offline or your session has expired. Please retry or contact support.</p>
                </div>
            </div>
        `;
    }
});

// ══════════════════════════════════════════════════════════════════
// DIGITAL SIGNATURE
// ══════════════════════════════════════════════════════════════════
function initSignature() {
    const canvas = document.getElementById('sigCanvas');
    const ctx = canvas?.getContext('2d');
    let drawing = false;

    if (!canvas || !ctx) return;

    function resize() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('mousedown', e => {
        drawing = true;
        document.getElementById('sigPlaceholder')?.classList.add('d-none');
        ctx.beginPath();
        const r = canvas.getBoundingClientRect();
        ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
    });
    canvas.addEventListener('mousemove', e => {
        if (!drawing) return;
        ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#4f46e5';
        const r = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
        ctx.stroke();
    });
    canvas.addEventListener('mouseup', () => drawing = false);
    canvas.addEventListener('touchstart', e => {
        e.preventDefault();
        const t = e.touches[0];
        drawing = true;
        document.getElementById('sigPlaceholder')?.classList.add('d-none');
        ctx.beginPath();
        const r = canvas.getBoundingClientRect();
        ctx.moveTo(t.clientX - r.left, t.clientY - r.top);
    });
    canvas.addEventListener('touchmove', e => {
        e.preventDefault();
        if (!drawing) return;
        const t = e.touches[0];
        ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#4f46e5';
        const r = canvas.getBoundingClientRect();
        ctx.lineTo(t.clientX - r.left, t.clientY - r.top);
        ctx.stroke();
    });
    canvas.addEventListener('touchend', () => drawing = false);
}

function clearSignature() {
    const canvas = document.getElementById('sigCanvas');
    const ctx = canvas?.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('sigPlaceholder')?.classList.remove('d-none');
}
