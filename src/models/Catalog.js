export class Track {
  constructor(data) {
    this.id = String(data.id);
    this.name = data.name ?? data.title;
    this.artist = data.artist;
    this.artistIds = (data.artistIds ?? data.artist_ids ?? []).map(String);
    this.duration = Number(data.duration) || 0;
    this.cover = data.cover ?? data.cover_url;
    this.color = data.color ?? 'spotify-highlight';
    this.audioUrl = data.audioUrl ?? data.audio_url ?? null;
    this.album = data.album ?? 'Single';
    this.releasedAt = data.releasedAt ?? data.released_at ?? null;
    this.info = data.info ?? '';
    this.artistCover = data.artistCover ?? data.artist_cover ?? this.cover;
  }

  get path() {
    return `/tracks/${this.id}`;
  }
}

export class Artist {
  constructor(data) {
    this.id = String(data.id);
    this.name = data.name;
    this.image = data.image;
    this.biography = data.biography ?? '';
    this.role = data.role ?? 'Artist';
    this.location = data.location ?? '';
    this.genres = data.genres ?? [];
  }

  get path() {
    return `/artists/${this.id}`;
  }
  getTracks(tracks) {
    return tracks.filter((track) => track.artistIds.includes(this.id));
  }
}

export class Playlist {
  constructor(data) {
    this.id = String(data.id);
    this.title = data.title ?? data.name;
    this.description = data.description ?? '';
    this.coverUrl = data.coverUrl ?? data.cover_url;
    this.trackIds = (data.trackIds ?? data.track_ids ?? []).map(String);
    this.owner = data.owner ?? 'Lucas';
    this.ownerId = data.ownerId ?? data.owner_id ?? null;
    this.color = data.color ?? 'spotify-highlight';
    this.createdAt = data.createdAt ?? data.created_at ?? null;
  }

  get path() {
    return `/playlists/${this.id}`;
  }
  getTracks(tracks) {
    const byId = new Map(tracks.map((track) => [track.id, track]));
    return this.trackIds.map((id) => byId.get(id)).filter(Boolean);
  }
}

export class Catalog {
  constructor({ tracks = [], artists = [], playlists = [], sections = [] }) {
    this.tracks = tracks.map((track) => new Track(track));
    this.artists = artists.map((artist) => new Artist(artist));
    this.playlists = playlists.map((playlist) => new Playlist(playlist));
    this.sections = sections;
  }

  findTrack(id) {
    return this.tracks.find((track) => track.id === String(id));
  }
  findArtist(id) {
    return this.artists.find((artist) => artist.id === String(id));
  }
  findPlaylist(id) {
    return this.playlists.find((playlist) => playlist.id === String(id));
  }
  getSectionTracks(section) {
    const byId = new Map(this.tracks.map((track) => [track.id, track]));
    return section.trackIds.map((id) => byId.get(String(id))).filter(Boolean);
  }
}
