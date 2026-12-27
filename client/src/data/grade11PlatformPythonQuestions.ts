// بنك أسئلة منهج المنصة — بايثون — تانية بكالوريا (Grade 11, Python)
//
// 25 Python exercises in a separate question bank: 12 small exercises
// (written code), 5 predict-the-output MCQs, 4 fix-the-code exercises
// (written code), and 4 applied coding exercises (written code). Every item
// carries its model answer/correct option and explanation; answers stay
// hidden until the student confirms an attempt.

export type Grade11PythonQuestionKind = "objective" | "written";

type Grade11PythonQuestionBase = {
  id: string;
  order: number;
  groupId: string;
  groupTitle: string;
  kind: Grade11PythonQuestionKind;
  /** Exercise-family label, e.g. توقع-1. */
  label: string;
  prompt: string;
  explanation: string;
  lessonId?: string;
  lessonNumber?: number;
  lessonTitle?: string;
};

export type Grade11PythonObjectiveQuestion = Grade11PythonQuestionBase & {
  kind: "objective";
  options: string[];
  answer: number;
  answerText: string;
};

export type Grade11PythonWrittenQuestion = Grade11PythonQuestionBase & {
  kind: "written";
  modelAnswerCode: string;
};

export type Grade11PythonQuestion =
  | Grade11PythonObjectiveQuestion
  | Grade11PythonWrittenQuestion;

export type Grade11PythonQuestionGroup = {
  id: string;
  title: string;
  questions: Grade11PythonQuestion[];
};

