import type { MediaAsset, MediaCategory } from "@/types/cms";
import manifest from "./galeria2016.manifest.json";

const base = "/images/galeria-2016";
const rotations = [-2, 2.2, -1.6, 1.8, -1.4, 1.5, -2.4, 2, -1.8];

type Row = {
  id: string;
  file: string;
  category: MediaCategory;
  title: string;
  caption: string;
  w: number;
  h: number;
};

export const GALERIA_2016_FOTOS: MediaAsset[] = (manifest as Row[]).map(
  (foto, index) => ({
    id: foto.id,
    album_id: "album-2016-reunion",
    year: 2016,
    category: foto.category,
    title: foto.title,
    caption: foto.caption,
    decade_tag: `2016 · ${foto.category}`,
    thumb_url: `${base}/${foto.file}`,
    preview_url: `${base}/${foto.file}`,
    width: foto.w,
    height: foto.h,
    allow_download: true,
    is_demo_art: false,
    published: true,
    sort_order: index + 1,
    rotation_deg: rotations[index % rotations.length],
    created_at: "2016-12-01T20:00:00.000Z",
  })
);
