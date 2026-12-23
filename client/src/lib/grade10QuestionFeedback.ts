import type { Grade10Question } from "@/data/grade10Questions";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";

export type Grade10FeedbackLanguage = "ar" | "en";

/**
 * The booklet's true/false answer key often records only a verdict mark
 * («✓», «✗», «✓ صحيحة»), unlike multiple-choice items whose explanation is a
 * sentence. Those bare verdicts must not appear as the whole explanation in
 * the feedback panel, so we pair them with the matching booklet sentence from
 * the lesson. Entries below keep the booklet wording unchanged.
 */
export const GRADE10_TRUE_FALSE_EXPLANATIONS: Record<string, string> = {
  "w01-p01-q01":
    "البيانات (Data): حقائق خام تُمثَّل بالأرقام أو الأحرف أو الرموز، ولا تعطي وحدها معنى واضحًا قبل تنظيمها أو معالجتها.",
  "w01-p01-q03":
    "المعلومات الثانوية: المعلومات التي لا تحصل عليها بنفسك بشكل مباشر، بل من خلال طرف ثالث.",
  "w01-p02-q02":
    "الثقافة الإعلامية (Media literacy): القدرة على تفسير المعلومات التي تم الحصول عليها من الوسائط بدقة.",
  "w01-p02-q03":
    "من أخلاقيات المعلومات عدم مشاركة الصور أو مقاطع الفيديو المحمية بحقوق المؤلف دون إذن، وعدم انتهاك خصوصية الآخرين.",
  "w01-p03-q01":
    "إدمان الإنترنت واستخدام الهاتف الذكي أثناء المشي من مشكلات الهواتف الذكية ووسائل التواصل الاجتماعي الخمس في الكتاب.",
  "w01-p03-q02":
    "البيانات الشخصية الحساسة: معلومات تحتاج إلى عناية خاصة حتى لا تؤدي إلى تمييز أو ضرر لصاحبها؛ ومنها العِرق والديانة والحالة الصحية.",
  "w02-p02-q06":
    "حقوق المؤلف تتبع مبدأ عدم التسجيل (Non-Formality): تُنشأ الحقوق لحظة إنشاء العمل، هاويًا كان المؤلف أو قاصرًا.",
  "w02-p03-q08":
    "أمن المعلومات: عملية إدارة المعلومات بشكل صحيح والحفاظ عليها آمنة، وعناصره الأساسية الثلاثة: السرية والسلامة والتوافرية.",
  "w02-p04-q04":
    "حقوق الملكية الصناعية تشمل الاختراعات، والرسوم والنماذج الصناعية، والعلامات التجارية وعلامات الخدمة، والأسماء التجارية، والمؤشرات الجغرافية.",
  "w02-p05-q04":
    "برنامج الفدية: برنامج يجعل البيانات غير قابلة للوصول ويطالب بفدية لاستعادة الوصول للبيانات.",
  "w06-p01-q03":
    "المكمّل للأحاد (One's Complement): اعكس كل بِت (0 ← 1 و1 ← 0).",
  "w06-p02-q03":
    "المكمّل للإثنين (Two's Complement) وهو «المكمّل الثنائي»: أضف 1 إلى مكمّل الأحاد.",
  "w10-p01-q03":
    "AND (الاقتران): تُخرج 1 فقط عندما تكون جميع المدخلات 1.",
  "w10-p03-q03":
    "العمليات المنطقية: الكمبيوتر يعالج «1» على أنها صحيحة (true) و«0» على أنها خاطئة (false).",
  "w10-p05-q03":
    "OR (الانفصال): تُخرج 1 إذا كان مدخل واحد على الأقل يساوي 1؛ ولا تخرج 0 إلا في صف (0،0).",
  "w11-p03-q03":
    "دائرة الجمع النصفي: عند A=0 وB=0 يكون المجموع S=0 والحمل C=0.",
  "w11-p04-q03":
    "دائرة الجمع النصفي (Half adder): دائرة تمثل جمع عددين كل منهما بِت واحد (A وB)، ولها مخرجان: المجموع (S) والحمل (C).",
  "w11-p05-q03":
    "في دائرة الجمع النصفي يمثل الرمز C الحمل (Carry) الناتج عن عملية الجمع الثنائي، بينما S هو المجموع.",
  "w12-p01-q03":
    "الاستمرارية (Persistence): بمجرد إنشاء المعلومات، لا يمكن محوها بالكامل.",
  "w12-p02-q03":
    "الاقتباس (Quotation): استخدام جزء من عمل محمي بحقوق المؤلف لشخص آخر في عملك المحمي بحقوق المؤلف، دون إذن إذا استُوفيت المتطلبات.",
  "w12-p03-q03":
    "كلمة المرور لمرة واحدة: كلمة مرور تتغير على فترات منتظمة ولا يمكن استخدامها إلا مرة واحدة.",
  "w12-p04-q03":
    "النظام السادس عشر يمثل الأرقام باستخدام 16 رمزًا: الأرقام من 0 إلى 9 والحروف من A إلى F.",
};

const TRUE_FALSE_VERDICT_PREFIX =
  /^[✓✔✗✘]\s*(?:صحيحة|خاطئة)?\s*[؛;:—–-]?\s*/u;

const ENGLISH_TRUE_FALSE_VERDICT_PREFIX =
  /^[✓✔✗✘]\s*(?:True|False)?\s*[؛;:—–-]?\s*/i;

const ENGLISH_BARE_VERDICT = /^[✓✔✗✘]\s*(?:True|False)?\s*$/i;

/** The explanation shown under a question's feedback, for both kinds. */
export function getGrade10QuestionExplanation(
  question: Pick<Grade10Question, "id" | "kind" | "explanation">,
  language: Grade10FeedbackLanguage = "ar",
): string {
  const isEnglish = language === "en" || question.id.startsWith("eng-");
  if (question.kind !== "truefalse") {
    return sanitizeGrade10DisplayText(question.explanation);
  }
  if (isEnglish) {
    const raw = sanitizeGrade10DisplayText(question.explanation ?? "");
    if (ENGLISH_BARE_VERDICT.test(raw.trim())) {
      const negative = /^[✗✘]|False/i.test(raw.trim());
      return negative
        ? "Incorrect — the statement contradicts the textbook."
        : "Correct — the statement agrees with the textbook.";
    }
    const stripped = raw.replace(ENGLISH_TRUE_FALSE_VERDICT_PREFIX, "").trim();
    if (stripped) return stripped;
    return raw.trim() || "Review the lesson explanation.";
  }
  const stripped = question.explanation
    .replace(TRUE_FALSE_VERDICT_PREFIX, "")
    .trim();
  if (stripped && !/^[\s؛;:—–-]*$/u.test(stripped)) {
    return sanitizeGrade10DisplayText(stripped);
  }
  return sanitizeGrade10DisplayText(
    GRADE10_TRUE_FALSE_EXPLANATIONS[question.id] ??
      "راجع شرح الدرس.",
  );
}
