import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaybackState, playbackReducer, shuffle } from './playback.js';
import { formatTime } from './time.js';

const queue = [
  { id: 1, duration: 4 },
  { id: 2, duration: 6 },
  { id: 3, duration: 8 },
];
const start = () => playbackReducer(createPlaybackState(queue), { type: 'toggle' });
const reduce = playbackReducer;

test('playback advances automatically and keeps playing', () => {
  const state = reduce(start(), { type: 'tick', elapsed: 4 });
  assert.equal(state.index, 1);
  assert.equal(state.position, 0);
  assert.equal(state.playing, true);
});

test('pausing freezes the position and seeking stays within the track', () => {
  let state = reduce(start(), { type: 'seek', position: 3 });
  state = reduce(state, { type: 'toggle' });
  assert.equal(reduce(state, { type: 'tick', elapsed: 2 }).position, 3);
  assert.equal(reduce(state, { type: 'seek', position: 40 }).position, 4);
  assert.equal(reduce(state, { type: 'seek', position: -5 }).position, 0);
});

test('queue finishes, repeat-all wraps, and repeat-one restarts the current track', () => {
  const last = { ...start(), index: 2 };
  const ended = reduce(last, { type: 'tick', elapsed: 8 });
  assert.equal(ended.playing, false);
  assert.equal(ended.position, 8);
  assert.equal(reduce(ended, { type: 'toggle' }).position, 0);
  assert.equal(reduce({ ...last, repeat: 'all' }, { type: 'tick', elapsed: 8 }).index, 0);
  const repeated = reduce({ ...last, repeat: 'one' }, { type: 'tick', elapsed: 8 });
  assert.equal(repeated.index, 2);
  assert.equal(repeated.position, 0);
  assert.equal(repeated.playing, true);
});

test('previous restarts after three seconds and otherwise returns to the previous track', () => {
  const state = { ...start(), index: 1, position: 4 };
  const restarted = reduce(state, { type: 'previous' });
  assert.equal(restarted.index, 1);
  assert.equal(restarted.position, 0);
  assert.equal(reduce(restarted, { type: 'previous' }).index, 0);
});

test('selecting a section sets its queue and starts the chosen song', () => {
  const state = reduce(start(), {
    type: 'select',
    track: queue[2],
    queue: [queue[1], queue[2]],
  });
  assert.equal(state.index, 1);
  assert.equal(state.playing, true);
  assert.deepEqual(
    state.queue.map((track) => track.id),
    [2, 3],
  );
});

test('shuffle preserves the current song, includes each song once, and restores the original order', () => {
  const initial = { ...start(), index: 1, position: 2 };
  const shuffled = reduce(initial, { type: 'shuffle', random: () => 0 });
  assert.equal(shuffled.queue[shuffled.index].id, 2);
  assert.equal(shuffled.position, 2);
  assert.deepEqual([...shuffled.queue.map((track) => track.id)].sort(), [1, 2, 3]);
  assert.deepEqual(reduce(shuffled, { type: 'shuffle' }).queue, queue);
  assert.deepEqual(
    shuffle(queue, () => 0).map((track) => track.id),
    [2, 3, 1],
  );
  assert.deepEqual(
    queue.map((track) => track.id),
    [1, 2, 3],
  );
});

test('volume and mute have independent state and time labels are padded', () => {
  const state = reduce(start(), { type: 'volume', volume: 150 });
  assert.equal(state.volume, 100);
  assert.equal(reduce(state, { type: 'mute' }).muted, true);
  assert.equal(formatTime(163.9), '2:43');
  assert.equal(formatTime(0), '0:00');
});

test('playlist playback keeps its source through automatic and manual navigation', () => {
  let state = reduce(start(), {
    type: 'select',
    track: queue[0],
    queue,
    playlistId: 'relax',
  });
  assert.equal(state.playlistId, 'relax');
  state = reduce(state, { type: 'tick', elapsed: 4 });
  assert.equal(state.playlistId, 'relax');
  assert.equal(state.queue[state.index].id, 2);
  state = reduce(state, { type: 'next' });
  assert.equal(state.playlistId, 'relax');
  state = reduce(state, { type: 'select', track: queue[0], queue });
  assert.equal(state.playlistId, null);
});
