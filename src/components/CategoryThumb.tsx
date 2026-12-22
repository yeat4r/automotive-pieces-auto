import Image from "next/image";
import { categoryPicture } from "@/lib/part-picture";

/**
 * The picture beside a category's name.
 *
 * Sixteen families and a hundred and twenty-eight subcategories are a lot of
 * French nouns to read in a column, and "Transmission" versus "Direction et
 * suspension" is a distinction a shopper makes faster from a shape than from a
 * label. So every row in the navigation carries a picture.
 *
 * Where it comes from, in order:
 *
 *  1. The photo the shop uploaded for that category, from /admin/catalogue.
 *     Families and subcategories both take one; it is stored in Postgres like
 *     every other image here and served from /api/images/[id].
 *  2. Failing that, the studio render of the family, the one the app shows;
 *     for a subcategory, the line drawing of its family — see
 *     lib/part-picture for why the two differ.
 *
 * Uploading a photograph replaces either with no code change.
 *
 * `alt` is empty on purpose. The name is always rendered next to it, and a
 * screen reader announcing "Freinage, Freinage" is worse than silence.
 */
export default function CategoryThumb({
  slug,
  imageUrl,
  size = 40,
  className = "",
}: {
  slug: string;
  /** The uploaded picture, or null — then the family drawing stands in. */
  imageUrl: string | null;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`relative shrink-0 overflow-hidden rounded-lg bg-white ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={imageUrl ?? categoryPicture(slug)}
        alt=""
        fill
        sizes={`${size}px`}
        // 5%, not 8%. This inset and the margin baked into the drawn fallback
        // compound, and together they were holding the picture at about 59% of
        // the tile — which is what "the images look small" is, measured. It is
        // still an inset rather than nothing, because an uploaded photograph
        // shot square would otherwise sit corner-to-corner in a rounded box.
        className="object-contain p-[5%]"
      />
    </span>
  );
}
