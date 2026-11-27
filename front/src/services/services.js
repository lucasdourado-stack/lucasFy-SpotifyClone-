import {
  AuthService,
  SessionStore,
  MockAccountRepository,
  MockAuthService,
} from './AccountService';
import { ApiClient } from './ApiClient';

import { ApiLibraryRepository } from './ApiLibraryRepository';
import { CatalogRepository } from './CatalogRepository';

const apiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.LUCASFY_API_URL ||
  ''
).trim();
export const apiEnabled = Boolean(apiUrl);
export const sessionStore = new SessionStore(window.localStorage);
export const apiClient = new ApiClient(
  apiUrl,
  () => (apiUrl ? sessionStore.read()?.token : null),
  undefined,
  (token) => {
    if (sessionStore.read()?.token !== token) return;
    sessionStore.clear();
    window.dispatchEvent(new Event('lucasfy:session-expired'));
  },
);
export const authService = apiUrl
  ? new AuthService(apiClient)
  : new MockAuthService(new MockAccountRepository(apiClient, window.localStorage));
export const catalogRepository = new CatalogRepository(apiClient, !apiUrl);

export const libraryService = apiEnabled ? new ApiLibraryRepository(apiClient) : null;
