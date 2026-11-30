// Minimal Directus REST client for the dev scripts in this folder (no dependencies).
// Signs in with the admin from the root .env (same defaults as docker-compose.yml).

import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

export const DIRECTUS_URL = process.env.DIRECTUS_URL ?? 'http://localhost:8055';

/** Image types the scripts upload (see directus/images/README.md). */
export const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/** Collections owned by the catalog (see directus/schema/snapshot.yaml). */
export const CATALOG_COLLECTIONS = [
  'bouquets',
  'bouquet_contents',
  'colors',
  'occasions',
  'bouquets_colors',
  'bouquets_occasions',
  'bouquets_files',
];

export async function connect() {
  const email = process.env.DIRECTUS_ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.DIRECTUS_ADMIN_PASSWORD ?? 'change-me-locally';
  const res = await fetch(`${DIRECTUS_URL}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(
      `Could not sign in to Directus at ${DIRECTUS_URL} (${res.status}). ` +
        'Is it running (`docker compose up -d`), and do DIRECTUS_ADMIN_EMAIL/PASSWORD match?',
    );
  }
  const { data } = await res.json();
  return client(data.access_token);
}

export function client(token) {
  async function request(method, path, body) {
    const isForm = body instanceof FormData;
    const res = await fetch(`${DIRECTUS_URL}${path}`, {
      method,
      headers: {
        // fetch sets the multipart boundary itself for FormData bodies.
        ...(isForm ? {} : { 'content-type': 'application/json' }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const error = new Error(`${method} ${path} -> ${res.status}: ${text}`);
      error.status = res.status;
      throw error;
    }
    return json?.data ?? null;
  }
  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    patch: (path, body) => request('PATCH', path, body),
    delete: (path, body) => request('DELETE', path, body),
    /**
     * Uploads a local file to Directus (POST /files). `fields` (e.g. title, folder) go before the file,
     * as Directus requires. Returns the created directus_files item.
     */
    upload: async (filePath, fields = {}) => {
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      const type = MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
      form.append('file', new Blob([await readFile(filePath)], { type }), basename(filePath));
      return request('POST', '/files', form);
    },
  };
}

/** Builds a query string for Directus' bracketed filter syntax. */
export function query(params) {
  return '?' + new URLSearchParams(params).toString();
}
