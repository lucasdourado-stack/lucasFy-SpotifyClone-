import { Playlist } from '../models/Catalog.js';

export class LibraryRepository {
  constructor(storage) {
    this.storage = storage;
  }
  key(userId) {
    return `lucasfy.library.${userId}`;
  }
  read(userId) {
    if (!userId) return null;
    try {
      const library = JSON.parse(this.storage.getItem(this.key(userId)));
      return Array.isArray(library?.playlists) && Array.isArray(library?.likedTrackIds)
        ? library
        : null;
    } catch {
      return null;
    }
  }
  initial(user, catalog) {
    return {
      playlists: user
        ? (user.libraryPlaylistIds ?? [])
            .map((id) => catalog.findPlaylist(id))
            .filter(Boolean)
            .map((playlist) => ({ ...playlist, owner: user.name, ownerId: user.id }))
        : [],
      likedTrackIds: [],
    };
  }
  save(userId, library) {
    if (!userId) throw new Error('Log in to save your library.');
    this.storage.setItem(this.key(userId), JSON.stringify(library));
  }
  resolvePlaylist(record, catalog) {
    const color = /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(record.color ?? '')
      ? record.color
      : (catalog.findPlaylist(record.id)?.color ??
        catalog.findTrack(record.trackIds?.[0])?.color ??
        'spotify-highlight');
    return new Playlist({ ...record, color });
  }
  create(user, { title, description, trackIds = [] }, catalog) {
    if (!user) throw new Error('Log in to create a playlist.');
    if (!title.trim()) throw new Error('Give your playlist a name.');
    return new Playlist({
      id: `user-${crypto.randomUUID()}`,
      title: title.trim(),
      description: description.trim(),
      owner: user.name,
      ownerId: user.id,
      trackIds,
      coverUrl: catalog.findTrack(trackIds[0])?.cover ?? '/mock/covers/fallback.svg',
      color: catalog.findTrack(trackIds[0])?.color ?? 'spotify-highlight',
      createdAt: new Date().toISOString(),
    });
  }
}
