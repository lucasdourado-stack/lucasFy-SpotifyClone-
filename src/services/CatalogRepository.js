import { Catalog } from '../models/Catalog.js';

export class CatalogRepository {
  constructor(client, useMock = true) {
    this.client = client;
    this.useMock = useMock;
  }

  async load(signal) {
    if (this.useMock) {
      return new Catalog(await this.client.request('/mock/catalog.json', { signal }));
    }
    const [tracks, artists, playlists] = await Promise.all([
      this.client.request('/tracks', { signal }),
      this.client.request('/artists', { signal }),
      this.client.request('/playlists', { signal }),
    ]);
    const rows = (response) => (Array.isArray(response) ? response : response.data);
    const trackRows = rows(tracks);
    return new Catalog({
      tracks: trackRows,
      artists: rows(artists),
      playlists: rows(playlists),
      sections: [
        {
          id: 'catalog',
          title: 'Made for you',
          trackIds: trackRows.map((track) => track.id),
        },
      ],
    });
  }
}
