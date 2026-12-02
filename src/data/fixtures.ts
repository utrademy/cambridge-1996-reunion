import { GALERIA_1996_FOTOS } from "./galeria1996";
import { GALERIA_2023_FOTOS } from "./galeria2023";
import seedAgenda from "./seed.agenda.json";
import type {
  AdminMember,
  AgendaItem,
  Album,
  HistoryMilestone,
  MediaAsset,
  SiteSettings,
  StoryItem,
  SubmissionItem,
  VideoItem,
} from "@/types/cms";

export const DEMO_SITE_SETTINGS: SiteSettings = {
  id: "default",
  reunion_mode: "PRE",
  brand_title: "Promoción 1996 — New Cambridge School",
  event_date_iso: "2026-12-19",
  event_date_label: "Sábado, 19 de diciembre de 2026",
  event_time_range:
    "1:30 p. m. – 5:00 p. m. Colegio · 5:00 p. m. Chiva y Papayera · 6:00 p. m. – Medianoche Fiesta en Andalucía (Club Campestre)",
  event_location_name: "New Cambridge School",
  event_location_address: "Calle 32 #22-140, Cañaveral, Floridablanca",
  hero_title: "30 años después, la historia nos vuelve a reunir.",
  hero_subtitle:
    "Distintos caminos. Los mismos recuerdos. Una generación para siempre.",
  central_quote:
    "Las fotografías guardan nuestros rostros. Los recuerdos conservan lo que vivimos juntos.",
  menu_summary:
    "Almuerzo especial de tres tiempos en el restaurante del colegio (sopa de cebolla gratinada, cordon bleu con puré y reducción de vino, y crème brûlée con limonada de coco con cereza), seguido a las 5:00 p. m. por recorrido en chiva con papayera y desde las 6:00 p. m. hasta la medianoche nuestra gran fiesta de egresados en el Salón Andalucía del Club Campestre.",
  menu_chef_pending: true,
  tally_url: "https://tally.so/r/NpoEVO",
  tally_verified: false,
  organizer_contact_note:
    "Sitio conmemorativo oficial de los 30 años de la Promoción 1996 — New Cambridge School.",
  updated_at: "2026-11-06T17:30:00.000Z",
};

export const DEMO_HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    id: "h-1994",
    year: "1994",
    title: "Nace el New Cambridge y Nuestro 9° Grado",
    description:
      "El año en que comienza la historia del colegio como New Cambridge School y nosotros cursamos noveno grado, marcando el inicio de una generación pionera que abriría huella en cada salón y corredor.",
    tag: "Noveno · Fundación",
    href: "/galeria/1996",
  },
  {
    id: "h-1996",
    year: "1996",
    title: "Graduación Class of 1996 — Primera Promoción",
    description:
      "Nuestro inolvidable 11° grado y el orgullo de graduarnos como promoción insignia del New Cambridge School: el anuario, la ceremonia de grado y la promesa de volvernos a encontrar.",
    tag: "Grado · 11°",
    href: "/galeria/1996",
  },
  {
    id: "h-2016",
    year: "2016",
    title: "Encuentro de los 20 años",
    description:
      "Nuestro reencuentro de los 20 años. Las fotografías de esa noche se publicarán en esta galería; por ahora el álbum está listo y todavía vacío.",
    tag: "20 Años",
    href: "/galeria/2016",
  },
  {
    id: "h-2023",
    year: "2023",
    title: "Encuentro de los 27 años",
    description:
      "Hubo un encuentro de egresados de nuestro colegio a los 27 años, en un restaurante, en preparación de este gran evento.",
    tag: "27 Años",
    href: "/galeria/2023",
  },
  {
    id: "h-2026",
    year: "2026",
    title: "30 Years Reunion — El Gran Reencuentro",
    description:
      "Treinta años después regresamos el sábado 19 de diciembre de 2026 para recorrer nuestro colegio, salir en chiva con papayera y celebrar a lo grande en el Salón Andalucía del Club Campestre. Próximamente, después del evento, más fotos.",
    tag: "19 Dic · 30 Años",
    href: "/galeria/2026",
  },
];

