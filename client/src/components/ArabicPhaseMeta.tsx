import { arabicPhaseMeta } from "@/lib/arabicFormat";

/**
 * Arabic month metadata with numeric ranges isolated as LTR so a range such as
 * "1–4" never flips to "4–1" inside a right-to-left sentence.
 */
export default function ArabicPhaseMeta({ meta }: { meta: string }) {
  const text = arabicPhaseMeta(meta);
  const match = text.match(/^(.*?)\s+(\d+\s*[–-]\s*\d+)$/);
  if (!match) return <>{text}</>;
  return (
    <>
      {match[1]}{" "}
      <bdi dir="ltr" className="inline-block">
        {match[2]}
      </bdi>
    </>
  );
}
