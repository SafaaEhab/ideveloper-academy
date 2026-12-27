import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CertificateClaim from "@/components/CertificateClaim";

describe("Grade 11 has no certificate for either track", () => {
  it("renders no certificate claim even when complete", () => {
    const html = renderToStaticMarkup(
      <CertificateClaim
        studentName="طالب تانية بكالوريا"
        courseName="Grade11"
        complete
      />,
    );
    expect(html).toBe("");
    expect(html).not.toContain("شهادة");
  });
});
