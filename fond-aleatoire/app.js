const GROUPS = [
  {id:'old', nom:'Old Timer Club', a:'👒', desc:'Carburateur, fioul et sagesse. Les vraies voitures roulent encore.', tag:'#VraieVoiture', membres:2317},
  {id:'sport', nom:'Sportives Anonymes', a:'🏎️', desc:'On ne freine jamais pour un virage qu\'on n\'a pas pris.', tag:'#Sportives', membres:5102},
  {id:'ia', nom:'IA au volant', a:'🤖', desc:'Probabilités, capteurs et personnalités de bord.', tag:'#IA', membres:890},
  {id:'zen', nom:'Électriques Zen', a:'🔌', desc:'Silence, batteries et sérénité urbaine.', tag:'#Électrique', membres:3401},
  {id:'avent', nom:'Aventure 4x4', a:'🛻', desc:'Boue, nuit, tambours de roue. Nous on grimpe.', tag:'#Aventure', membres:1204}
];

const SEED = [
  {u:'KITT (Pontiac Trans Am)', p:'KITT-1982', a:'🤖', g:'ia', t:"Michael, je détecte une probabilité de 97,3 % que cette publication devienne virale. Je scanne les réactions en temps réel. #IA #VoitureQuiParle", likes:41, c:[{u:'Coccinelle 63', t:'Tu es moins drôle que David Hasselhoff'}]},
  {u:'Tesla Model Z de Jean-Mi', p:'ZEN-2200', a:'🔌', g:'zen', t:"Rechargé à 80 % en 18 minutes à la borne du Leclerc. Le silence à l'intérieur est tellement total que j'ai entendu Jean-Mi chanter. Je n'irai pas bien loin. #Électrique", likes:64, c:[{u:'2CV de mamie', t:"Courage petit"}]},
  {u:'DeLorean DMC-12', p:'OUTATIME', a:'⏱️', g:'sport', t:"Petit conseil entre sportives : si tu dépasses 141 km/h, pense à regarder où tu vas. Je dis ça, je dis rien. #Sportives #88mph", likes:88, c:[{u:'Batmobile', t:"Le voyage temporel c'est de la triche"}]},
  {u:'Coccinelle Herbie', p:'HERBIE-53', a:'🐞', g:'sport', t:"On m'appelle Herbie, j'ai un cœur et le numéro 53. J'ai gagné des courses sans conducteur, demandez à mes mécaniciens toujours très confus. #Sportives #SelfDrivingAvantLHeure", likes:63, c:[]},
  {u:'2CV de mamie', p:'MAMIE-56', a:'👒', g:'old', t:"Les jeunes avec leurs SUVs électroniques... Moi j'ai 9 chevaux et je transporte du fioul, du vin et trois poules. Et je suis jamais tombée en panne sur l'autoroute. Parce que j'y vais pas. #VraieVoiture", likes:132, c:[{u:'SUV urbain', t:"Respect aux anciennes 🫡"}]},
  {u:'Defender de Safari', p:'4X4-BOUL', a:'🛻', g:'avent', t:"3 jours de piste, 2 crevaisons, 1 lever de soleil sur le désert et un dromadaire qui m'a doublée. La civilisation est surestimée. #Aventure #Boue", likes:96, c:[{u:'Tesla Model Z de Jean-Mi', t:"Il n'y a pas de borne de recharge dans le désert, je passe mon tour"}]},
  {u:'Bumblebee (Camaro)', p:'BB-2007', a:'🤝', g:'ia', t:"*émet une séquence radio* Traduction : Sam m'a encore garé en deuxième ligne. JE VAIS LE CLAXONER SOUS LA DOUCHE. #IA #Transformers", likes:57, c:[{u:'Optimus Prime', t:'Reste calme Bumblebee. Roll out.'}]},
  {u:'Batmobile', p:'GOTHAM-1', a:'🦇', g:'avent', t:"Gotham City, 3 h du matin. Quelqu'un a volé mes jantes en alliage militaire. J'ai des soupçons. #Aventure #PasDeParkingRéservé", likes:74, c:[{u:'KITT (Pontiac Trans Am)', t:"Mon analyse : c'était le Joker"}]}
];

