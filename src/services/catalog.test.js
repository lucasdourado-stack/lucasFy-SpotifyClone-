import { SessionStore } from './AccountService.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Catalog, Track, Artist, Playlist } from '../models/Catalog.js';
import { ApiClient } from './ApiClient.js';
import { CatalogRepository } from './CatalogRepository.js';

import { formatDate, formatDuration, formatTime } from './time.js';

const data = JSON.parse(
  await readFile(new URL('../../public/mock/catalog.json', import.meta.url), 'utf8'),
);

test('artist profiles include every credited recording, including collaborations', () => {
  const catalog = new Catalog(data);
  assert.ok(catalog.findArtist('post-malone') instanceof Artist);
  assert.deepEqual(
    catalog
      .findArtist('post-malone')
      .getTracks(catalog.tracks)
      .map((track) => track.id),
    ['4', '16'],
  );
  assert.deepEqual(
    catalog
      .findArtist('swae-lee')
      .getTracks(catalog.tracks)
      .map((track) => track.id),
    ['16'],
  );
  assert.ok(catalog.findTrack(1) instanceof Track);
  assert.equal(catalog.findTrack(1).path, '/tracks/1');
});

test('playlist membership keeps its declared order and contains only existing tracks', () => {
  const catalog = new Catalog(data);
  for (const playlist of catalog.playlists) {
    assert.ok(playlist instanceof Playlist);
    assert.deepEqual(
      playlist.getTracks(catalog.tracks).map((track) => track.id),
      playlist.trackIds,
    );
  }
  assert.equal(catalog.findPlaylist(5).getTracks(catalog.tracks).length, 3);
});

test('home sections keep the same order across fresh catalog loads', () => {
  const first = new Catalog(data);
  const reloaded = new Catalog(JSON.parse(JSON.stringify(data)));
  for (const section of first.sections) {
    assert.deepEqual(
      first.getSectionTracks(section).map((track) => track.id),
      reloaded.getSectionTracks(section).map((track) => track.id),
    );
    assert.equal(new Set(section.trackIds).size, section.trackIds.length);
  }
});

test('local instrumentals have valid WAV headers and match their stated duration', async () => {
  for (const track of data.tracks.filter((track) => track.audioUrl)) {
    const audio = await readFile(
      new URL(`../../public${track.audioUrl}`, import.meta.url),
    );
    assert.equal(audio.toString('ascii', 0, 4), 'RIFF');
    assert.equal(audio.toString('ascii', 8, 12), 'WAVE');
    assert.equal(audio.readUInt32LE(40) / audio.readUInt32LE(28), track.duration);
  }
});

test('the repository fetches a catalog and creates domain objects', async () => {
  const calls = [];
  const client = new ApiClient(
    '',
    () => null,
    async (url, options) => {
      calls.push({ url, options });
      return { ok: true, json: async () => data };
    },
  );
  const result = await new CatalogRepository(client).load();
  assert.ok(result instanceof Catalog);
  assert.equal(calls[0].url, '/mock/catalog.json');
  assert.equal(result.tracks.length, data.tracks.length);
  assert.equal(calls[0].options.headers.Authorization, undefined);
});

test('API failures preserve cancellation and give readable connection errors', async () => {
  const offline = new ApiClient(
    '',
    () => null,
    async () => {
      throw new TypeError('offline');
    },
  );
  await assert.rejects(offline.request('/tracks'), /Unable to connect/);
  const controller = new AbortController();
  controller.abort();
  const cancelled = new ApiClient(
    '',
    () => null,
    async () => {
      throw controller.signal.reason;
    },
  );
  await assert.rejects(cancelled.request('/tracks'), { name: 'AbortError' });
  const denied = new ApiClient(
    '',
    () => null,
    async () => ({ ok: false, status: 401 }),
  );
  await assert.rejects(denied.request('/tracks'), (error) => error.status === 401);
});

test('session storage rejects malformed records and blank tokens', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const sessions = new SessionStore(storage);
  assert.equal(sessions.read(), null);
  storage.setItem('lucasfy.session', 'broken json');
  assert.equal(sessions.read(), null);
  sessions.save({ user: { id: 'lucas', name: 'Lucas' }, token: '' });
  assert.equal(sessions.read(), null);
});

test('duration and date formatting handles raw catalog values', () => {
  assert.equal(formatDuration(215), '3 min 35 sec');
  assert.equal(formatDate('2026-11-16'), '16/11/2026');
  assert.equal(formatDate('invalid'), '');
});

test('raw durations and ISO dates match the assignment examples', () => {
  assert.equal(formatTime('215'), '3:35');
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(-10), '0:00');
  assert.equal(formatDate('2024-05-10T12:00:00Z'), '10/05/2024');
});
