import T from "./T";
import B2BCta from "./B2BCta";

/** The same, for a garage: a card beside NotFoundBand's. */
export default function B2BBand({ contactUrl }: { contactUrl: string }) {
  return (
    <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy-900 p-6 sm:p-8">
      <div>
        <h2 className="font-heading text-xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-2xl">
          <T k="b2b.title" />
        </h2>
        <p className="mt-2 max-w-md text-white/75">
          <T k="b2b.subtitle" />
        </p>
      </div>
      <B2BCta contactUrl={contactUrl} />
    </div>
  );
}
