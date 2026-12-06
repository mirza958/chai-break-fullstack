// Allowed values used in forms, validation and the seed script.

export const ROLES = ["USER", "CURATOR", "ADMIN"] as const;
export type AppRole = (typeof ROLES)[number];

export const CATEGORIES = ["Study", "Deep Work", "Creative", "Chill"] as const;
export const TAGS = ["Study", "Assignment", "Project", "Personal"] as const;
export const PRIORITIES = ["low", "medium", "high"] as const;

// curators pick one of our painted covers for a new room
export const ROOM_IMAGES = [
  "rainy-lahore", "chai-dhaba", "library-silence", "exam-raat", "sea-view", "hunza-sunrise",
  "lofi-bedroom", "code-cave", "ammi-watching", "sketchbook-cafe", "metro-bus", "mango-orchard",
  "cyber-lab", "monsoon-balcony", "starry-rooftop", "campus-lawn", "writers-desk", "snowy-murree",
].map((name) => `/rooms/${name}.webp`);

/** Where each role lands after login. */
export function homeFor(role: AppRole | undefined): string {
  if (role === "ADMIN") return "/admin";
  if (role === "CURATOR") return "/curator";
  return "/dashboard";
}
