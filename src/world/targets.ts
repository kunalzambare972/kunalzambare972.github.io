import { projects } from '@/content';

export type Target = { key: string; label: string; station: number; href?: string };

/** Detection boxes drawn over the city. Keys match the boxes returned by buildCity. */
export const TARGETS: Target[] = [
  { key: 'halo', label: 'terminal · origin_halo', station: 0 },
  { key: 'prisms', label: 'crossing · helix_span', station: 1 },
  ...projects.map((p, i) => ({ key: `stack${i}`, label: p.short, station: 2, href: `/projects/${p.slug}/` })),
  { key: 'dome', label: 'campus · orbit_works', station: 3 },
  { key: 'rover', label: 'robot · sphere', station: 3 },
  { key: 'net', label: 'junction · switch_gardens', station: 4 },
  { key: 'spire', label: 'archive · spire', station: 5 },
  { key: 'beacon', label: 'beacon · line_end', station: 6 },
];
