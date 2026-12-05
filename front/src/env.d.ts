/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Idioma de la petición ("es", "en"...). Lo pone src/middleware.js */
    lang: string;
  }
}
