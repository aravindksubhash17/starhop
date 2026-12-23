import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import worker from '../dist/server/index.js';
import { openRooms } from '../server/database.mjs';

const base = 'http://localhost:8362/';

test('the server and the standalone build serve the same game', async () => {
  const response = await worker.fetch(new Request(base), {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html === await readFile(new URL('../dist/index.html', import.meta.url), 'utf8'));
  assert.ok(html.includes('function drawPicker') && html.includes('function raceJump'));
  assert.equal(html.match(/data:image\/png;base64,/g).length, 2);
});

test('two players can join, edit their own cat, race and rematch', async t => {
  const DB = openRooms();
  t.after(() => DB.close());
  const host = randomUUID(), guest = randomUUID();
  let code;
  async function send(id, action, payload = {}, status = 200) {
    const request = new Request(base + 'api/race', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, action, code, round: 1, ...payload })
    });
    const response = await worker.fetch(request, { DB });
    const data = await response.json();
    assert.equal(response.status, status, JSON.stringify(data));
    assert.ok(!JSON.stringify(data).includes(host) && !JSON.stringify(data).includes(guest));
    return data;
  }

  const room = await send(host, 'create', { profile: { name: 'Nova', coat: 2 } });
  code = room.code;
  assert.match(code, /^\d{6}$/);
  const joined = await send(guest, 'join', { profile: { name: 'Sasha', coat: 4 } });
  assert.equal(joined.me, 1);
  await send(randomUUID(), 'join', {}, 409);
  await send(randomUUID(), 'sync', {}, 403);
  const waiting = await send(host, 'sync', { ready: true, profile: { name: 'Nova', coat: 5 } });
  assert.equal(waiting.start, 0);
  const start = await send(guest, 'sync', { ready: true });
  assert.ok(start.start > 0);
  assert.equal((await send(host, 'sync')).start, start.start);
  const names = data => data.players.map(p => [p.name, p.coat]);
  assert.deepEqual(names(start), [['Nova', 5], ['Sasha', 4]]);

  // Advance the test room past the time limit without waiting 45 seconds.
  const row = DB.prepare('SELECT state FROM rooms WHERE code=?').bind(code).first();
  const state = { ...JSON.parse(row.state), start: Date.now() - 50000 };
  DB.prepare('UPDATE rooms SET state=? WHERE code=?').bind(JSON.stringify(state), code).run();
  await send(host, 'sync', { through: 5400, events: [100, 125, 450] });
  const finished = await send(guest, 'sync', { through: 5400, events: [47] });
  assert.deepEqual(finished.players[0].events, [100, 125, 450]);
  assert.ok(finished.players.every(p => p.done));
  await send(host, 'sync', { again: true });
  const next = await send(guest, 'sync', { again: true });
  assert.equal(next.round, 2);
  assert.deepEqual(names(next), names(start));
  assert.ok(next.players.every(p => !p.done && !p.events.length));
});
