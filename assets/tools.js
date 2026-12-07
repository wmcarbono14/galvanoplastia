{
const $ = id => document.getElementById(id);
const nf = (x, d = 0) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fit = (x, d) => Math.abs(x) >= 100 ? nf(x, 0) : Math.abs(x) >= 10 ? nf(x, Math.min(d, 1)) : nf(x, d);
const num = id => { const v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? v : 0; };
const watch = (svg, draw) => { const ro = new ResizeObserver(() => draw()); ro.observe(svg.parentElement); return ro; };
const seg = (id, cb) => { const el = $(id); el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); cb(b.dataset.v); }); };
const pick = id => $(id).querySelector('[aria-pressed=true]').dataset.v;
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
const STY = '<style>text{font:500 12.5px Inter,system-ui,sans-serif;fill:#a4aac0}.w{fill:#fff;font-weight:600}.a{fill:#ffb020;font-weight:700}.c{fill:#3fd4e8;font-weight:600}</style>';

// ---------- PWM
if ($('t-pwm')) {
  const s = $('pwm-svg');
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight, D = num('pwm-d') / 100, V = num('pwm-v');
    const L = 44, R = W - 14, top = 26, bot = H - 34, n = W < 520 ? 3 : 5, per = (R - L) / n;
    const y = v => bot - (v / 40) * (bot - top);
    let p = `M${L} ${y(0)}`;
    for (let k = 0; k < n; k++) { const x0 = L + k * per, x1 = x0 + D * per; p += ` L${x0} ${y(D > 0 ? V : 0)} L${x1} ${y(D > 0 ? V : 0)} L${x1} ${y(0)} L${x0 + per} ${y(0)}`; }
    const vm = D * V;
    let g = '';
    for (let v = 0; v <= 40; v += 10) g += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="#1b2540"/>` + T(L - 8, y(v) + 4, v + ' V', 'text-anchor="end"');
    for (let k = 0; k <= n; k++) g += `<line x1="${L + k * per}" x2="${L + k * per}" y1="${top}" y2="${bot}" stroke="#1b2540"/>`;
    s.innerHTML = STY + g + `<path d="${p}" fill="none" stroke="#ffb020" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<line x1="${L}" x2="${R}" y1="${y(vm)}" y2="${y(vm)}" stroke="#3fd4e8" stroke-width="2.4" stroke-dasharray="7 5"/>` +
      T(R - 4, y(vm) - 7, 'média ' + fit(vm, 1) + ' V', 'class="c" text-anchor="end"') +
      T(L, H - 12, `tempo: cada divisão é um período de 50 µs`, '') + T(L, 16, 'tensão nos pulsos', 'class="w"');
    $('pwm-dv').textContent = Math.round(D * 100) + ' %'; $('pwm-vv').textContent = V + ' V';
    $('pwm-vm').textContent = fit(vm, 1) + ' V'; $('pwm-ton').textContent = fit(50 * D, 1) + ' µs de 50 µs';
    $('pwm-a').textContent = D <= 0 ? '90° ou mais' : Math.round(Math.acos(Math.min(1, D)) * 180 / Math.PI) + '°';
  };
  ['pwm-d', 'pwm-v'].forEach(i => $(i).addEventListener('input', draw)); watch(s, draw); draw();
}

// ---------- Harmônicas
if ($('t-harm')) {
  const s = $('harm-svg'); let tipo = '6';
  const orders = (N, t) => { const o = [1]; for (let k = 1; 6 * k - 1 <= N; k++) [6 * k - 1, 6 * k + 1].forEach(h => { if (h <= N && (t === '6' || k % 2 === 0)) o.push(h); }); return o; };
  const sg = h => h === 1 ? 1 : (Math.round(h / 6) % 2 ? -1 : 1);
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight, N = +$('harm-n').value, os = orders(N, tipo);
    const L = 40, R = W - 12, t1 = 22, b1 = Math.round(H * 0.58), t2 = b1 + 34, b2 = H - 24;
    const yA = v => (t1 + b1) / 2 - v * (b1 - t1) / 2.7;
    const pts = [], pf = [], M = 360;
    for (let i = 0; i <= M; i++) { const th = i / M * 4 * Math.PI, x = L + (R - L) * i / M; let v = 0; os.forEach(h => v += sg(h) * Math.sin(h * th) / h); pts.push(x.toFixed(1) + ' ' + yA(v).toFixed(1)); pf.push(x.toFixed(1) + ' ' + yA(Math.sin(th)).toFixed(1)); }
    const all = []; for (let h = 1; h <= N; h += 2) if (h === 1 || h % 3) all.push(h);
    const bw = Math.max(3, Math.min(26, (R - L) / all.length * 0.6));
    const yB = v => b2 - v * (b2 - t2);
    let bars = `<line x1="${L}" x2="${R}" y1="${b2}" y2="${b2}" stroke="#33405f"/>`;
    all.forEach((h, i) => {
      const x = L + (i + 0.5) * (R - L) / all.length, on = os.includes(h), v = 1 / h;
      bars += `<rect x="${(x - bw / 2).toFixed(1)}" y="${yB(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(b2 - yB(v)).toFixed(1)}" rx="2" fill="${h === 1 ? '#3fd4e8' : on ? '#ffb020' : '#2a3352'}"/>`;
      if (all.length <= 14 || h <= 13 || h % 12 === 1 || h % 12 === 11 && h < 26) bars += T(x, b2 + 15, h, 'text-anchor="middle"');
    });
    s.innerHTML = STY + `<line x1="${L}" x2="${R}" y1="${yA(0)}" y2="${yA(0)}" stroke="#1b2540"/>` +
      `<polyline points="${pf.join(' ')}" fill="none" stroke="#3fd4e8" stroke-width="1.6" stroke-dasharray="6 5" opacity=".8"/>` +
      `<polyline points="${pts.join(' ')}" fill="none" stroke="#ffb020" stroke-width="2.6" stroke-linejoin="round"/>` +
      T(L, 14, W < 520 ? 'corrente da rede × senoide de 60 Hz' : 'corrente da rede em dois ciclos (âmbar) e senoide de 60 Hz (tracejada)', 'class="w"') +
      T(L, t2 - 10, 'espectro: ordem da harmônica (× 60 Hz)', 'class="w"') + bars;
    const thd = Math.sqrt(os.filter(h => h > 1).reduce((a, h) => a + 1 / (h * h), 0)) * 100;
    $('harm-nv').textContent = N + 'ª'; $('harm-thd').textContent = nf(thd, 1) + ' %';
    const hs = os.filter(h => h > 1);
    $('harm-list').textContent = hs.length ? hs.slice(0, 6).map(h => h + 'ª').join(', ') + (hs.length > 6 ? '…' : '') : 'só a fundamental';
    $('harm-max').textContent = hs.length ? `${hs[0]}ª: ${nf(100 / hs[0], 1)} %` : '–';
  };
  $('harm-n').addEventListener('input', draw); seg('harm-tipo', v => { tipo = v; draw(); }); watch(s, draw); draw();
}

// ---------- Calculadora da fonte
if ($('t-fonte')) {
  const IC = [50, 100, 150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000];
  const VC = [6, 8, 10, 12, 15, 18, 24, 30, 36, 48];
  const DJ = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500];
  const up = (a, x) => a.find(v => v >= x - 1e-9) || null;
  const calc = () => {
    const A = num('fo-n') * num('fo-a'), J = num('fo-j'), V = num('fo-v'), m = num('fo-m'), eta = num('fo-e') || 1, fp = num('fo-fp') || 1, VL = num('fo-vl');
    const I = J * A, Im = I * (1 + m / 100), In = up(IC, Im), Vn = up(VC, V);
    const P = In && Vn ? In * Vn : NaN, Pin = P / eta, IL = Pin / (Math.sqrt(3) * VL * fp), dj = up(DJ, IL * 1.25), bar = In / 1.5;
    const r = [['Área total', fit(A, 2) + ' dm²'], ['Corrente de trabalho (J × A)', fit(I, 1) + ' A'], ['Com margem de ' + nf(m) + ' %', fit(Im, 0) + ' A'], ['Tensão nominal', Vn ? Vn + ' V' : 'acima de 48 V'],
      ['Potência de entrada (P ÷ η)', isFinite(Pin) ? fit(Pin / 1000, 1) + ' kW' : '–'], ['Corrente de linha em ' + VL + ' V', isFinite(IL) ? fit(IL, 1) + ' A' : '–'], ['Disjuntor de entrada (sugestão)', dj ? dj + ' A' : '–'], ['Shunt', In ? nf(In) + ' A / 60 mV' : '–'], ['Barramento de cobre (~1,5 A/mm²)', In ? '≈ ' + nf(Math.ceil(bar / 10) * 10) + ' mm²' : '–']];
    $('fo-res').innerHTML = `<div class="big"><small>Fonte comercial sugerida</small><strong>${Vn && In ? Vn + ' V × ' + nf(In) + ' A' : 'fora da faixa'}</strong></div><div class="big" style="grid-column:auto"><small>Potência de saída</small><strong style="font-size:24px">${isFinite(P) ? fit(P / 1000, 1) + ' kW' : '–'}</strong></div>` + r.map(([k, v]) => `<div><small>${k}</small><strong>${v}</strong></div>`).join('');
    const code = $('fo-b').value.split('|')[2], sens = ['Cu', 'Crd', 'Crh', 'Au'].includes(code);
    const vt = $('fo-tec'); vt.className = 'verdict ' + (sens ? 'warn' : 'ok');
    vt.textContent = sens ? 'Banho sensível ao ripple: prefira retificador de 12 pulsos ou fonte chaveada com IGBT (ripple abaixo de 5 %).' : 'Banho tolerante: um retificador a SCR de 6 pulsos com filtro atende. Trabalhe perto da tensão nominal (α pequeno).';
  };
  $('fo-b').addEventListener('change', () => { const [j, v] = $('fo-b').value.split('|'); $('fo-j').value = j; $('fo-v').value = v; calc(); });
  $('t-fonte').addEventListener('input', calc); $('t-fonte').addEventListener('change', calc); calc();
}

// ---------- Faraday
if ($('t-far')) {
  const MET = [['Níquel (Ni²⁺)', 58.69, 2, 8.90, 0.95], ['Cobre ácido (Cu²⁺)', 63.55, 2, 8.96, 0.98], ['Cobre cianetado (Cu⁺)', 63.55, 1, 8.96, 0.5], ['Zinco (Zn²⁺)', 65.38, 2, 7.14, 0.9], ['Cromo a partir de Cr(VI)', 52.00, 6, 7.19, 0.12], ['Estanho (Sn²⁺)', 118.71, 2, 7.29, 0.9], ['Prata (Ag⁺)', 107.87, 1, 10.49, 0.98], ['Ouro (Au⁺)', 196.97, 1, 19.3, 0.9]];
  const DJ = [5, 3, 1, 1.5, 15, 1.5, 0.5, 0.5];
  $('far-m').innerHTML = MET.map((m, i) => `<option value="${i}">${m[0]}</option>`).join('');
  $('far-m').addEventListener('change', () => { const i = +$('far-m').value; $('far-eta').value = MET[i][4]; $('far-j').value = DJ[i]; go(); });
  const s = $('far-svg'), Fc = 96485;
  const go = () => {
    const [nm, M, n, rho] = MET[+$('far-m').value], J = num('far-j'), eta = num('far-eta'), tm = num('far-t'), et = num('far-e'), A = num('far-a');
    const rate = eta * (J / 100) * 60 * M / (n * Fc * rho) * 1e4; // µm por minuto
    const e = rate * tm, tt = rate > 0 ? et / rate : NaN, I = J * A, mass = e / 1e4 * rho * A * 100;
    $('far-res').innerHTML = [['big', `Espessura depois de ${fit(tm, 1)} min`, fit(e, 2) + ' µm'], ['', 'Velocidade', fit(rate, 3) + ' µm/min'], ['', `Tempo para ${fit(et, 2)} µm`, isFinite(tt) ? (tt >= 120 ? fit(tt / 60, 1) + ' h' : fit(tt, 1) + ' min') : '–'], ['', 'Corrente total (J × A)', fit(I, 1) + ' A'], ['', 'Massa depositada', mass >= 1000 ? fit(mass / 1000, 2) + ' kg' : fit(mass, 1) + ' g'], ['', 'Carga entregue', fit(I * tm / 60, 1) + ' A·h']].map(([c, k, v]) => `<div class="${c}"><small>${k}</small><strong>${v}</strong></div>`).join('');
    const W = s.clientWidth, H = s.clientHeight, L = 48, R = W - 16, top = 24, bot = H - 36;
    const tmax = Math.max(tm, isFinite(tt) ? tt : 0, 1) * 1.15, emax = rate * tmax;
    const x = t => L + (R - L) * t / tmax, y = v => bot - (bot - top) * v / (emax || 1);
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = emax * k / 4; g += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="#1b2540"/>` + T(L - 6, y(v) + 4, fit(v, 1), 'text-anchor="end"'); }
    for (let k = 0; k <= 4; k++) { const t = tmax * k / 4; g += T(x(t), bot + 16, fit(t, 0), 'text-anchor="middle"'); }
    const mk = (t, v, c, lab, anchor) => `<line x1="${x(t)}" x2="${x(t)}" y1="${y(v)}" y2="${bot}" stroke="${c}" stroke-dasharray="4 4"/><circle cx="${x(t)}" cy="${y(v)}" r="5.5" fill="${c}"/>` + T(x(t) + (anchor === 'end' ? -8 : 8), y(v) - 8, lab, `fill="${c}" style="fill:${c};font-weight:700" text-anchor="${anchor}"`);
    s.innerHTML = STY + g + `<line x1="${x(0)}" y1="${y(0)}" x2="${x(tmax)}" y2="${y(emax)}" stroke="#ffb020" stroke-width="2.6"/>` +
      mk(tm, e, '#3fd4e8', fit(e, 1) + ' µm', x(tm) > W * 0.7 ? 'end' : 'start') + (isFinite(tt) ? mk(tt, et, '#ff6a2b', 'alvo ' + fit(tt, 1) + ' min', x(tt) > W * 0.7 ? 'end' : 'start') : '') +
      T(L, 14, 'espessura (µm) × tempo (min)', 'class="w"') + T(R, H - 4, 'minutos', 'text-anchor="end"');
  };
  $('t-far').addEventListener('input', go); watch(s, go); go();
}

