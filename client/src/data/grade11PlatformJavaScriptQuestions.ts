// بنك أسئلة منهج المنصة — جافا سكريبت — تانية بكالوريا (Grade 11, JavaScript)
//
// 27 JavaScript exercises in a separate question bank: 14 lesson exercises
// (written code), 5 predict-the-output MCQs, 4 fix-the-code exercises
// (written code), and 4 applied coding exercises (written code). Every item
// carries its model answer/correct option and explanation; answers stay hidden
// until the student confirms an attempt.

export type Grade11JavaScriptQuestionKind = "objective" | "written";

type Grade11JavaScriptQuestionBase = {
  id: string;
  order: number;
  groupId: string;
  groupTitle: string;
  kind: Grade11JavaScriptQuestionKind;
  /** Exercise-family label, e.g. توقع-6. */
  label: string;
  prompt: string;
  explanation: string;
  lessonId?: string;
  lessonNumber?: number;
  lessonTitle?: string;
};

export type Grade11JavaScriptObjectiveQuestion = Grade11JavaScriptQuestionBase & {
  kind: "objective";
  options: string[];
  answer: number;
  answerText: string;
};

export type Grade11JavaScriptWrittenQuestion = Grade11JavaScriptQuestionBase & {
  kind: "written";
  modelAnswerCode: string;
};

export type Grade11JavaScriptQuestion =
  | Grade11JavaScriptObjectiveQuestion
  | Grade11JavaScriptWrittenQuestion;

export type Grade11JavaScriptQuestionGroup = {
  id: string;
  title: string;
  questions: Grade11JavaScriptQuestion[];
};

