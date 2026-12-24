/** The four seasons the lanyard can wear. Kept apart from the 3D code, so the page can use it without loading Three.js. */
export type Season = "spring" | "summer" | "autumn" | "winter"

export const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"]

/** The season in Japan on a given day: spring starts in March. */
export const seasonOf = (day: Date): Season => SEASONS[Math.floor(((day.getMonth() + 10) % 12) / 3)]
