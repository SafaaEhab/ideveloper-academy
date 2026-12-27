import { describe, expect, it } from "vitest";
import { CERTIFICATE_COURSES, getCertificateCourse } from "./certificateCourses";

describe("certificateCourses", () => {
  it("keeps certificates for the other courses and never exposes one for Grade10 or Grade11", () => {
    expect(Object.keys(CERTIFICATE_COURSES).sort()).toEqual([
      "Python",
      "Scratch",
      "Web",
    ]);
    expect(getCertificateCourse("Grade10")).toBeNull();
    expect(getCertificateCourse("Grade11")).toBeNull();
    expect(getCertificateCourse("Python")).not.toBeNull();
    expect(getCertificateCourse("Scratch")).not.toBeNull();
    expect(getCertificateCourse("Web")).not.toBeNull();
  });
});
