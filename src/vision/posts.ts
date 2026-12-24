import blossoms from "./covers/DHlm_-6S4qD.webp"
import garden from "./covers/DIWsiM8S-kX.webp"
import sunflower from "./covers/DJAJBBFTHEt.webp"

/** code comes from the post's address: instagram.com/p/<code>/ or /reel/<code>/ */
export type Photo = {
  code: string
  /** width / height of the picture, so the page keeps its place while the post loads */
  shape: number
}

export type Reel = {
  code: string
  /** the reel's own 9:16 cover: Instagram's embed squeezes it into 4:5 */
  cover: string
}

/** Shown on /vision/, in this order. All are by @deny_desu with @cine_michi. */
export const PHOTOS: Photo[] = [
  { code: "DDoJU4Jy8Zl", shape: 4 / 5 },
  { code: "DSKI2wYknss", shape: 3 / 4 },
  { code: "DBqjYLGShvs", shape: 4 / 5 },
  { code: "DZAwO5HEvkd", shape: 4 / 5 },
  { code: "DW9b4DQEtwz", shape: 3 / 4 },
  { code: "DRWm6AwEnPI", shape: 3 / 4 },
]

export const REELS: Reel[] = [
  { code: "DJAJBBFTHEt", cover: sunflower },
  { code: "DIWsiM8S-kX", cover: garden },
  { code: "DHlm_-6S4qD", cover: blossoms },
]
