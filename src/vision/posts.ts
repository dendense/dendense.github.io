export type Post = {
  /** from the post's address: instagram.com/p/<code>/ or /reel/<code>/ */
  code: string
  kind: "photo" | "video"
  /** width / height of the picture, so the page keeps its place while the post loads */
  shape: number
}

/** Posts shown on /vision/, in this order. All are by @deny_desu with @cine_michi. */
export const POSTS: Post[] = [
  { code: "DDoJU4Jy8Zl", kind: "photo", shape: 4 / 5 },
  { code: "DSKI2wYknss", kind: "photo", shape: 3 / 4 },
  { code: "DBqjYLGShvs", kind: "photo", shape: 4 / 5 },
  { code: "DZAwO5HEvkd", kind: "photo", shape: 4 / 5 },
  { code: "DW9b4DQEtwz", kind: "photo", shape: 3 / 4 },
  { code: "DRWm6AwEnPI", kind: "photo", shape: 3 / 4 },
  { code: "DJAJBBFTHEt", kind: "video", shape: 4 / 5 },
  { code: "DIWsiM8S-kX", kind: "video", shape: 4 / 5 },
  { code: "DHlm_-6S4qD", kind: "video", shape: 4 / 5 },
]