export const DEMO_ALBUMS: Album[] = [
  {
    id: "album-1996-anuario",
    slug: "anuario-1996",
    year: 1996,
    title: "Mosaico y Anuario 1996",
    subtitle: "Retratos grupales y memoria de grado",
    description:
      "Ceremonia de grado, birretes al aire, diplomas y las páginas del anuario de la Promoción 1996.",
    cover_url: "/images/galeria-1996/01-birretes-al-aire.jpg",
    sort_order: 1,
    published: true,
    visibility_mode: "ALL",
    photo_count: 12,
  },
  {
    id: "album-1996-vida",
    slug: "vida-escolar-1996",
    year: 1996,
    title: "Compañeros, salidas y el colegio",
    subtitle: "Excursiones, salón, canchas y el campus",
    description:
      "Compañeros de la promoción, las salidas de 1996 y las instalaciones del Colegio Nuevo Cambridge.",
    cover_url: "/images/galeria-1996/18-fachada-colegio-1995.jpg",
    sort_order: 2,
    published: true,
    visibility_mode: "ALL",
    photo_count: 30,
  },
  {
    id: "album-2026-reencuentro",
    slug: "reencuentro-2026",
    year: 2026,
    title: "Reencuentro 2026 — 30 Years Reunion",
    subtitle: "Las mejores fotos del gran encuentro (19 de diciembre de 2026)",
    description:
      "Álbum oficial del reencuentro del sábado 19 de diciembre de 2026. Próximamente, después del evento, más fotos.",
    cover_url: "/images/galeria-2026-camara.jpg",
    sort_order: 3,
    published: true,
    visibility_mode: "ALL",
    photo_count: 0,
  },
  {
    id: "album-2024-reunion",
    slug: "reunion-2024",
    year: 2026,
    title: "Reunión 2024",
    subtitle: "Encuentros de compañeros rumbo a los 30 años",
    description:
      "Fotografías y recuerdos compartidos durante nuestra Reunión 2024.",
    cover_url: "/images/galeria-2026-camara.jpg",
    sort_order: 4,
    published: true,
    visibility_mode: "ALL",
    photo_count: 0,
  },
  {
    id: "album-2016-reunion",
    slug: "encuentro-2016",
    year: 2016,
    title: "Galería 2016 — Encuentro 20 años",
    subtitle: "Nuestro reencuentro de las dos primeras décadas",
    description:
      "Álbum del encuentro de los 20 años. Todavía no hay fotografías publicadas; el espacio queda listo para cuando las subamos.",
    cover_url: "/images/galeria-2026-camara.jpg",
    sort_order: 5,
    published: true,
    visibility_mode: "ALL",
    photo_count: 0,
  },
  {
    id: "album-2023-encuentro",
    slug: "encuentro-2023",
    year: 2023,
    title: "Galería 2023 — Encuentro 27 años",
    subtitle: "La cena de egresados, tres años antes del gran reencuentro",
    description:
      "Álbum de nuestro encuentro de los 27 años, que hicimos en un restaurante hace tres años: retratos, la cena, la fiesta y la foto de grupo.",
    cover_url: "/images/galeria-2023/24-foto-de-grupo.jpg",
    sort_order: 6,
    published: true,
    visibility_mode: "ALL",
    photo_count: 40,
  },
];

export const DEMO_MEDIA_ASSETS: MediaAsset[] = [
  ...GALERIA_1996_FOTOS,
  ...GALERIA_2023_FOTOS,
];

/** Bunny Stream embed for the commemorative film. Swap this URL when a new cut is ready. */
export const COMMEMORATIVE_BUNNY_EMBED =
  "https://player.mediadelivery.net/embed/807632/21fd2226-ae76-4851-b12c-32b4a0793965?autoplay=false&loop=false&muted=true&preload=false&responsive=true";

/** Previous official cut. Replaced on read so a saved CMS copy does not keep yesterday's video. */
export const PREVIOUS_COMMEMORATIVE_VIDEO_ID = "80be9628-fa6d-4484-a0e9-20b0fb122d7d";

