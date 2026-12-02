import type { GalleryYear, MediaCategory } from "@/types/cms";

export const GALLERY_YEARS: GalleryYear[] = [1996, 2016, 2023, 2026];

export const CATEGORIES_BY_YEAR: Record<GalleryYear, MediaCategory[]> = {
  1996: ["Anuario", "Compañeros", "Salidas", "Profesores", "Actividades", "Campus"],
  2016: ["Encuentro 20 años"],
  2023: ["Retratos", "La cena", "La fiesta", "El grupo"],
  2026: ["Reencuentro 2026", "Reunión 2024"],
};

export const GALLERY_DESTINATIONS: Array<{
  year: GalleryYear;
  category: MediaCategory;
  label: string;
}> = [
  {
    year: 1996,
    category: "Anuario",
    label: "Galería 1996 · Anuario",
  },
  {
    year: 1996,
    category: "Compañeros",
    label: "Galería 1996 · Compañeros",
  },
  {
    year: 1996,
    category: "Salidas",
    label: "Galería 1996 · Salidas con compañeros",
  },
  {
    year: 1996,
    category: "Profesores",
    label: "Galería 1996 · Profesores",
  },
  {
    year: 1996,
    category: "Actividades",
    label: "Galería 1996 · Actividades",
  },
  {
    year: 1996,
    category: "Campus",
    label: "Galería 1996 · Campus",
  },
  {
    year: 2016,
    category: "Encuentro 20 años",
    label: "Galería 2016 · Encuentro 20 años",
  },
  {
    year: 2023,
    category: "Retratos",
    label: "Galería 2023 · Retratos",
  },
  {
    year: 2023,
    category: "La cena",
    label: "Galería 2023 · La cena",
  },
  {
    year: 2023,
    category: "La fiesta",
    label: "Galería 2023 · La fiesta",
  },
  {
    year: 2023,
    category: "El grupo",
    label: "Galería 2023 · El grupo",
  },
  {
    year: 2026,
    category: "Reencuentro 2026",
    label: "Galería 2026 · Reencuentro 2026",
  },
  {
    year: 2026,
    category: "Reunión 2024",
    label: "Galería 2026 · Reunión 2024",
  },
];

export function isGalleryYear(value: number): value is GalleryYear {
  return value === 1996 || value === 2016 || value === 2023 || value === 2026;
}

export function defaultCategoryForYear(year: GalleryYear): MediaCategory {
  return CATEGORIES_BY_YEAR[year][0];
}

export function albumIdFor(
  year: GalleryYear,
  category: MediaCategory
): string {
  if (year === 2016 || category === "Encuentro 20 años" || category === "Reunión 2016") {
    return "album-2016-reunion";
  }
  if (year === 2023) return "album-2023-encuentro";
  if (category === "Reunión 2024") return "album-2024-reunion";
  if (year === 2026) return "album-2026-reencuentro";
  if (
    category === "Anuario" ||
    category === "Profesores" ||
    category === "Actividades"
  ) {
    return "album-1996-anuario";
  }
  return "album-1996-vida";
}

const CATS_2023: MediaCategory[] = CATEGORIES_BY_YEAR[2023];
const CATS_1996: MediaCategory[] = CATEGORIES_BY_YEAR[1996];
const CATS_2026: MediaCategory[] = CATEGORIES_BY_YEAR[2026];

export function normalizeYearAndCategory(
  rawYear: number | undefined,
  rawCategory: string | undefined
): { year: GalleryYear; category: MediaCategory } {
  const cat = (rawCategory || "").trim();

  if (cat === "Reunión 2016" || cat === "Encuentro 20 años") {
    return { year: 2016, category: "Encuentro 20 años" };
  }
  if (cat === "Reunión 2024") {
    return { year: 2026, category: "Reunión 2024" };
  }
  if (cat === "Reencuentro 2026" || cat === "Reencuentro") {
    return { year: 2026, category: "Reencuentro 2026" };
  }
  if (CATS_2023.includes(cat as MediaCategory)) {
    return {
      year: Number(rawYear) === 2016 ? 2016 : 2023,
      category: cat as MediaCategory,
    };
  }

  const year: GalleryYear = isGalleryYear(Number(rawYear))
    ? (Number(rawYear) as GalleryYear)
    : 1996;

  if (year === 2016) {
    return { year: 2016, category: "Encuentro 20 años" };
  }
  if (year === 2023) {
    return { year: 2023, category: "Retratos" };
  }
  if (year === 2026) {
    if (CATS_2026.includes(cat as MediaCategory)) {
      return { year: 2026, category: cat as MediaCategory };
    }
    return { year: 2026, category: "Reencuentro 2026" };
  }
  if (CATS_1996.includes(cat as MediaCategory)) {
    return { year: 1996, category: cat as MediaCategory };
  }
  return { year: 1996, category: "Compañeros" };
}
