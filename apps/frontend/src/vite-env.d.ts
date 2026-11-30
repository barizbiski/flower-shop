/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Directus catalog API (no trailing slash). Defaults to the local Directus. */
  readonly VITE_DIRECTUS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
