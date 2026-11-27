import { Playlist } from '../models/Catalog';

export async function imageForm(field, dataUrl) {
  const data = new FormData();
  if (dataUrl) {
    const response = await fetch(dataUrl);
    data.append(field, await response.blob(), field + '.jpg');
  }
  return data;
}

export class ApiLibraryRepository {
  constructor(client) {
    this.client = client;
  }
  async load(signal) {
    const response = await this.client.request('/library', { signal });
    return response.data ?? response;
  }
  async create(fields) {
    const body = await imageForm('cover', fields.coverUrl);
    body.append('title', fields.title);
    body.append('description', fields.description);
    fields.trackIds.forEach((id) => body.append('track_ids[]', id));
    const response = await this.client.request('/playlists', { method: 'POST', body });
    return new Playlist(response.data);
  }
  async togglePlaylist(playlist, saved, userId) {
    const own = String(playlist.ownerId) === String(userId);
    const path =
      saved && own ? '/playlists/' + playlist.id : '/me/library/playlists/' + playlist.id;
    return this.client.request(path, { method: saved ? 'DELETE' : 'PUT' });
  }
  toggleLiked(id, liked) {
    return this.client.request('/me/liked-songs/' + id, {
      method: liked ? 'DELETE' : 'PUT',
    });
  }
  addTrack(playlistId, trackId) {
    return this.client.request('/playlists/' + playlistId + '/songs', {
      method: 'POST',
      body: { song_id: Number(trackId) },
    });
  }
  async setCover(id, cover) {
    return this.client.request('/playlists/' + id + '/cover', {
      method: cover ? 'POST' : 'DELETE',
      ...(cover ? { body: await imageForm('cover', cover) } : {}),
    });
  }
}
