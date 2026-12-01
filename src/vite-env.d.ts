/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EXPRESS_URL?: string;
  readonly VITE_DJANGO_URL?: string;
  readonly VITE_DJANGO_WS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
