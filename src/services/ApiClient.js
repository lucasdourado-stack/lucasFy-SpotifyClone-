export class ApiClient {
  constructor(
    baseUrl = '',
    getToken = () => null,
    transport = (...args) => fetch(...args),
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.getToken = getToken;
    this.transport = transport;
  }

  async request(path, { method = 'GET', body, signal } = {}) {
    const token = this.getToken();
    try {
      const response = await this.transport(`${this.baseUrl}${path}`, {
        method,
        signal,
        headers: {
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (!response.ok) {
        const error = new Error(
          response.status === 401
            ? 'Your session has expired. Please log in again.'
            : 'We could not complete that request. Please try again.',
        );
        error.status = response.status;
        throw error;
      }
      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError' || error.status) throw error;
      throw new Error('Unable to connect. Check your connection and try again.', {
        cause: error,
      });
    }
  }
}
