import { Park } from '@/components/Motion';
import { Flap } from '@/components/Flap';
import { RideLink } from '@/components/Shell';

export default function NotFound() {
  return (
    <>
      <Park station={6} />
      <header className="pagehead pagehead--full">
        <p className="flipline">
          <Flap text="NO SUCH STOP" delay={400} />
          <Flap text="404" delay={700} />
        </p>
        <h1 className="display display--xl" data-split>
          This station <em>isn’t on the map.</em>
        </h1>
        <p className="actions">
          <RideLink href="/" label="Opening" className="ticket">
            <span>
              Back to Origin<small>Line KZ 972</small>
            </span>
            <b>→</b>
          </RideLink>
          <RideLink href="/projects/" label="Case files" className="textlink">
            See the case files
          </RideLink>
        </p>
      </header>
    </>
  );
}
