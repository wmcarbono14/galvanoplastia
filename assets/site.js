{
const $ = id => document.getElementById(id);

// menu de módulos (celular)
const mb = $('menu'), dr = $('drawer');
if (mb && dr) mb.addEventListener('click', () => { const o = dr.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
const cur = document.querySelector('.mods a[aria-current]');
if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

// rótulos das tabelas empilhadas no celular
document.querySelectorAll('.stack').forEach(t => {
  const h = [...t.querySelectorAll('thead th')].map(th => th.textContent);
  t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => { if (!c.dataset.l) c.dataset.l = h[i] || ''; }));
});

// ampliar imagens
const lb = $('lb');
if (lb) {
  const im = lb.querySelector('img'), tx = lb.querySelector('p');
  const close = () => lb.classList.remove('open');
  document.querySelectorAll('[data-zoom] img').forEach(img => {
    const box = img.closest('[data-zoom]');
    box.tabIndex = 0; box.setAttribute('role', 'button'); box.setAttribute('aria-label', 'Ampliar: ' + img.alt);
    const open = () => { im.src = img.src; im.alt = img.alt; const cap = img.closest('figure')?.querySelector('figcaption'); tx.textContent = cap ? cap.textContent : img.alt; lb.classList.add('open'); $('lbx').focus(); };
    box.addEventListener('click', open);
    box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('lbx').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// glossário
const gs = $('gsearch');
if (gs) {
  const arts = [...document.querySelectorAll('#glist article')];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let letter = '';
  const run = () => {
    const q = norm(gs.value.trim()); let n = 0;
    arts.forEach(a => { const ok = (!letter || a.dataset.l === letter) && (!q || norm(a.textContent).includes(q)); a.hidden = !ok; if (ok) n++; });
    $('gcount').textContent = n === 1 ? '1 termo' : n + ' termos';
  };
  gs.addEventListener('input', run);
  $('gletters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    letter = b.dataset.l;
    $('gletters').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    run();
  });
  run();
}

// quiz
const qb = $('quizbox');
if (qb) {
  const qs = [...qb.querySelectorAll('.qq')];
  const score = () => {
    const done = qs.filter(q => q.dataset.done), ok = done.filter(q => q.dataset.done === 'ok').length;
    $('qscore').textContent = done.length ? `Você acertou ${ok} de ${done.length}` + (done.length === qs.length ? ` (${Math.round(100 * ok / qs.length)} %).` : '.') : '';
  };
  qs.forEach(q => q.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || q.dataset.done) return;
    const c = +q.dataset.c, i = +b.dataset.i, opts = q.querySelectorAll('.opt');
    opts[c].classList.add('right'); if (i !== c) b.classList.add('wrong');
    q.dataset.done = i === c ? 'ok' : 'no';
    q.querySelector('.fb').textContent = (i === c ? 'Certo! ' : 'Não foi dessa vez. ') + q.dataset.e;
    score();
  }));
  $('qreset').addEventListener('click', () => {
    qs.forEach(q => { delete q.dataset.done; q.querySelectorAll('.opt').forEach(o => o.classList.remove('right', 'wrong')); q.querySelector('.fb').textContent = ''; });
    score(); qs[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
}
