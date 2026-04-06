const translations = {
    en: {
        "nav.home": "Home",
        "nav.services": "Services",
        "nav.eligibility": "Check Eligibility",
        "nav.portal": "Application Portal",
        "nav.dashboard": "Admin Hub",
        "hero.title": "Your Global Journey Starts Here",
        "hero.subtitle": "AI-powered immigration strategies for professionals, families, and businesses worldwide.",
        "btn.start": "Start Free Assessment",
        "btn.login": "Client Login",
        "dash.title": "Analytics Overview",
        "dash.summary": "Global application throughput & case metrics.",
        "dash.revenue": "Total Revenue",
        "dash.active": "Active Cases",
        "dash.approval": "Approval Rate"
    },
    es: {
        "nav.home": "Inicio",
        "nav.services": "Servicios",
        "nav.eligibility": "Verificar Elegibilidad",
        "nav.portal": "Portal de Aplicación",
        "nav.dashboard": "Panel de Admin",
        "hero.title": "Tu Viaje Global Comienza Aquí",
        "hero.subtitle": "Estrategias de inmigración impulsadas por IA para profesionales, familias y empresas en todo el mundo.",
        "btn.start": "Comenzar Evaluación Gratuita",
        "btn.login": "Acceso de Clientes",
        "dash.title": "Resumen de Análisis",
        "dash.summary": "Rendimiento global de aplicaciones y métricas de casos.",
        "dash.revenue": "Ingresos Totales",
        "dash.active": "Casos Activos",
        "dash.approval": "Tasa de Aprobación"
    },
    fr: {
        "nav.home": "Accueil",
        "nav.services": "Services",
        "nav.eligibility": "Vérifier l'Éligibilité",
        "nav.portal": "Portail de Candidature",
        "nav.dashboard": "Hub d'Administration",
        "hero.title": "Votre Voyage Mondial Commence Ici",
        "hero.subtitle": "Stratégies d'immigration basées sur l'IA pour les professionnels, les familles et les entreprises du monde entier.",
        "btn.start": "Commencer l'Évaluation Gratuite",
        "btn.login": "Connexion Client",
        "dash.title": "Aperçu Analytique",
        "dash.summary": "Débit global des candidatures et métriques des cas.",
        "dash.revenue": "Revenu Total",
        "dash.active": "Cas Actifs",
        "dash.approval": "Taux d'Approbation"
    },
    hi: {
        "nav.home": "होम",
        "nav.services": "सेवाएं",
        "nav.eligibility": "पात्रता जांचें",
        "nav.portal": "आवेदन पोर्टल",
        "nav.dashboard": "एडमिन हब",
        "hero.title": "आपकी वैश्विक यात्रा यहाँ से शुरू होती है",
        "hero.subtitle": "दुनिया भर के पेशेवरों, परिवारों और व्यवसायों के लिए एआई-संचालित इमिग्रेशन रणनीतियाँ।",
        "btn.start": "मुफ्त मूल्यांकन शुरू करें",
        "btn.login": "क्लाइंट लॉगिन",
        "dash.title": "एनालिटिक्स अवलोकन",
        "dash.summary": "वैश्विक आवेदन थ्रूपुट और केस मेट्रिक्स।",
        "dash.revenue": "कुल आय",
        "dash.active": "सक्रिय केस",
        "dash.approval": "अनुमोदन दर"
    }
};

function changeLanguage(langCode) {
    localStorage.setItem("appLang", langCode);
    applyTranslations(langCode);
    updateLangUI(langCode);
}

function applyTranslations(langCode) {
    const dict = translations[langCode] || translations['en'];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
            // Keep inner HTML structure if needed, or simply plain text.
            // For buttons with icons, we usually wrap the text in a span.
            // Here, we just replace textContent if it has no child tags, or we find a data-i18n span.
            if(el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = dict[key];
            } else {
                el.innerText = dict[key];
            }
        }
    });
}

function updateLangUI(langCode) {
    const langFlags = {
        'en': '🇺🇸',
        'es': '🇪🇸',
        'fr': '🇫🇷',
        'hi': '🇮🇳'
    };
    const langBtn = document.getElementById("currentLangFlag");
    if(langBtn) {
        langBtn.innerText = langFlags[langCode] || '🇺🇸';
    }
}

// Auto-initialize on load
document.addEventListener("DOMContentLoaded", () => {
    const savedLang = localStorage.getItem("appLang") || "en";
    applyTranslations(savedLang);
    updateLangUI(savedLang);
});
