import {
  AuthService,
  SessionStore,
  MockAccountRepository,
  MockAuthService,
} from './AccountService';
import { ApiClient } from './ApiClient';

import { CatalogRepository } from './CatalogRepository';

const apiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.LUCASFY_API_URL ||
  ''
).trim();
export const sessionStore = new SessionStore(window.localStorage);
const client = new ApiClient(apiUrl, () => (apiUrl ? sessionStore.read()?.token : null));
export const authService = apiUrl
  ? new AuthService(client)
  : new MockAuthService(new MockAccountRepository(client, window.localStorage));
export const catalogRepository = new CatalogRepository(client, !apiUrl);
