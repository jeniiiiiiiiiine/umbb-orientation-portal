/**
 * UMBB Orientation Portal - Homepage Script (index.html)
 * Connects to django-api (http://127.0.0.1:4000/api)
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

function buildFacultyLogoSVG(faculty, size = 38) {
  const code = (faculty.code || 'UMBB').toUpperCase().slice(0, 6);
  const color = getFacultyColor(code);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 6L68 18V39C68 56.5 56.1 71.2 40 75C23.9 71.2 12 56.5 12 39V18L40 6Z" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-width="4"/>
      <path d="M24 31L40 23L56 31L40 39L24 31Z" fill="${color}"/>
      <text x="40" y="62" text-anchor="middle" fill="${color}" font-family="Segoe UI, sans-serif" font-weight="800" font-size="12">${escapeHtml(code)}</text>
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

document.addEventListener('DOMContentLoaded', async () => {
  const [faculties, departments, specialties, modules] = await Promise.all([
    fetchApiList('/faculties/'),
    fetchApiList('/departments/'),
    fetchApiList('/specialties/'),
    fetchApiList('/modules/'),
  ]);

  // 1. Render Faculty Cards
  const grid = document.getElementById('homeFacultiesGrid');
  if (!faculties.length) {
    grid.innerHTML = `<p>Aucune faculté disponible. Vérifiez que <code>django-api</code> est lancé sur le port 4000.</p>`;
  } else {
    grid.innerHTML = faculties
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
                  ${buildFacultyLogoSVG(fac, 38)}
                </div>
              </div>
              <div class="faculty-card-body">
                <h3 class="faculty-card-title">${escapeHtml(fac.name)}</h3>
                ${fac.slogan ? `<div class="faculty-card-slogan">${escapeHtml(fac.slogan)}</div>` : ''}
                <p class="faculty-card-desc">${escapeHtml(fac.description || fac.address || '')}</p>
              </div>
            </div>
            <div class="faculty-card-footer">
              <span class="stat-pill">${deptCount} département(s)</span>
              <a href="faculty.html?id=${encodeURIComponent(fac.id)}" class="btn-card-enter">
                Consulter →
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // 2. Live Search Bar
  const searchInput = document.getElementById('homeSearchInput');
  const resultsBox = document.getElementById('homeSearchResults');

  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      resultsBox.style.display = 'none';
      resultsBox.innerHTML = '';
      return;
    }

    const hits = [];
    faculties.forEach((f) => {
      if ((f.name || '').toLowerCase().includes(q) || (f.code || '').toLowerCase().includes(q)) {
        hits.push({
          tag: 'Faculté',
          title: f.name,
          sub: f.slogan || f.address || '',
          href: `faculty.html?id=${encodeURIComponent(f.id)}`,
        });
      }
    });
    departments.forEach((d) => {
      if ((d.name || '').toLowerCase().includes(q)) {
        hits.push({
          tag: 'Département',
          title: d.name,
          sub: d.faculty_name || '',
          href: `faculty.html?id=${encodeURIComponent(d.faculty)}`,
        });
      }
    });
    specialties.forEach((s) => {
      if ((s.name || '').toLowerCase().includes(q)) {
        hits.push({
          tag: `Spécialité (${s.level})`,
          title: s.name,
          sub: `${s.department_name || ''} — ${s.faculty_name || ''}`,
          href: s.faculty_id ? `faculty.html?id=${encodeURIComponent(s.faculty_id)}` : 'faculties.html',
        });
      }
    });
    modules.forEach((m) => {
      if ((m.name || '').toLowerCase().includes(q) || (m.code || '').toLowerCase().includes(q)) {
        hits.push({
          tag: `Module (Coeff. ${m.coefficient})`,
          title: m.name,
          sub: `Spécialité : ${m.specialty_name || ''}`,
          href: 'faculties.html',
        });
      }
    });

    resultsBox.style.display = 'block';
    resultsBox.innerHTML = `
      <div class="map-wrapper-card" style="padding:1.25rem;">
        <strong style="color:var(--navy);">${hits.length} résultat(s) trouvé(s) pour « ${escapeHtml(e.target.value)} »</strong>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:0.85rem; margin-top:0.85rem;">
          ${
            hits.length
              ? hits
                  .map(
                    (h) => `
                  <div class="specialty-card" style="margin:0;">
                    <span class="spec-badge">${escapeHtml(h.tag)}</span>
                    <div style="font-weight:700; margin-top:0.35rem;">${escapeHtml(h.title)}</div>
                    <div style="font-size:0.83rem; color:var(--muted); margin-bottom:0.4rem;">${escapeHtml(h.sub)}</div>
                    <a href="${h.href}" style="font-size:0.84rem; font-weight:700; color:var(--blue-bright); text-decoration:none;">Ouvrir →</a>
                  </div>`
                  )
                  .join('')
              : `<p style="color:var(--muted);">Aucune formation correspondante.</p>`
          }
        </div>
      </div>
    `;
  });

  // 3. Interactive Campus Map (Leaflet)
  const mapEl = document.getElementById('homeCampusMap');
  if (mapEl && typeof L !== 'undefined') {
    const map = L.map('homeCampusMap').setView([36.754, 3.455], 12);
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
          <div style="min-width:200px;">
            <strong style="color:#0f294a; font-size:0.95rem;">${escapeHtml(fac.name)}</strong><br/>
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

  // 4. Orientation Assistant Modal
  const modal = document.getElementById('assistantModal');
  const openBtns = [
    document.getElementById('openAssistantBtn'),
    document.getElementById('heroFindTrackBtn'),
  ];
  openBtns.forEach((btn) => {
    if (btn) btn.addEventListener('click', () => modal.classList.add('open'));
  });
  document.getElementById('closeAssistantBtn').addEventListener('click', () => {
    modal.classList.remove('open');
  });

  document.getElementById('runAssistantBtn').addEventListener('click', () => {
    const domain = document.getElementById('assistantDomainSelect').value;
    const keywordMap = {
      informatique: ['fs', 'science', 'informatique', 'math'],
      hydrocarbures: ['fhc', 'hydrocarbure', 'chimie', 'automat'],
      technologie: ['ft', 'technologie', 'mécanique', 'civil'],
      electrique: ['igee', 'électrique', 'électronique'],
      economie: ['fsecsg', 'économique', 'gestion', 'finance'],
      droit: ['fdsp', 'droit', 'politique'],
    };
    const keys = keywordMap[domain] || [];
    const matched = faculties.filter((f) => {
      const hay = `${f.code} ${f.name} ${f.slogan} ${f.description}`.toLowerCase();
      return keys.some((k) => hay.includes(k));
    });

    const out = document.getElementById('assistantOutput');
    out.innerHTML = matched.length
      ? matched
          .map(
            (f) => `
            <div class="specialty-card">
              <div class="spec-row">
                <span class="spec-title">${escapeHtml(f.name)}</span>
                <span class="spec-badge">${escapeHtml(f.code)}</span>
              </div>
              <p style="font-size:0.85rem; color:var(--muted); margin-bottom:0.45rem;">${escapeHtml(f.slogan || f.description)}</p>
              <a href="faculty.html?id=${encodeURIComponent(f.id)}" style="font-weight:700; color:var(--blue-bright); text-decoration:none; font-size:0.86rem;">
                Explorer les départements &amp; spécialités →
              </a>
            </div>`
          )
          .join('')
      : `<p style="color:var(--muted);">Aucune faculté correspondante trouvée dans la base.</p>`;
  });
});
