/* ==========================================================================
   Village Water Point Status Dashboard
   Vanilla JavaScript - Modular Structure
   No frameworks. No backend. Uses Fetch API + Leaflet.js + OpenStreetMap.
   ========================================================================== */

/* ---------------------------------------------------------
   GLOBAL STATE
   --------------------------------------------------------- */
let waterPointsData = [];   // Full dataset loaded from data.json
let mapInstance = null;     // Leaflet map instance
let mapMarkers = [];        // Array of Leaflet marker objects

/* DOM Element References (cached once for performance) */
const el = {
  loadingSpinner: document.getElementById('loadingSpinner'),
  messageBox: document.getElementById('messageBox'),
  mainContent: document.getElementById('mainContent'),
  totalCount: document.getElementById('totalCount'),
  workingCount: document.getElementById('workingCount'),
  brokenCount: document.getElementById('brokenCount'),
  longestOutage: document.getElementById('longestOutage'),
  priorityBanner: document.getElementById('priorityBanner'),
  searchInput: document.getElementById('searchInput'),
  brokenOnlyFilter: document.getElementById('brokenOnlyFilter'),
  resultsCount: document.getElementById('resultsCount'),
  tableBody: document.getElementById('tableBody'),
  noResultsMsg: document.getElementById('noResultsMsg'),
  currentDate: document.getElementById('currentDate'),
  footerYear: document.getElementById('footerYear'),
  navToggle: document.getElementById('navToggle'),
  mainNav: document.getElementById('mainNav'),
};

/* ---------------------------------------------------------
   INITIALISATION
   Runs once the DOM is fully parsed.
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  renderCurrentDate();
  setupNavToggle();
  loadWaterPointData();

  // Live search + filter listeners (no page reload required)
  el.searchInput.addEventListener('input', handleFilterChange);
  el.brokenOnlyFilter.addEventListener('change', handleFilterChange);
});

/* ---------------------------------------------------------
   renderCurrentDate()
   Displays today's date in the header and footer.
   --------------------------------------------------------- */
function renderCurrentDate() {
  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  el.currentDate.textContent = today.toLocaleDateString('en-IN', options);
  el.footerYear.textContent = today.getFullYear();
}

/* ---------------------------------------------------------
   setupNavToggle()
   Handles the responsive hamburger navigation for mobile view.
   --------------------------------------------------------- */
function setupNavToggle() {
  el.navToggle.addEventListener('click', () => {
    el.mainNav.classList.toggle('nav-open');
  });
}

/* ---------------------------------------------------------
   loadWaterPointData()
   Fetches data.json using the Fetch API.
   Handles network errors, HTTP errors, and empty datasets.
   --------------------------------------------------------- */
function loadWaterPointData() {
  fetch('data.json')
    .then((response) => {
      // Task 5: handle HTTP-level failures (e.g. 404, 500)
      if (!response.ok) {
        throw new Error('HTTP error: ' + response.status);
      }
      return response.json();
    })
    .then((data) => {
      // Task 5: handle empty dataset
      if (!Array.isArray(data) || data.length === 0) {
        showMessage('No water points found.', false);
        return;
      }
      waterPointsData = data;
      el.loadingSpinner.classList.add('hidden');
      el.mainContent.classList.remove('hidden');
      initialiseDashboard();
    })
    .catch((error) => {
      // Task 5: handle fetch/parsing failure
      console.error('Failed to load survey data:', error);
      showMessage('Unable to load survey data.', true);
    });
}

/* ---------------------------------------------------------
   showMessage(text, isError)
   Displays an error or empty-state message and hides the
   loading spinner / main content accordingly.
   --------------------------------------------------------- */
function showMessage(text, isError) {
  el.loadingSpinner.classList.add('hidden');
  el.mainContent.classList.add('hidden');
  el.messageBox.textContent = text;
  el.messageBox.classList.remove('hidden');
  el.messageBox.classList.toggle('error', isError);
}

/* ---------------------------------------------------------
   initialiseDashboard()
   Master function that kicks off all dashboard rendering
   once data has successfully loaded.
   --------------------------------------------------------- */
