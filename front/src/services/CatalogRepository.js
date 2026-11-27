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
    const response = await this.client.request('/catalog', { signal });
    return new Catalog(response.data ?? response);
  }
}
