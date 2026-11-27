import {
  MockAuthService,
  MockAccountRepository,
  SessionStore,
  ProfilePhotoRepository,
  ProfilePhotoService,
} from './AccountService.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { LibraryRepository } from './LibraryRepository.js';

import { Catalog } from '../models/Catalog.js';

const accounts = JSON.parse(
  await readFile(new URL('../../public/mock/accounts.json', import.meta.url), 'utf8'),
);
const catalog = new Catalog(
  JSON.parse(
    await readFile(new URL('../../public/mock/catalog.json', import.meta.url), 'utf8'),
  ),
);
class MemoryStorage {
  values = new Map();
  getItem(key) {
    return this.values.get(key) ?? null;
  }
  setItem(key, value) {
    this.values.set(key, value);
  }
  removeItem(key) {
    this.values.delete(key);
  }
}
function fixture() {
  const storage = new MemoryStorage();
  const repository = new MockAccountRepository(
    { request: async () => accounts },
    storage,
  );
  return {
    storage,
    auth: new MockAuthService(repository),
    library: new LibraryRepository(storage),
  };
}

test('mock login verifies a seeded password and rejects incorrect credentials', async () => {
  const { auth } = fixture();
  const session = await auth.authenticate('signin', {
    email: ' LUCAS@lucasfy.test ',
    password: 'Lucasfy123!',
  });
  assert.equal(session.user.id, 'lucas');
  assert.deepEqual(session.user.libraryPlaylistIds, ['1', '2', '3', '4']);
  assert.equal(session.user.passwordHash, undefined);
  await assert.rejects(
    auth.authenticate('signin', {
      email: 'lucas@lucasfy.test',
      password: 'wrong-password',
    }),
    /incorrect/,
  );
  await assert.rejects(
    auth.authenticate('signin', {
      email: 'unknown@example.test',
      password: 'Lucasfy123!',
    }),
    /incorrect/,
  );
});

test('registered accounts can log in again without storing their password as plain text', async () => {
  const { auth, storage } = fixture();
  const fields = {
    name: 'Morgan',
    email: 'morgan@example.test',
    password: 'New-password-123',
    confirmPassword: 'New-password-123',
  };
  const session = await auth.authenticate('signup', fields);
  assert.deepEqual(session.user.libraryPlaylistIds, []);
  assert.equal(storage.getItem('lucasfy.accounts').includes(fields.password), false);
  assert.equal((await auth.authenticate('signin', fields)).user.id, session.user.id);
  await assert.rejects(auth.authenticate('signup', fields), /already exists/);
  const store = new SessionStore(storage);
  store.save(session);
  assert.equal(store.read().user.id, session.user.id);
  store.clear();
  assert.equal(store.read(), null);
});

test('account libraries and liked songs remain isolated across storage reloads', async () => {
  const { auth, library, storage } = fixture();
  const lucas = (
    await auth.authenticate('signin', {
      email: 'lucas@lucasfy.test',
      password: 'Lucasfy123!',
    })
  ).user;
  const alex = (
    await auth.authenticate('signin', {
      email: 'alex@lucasfy.test',
      password: 'Lucasfy123!',
    })
  ).user;
  const first = library.initial(lucas, catalog);
  const second = library.initial(alex, catalog);
  assert.equal(first.playlists.length, 4);
  assert.equal(second.playlists.length, 1);
  const playlist = library.create(
    lucas,
    { title: 'My mix', description: 'Personal favorites', trackIds: ['1', '2'] },
    catalog,
  );
  library.save(lucas.id, {
    playlists: [...first.playlists, playlist],
    likedTrackIds: ['1'],
  });
  library.save(alex.id, second);
  const reloaded = new LibraryRepository(storage);
  assert.equal(reloaded.read(lucas.id).playlists.length, 5);
  assert.equal(reloaded.read(alex.id).playlists.length, 1);
  assert.deepEqual(reloaded.read(alex.id).likedTrackIds, []);
  assert.equal(
    reloaded.read(alex.id).playlists.some((record) => record.id === playlist.id),
    false,
  );
  assert.equal(playlist.ownerId, lucas.id);
  assert.deepEqual(
    playlist.getTracks(catalog.tracks).map((track) => track.id),
    ['1', '2'],
  );
  assert.throws(() => library.save(null, first), /Log in/);
  assert.throws(() => library.create(null, { title: 'Test' }, catalog), /Log in/);
});

test('profile photos stay with their account and can be removed', () => {
  const storage = new MemoryStorage();
  const profiles = new ProfilePhotoRepository(storage);
  const photo = 'data:image/jpeg;base64,cGhvdG8=';
  profiles.save('lucas', photo);
  assert.equal(new ProfilePhotoRepository(storage).read('lucas'), photo);
  assert.equal(profiles.read('alex'), null);
  assert.throws(() => profiles.save(null, photo), /Log in/);
  assert.throws(
    () => profiles.save('lucas', 'https://example.test/photo'),
    /could not be saved/,
  );
  profiles.save('lucas', null);
  assert.equal(profiles.read('lucas'), null);
});

test('profile uploads reject oversized images and unsupported formats', () => {
  const photos = new ProfilePhotoService();
  assert.throws(
    () => photos.validate({ type: 'image/svg+xml', size: 100 }),
    /JPG, PNG or WebP/,
  );
  assert.throws(
    () => photos.validate({ type: 'image/png', size: 6 * 1024 * 1024 }),
    /smaller than 5 MB/,
  );
  assert.doesNotThrow(() => photos.validate({ type: 'image/jpeg', size: 1000 }));
});

test('songs can be added to owned playlists without duplicates or cross-account edits', () => {
  const repository = new LibraryRepository(new MemoryStorage());
  const user = { id: 'owner', name: 'Owner' };
  const playlist = repository.create(
    user,
    { title: 'My songs', description: '', trackIds: [] },
    catalog,
  );
  const initial = { playlists: [playlist], likedTrackIds: [] };
  const added = repository.addTrack(user, initial, playlist.id, '1', catalog);
  const repeated = repository.addTrack(user, added, playlist.id, '1', catalog);
  assert.deepEqual(initial.playlists[0].trackIds, []);
  assert.deepEqual(repeated.playlists[0].trackIds, ['1']);
  assert.throws(
    () => repository.addTrack({ id: 'other' }, initial, playlist.id, '2', catalog),
    /own playlists/,
  );
  assert.throws(
    () => repository.addTrack(user, initial, playlist.id, 'missing', catalog),
    /unavailable/,
  );
});

test('custom playlist covers persist per account and can fall back to song artwork', () => {
  const storage = new MemoryStorage();
  const repository = new LibraryRepository(storage);
  const user = { id: 'owner', name: 'Owner' };
  const image = 'data:image/jpeg;base64,Y292ZXI=';
  const playlist = repository.create(
    user,
    { title: 'Cover test', description: '', trackIds: ['1'], coverUrl: image },
    catalog,
  );
  assert.equal(playlist.coverUrl, image);
  const library = { playlists: [playlist], likedTrackIds: [] };
  repository.save(user.id, library);
  assert.equal(
    repository.resolvePlaylist(repository.read(user.id).playlists[0], catalog).coverUrl,
    image,
  );
  const removed = repository.setCover(user, library, playlist.id, null, catalog);
  assert.equal(removed.playlists[0].coverUrl, catalog.findTrack('1').cover);
  assert.throws(
    () => repository.setCover({ id: 'other' }, library, playlist.id, image, catalog),
    /own playlists/,
  );
  assert.throws(
    () => repository.setCover(user, library, playlist.id, 'invalid', catalog),
    /valid cover/,
  );
});