export const DEMO_VIDEOS: VideoItem[] = [
  {
    id: "video-historia",
    slug: "historia",
    title: "Video Conmemorativo",
    subtitle: "Nuestra historia 1996 – 2026",
    description:
      "Revive con nosotros la historia de la promoción 1996 y todo lo que nos une 30 años después. El documental recopila fotografías de archivo, anécdotas de salón y el camino recorrido por nuestra generación.",
    provider: "external",
    embed_url: COMMEMORATIVE_BUNNY_EMBED,
    poster_url: "/images/video-thumb-historia.png",
    duration_label: "En línea",
    is_available: true,
    published: true,
    sort_order: 1,
    updated_at: "2026-11-28T16:00:00.000Z",
  },
  {
    id: "video-reencuentro",
    slug: "reencuentro",
    title: "El Reencuentro 2026",
    subtitle: "Así vivimos el gran encuentro",
    description:
      "Aftermovie oficial del gran encuentro del sábado 19 de diciembre de 2026: desde el almuerzo y recorrido en el colegio hasta la chiva con papayera y la gran fiesta en el Salón Andalucía del Club Campestre.",
    provider: "youtube",
    embed_url: null,
    poster_url: "/images/video-thumb-reencuentro.png",
    duration_label: "Próximamente",
    is_available: false,
    published: true,
    sort_order: 2,
    updated_at: "2026-11-01T12:00:00.000Z",
  },
];

export const DEMO_STORIES: StoryItem[] = [
  {
    id: "story-demo-1",
    author_display: "Andrea Q.",
    author_role: "Promoción 1996",
    is_verified_author: true,
    is_editorial_example: false,
    title: "Las excursiones, las risas y la amistad intacta",
    excerpt:
      "Aún recuerdo las excursiones, las risas en el corredor y la amistad que sigue intacta.",
    content:
      "Aún recuerdo las excursiones, las risas en el corredor y la amistad que sigue intacta. Treinta años después, volver a recorrer el colegio y celebrar juntos es el mejor regalo para toda nuestra generación.",
    year_tag: "1996 – 2026",
    published: true,
    sort_order: 1,
    created_at: "2026-10-15T10:00:00.000Z",
  },
  {
    id: "story-demo-2",
    author_display: "Sergio G.",
    author_role: "Promoción 1996",
    is_verified_author: true,
    is_editorial_example: false,
    title: "30 años después, la conexión sigue ahí",
    excerpt:
      "30 años después, es increíble ver que la conexión sigue ahí.",
    content:
      "30 años después, es increíble ver que la conexión sigue ahí. Aunque cada uno tomó distintos caminos, nos basta un saludo para sentir que estamos de nuevo en el salón de clases de 1996.",
    year_tag: "1996 – 2026",
    published: true,
    sort_order: 2,
    created_at: "2026-10-18T10:00:00.000Z",
  },
  {
    id: "story-demo-3",
    author_display: "Verónica C.",
    author_role: "Promoción 1996",
    is_verified_author: true,
    is_editorial_example: false,
    title: "El lugar donde comenzó una historia que aún continúa",
    excerpt:
      "Gracias Cambridge por ser el lugar donde comenzó una historia que aún continúa.",
    content:
      "Gracias Cambridge por ser el lugar donde comenzó una historia que aún continúa. Qué emoción reencontrarnos este 19 de diciembre para abrazarnos, cantar con la papayera y celebrar hasta la medianoche.",
    year_tag: "1996 – 2026",
    published: true,
    sort_order: 3,
    created_at: "2026-10-20T10:00:00.000Z",
  },
];

export const DEMO_AGENDA: AgendaItem[] = seedAgenda as AgendaItem[];

export const DEMO_SUBMISSIONS: SubmissionItem[] = [
  {
    id: "sub-demo-1",
    submission_type: "both",
    submitter_name: "Participante en Moderación (Demo)",
    submitter_graduation_info: "Promoción 1996 · Envío de prueba para moderación",
    title: "Fotografía grupal de la despedida de 11° grado",
    message_content:
      "Envío de demostración en cola privada para probar el flujo de aprobación u ocultación en el panel de administración.",
    category_suggestion: "Compañeros",
    year_suggestion: 1996,
    media_preview_url: "/images/galeria-1996/27-ultimo-ano-1996.jpg",
    media_thumb_url: "/images/galeria-1996/27-ultimo-ano-1996.jpg",
    consent_public_display: true,
    consent_privacy_policy: true,
    allow_download: true,
    status: "pending",
    admin_notes: "Registro demo listo para aprobar o rechazar en /admin/historias.",
    created_at: "2026-11-05T15:30:00.000Z",
  },
];

export const DEMO_ADMINS: AdminMember[] = [
  {
    id: "admin-1",
    email: "comite1996@github-static.local",
    full_name: "Comité Organizador Promoción 1996",
    role: "admin",
    active: true,
  },
];
