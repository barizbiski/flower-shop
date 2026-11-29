import { createDirectus, rest } from '@directus/sdk';
import type { CatalogSchema } from './cms.types';

const DEFAULT_CMS_URL = 'http://localhost:8055';

/** Base URL of the Directus catalog API, without a trailing slash. */
export const CMS_URL = (import.meta.env.VITE_DIRECTUS_URL || DEFAULT_CMS_URL).replace(/\/+$/, '');

/**
 * Directus REST client for the catalog. It never logs in: every request runs as the public role,
 * which only sees published bouquets and an allow-listed set of fields.
 */
export const cms = createDirectus<CatalogSchema>(CMS_URL).with(rest());