export const allGrade11PlatformJavaScriptQuestions: Grade11JavaScriptQuestion[] = [
  {
    "id": "g11js-1-q01",
    "order": 1,
    "groupId": "g11js-1",
    "groupTitle": "الدرس 1: البداية وconsole.log",
    "kind": "written",
    "label": "جافا-1",
    "prompt": "اطبع اسمك وناتج 9 × 6 في سطرين.",
    "modelAnswerCode": "console.log(\"Safaa\");\nconsole.log(9 * 6); // 54",
    "explanation": "نطبع الاسم بأمر console.log أولًا، ثم نطبع ناتج 9 × 6 وهو 54 بأمر console.log ثانٍ.",
    "lessonId": "g11js-1",
    "lessonNumber": 1,
    "lessonTitle": "البداية وconsole.log"
  },
  {
    "id": "g11js-2-q01",
    "order": 2,
    "groupId": "g11js-2",
    "groupTitle": "الدرس 2: الحسابات والنصوص",
    "kind": "written",
    "label": "جافا-2",
    "prompt": "احسب باقي قسمة 29 على 6 واطبعه داخل جملة.",
    "modelAnswerCode": "console.log(`الباقي = ${29 % 6}`); // الباقي = 5",
    "explanation": "نحسب الباقي بـ% داخل قالب نصي بعلامتي backtick، وباقي قسمة 29 على 6 يساوي 5.",
    "lessonId": "g11js-2",
    "lessonNumber": 2,
    "lessonTitle": "الحسابات والنصوص"
  },
  {
    "id": "g11js-3-q01",
    "order": 3,
    "groupId": "g11js-3",
    "groupTitle": "الدرس 3: المتغيرات: let وconst",
    "kind": "written",
    "label": "جافا-3",
    "prompt": "عرّف const لاسم مدينة وlet لعدد النقاط، ثم زد النقاط 5 واطبعها.",
    "modelAnswerCode": "const city = \"بنها\";\nlet points = 10;\npoints += 5;\nconsole.log(city, points);",
    "explanation": "نعرّف اسم المدينة بـconst لأنه ثابت، وعدد النقاط بـlet لأنه يتغير، ثم نزيد النقاط 5 ونطبع القيمتين.",
    "lessonId": "g11js-3",
    "lessonNumber": 3,
    "lessonTitle": "المتغيرات: let وconst"
  },
  {
    "id": "g11js-4-q01",
    "order": 4,
    "groupId": "g11js-4",
    "groupTitle": "الدرس 4: أنواع البيانات والتحويل",
    "kind": "written",
    "label": "جافا-4",
    "prompt": "حوّل النص \"15\" إلى عدد ثم اضربه في 2 واطبع الناتج ونوعه.",
    "modelAnswerCode": "let value = Number(\"15\") * 2;\nconsole.log(value, typeof value); // 30 number",
    "explanation": "نحوّل النص \"15\" إلى عدد باستخدام Number ثم نضربه في 2، وtypeof تخبرنا أن النوع number.",
    "lessonId": "g11js-4",
    "lessonNumber": 4,
    "lessonTitle": "أنواع البيانات والتحويل"
  },
  {
    "id": "g11js-5-q01",
    "order": 5,
    "groupId": "g11js-5",
    "groupTitle": "الدرس 5: الشرط if وelse if وelse",
    "kind": "written",
    "label": "جافا-5",
    "prompt": "اكتب شرطًا يطبع موجب أو سالب أو صفر حسب قيمة number.",
    "modelAnswerCode": "let number = -3;\nif (number > 0) console.log(\"موجب\");\nelse if (number < 0) console.log(\"سالب\");\nelse console.log(\"صفر\");",
    "explanation": "نفحص القيمة بثلاث حالات: أكبر من صفر موجب، وأصغر من صفر سالب، وما عدا ذلك صفر.",
    "lessonId": "g11js-5",
    "lessonNumber": 5,
    "lessonTitle": "الشرط if وelse if وelse"
  },
  {
    "id": "g11js-6-q01",
    "order": 6,
    "groupId": "g11js-6",
    "groupTitle": "الدرس 6: المقارنة والعوامل المنطقية",
    "kind": "written",
    "label": "جافا-6",
    "prompt": "اكتب شرطًا يتحقق إذا كانت النقاط 100 أو أكثر أو كان الطالب فائزًا.",
    "modelAnswerCode": "let points = 80;\nlet winner = true;\nconsole.log(points >= 100 || winner);",
    "explanation": "نجمع الشرطين بـ||؛ الناتج true إذا كانت النقاط 100 أو أكثر أو كانت قيمة winner تساوي true.",
    "lessonId": "g11js-6",
    "lessonNumber": 6,
    "lessonTitle": "المقارنة والعوامل المنطقية"
  },
  {
    "id": "g11js-7-q01",
    "order": 7,
    "groupId": "g11js-7",
    "groupTitle": "الدرس 7: switch وباقي القسمة",
    "kind": "written",
    "label": "جافا-7",
    "prompt": "استخدم % لطباعة هل العدد 17 زوجي أم فردي.",
    "modelAnswerCode": "let n = 17;\nconsole.log(n % 2 === 0 ? \"زوجي\" : \"فردي\");",
    "explanation": "نستخدم % لمعرفة الباقي؛ 17 % 2 يساوي 1، لذلك العدد فردي.",
    "lessonId": "g11js-7",
    "lessonNumber": 7,
    "lessonTitle": "switch وباقي القسمة"
  },
  {
    "id": "g11js-8-q01",
    "order": 8,
    "groupId": "g11js-8",
    "groupTitle": "الدرس 8: التكرار: while وfor",
    "kind": "written",
    "label": "جافا-8",
    "prompt": "اطبع الأعداد الزوجية من 2 إلى 10 باستخدام for.",
    "modelAnswerCode": "for (let i = 2; i <= 10; i += 2) {\n  console.log(i);\n}",
    "explanation": "نبدأ من 2 ونزيد بمقدار 2 حتى 10 باستخدام for، فيُطبع 2 و4 و6 و8 و10.",
    "lessonId": "g11js-8",
    "lessonNumber": 8,
    "lessonTitle": "التكرار: while وfor"
  },
  {
    "id": "g11js-9-q01",
    "order": 9,
    "groupId": "g11js-9",
    "groupTitle": "الدرس 9: الدوال وإرجاع النتائج",
    "kind": "written",
    "label": "جافا-9",
    "prompt": "عرّف دالة تستقبل سعرًا وكمية وتعيد الإجمالي، ثم استدعها بالعددين 15 و3.",
    "modelAnswerCode": "function total(price, count) {\n  return price * count;\n}\nconsole.log(total(15, 3)); // 45",
    "explanation": "نعرّف دالة تستقبل السعر والكمية وتعيد حاصل الضرب بـreturn، ثم نطبع ناتج الاستدعاء 15 × 3 = 45.",
    "lessonId": "g11js-9",
    "lessonNumber": 9,
    "lessonTitle": "الدوال وإرجاع النتائج"
  },
  {
    "id": "g11js-10-q01",
    "order": 10,
    "groupId": "g11js-10",
    "groupTitle": "الدرس 10: المصفوفات: إنشاء ووصول وطول",
    "kind": "written",
    "label": "جافا-10",
    "prompt": "أنشئ مصفوفة ثلاث فواكه واطبع أول عنصر وآخر عنصر وعدد العناصر.",
    "modelAnswerCode": "let fruits = [\"تفاح\", \"موز\", \"عنب\"];\nconsole.log(fruits[0], fruits[fruits.length - 1], fruits.length);",
    "explanation": "نطبع العنصر الأول بالفهرس 0، والعنصر الأخير بالفهرس length - 1، ثم عدد العناصر بطول المصفوفة.",
    "lessonId": "g11js-10",
    "lessonNumber": 10,
    "lessonTitle": "المصفوفات: إنشاء ووصول وطول"
  },
  {
    "id": "g11js-11-q01",
    "order": 11,
    "groupId": "g11js-11",
    "groupTitle": "الدرس 11: عمليات المصفوفة وfor...of",
    "kind": "written",
    "label": "جافا-11",
    "prompt": "أضف 15 إلى المصفوفة [4, 12, 9] ثم احسب مجموع عناصرها.",
    "modelAnswerCode": "let numbers = [4, 12, 9];\nnumbers.push(15);\nlet sum = 0;\nfor (let n of numbers) sum += n;\nconsole.log(sum); // 40",
    "explanation": "نضيف العنصر 15 بـpush، ثم نجمع كل العناصر بـfor...of ونطبع المجموع 40.",
    "lessonId": "g11js-11",
    "lessonNumber": 11,
    "lessonTitle": "عمليات المصفوفة وfor...of"
  },
  {
    "id": "g11js-12-q01",
    "order": 12,
    "groupId": "g11js-12",
    "groupTitle": "الدرس 12: HTML وCSS وجافا سكريبت في صفحة",
    "kind": "written",
    "label": "جافا-12",
    "prompt": "اكتب عنوانًا وزرًا، ونسّق العنوان بلون، واجعل الزر يغير نص العنوان عند الضغط.",
    "modelAnswerCode": "<h2 id=\"msg\">ابدأ</h2>\n<button id=\"go\">اضغط</button>\n<style>h2 { color: purple; }</style>\n<script>\ndocument.querySelector(\"#go\").onclick = function () {\n  document.querySelector(\"#msg\").textContent = \"تم\";\n};\n</script>",
    "explanation": "نربط زر #go بحدث onclick، وعند الضغط نغيّر textContent للعنوان #msg إلى \"تم\".",
    "lessonId": "g11js-12",
    "lessonNumber": 12,
    "lessonTitle": "HTML وCSS وجافا سكريبت في صفحة"
  },
  {
    "id": "g11js-13-q01",
    "order": 13,
    "groupId": "g11js-13",
    "groupTitle": "الدرس 13: شروط وتكرار متقدم والمخطط الانسيابي",
    "kind": "written",
    "label": "جافا-13",
    "prompt": "عدّ الدرجات الناجحة 50 أو أكثر في [40, 55, 80, 49, 90].",
    "modelAnswerCode": "let scores = [40, 55, 80, 49, 90];\nlet passed = 0;\nfor (let s of scores) if (s >= 50) passed++;\nconsole.log(passed); // 3",
    "explanation": "نمر على الدرجات ونزيد العدّاد فقط إذا كانت الدرجة 50 أو أكثر، فيكون عدد الناجحين 3.",
    "lessonId": "g11js-13",
    "lessonNumber": 13,
    "lessonTitle": "شروط وتكرار متقدم والمخطط الانسيابي"
  },
  {
    "id": "g11js-14-q01",
    "order": 14,
    "groupId": "g11js-14",
    "groupTitle": "الدرس 14: بناء موقع صغير خطوة بخطوة",
    "kind": "written",
    "label": "جافا-14",
    "prompt": "اصنع حقلًا لعدد وزرًا يعرض ضعف العدد في فقرة.",
    "modelAnswerCode": "<input id=\"num\" type=\"number\">\n<button id=\"double\">احسب</button>\n<p id=\"result\"></p>\n<script>\ndocument.querySelector(\"#double\").onclick = function () {\n  let n = Number(document.querySelector(\"#num\").value);\n  document.querySelector(\"#result\").textContent = n * 2;\n};\n</script>",
    "explanation": "نقرأ قيمة حقل #num ونحوّلها إلى رقم بـNumber، ثم نعرض ضعف العدد في الفقرة #result عند الضغط.",
    "lessonId": "g11js-14",
    "lessonNumber": 14,
    "lessonTitle": "بناء موقع صغير خطوة بخطوة"
  },
  {
    "id": "g11js-predict-1",
    "order": 15,
    "groupId": "g11js-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-6",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet x = 7;\nx += 3;\nconsole.log(x * 2);\n```",
    "options": [
      "14",
      "10",
      "20",
      "17"
    ],
    "answer": 2,
    "answerText": "20",
    "explanation": "بعد تنفيذ x += 3 تصبح قيمة x تساوي 10، ثم x * 2 يساوي 20."
  },
  {
    "id": "g11js-predict-2",
    "order": 16,
    "groupId": "g11js-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-7",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nconsole.log(\"5\" + 2);\nconsole.log(Number(\"5\") + 2);\n```",
    "options": [
      "7 ثم 52",
      "52 ثم 7",
      "52 ثم 52",
      "7 ثم 7"
    ],
    "answer": 1,
    "answerText": "52 ثم 7",
    "explanation": "علامة + مع النص \"5\" ورقم 2 تدمج النص فيكون \"52\"، أما Number(\"5\") + 2 فتجمع رقمين فيكون الناتج 7."
  },
  {
    "id": "g11js-predict-3",
    "order": 17,
    "groupId": "g11js-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-8",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet n = 9;\nconsole.log(n % 2 === 0 ? \"زوجي\" : \"فردي\");\n```",
    "options": [
      "زوجي",
      "فردي",
      "9",
      "true"
    ],
    "answer": 1,
    "answerText": "فردي",
    "explanation": "9 % 2 يساوي 1 وليس 0، لذلك يختار الشرط الثلاثي القيمة الثانية \"فردي\"."
  },
  {
    "id": "g11js-predict-4",
    "order": 18,
    "groupId": "g11js-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-9",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet a = [3, 8, 5];\na.push(10);\nconsole.log(a.length, a[1]);\n```",
    "options": [
      "4 8",
      "4 10",
      "3 8",
      "3 5"
    ],
    "answer": 0,
    "answerText": "4 8",
    "explanation": "push تضيف 10 فتصبح المصفوفة 4 عناصر، والعنصر بالفهرس 1 هو 8، فيطبع 4 ثم 8."
  },
  {
    "id": "g11js-predict-5",
    "order": 19,
    "groupId": "g11js-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-10",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nfunction area(w, h) {\n  return w * h;\n}\nconsole.log(area(5, 4) + 2);\n```",
    "options": [
      "20",
      "22",
      "10",
      "14"
    ],
    "answer": 1,
    "answerText": "22",
    "explanation": "الدالة تعيد حاصل ضرب 5 × 4 = 20، ثم نجمع 2 فيكون الناتج 22."
  },
  {
    "id": "g11js-fix-1",
    "order": 20,
    "groupId": "g11js-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-5",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nconst points = 10;\npoints = 15;\n```",
    "modelAnswerCode": "let points = 10;\npoints = 15;",
    "explanation": "استخدم let بدل const لأن القيمة ستتغير."
  },
  {
    "id": "g11js-fix-2",
    "order": 21,
    "groupId": "g11js-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-6",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nlet age = 18;\nif (age = 18) {\n  console.log(\"بالغ\");\n}\n```",
    "modelAnswerCode": "let age = 18;\nif (age === 18) {\n  console.log(\"بالغ\");\n}",
    "explanation": "استخدم === للمقارنة بدل = للإسناد."
  },
  {
    "id": "g11js-fix-3",
    "order": 22,
    "groupId": "g11js-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-7",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nlet colors = [\"أحمر\", \"أزرق\"];\nconsole.log(colors[2]);\n```",
    "modelAnswerCode": "let colors = [\"أحمر\", \"أزرق\"];\nconsole.log(colors[1]); // أو colors[colors.length - 1]",
    "explanation": "الأرقام المتاحة 0 و1؛ آخر عنصر colors[1]."
  },
  {
    "id": "g11js-fix-4",
    "order": 23,
    "groupId": "g11js-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-8",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nfor (let i = 1; i <= 3; i++) {\n  console.log(i);\n```",
    "modelAnswerCode": "for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}",
    "explanation": "أضف قوس الإغلاق } في نهاية التكرار."
  },
  {
    "id": "g11js-apply-1",
    "order": 24,
    "groupId": "g11js-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-5",
    "prompt": "اكتب كودًا يحسب إجمالي شراء ويطبق خصم 10% إذا بلغ 200 أو أكثر.",
    "modelAnswerCode": "let total = 60 * 4;\nif (total >= 200) total *= 0.9;\nconsole.log(total); // 216",
    "explanation": "نحسب الإجمالي من السعر والكمية، وإذا كان 200 أو أكثر نضربه في 0.9 لتطبيق خصم 10% ثم نطبعه."
  },
  {
    "id": "g11js-apply-2",
    "order": 25,
    "groupId": "g11js-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-6",
    "prompt": "من مصفوفة درجات، احسب عدد الناجحين والمتوسط.",
    "modelAnswerCode": "let scores = [70, 40, 90, 55];\nlet passed = 0, total = 0;\nfor (let s of scores) {\n  total += s;\n  if (s >= 50) passed++;\n}\nconsole.log(passed, total / scores.length);",
    "explanation": "نمر على الدرجات بـfor...of لنجمعها ونعدّ الناجحين (50 أو أكثر)، ثم نطبع عدد الناجحين والمتوسط = المجموع ÷ عدد الدرجات."
  },
  {
    "id": "g11js-apply-3",
    "order": 26,
    "groupId": "g11js-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-7",
    "prompt": "عرّف دالة تستقبل عدد الدقائق وتعيد نصًا بالساعات والدقائق المتبقية.",
    "modelAnswerCode": "function convert(minutes) {\n  let h = Math.floor(minutes / 60);\n  let m = minutes % 60;\n  return `${h} ساعة و${m} دقيقة`;\n}\nconsole.log(convert(135));",
    "explanation": "نحسب الساعات الكاملة بـMath.floor(minutes / 60) والدقائق المتبقية بـ%، ثم نعيد نصًا يجمع القيمتين."
  },
  {
    "id": "g11js-apply-4",
    "order": 27,
    "groupId": "g11js-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-8",
    "prompt": "اصنع صفحة فيها زر يزيد عدّاد النقاط واحدًا كل ضغطة ويعرض الناتج.",
    "modelAnswerCode": "<button id=\"add\">زد نقطة</button>\n<p id=\"points\">0</p>\n<script>\nlet points = 0;\ndocument.querySelector(\"#add\").onclick = function () {\n  points++;\n  document.querySelector(\"#points\").textContent = points;\n};\n</script>",
    "explanation": "نبدأ العدّاد من 0، وفي حدث الضغط على الزر نزيده بمقدار 1 ونعرض القيمة داخل الفقرة."
  }
];

export const grade11PlatformJavaScriptQuestionGroups: Grade11JavaScriptQuestionGroup[] = [
  {
    "id": "g11js-1",
    "title": "الدرس 1: البداية وconsole.log",
    "questions": [
      {
        "id": "g11js-1-q01",
        "order": 1,
        "groupId": "g11js-1",
        "groupTitle": "الدرس 1: البداية وconsole.log",
        "kind": "written",
        "label": "جافا-1",
        "prompt": "اطبع اسمك وناتج 9 × 6 في سطرين.",
        "modelAnswerCode": "console.log(\"Safaa\");\nconsole.log(9 * 6); // 54",
        "explanation": "نطبع الاسم بأمر console.log أولًا، ثم نطبع ناتج 9 × 6 وهو 54 بأمر console.log ثانٍ.",
        "lessonId": "g11js-1",
        "lessonNumber": 1,
        "lessonTitle": "البداية وconsole.log"
      }
    ]
  },
  {
    "id": "g11js-2",
    "title": "الدرس 2: الحسابات والنصوص",
    "questions": [
      {
        "id": "g11js-2-q01",
        "order": 2,
        "groupId": "g11js-2",
        "groupTitle": "الدرس 2: الحسابات والنصوص",
        "kind": "written",
        "label": "جافا-2",
        "prompt": "احسب باقي قسمة 29 على 6 واطبعه داخل جملة.",
        "modelAnswerCode": "console.log(`الباقي = ${29 % 6}`); // الباقي = 5",
        "explanation": "نحسب الباقي بـ% داخل قالب نصي بعلامتي backtick، وباقي قسمة 29 على 6 يساوي 5.",
        "lessonId": "g11js-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص"
      }
    ]
  },
  {
    "id": "g11js-3",
    "title": "الدرس 3: المتغيرات: let وconst",
    "questions": [
      {
        "id": "g11js-3-q01",
        "order": 3,
        "groupId": "g11js-3",
        "groupTitle": "الدرس 3: المتغيرات: let وconst",
        "kind": "written",
        "label": "جافا-3",
        "prompt": "عرّف const لاسم مدينة وlet لعدد النقاط، ثم زد النقاط 5 واطبعها.",
        "modelAnswerCode": "const city = \"بنها\";\nlet points = 10;\npoints += 5;\nconsole.log(city, points);",
        "explanation": "نعرّف اسم المدينة بـconst لأنه ثابت، وعدد النقاط بـlet لأنه يتغير، ثم نزيد النقاط 5 ونطبع القيمتين.",
        "lessonId": "g11js-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات: let وconst"
      }
    ]
  },
  {
    "id": "g11js-4",
    "title": "الدرس 4: أنواع البيانات والتحويل",
    "questions": [
      {
        "id": "g11js-4-q01",
        "order": 4,
        "groupId": "g11js-4",
        "groupTitle": "الدرس 4: أنواع البيانات والتحويل",
        "kind": "written",
        "label": "جافا-4",
        "prompt": "حوّل النص \"15\" إلى عدد ثم اضربه في 2 واطبع الناتج ونوعه.",
        "modelAnswerCode": "let value = Number(\"15\") * 2;\nconsole.log(value, typeof value); // 30 number",
        "explanation": "نحوّل النص \"15\" إلى عدد باستخدام Number ثم نضربه في 2، وtypeof تخبرنا أن النوع number.",
        "lessonId": "g11js-4",
        "lessonNumber": 4,
        "lessonTitle": "أنواع البيانات والتحويل"
      }
    ]
  },
  {
    "id": "g11js-5",
    "title": "الدرس 5: الشرط if وelse if وelse",
    "questions": [
      {
        "id": "g11js-5-q01",
        "order": 5,
        "groupId": "g11js-5",
        "groupTitle": "الدرس 5: الشرط if وelse if وelse",
        "kind": "written",
        "label": "جافا-5",
        "prompt": "اكتب شرطًا يطبع موجب أو سالب أو صفر حسب قيمة number.",
        "modelAnswerCode": "let number = -3;\nif (number > 0) console.log(\"موجب\");\nelse if (number < 0) console.log(\"سالب\");\nelse console.log(\"صفر\");",
        "explanation": "نفحص القيمة بثلاث حالات: أكبر من صفر موجب، وأصغر من صفر سالب، وما عدا ذلك صفر.",
        "lessonId": "g11js-5",
        "lessonNumber": 5,
        "lessonTitle": "الشرط if وelse if وelse"
      }
    ]
  },
  {
    "id": "g11js-6",
    "title": "الدرس 6: المقارنة والعوامل المنطقية",
    "questions": [
      {
        "id": "g11js-6-q01",
        "order": 6,
        "groupId": "g11js-6",
        "groupTitle": "الدرس 6: المقارنة والعوامل المنطقية",
        "kind": "written",
        "label": "جافا-6",
        "prompt": "اكتب شرطًا يتحقق إذا كانت النقاط 100 أو أكثر أو كان الطالب فائزًا.",
        "modelAnswerCode": "let points = 80;\nlet winner = true;\nconsole.log(points >= 100 || winner);",
        "explanation": "نجمع الشرطين بـ||؛ الناتج true إذا كانت النقاط 100 أو أكثر أو كانت قيمة winner تساوي true.",
        "lessonId": "g11js-6",
        "lessonNumber": 6,
        "lessonTitle": "المقارنة والعوامل المنطقية"
      }
    ]
  },
  {
    "id": "g11js-7",
    "title": "الدرس 7: switch وباقي القسمة",
    "questions": [
      {
        "id": "g11js-7-q01",
        "order": 7,
        "groupId": "g11js-7",
        "groupTitle": "الدرس 7: switch وباقي القسمة",
        "kind": "written",
        "label": "جافا-7",
        "prompt": "استخدم % لطباعة هل العدد 17 زوجي أم فردي.",
        "modelAnswerCode": "let n = 17;\nconsole.log(n % 2 === 0 ? \"زوجي\" : \"فردي\");",
        "explanation": "نستخدم % لمعرفة الباقي؛ 17 % 2 يساوي 1، لذلك العدد فردي.",
        "lessonId": "g11js-7",
        "lessonNumber": 7,
        "lessonTitle": "switch وباقي القسمة"
      }
    ]
  },
  {
    "id": "g11js-8",
    "title": "الدرس 8: التكرار: while وfor",
    "questions": [
      {
        "id": "g11js-8-q01",
        "order": 8,
        "groupId": "g11js-8",
        "groupTitle": "الدرس 8: التكرار: while وfor",
        "kind": "written",
        "label": "جافا-8",
        "prompt": "اطبع الأعداد الزوجية من 2 إلى 10 باستخدام for.",
        "modelAnswerCode": "for (let i = 2; i <= 10; i += 2) {\n  console.log(i);\n}",
        "explanation": "نبدأ من 2 ونزيد بمقدار 2 حتى 10 باستخدام for، فيُطبع 2 و4 و6 و8 و10.",
        "lessonId": "g11js-8",
        "lessonNumber": 8,
        "lessonTitle": "التكرار: while وfor"
      }
    ]
  },
  {
    "id": "g11js-9",
    "title": "الدرس 9: الدوال وإرجاع النتائج",
    "questions": [
      {
        "id": "g11js-9-q01",
        "order": 9,
        "groupId": "g11js-9",
        "groupTitle": "الدرس 9: الدوال وإرجاع النتائج",
        "kind": "written",
        "label": "جافا-9",
        "prompt": "عرّف دالة تستقبل سعرًا وكمية وتعيد الإجمالي، ثم استدعها بالعددين 15 و3.",
        "modelAnswerCode": "function total(price, count) {\n  return price * count;\n}\nconsole.log(total(15, 3)); // 45",
        "explanation": "نعرّف دالة تستقبل السعر والكمية وتعيد حاصل الضرب بـreturn، ثم نطبع ناتج الاستدعاء 15 × 3 = 45.",
        "lessonId": "g11js-9",
        "lessonNumber": 9,
        "lessonTitle": "الدوال وإرجاع النتائج"
      }
    ]
  },
  {
    "id": "g11js-10",
    "title": "الدرس 10: المصفوفات: إنشاء ووصول وطول",
    "questions": [
      {
        "id": "g11js-10-q01",
        "order": 10,
        "groupId": "g11js-10",
        "groupTitle": "الدرس 10: المصفوفات: إنشاء ووصول وطول",
        "kind": "written",
        "label": "جافا-10",
        "prompt": "أنشئ مصفوفة ثلاث فواكه واطبع أول عنصر وآخر عنصر وعدد العناصر.",
        "modelAnswerCode": "let fruits = [\"تفاح\", \"موز\", \"عنب\"];\nconsole.log(fruits[0], fruits[fruits.length - 1], fruits.length);",
        "explanation": "نطبع العنصر الأول بالفهرس 0، والعنصر الأخير بالفهرس length - 1، ثم عدد العناصر بطول المصفوفة.",
        "lessonId": "g11js-10",
        "lessonNumber": 10,
        "lessonTitle": "المصفوفات: إنشاء ووصول وطول"
      }
    ]
  },
  {
    "id": "g11js-11",
    "title": "الدرس 11: عمليات المصفوفة وfor...of",
    "questions": [
      {
        "id": "g11js-11-q01",
        "order": 11,
        "groupId": "g11js-11",
        "groupTitle": "الدرس 11: عمليات المصفوفة وfor...of",
        "kind": "written",
        "label": "جافا-11",
        "prompt": "أضف 15 إلى المصفوفة [4, 12, 9] ثم احسب مجموع عناصرها.",
        "modelAnswerCode": "let numbers = [4, 12, 9];\nnumbers.push(15);\nlet sum = 0;\nfor (let n of numbers) sum += n;\nconsole.log(sum); // 40",
        "explanation": "نضيف العنصر 15 بـpush، ثم نجمع كل العناصر بـfor...of ونطبع المجموع 40.",
        "lessonId": "g11js-11",
        "lessonNumber": 11,
        "lessonTitle": "عمليات المصفوفة وfor...of"
      }
    ]
  },
  {
    "id": "g11js-12",
    "title": "الدرس 12: HTML وCSS وجافا سكريبت في صفحة",
    "questions": [
      {
        "id": "g11js-12-q01",
        "order": 12,
        "groupId": "g11js-12",
        "groupTitle": "الدرس 12: HTML وCSS وجافا سكريبت في صفحة",
        "kind": "written",
        "label": "جافا-12",
        "prompt": "اكتب عنوانًا وزرًا، ونسّق العنوان بلون، واجعل الزر يغير نص العنوان عند الضغط.",
        "modelAnswerCode": "<h2 id=\"msg\">ابدأ</h2>\n<button id=\"go\">اضغط</button>\n<style>h2 { color: purple; }</style>\n<script>\ndocument.querySelector(\"#go\").onclick = function () {\n  document.querySelector(\"#msg\").textContent = \"تم\";\n};\n</script>",
        "explanation": "نربط زر #go بحدث onclick، وعند الضغط نغيّر textContent للعنوان #msg إلى \"تم\".",
        "lessonId": "g11js-12",
        "lessonNumber": 12,
        "lessonTitle": "HTML وCSS وجافا سكريبت في صفحة"
      }
    ]
  },
  {
    "id": "g11js-13",
    "title": "الدرس 13: شروط وتكرار متقدم والمخطط الانسيابي",
    "questions": [
      {
        "id": "g11js-13-q01",
        "order": 13,
        "groupId": "g11js-13",
        "groupTitle": "الدرس 13: شروط وتكرار متقدم والمخطط الانسيابي",
        "kind": "written",
        "label": "جافا-13",
        "prompt": "عدّ الدرجات الناجحة 50 أو أكثر في [40, 55, 80, 49, 90].",
        "modelAnswerCode": "let scores = [40, 55, 80, 49, 90];\nlet passed = 0;\nfor (let s of scores) if (s >= 50) passed++;\nconsole.log(passed); // 3",
        "explanation": "نمر على الدرجات ونزيد العدّاد فقط إذا كانت الدرجة 50 أو أكثر، فيكون عدد الناجحين 3.",
        "lessonId": "g11js-13",
        "lessonNumber": 13,
        "lessonTitle": "شروط وتكرار متقدم والمخطط الانسيابي"
      }
    ]
  },
  {
    "id": "g11js-14",
    "title": "الدرس 14: بناء موقع صغير خطوة بخطوة",
    "questions": [
      {
        "id": "g11js-14-q01",
        "order": 14,
        "groupId": "g11js-14",
        "groupTitle": "الدرس 14: بناء موقع صغير خطوة بخطوة",
        "kind": "written",
        "label": "جافا-14",
        "prompt": "اصنع حقلًا لعدد وزرًا يعرض ضعف العدد في فقرة.",
        "modelAnswerCode": "<input id=\"num\" type=\"number\">\n<button id=\"double\">احسب</button>\n<p id=\"result\"></p>\n<script>\ndocument.querySelector(\"#double\").onclick = function () {\n  let n = Number(document.querySelector(\"#num\").value);\n  document.querySelector(\"#result\").textContent = n * 2;\n};\n</script>",
        "explanation": "نقرأ قيمة حقل #num ونحوّلها إلى رقم بـNumber، ثم نعرض ضعف العدد في الفقرة #result عند الضغط.",
        "lessonId": "g11js-14",
        "lessonNumber": 14,
        "lessonTitle": "بناء موقع صغير خطوة بخطوة"
      }
    ]
  },
  {
    "id": "g11js-predict",
    "title": "توقّع الناتج",
    "questions": [
      {
        "id": "g11js-predict-1",
        "order": 15,
        "groupId": "g11js-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-6",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet x = 7;\nx += 3;\nconsole.log(x * 2);\n```",
        "options": [
          "14",
          "10",
          "20",
          "17"
        ],
        "answer": 2,
        "answerText": "20",
        "explanation": "بعد تنفيذ x += 3 تصبح قيمة x تساوي 10، ثم x * 2 يساوي 20."
      },
      {
        "id": "g11js-predict-2",
        "order": 16,
        "groupId": "g11js-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-7",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nconsole.log(\"5\" + 2);\nconsole.log(Number(\"5\") + 2);\n```",
        "options": [
          "7 ثم 52",
          "52 ثم 7",
          "52 ثم 52",
          "7 ثم 7"
        ],
        "answer": 1,
        "answerText": "52 ثم 7",
        "explanation": "علامة + مع النص \"5\" ورقم 2 تدمج النص فيكون \"52\"، أما Number(\"5\") + 2 فتجمع رقمين فيكون الناتج 7."
      },
      {
        "id": "g11js-predict-3",
        "order": 17,
        "groupId": "g11js-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-8",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet n = 9;\nconsole.log(n % 2 === 0 ? \"زوجي\" : \"فردي\");\n```",
        "options": [
          "زوجي",
          "فردي",
          "9",
          "true"
        ],
        "answer": 1,
        "answerText": "فردي",
        "explanation": "9 % 2 يساوي 1 وليس 0، لذلك يختار الشرط الثلاثي القيمة الثانية \"فردي\"."
      },
      {
        "id": "g11js-predict-4",
        "order": 18,
        "groupId": "g11js-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-9",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nlet a = [3, 8, 5];\na.push(10);\nconsole.log(a.length, a[1]);\n```",
        "options": [
          "4 8",
          "4 10",
          "3 8",
          "3 5"
        ],
        "answer": 0,
        "answerText": "4 8",
        "explanation": "push تضيف 10 فتصبح المصفوفة 4 عناصر، والعنصر بالفهرس 1 هو 8، فيطبع 4 ثم 8."
      },
      {
        "id": "g11js-predict-5",
        "order": 19,
        "groupId": "g11js-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-10",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```javascript\nfunction area(w, h) {\n  return w * h;\n}\nconsole.log(area(5, 4) + 2);\n```",
        "options": [
          "20",
          "22",
          "10",
          "14"
        ],
        "answer": 1,
        "answerText": "22",
        "explanation": "الدالة تعيد حاصل ضرب 5 × 4 = 20، ثم نجمع 2 فيكون الناتج 22."
      }
    ]
  },
  {
    "id": "g11js-fix",
    "title": "صحّح الخطأ",
    "questions": [
      {
        "id": "g11js-fix-1",
        "order": 20,
        "groupId": "g11js-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-5",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nconst points = 10;\npoints = 15;\n```",
        "modelAnswerCode": "let points = 10;\npoints = 15;",
        "explanation": "استخدم let بدل const لأن القيمة ستتغير."
      },
      {
        "id": "g11js-fix-2",
        "order": 21,
        "groupId": "g11js-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-6",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nlet age = 18;\nif (age = 18) {\n  console.log(\"بالغ\");\n}\n```",
        "modelAnswerCode": "let age = 18;\nif (age === 18) {\n  console.log(\"بالغ\");\n}",
        "explanation": "استخدم === للمقارنة بدل = للإسناد."
      },
      {
        "id": "g11js-fix-3",
        "order": 22,
        "groupId": "g11js-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-7",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nlet colors = [\"أحمر\", \"أزرق\"];\nconsole.log(colors[2]);\n```",
        "modelAnswerCode": "let colors = [\"أحمر\", \"أزرق\"];\nconsole.log(colors[1]); // أو colors[colors.length - 1]",
        "explanation": "الأرقام المتاحة 0 و1؛ آخر عنصر colors[1]."
      },
      {
        "id": "g11js-fix-4",
        "order": 23,
        "groupId": "g11js-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-8",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```javascript\nfor (let i = 1; i <= 3; i++) {\n  console.log(i);\n```",
        "modelAnswerCode": "for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}",
        "explanation": "أضف قوس الإغلاق } في نهاية التكرار."
      }
    ]
  },
  {
    "id": "g11js-apply",
    "title": "تمارين تطبيقية",
    "questions": [
      {
        "id": "g11js-apply-1",
        "order": 24,
        "groupId": "g11js-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-5",
        "prompt": "اكتب كودًا يحسب إجمالي شراء ويطبق خصم 10% إذا بلغ 200 أو أكثر.",
        "modelAnswerCode": "let total = 60 * 4;\nif (total >= 200) total *= 0.9;\nconsole.log(total); // 216",
        "explanation": "نحسب الإجمالي من السعر والكمية، وإذا كان 200 أو أكثر نضربه في 0.9 لتطبيق خصم 10% ثم نطبعه."
      },
      {
        "id": "g11js-apply-2",
        "order": 25,
        "groupId": "g11js-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-6",
        "prompt": "من مصفوفة درجات، احسب عدد الناجحين والمتوسط.",
        "modelAnswerCode": "let scores = [70, 40, 90, 55];\nlet passed = 0, total = 0;\nfor (let s of scores) {\n  total += s;\n  if (s >= 50) passed++;\n}\nconsole.log(passed, total / scores.length);",
        "explanation": "نمر على الدرجات بـfor...of لنجمعها ونعدّ الناجحين (50 أو أكثر)، ثم نطبع عدد الناجحين والمتوسط = المجموع ÷ عدد الدرجات."
      },
      {
        "id": "g11js-apply-3",
        "order": 26,
        "groupId": "g11js-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-7",
        "prompt": "عرّف دالة تستقبل عدد الدقائق وتعيد نصًا بالساعات والدقائق المتبقية.",
        "modelAnswerCode": "function convert(minutes) {\n  let h = Math.floor(minutes / 60);\n  let m = minutes % 60;\n  return `${h} ساعة و${m} دقيقة`;\n}\nconsole.log(convert(135));",
        "explanation": "نحسب الساعات الكاملة بـMath.floor(minutes / 60) والدقائق المتبقية بـ%، ثم نعيد نصًا يجمع القيمتين."
      },
      {
        "id": "g11js-apply-4",
        "order": 27,
        "groupId": "g11js-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-8",
        "prompt": "اصنع صفحة فيها زر يزيد عدّاد النقاط واحدًا كل ضغطة ويعرض الناتج.",
        "modelAnswerCode": "<button id=\"add\">زد نقطة</button>\n<p id=\"points\">0</p>\n<script>\nlet points = 0;\ndocument.querySelector(\"#add\").onclick = function () {\n  points++;\n  document.querySelector(\"#points\").textContent = points;\n};\n</script>",
        "explanation": "نبدأ العدّاد من 0، وفي حدث الضغط على الزر نزيده بمقدار 1 ونعرض القيمة داخل الفقرة."
      }
    ]
  }
];

export const grade11PlatformJavaScriptObjectiveQuestions: Grade11JavaScriptObjectiveQuestion[] =
  allGrade11PlatformJavaScriptQuestions.filter(
    (question): question is Grade11JavaScriptObjectiveQuestion =>
      question.kind === "objective",
  );

export const grade11PlatformJavaScriptWrittenQuestions: Grade11JavaScriptWrittenQuestion[] =
  allGrade11PlatformJavaScriptQuestions.filter(
    (question): question is Grade11JavaScriptWrittenQuestion =>
      question.kind === "written",
  );

export const GRADE11_JAVASCRIPT_QUESTION_COUNT =
  allGrade11PlatformJavaScriptQuestions.length;
export const GRADE11_JAVASCRIPT_OBJECTIVE_QUESTION_COUNT =
  grade11PlatformJavaScriptObjectiveQuestions.length;
export const GRADE11_JAVASCRIPT_WRITTEN_QUESTION_COUNT =
  grade11PlatformJavaScriptWrittenQuestions.length;