function initialiseDashboard() {
  const enrichedData = waterPointsData.map(enrichRecord);
  waterPointsData = enrichedData;

  renderStatCards(waterPointsData);
  renderPriorityBanner(waterPointsData);
  renderTable(waterPointsData);
  initialiseMap(waterPointsData);
}

/* ---------------------------------------------------------
   enrichRecord(point)
   Adds a computed "daysOutOfService" field to each record.
   Working points get daysOutOfService = null.
   --------------------------------------------------------- */
function enrichRecord(point) {
  return {
    ...point,
    daysOutOfService: point.condition === 'Broken' ? calculateDaysOutOfService(point.lastChecked) : null,
  };
}

/* ---------------------------------------------------------
   calculateDaysOutOfService(lastCheckedDateStr)
   Calculates the number of whole days between today's date
   and the lastChecked date. Used only for Broken points.
   --------------------------------------------------------- */
function calculateDaysOutOfService(lastCheckedDateStr) {
  const lastChecked = new Date(lastCheckedDateStr);
  const today = new Date();

  // Normalise both dates to midnight to avoid time-of-day drift
  lastChecked.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffMs = today - lastChecked;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return diffDays >= 0 ? diffDays : 0;
}

/* ---------------------------------------------------------
   renderStatCards(data)
   Populates the four summary statistic cards.
   --------------------------------------------------------- */
function renderStatCards(data) {
  const total = data.length;
  const working = data.filter((p) => p.condition === 'Working').length;
  const broken = data.filter((p) => p.condition === 'Broken');

  el.totalCount.textContent = total;
  el.workingCount.textContent = working;
  el.brokenCount.textContent = broken.length;

  if (broken.length > 0) {
    const worst = broken.reduce((max, p) => (p.daysOutOfService > max.daysOutOfService ? p : max), broken[0]);
    el.longestOutage.textContent = `${worst.habitation} (${worst.daysOutOfService}d)`;
  } else {
    el.longestOutage.textContent = 'None';
  }
}

/* ---------------------------------------------------------
   renderPriorityBanner(data)
   Highlights the single highest-priority repair (the water
   point that has been broken the longest).
   --------------------------------------------------------- */
function renderPriorityBanner(data) {
  const broken = data.filter((p) => p.condition === 'Broken');

  if (broken.length === 0) {
    el.priorityBanner.classList.add('hidden');
    return;
  }

  const worst = broken.reduce((max, p) => (p.daysOutOfService > max.daysOutOfService ? p : max), broken[0]);

  el.priorityBanner.innerHTML =
    `🚨 <strong>Highest Priority Repair:</strong> ${escapeHtml(worst.habitation)} ` +
    `(${escapeHtml(worst.type)}) has been out of service for ` +
    `<strong>${worst.daysOutOfService} day(s)</strong> &mdash; immediate attention recommended.`;
  el.priorityBanner.classList.remove('hidden');
}

/* ---------------------------------------------------------
   sortWaterPoints(data)
   Sorts records so Broken points always appear first,
   ordered by longest outage first. Working points follow,
   sorted alphabetically by village name.
   --------------------------------------------------------- */
function sortWaterPoints(data) {
  const broken = data
    .filter((p) => p.condition === 'Broken')
    .sort((a, b) => b.daysOutOfService - a.daysOutOfService);

  const working = data
    .filter((p) => p.condition === 'Working')
    .sort((a, b) => a.habitation.localeCompare(b.habitation));

  return [...broken, ...working];
}

/* ---------------------------------------------------------
   renderTable(data)
   Builds the responsive table rows from the given dataset.
   Broken rows are highlighted and appear at the top.
   --------------------------------------------------------- */
