/**
 * Work people do on a car, as the kinds of part it takes — the app's "Que
 * voulez-vous faire ?".
 *
 * A customer who wants an oil change does not think in families. The oil is
 * in one, its filter in another, and finding both was two searches and a
 * worry about the third thing. A job puts them on one page, each judged
 * against the customer's car.
 *
 * What is here is only which subcategories belong together, most needed
 * first, in the shop's own slugs. Nothing is claimed about a car: no
 * interval, no quantity, no "you need this". Whether a part fits is the
 * verdict's business (lib/fitment-verdict), and a kind the shop has nothing
 * in is not shown. A job that would only repeat a family (steering, lamps,
 * air conditioning) is not here: the family is its page.
 *
 * The words for each job are the app's, in its three languages; an id an
 * older app does not know is skipped by it.
 */
export type Job = { id: string; kinds: string[] };

export const JOBS: Job[] = [
  {
    id: "vidange",
    kinds: ["lubrifiant-huile-moteur", "filtres-filtre-a-huile", "filtres-filtre-a-air", "filtres-filtre-habitacle", "filtres-filtre-a-carburant"],
  },
  {
    id: "freins",
    kinds: ["freinage-kit-de-plaquettes-de-frein", "freinage-disque-de-frein", "freinage-indicateur-d-usure-plaquette-de-freins", "freinage-machoire-de-frein", "freinage-tambour-de-frein"],
  },
  {
    // The kit, not the belt alone beside it: it holds one, and offering both sells the belt twice.
    id: "distribution",
    kinds: ["courroie-tendeur-et-chaine-kit-de-distribution", "moteur-pompe-a-eau", "courroie-tendeur-et-chaine-courroie", "lubrifiant-antigel"],
  },
  {
    id: "demarrage",
    kinds: ["demarrage-electrique-demarreur", "demarrage-electrique-alternateur", "allumage-prechauffage-bougie-d-allumage", "allumage-prechauffage-bobine-d-allumage"],
  },
  {
    id: "amortisseurs",
    kinds: ["suspension-amortisseur", "suspension-coupelle-de-suspension", "suspension-butee-elastique", "suspension-ressort-de-suspension"],
  },
  {
    id: "embrayage",
    kinds: ["embrayage-kit-d-embrayage", "embrayage-volant-moteur", "embrayage-butee-embrayage", "embrayage-cylindre-recepteur-embrayage"],
  },
  {
    id: "refroidissement",
    kinds: [
      "refroidissement-moteur-radiateur-refroidissement-du-moteur",
      "refroidissement-moteur-thermostat-d-eau",
      "refroidissement-moteur-durite-de-radiateur",
      "refroidissement-moteur-vase-d-expansion-liquide-de-refroidissement",
      "lubrifiant-antigel",
    ],
  },
];

/** A page for one kind of part is that subcategory's own page: a job is two or more. */
export const JOB_MIN_KINDS = 2;

export const findJob = (id: string): Job | undefined => JOBS.find((j) => j.id === id);

type Choice = {
  fitment: "FITS" | "UNKNOWN" | "DOES_NOT_FIT" | null;
  /** Set with UNKNOWN when there is a lead for this car (lib/fitment-verdict). */
  fitmentReason: string | null;
  availability: "IN_STOCK" | "ON_ORDER" | "UNAVAILABLE";
  price: number;
};

/** Confirmed for the car, then a lead, then not checked. */
const fitRank = (c: Choice) => (c.fitment === "FITS" ? 0 : c.fitment === "UNKNOWN" && c.fitmentReason ? 1 : 2);
const stockRank = (c: Choice) => (c.availability === "IN_STOCK" ? 0 : 1);

/**
 * The parts worth offering for one kind, best first: what is known to fit,
 * then what is on the shelf, in the order given (the shop's relevance)
 * between equals. A part known not to fit this car, or that the shop cannot
 * supply, is not a choice.
 */
export function choicesFor<T extends Choice>(parts: T[], take: number): T[] {
  return parts
    .filter((p) => p.fitment !== "DOES_NOT_FIT" && p.availability !== "UNAVAILABLE")
    .map((p, i) => ({ p, i }))
    .sort((a, b) => fitRank(a.p) - fitRank(b.p) || stockRank(a.p) - stockRank(b.p) || a.i - b.i)
    .slice(0, take)
    .map(({ p }) => p);
}

type Place = { name: string; axle: "AVANT" | "ARRIERE" | null; side: "GAUCHE" | "DROITE" | null };

const word = (name: string, re: RegExp) => re.test(name.toLowerCase());
const FRONT = /\bavant\b/;
const REAR = /\barri[eè]re\b/;
const LEFT = /\bgauche\b/;
const RIGHT = /\bdroite?\b/;

/**
 * Can these two be weighed against each other? Not front pads against rear
 * ones, nor a left lamp against a right.
 *
 * The shop's own fields decide where both are filled in. Where they are not,
 * a name that says the other end of the car is enough to leave a part out —
 * only ever out: a position is never stated from a name.
 */
export function comparable(a: Place, b: Place): boolean {
  if (a.axle && b.axle) {
    if (a.axle !== b.axle) return false;
  } else if (opposed(a.name, b.name, FRONT, REAR)) return false;
  if (a.side && b.side) return a.side === b.side;
  return !opposed(a.name, b.name, LEFT, RIGHT);
}

function opposed(a: string, b: string, one: RegExp, other: RegExp) {
  const only = (name: string, yes: RegExp, no: RegExp) => word(name, yes) && !word(name, no);
  return (only(a, one, other) && only(b, other, one)) || (only(a, other, one) && only(b, one, other));
}
