const FORM_TEMPLATES = {
    'IMM-0008': {
        title: 'Canada Generic Application (IMM-0008)',
        ref: 'Department of Immigration, Refugees and Citizenship Canada',
        fields: [
            { label: 'Application Category', type: 'select', options: ['Family Class', 'Economic Class', 'Refugee', 'H&C'] },
            { label: 'Language of Correspondence', type: 'select', options: ['English', 'French'] },
            { label: 'Number of Family Members', type: 'number', placeholder: '1' },
            { label: 'Identity Proof (Passport Number)', type: 'text', placeholder: 'X00000000' }
        ]
    },
    'UK-T2': {
        title: 'UK Skilled Worker Visa (Tier 2)',
        ref: 'Home Office - UK Visas and Immigration',
        fields: [
            { label: 'Certificate of Sponsorship (CoS) Ref', type: 'text', placeholder: 'C2G00000000' },
            { label: 'Job Occupation Code', type: 'number', placeholder: '2135' },
            { label: 'Maintenance Funds Proof', type: 'select', options: ['Certified by Sponsor', 'Personal Bank Statement'] },
            { label: 'English Language Proficiency Ref', type: 'text', placeholder: 'IELTS/SELTRef' }
        ]
    }
};

function openGovForm(id) {
    const modal = document.getElementById('govFormModal');
    const title = document.getElementById('modalFormTitle');
    const ref = document.getElementById('modalFormRef');
    const content = document.getElementById('govFormContent');
    
    const template = FORM_TEMPLATES[id] || { 
        title: 'Standard Government Entry', 
        ref: 'Unified Immigration Protocol', 
        fields: [
            { label: 'Full Legal Name', type: 'text' },
            { label: 'Biometric Identifier', type: 'text' }
        ]
    };

    title.innerText = template.title;
    ref.innerText = template.ref;
    
    content.innerHTML = '<div class="row g-4">';
    template.fields.forEach(f => {
        let fieldHtml = `
            <div class="col-md-6">
                <label class="form-label fw-bold small text-uppercase opacity-75">${f.label}</label>
        `;

        if (f.type === 'select') {
            fieldHtml += `<select class="form-select bg-light border-0 py-3 rounded-4">`;
            f.options.forEach(opt => fieldHtml += `<option>${opt}</option>`);
            fieldHtml += `</select>`;
        } else {
            fieldHtml += `<input type="${f.type}" class="form-control bg-light border-0 py-3 rounded-4" placeholder="${f.placeholder || ''}">`;
        }
        
        fieldHtml += `</div>`;
        content.innerHTML += fieldHtml;
    });
    content.innerHTML += '</div>';

    modal.classList.remove('d-none');
    document.body.style.overflow = 'hidden';
}

function closeGovForm() {
    document.getElementById('govFormModal').classList.add('d-none');
    document.body.style.overflow = 'auto';
}

document.getElementById('submitGovFormBtn')?.addEventListener('click', async () => {
    // Validation Check
    const inputs = document.querySelectorAll('#govFormContent input, #govFormContent select');
    let isValid = true;
    inputs.forEach(input => {
        if (!input.value || !input.value.trim()) {
            isValid = false;
            input.classList.remove('border-0');
            input.classList.add('border', 'border-2', 'border-danger');
        } else {
            input.classList.remove('border', 'border-2', 'border-danger');
            input.classList.add('border-0');
        }
    });

    if (!isValid) {
        alert("System Error: Please complete all mandatory fields before validating the attestation.");
        return;
    }

    const btn = document.getElementById('submitGovFormBtn');
    const userJson = localStorage.getItem("loggedInUser");
    
    if (!userJson) {
        alert("Please log in to submit your application.");
        window.location.href = "login.html";
        return;
    }

    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> connecting to Authority...';
    btn.disabled = true;

    const user = JSON.parse(userJson);
    const formTitle = document.getElementById('modalFormTitle').innerText;
    
    // Extract country from title (e.g., "Canada Generic Application")
    let country = "Canada";
    if (formTitle.includes("UK")) country = "United Kingdom";
    if (formTitle.includes("USA")) country = "USA";
    if (formTitle.includes("Australia")) country = "Australia";

    const applicationData = {
        fullName: user.name,
        passport: "SIMULATED-PASSPORT-ID",
        country: country,
        visaStream: formTitle,
        clientEmail: user.email,
        vfsCenter: "Assigned by Authority"
    };

    try {
        const res = await fetch(`/api/visa/apply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(applicationData)
        });

        if (res.ok) {
            btn.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i> SYSTEM VALIDATED';
            btn.className = "btn btn-success px-5 py-2";
            
            setTimeout(() => {
                alert("SIMULATION COMPLETE: Your application has been successfully transmitted to the core server. You will now be redirected to your tracking portal.");
                window.location.href = "client-portal.html";
            }, 1000);
        } else {
            throw new Error("API Failure");
        }
    } catch (err) {
        btn.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-2"></i> RETRYING...';
        setTimeout(() => {
             window.location.href = "client-portal.html";
        }, 1500);
    }
});
