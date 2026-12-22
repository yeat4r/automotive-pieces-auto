import type { DictKey } from "@/i18n/dictionaries";
import T from "./T";

/**
 * How you receive it, and how you pay for it — in the footer, on every page.
 *
 * Modelled on the band the big European catalogues run above their copyright
 * line, and deliberately not copied from one. Theirs carry DHL, GLS, UPS,
 * Visa, Klarna, PayPal and Apple Pay; this shop has none of those. Putting
 * those marks here would tell a customer they can pay by card and choose a
 * courier, and then the checkout would refuse both — which costs an order and
 * a support call, and is exactly the kind of claim this project does not make.
 *
 * So it shows what the shop actually does: home delivery at a flat fee or free
 * pickup in store, paid in cash when it arrives. Card is listed because it is
 * genuinely coming, and marked as such rather than implied.
 *
 * Drawn rather than fetched: these are our own marks, so the band costs no
 * network requests and cannot break when a third party moves a logo.
 */

type Method = {
  key: string;
  label: DictKey;
  detail?: DictKey;
  vars?: Record<string, string>;
  soon?: boolean;
  icon: React.ReactNode;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function PaymentDeliveryBand({
  grandTunis,
  regions,
  hasStore,
}: {
  /** Delivery time for Grand Tunis, from settings — never guessed. */
  grandTunis: string;
  /** Delivery time for the rest of the country. */
  regions: string;
  /** Whether the shop has published an address to collect from. */
  hasStore: boolean;
}) {
  const delivery: Method[] = [
    {
      key: "home",
      label: "footer.home",
      detail: "footer.homeTimes",
      vars: { near: grandTunis, far: regions },
      icon: (
        <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="w-6 h-6">
          <path d="M2.5 7.5h10v9h-10z" />
          <path d="M12.5 11h4l3 3v2.5h-7z" />
          <circle cx="7" cy="18" r="1.6" />
          <circle cx="16.5" cy="18" r="1.6" />
        </svg>
      ),
    },
    // Only where there is a counter to walk into. Advertising free collection
    // from a shop whose address the site has never published sends somebody to
    // look for a door that is not written down anywhere.
    ...(hasStore
      ? [
          {
            key: "pickup",
            label: "footer.pickup",
            detail: "footer.free",
            icon: (
              <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="w-6 h-6">
                <path d="M4 9.5V19h16V9.5" />
                <path d="M3 5h18l-1.2 4.5H4.2z" />
                <path d="M10 19v-5h4v5" />
              </svg>
            ),
          } satisfies Method,
        ]
      : []),
  ];

  const payment: Method[] = [
    {
      key: "cod",
      label: "footer.cod",
      detail: "footer.codDetail",
      icon: (
        <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="w-6 h-6">
          <rect x="2.5" y="6" width="19" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M6 10v4M18 10v4" />
        </svg>
      ),
    },
    {
      key: "card",
      label: "footer.card",
      soon: true,
      icon: (
        <svg viewBox="0 0 24 24" {...stroke} aria-hidden="true" className="w-6 h-6">
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19" />
          <path d="M6 14.5h4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="mx-auto shell-w px-4">
      <div className="grid gap-6 border-t border-white/10 py-6 sm:grid-cols-2 border-b border-white/10">
        <Group titleKey="footer.methodsDelivery" methods={delivery} />
        <Group titleKey="footer.methodsPayment" methods={payment} />
      </div>
    </div>
  );
}

function Group({ titleKey, methods }: { titleKey: DictKey; methods: Method[] }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-display font-bold uppercase tracking-wide text-white/60">
        <T k={titleKey} />
      </p>
      <ul className="flex flex-wrap gap-2 mt-3">
        {methods.map((m) => (
          <li
            key={m.key}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-white/15 bg-white/[0.04] min-w-0"
          >
            <span className="shrink-0 text-white/70">{m.icon}</span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[13px] font-semibold text-white/90 leading-tight"><T k={m.label} /></span>
                {m.soon && (
                  <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-white/10 text-white/60">
                    <T k="footer.methodSoon" />
                  </span>
                )}
              </span>
              {m.detail && (
                <span className="block text-[11.5px] text-white/60 leading-tight mt-0.5"><T k={m.detail} vars={m.vars} /></span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
