export class AuthService {
  constructor(client) {
    this.client = client;
  }

  async authenticate(mode, fields) {
    const response = await this.client.request(
      mode === 'signup' ? '/register' : '/login',
      {
        method: 'POST',
        body: {
          name: fields.name,
          email: fields.email,
          password: fields.password,
          ...(mode === 'signup' ? { password_confirmation: fields.confirmPassword } : {}),
        },
      },
    );
    const data = response.data ?? response;
    if (!data.user?.id || !(data.token ?? data.access_token))
      throw new Error('The server returned an incomplete session.');
    return { user: data.user, token: data.token ?? data.access_token };
  }
}

export class PasswordHasher {
  async hash(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256' },
      key,
      256,
    );
    return Array.from(new Uint8Array(bits), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
  }
}

export class MockAccountRepository {
  constructor(client, storage) {
    this.client = client;
    this.storage = storage;
  }

  readLocal() {
    try {
      const records = JSON.parse(this.storage.getItem('lucasfy.accounts') || '[]');
      return Array.isArray(records) ? records : [];
    } catch {
      return [];
    }
  }

  async all() {
    const seeded = await this.client.request('/mock/accounts.json');
    return [...seeded, ...this.readLocal()];
  }

  save(account) {
    this.storage.setItem(
      'lucasfy.accounts',
      JSON.stringify([...this.readLocal(), account]),
    );
  }
}

export class MockAuthService {
  constructor(repository, hasher = new PasswordHasher()) {
    this.repository = repository;
    this.hasher = hasher;
  }

  async authenticate(mode, fields) {
    const email = fields.email.trim().toLowerCase();
    const accounts = await this.repository.all();
    let account = accounts.find((record) => record.email.toLowerCase() === email);
    if (mode === 'signup') {
      if (account) throw new Error('An account with this email already exists.');
      const salt = crypto.randomUUID();
      account = {
        id: crypto.randomUUID(),
        name: fields.name.trim(),
        email,
        salt,
        passwordHash: await this.hasher.hash(fields.password, salt),
        libraryPlaylistIds: [],
        featuredTrackId: null,
      };
      this.repository.save(account);
    } else if (
      !account ||
      (await this.hasher.hash(fields.password, account.salt)) !== account.passwordHash
    ) {
      throw new Error('The email or password is incorrect.');
    }
    const { id, name, libraryPlaylistIds, featuredTrackId } = account;
    return {
      token: `mock:${id}:${crypto.randomUUID()}`,
      user: { id, name, email, libraryPlaylistIds, featuredTrackId },
    };
  }
}

export class SessionStore {
  constructor(storage, key = 'lucasfy.session') {
    this.storage = storage;
    this.key = key;
  }

  read() {
    try {
      const session = JSON.parse(this.storage.getItem(this.key));
      return session?.user?.id &&
        typeof session.user.name === 'string' &&
        typeof session.token === 'string' &&
        session.token.length > 0
        ? session
        : null;
    } catch {
      return null;
    }
  }

  save(session) {
    this.storage.setItem(this.key, JSON.stringify(session));
  }
  clear() {
    this.storage.removeItem(this.key);
  }
}

export class ImageUploadService {
  validate(file) {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      throw new Error('Choose a JPG, PNG or WebP image.');
    if (file.size > 5 * 1024 * 1024)
      throw new Error('Choose an image smaller than 5 MB.');
  }
  async read(file, outputSize = 256) {
    this.validate(file);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const size = Math.min(image.naturalWidth, image.naturalHeight);
      canvas
        .getContext('2d')
        .drawImage(
          image,
          (image.naturalWidth - size) / 2,
          (image.naturalHeight - size) / 2,
          size,
          size,
          0,
          0,
          outputSize,
          outputSize,
        );
      return canvas.toDataURL('image/jpeg', 0.86);
    } catch (error) {
      throw new Error('This image could not be opened. Please choose another one.', {
        cause: error,
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export class ProfilePhotoService extends ImageUploadService {}

export class ProfilePhotoRepository {
  constructor(storage) {
    this.storage = storage;
  }
  key(userId) {
    return `lucasfy.profile.${userId}`;
  }
  read(userId) {
    try {
      return this.storage.getItem(this.key(userId)) || null;
    } catch {
      return null;
    }
  }
  save(userId, photo) {
    if (!userId) throw new Error('Log in to change your profile photo.');
    if (photo === null) {
      this.storage.removeItem(this.key(userId));
      return;
    }
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(photo) || photo.length > 1024 * 1024)
      throw new Error('The profile photo could not be saved. Choose a smaller image.');
    this.storage.setItem(this.key(userId), photo);
  }
}
