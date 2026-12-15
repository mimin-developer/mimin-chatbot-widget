/// <reference types="vite/client" />

declare module "*.svg" {
  const content: string;
  export default content;
}

declare module "*.css" {
  const content: string;
  export default content;
}

/** Versi paket, diisi Vite saat build. */
declare const __WIDGET_VERSION__: string;
