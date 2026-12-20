import { MANIFESTO_LINES, NINE_COLOURS, SIX_MILLS } from '../data/catalog';

interface ManifestoBandProps {
  onSelectColour: (colourName: string) => void;
}

export function ManifestoBand({ onSelectColour }: ManifestoBandProps) {
  return (
    <section
      id="manifesto"
      className="scroll-mt-14 w-full bg-[#f6f5f2] border-t border-[#141416]/8 py-20 md:py-28 px-5 md:px-8"
    >
      <div className="max-w-[1280px] mx-auto">
        <p
          className="text-[clamp(2rem,4.6vw,3.9rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#141416] max-w-4xl"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {MANIFESTO_LINES.map((line, index) => (
            <span key={line} className="block">
              {line}
              {index === 0 ? ' ' : ''}
            </span>
          ))}
        </p>

        {/* Quiet 9-colour interactive swatch bar */}
        <div className="mt-14 pt-8 border-t border-[#141416]/10 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-4">
          {NINE_COLOURS.map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              onClick={() => onSelectColour(swatch.name)}
              className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416]"
            >
              <div
                className="w-full aspect-[4/3] rounded-md border border-[#141416]/10 transition-transform duration-200 group-hover:-translate-y-0.5"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="mt-2 flex items-baseline justify-between gap-1 text-[12px]">
                <span className="font-medium text-[#141416] group-hover:underline">
                  {swatch.name}
                </span>
                <span className="text-[#141416]/45 tabular-nums">
                  {swatch.piecesCount}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Six family mills quiet typographic index */}
        <div className="mt-14 pt-8 border-t border-[#141416]/10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-5 text-[12.5px]">
          {SIX_MILLS.map((mill) => (
            <div key={mill.name}>
              <div className="font-semibold text-[#141416]">{mill.name}</div>
              <div className="text-[#141416]/60 mt-0.5">{mill.town}</div>
              <div className="text-[#141416]/45 mt-1 tabular-nums">
                Est. {mill.since}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