function renderTable(data) {
  const sorted = sortWaterPoints(data);
  el.tableBody.innerHTML = '';

  if (sorted.length === 0) {
    el.noResultsMsg.classList.remove('hidden');
  } else {
    el.noResultsMsg.classList.add('hidden');
  }

  sorted.forEach((point) => {
    const row = document.createElement('tr');
    row.className = point.condition === 'Broken' ? 'row-broken' : '';

    const statusBadge = point.condition === 'Working'
      ? `<span class="status-badge working">🟢 Working</span>`
      : `<span class="status-badge broken">🔴 Broken</span>`;

    const daysCell = point.condition === 'Broken'
      ? `<span class="days-out">${point.daysOutOfService} day(s)</span>`
      : `<span class="days-out none">&mdash;</span>`;

    row.innerHTML = `
      <td class="id-cell">${escapeHtml(point.id)}</td>
      <td class="village-cell">${escapeHtml(point.habitation)}</td>
      <td>${escapeHtml(point.type)}</td>
      <td>${statusBadge}</td>
      <td>${daysCell}</td>
      <td>${formatDate(point.lastChecked)}</td>
    `;

    el.tableBody.appendChild(row);
  });

  el.resultsCount.textContent = sorted.length;
}

/* ---------------------------------------------------------
   formatDate(dateStr)
   Formats an ISO date string (YYYY-MM-DD) into a readable
   "DD Mon YYYY" format.
   --------------------------------------------------------- */
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* ---------------------------------------------------------
   escapeHtml(str)
   Basic sanitisation helper to avoid HTML injection when
   inserting dataset text (village names, etc.) into the DOM.
   --------------------------------------------------------- */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

/* ---------------------------------------------------------
   handleFilterChange()
   Combines the search box text and the "Show Only Broken"
   checkbox to instantly filter the table (no reload).
   --------------------------------------------------------- */
function handleFilterChange() {
  const query = el.searchInput.value.trim().toLowerCase();
  const brokenOnly = el.brokenOnlyFilter.checked;

  const filtered = waterPointsData.filter((point) => {
    const matchesSearch =
      point.habitation.toLowerCase().includes(query) ||
      point.id.toLowerCase().includes(query) ||
      point.type.toLowerCase().includes(query);

    const matchesFilter = brokenOnly ? point.condition === 'Broken' : true;

    return matchesSearch && matchesFilter;
  });

  renderTable(filtered);
  updateMapMarkers(filtered);
}

/* ---------------------------------------------------------
   initialiseMap(data)
   Sets up the Leaflet map, tile layer (OpenStreetMap),
   and plots every water point as a coloured marker.
   --------------------------------------------------------- */
function initialiseMap(data) {
  mapInstance = L.map('map');

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(mapInstance);

  updateMapMarkers(data);
}

/* ---------------------------------------------------------
   updateMapMarkers(data)
   Clears existing markers and re-plots the given dataset.
   Automatically zooms/fits the map to show all markers.
   Called both on initial load and whenever filters change.
   --------------------------------------------------------- */
function updateMapMarkers(data) {
  if (!mapInstance) return;

  // Remove previous markers
  mapMarkers.forEach((marker) => mapInstance.removeLayer(marker));
  mapMarkers = [];

  if (data.length === 0) return;

  data.forEach((point) => {
    const color = point.condition === 'Working' ? '#16a34a' : '#dc2626';

    const markerIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        background:${color};
        width:18px;height:18px;
        border-radius:50%;
        border:3px solid #fff;
        box-shadow:0 2px 6px rgba(0,0,0,0.4);
      "></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const marker = L.marker([point.latitude, point.longitude], { icon: markerIcon });

    const daysLine = point.condition === 'Broken'
      ? `<p><strong>Days Out of Service:</strong> ${point.daysOutOfService}</p>`
      : '';

    marker.bindPopup(`
      <div class="popup-content">
        <h4>${escapeHtml(point.habitation)}</h4>
        <p><strong>Type:</strong> ${escapeHtml(point.type)}</p>
        <p><strong>Status:</strong> ${escapeHtml(point.condition)}</p>
        ${daysLine}
      </div>
    `);

    marker.addTo(mapInstance);
    mapMarkers.push(marker);
  });

  // Automatically zoom/fit the map to all visible markers
  const group = L.featureGroup(mapMarkers);
  mapInstance.fitBounds(group.getBounds().pad(0.2));
}
