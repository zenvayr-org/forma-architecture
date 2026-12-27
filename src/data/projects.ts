import type { GalleryImage, Project } from "@/types";

// Detail views are Cloudinary crops of the same supplied photograph, so every
// gallery image genuinely shows the same property — never a different building.
function gallery(cover: string, title: string): GalleryImage[] {
  const crop = (t: string) => cover.replace("/upload/", `/upload/${t}/`);
  return [
    { src: cover, alt: `${title} — principal view`, caption: "Principal view" },
    { src: crop("c_fill,w_1400,h_1750,g_auto"), alt: `${title} — portrait detail`, caption: "Detail" },
    { src: crop("c_fill,w_1600,h_1000,g_west"), alt: `${title} — landscape and setting`, caption: "Setting" },
    { src: crop("c_fill,w_1400,h_1050,g_east"), alt: `${title} — material and light study`, caption: "Material & light" },
  ];
}
const img = (v: string, name: string) =>
  `https://res.cloudinary.com/d0kojcth/image/upload/${v}/forma/${name}.webp`;

export const projects: Project[] = [
  {
    id: "1", slug: "casa-oliva", title: "Casa Oliva", category: "Residential",
    location: "Mallorca", country: "Spain", year: 2025, area: "420 m²", duration: "18 months",
    architecturalStyle: "Contemporary Mediterranean",
    materials: ["Exposed concrete", "Natural limestone", "Oak wood", "Glass"],
    description: "A single-storey villa that settles into an olive grove rather than standing on it. A deep concrete roof plane shades full-height glass, while limestone terraces step with the slope toward the evening sun.",
    designChallenge: "The plot held mature olive trees the owners refused to lose, and summer sun struck the only flat building area head-on. The house needed shade without closing itself to the view.",
    designSolution: "We threaded the plan between the trees and let one oversized roof do the work: it shades the glass in summer, frames the grove from every room, and turns the terrace into the real living space for most of the year.",
    coverImage: img("v1798362047", "casa-oliva"), image: img("v1798362047", "casa-oliva"),
    alt: "Modern Mediterranean villa with concrete, wood, glass and olive trees at golden hour",
    galleryImages: gallery(img("v1798362047", "casa-oliva"), "Casa Oliva"),
    featured: true, services: ["Architectural Design", "Interior Design", "Landscape Design", "Construction"],
    relatedProjects: ["alpine-house", "azure-retreat"], publicationStatus: "published",
  },
  {
    id: "2", slug: "azure-retreat", title: "Azure Retreat", category: "Hospitality",
    location: "Menorca", country: "Spain", year: 2025, area: "1,850 m²", duration: "24 months",
    architecturalStyle: "Contemporary coastal",
    materials: ["Travertine", "Limewashed stone", "Iroko wood", "Glass"],
    description: "A small coastal retreat of twelve suites arranged around shaded courtyards. Rooms open to private terraces, and every shared space is oriented to the last light over the water.",
    designChallenge: "Guests wanted privacy and sea views at the same time, on a narrow site where neighbouring buildings overlooked the obvious places to put terraces.",
    designSolution: "Suites step and rotate so each terrace looks past the next building to the horizon. Courtyards pull in breeze and shade, keeping rooms cool with very little mechanical cooling.",
    coverImage: img("v1798362048", "azure-retreat"), image: img("v1798362048", "azure-retreat"),
    alt: "Luxury coastal retreat architecture in warm evening light",
    galleryImages: gallery(img("v1798362048", "azure-retreat"), "Azure Retreat"),
    featured: true, services: ["Architectural Design", "Interior Design", "Landscape Design"],
    relatedProjects: ["mesa-restaurant", "casa-oliva"], publicationStatus: "published",
  },
  {
    id: "3", slug: "alpine-house", title: "Alpine House", category: "Residential",
    location: "Dolomites", country: "Italy", year: 2024, area: "310 m²", duration: "16 months",
    architecturalStyle: "Contemporary alpine",
    materials: ["Local stone", "Larch wood", "Dark bronze", "Glass"],
    description: "A mountain house built from the materials of its valley — stone at the base, larch above, and one great window that treats the peaks as the artwork they are.",
    designChallenge: "Heavy snow loads, strict local planning rules on roof form, and a family that wanted contemporary space without a building that shouted in a quiet village.",
    designSolution: "A traditional pitched silhouette hides a completely modern interior. Deep eaves shed snow, the stone base anchors the house to the slope, and glazing is concentrated where the view earns it.",
    coverImage: img("v1798362049", "alpine-house"), image: img("v1798362049", "alpine-house"),
    alt: "Contemporary mountain residence in the Dolomites",
    galleryImages: gallery(img("v1798362049", "alpine-house"), "Alpine House"),
    featured: true, services: ["Architectural Design", "Interior Design", "Construction"],
    relatedProjects: ["casa-oliva", "maison-lumiere"], publicationStatus: "published",
  },
  {
    id: "4", slug: "maison-lumiere", title: "Maison Lumière", category: "Interior Design",
    location: "Barcelona", country: "Spain", year: 2024, area: "145 m²", duration: "7 months",
    architecturalStyle: "Modern European",
    materials: ["Oak wood", "Travertine", "Lime plaster", "Brushed brass"],
    description: "A tired apartment in a grand Barcelona block, reworked around daylight. Walls came down where they blocked the sun; original mouldings stayed where they gave the rooms their character.",
    designChallenge: "The flat was long, narrow and dark in the middle, with beautiful period details the owners loved and a layout that fought how they actually live.",
    designSolution: "We opened the centre into one calm living space, borrowed light through glazed internal doors, and used a restrained palette of oak and stone so the original architecture reads clearly again.",
    coverImage: img("v1798362050", "maison-lumiere"), image: img("v1798362050", "maison-lumiere"),
    alt: "Bright modern European apartment interior",
    galleryImages: gallery(img("v1798362050", "maison-lumiere"), "Maison Lumière"),
    beforeImage: img("v1798362050", "maison-lumiere"), afterImage: img("v1798362050", "maison-lumiere"),
    featured: true, services: ["Interior Design", "Renovation", "3D Visualization"],
    relatedProjects: ["terra-gallery", "mesa-restaurant"], publicationStatus: "published",
  },
  {
    id: "5", slug: "terra-gallery", title: "Terra Gallery", category: "Commercial",
    location: "Lisbon", country: "Portugal", year: 2023, area: "680 m²", duration: "12 months",
    architecturalStyle: "Contemporary minimalism",
    materials: ["Rammed earth tones", "Exposed concrete", "Oak wood", "Steel"],
    description: "An art gallery that behaves like a quiet landscape: warm earthen walls, controlled daylight from above, and rooms that slow visitors down before they reach the work.",
    designChallenge: "Artwork needed museum-grade light control, but the gallery also had to feel welcoming from the street — not a bunker.",
    designSolution: "A glazed threshold and café draw people in; deeper inside, baffled skylights wash the walls evenly while keeping direct sun off the art. The material palette stays deliberately humble so the work leads.",
    coverImage: img("v1798362051", "terra-gallery"), image: img("v1798362051", "terra-gallery"),
    alt: "Contemporary art gallery interior with natural materials",
    galleryImages: gallery(img("v1798362051", "terra-gallery"), "Terra Gallery"),
    services: ["Architectural Design", "Interior Design", "3D Visualization"],
    relatedProjects: ["maison-lumiere", "mesa-restaurant"], publicationStatus: "published",
  },
  {
    id: "6", slug: "mesa-restaurant", title: "Mesa Restaurant", category: "Hospitality",
    location: "Porto", country: "Portugal", year: 2023, area: "390 m²", duration: "9 months",
    architecturalStyle: "Warm contemporary",
    materials: ["Walnut wood", "Natural limestone", "Dark bronze", "Leather"],
    description: "A sixty-seat restaurant built around one long stone table. Low light, warm wood and an open kitchen make the room feel generous without ever feeling loud.",
    designChallenge: "The chef wanted theatre — guests watching the kitchen — while diners wanted intimacy. The room also had to turn tables efficiently at lunch and linger at dinner.",
    designSolution: "A central stone counter stages the kitchen; booths and screens carve the edges into private pockets. Lighting scenes shift the same room from bright lunch service to a candlelit evening.",
    coverImage: img("v1798362052", "mesa-restaurant"), image: img("v1798362052", "mesa-restaurant"),
    alt: "Luxury restaurant interior with warm wood and stone",
    galleryImages: gallery(img("v1798362052", "mesa-restaurant"), "Mesa Restaurant"),
    services: ["Interior Design", "Construction", "3D Visualization"],
    relatedProjects: ["azure-retreat", "terra-gallery"], publicationStatus: "published",
  },
];
