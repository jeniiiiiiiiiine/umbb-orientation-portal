/* UMBB Orientation Chatbot - local catalogue assistant (no external AI/API key required) */
(() => {
  const port = window.location.port;
  const API = ['8080','3000','5500'].includes(port)
    ? 'http://127.0.0.1:4000/api' : '/api';
  let catalogue = { faculties: [], departments: [], specialties: [], modules: [] };
  const norm = (s) => String(s || '').toLocaleLowerCase('fr')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const getList = async (url) => {
    try {
      const r = await fetch(`${API}${url}`);
      if (!r.ok) return [];
      const j = await r.json();
      return Array.isArray(j) ? j : (j.results || []);
    } catch (_) { return []; }
  };

  function addMessage(text, who='bot', html=false) {
    const log = document.getElementById('umbbChatMessages');
    const item = document.createElement('div');
    item.className = `umbb-chat-msg ${who}`;
    const bubble = document.createElement('div');
    bubble.className = 'umbb-chat-bubble';
    if (html) bubble.innerHTML = text; else bubble.textContent = text;
    item.appendChild(bubble);
    log.appendChild(item);
    log.scrollTop = log.scrollHeight;
  }

  function answer(question) {
    const q = norm(question);
    const faq = window.UMBB_FAQ || [];
    const faqTokens = q.split(/[^a-z0-9\\u0600-\\u06ff]+/).filter(t => t.length > 2);
    const faqMatches = faq.map(item => {
      const hay = norm(item.question + ' ' + item.answer + ' ' + item.category);
      const score = faqTokens.reduce((n, token) => n + (hay.includes(token) ? 1 : 0), 0);
      return {...item, score};
    }).filter(x => x.score >= 2).sort((a,b) => b.score-a.score);
    if (faqMatches.length && faqTokens.length) {
      const best = faqMatches.slice(0,3);
      return best.map(item => `<div class="umbb-faq-answer"><strong>${esc(item.question)}</strong><p>${esc(item.answer)}</p></div>`).join('');
    }
    if (/^(salut|bonjour|bonsoir|salam|السلام|سلام|مرحبا|hi|hello)(\b|$)/.test(q)) {
      return "Bonjour ! مرحبا بك في مساعد التوجيه UMBB. Posez-moi une question sur les facultés, départements, spécialités ou modules.";
    }
    if (/(merci|شكرا|بارك الله)/.test(q)) return "Avec plaisir ! بالتوفيق في اختيار تخصصك.";
    if (/(qui es tu|ton role|واش تدير|من انت)/.test(q))
      return "Je suis l'assistant d'orientation du portail UMBB. Je peux rechercher une faculté, un département, une spécialité ou un module dans le catalogue du site.";

    const all = [
      ...catalogue.faculties.map(x => ({type:'Faculté', name:x.name, code:x.code, extra:x.slogan || x.description || '', href:`faculty.html?id=${encodeURIComponent(x.id)}`})),
      ...catalogue.departments.map(x => ({type:'Département', name:x.name, code:'', extra:x.faculty_name || '', href:x.faculty ? `faculty.html?id=${encodeURIComponent(x.faculty)}` : 'faculties.html'})),
      ...catalogue.specialties.map(x => ({type:`Spécialité ${x.level || ''}`, name:x.name, code:'', extra:`${x.department_name || ''} ${x.faculty_name || ''}`, href:x.faculty_id ? `faculty.html?id=${encodeURIComponent(x.faculty_id)}` : 'faculties.html'})),
      ...catalogue.modules.map(x => ({type:'Module', name:x.name, code:x.code || '', extra:`Coefficient ${x.coefficient ?? 'non précisé'} ${x.specialty_name || ''}`, href:'faculties.html'}))
    ];
    const tokens = q.split(/[^a-z0-9\u0600-\u06ff]+/).filter(t => t.length > 2);
    const hits = all.map(x => {
      const hay = norm(`${x.type} ${x.name} ${x.code} ${x.extra}`);
      const score = tokens.reduce((n,t) => n + (hay.includes(t) ? (x.name && norm(x.name).includes(t) ? 3 : 1) : 0), 0);
      return {...x, score};
    }).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0,5);

    if (/(faculte|facultes|كلية|الكليات)/.test(q) && !tokens.some(t => all.some(x => norm(x.name).includes(t)))) {
      if (!catalogue.faculties.length) return "Le catalogue n'est pas disponible pour le moment. Vérifiez que l'API Django fonctionne sur le port 4000.";
      return "Voici les facultés disponibles : " + catalogue.faculties.map(f => f.name).join(' ; ') + ". Précisez le domaine qui vous intéresse pour plus de détails.";
    }
    if (!hits.length) return "Je n'ai pas trouvé de correspondance dans le catalogue actuel. Essayez avec le nom d'une faculté, d'un département, d'une spécialité ou d'un module. يمكنك كتابة اسم الكلية أو التخصص.";
    return `Voici ce que j'ai trouvé :<div class="umbb-chat-results">${hits.map(h =>
      `<a href="${esc(h.href)}" class="umbb-chat-result"><strong>${esc(h.name)}</strong><span>${esc(h.type)}${h.code ? ' · '+esc(h.code) : ''}</span><small>${esc(h.extra)}</small><em>Consulter →</em></a>`
    ).join('')}</div>`;
  }

  function send() {
    const input = document.getElementById('umbbChatInput');
    const value = input.value.trim();
    if (!value) return;
    addMessage(value, 'user');
    input.value = '';
    addMessage(answer(value), 'bot', true);
  }

  function mount() {
    if (document.getElementById('umbbChatLauncher')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <button id="umbbChatLauncher" class="umbb-chat-launcher" type="button" aria-label="Ouvrir le chatbot">💬</button>
      <section id="umbbChatPanel" class="umbb-chat-panel" aria-label="Assistant de discussion" hidden>
        <header class="umbb-chat-header">
          <div><strong>Assistant UMBB</strong><small>Orientation universitaire · مساعد التوجيه</small></div>
          <button id="umbbChatClose" type="button" aria-label="Fermer">×</button>
        </header>
        <div id="umbbChatMessages" class="umbb-chat-messages">
          <div class="umbb-chat-msg bot"><div class="umbb-chat-bubble">Bonjour ! مرحبا 👋<br>Je peux répondre aux questions fréquentes et rechercher une faculté, un département, une spécialité ou un module. Posez votre question !</div></div>
        </div>
        <div class="umbb-chat-suggestions">
          <button type="button" data-question="Quelles sont les facultés ?">Les facultés</button>
          <button type="button" data-question="Je cherche une spécialité en informatique">Informatique</button>
          <button type="button" data-question="Comment trouver les modules ?">Les modules</button>
          <button type="button" data-question="Comment utiliser le portail ?">Aide portail</button>
          <a href="faq.html" class="umbb-chat-faq-link">Toutes les FAQ</a>
        </div>
        <form id="umbbChatForm" class="umbb-chat-form">
          <input id="umbbChatInput" type="text" placeholder="Écrivez votre question..." autocomplete="off" aria-label="Votre question">
          <button type="submit" aria-label="Envoyer">➤</button>
        </form>
      </section>`;
    document.body.appendChild(wrapper);
    const panel = document.getElementById('umbbChatPanel');
    document.getElementById('umbbChatLauncher').addEventListener('click', () => { panel.hidden = !panel.hidden; });
    document.getElementById('umbbChatClose').addEventListener('click', () => { panel.hidden = true; });
    document.getElementById('umbbChatForm').addEventListener('submit', e => { e.preventDefault(); send(); });
    wrapper.querySelectorAll('[data-question]').forEach(b => b.addEventListener('click', () => {
      document.getElementById('umbbChatInput').value = b.dataset.question; send();
    }));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    mount();
    const [faculties, departments, specialties, modules] = await Promise.all([
      getList('/faculties/'), getList('/departments/'), getList('/specialties/'), getList('/modules/')
    ]);
    catalogue = {faculties, departments, specialties, modules};
  });
})();