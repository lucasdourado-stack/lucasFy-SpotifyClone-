import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPlaybackState,
  playbackReducer,
  shuffle,
  PlaybackSessionStore,
} from './playback.js';
import { formatTime } from './time.js';

const queue = [
  { id: 1, duration: 4 },
  { id: 2, duration: 6 },
  { id: 3, duration: 8 },
];
const start = () => playbackReducer(createPlaybackState(queue), { type: 'toggle' });
const reduce = playbackReducer;

test('refresh restores the current track, queue, position and playback preferences per account', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  const tracks = queue.map((track) => ({ ...track, id: String(track.id) }));
  const state = {
    ...createPlaybackState(tracks),
    queue: [tracks[2], tracks[0]],
    originalQueue: [tracks[0], tracks[2]],
    index: 0,
    position: 3.75,
    playing: true,
    shuffled: true,
    repeat: 'all',
    volume: 45,
    muted: true,
    playlistId: 'evening',
  };
  new PlaybackSessionStore(storage, 'lucas').save(state);
  const restored = new PlaybackSessionStore(storage, 'lucas').restore(tracks, '1');
  assert.equal(restored.queue[restored.index].id, '3');
  assert.deepEqual(
    restored.queue.map((track) => track.id),
    ['3', '1'],
  );
  assert.deepEqual(
    restored.originalQueue.map((track) => track.id),
    ['1', '3'],
  );
  assert.equal(restored.position, 3);
  assert.equal(restored.playing, true);
  assert.equal(restored.shuffled, true);
  assert.equal(restored.repeat, 'all');
  assert.equal(restored.volume, 45);
  assert.equal(restored.muted, true);
  assert.equal(restored.playlistId, 'evening');
  assert.equal(new PlaybackSessionStore(storage, 'alex').restore(tracks, '2').index, 1);
});

test('invalid or outdated saved playback falls back safely', () => {
  const tracks = queue.map((track) => ({ ...track, id: String(track.id) }));
  for (const value of [
    '{broken',
    JSON.stringify({ queueIds: ['missing'], trackId: 'missing' }),
  ]) {
    const session = new PlaybackSessionStore({ getItem: () => value }, 'lucas');
    const restored = session.restore(tracks, '2');
    assert.equal(restored.queue[restored.index].id, '2');
    assert.equal(restored.playing, false);
  }
  const session = new PlaybackSessionStore(
    {
      getItem: () => {
        throw new Error('Storage disabled');
      },
      setItem: () => {
        throw new Error('Storage full');
      },
    },
    'lucas',
  );
  assert.equal(session.restore(tracks, '1').index, 0);
  assert.doesNotThrow(() => session.save({ ...createPlaybackState(tracks), index: 0 }));
});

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
  assert.equal(formatTime(163.9), '02:43');
  assert.equal(formatTime(0), '00:00');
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

test('moving and removing upcoming tracks preserves the current audio and position', () => {
  const initial = { ...start(), position: 2.5 };
  const moved = reduce(initial, { type: 'queue-move', from: 2, to: 1 });
  assert.deepEqual(
    moved.queue.map((track) => track.id),
    [1, 3, 2],
  );
  assert.equal(moved.position, 2.5);
  assert.equal(moved.index, initial.index);
  assert.equal(moved.revision, initial.revision);
  assert.equal(moved.playing, true);
  assert.equal(reduce(moved, { type: 'queue-move', from: 0, to: 1 }), moved);
  assert.equal(reduce(moved, { type: 'queue-remove', index: 0 }), moved);
  assert.deepEqual(
    reduce(moved, { type: 'queue-remove', index: 2 }).queue.map((track) => track.id),
    [1, 3],
  );
  assert.equal(reduce(moved, { type: 'ended' }).queue[1].id, 3);
});

test('play next promotes an existing song without restarting the current song', () => {
  const initial = { ...start(), position: 2 };
  const next = reduce(initial, { type: 'enqueue-next', track: queue[2] });
  assert.deepEqual(
    next.queue.map((track) => track.id),
    [1, 3, 2],
  );
  assert.equal(next.position, 2);
  assert.equal(next.revision, initial.revision);
  assert.equal(next.playing, true);
  assert.equal(reduce(next, { type: 'next' }).queue[1].id, 3);
});

test('queue selection respects its chosen position and repeated songs survive refresh', () => {
  const tracks = queue.map((track) => ({ ...track, id: String(track.id) }));
  const initial = { ...createPlaybackState(tracks), index: 0, playing: true };
  const repeated = reduce(initial, { type: 'enqueue-next', track: tracks[0] });
  const selected = reduce(repeated, { type: 'queue-jump', index: 1 });
  assert.deepEqual(
    selected.queue.map((track) => track.id),
    ['1', '1', '2', '3'],
  );
  assert.equal(selected.index, 1);
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  new PlaybackSessionStore(storage, 'owner').save(selected);
  const restored = new PlaybackSessionStore(storage, 'owner').restore(tracks, '2');
  assert.equal(restored.index, 1);
  assert.deepEqual(
    restored.queue.map((track) => track.id),
    ['1', '1', '2', '3'],
  );
  const shuffled = reduce(selected, { type: 'shuffle', random: () => 0 });
  assert.equal(shuffled.queue.filter((track) => track.id === '1').length, 2);
});
