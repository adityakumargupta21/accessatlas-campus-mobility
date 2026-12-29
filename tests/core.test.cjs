const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../public/core.js');

test('normal route is connected and has consistent metrics', () => {
  const r = A.route('west', 'lab', 'stepfree');
  assert.ok(r);
  assert.equal(r.nodes[0], 'west');
  assert.equal(r.nodes.at(-1), 'lab');
  assert.equal(r.distance, r.edges.reduce((n, id) => n + A.edgeById[id].m, 0));
  assert.ok(r.maxSlope <= A.profiles.stepfree.maxSlope);
  assert.ok(r.minWidth >= A.profiles.stepfree.minWidth);
  assert.ok(r.edges.every(id => !A.edgeById[id].steps));
});

test('outages exclude closed links and explain the baseline disruption', () => {
  const closures = A.scenarios.lift.closures;
  const r = A.route('west', 'lab', 'stepfree', closures);
  assert.ok(r);
  assert.ok(r.edges.every(id => !closures[id]));
  assert.deepEqual(A.explain('west', 'lab', 'stepfree', closures).map(x => x.edge.id), ['ln']);
});

test('all profile and scenario combinations respect restrictions', () => {
  for (const profile of Object.keys(A.profiles)) {
    for (const { closures } of Object.values(A.scenarios)) {
      for (const from of A.nodes) for (const to of A.nodes) {
        const r = A.route(from.id, to.id, profile, closures);
        if (!r) continue;
        assert.equal(r.nodes[0], from.id);
        assert.equal(r.nodes.at(-1), to.id);
        for (let i = 0; i < r.edges.length; i++) {
          const e = A.edgeById[r.edges[i]];
          assert.equal(A.restriction(e, A.profiles[profile], closures), null);
          assert.ok((e.a === r.nodes[i] && e.b === r.nodes[i + 1]) || (e.b === r.nodes[i] && e.a === r.nodes[i + 1]));
        }
      }
    }
  }
});

test('alternative is distinct and avoids closed links', () => {
  const c = A.scenarios.lift.closures;
  const primary = A.route('west', 'lab', 'stepfree', c);
  const alt = A.alternative('west', 'lab', 'stepfree', c, primary);
  assert.ok(alt);
  assert.notDeepEqual(alt.edges, primary.edges);
  assert.ok(alt.edges.every(id => !c[id]));
});

test('handles same location, invalid inputs and disconnected graph', () => {
  assert.equal(A.route('west', 'west', 'stepfree').distance, 0);
  assert.equal(A.route('missing', 'west', 'stepfree'), null);
  assert.equal(A.route('west', 'lab', 'missing'), null);
  const closed = Object.fromEntries(A.edges.map(e => [e.id, 'Closed']));
  assert.equal(A.route('west', 'lab', 'stepfree', closed), null);
});
