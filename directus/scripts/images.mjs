// Loads the bouquet photos kept in directus/images/<bouquet-slug>/ into Directus and links them.
// `cover.*` becomes the bouquet's cover_image; any other image goes to its gallery (file-name order).
// Idempotent and non-destructive: each file is uploaded once (folder "repo-images", titled
// "<slug>/<file>"), and a cover or gallery that is already set in Directus is never overwritten.
// See directus/images/README.md.
//
// Run: npm run cms:images   (after cms:seed, so the bouquets exist)
import { readdir } from 'node:fs/promises';
import { extname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIME_TYPES, connect, query } from './client.mjs';

const IMAGES_DIR = fileURLToPath(new URL('../images/', import.meta.url));
const FOLDER_NAME = 'repo-images';

const api = await connect();

async function ensureFolder() {
  const [existing] = await api.get(
    `/folders${query({ 'filter[name][_eq]': FOLDER_NAME, 'filter[parent][_null]': 'true', limit: '1' })}`,
  );
  return existing?.id ?? (await api.post('/folders', { name: FOLDER_NAME })).id;
}

/** Image files of one bouquet folder: the cover (if any) and the gallery files, sorted by name. */
async function readBouquetFolder(slug) {
  const files = (await readdir(join(IMAGES_DIR, slug), { withFileTypes: true }))
    .filter((entry) => entry.isFile() && MIME_TYPES[extname(entry.name).toLowerCase()])
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return {
    cover: files.find((name) => parse(name).name.toLowerCase() === 'cover'),
    gallery: files.filter((name) => parse(name).name.toLowerCase() !== 'cover'),
  };
}

const folderId = await ensureFolder();
const uploaded = new Map(
  (await api.get(`/files${query({ 'filter[folder][_eq]': folderId, fields: 'id,title', limit: '-1' })}`)).map(
    (file) => [file.title, file.id],
  ),
);

const stats = { uploaded: 0, alreadyUploaded: 0, covers: 0, galleries: 0, keptCovers: 0, keptGalleries: 0 };

/** Directus file id for a repo image, uploading it the first time. */
async function fileIdFor(slug, name) {
  const title = `${slug}/${name}`;
  if (uploaded.has(title)) {
    stats.alreadyUploaded += 1;
    return uploaded.get(title);
  }
  const file = await api.upload(join(IMAGES_DIR, slug, name), { title, folder: folderId });
  uploaded.set(title, file.id);
  stats.uploaded += 1;
  return file.id;
}

const slugs = (await readdir(IMAGES_DIR, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const slug of slugs) {
  const [bouquet] = await api.get(
    `/items/bouquets${query({ 'filter[slug][_eq]': slug, fields: 'id,cover_image,gallery', limit: '1' })}`,
  );
  if (!bouquet) {
    console.warn(`! ${slug}: no bouquet with this slug — skipped (run cms:seed, or check the folder name).`);
    continue;
  }

  const { cover, gallery } = await readBouquetFolder(slug);
  const coverId = cover ? await fileIdFor(slug, cover) : null;
  const galleryIds = [];
  for (const name of gallery) galleryIds.push(await fileIdFor(slug, name));

  const changes = {};
  if (coverId) {
    if (bouquet.cover_image) stats.keptCovers += 1;
    else changes.cover_image = coverId;
  }
  if (galleryIds.length) {
    if (bouquet.gallery.length) stats.keptGalleries += 1;
    else changes.gallery = { create: galleryIds.map((id) => ({ directus_files_id: id })) };
  }
  if (Object.keys(changes).length) {
    await api.patch(`/items/bouquets/${bouquet.id}`, changes);
    if (changes.cover_image) stats.covers += 1;
    if (changes.gallery) stats.galleries += 1;
  }
}

console.log(
  `Images: ${stats.uploaded} uploaded, ${stats.alreadyUploaded} already in Directus. ` +
    `Linked ${stats.covers} covers and ${stats.galleries} galleries; ` +
    `kept ${stats.keptCovers} existing covers and ${stats.keptGalleries} existing galleries.`,
);