// ---------- Choque
if ($('t-choque')) {
  const VV = [12, 24, 50, 120, 220, 380, 540], RR = [4000, 3250, 2500, 1550, 1350, 1200, 1150];
  const Rb = V => { if (V <= VV[0]) return RR[0]; if (V >= VV[6]) return RR[6]; for (let i = 0; i < 6; i++) if (V <= VV[i + 1]) { const f = (Math.log(V) - Math.log(VV[i])) / (Math.log(VV[i + 1]) - Math.log(VV[i])); return RR[i] + f * (RR[i + 1] - RR[i]); } };
  const Z = { ca: [[1, 'não sente', '#2b6b4a'], [10, 'sente, formiga', '#7a6a1c'], [40, 'contração: não consegue soltar', '#8a4b1d'], [1e9, 'risco de fibrilação e morte', '#8f2424']], cc: [[2, 'não sente', '#2b6b4a'], [25, 'sente, aquece', '#7a6a1c'], [150, 'contrações no liga e desliga', '#8a4b1d'], [1e9, 'risco de fibrilação e morte', '#8f2424']] };
  const s = $('ch-svg'); let tipo = 'ca', pele = 1;
  const volts = () => { const v = Math.pow(10, 3 * num('ch-v') / 100); return v < 10 ? Math.round(v * 2) / 2 : v < 100 ? Math.round(v) : Math.round(v / 5) * 5; };
  const go = () => {
    const V = volts(), R = Rb(V) * pele, I = V / R * 1000, zs = Z[tipo], zi = zs.findIndex(z => I < z[0]);
    $('ch-vv').textContent = nf(V, V < 10 ? 1 : 0) + ' V'; $('ch-r').textContent = nf(R) + ' Ω'; $('ch-i').textContent = (I < 10 ? fit(I, 1) : nf(I)) + ' mA';
    const vd = $('ch-vd'); vd.className = 'verdict ' + (zi <= 0 ? 'ok' : zi === 1 ? 'ok' : zi === 2 ? 'warn' : 'bad'); vd.textContent = 'Efeito provável: ' + zs[zi][1] + '.';
    const W = s.clientWidth, H = s.clientHeight, L = 14, Rr = W - 14, lo = Math.log10(0.3), hi = Math.log10(2000);
    const x = i => L + (Rr - L) * (Math.log10(Math.max(0.3, Math.min(2000, i))) - lo) / (hi - lo);
    const yb = 46, hb = Math.min(110, H - 110);
    let g = '', prev = 0.3;
    zs.forEach(([lim, lab, c]) => { const a = x(prev), b = x(Math.min(lim, 2000)); g += `<rect x="${a}" y="${yb}" width="${b - a}" height="${hb}" fill="${c}"/>`; if (b - a > 70) g += `<foreignObject x="${a + 4}" y="${yb + 6}" width="${b - a - 8}" height="${hb - 10}"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 12.5px Inter,sans-serif;color:#fff;line-height:1.25">${lab}</div></foreignObject>`; prev = lim; });
    [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].forEach(t => { if (W < 520 && [2, 20, 200].includes(t)) return; g += `<line x1="${x(t)}" x2="${x(t)}" y1="${yb + hb}" y2="${yb + hb + 5}" stroke="#a4aac0"/>` + T(x(t), yb + hb + 18, nf(t, t < 1 ? 1 : 0), 'text-anchor="middle"'); });
    const xi = x(I);
    s.innerHTML = STY + T(L, 18, (tipo === 'ca' ? 'corrente alternada 60 Hz' : 'corrente contínua') + ' · contato de ~1 s', 'class="w"') + g +
      `<line x1="${xi}" x2="${xi}" y1="${yb - 12}" y2="${yb + hb + 2}" stroke="#ffb020" stroke-width="3"/><path d="M${xi - 8} ${yb - 20} h16 l-8 10z" fill="#ffb020"/>` +
      T(Math.min(Math.max(xi, 60), W - 60), yb - 26, (I < 10 ? fit(I, 1) : nf(I)) + ' mA', 'class="a" text-anchor="middle"') + T(Rr, yb + hb + 36, 'corrente pelo corpo (mA, escala logarítmica)', 'text-anchor="end"');
  };
  $('ch-v').addEventListener('input', go);
  seg('ch-tipo', v => { tipo = v; go(); }); seg('ch-pele', v => { pele = +v; go(); });
  $('ch-pre').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const V = +b.dataset.v; $('ch-v').value = Math.round(100 * Math.log10(V) / 3 * 10) / 10; if (V === 540 || V === 12 || V === 18) { tipo = 'cc'; } else tipo = 'ca'; $('ch-tipo').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === tipo)); go(); });
  $('ch-v').step = 0.1; watch(s, go); go();
}
}
