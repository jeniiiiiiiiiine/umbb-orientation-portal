/**
 * UMBB Orientation Portal - Admin Console (admin.html)
 * Full CRUD (GET, POST, PATCH, DELETE) connected to django-auth (4001) and django-api (4000).
 */

const IS_LOCAL_DEV = ['8080', '3000', '5500'].includes(window.location.port);
const AUTH_BASE = IS_LOCAL_DEV ? 'http://127.0.0.1:4001/api/auth' : '/api/auth';
const API_BASE = IS_LOCAL_DEV ? 'http://127.0.0.1:4000/api' : '/api';
const TOKEN_KEY = 'umbb_admin_jwt_v2';

const state = {
  token: localStorage.getItem(TOKEN_KEY) || null,
  faculties: [],
  departments: [],
  specialties: [],
  modules: [],
};

let currentEdit = {
  resource: null,
  id: null,
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getAuthHeaders(hasBody = false) {
  const headers = {};
  if (hasBody) headers['Content-Type'] = 'application/json';
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  return headers;
}

function showAuthError(msg) {
  const box = document.getElementById('authError');
  if (!box) return;
  box.textContent = msg;
  box.style.display = 'block';
}

function hideAuthError() {
  const box = document.getElementById('authError');
  if (!box) return;
  box.textContent = '';
  box.style.display = 'none';
}

function setLoggedIn(loggedIn) {
  document.getElementById('loginSection').style.display = loggedIn ? 'none' : 'flex';
  document.getElementById('dashboardSection').style.display = loggedIn ? 'block' : 'none';
  document.getElementById('logoutBtn').style.display = loggedIn ? 'inline-block' : 'none';
}

function logout() {
  state.token = null;
  localStorage.removeItem(TOKEN_KEY);
  const accountsSection = document.getElementById('adminAccountsSection');
  if (accountsSection) accountsSection.style.display = 'none';
  setLoggedIn(false);
}

async function login(username, password) {
  hideAuthError();
  try {
    const res = await fetch(`${AUTH_BASE}/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (res.status === 400 || res.status === 401 || res.status === 403) {
      showAuthError('Identifiant ou mot de passe incorrect.');
      return;
    }
    if (!res.ok) {
      showAuthError(`Erreur serveur django-auth (HTTP ${res.status}).`);
      return;
    }

    const data = await res.json();
    const token = data.access || data.token;
    if (!token) {
      showAuthError('Jeton JWT manquant dans la réponse de django-auth.');
      return;
    }

    state.token = token;
    localStorage.setItem(TOKEN_KEY, token);
    setLoggedIn(true);
    const currentUser = await loadCurrentUser();
    const accountsSection = document.getElementById('adminAccountsSection');
    if (accountsSection) accountsSection.style.display = currentUser.is_superuser ? 'block' : 'none';
    await loadAllData();
  } catch (err) {
    console.error(err);
    showAuthError('Erreur serveur : impossible de contacter django-auth (port 4001).');
  }
}

async function loadCurrentUser() {
  const res = await fetch(`${AUTH_BASE}/me/`, {
    headers: { Authorization: `Bearer ${state.token}` },
  });
  if (!res.ok) throw new Error('Impossible de vérifier les droits du compte.');
  return res.json();
}

function showCreateAdminMessage(message, isError = false) {
  const box = document.getElementById('createAdminMessage');
  if (!box) return;
  box.textContent = message;
  box.style.color = isError ? '#b42318' : '#16794b';
}

async function createAdminAccount(form) {
  const formData = new FormData(form);
  const username = String(formData.get('username') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const confirmation = document.getElementById('confirmAdminPassword').value;

  if (password !== confirmation) {
    showCreateAdminMessage('Les deux mots de passe ne correspondent pas.', true);
    return;
  }
  if (password.length < 8) {
    showCreateAdminMessage('Le mot de passe doit contenir au moins 8 caractères.', true);
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  showCreateAdminMessage('Création du compte en cours…');
  try {
    const res = await fetch(`${AUTH_BASE}/admins/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${state.token}`,
      },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = data.detail || Object.values(data).flat().join(' ');
      throw new Error(detail || `Erreur serveur (HTTP ${res.status}).`);
    }
    form.reset();
    showCreateAdminMessage(`Compte administrateur « ${data.user.username} » créé avec succès.`);
  } catch (err) {
    showCreateAdminMessage(err.message || 'Impossible de créer le compte.', true);
  } finally {
    submitButton.disabled = false;
  }
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(options.body !== undefined),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    logout();
    showAuthError('Session expirée ou non autorisée. Reconnectez-vous.');
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Erreur API (${res.status}) : ${detail}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

async function loadAllData() {
  const [faculties, departments, specialties, modules] = await Promise.all([
    apiRequest('/faculties/'),
    apiRequest('/departments/'),
    apiRequest('/specialties/'),
    apiRequest('/modules/'),
  ]);

  state.faculties = Array.isArray(faculties) ? faculties : faculties.results || [];
  state.departments = Array.isArray(departments) ? departments : departments.results || [];
  state.specialties = Array.isArray(specialties) ? specialties : specialties.results || [];
  state.modules = Array.isArray(modules) ? modules : modules.results || [];

  renderUI();
}

function renderActionButtons(resource, id) {
  return `
    <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
      <button type="button" class="btn-nav-outline" style="padding:0.28rem 0.65rem; font-size:0.8rem;" onclick="openEditModal('${resource}', ${id})">Modifier</button>
      <button type="button" class="btn-danger-sm" onclick="deleteItem('${resource}', ${id})">Supprimer</button>
    </div>
  `;
}

function renderUI() {
  document.getElementById('countFac').textContent = state.faculties.length;
  document.getElementById('countDept').textContent = state.departments.length;
  document.getElementById('countSpec').textContent = state.specialties.length;
  document.getElementById('countMod').textContent = state.modules.length;

  // Populate Create Form Dropdowns
  document.getElementById('deptFacultySelect').innerHTML = state.faculties
    .map((f) => `<option value="${f.id}">${escapeHtml(f.name)} (${escapeHtml(f.code)})</option>`)
    .join('');

  document.getElementById('specDeptSelect').innerHTML = state.departments
    .map((d) => `<option value="${d.id}">${escapeHtml(d.faculty_name || '')} → ${escapeHtml(d.name)}</option>`)
    .join('');

  document.getElementById('modSpecSelect').innerHTML = state.specialties
    .map((s) => `<option value="${s.id}">${escapeHtml(s.department_name || '')} → ${escapeHtml(s.name)}</option>`)
    .join('');

  // Render Tables with Modifier + Supprimer
  document.getElementById('facultiesTableBody').innerHTML = state.faculties
    .map(
      (f) => `
      <tr>
        <td><strong>${escapeHtml(f.code)}</strong></td>
        <td>${escapeHtml(f.name)}</td>
        <td>${escapeHtml(f.address || '-')}</td>
        <td>${f.latitude}, ${f.longitude}</td>
        <td>${renderActionButtons('faculties', f.id)}</td>
      </tr>`
    )
    .join('');

  document.getElementById('departmentsTableBody').innerHTML = state.departments
    .map(
      (d) => `
      <tr>
        <td><strong>${escapeHtml(d.name)}</strong></td>
        <td>${escapeHtml(d.faculty_name || d.faculty)}</td>
        <td>${escapeHtml(d.slogan || '-')}</td>
        <td>${renderActionButtons('departments', d.id)}</td>
      </tr>`
    )
    .join('');

  document.getElementById('specialtiesTableBody').innerHTML = state.specialties
    .map(
      (s) => `
      <tr>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${escapeHtml(s.level)} (${escapeHtml(s.duration || '')})</td>
        <td>${escapeHtml(s.department_name || s.department)}</td>
        <td>${renderActionButtons('specialties', s.id)}</td>
      </tr>`
    )
    .join('');

  document.getElementById('modulesTableBody').innerHTML = state.modules
    .map(
      (m) => `
      <tr>
        <td><strong>${escapeHtml(m.code || '-')}</strong></td>
        <td>${escapeHtml(m.name)}</td>
        <td>${escapeHtml(m.specialty_name || m.specialty)}</td>
        <td>${escapeHtml(m.semester)} · Coeff. ${m.coefficient} · ${m.credits} crédits</td>
        <td>${renderActionButtons('modules', m.id)}</td>
      </tr>`
    )
    .join('');
}

window.closeEditModal = function () {
  currentEdit = { resource: null, id: null };
  document.getElementById('editModal').classList.remove('open');
};

window.openEditModal = function (resource, id) {
  const list = state[resource] || [];
  const item = list.find((x) => Number(x.id) === Number(id));
  if (!item) return;

  currentEdit = { resource, id };
  const titleEl = document.getElementById('editModalTitle');
  const fieldsBox = document.getElementById('editFormFields');

  if (resource === 'faculties') {
    titleEl.textContent = `Modifier la Faculté (${item.code})`;
    fieldsBox.innerHTML = `
      <div class="form-group">
        <label class="form-label">Code</label>
        <input type="text" name="code" class="form-control" value="${escapeHtml(item.code)}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Nom de la faculté</label>
        <input type="text" name="name" class="form-control" value="${escapeHtml(item.name)}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Slogan / Domaines</label>
        <input type="text" name="slogan" class="form-control" value="${escapeHtml(item.slogan || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Adresse / Localisation</label>
        <input type="text" name="address" class="form-control" value="${escapeHtml(item.address || '')}" />
      </div>
      <div class="form-group form-row-2">
        <div>
          <label class="form-label">Latitude</label>
          <input type="number" step="any" name="latitude" class="form-control" value="${item.latitude}" required />
        </div>
        <div>
          <label class="form-label">Longitude</label>
          <input type="number" step="any" name="longitude" class="form-control" value="${item.longitude}" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">URL Image (optionnel)</label>
        <input type="text" name="image_url" class="form-control" value="${escapeHtml(item.image_url || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea name="description" class="form-control" rows="3">${escapeHtml(item.description || '')}</textarea>
      </div>
    `;
  } else if (resource === 'departments') {
    titleEl.textContent = 'Modifier le Département';
    const facOptions = state.faculties
      .map(
        (f) =>
          `<option value="${f.id}" ${Number(f.id) === Number(item.faculty) ? 'selected' : ''}>${escapeHtml(f.name)} (${escapeHtml(f.code)})</option>`
      )
      .join('');
    fieldsBox.innerHTML = `
      <div class="form-group">
        <label class="form-label">Faculté de rattachement</label>
        <select name="faculty" class="form-control" required>${facOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">Nom du département</label>
        <input type="text" name="name" class="form-control" value="${escapeHtml(item.name)}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Slogan / Spécialisation</label>
        <input type="text" name="slogan" class="form-control" value="${escapeHtml(item.slogan || '')}" />
      </div>
    `;
  } else if (resource === 'specialties') {
    titleEl.textContent = 'Modifier la Spécialité';
    const deptOptions = state.departments
      .map(
        (d) =>
          `<option value="${d.id}" ${Number(d.id) === Number(item.department) ? 'selected' : ''}>${escapeHtml(d.faculty_name || '')} → ${escapeHtml(d.name)}</option>`
      )
      .join('');
    const levels = ['Licence', 'Master', 'Ingénieur'];
    const levelOptions = levels
      .map((lvl) => `<option value="${lvl}" ${String(item.level) === lvl ? 'selected' : ''}>${lvl}</option>`)
      .join('');
    fieldsBox.innerHTML = `
      <div class="form-group">
        <label class="form-label">Département</label>
        <select name="department" class="form-control" required>${deptOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">Intitulé de la spécialité</label>
        <input type="text" name="name" class="form-control" value="${escapeHtml(item.name)}" required />
      </div>
      <div class="form-group form-row-2">
        <div>
          <label class="form-label">Niveau</label>
          <select name="level" class="form-control">${levelOptions}</select>
        </div>
        <div>
          <label class="form-label">Durée</label>
          <input type="text" name="duration" class="form-control" value="${escapeHtml(item.duration || '')}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Objectifs de la formation</label>
        <textarea name="objectives" class="form-control" rows="3">${escapeHtml(item.objectives || '')}</textarea>
      </div>
    `;
  } else if (resource === 'modules') {
    titleEl.textContent = 'Modifier le Module';
    const specOptions = state.specialties
      .map(
        (s) =>
          `<option value="${s.id}" ${Number(s.id) === Number(item.specialty) ? 'selected' : ''}>${escapeHtml(s.department_name || '')} → ${escapeHtml(s.name)}</option>`
      )
      .join('');
    fieldsBox.innerHTML = `
      <div class="form-group">
        <label class="form-label">Spécialité</label>
        <select name="specialty" class="form-control" required>${specOptions}</select>
      </div>
      <div class="form-group form-row-2">
        <div>
          <label class="form-label">Code</label>
          <input type="text" name="code" class="form-control" value="${escapeHtml(item.code || '')}" />
        </div>
        <div>
          <label class="form-label">Semestre</label>
          <input type="text" name="semester" class="form-control" value="${escapeHtml(item.semester || 'S1')}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Intitulé du module</label>
        <input type="text" name="name" class="form-control" value="${escapeHtml(item.name)}" required />
      </div>
      <div class="form-group form-row-2">
        <div>
          <label class="form-label">Coefficient</label>
          <input type="number" name="coefficient" class="form-control" value="${item.coefficient}" min="1" />
        </div>
        <div>
          <label class="form-label">Crédits</label>
          <input type="number" name="credits" class="form-control" value="${item.credits}" min="1" />
        </div>
      </div>
    `;
  }

  document.getElementById('editModal').classList.add('open');
};

window.deleteItem = async function (resource, id) {
  if (!confirm('Confirmer la suppression ?')) return;
  try {
    await apiRequest(`/${resource}/${id}/`, { method: 'DELETE' });
    await loadAllData();
  } catch (err) {
    alert(err.message);
  }
};

function bindForm(formId, resource, buildPayload) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData(form);
      await apiRequest(`/${resource}/`, {
        method: 'POST',
        body: JSON.stringify(buildPayload(fd)),
      });
      form.reset();
      await loadAllData();
    } catch (err) {
      alert(err.message);
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    await login(u, p);
  });

  document.getElementById('logoutBtn').addEventListener('click', logout);

  const createAdminForm = document.getElementById('createAdminForm');
  if (createAdminForm) {
    createAdminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await createAdminAccount(e.currentTarget);
    });
  }

  document.getElementById('closeEditModalBtn').addEventListener('click', closeEditModal);
  document.getElementById('cancelEditModalBtn').addEventListener('click', closeEditModal);
  document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') closeEditModal();
  });

  document.getElementById('editItemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentEdit.resource || !currentEdit.id) return;

    const fd = new FormData(e.target);
    const payload = {};
    for (const [key, val] of fd.entries()) {
      payload[key] = typeof val === 'string' ? val.trim() : val;
    }

    if (payload.code !== undefined) payload.code = payload.code.toUpperCase();
    if (payload.faculty !== undefined) payload.faculty = Number(payload.faculty);
    if (payload.department !== undefined) payload.department = Number(payload.department);
    if (payload.specialty !== undefined) payload.specialty = Number(payload.specialty);
    if (payload.latitude !== undefined) payload.latitude = parseFloat(payload.latitude) || 36.7575;
    if (payload.longitude !== undefined) payload.longitude = parseFloat(payload.longitude) || 3.4712;
    if (payload.coefficient !== undefined) payload.coefficient = Number(payload.coefficient) || 2;
    if (payload.credits !== undefined) payload.credits = Number(payload.credits) || 4;

    try {
      await apiRequest(`/${currentEdit.resource}/${currentEdit.id}/`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      closeEditModal();
      await loadAllData();
    } catch (err) {
      alert(err.message);
    }
  });

  bindForm('addFacultyForm', 'faculties', (fd) => ({
    code: String(fd.get('code') || '').trim().toUpperCase(),
    name: String(fd.get('name') || '').trim(),
    slogan: String(fd.get('slogan') || '').trim(),
    address: String(fd.get('address') || '').trim(),
    latitude: parseFloat(fd.get('latitude')) || 36.7575,
    longitude: parseFloat(fd.get('longitude')) || 3.4712,
    image_url: String(fd.get('image_url') || '').trim(),
    description: String(fd.get('description') || '').trim(),
  }));

  bindForm('addDepartmentForm', 'departments', (fd) => ({
    faculty: Number(fd.get('faculty')),
    name: String(fd.get('name') || '').trim(),
    slogan: String(fd.get('slogan') || '').trim(),
  }));

  bindForm('addSpecialtyForm', 'specialties', (fd) => ({
    department: Number(fd.get('department')),
    name: String(fd.get('name') || '').trim(),
    level: String(fd.get('level') || 'Licence'),
    duration: String(fd.get('duration') || '3 ans').trim(),
    objectives: String(fd.get('objectives') || '').trim(),
  }));

  bindForm('addModuleForm', 'modules', (fd) => ({
    specialty: Number(fd.get('specialty')),
    code: String(fd.get('code') || '').trim().toUpperCase(),
    semester: String(fd.get('semester') || 'S1').trim(),
    name: String(fd.get('name') || '').trim(),
    coefficient: Number(fd.get('coefficient')) || 2,
    credits: Number(fd.get('credits')) || 4,
  }));

  if (state.token) {
    setLoggedIn(true);
    try {
      const currentUser = await loadCurrentUser();
      const accountsSection = document.getElementById('adminAccountsSection');
      if (accountsSection) accountsSection.style.display = currentUser.is_superuser ? 'block' : 'none';
      await loadAllData();
    } catch (_) {
      logout();
    }
  } else {
    setLoggedIn(false);
  }
});