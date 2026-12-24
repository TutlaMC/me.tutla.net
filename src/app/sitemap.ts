import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/credits"].map((p) => ({ url: `https://me.tutla.net${p}` })); }
