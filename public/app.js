(function () {
  'use strict';
  const A = window.AccessAtlas;
  const $ = id => document.getElementById(id);
  const icons = {
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
    flag: '<path d="M5 21V4m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
    book: '<path d="M4 5c5-2 7-1 8 1 2-2 5-3 8-1v14c-4-2-6-1-8 1-2-2-5-3-8-1zM12 6v14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15 8-2 5-5 3 3-6z"/>',
    sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
    swap: '<path d="M4 8h15l-3-3m4 11H5l3 3"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'
  };
  document.querySelectorAll('[data-icon]').forEach(el => {
    el.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + icons[el.dataset.icon] + '</svg>';
  });
  const reasons = ['Lift unavailable', 'Path maintenance', 'Ramp closed after rain', 'Temporary obstruction', 'Surface maintenance'];
  const storageKey = 'accessatlas-demo-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
  let scenario = Object.hasOwn(A.scenarios, saved.scenario) ? saved.scenario : 'lift';
  let overrides = {};
  for (const key of Object.keys(A.scenarios)) {
    const item = saved.overrides && saved.overrides[key];
    overrides[key] = {};
    if (item && typeof item === 'object') for (const [id, value] of Object.entries(item)) {
      if (Object.hasOwn(A.edgeById, id) && (value === null || reasons.includes(value))) overrides[key][id] = value;
    }
  }
  function save() { try { localStorage.setItem(storageKey, JSON.stringify({ scenario, overrides })); } catch { toast('Browser storage is unavailable. Changes last for this session.'); } }
  function closures() {
    const result = { ...A.scenarios[scenario].closures };
    for (const [id, reason] of Object.entries(overrides[scenario])) {
      if (reason === null) delete result[id]; else result[id] = reason;
    }
    return result;
  }
  let selection = { from: 'west', to: 'lab', profile: 'stepfree' };
  let altOpen = false, currentRoute = null, toastTimer;
  function toast(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
  }
  function option(value, text) { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; }
  for (const node of A.nodes) for (const id of ['start', 'end']) $(id).append(option(node.id, node.name));
  for (const [id, profile] of Object.entries(A.profiles)) $('profile').append(option(id, profile.label));
  for (const edge of A.edges) $('edgeSelect').append(option(edge.id, edge.name));
  const reasonOptions = $('reason');
  for (const reason of reasons) if (![...reasonOptions.options].some(o => o.value === reason)) reasonOptions.append(option(reason, reason));
  function syncControls() {
    $('start').value = selection.from; $('end').value = selection.to; $('profile').value = selection.profile;
    profileHint();
  }
  function profileHint() {
    const p = A.profiles[$('profile').value];
    $('profileHint').textContent = (p.steps ? 'Steps allowed' : 'Steps excluded') + ' · max slope ' + p.maxSlope + '% · min width ' + p.minWidth + ' m';
  }
  function renderScenarios() {
    $('scenarioButtons').replaceChildren();
    for (const [id, s] of Object.entries(A.scenarios)) {
      const b = document.createElement('button'); b.textContent = s.label; b.className = id === scenario ? 'active' : '';
      b.setAttribute('aria-pressed', String(id === scenario));
      b.onclick = () => { scenario = id; altOpen = false; save(); render(); toast(s.label + ' scenario selected'); };
      $('scenarioButtons').append(b);
    }
  }
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs = {}, text = '') {
    const el = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text) el.textContent = text;
    return el;
  }
  const mapBase = `<defs>
    <pattern id="gridPattern" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#cbded1" stroke-width=".8" opacity=".65"/></pattern>
    <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 6 0" stroke="#d2dfd3" stroke-width="1"/></pattern>
  </defs>
  <rect width="780" height="425" fill="#e7f1e6"/><rect width="780" height="425" fill="url(#gridPattern)"/>
  <path d="M0 304Q145 286 227 315T430 311T780 342V425H0Z" fill="#dbeada" opacity=".7"/>
  <g fill="#d3e5d2" stroke="#c3d7c2" stroke-width="1.2">
    <path d="M17 39h118v65H17zM15 332h80v65H15zM340 306h93v74h-93zM594 319h75v78h-75z"/>
    <path d="M672 28h85v69h-85zM360 130h69v53h-69z"/>
  </g>
  <g fill="#d4dfdf" stroke="#b9caca" stroke-width="1.5">
    <rect x="177" y="25" width="128" height="50" rx="7"/><rect x="492" y="22" width="114" height="53" rx="7"/>
    <rect x="555" y="164" width="112" height="53" rx="7"/><rect x="337" y="195" width="103" height="67" rx="7"/>
    <rect x="120" y="266" width="91" height="47" rx="7"/><rect x="527" y="330" width="47" height="62" rx="6"/>
  </g>
  <g fill="url(#hatch)" opacity=".7"><rect x="184" y="31" width="114" height="38" rx="4"/><rect x="499" y="28" width="100" height="40" rx="4"/><rect x="344" y="202" width="89" height="53" rx="4"/></g>
  <g fill="#698578" font-size="10" font-weight="650" letter-spacing="1.2">
    <text x="241" y="54" text-anchor="middle">LIBRARY</text><text x="549" y="52" text-anchor="middle">SCIENCE</text>
    <text x="611" y="194" text-anchor="middle">LAB BLOCK</text><text x="385" y="233" text-anchor="middle">COURT</text>
    <text x="165" y="293" text-anchor="middle">HALL A</text><text x="550" y="365" text-anchor="middle" font-size="8">ARTS</text>
  </g>
  <g fill="#b8d4b5" opacity=".85">
    <circle cx="43" cy="61" r="10"/><circle cx="67" cy="79" r="13"/><circle cx="101" cy="56" r="12"/>
    <circle cx="40" cy="351" r="12"/><circle cx="65" cy="371" r="11"/><circle cx="370" cy="330" r="13"/>
    <circle cx="400" cy="350" r="15"/><circle cx="617" cy="343" r="12"/><circle cx="642" cy="369" r="13"/>
    <circle cx="700" cy="52" r="13"/><circle cx="728" cy="73" r="11"/><circle cx="380" cy="151" r="11"/>
  </g>`;
  function drawMap(active, closed) {
    const map = $('campusMap'); map.innerHTML = mapBase;
    const base = svg('g'); map.append(base);
    const selected = new Set(active ? active.edges : []);
    function line(edge, attrs) {
      const a = A.nodeById[edge.a], b = A.nodeById[edge.b];
      return svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'stroke-linecap': 'round', ...attrs });
    }
    for (const edge of A.edges) {
      base.append(line(edge, { stroke: '#f8fbf6', 'stroke-width': 10 }));
      const path = line(edge, { stroke: closed[edge.id] ? '#b84b40' : '#a6bbb1', 'stroke-width': 4, 'stroke-dasharray': closed[edge.id] ? '6 7' : 'none' });
      path.append(svg('title', {}, edge.name + (closed[edge.id] ? ' — ' + closed[edge.id] : ''))); base.append(path);
    }
    for (const edge of A.edges.filter(e => selected.has(e.id))) {
      map.append(line(edge, { stroke: '#f8fffa', 'stroke-width': 12 }));
      map.append(line(edge, { stroke: '#007c78', 'stroke-width': 7 }));
    }
    for (const id of Object.keys(closed)) {
      const e = A.edgeById[id], a = A.nodeById[e.a], b = A.nodeById[e.b];
      const g = svg('g', { transform: 'translate(' + ((a.x + b.x) / 2) + ' ' + ((a.y + b.y) / 2) + ')' });
      g.append(svg('circle', { r: 10, fill: '#b84b40', stroke: '#fff', 'stroke-width': 2 }));
      g.append(svg('path', { d: 'M-4 -4 4 4M4 -4 -4 4', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
      g.append(svg('title', {}, e.name + ' — ' + closed[id])); map.append(g);
    }
    for (const n of A.nodes) {
      const chosen = n.id === selection.from || n.id === selection.to;
      map.append(svg('circle', { cx: n.x, cy: n.y, r: chosen ? 10 : 6, fill: chosen ? '#12283c' : '#fff', stroke: chosen ? '#fff' : '#67897b', 'stroke-width': chosen ? 3 : 2 }));
      if (chosen) map.append(svg('circle', { cx: n.x, cy: n.y, r: 3, fill: n.id === selection.from ? '#8cdec2' : '#f3ba62' }));
      map.append(svg('text', { x: n.x + n.dx, y: n.y + n.dy, 'text-anchor': 'middle', fill: '#243c40', stroke: '#eff7ed', 'stroke-width': 4, 'paint-order': 'stroke', 'font-size': 13, 'font-weight': 700 }, n.name));
    }
    const compass = svg('g', { transform: 'translate(743 33)' });
    compass.append(svg('text', { x: 0, y: -13, 'text-anchor': 'middle', fill: '#506e61', 'font-size': 10, 'font-weight': 700 }, 'N'));
    compass.append(svg('path', { d: 'M0 -8 6 10 0 6 -6 10Z', fill: '#506e61' })); map.append(compass);
    map.append(svg('text', { x: 14, y: 413, fill: '#5c7466', 'font-size': 10, 'font-weight': 650, 'letter-spacing': 1 }, 'SIMULATED NETWORK'));
  }
  function metric(value, label) {
    const el = document.createElement('div'); el.className = 'metric';
    const strong = document.createElement('strong'); strong.textContent = value;
    const small = document.createElement('small'); small.textContent = label; el.append(strong, small); return el;
  }
  const minutes = s => Math.max(1, Math.ceil(s / 60)) + ' min';
  function renderRoute() {
    const closed = closures();
    currentRoute = A.route(selection.from, selection.to, selection.profile, closed);
    const baseline = A.route(selection.from, selection.to, selection.profile, {});
    const blocked = A.explain(selection.from, selection.to, selection.profile, closed);
    drawMap(currentRoute, closed);
    $('metrics').replaceChildren(); $('steps').replaceChildren();
    const exp = $('explanation'); exp.className = 'explanation'; $('alternative').hidden = true;
    $('toggleAlt').textContent = 'Compare alternative'; $('toggleAlt').disabled = true;
    if (!currentRoute || selection.from === selection.to) {
      $('resultTitle').textContent = selection.from === selection.to ? 'Same location' : 'No route available';
      exp.classList.add('error'); exp.textContent = selection.from === selection.to ? 'Choose two different locations to plan a journey.' : 'No path meets these preferences with the current closures. Review the reports or choose another destination.';
      $('stepCount').textContent = ''; $('steps').textContent = 'No directions to display.'; return;
    }
    $('resultTitle').textContent = blocked.length ? 'Accessible detour' : 'Recommended route';
    $('metrics').append(metric(currentRoute.distance + ' m', 'Distance'), metric(minutes(currentRoute.seconds), 'Est. time'));
    if (blocked.length) {
      const extra = Math.max(0, currentRoute.distance - (baseline ? baseline.distance : 0));
      exp.textContent = 'Detour: ' + blocked.map(b => b.edge.name + ' — ' + b.reason).join('; ') + '. ' + extra + ' m compared with the normal route.';
    } else {
      exp.classList.add('ok'); exp.textContent = 'This route meets your selected access preferences and avoids active closures.';
    }
    $('toggleAlt').disabled = !A.alternative(selection.from, selection.to, selection.profile, closed, currentRoute);
    $('stepCount').textContent = currentRoute.edges.length + ' segments';
    currentRoute.edges.forEach((id, i) => {
      const e = A.edgeById[id], dest = A.nodeById[currentRoute.nodes[i + 1]];
      const row = document.createElement('div'); row.className = 'step';
      const num = document.createElement('span'); num.className = 'step-num'; num.textContent = i + 1;
      const info = document.createElement('div'); const title = document.createElement('strong'); title.textContent = e.name + ' → ' + dest.name;
      const sub = document.createElement('small'); sub.textContent = 'Slope ' + e.slope + '% · width ' + e.width + ' m' + (e.lift ? ' · lift' : e.steps ? ' · steps' : ' · path');
      const dist = document.createElement('span'); dist.className = 'distance'; dist.textContent = e.m + ' m';
      info.append(title, sub); row.append(num, info, dist); $('steps').append(row);
    });
    if (altOpen) renderAlternative();
  }
  function renderAlternative() {
    const alt = A.alternative(selection.from, selection.to, selection.profile, closures(), currentRoute);
    const box = $('alternative');
    if (!alt) { box.hidden = true; return; }
    box.className = 'alt-box'; box.hidden = false;
    box.textContent = alt.distance + ' m · ' + minutes(alt.seconds) + ' · via ' + alt.nodes.slice(1, -1).map(id => A.nodeById[id].name).join(', ');
    $('toggleAlt').textContent = 'Hide alternative';
  }
  function renderReports() {
    const closed = closures(), list = $('reportList'); list.replaceChildren();
    $('reportCount').textContent = Object.keys(closed).length;
    if (!Object.keys(closed).length) {
      const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'No active closures in this scenario.'; list.append(p); return;
    }
    for (const [id, reason] of Object.entries(closed)) {
      const row = document.createElement('div'); row.className = 'report-row';
      const info = document.createElement('div'), name = document.createElement('strong'), detail = document.createElement('small');
      name.textContent = A.edgeById[id].name; detail.textContent = reason + ' · ' + (overrides[scenario][id] ? 'Local report' : 'Scenario data');
      info.append(name, detail);
      const b = document.createElement('button'); b.className = 'subtle-button'; b.textContent = 'Reopen path';
      b.onclick = () => { overrides[scenario][id] = null; save(); render(); toast('Path reopened in simulation'); };
      row.append(info, b); list.append(row);
    }
  }
  function render() { renderScenarios(); renderRoute(); renderReports(); }
  function plan() {
    selection = { from: $('start').value, to: $('end').value, profile: $('profile').value };
    altOpen = false; render(); toast('Route calculated');
  }
  $('plan').onclick = plan;
  $('profile').onchange = profileHint;
  $('swap').onclick = () => { const a = $('start').value; $('start').value = $('end').value; $('end').value = a; plan(); };
  $('toggleAlt').onclick = () => {
    altOpen = !altOpen;
    if (altOpen) renderAlternative();
    else { $('alternative').hidden = true; $('toggleAlt').textContent = 'Compare alternative'; }
  };
  function openReport() {
    const free = A.edges.find(e => !closures()[e.id]); if (free) $('edgeSelect').value = free.id;
    $('reportDialog').showModal();
  }
  $('openReport').onclick = openReport; $('reportFromList').onclick = openReport;
  $('closeDialog').onclick = $('cancelDialog').onclick = () => $('reportDialog').close();
  $('reportForm').onsubmit = e => {
    e.preventDefault(); overrides[scenario][$('edgeSelect').value] = $('reason').value;
    save(); $('reportDialog').close(); altOpen = false; render(); toast('Closure saved locally');
  };
  $('export').onclick = () => {
    const data = { dataset: 'AccessAtlas simulated campus', scenario, closures: closures(), exportedAt: new Date().toISOString() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'accessatlas-reports.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const titles = { planner: 'Route planner', reports: 'Path reports', brief: 'Project brief' };
  document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => {
    const page = b.dataset.page;
    for (const id of Object.keys(titles)) $(id).hidden = id !== page;
    document.querySelectorAll('[data-page]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-current', x === b ? 'page' : 'false'); });
    $('crumb').textContent = titles[page];
  });
  syncControls(); render();
})();
