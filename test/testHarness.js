import http from 'node:http';
import app from '../backend/src/app.js';
import { connectDB, disconnectDB } from '../database/config/db.js';
import { seedIfEmpty } from '../database/seed/seedData.js';

process.env.USE_MEMORY_DB = 'true';

export async function createTestServer() {
  await connectDB();
  await seedIfEmpty();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  async function api(path, { method = 'GET', token, body } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  async function loginAs(email, password = 'password123') {
    const res = await api('/auth/login', { method: 'POST', body: { email, password } });
    return res.data.token;
  }

  async function close() {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }

  return { baseUrl, api, loginAs, close };
}
