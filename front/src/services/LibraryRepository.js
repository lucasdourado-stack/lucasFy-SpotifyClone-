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
  updatePlaylist(user, library, playlistId, update) {
    const playlist = library.playlists.find(
      (item) => String(item.id) === String(playlistId),
    );
    if (!user || !playlist || String(playlist.ownerId) !== String(user.id))
      throw new Error('You can only edit your own playlists.');
    return {
      ...library,
      playlists: library.playlists.map((item) =>
        item === playlist ? { ...item, ...update(playlist) } : item,
      ),
    };
  }
  addTrack(user, library, playlistId, trackId, catalog) {
    if (!catalog.findTrack(trackId)) throw new Error('This song is unavailable.');
    return this.updatePlaylist(user, library, playlistId, (playlist) => ({
      trackIds: [...new Set([...playlist.trackIds.map(String), String(trackId)])],
    }));
  }
  setCover(user, library, playlistId, coverUrl, catalog) {
    if (coverUrl && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(coverUrl))
      throw new Error('Choose a valid cover image.');
    return this.updatePlaylist(user, library, playlistId, (playlist) => ({
      coverUrl:
        coverUrl ||
        catalog.findTrack(playlist.trackIds[0])?.cover ||
        '/mock/covers/fallback.svg',
    }));
  }
  create(user, { title, description, trackIds = [], coverUrl }, catalog) {
    if (!user) throw new Error('Log in to create a playlist.');
    if (!title.trim()) throw new Error('Give your playlist a name.');
    return new Playlist({
      id: `user-${crypto.randomUUID()}`,
      title: title.trim(),
      description: description.trim(),
      owner: user.name,
      ownerId: user.id,
      trackIds,
      coverUrl:
        coverUrl || catalog.findTrack(trackIds[0])?.cover || '/mock/covers/fallback.svg',
      color: catalog.findTrack(trackIds[0])?.color ?? 'spotify-highlight',
      createdAt: new Date().toISOString(),
    });
  }
}
