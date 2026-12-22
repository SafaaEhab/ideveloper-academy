import { describe, expect, it } from "vitest";
import { allGrade10Questions } from "@/data/grade10Curriculum";
import {
  getGrade10QuestionExplanation,
  GRADE10_TRUE_FALSE_EXPLANATIONS,
} from "./grade10QuestionFeedback";

describe("grade10QuestionFeedback", () => {
  it("gives every true/false question a written booklet explanation", () => {
    const trueFalse = allGrade10Questions.filter(
      question => question.kind === "truefalse",
    );
    expect(trueFalse).toHaveLength(49);
    for (const question of trueFalse) {
      const explanation = getGrade10QuestionExplanation(question);
      expect(explanation, question.id).not.toMatch(/^[✓✔✗✘]/u);
      expect(explanation.trim().length, question.id).toBeGreaterThan(8);
      expect(explanation, question.id).toMatch(/[\u0600-\u06FF]/);
    }

    const bare = trueFalse.filter(question =>
      /^[✓✗](\s+(صحيحة|خاطئة))?$/.test(question.explanation.trim()),
    );
    expect(bare).toHaveLength(22);
    for (const question of bare) {
      expect(
        GRADE10_TRUE_FALSE_EXPLANATIONS[question.id],
        question.id,
      ).toBeTruthy();
    }
  });

  it("maps bare verdicts to the matching booklet lesson text", () => {
    const question = allGrade10Questions.find(
      item => item.id === "w01-p01-q01",
    )!;
    expect(question.explanation).toBe("✓");
    expect(getGrade10QuestionExplanation(question)).toContain(
      "البيانات (Data): حقائق خام",
    );
  });

  it("strips the verdict mark from existing true/false rationales", () => {
    const question = allGrade10Questions.find(
      item => item.id === "w01-p01-q02",
    )!;
    expect(getGrade10QuestionExplanation(question)).toBe(
      "خاصية الاستمرارية: بمجرد إنشائها لا يمكن محوها بالكامل",
    );
  });

  it("leaves multiple-choice explanations unchanged", () => {
    const question = allGrade10Questions.find(item => item.order === 56)!;
    expect(question.kind).toBe("mcq");
    expect(getGrade10QuestionExplanation(question)).toBe(question.explanation);
  });
});
