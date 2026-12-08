'use client';
import { music } from '@/content';

/**
 * Plays the credited track through YouTube's own embedded player. Nothing loads until the
 * visitor presses the music button, and YouTube's rules require the player to stay visible.
 */
export function MusicPlayer({ on, onStop }: { on: boolean; onStop: () => void }) {
  if (!on) return null;
  const src = `https://www.youtube-nocookie.com/embed/${music.id}?autoplay=1&loop=1&playlist=${music.id}&playsinline=1&rel=0`;
  return (
    <aside className="music" aria-label="Now playing">
      <header>
        <p>
          <span>Now playing</span>
          <a href={music.href} target="_blank" rel="noreferrer">
            {music.title} ↗
          </a>
        </p>
        <button type="button" onClick={onStop} aria-label="Stop music">
          ✕
        </button>
      </header>
      <iframe
        src={src}
        title={`${music.title}, played from YouTube`}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <p className="music__credit">{music.credit}</p>
    </aside>
  );
}