export const allGrade11PlatformPythonQuestions: Grade11PythonQuestion[] = [
  {
    "id": "g11py-1-q01",
    "order": 1,
    "groupId": "g11py-1",
    "groupTitle": "الدرس 1: البداية والطباعة",
    "kind": "written",
    "label": "بايثون-1",
    "prompt": "اكتب أمرين: الأول يطبع اسمك، والثاني يطبع ناتج 9 × 6.",
    "modelAnswerCode": "print(\"Safaa\")\nprint(9 * 6)  # الناتج 54",
    "explanation": "نطبع الاسم بأمر print أولًا، ثم نطبع ناتج 9 × 6 وهو 54 بأمر print ثانٍ.",
    "lessonId": "g11py-1",
    "lessonNumber": 1,
    "lessonTitle": "البداية والطباعة"
  },
  {
    "id": "g11py-2-q01",
    "order": 2,
    "groupId": "g11py-2",
    "groupTitle": "الدرس 2: الحسابات والنصوص",
    "kind": "written",
    "label": "بايثون-2",
    "prompt": "احسب باقي قسمة 29 على 6، ثم اطبع جملة فيها الناتج باستخدام f-string.",
    "modelAnswerCode": "print(f\"الباقي = {29 % 6}\")  # الباقي = 5",
    "explanation": "نحسب الباقي باستخدام % داخل f-string، وباقي قسمة 29 على 6 يساوي 5.",
    "lessonId": "g11py-2",
    "lessonNumber": 2,
    "lessonTitle": "الحسابات والنصوص"
  },
  {
    "id": "g11py-3-q01",
    "order": 3,
    "groupId": "g11py-3",
    "groupTitle": "الدرس 3: المتغيرات وأنواع البيانات",
    "kind": "written",
    "label": "بايثون-3",
    "prompt": "اطلب من المستخدم عدد الكتب، ثم اطبع العدد بعد إضافة كتاب واحد.",
    "modelAnswerCode": "books = int(input(\"عدد الكتب: \"))\nprint(books + 1)",
    "explanation": "نحوّل إدخال المستخدم إلى عدد صحيح بـ int قبل إضافة 1، ثم نطبع الناتج.",
    "lessonId": "g11py-3",
    "lessonNumber": 3,
    "lessonTitle": "المتغيرات وأنواع البيانات"
  },
  {
    "id": "g11py-4-q01",
    "order": 4,
    "groupId": "g11py-4",
    "groupTitle": "الدرس 4: الشرط if",
    "kind": "written",
    "label": "بايثون-4",
    "prompt": "إذا كانت الحرارة أكبر من 30 اطبع «الجو حار».",
    "modelAnswerCode": "temp = 34\nif temp > 30:\n    print(\"الجو حار\")",
    "explanation": "نستخدم if مع الشرط temp > 30؛ إذا تحقق الشرط تُنفَّذ الأوامر المزاحة بمسافة بادئة ويُطبع «الجو حار».",
    "lessonId": "g11py-4",
    "lessonNumber": 4,
    "lessonTitle": "الشرط if"
  },
  {
    "id": "g11py-5-q01",
    "order": 5,
    "groupId": "g11py-5",
    "groupTitle": "الدرس 5: if وelse وelif",
    "kind": "written",
    "label": "بايثون-5",
    "prompt": "اكتب برنامجًا يطبع «موجب» أو «سالب» أو «صفر» حسب قيمة number.",
    "modelAnswerCode": "number = -3\nif number > 0:\n    print(\"موجب\")\nelif number < 0:\n    print(\"سالب\")\nelse:\n    print(\"صفر\")",
    "explanation": "نفحص القيمة بثلاث حالات: أكبر من صفر موجب، وأصغر من صفر سالب، وما عدا ذلك صفر. الترتيب يمنع تداخل الحالات.",
    "lessonId": "g11py-5",
    "lessonNumber": 5,
    "lessonTitle": "if وelse وelif"
  },
  {
    "id": "g11py-6-q01",
    "order": 6,
    "groupId": "g11py-6",
    "groupTitle": "الدرس 6: المقارنات والعوامل المنطقية وbool",
    "kind": "written",
    "label": "بايثون-6",
    "prompt": "اكتب شرطًا يتحقق إذا كانت الدرجة 50 أو أكثر والحضور True.",
    "modelAnswerCode": "score = 70\nattendance = True\nprint(score >= 50 and attendance)",
    "explanation": "نجمع الشرطين بعامل and؛ الناتج True فقط عندما تكون الدرجة 50 أو أكثر وقيمة الحضور True.",
    "lessonId": "g11py-6",
    "lessonNumber": 6,
    "lessonTitle": "المقارنات والعوامل المنطقية وbool"
  },
  {
    "id": "g11py-7-q01",
    "order": 7,
    "groupId": "g11py-7",
    "groupTitle": "الدرس 7: التكرار: while وfor",
    "kind": "written",
    "label": "بايثون-7",
    "prompt": "اطبع الأعداد الزوجية من 2 إلى 10 باستخدام for.",
    "modelAnswerCode": "for number in range(2, 11, 2):\n    print(number)",
    "explanation": "range(2, 11, 2) يبدأ من 2 ويتوقف قبل 11 بخطوة 2، فيطبع الأعداد الزوجية 2 و4 و6 و8 و10.",
    "lessonId": "g11py-7",
    "lessonNumber": 7,
    "lessonTitle": "التكرار: while وfor"
  },
  {
    "id": "g11py-8-q01",
    "order": 8,
    "groupId": "g11py-8",
    "groupTitle": "الدرس 8: الدوال: تعريف واستدعاء وإرجاع",
    "kind": "written",
    "label": "بايثون-8",
    "prompt": "عرّف دالة تستقبل سعرًا وكمية وتعيد الإجمالي، ثم استدعها بالعددين 15 و3.",
    "modelAnswerCode": "def total(price, count):\n    return price * count\n\nprint(total(15, 3))  # 45",
    "explanation": "نعرّف دالة تستقبل السعر والكمية وتعيد حاصل الضرب بـ return، ثم نطبع ناتج استدعائها 15 × 3 = 45.",
    "lessonId": "g11py-8",
    "lessonNumber": 8,
    "lessonTitle": "الدوال: تعريف واستدعاء وإرجاع"
  },
  {
    "id": "g11py-9-q01",
    "order": 9,
    "groupId": "g11py-9",
    "groupTitle": "الدرس 9: دوال متقدمة وإرجاع أكثر من قيمة",
    "kind": "written",
    "label": "بايثون-9",
    "prompt": "عرّف دالة تعيد مجموع عددين والفرق بينهما، ثم اطبع النتيجتين.",
    "modelAnswerCode": "def sum_diff(a, b):\n    return a + b, a - b\n\ns, d = sum_diff(10, 4)\nprint(s, d)  # 14 6",
    "explanation": "الدالة تعيد قيمتين معًا (المجموع والفرق)، وبايثون يتيح استقبالهما في متغيرين بنفس الترتيب.",
    "lessonId": "g11py-9",
    "lessonNumber": 9,
    "lessonTitle": "دوال متقدمة وإرجاع أكثر من قيمة"
  },
  {
    "id": "g11py-10-q01",
    "order": 10,
    "groupId": "g11py-10",
    "groupTitle": "الدرس 10: القوائم: إنشاء ووصول وتعديل",
    "kind": "written",
    "label": "بايثون-10",
    "prompt": "أنشئ قائمة فيها ثلاث فواكه، أضف فاكهة رابعة، واطبع آخر عنصر وعدد العناصر.",
    "modelAnswerCode": "fruits = [\"تفاح\", \"موز\", \"عنب\"]\nfruits.append(\"برتقال\")\nprint(fruits[-1], len(fruits))",
    "explanation": "ننشئ القائمة ثم نضيف عنصرًا بـ append، ونطبع آخر عنصر بالفهرس -1 وعدد العناصر بـ len.",
    "lessonId": "g11py-10",
    "lessonNumber": 10,
    "lessonTitle": "القوائم: إنشاء ووصول وتعديل"
  },
  {
    "id": "g11py-11-q01",
    "order": 11,
    "groupId": "g11py-11",
    "groupTitle": "الدرس 11: القوائم مع التكرار والحسابات",
    "kind": "written",
    "label": "بايثون-11",
    "prompt": "احسب عدد الأعداد الأكبر من 10 في القائمة [4, 12, 9, 20, 15].",
    "modelAnswerCode": "numbers = [4, 12, 9, 20, 15]\ncount = 0\nfor n in numbers:\n    if n > 10:\n        count += 1\nprint(count)  # 3",
    "explanation": "نمر على القائمة بـ for ونزيد العدّاد فقط عندما يكون العنصر أكبر من 10، فتكون النتيجة 3.",
    "lessonId": "g11py-11",
    "lessonNumber": 11,
    "lessonTitle": "القوائم مع التكرار والحسابات"
  },
  {
    "id": "g11py-12-q01",
    "order": 12,
    "groupId": "g11py-12",
    "groupTitle": "الدرس 12: المخطط الانسيابي وخطة الحل",
    "kind": "written",
    "label": "بايثون-12",
    "prompt": "ارسم بالكلمات مخططًا لبرنامج يقرأ درجة ويطبع ناجح أو راسب، ثم اكتب الكود.",
    "modelAnswerCode": "بداية ← إدخال الدرجة ← هل الدرجة >= 50؟ نعم: اطبع ناجح، لا: اطبع راسب ← نهاية.\nscore = int(input(\"الدرجة: \"))\nprint(\"ناجح\" if score >= 50 else \"راسب\")",
    "explanation": "نرتب الخطوات في مخطط: إدخال الدرجة، ثم قرار الدرجة >= 50؛ نعم ناجح ولا راسب. في الكود نحوّل الإدخال إلى int ونستخدم if مختصرة.",
    "lessonId": "g11py-12",
    "lessonNumber": 12,
    "lessonTitle": "المخطط الانسيابي وخطة الحل"
  },
  {
    "id": "g11py-predict-1",
    "order": 13,
    "groupId": "g11py-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-1",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nx = 7\nx = x + 3\nprint(x * 2)\n```",
    "options": [
      "14",
      "10",
      "20",
      "17"
    ],
    "answer": 2,
    "answerText": "20",
    "explanation": "بعد تنفيذ x = x + 3 تصبح قيمة x تساوي 10، ثم x * 2 يساوي 20."
  },
  {
    "id": "g11py-predict-2",
    "order": 14,
    "groupId": "g11py-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-2",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nprint(19 // 4, 19 % 4)\n```",
    "options": [
      "4 4",
      "4.75 3",
      "3 4",
      "4 3"
    ],
    "answer": 3,
    "answerText": "4 3",
    "explanation": "العامل // يعطي الجزء الصحيح من القسمة وهو 4، والعامل % يعطي الباقي وهو 3."
  },
  {
    "id": "g11py-predict-3",
    "order": 15,
    "groupId": "g11py-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-3",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nscore = 58\nif score >= 85:\n    print(\"A\")\nelif score >= 50:\n    print(\"B\")\nelse:\n    print(\"C\")\n```",
    "options": [
      "A",
      "B",
      "C",
      "B C"
    ],
    "answer": 1,
    "answerText": "B",
    "explanation": "الدرجة 58 لا تحقق الشرط score >= 85 لكنها تحقق score >= 50، فيتوقف التنفيذ عند elif ويطبع B."
  },
  {
    "id": "g11py-predict-4",
    "order": 16,
    "groupId": "g11py-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-4",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\ntotal = 0\nfor n in [2, 5, 3]:\n    total += n\nprint(total)\n```",
    "options": [
      "8",
      "10",
      "3",
      "25"
    ],
    "answer": 1,
    "answerText": "10",
    "explanation": "المجموع يبدأ من 0 ثم نضيف 2 فيصبح 2، ثم 5 فيصبح 7، ثم 3 فيصبح 10."
  },
  {
    "id": "g11py-predict-5",
    "order": 17,
    "groupId": "g11py-predict",
    "groupTitle": "توقّع الناتج",
    "kind": "objective",
    "label": "توقع-5",
    "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\ndef double(n):\n    return n * 2\nprint(double(6) + 1)\n```",
    "options": [
      "12",
      "13",
      "7",
      "14"
    ],
    "answer": 1,
    "answerText": "13",
    "explanation": "استدعاء double(6) يعيد 12، ثم نجمع 1 فيكون الناتج 13."
  },
  {
    "id": "g11py-fix-1",
    "order": 18,
    "groupId": "g11py-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-1",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nscore = 80\nif score = 80:\n    print(\"ممتاز\")\n```",
    "modelAnswerCode": "score = 80\nif score == 80:\n    print(\"ممتاز\")",
    "explanation": "استبدل = بـ== لأننا نقارن لا نسند قيمة."
  },
  {
    "id": "g11py-fix-2",
    "order": 19,
    "groupId": "g11py-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-2",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nage = input(\"العمر: \")\nprint(age + 1)\n```",
    "modelAnswerCode": "age = int(input(\"العمر: \"))\nprint(age + 1)",
    "explanation": "حوّل الإدخال: age = int(input(\"العمر: \"))."
  },
  {
    "id": "g11py-fix-3",
    "order": 20,
    "groupId": "g11py-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-3",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nfor i in range(1, 6)\n    print(i)\n```",
    "modelAnswerCode": "for i in range(1, 6):\n    print(i)",
    "explanation": "أضف نقطتين في نهاية سطر for."
  },
  {
    "id": "g11py-fix-4",
    "order": 21,
    "groupId": "g11py-fix",
    "groupTitle": "صحّح الخطأ",
    "kind": "written",
    "label": "تصحيح-4",
    "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nitems = [\"قلم\", \"كتاب\"]\nprint(items[2])\n```",
    "modelAnswerCode": "items = [\"قلم\", \"كتاب\"]\nprint(items[1])  # أو print(items[-1])",
    "explanation": "آخر رقم صحيح هو 1؛ اطبع items[1] أو items[-1]."
  },
  {
    "id": "g11py-apply-1",
    "order": 22,
    "groupId": "g11py-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-1",
    "prompt": "اكتب برنامجًا يستقبل سعر منتج وكميته، ويطبع الإجمالي بعد خصم 10% إذا كان الإجمالي قبل الخصم 200 أو أكثر.",
    "modelAnswerCode": "price = float(input(\"السعر: \"))\ncount = int(input(\"الكمية: \"))\ntotal = price * count\nif total >= 200:\n    total = total * 0.9\nprint(total)",
    "explanation": "نقرأ السعر والكمية ونحوّلهما إلى أرقام مناسبة، ثم نحسب الإجمالي؛ إذا كان 200 أو أكثر نضربه في 0.9 لتطبيق خصم 10%."
  },
  {
    "id": "g11py-apply-2",
    "order": 23,
    "groupId": "g11py-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-2",
    "prompt": "من قائمة درجات، اطبع عدد الناجحين ومتوسط الدرجات.",
    "modelAnswerCode": "scores = [70, 40, 90, 55]\npassed = 0\ntotal = 0\nfor s in scores:\n    total += s\n    if s >= 50:\n        passed += 1\nprint(passed, total / len(scores))",
    "explanation": "نمر على الدرجات لنجمعها ونعدّ ما كان 50 أو أكثر، ثم نطبع عدد الناجحين والمتوسط = المجموع ÷ عدد الدرجات."
  },
  {
    "id": "g11py-apply-3",
    "order": 24,
    "groupId": "g11py-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-3",
    "prompt": "عرّف دالة تستقبل عدد الدقائق وتعيد الساعات والدقائق المتبقية.",
    "modelAnswerCode": "def convert(minutes):\n    return minutes // 60, minutes % 60\n\nh, m = convert(135)\nprint(h, m)  # 2 15",
    "explanation": "القسمة الصحيحة // تعطي الساعات الكاملة، والباقي % يعطي الدقائق المتبقية؛ والدالة تعيد القيمتين معًا."
  },
  {
    "id": "g11py-apply-4",
    "order": 25,
    "groupId": "g11py-apply",
    "groupTitle": "تمارين تطبيقية",
    "kind": "written",
    "label": "تطبيق-4",
    "prompt": "اطبع جدول ضرب العدد 6 من 1 إلى 10.",
    "modelAnswerCode": "for i in range(1, 11):\n    print(f\"6 × {i} = {6 * i}\")",
    "explanation": "نستخدم for مع range(1, 11) لتوليد الأعداد من 1 إلى 10 وطباعة حاصل ضرب كل عدد في 6."
  }
];

export const grade11PlatformPythonQuestionGroups: Grade11PythonQuestionGroup[] = [
  {
    "id": "g11py-1",
    "title": "الدرس 1: البداية والطباعة",
    "questions": [
      {
        "id": "g11py-1-q01",
        "order": 1,
        "groupId": "g11py-1",
        "groupTitle": "الدرس 1: البداية والطباعة",
        "kind": "written",
        "label": "بايثون-1",
        "prompt": "اكتب أمرين: الأول يطبع اسمك، والثاني يطبع ناتج 9 × 6.",
        "modelAnswerCode": "print(\"Safaa\")\nprint(9 * 6)  # الناتج 54",
        "explanation": "نطبع الاسم بأمر print أولًا، ثم نطبع ناتج 9 × 6 وهو 54 بأمر print ثانٍ.",
        "lessonId": "g11py-1",
        "lessonNumber": 1,
        "lessonTitle": "البداية والطباعة"
      }
    ]
  },
  {
    "id": "g11py-2",
    "title": "الدرس 2: الحسابات والنصوص",
    "questions": [
      {
        "id": "g11py-2-q01",
        "order": 2,
        "groupId": "g11py-2",
        "groupTitle": "الدرس 2: الحسابات والنصوص",
        "kind": "written",
        "label": "بايثون-2",
        "prompt": "احسب باقي قسمة 29 على 6، ثم اطبع جملة فيها الناتج باستخدام f-string.",
        "modelAnswerCode": "print(f\"الباقي = {29 % 6}\")  # الباقي = 5",
        "explanation": "نحسب الباقي باستخدام % داخل f-string، وباقي قسمة 29 على 6 يساوي 5.",
        "lessonId": "g11py-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص"
      }
    ]
  },
  {
    "id": "g11py-3",
    "title": "الدرس 3: المتغيرات وأنواع البيانات",
    "questions": [
      {
        "id": "g11py-3-q01",
        "order": 3,
        "groupId": "g11py-3",
        "groupTitle": "الدرس 3: المتغيرات وأنواع البيانات",
        "kind": "written",
        "label": "بايثون-3",
        "prompt": "اطلب من المستخدم عدد الكتب، ثم اطبع العدد بعد إضافة كتاب واحد.",
        "modelAnswerCode": "books = int(input(\"عدد الكتب: \"))\nprint(books + 1)",
        "explanation": "نحوّل إدخال المستخدم إلى عدد صحيح بـ int قبل إضافة 1، ثم نطبع الناتج.",
        "lessonId": "g11py-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات وأنواع البيانات"
      }
    ]
  },
  {
    "id": "g11py-4",
    "title": "الدرس 4: الشرط if",
    "questions": [
      {
        "id": "g11py-4-q01",
        "order": 4,
        "groupId": "g11py-4",
        "groupTitle": "الدرس 4: الشرط if",
        "kind": "written",
        "label": "بايثون-4",
        "prompt": "إذا كانت الحرارة أكبر من 30 اطبع «الجو حار».",
        "modelAnswerCode": "temp = 34\nif temp > 30:\n    print(\"الجو حار\")",
        "explanation": "نستخدم if مع الشرط temp > 30؛ إذا تحقق الشرط تُنفَّذ الأوامر المزاحة بمسافة بادئة ويُطبع «الجو حار».",
        "lessonId": "g11py-4",
        "lessonNumber": 4,
        "lessonTitle": "الشرط if"
      }
    ]
  },
  {
    "id": "g11py-5",
    "title": "الدرس 5: if وelse وelif",
    "questions": [
      {
        "id": "g11py-5-q01",
        "order": 5,
        "groupId": "g11py-5",
        "groupTitle": "الدرس 5: if وelse وelif",
        "kind": "written",
        "label": "بايثون-5",
        "prompt": "اكتب برنامجًا يطبع «موجب» أو «سالب» أو «صفر» حسب قيمة number.",
        "modelAnswerCode": "number = -3\nif number > 0:\n    print(\"موجب\")\nelif number < 0:\n    print(\"سالب\")\nelse:\n    print(\"صفر\")",
        "explanation": "نفحص القيمة بثلاث حالات: أكبر من صفر موجب، وأصغر من صفر سالب، وما عدا ذلك صفر. الترتيب يمنع تداخل الحالات.",
        "lessonId": "g11py-5",
        "lessonNumber": 5,
        "lessonTitle": "if وelse وelif"
      }
    ]
  },
  {
    "id": "g11py-6",
    "title": "الدرس 6: المقارنات والعوامل المنطقية وbool",
    "questions": [
      {
        "id": "g11py-6-q01",
        "order": 6,
        "groupId": "g11py-6",
        "groupTitle": "الدرس 6: المقارنات والعوامل المنطقية وbool",
        "kind": "written",
        "label": "بايثون-6",
        "prompt": "اكتب شرطًا يتحقق إذا كانت الدرجة 50 أو أكثر والحضور True.",
        "modelAnswerCode": "score = 70\nattendance = True\nprint(score >= 50 and attendance)",
        "explanation": "نجمع الشرطين بعامل and؛ الناتج True فقط عندما تكون الدرجة 50 أو أكثر وقيمة الحضور True.",
        "lessonId": "g11py-6",
        "lessonNumber": 6,
        "lessonTitle": "المقارنات والعوامل المنطقية وbool"
      }
    ]
  },
  {
    "id": "g11py-7",
    "title": "الدرس 7: التكرار: while وfor",
    "questions": [
      {
        "id": "g11py-7-q01",
        "order": 7,
        "groupId": "g11py-7",
        "groupTitle": "الدرس 7: التكرار: while وfor",
        "kind": "written",
        "label": "بايثون-7",
        "prompt": "اطبع الأعداد الزوجية من 2 إلى 10 باستخدام for.",
        "modelAnswerCode": "for number in range(2, 11, 2):\n    print(number)",
        "explanation": "range(2, 11, 2) يبدأ من 2 ويتوقف قبل 11 بخطوة 2، فيطبع الأعداد الزوجية 2 و4 و6 و8 و10.",
        "lessonId": "g11py-7",
        "lessonNumber": 7,
        "lessonTitle": "التكرار: while وfor"
      }
    ]
  },
  {
    "id": "g11py-8",
    "title": "الدرس 8: الدوال: تعريف واستدعاء وإرجاع",
    "questions": [
      {
        "id": "g11py-8-q01",
        "order": 8,
        "groupId": "g11py-8",
        "groupTitle": "الدرس 8: الدوال: تعريف واستدعاء وإرجاع",
        "kind": "written",
        "label": "بايثون-8",
        "prompt": "عرّف دالة تستقبل سعرًا وكمية وتعيد الإجمالي، ثم استدعها بالعددين 15 و3.",
        "modelAnswerCode": "def total(price, count):\n    return price * count\n\nprint(total(15, 3))  # 45",
        "explanation": "نعرّف دالة تستقبل السعر والكمية وتعيد حاصل الضرب بـ return، ثم نطبع ناتج استدعائها 15 × 3 = 45.",
        "lessonId": "g11py-8",
        "lessonNumber": 8,
        "lessonTitle": "الدوال: تعريف واستدعاء وإرجاع"
      }
    ]
  },
  {
    "id": "g11py-9",
    "title": "الدرس 9: دوال متقدمة وإرجاع أكثر من قيمة",
    "questions": [
      {
        "id": "g11py-9-q01",
        "order": 9,
        "groupId": "g11py-9",
        "groupTitle": "الدرس 9: دوال متقدمة وإرجاع أكثر من قيمة",
        "kind": "written",
        "label": "بايثون-9",
        "prompt": "عرّف دالة تعيد مجموع عددين والفرق بينهما، ثم اطبع النتيجتين.",
        "modelAnswerCode": "def sum_diff(a, b):\n    return a + b, a - b\n\ns, d = sum_diff(10, 4)\nprint(s, d)  # 14 6",
        "explanation": "الدالة تعيد قيمتين معًا (المجموع والفرق)، وبايثون يتيح استقبالهما في متغيرين بنفس الترتيب.",
        "lessonId": "g11py-9",
        "lessonNumber": 9,
        "lessonTitle": "دوال متقدمة وإرجاع أكثر من قيمة"
      }
    ]
  },
  {
    "id": "g11py-10",
    "title": "الدرس 10: القوائم: إنشاء ووصول وتعديل",
    "questions": [
      {
        "id": "g11py-10-q01",
        "order": 10,
        "groupId": "g11py-10",
        "groupTitle": "الدرس 10: القوائم: إنشاء ووصول وتعديل",
        "kind": "written",
        "label": "بايثون-10",
        "prompt": "أنشئ قائمة فيها ثلاث فواكه، أضف فاكهة رابعة، واطبع آخر عنصر وعدد العناصر.",
        "modelAnswerCode": "fruits = [\"تفاح\", \"موز\", \"عنب\"]\nfruits.append(\"برتقال\")\nprint(fruits[-1], len(fruits))",
        "explanation": "ننشئ القائمة ثم نضيف عنصرًا بـ append، ونطبع آخر عنصر بالفهرس -1 وعدد العناصر بـ len.",
        "lessonId": "g11py-10",
        "lessonNumber": 10,
        "lessonTitle": "القوائم: إنشاء ووصول وتعديل"
      }
    ]
  },
  {
    "id": "g11py-11",
    "title": "الدرس 11: القوائم مع التكرار والحسابات",
    "questions": [
      {
        "id": "g11py-11-q01",
        "order": 11,
        "groupId": "g11py-11",
        "groupTitle": "الدرس 11: القوائم مع التكرار والحسابات",
        "kind": "written",
        "label": "بايثون-11",
        "prompt": "احسب عدد الأعداد الأكبر من 10 في القائمة [4, 12, 9, 20, 15].",
        "modelAnswerCode": "numbers = [4, 12, 9, 20, 15]\ncount = 0\nfor n in numbers:\n    if n > 10:\n        count += 1\nprint(count)  # 3",
        "explanation": "نمر على القائمة بـ for ونزيد العدّاد فقط عندما يكون العنصر أكبر من 10، فتكون النتيجة 3.",
        "lessonId": "g11py-11",
        "lessonNumber": 11,
        "lessonTitle": "القوائم مع التكرار والحسابات"
      }
    ]
  },
  {
    "id": "g11py-12",
    "title": "الدرس 12: المخطط الانسيابي وخطة الحل",
    "questions": [
      {
        "id": "g11py-12-q01",
        "order": 12,
        "groupId": "g11py-12",
        "groupTitle": "الدرس 12: المخطط الانسيابي وخطة الحل",
        "kind": "written",
        "label": "بايثون-12",
        "prompt": "ارسم بالكلمات مخططًا لبرنامج يقرأ درجة ويطبع ناجح أو راسب، ثم اكتب الكود.",
        "modelAnswerCode": "بداية ← إدخال الدرجة ← هل الدرجة >= 50؟ نعم: اطبع ناجح، لا: اطبع راسب ← نهاية.\nscore = int(input(\"الدرجة: \"))\nprint(\"ناجح\" if score >= 50 else \"راسب\")",
        "explanation": "نرتب الخطوات في مخطط: إدخال الدرجة، ثم قرار الدرجة >= 50؛ نعم ناجح ولا راسب. في الكود نحوّل الإدخال إلى int ونستخدم if مختصرة.",
        "lessonId": "g11py-12",
        "lessonNumber": 12,
        "lessonTitle": "المخطط الانسيابي وخطة الحل"
      }
    ]
  },
  {
    "id": "g11py-predict",
    "title": "توقّع الناتج",
    "questions": [
      {
        "id": "g11py-predict-1",
        "order": 13,
        "groupId": "g11py-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-1",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nx = 7\nx = x + 3\nprint(x * 2)\n```",
        "options": [
          "14",
          "10",
          "20",
          "17"
        ],
        "answer": 2,
        "answerText": "20",
        "explanation": "بعد تنفيذ x = x + 3 تصبح قيمة x تساوي 10، ثم x * 2 يساوي 20."
      },
      {
        "id": "g11py-predict-2",
        "order": 14,
        "groupId": "g11py-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-2",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nprint(19 // 4, 19 % 4)\n```",
        "options": [
          "4 4",
          "4.75 3",
          "3 4",
          "4 3"
        ],
        "answer": 3,
        "answerText": "4 3",
        "explanation": "العامل // يعطي الجزء الصحيح من القسمة وهو 4، والعامل % يعطي الباقي وهو 3."
      },
      {
        "id": "g11py-predict-3",
        "order": 15,
        "groupId": "g11py-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-3",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\nscore = 58\nif score >= 85:\n    print(\"A\")\nelif score >= 50:\n    print(\"B\")\nelse:\n    print(\"C\")\n```",
        "options": [
          "A",
          "B",
          "C",
          "B C"
        ],
        "answer": 1,
        "answerText": "B",
        "explanation": "الدرجة 58 لا تحقق الشرط score >= 85 لكنها تحقق score >= 50، فيتوقف التنفيذ عند elif ويطبع B."
      },
      {
        "id": "g11py-predict-4",
        "order": 16,
        "groupId": "g11py-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-4",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\ntotal = 0\nfor n in [2, 5, 3]:\n    total += n\nprint(total)\n```",
        "options": [
          "8",
          "10",
          "3",
          "25"
        ],
        "answer": 1,
        "answerText": "10",
        "explanation": "المجموع يبدأ من 0 ثم نضيف 2 فيصبح 2، ثم 5 فيصبح 7، ثم 3 فيصبح 10."
      },
      {
        "id": "g11py-predict-5",
        "order": 17,
        "groupId": "g11py-predict",
        "groupTitle": "توقّع الناتج",
        "kind": "objective",
        "label": "توقع-5",
        "prompt": "ما ناتج تشغيل الكود التالي؟\n\n```python\ndef double(n):\n    return n * 2\nprint(double(6) + 1)\n```",
        "options": [
          "12",
          "13",
          "7",
          "14"
        ],
        "answer": 1,
        "answerText": "13",
        "explanation": "استدعاء double(6) يعيد 12، ثم نجمع 1 فيكون الناتج 13."
      }
    ]
  },
  {
    "id": "g11py-fix",
    "title": "صحّح الخطأ",
    "questions": [
      {
        "id": "g11py-fix-1",
        "order": 18,
        "groupId": "g11py-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-1",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nscore = 80\nif score = 80:\n    print(\"ممتاز\")\n```",
        "modelAnswerCode": "score = 80\nif score == 80:\n    print(\"ممتاز\")",
        "explanation": "استبدل = بـ== لأننا نقارن لا نسند قيمة."
      },
      {
        "id": "g11py-fix-2",
        "order": 19,
        "groupId": "g11py-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-2",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nage = input(\"العمر: \")\nprint(age + 1)\n```",
        "modelAnswerCode": "age = int(input(\"العمر: \"))\nprint(age + 1)",
        "explanation": "حوّل الإدخال: age = int(input(\"العمر: \"))."
      },
      {
        "id": "g11py-fix-3",
        "order": 20,
        "groupId": "g11py-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-3",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nfor i in range(1, 6)\n    print(i)\n```",
        "modelAnswerCode": "for i in range(1, 6):\n    print(i)",
        "explanation": "أضف نقطتين في نهاية سطر for."
      },
      {
        "id": "g11py-fix-4",
        "order": 21,
        "groupId": "g11py-fix",
        "groupTitle": "صحّح الخطأ",
        "kind": "written",
        "label": "تصحيح-4",
        "prompt": "صحّح الخطأ في الكود التالي:\n\n```python\nitems = [\"قلم\", \"كتاب\"]\nprint(items[2])\n```",
        "modelAnswerCode": "items = [\"قلم\", \"كتاب\"]\nprint(items[1])  # أو print(items[-1])",
        "explanation": "آخر رقم صحيح هو 1؛ اطبع items[1] أو items[-1]."
      }
    ]
  },
  {
    "id": "g11py-apply",
    "title": "تمارين تطبيقية",
    "questions": [
      {
        "id": "g11py-apply-1",
        "order": 22,
        "groupId": "g11py-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-1",
        "prompt": "اكتب برنامجًا يستقبل سعر منتج وكميته، ويطبع الإجمالي بعد خصم 10% إذا كان الإجمالي قبل الخصم 200 أو أكثر.",
        "modelAnswerCode": "price = float(input(\"السعر: \"))\ncount = int(input(\"الكمية: \"))\ntotal = price * count\nif total >= 200:\n    total = total * 0.9\nprint(total)",
        "explanation": "نقرأ السعر والكمية ونحوّلهما إلى أرقام مناسبة، ثم نحسب الإجمالي؛ إذا كان 200 أو أكثر نضربه في 0.9 لتطبيق خصم 10%."
      },
      {
        "id": "g11py-apply-2",
        "order": 23,
        "groupId": "g11py-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-2",
        "prompt": "من قائمة درجات، اطبع عدد الناجحين ومتوسط الدرجات.",
        "modelAnswerCode": "scores = [70, 40, 90, 55]\npassed = 0\ntotal = 0\nfor s in scores:\n    total += s\n    if s >= 50:\n        passed += 1\nprint(passed, total / len(scores))",
        "explanation": "نمر على الدرجات لنجمعها ونعدّ ما كان 50 أو أكثر، ثم نطبع عدد الناجحين والمتوسط = المجموع ÷ عدد الدرجات."
      },
      {
        "id": "g11py-apply-3",
        "order": 24,
        "groupId": "g11py-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-3",
        "prompt": "عرّف دالة تستقبل عدد الدقائق وتعيد الساعات والدقائق المتبقية.",
        "modelAnswerCode": "def convert(minutes):\n    return minutes // 60, minutes % 60\n\nh, m = convert(135)\nprint(h, m)  # 2 15",
        "explanation": "القسمة الصحيحة // تعطي الساعات الكاملة، والباقي % يعطي الدقائق المتبقية؛ والدالة تعيد القيمتين معًا."
      },
      {
        "id": "g11py-apply-4",
        "order": 25,
        "groupId": "g11py-apply",
        "groupTitle": "تمارين تطبيقية",
        "kind": "written",
        "label": "تطبيق-4",
        "prompt": "اطبع جدول ضرب العدد 6 من 1 إلى 10.",
        "modelAnswerCode": "for i in range(1, 11):\n    print(f\"6 × {i} = {6 * i}\")",
        "explanation": "نستخدم for مع range(1, 11) لتوليد الأعداد من 1 إلى 10 وطباعة حاصل ضرب كل عدد في 6."
      }
    ]
  }
];

export const grade11PlatformPythonObjectiveQuestions: Grade11PythonObjectiveQuestion[] =
  allGrade11PlatformPythonQuestions.filter(
    (question): question is Grade11PythonObjectiveQuestion =>
      question.kind === "objective",
  );

export const grade11PlatformPythonWrittenQuestions: Grade11PythonWrittenQuestion[] =
  allGrade11PlatformPythonQuestions.filter(
    (question): question is Grade11PythonWrittenQuestion =>
      question.kind === "written",
  );

export const GRADE11_PYTHON_QUESTION_COUNT =
  allGrade11PlatformPythonQuestions.length;
export const GRADE11_PYTHON_OBJECTIVE_QUESTION_COUNT =
  grade11PlatformPythonObjectiveQuestions.length;
export const GRADE11_PYTHON_WRITTEN_QUESTION_COUNT =
  grade11PlatformPythonWrittenQuestions.length;
