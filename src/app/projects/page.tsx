import type { Metadata } from 'next';
import { stations } from '@/content';
import { Park } from '@/components/Motion';
import { Credit, Plate } from '@/components/Bits';
import { CaseIndex } from '@/components/Index';
import { RideLink } from '@/components/Shell';

export const metadata: Metadata = {
  title: 'Case files',
  description:
    'Selected projects: reinforcement learning for air cargo loading, pill and pipeline inspection, a spherical robot, semantic paper search and document intelligence.',
};

export default function Projects() {
  return (
    <>
      <Park station={2} accent={stations[2].accent} />
      <header className="pagehead">
        <Plate index={2} note="Case files" />
        <h1 className="display display--xl" data-split>
          Different machines. <em>Same discipline.</em>
        </h1>
        <p className="lede" data-reveal>
          Research work and self-built tools, each taken from data to something a person can use.
        </p>
      </header>
      <div className="sheet" data-opaque>
        <CaseIndex />
        <p className="sheet__end">
          <RideLink href="/#contact" label="Contact" className="ticket">
            <span>
              Talk about a project<small>Contact</small>
            </span>
            <b>→</b>
          </RideLink>
        </p>
        <Credit />
      </div>
    </>
  );
}
