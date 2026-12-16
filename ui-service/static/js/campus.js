(() => {
  const API_BASE = ['8080','3000','5500'].includes(window.location.port) ? 'http://127.0.0.1:4000/api' : '/api';
  const mapEl = document.getElementById('allCampusMap');
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function start(){
    try {
      const response = await fetch(`${API_BASE}/faculties/`);
      if (!response.ok) throw new Error(`API ${response.status}`);
      const payload = await response.json();
      const faculties = Array.isArray(payload) ? payload : (payload.results || []);
      if (!faculties.length) throw new Error('Aucun campus enregistré');
      const map = L.map(mapEl).setView([36.754,3.455],12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
      const bounds=[];
      faculties.forEach(f=>{
        const lat=Number(f.latitude), lng=Number(f.longitude);
        if(!Number.isFinite(lat)||!Number.isFinite(lng)) return;
        bounds.push([lat,lng]);
        L.marker([lat,lng]).addTo(map).bindPopup(`<strong>${esc(f.name)}</strong><br><small>${esc(f.address||'Boumerdès')}</small><br><a href="faculty.html?id=${encodeURIComponent(f.id)}">Consulter la faculté →</a>`);
      });
      if(bounds.length) map.fitBounds(bounds,{padding:[35,35]});
    } catch(err) { console.error(err); mapEl.innerHTML='<p style="padding:1rem">Impossible de charger la carte. Vérifiez que le service API (port 4000) est démarré.</p>'; }
  }
  if (typeof L === 'undefined') { mapEl.innerHTML='<p style="padding:1rem">La carte ne peut pas être chargée. Vérifiez votre connexion Internet.</p>'; } else start();
})();