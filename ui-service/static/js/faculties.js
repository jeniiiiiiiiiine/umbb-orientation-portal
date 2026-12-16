/**
 * UMBB Orientation Portal - Faculties Directory (faculties.html) & Faculty Detail (faculty.html)
 * Displays faculty logo, departments with specialties & modules, and interactive campus map.
 */

const IS_LOCAL_DEV = ['8080', '3000', '5500'].includes(window.location.port);
const API_BASE = IS_LOCAL_DEV ? 'http://127.0.0.1:4000/api' : '/api';

const FACULTY_COLORS = {
  FS: '#0284c7',
  FHC: '#b45309',
  FT: '#1d4ed8',
  IGEE: '#0f766e',
  FSECSG: '#047857',
  FDSP: '#7c2d12',
  FLL: '#6d28d9',
  ISTA: '#4338ca',
};

const DEFAULT_COVERS = [
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFacultyColor(code) {
  const key = (code || '').toUpperCase().trim();
  return FACULTY_COLORS[key] || '#15437c';
}

function buildFacultyLogoSVG(faculty, size = 44) {
  const code = (faculty.code || 'UMBB').toUpperCase().slice(0, 6);
  const color = getFacultyColor(code);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Logo ${escapeHtml(code)}">
      <path d="M40 6L68 18V39C68 56.5 56.1 71.2 40 75C23.9 71.2 12 56.5 12 39V18L40 6Z" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-width="4"/>
      <path d="M24 31L40 23L56 31L40 39L24 31Z" fill="${color}"/>
      <path d="M29 35V43C29 46.5 34 49 40 49C46 49 51 46.5 51 43V35" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
      <text x="40" y="63" text-anchor="middle" fill="${color}" font-family="Segoe UI, sans-serif" font-weight="800" font-size="11">${escapeHtml(code)}</text>
    </svg>
  `;
}

async function fetchApiList(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results || [];
  } catch (err) {
    console.warn(`Erreur API (${endpoint}):`, err);
    return [];
  }
}

// ==============================================================================
// 1. LISTE DES FACULTÉS (faculties.html)
// ==============================================================================
async function initFacultiesListPage() {
  const grid = document.getElementById('facultiesListGrid');
  if (!grid) return;

  const [faculties, departments] = await Promise.all([
    fetchApiList('/faculties/'),
    fetchApiList('/departments/'),
  ]);

  function renderGrid(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = faculties.filter((f) => {
      if (!q) return true;
      return (
        (f.name || '').toLowerCase().includes(q) ||
        (f.code || '').toLowerCase().includes(q) ||
        (f.slogan || '').toLowerCase().includes(q) ||
        (f.address || '').toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      grid.innerHTML = `<p>Aucune faculté trouvée.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map((fac, idx) => {
        const cover = fac.image_url || DEFAULT_COVERS[idx % DEFAULT_COVERS.length];
        const deptCount = Array.isArray(fac.departments)
          ? fac.departments.length
          : departments.filter((d) => Number(d.faculty) === Number(fac.id)).length;

        return `
          <article class="faculty-card">
            <div>
              <div class="faculty-card-cover" style="background-image:url('${escapeHtml(cover)}');">
                <span class="faculty-card-code-pill">${escapeHtml(fac.code)}</span>
                <div class="faculty-card-logo-float">
                  ${buildFacultyLogoSVG(fac, 40)}
                </div>
              </div>
              <div class="faculty-card-body">
                <h2 class="faculty-card-title">${escapeHtml(fac.name)}</h2>
                ${fac.slogan ? `<div class="faculty-card-slogan">${escapeHtml(fac.slogan)}</div>` : ''}
                <p class="faculty-card-desc">${escapeHtml(fac.description || fac.address || '')}</p>
              </div>
            </div>
            <div class="faculty-card-footer">
              <span class="stat-pill">${deptCount} département(s)</span>
              <a href="faculty.html?id=${encodeURIComponent(fac.id)}" class="btn-card-enter">
                Entrer dans la faculté →
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  renderGrid();

  const filterInput = document.getElementById('facultiesFilterInput');
  if (filterInput) {
    filterInput.addEventListener('input', (e) => renderGrid(e.target.value));
  }

  // Carte Interactive Globale des Campus UMBB
  const mapEl = document.getElementById('globalCampusMap');
  if (mapEl && typeof L !== 'undefined') {
    const map = L.map('globalCampusMap').setView([36.754, 3.455], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | UMBB Boumerdès',
    }).addTo(map);

    const bounds = [];
    faculties.forEach((fac) => {
      const lat = Number(fac.latitude) || 36.7575;
      const lng = Number(fac.longitude) || 3.4712;
      bounds.push([lat, lng]);

      L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`
          <div style="min-width:205px;">
            <strong style="color:#0f294a; font-size:0.96rem;">${escapeHtml(fac.name)}</strong><br/>
            <small style="color:#475569;">${escapeHtml(fac.address || 'Boumerdès')}</small><br/>
            <a href="faculty.html?id=${encodeURIComponent(fac.id)}"
               style="display:inline-block;margin-top:8px;padding:5px 10px;background:#15437c;color:#fff;border-radius:6px;text-decoration:none;font-size:0.82rem;font-weight:600;">
              Ouvrir la faculté →
            </a>
          </div>
        `);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }
}

// ==============================================================================
// 2. PAGE INTERNE D'UNE FACULTÉ (faculty.html)
//    Logo + Départements avec Spécialités + Carte Interactive
// ==============================================================================
async function initFacultyDetailPage() {
  const headerEl = document.getElementById('facultyDetailHeader');
  if (!headerEl) return;

  const params = new URLSearchParams(window.location.search);
  const facultyId = params.get('id');

  const [faculties, departments, specialties, modules] = await Promise.all([
    fetchApiList('/faculties/'),
    fetchApiList('/departments/'),
    fetchApiList('/specialties/'),
    fetchApiList('/modules/'),
  ]);

  if (!faculties.length) {
    headerEl.innerHTML = `<p>Impossible de charger la faculté depuis l'API (port 4000).</p>`;
    return;
  }

  const faculty = faculties.find((f) => String(f.id) === String(facultyId)) || faculties[0];
  document.title = `${faculty.name} (${faculty.code}) — UMBB`;

  // 1. Logo + Informations de la Faculté
  const logoHtml = faculty.image_url
    ? `<img src="${escapeHtml(faculty.image_url)}" alt="Logo ${escapeHtml(faculty.name)}" />`
    : buildFacultyLogoSVG(faculty, 76);

  headerEl.innerHTML = `
    <div class="detail-logo-frame">
      ${logoHtml}
    </div>
    <div style="flex:1; min-width:260px;">
      <div class="detail-meta-tags">
        <span class="tag-navy">${escapeHtml(faculty.code)}</span>
        ${faculty.address ? `<span class="tag-blue">📍 ${escapeHtml(faculty.address)}</span>` : ''}
      </div>
      <h1 style="font-size:1.75rem; color:var(--navy); margin-bottom:0.3rem;">${escapeHtml(faculty.name)}</h1>
      ${faculty.slogan ? `<div style="font-weight:700; color:var(--blue-bright); margin-bottom:0.45rem;">${escapeHtml(faculty.slogan)}</div>` : ''}
      <p style="color:var(--muted); font-size:0.95rem;">${escapeHtml(faculty.description || '')}</p>
    </div>
  `;

  // 2. Départements & Spécialités (avec Modules & Coefficients)
  const facDepartments = departments.filter((d) => Number(d.faculty) === Number(faculty.id));
  const deptGrid = document.getElementById('facultyDepartmentsGrid');
  const filterInput = document.getElementById('deptFilterInput');

  function renderDepartments(query = '') {
    const q = query.trim().toLowerCase();

    if (!facDepartments.length) {
      deptGrid.innerHTML = `
        <div class="dept-card">
          <h3>Aucun département enregistré</h3>
          <p style="color:var(--muted); margin-top:0.4rem;">
            Ajoutez des départements pour cette faculté depuis l'<a href="admin.html">Espace Admin</a>.
          </p>
        </div>
      `;
      return;
    }

    const filteredDepts = facDepartments.filter((dept) => {
      if (!q) return true;
      const deptMatch = (dept.name || '').toLowerCase().includes(q);
      const deptSpecs = specialties.filter((s) => Number(s.department) === Number(dept.id));
      const specMatch = deptSpecs.some((s) => (s.name || '').toLowerCase().includes(q));
      const moduleMatch = deptSpecs.some((s) => modules.some((m) => Number(m.specialty) === Number(s.id) && `${m.code || ''} ${m.name || ''} ${m.semester || ''}`.toLowerCase().includes(q)));
      return deptMatch || specMatch || moduleMatch;
    });

    if (!filteredDepts.length) {
      deptGrid.innerHTML = `<p>Aucun département ou spécialité ne correspond à « ${escapeHtml(query)} ».</p>`;
      return;
    }

    deptGrid.innerHTML = filteredDepts
      .map((dept) => {
        const deptSpecs = specialties.filter((s) => Number(s.department) === Number(dept.id));

        const specsHtml = deptSpecs.length
          ? deptSpecs
              .map((spec) => {
                const specMods = modules.filter((m) => Number(m.specialty) === Number(spec.id));

                const bySemester = specMods.reduce((groups, module) => {
                  const semester = module.semester || 'Semestre non précisé';
                  (groups[semester] ||= []).push(module);
                  return groups;
                }, {});
                const modulesHtml = specMods.length
                  ? `<details><summary>Voir les modules (${specMods.length})</summary><div class="modules-list">
                      ${Object.entries(bySemester).sort(([a],[b]) => a.localeCompare(b, 'fr', {numeric:true})).map(([semester, semesterModules]) => `
                        <div><div class="module-semester-title">${escapeHtml(semester)}</div>
                          ${semesterModules.map(m => `<div class="module-chip"><span>📘 <strong>${escapeHtml(m.code || semester)}</strong> : ${escapeHtml(m.name)}</span><span>Coeff. <strong>${m.coefficient}</strong> · ${m.credits} crédits</span></div>`).join('')}
                        </div>`).join('')}
                    </div></details>`
                  : `<p class="module-semester-title">Programme des modules à compléter.</p>`;
                return `
                  <div class="specialty-card">
                    <div class="spec-row">
                      <span class="spec-title">${escapeHtml(spec.name)}</span>
                      <span class="spec-badge">${escapeHtml(spec.level)} • ${escapeHtml(spec.duration || '3 ans')}</span>
                    </div>
                    ${spec.objectives ? `<p style="font-size:0.85rem; color:var(--muted);">${escapeHtml(spec.objectives)}</p>` : ''}
                    ${modulesHtml}
                  </div>
                `;
              })
              .join('')
          : `<p style="color:var(--muted); font-size:0.88rem;">Aucune spécialité rattachée pour le moment.</p>`;

        return `
          <article class="dept-card">
            <div class="dept-card-top">
              <div>
                <h3>${escapeHtml(dept.name)}</h3>
                ${dept.slogan ? `<small style="color:var(--blue-bright); font-weight:600;">${escapeHtml(dept.slogan)}</small>` : ''}
              </div>
              <span class="stat-pill">${deptSpecs.length} spécialité(s)</span>
            </div>
            ${specsHtml}
          </article>
        `;
      })
      .join('');
  }

  renderDepartments();

  if (filterInput) {
    filterInput.addEventListener('input', (e) => renderDepartments(e.target.value));
  }

  // 3. Carte Interactive des Campus UMBB centrée sur cette faculté
  const lat = Number(faculty.latitude) || 36.7575;
  const lng = Number(faculty.longitude) || 3.4712;
  const color = getFacultyColor(faculty.code);

  document.getElementById('facultyMapTitle').textContent = `Carte Interactive des Campus UMBB — ${faculty.code}`;
  document.getElementById('facultyMapSubtitle').textContent = `${faculty.name} — ${faculty.address || 'Boumerdès'}`;
  document.getElementById('btnOpenGoogleMaps').href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const mapEl = document.getElementById('facultyDetailMap');
  if (mapEl && typeof L !== 'undefined') {
    const map = L.map('facultyDetailMap').setView([lat, lng], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | UMBB Boumerdès',
    }).addTo(map);

    const mainMarker = L.marker([lat, lng]).addTo(map);
    mainMarker
      .bindPopup(`
        <div style="min-width:205px;">
          <strong style="color:#0f294a; font-size:0.98rem;">${escapeHtml(faculty.name)}</strong><br/>
          <small style="color:#475569;">${escapeHtml(faculty.address || 'Boumerdès')}</small>
        </div>
      `)
      .openPopup();

    L.circle([lat, lng], {
      color: color,
      fillColor: color,
      fillOpacity: 0.14,
      radius: 130,
    }).addTo(map);

    const allPoints = [[lat, lng]];
    faculties.forEach((other) => {
      if (Number(other.id) === Number(faculty.id)) return;
      const oLat = Number(other.latitude) || 36.7575;
      const oLng = Number(other.longitude) || 3.4712;
      allPoints.push([oLat, oLng]);

      L.circleMarker([oLat, oLng], {
        radius: 8,
        color: '#0f294a',
        fillColor: '#64748b',
        fillOpacity: 0.85,
      })
        .addTo(map)
        .bindPopup(`
          <strong>${escapeHtml(other.name)}</strong><br/>
          <small>${escapeHtml(other.address || 'Boumerdès')}</small><br/>
          <a href="faculty.html?id=${encodeURIComponent(other.id)}" style="color:#1d4ed8; font-weight:600;">
            Visiter cette faculté →
          </a>
        `);
    });

    document.getElementById('btnCenterFaculty').addEventListener('click', () => {
      map.setView([lat, lng], 16);
      mainMarker.openPopup();
    });

    document.getElementById('btnFitAllFaculties').addEventListener('click', () => {
      if (allPoints.length > 1) {
        map.fitBounds(allPoints, { padding: [40, 40] });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initFacultiesListPage();
  initFacultyDetailPage();
});
