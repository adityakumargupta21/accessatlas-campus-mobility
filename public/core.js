(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AccessAtlas = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const nodes = [
    { id: 'west', name: 'West Gate', x: 70, y: 235, dx: 0, dy: 24 },
    { id: 'library', name: 'Library', x: 245, y: 100, dx: 0, dy: -17 },
    { id: 'quad', name: 'Central Quad', x: 293, y: 235, dx: 0, dy: 24 },
    { id: 'north', name: 'North Landing', x: 450, y: 78, dx: 0, dy: -17 },
    { id: 'lab', name: 'Engineering Lab', x: 645, y: 132, dx: 0, dy: -17 },
    { id: 'cafe', name: 'Cafeteria', x: 503, y: 250, dx: 0, dy: 24 },
    { id: 'south', name: 'South Ramp', x: 246, y: 367, dx: 0, dy: 24 },
    { id: 'arts', name: 'Arts Center', x: 494, y: 367, dx: 0, dy: 24 },
    { id: 'east', name: 'East Gate', x: 706, y: 293, dx: 0, dy: 24 }
  ];
  const edges = [
    { id: 'wl', a: 'west', b: 'library', name: 'Library Walk', m: 205, slope: 4, width: 2.0 },
    { id: 'ln', a: 'library', b: 'north', name: 'Library Lift Link', m: 155, slope: 1, width: 1.5, lift: true },
    { id: 'ne', a: 'north', b: 'lab', name: 'North Gallery', m: 140, slope: 4, width: 1.8 },
    { id: 'wq', a: 'west', b: 'quad', name: 'West Promenade', m: 245, slope: 2, width: 2.4 },
    { id: 'lq', a: 'library', b: 'quad', name: 'Library Steps', m: 150, slope: 10, width: 1.5, steps: true },
    { id: 'qn', a: 'quad', b: 'north', name: 'North Ramp', m: 330, slope: 6, width: 1.4 },
    { id: 'qc', a: 'quad', b: 'cafe', name: 'Quad Walk', m: 235, slope: 3, width: 2.2 },
    { id: 'ce', a: 'cafe', b: 'lab', name: 'Lab Ramp', m: 160, slope: 5, width: 1.4 },
    { id: 'ws', a: 'west', b: 'south', name: 'South Approach', m: 310, slope: 2, width: 2.1 },
    { id: 'sa', a: 'south', b: 'arts', name: 'Garden Walk', m: 250, slope: 2, width: 2.0 },
    { id: 'ac', a: 'arts', b: 'cafe', name: 'Arts Connector', m: 120, slope: 2, width: 1.8 },
    { id: 'ag', a: 'arts', b: 'east', name: 'East Garden', m: 225, slope: 2, width: 1.8 },
    { id: 'cg', a: 'cafe', b: 'east', name: 'East Walk', m: 200, slope: 2, width: 2.0 },
    { id: 'eg', a: 'lab', b: 'east', name: 'Lab Steps', m: 155, slope: 9, width: 1.3, steps: true }
  ];
  const profiles = {
    stepfree: { label: 'Step-free', steps: false, maxSlope: 6, minWidth: 1.2, speed: 0.9 },
    lowgrade: { label: 'Low slope', steps: false, maxSlope: 4, minWidth: 1.5, speed: 0.8 },
    standard: { label: 'Standard walk', steps: true, maxSlope: 12, minWidth: 0.8, speed: 1.25 }
  };
  const scenarios = {
    normal: { label: 'Normal day', closures: {} },
    lift: { label: 'Lift outage', closures: { ln: 'Lift unavailable' } },
    rain: { label: 'Rain detour', closures: { ln: 'Lift unavailable', ce: 'Ramp closed after rain', qn: 'Surface maintenance' } },
    works: { label: 'Path works', closures: { qc: 'Path maintenance', sa: 'Garden path closed' } }
  };
  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]));
  const edgeById = Object.fromEntries(edges.map(e => [e.id, e]));
  function restriction(edge, profile, closures = {}) {
    if (closures[edge.id]) return closures[edge.id];
    if (edge.steps && !profile.steps) return 'Steps excluded';
    if (edge.slope > profile.maxSlope) return 'Slope exceeds ' + profile.maxSlope + '%';
    if (edge.width < profile.minWidth) return 'Width below ' + profile.minWidth + ' m';
    return null;
  }
  function seconds(edge, profile) {
    return edge.m / profile.speed * (1 + edge.slope / 100) + (edge.lift ? 25 : 0);
  }
  function route(from, to, profileId, closures = {}, excluded = []) {
    const profile = profiles[profileId];
    if (!nodeById[from] || !nodeById[to] || !profile) return null;
    const costs = Object.fromEntries(nodes.map(n => [n.id, Infinity]));
    const previous = {};
    const pending = new Set(nodes.map(n => n.id));
    costs[from] = 0;
    while (pending.size) {
      let current = null;
      for (const id of pending) if (current === null || costs[id] < costs[current]) current = id;
      if (current === null || !Number.isFinite(costs[current])) break;
      if (current === to) break;
      pending.delete(current);
      for (const edge of edges) {
        if (excluded.includes(edge.id) || restriction(edge, profile, closures)) continue;
        const next = edge.a === current ? edge.b : edge.b === current ? edge.a : null;
        if (!next || !pending.has(next)) continue;
        const cost = costs[current] + seconds(edge, profile);
        if (cost < costs[next]) { costs[next] = cost; previous[next] = { node: current, edge: edge.id }; }
      }
    }
    if (!Number.isFinite(costs[to])) return null;
    const path = [to], segments = [];
    let cursor = to;
    while (cursor !== from) {
      const prev = previous[cursor];
      if (!prev) return null;
      segments.unshift(prev.edge); path.unshift(prev.node); cursor = prev.node;
    }
    return {
      nodes: path, edges: segments,
      distance: segments.reduce((n, id) => n + edgeById[id].m, 0),
      seconds: Math.round(costs[to]),
      maxSlope: Math.max(0, ...segments.map(id => edgeById[id].slope)),
      minWidth: segments.length ? Math.min(...segments.map(id => edgeById[id].width)) : null
    };
  }
  function alternative(from, to, profileId, closures, primary) {
    if (!primary) return null;
    let best = null;
    for (const id of primary.edges) {
      const candidate = route(from, to, profileId, closures, [id]);
      if (candidate && (!best || candidate.seconds < best.seconds)) best = candidate;
    }
    return best;
  }
  function explain(from, to, profileId, closures) {
    const baseline = route(from, to, profileId, {});
    if (!baseline) return [];
    return baseline.edges.filter(id => closures[id]).map(id => ({ edge: edgeById[id], reason: closures[id] }));
  }
  return { nodes, edges, profiles, scenarios, nodeById, edgeById, restriction, seconds, route, alternative, explain };
});
