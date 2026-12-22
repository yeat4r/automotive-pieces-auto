import T from "./T";
import { IconShield, IconTruck, IconBanknote, IconReturn } from "./icons";

/**
 * Why buy here: one sentence, and the four promises it rests on.
 *
 * It was three blocks saying the same thing — a row of four badges, then this
 * band with a list of four checks, then four figures. The promises are said
 * once now, each with the symbol of what it promises. Order is fixed, so the
 * icon and the phrase cannot drift apart.
 */
const PROMISES = [
  { n: 1, Icon: IconShield },
  { n: 2, Icon: IconTruck },
  { n: 3, Icon: IconBanknote },
  { n: 4, Icon: IconReturn },
] as const;

export default function WhyUs({ years }: { /** From the shop's settings; null until it is filled in. */ years: number | null }) {
  return (
    <section className="bg-navy-900 text-white">
      <div className="mx-auto grid shell-w items-center gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
        <div>
          <h2 className="font-heading text-2xl font-extrabold uppercase leading-tight tracking-tight sm:text-4xl">
            <T k="why.headline" />
          </h2>
          <p className="mt-4 text-white/70">
            <T k="why.body" />
          </p>
          {years !== null && (
            <p className="mt-4 font-semibold text-gold-500">
              <T k="why.valueYears" vars={{ n: years }} /> <T k="why.statYears" />
            </p>
          )}
        </div>

        <ul className="grid gap-3 sm:grid-cols-2">
          {PROMISES.map(({ n, Icon }) => (
            <li key={n} className="flex items-start gap-4 rounded-2xl bg-white/6 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-500 text-navy-950">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold leading-snug">
                  <T k={`trust.title${n}`} />
                </span>
                <span className="mt-1 block text-sm text-white/65">
                  <T k={`trust.sub${n}`} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
