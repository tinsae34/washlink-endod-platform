/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'xlsx' {
  const XLSX: any
  export = XLSX
}

declare module 'file-saver' {
  export function saveAs(data: Blob, filename: string): void
}