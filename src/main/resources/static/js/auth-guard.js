function setupNavbarUI() {
    const userJson = localStorage.getItem("loggedInUser");
    const guestDiv = document.getElementById("authGuest");
    const userDiv = document.getElementById("authUser");
    const userEmailSpan = document.getElementById("navUserEmail");

    if (userJson) {
        const user = JSON.parse(userJson);
        if (guestDiv) guestDiv.style.setProperty('display', 'none', 'important');
        if (userDiv) userDiv.style.setProperty('display', 'block', 'important');
        if (userEmailSpan) userEmailSpan.innerText = user.email;

        // Redirect Dashboard Link based on role
        const dashLink = document.getElementById("dashboardLink");
        if (dashLink) {
            dashLink.href = (user.role === "ADMIN" || user.role === "REVIEWER") ? "dashboard.html" : "client-dashboard.html";
        }
    } else {
        if (guestDiv) guestDiv.style.setProperty('display', 'flex', 'important');
        if (userDiv) userDiv.style.setProperty('display', 'none', 'important');
    }

    // Highlight active sidebar item
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-sidebar-item').forEach(item => {
        if (item.getAttribute('href') === currentPath) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });


    // Initialize Theme
    const savedTheme = localStorage.getItem('platformTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Global Search Shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            toggleGlobalSearch();
        }
        if (e.key === 'Escape') {
            closeGlobalSearch();
        }
    });

    // Initialize Sidebar State
    const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    if (isCollapsed) {
       const sidebar = document.getElementById('sidebarNav');
       const mainContent = document.querySelector('.main-content-shifted');
       if (sidebar) sidebar.classList.add('collapsed');
       if (mainContent) mainContent.classList.add('collapsed');
    }

    // Wire up search input AFTER navbar HTML is in the DOM
    const searchInput = document.getElementById('globalSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', _handleSearchInput);
    }

    // Close search when clicking the backdrop
    const searchOverlay = document.getElementById('searchOverlay');
    if (searchOverlay) {
        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) closeGlobalSearch();
        });
    }
}

function handleLogout() {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

function togglePlatformTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('platformTheme', newTheme);
}

function toggleGlobalSearch() {
    const overlay = document.getElementById('searchOverlay');
    overlay.classList.toggle('d-none');
    if (!overlay.classList.contains('d-none')) {
        document.getElementById('globalSearchInput').focus();
    }
}

function closeGlobalSearch() {
    document.getElementById('searchOverlay').classList.add('d-none');
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebarNav');
    const mainContent = document.querySelector('.main-content-shifted');
    
    if (!sidebar) return;
    
    sidebar.classList.toggle('collapsed');
    if (mainContent) mainContent.classList.toggle('collapsed');
    
    // Save preference
    localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
}

// Internal search engine handler (called after navbar is in DOM)
function _handleSearchInput(e) {
    const query = e.target.value.toLowerCase();
    const results = document.getElementById('searchResults');
    const list = document.getElementById('searchList');

    if (query.length < 2) {
        results.classList.add('d-none');
        return;
    }

    const pages = [
        { name: 'Dashboard', url: 'dashboard.html', icon: 'bi-speedometer2', roles: ['ADMIN', 'REVIEWER'] },
        { name: 'Client Dashboard', url: 'client-dashboard.html', icon: 'bi-person-workspace', roles: ['CLIENT'] },
        { name: 'Official Hub (Government)', url: 'forms.html', icon: 'bi-bank', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Eligibility AI', url: 'eligibility.html', icon: 'bi-cpu', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Document Vault', url: 'upload.html', icon: 'bi-shield-lock', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Appointments', url: 'appointments.html', icon: 'bi-calendar-check', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Visa Hub', url: 'visa-info.html', icon: 'bi-journal-bookmark', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Forms', url: 'forms.html', icon: 'bi-file-earmark-text', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Analytics', url: 'analytics.html', icon: 'bi-graph-up', roles: ['ADMIN', 'REVIEWER'] },
        { name: 'Visa Strategic Tracking', url: 'vfs-tracking.html', icon: 'bi-compass', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] },
        { name: 'Admin Notifications', url: 'admin-notifications.html', icon: 'bi-bell', roles: ['ADMIN'] },
        { name: 'Gov Terminal', url: 'portal.html', icon: 'bi-terminal', roles: ['ADMIN', 'REVIEWER'] },
        { name: 'Profile / Settings', url: 'profile.html', icon: 'bi-person-gear', roles: ['ADMIN', 'REVIEWER', 'CLIENT'] }
    ];

    const user = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
    const filtered = pages.filter(p =>
        p.name.toLowerCase().includes(query) &&
        (!p.roles || p.roles.includes(user.role))
    );

    list.innerHTML = '';
    if (filtered.length > 0) {
        results.classList.remove('d-none');
        filtered.forEach(p => {
            list.innerHTML += `
                <a href="${p.url}" class="list-group-item list-group-item-action d-flex align-items-center py-3 border-0 rounded-3 mb-1">
                    <i class="bi ${p.icon} me-3 fs-5"></i>
                    <div>
                        <div class="fw-bold">${p.name}</div>
                        <div class="small text-muted">Navigate to application module</div>
                    </div>
                </a>
            `;
        });
    } else {
        list.innerHTML = '<div class="p-3 text-center text-muted">No modules found for that query.</div>';
    }
}

function requireRole(allowedRoles) {
    const userJson = localStorage.getItem("loggedInUser");
    if (!userJson) {
        window.location.href = "login.html";
        return;
    }
    const user = JSON.parse(userJson);
    if (!allowedRoles.includes(user.role)) {
        alert("Access Denied: You do not have the required clearance for this module.");
        window.location.href = "index.html";
    }
}

