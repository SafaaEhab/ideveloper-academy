import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArabicPhaseMeta from "./ArabicPhaseMeta";

describe("ArabicPhaseMeta", () => {
  it("isolates a session range as LTR inside the Arabic label", () => {
    const html = renderToStaticMarkup(<ArabicPhaseMeta meta="Sessions 1-4" />);
    expect(html).toContain("الجلسات");
    expect(html).toContain('<bdi dir="ltr" class="inline-block">1–4</bdi>');
  });

  it("keeps a single month number simple", () => {
    const html = renderToStaticMarkup(<ArabicPhaseMeta meta="Month 2" />);
    expect(html).toBe("الشهر 2");
  });
});
