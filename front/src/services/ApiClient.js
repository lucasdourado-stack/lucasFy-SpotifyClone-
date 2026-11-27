export class ApiClient {
  constructor(
    baseUrl = '',
    getToken = () => null,
    transport = (...args) => fetch(...args),
    onUnauthorized = () => {},
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.getToken = getToken;
    this.transport = transport;
    this.onUnauthorized = onUnauthorized;
  }

  async request(path, { method = 'GET', body, signal } = {}) {
    const token = this.getToken();
    const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
    try {
      const response = await this.transport(`${this.baseUrl}${path}`, {
        method,
        signal,
        headers: {
          Accept: 'application/json',
          ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}),
      });
      if (!response.ok) {
        if (response.status === 401 && token) this.onUnauthorized(token);
        let details;
        try {
          details = typeof response.json === 'function' ? await response.json() : null;
        } catch {
          details = null;
        }
        const error = new Error(
          details?.message ??
            (response.status === 401
              ? token
                ? 'Your session has expired. Please log in again.'
                : 'Your email or password is incorrect.'
              : 'We could not complete that request. Please try again.'),
        );
        error.errors = details?.errors;
        error.status = response.status;
        throw error;
      }
      return response.status === 204 ? null : await response.json();
    } catch (error) {
      if (error.name === 'AbortError' || error.status) throw error;
      throw new Error('Unable to connect. Check your connection and try again.', {
        cause: error,
      });
    }
  }
}
