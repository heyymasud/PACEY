import type { MetadataRoute } from "next";
import { ROUTES } from "@/shared/config";

/** Manifest PWA (FR-ONB-13). Manifest tidak bisa membaca CSS: hex = --c-ground terang di tokens.css. */
export const manifest = (): MetadataRoute.Manifest => ({
  name: "PACEY",
  short_name: "PACEY",
  description: "Pelatih sepeda yang menjelaskan kenapa.",
  lang: "id",
  start_url: ROUTES.home,
  display: "standalone",
  background_color: "#e6e9e2",
  theme_color: "#e6e9e2",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});
