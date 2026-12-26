// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

import Certificate from "./Certificate";
import CertificateClaim from "./CertificateClaim";

describe("Certificate", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
  });

  it("renders the student name and course name, including the print copy", async () => {
    await act(async () => {
      root.render(
        <Certificate
          studentName="Lina Adel Mohamed Abdelrahman"
          courseName="Python"
        />
      );
    });

    const sheets = document.querySelectorAll(".idev-certificate");
    expect(sheets).toHaveLength(2);
    for (const sheet of sheets) {
      expect(sheet.textContent).toContain("Lina Adel Mohamed Abdelrahman");
      expect(sheet.textContent).toContain("Python");
      expect(sheet.textContent).not.toContain("{{STUDENT_NAME}}");
      expect(sheet.textContent).not.toContain("{{COURSE_NAME}}");
    }
  });

  it("uses the Arabic name style for Arabic names", async () => {
    await act(async () => {
      root.render(
        <Certificate
          studentName="عبد الرحمن محمد عبد العزيز"
          courseName="Scratch"
        />
      );
    });

    expect(document.querySelectorAll(".idev-certificate--arabic")).toHaveLength(
      2
    );
  });

  it("renders the attached STEM accredited logo in both the preview and print copy", async () => {
    await act(async () => {
      root.render(
        <Certificate
          studentName="Lina Adel Mohamed Abdelrahman"
          courseName="Python"
        />
      );
    });

    const sheets = document.querySelectorAll(".idev-certificate");
    expect(sheets).toHaveLength(2);
    for (const sheet of sheets) {
      const logo = sheet.querySelector("img.idev-certificate__stem") as HTMLImageElement | null;
      expect(logo).not.toBeNull();
      expect(logo?.getAttribute("alt")).toContain("STEM");
      expect(logo?.getAttribute("src") ?? "").toMatch(/stem-accredited-logo/i);
    }
    // The old hand-drawn shield must not be rendered anymore.
    expect(document.querySelector(".idev-certificate__shield")).toBeNull();
    // Grade 10 / first-secondary students still have no certificate claim.
    await act(async () => {
      root.render(
        <CertificateClaim studentName="طالب أولى بكالوريا" courseName="Grade10" complete={false} />
      );
    });
    expect(document.body.textContent).not.toContain("شهادة إتمام");
  });

  it("shows the completion panel only when the course is complete", async () => {
    await act(async () => {
      root.render(
        <CertificateClaim
          studentName="Lina Adel"
          courseName="Web"
          complete={false}
        />
      );
    });
    expect(document.body.textContent).not.toContain("شهادة إتمام");

    await act(async () => {
      root.render(
        <CertificateClaim studentName="Lina Adel" courseName="Web" complete />
      );
    });
    expect(document.body.textContent).toContain("شهادة إتمام");
    expect(document.body.textContent).toContain("عرض الشهادة");
    expect(document.body.textContent).toContain("تحميل / طباعة");
  });
});
