document.addEventListener('DOMContentLoaded', () => {
  const data = window.UMBB_FAQ || [];
  const cats = ['Toutes les questions', ...new Set(data.map(x => x.category))];
  let active = cats[0];
  const categories = document.getElementById('faqCategories');
  const list = document.getElementById('faqList');
  const search = document.getElementById('faqSearch');
  const title = document.getElementById('faqSectionTitle');
  const count = document.getElementById('faqCount');
  const empty = document.getElementById('faqEmpty');
  const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function renderCats(){
    categories.innerHTML = cats.map(c=>`<button type="button" class="faq-category ${c===active?'active':''}" data-cat="${c}">${c}</button>`).join('');
    categories.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.cat;renderCats();renderList();}));
  }
  function renderList(){
    const term=norm(search.value);
    const shown=data.filter(x=>(active===cats[0]||x.category===active)&&(!term||norm(x.question+' '+x.answer+' '+x.category).includes(term)));
    title.textContent=active;
    count.textContent=`${shown.length} question(s)`;
    empty.hidden=shown.length!==0;
    list.innerHTML=shown.map((x,i)=>`<article class="faq-item"><button class="faq-question" type="button" aria-expanded="false"><span>${x.question}</span><span>+</span></button><div class="faq-answer" hidden>${x.answer}</div></article>`).join('');
    list.querySelectorAll('.faq-question').forEach(b=>b.addEventListener('click',()=>{const a=b.nextElementSibling;const open=a.hidden;a.hidden=!open;b.setAttribute('aria-expanded',String(open));b.lastElementChild.textContent=open?'−':'+';}));
  }
  search.addEventListener('input',renderList);
  document.getElementById('faqOpenChat').addEventListener('click',()=>{const launch=document.getElementById('umbbChatLauncher');if(launch)launch.click();});
  renderCats();renderList();
});