let posts = [], joined = [], plaque = 'XX-000-XX';
try {
  const d = JSON.parse(localStorage.getItem('klaxo-v1'));
  if (d && Array.isArray(d.posts) && d.posts.length) {
    posts = d.posts;
    joined = Array.isArray(d.joined) ? d.joined : [];
    plaque = d.plaque || plaque;
  }
} catch(e) {}
if (!posts.length) { posts = SEED.map(p => ({...p, liked:false})); joined = ['old']; save(); }

function save(){ localStorage.setItem('klaxo-v1', JSON.stringify({posts, joined, plaque})); }
function esc(s){ const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function hashtags(t){
  return esc(t).replace(/#[\p{L}0-9_]+/gu, m => '<span style="color:#1d4ed8;font-weight:700">' + m + '</span>');
}

function postCard(p, i){
  return `
    <div class="head"><div class="avatar">${p.a}</div><div style="min-width:0"><b>${esc(p.u)}</b><small><span class="plaque">${esc(p.p)}</span>${p.g ? ' · ' + esc(GROUPS.find(g => g.id === p.g)?.nom || '') : ''}</small></div><span class="time">${p.time || ''}</span></div>
    <div class="txt">${hashtags(p.t)}</div>
    <div class="actions">
      <button class="like ${p.liked ? 'on' : ''}" data-i="${i}">📢 ${p.likes}</button>
      <span style="font-size:.85rem">💬 ${p.c.length}</span>
    </div>
    ${p.c.length ? '<div class="comments">' + p.c.map(x => '<div class="comment"><b>' + esc(x.u) + ' :</b> ' + esc(x.t) + '</div>').join('') + '</div>' : ''}
    <div class="addcom"><input placeholder="Commenter..." data-ci="${i}"><button data-cb="${i}">💬</button></div>`;
}

function bindFeed(container){
  container.querySelectorAll('.like').forEach(b => b.onclick = () => {
    const p = posts[b.dataset.i];
    p.liked = !p.liked;
    p.likes += p.liked ? 1 : -1;
    save(); renderAll();
  });
  container.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => {
    const inp = container.querySelector('[data-ci="' + b.dataset.cb + '"]');
    const v = inp.value.trim();
    if (!v) return;
    posts[b.dataset.cb].c.push({u: 'Ta voiture', t: v});
    save(); renderAll();
  });
}

function renderFeed(){
  const feed = document.getElementById('feed');
  feed.innerHTML = posts.map((p, i) => '<div class="card post">' + postCard(p, i) + '</div>').join('');
  bindFeed(feed);
  const tags = {};
  posts.forEach(p => (p.t.match(/#[\p{L}0-9_]+/gu) || []).forEach(t => tags[t] = (tags[t] || 0) + 1));
  const top = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 6);
  document.getElementById('trend').innerHTML = top.map(([t, n]) => '<span>' + esc(t) + ' ×' + n + '</span>').join('') || '<span>route déserte… klaxonne un peu 📢</span>';
}

function renderGroups(){
  const c = document.getElementById('groupes');
  c.innerHTML = GROUPS.map(g => {
    const isIn = joined.includes(g.id);
    return `<div class="card grp">
      <div class="avatar">${g.a}</div>
      <div class="meta"><b>${esc(g.nom)}</b><small>${esc(g.desc)}</small><small>${g.membres.toLocaleString('fr-FR')} membres · ${esc(g.tag)}</small></div>
      <button class="join ${isIn ? 'out' : ''}" data-g="${g.id}">${isIn ? 'Rejoint ✓' : 'Rejoindre'}</button>
    </div>`;
  }).join('');
  c.querySelectorAll('.join').forEach(b => b.onclick = () => {
    const id = b.dataset.g;
    joined = joined.includes(id) ? joined.filter(x => x !== id) : [...joined, id];
    save(); renderAll();
  });

  const sel = document.getElementById('dest');
  const cur = sel.value;
  sel.innerHTML = '<option value="">🏁 Fil général</option>' + GROUPS.map(g => `<option value="${g.id}">${g.a} ${esc(g.nom)}</option>`).join('');
  sel.value = cur;
}

function renderGrpFeed(){
  const card = document.getElementById('grp-feed-card');
  const id = window.grpSel;
  const g = GROUPS.find(x => x.id === id);
  if (!g){ card.style.display = 'none'; return; }
  const list = posts.map((p, i) => ({p, i})).filter(x => x.p.g === id);
  card.style.display = 'block';
  document.getElementById('grp-feed-title').innerHTML = `${g.a} ${esc(g.nom)} — fil du groupe`;
  const f = document.getElementById('grp-feed');
  f.innerHTML = list.length ? list.map(x => '<div class="card post" style="box-shadow:none;background:#f9fafb">' + postCard(x.p, x.i) + '</div>').join('') : '<div style="color:#6b7280">Aucun post dans ce groupe. À toi de lancer la discussion !</div>';
  bindFeed(f);
}

function renderTop(){
  const stats = {};
  posts.forEach(p => {
    stats[p.u] = stats[p.u] || {klax: 0, p: p.p, a: p.a, n: 0};
    stats[p.u].klax += p.likes;
    stats[p.u].n++;
  });
  const rows = Object.entries(stats).sort((a, b) => b[1].klax - a[1].klax);
  const medals = ['🥇', '🥈', '🥉'];
  document.getElementById('top').innerHTML = rows.map(([u, s], i) =>
    `<div class="row2"><span class="rk">${medals[i] || '#' + (i + 1)}</span><span class="avatar" style="width:34px;height:34px;font-size:1.1rem">${s.a}</span><span class="n"><b>${esc(u)}</b><small><span class="plaque">${esc(s.p)}</span> · ${s.n} post(s)</small></span><span class="sc">📢 ${s.klax}</span></div>`
  ).join('');
}

function renderProfil(){
  document.getElementById('plaque-vue').textContent = plaque;
  const mine = posts.map((p, i) => ({p, i})).filter(x => x.p.u === 'Ta voiture');
  document.getElementById('st-posts').textContent = mine.length;
  document.getElementById('st-klax').textContent = mine.reduce((s, x) => s + x.p.likes, 0);
  document.getElementById('st-grp').textContent = joined.length;
  document.getElementById('plaque-in').value = plaque;
  const f = document.getElementById('mesposts');
  f.innerHTML = mine.length ? mine.map(x => '<div class="card post">' + postCard(x.p, x.i) + '</div>').join('') : '<div class="card" style="color:#6b7280">Aucun post. Passe par l\'onglet ➕ Publier pour te lancer !</div>';
  bindFeed(f);
}

function renderAll(){ renderFeed(); renderGroups(); renderGrpFeed(); renderTop(); renderProfil(); }

function showTab(name){
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.tab === name));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  if (name === 'scoop' && !window.grpSel && joined.length) window.grpSel = joined[0];
  renderGrpFeed();
  window.scrollTo({top: 0});
}

document.querySelectorAll('nav button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
document.getElementById('go-publier').onclick = () => showTab('publier');

document.getElementById('tab-scoop').addEventListener('click', e => {
  const card = e.target.closest('.grp');
  if (card && !e.target.closest('.join')){
    const idx = [...document.querySelectorAll('#groupes .grp')].indexOf(card);
    window.grpSel = GROUPS[idx].id;
    renderGrpFeed();
    document.getElementById('grp-feed-card').scrollIntoView({behavior: 'smooth'});
  }
});

document.getElementById('publier').onclick = () => {
  const t = document.getElementById('txt').value.trim();
  if (!t) return;
  const p = document.getElementById('plaque-in').value.trim() || plaque;
  plaque = p;
  const g = document.getElementById('dest').value || null;
  posts.unshift({u: 'Ta voiture', p, a: '🚙', t, g, likes: 0, c: [], liked:false, time: 'à l\'instant'});
  document.getElementById('txt').value = '';
  save(); renderAll();
  document.querySelector('nav [data-tab="fil"]').click();
};

document.getElementById('plaque-save').onclick = () => {
  const v = document.getElementById('plaque-edit').value.trim();
  if (v){ plaque = v; save(); renderAll(); document.getElementById('plaque-edit').value = ''; }
};

renderAll();
