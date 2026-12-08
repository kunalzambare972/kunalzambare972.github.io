/** Shared between the pages (which set it) and the 3D scene (which reads it every frame). */
export const drive = {
  /** Target position on the line, in stations. */
  u: 0,
  /** Eased position actually on screen. */
  shown: 0,
  /** Parked: a project or error page is showing the city as a backdrop. */
  parked: false,
};
