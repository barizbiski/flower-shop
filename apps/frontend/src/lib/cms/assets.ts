import { CMS_URL } from './cms';

export interface AssetOptions {
  /** Resize to this width in px; Directus keeps the aspect ratio. */
  width?: number;
}

/** URL of a Directus file, resized on the fly and served as WebP. */
export function assetUrl(fileId: string, { width }: AssetOptions = {}): string {
  const params = new URLSearchParams({ format: 'webp' });
  if (width) params.set('width', String(width));
  return `${CMS_URL}/assets/${encodeURIComponent(fileId)}?${params}`;
}
