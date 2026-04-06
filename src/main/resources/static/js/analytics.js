const API = 'http://localhost:9091/api';

const CHART_COLORS = {
  primary: '#4f46e5',
  indigo: '#6366f1',
  violet: '#8b5cf6',
  purple: '#a855f7',
  pink: '#ec4899',
  rose: '#f43f5e',
  orange: '#f97316',
  amber: '#f59e0b',
  emerald: '#10b981',
  teal: '#14b8a6',
  cyan: '#06b6d4',
  sky: '#0ea5e9'
};

const colorArray = Object.values(CHART_COLORS);
let charts = {};

function getColors(count) {
  const c = [];
  for (let i = 0; i < count; i++) c.push(colorArray[i % colorArray.length]);
  return c;
}

function animateValue(el, end) {
  let start = 0;
  const duration = 1000;
  const startTime = Date.now();
  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * end);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = end;
  }
  update();
}

async function loadOverview() {
  try {
    const res = await fetch(`${API}/analytics/overview`);
    const data = await res.json();
    animateValue(document.getElementById('kpiTotalCases'), data.totalVisaCases || 0);
    animateValue(document.getElementById('kpiTotalClients'), data.totalClients || 0);
    animateValue(document.getElementById('kpiPendingDocs'), data.pendingDocuments || 0);
    animateValue(document.getElementById('kpiAppointments'), data.totalAppointments || 0);
  } catch (e) {
    console.error('Overview load failed:', e);
  }
}

async function loadStageChart() {
  try {
    const res = await fetch(`${API}/analytics/stage-distribution`);
    const data = await res.json();
    const labels = Object.keys(data);
    const values = Object.values(data);

    if (charts.stage) charts.stage.destroy();
    charts.stage = new Chart(document.getElementById('stagePieChart'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: getColors(labels.length),
          borderWidth: 0,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 15, usePointStyle: true, pointStyle: 'circle' } }
        },
        cutout: '55%'
      }
    });
  } catch (e) { console.error('Stage chart error:', e); }
}

async function loadCountryChart() {
  try {
    const res = await fetch(`${API}/analytics/country-breakdown`);
    const data = await res.json();
    const labels = Object.keys(data);
    const values = Object.values(data);

    if (charts.country) charts.country.destroy();
    charts.country = new Chart(document.getElementById('countryBarChart'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Visa Cases',
          data: values,
          backgroundColor: getColors(labels.length).map(c => c + '22'),
          borderColor: getColors(labels.length),
          borderWidth: 2,
          borderRadius: 8,
          barPercentage: 0.6
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
          x: { grid: { display: false } }
        }
      }
    });
  } catch (e) { console.error('Country chart error:', e); }
}

async function loadMonthlyChart() {
  try {
    const res = await fetch(`${API}/analytics/monthly-trend`);
    const data = await res.json();
    const labels = Object.keys(data).reverse();
    const values = Object.values(data).reverse();

    if (charts.monthly) charts.monthly.destroy();
    charts.monthly = new Chart(document.getElementById('monthlyLineChart'), {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Cases Created',
          data: values,
          borderColor: CHART_COLORS.primary,
          backgroundColor: CHART_COLORS.primary + '15',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: CHART_COLORS.primary,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
          x: { grid: { display: false } }
        }
      }
    });
  } catch (e) { console.error('Monthly chart error:', e); }
}

async function loadDocChart() {
  try {
    const res = await fetch(`${API}/analytics/document-stats`);
    const data = await res.json();
    const labels = Object.keys(data);
    const values = Object.values(data);
    const docColors = [CHART_COLORS.amber, CHART_COLORS.emerald, CHART_COLORS.rose];

    if (charts.doc) charts.doc.destroy();
    charts.doc = new Chart(document.getElementById('docDonutChart'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: docColors,
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle' } }
        },
        cutout: '65%'
      }
    });
  } catch (e) { console.error('Doc chart error:', e); }
}

async function loadApptChart() {
  try {
    const res = await fetch(`${API}/analytics/appointment-stats`);
    const data = await res.json();
    const byType = data.byType || {};
    const labels = Object.keys(byType);
    const values = Object.values(byType);

    if (charts.appt) charts.appt.destroy();
    charts.appt = new Chart(document.getElementById('apptTypeChart'), {
      type: 'polarArea',
      data: {
        labels: labels.length ? labels : ['No Data'],
        datasets: [{
          data: values.length ? values : [1],
          backgroundColor: labels.length ? getColors(labels.length).map(c => c + '88') : ['#e5e7eb88'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle' } }
        }
      }
    });
  } catch (e) { console.error('Appt chart error:', e); }
}

async function loadEligChart() {
  try {
    const res = await fetch(`${API}/analytics/overview`);
    const data = await res.json();
    const eligible = data.eligibleChecks || 0;
    const notEligible = data.notEligibleChecks || 0;

    if (charts.elig) charts.elig.destroy();
    charts.elig = new Chart(document.getElementById('eligChart'), {
      type: 'bar',
      data: {
        labels: ['Eligible', 'Not Eligible'],
        datasets: [{
          label: 'Eligibility Results',
          data: [eligible, notEligible],
          backgroundColor: [CHART_COLORS.emerald + '33', CHART_COLORS.rose + '33'],
          borderColor: [CHART_COLORS.emerald, CHART_COLORS.rose],
          borderWidth: 2,
          borderRadius: 10,
          barPercentage: 0.5
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
          y: { grid: { display: false } }
        }
      }
    });
  } catch (e) { console.error('Elig chart error:', e); }
}

function loadAllAnalytics() {
  loadOverview();
  loadStageChart();
  loadCountryChart();
  loadMonthlyChart();
  loadDocChart();
  loadApptChart();
  loadEligChart();
}

document.addEventListener('DOMContentLoaded', loadAllAnalytics);
