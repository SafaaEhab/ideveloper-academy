// منهج المنصة — تانية بكالوريا — بايثون (Grade 11, Python)
//
// Twelve ordered Python lessons. Each lesson carries the simplified idea, a
// Python example with its output, and the common mistake. Python code is
// rendered LTR by the shared platform lesson renderer.

export type Grade11PlatformPythonCalloutTone = "info" | "success" | "warning" | "summary";
export type Grade11PlatformPythonLessonBlock =
  | { id: string; kind: "paragraph"; text: string }
  | { id: string; kind: "callout"; tone: Grade11PlatformPythonCalloutTone; text: string }
  | { id: string; kind: "code"; code: string; output: string; outputLabel: string | null }
  | { id: string; kind: "table"; headers: string[]; rows: string[][] };
export type Grade11PlatformPythonLessonSection = {
  id: string;
  title: string;
  blocks: Grade11PlatformPythonLessonBlock[];
};
export type Grade11PlatformPythonLesson = {
  id: string;
  number: number;
  month: number;
  phase: number;
  kind: "core";
  title: string;
  subtitle: string;
  sections: Grade11PlatformPythonLessonSection[];
};

export const allGrade11PlatformPythonLessons: Grade11PlatformPythonLesson[] = [
  {
    "id": "g11py-1",
    "number": 1,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "البداية والطباعة",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-1-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-1-s1-b1",
            "kind": "paragraph",
            "text": "البرنامج سلسلة أوامر ينفذها الكمبيوتر بالترتيب. في بايثون نستخدم print لعرض النتيجة، وعلامة # لكتابة تعليق يشرح الكود ولا يُنفَّذ."
          }
        ]
      },
      {
        "id": "g11py-1-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-1-s2-b1",
            "kind": "code",
            "code": "print(\"أهلًا يا بطل\")\nprint(3 + 4)  # جمع عددين",
            "output": "أهلًا يا بطل\n7",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-1-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-1-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان علامات التنصيص حول النص، فيظن بايثون أن الكلمات أسماء متغيرات."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-2",
    "number": 2,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الحسابات والنصوص",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-2-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-2-s1-b1",
            "kind": "paragraph",
            "text": "نستخدم + للجمع و- للطرح و* للضرب و/ للقسمة. علامة // تعطي الجزء الصحيح من القسمة، و% تعطي الباقي، و** للأس. النصوص توضع بين علامتي تنصيص، ويمكن دمجها أو استخدام f-string لوضع قيمة داخل نص."
          }
        ]
      },
      {
        "id": "g11py-2-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-2-s2-b1",
            "kind": "code",
            "code": "price = 25\ncount = 4\nprint(price * count)\nprint(17 // 5, 17 % 5, 2 ** 3)\nprint(f\"الإجمالي = {price * count}\")",
            "output": "100\n3 2 8\nالإجمالي = 100",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-2-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-2-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "استخدام x بدل * للضرب، أو جمع نص وعدد مباشرة من دون تحويل."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-3",
    "number": 3,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المتغيرات وأنواع البيانات",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-3-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-3-s1-b1",
            "kind": "paragraph",
            "text": "المتغير اسم نحفظ فيه قيمة، مثل صندوق له اسم. أهم الأنواع: int للعدد الصحيح، وfloat للعدد العشري، وstr للنص، وbool لقيمة صح أو خطأ. دالة input تستقبل ما يكتبه المستخدم كنص دائمًا، لذلك نحوّله عند الحاجة."
          }
        ]
      },
      {
        "id": "g11py-3-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-3-s2-b1",
            "kind": "code",
            "code": "name = \"ليان\"\nage = int(input(\"اكتب عمرك: \"))\nprint(name, age + 1)",
            "output": "إذا كتب المستخدم 14 فالناتج:\nليان 15",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-3-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-3-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان int قبل input ثم محاولة جمع النص مع عدد."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-4",
    "number": 4,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الشرط if",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-4-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-4-s1-b1",
            "kind": "paragraph",
            "text": "نستخدم if عندما نريد تنفيذ أوامر معينة إذا تحقق شرط. الشرط نتيجته True أو False. الأوامر التابعة للشرط تُكتب بمسافة بادئة ثابتة، غالبًا أربع مسافات."
          }
        ]
      },
      {
        "id": "g11py-4-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-4-s2-b1",
            "kind": "code",
            "code": "score = 82\nif score >= 50:\n    print(\"ناجح\")",
            "output": "ناجح",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-4-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-4-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان النقطتين : في نهاية سطر if أو عدم ترك مسافة بادئة للأوامر التابعة."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-5",
    "number": 5,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "if وelse وelif",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-5-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-5-s1-b1",
            "kind": "paragraph",
            "text": "إذا لم يتحقق الشرط نستخدم else للبديل. وعند وجود أكثر من احتمال نستخدم elif، ويتوقف بايثون عند أول شرط صحيح. رتّب الشروط من الأخص إلى الأعم حتى لا يلتقط شرط واسع حالات لاحقة."
          }
        ]
      },
      {
        "id": "g11py-5-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-5-s2-b1",
            "kind": "code",
            "code": "score = 76\nif score >= 85:\n    print(\"ممتاز\")\nelif score >= 65:\n    print(\"جيد\")\nelse:\n    print(\"حاول مرة أخرى\")",
            "output": "جيد",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-5-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-5-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "وضع شرط score >= 50 قبل score >= 85؛ عندها لن يصل البرنامج إلى تقدير ممتاز."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-6",
    "number": 6,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المقارنات والعوامل المنطقية وbool",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-6-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-6-s1-b1",
            "kind": "paragraph",
            "text": "== تعني هل القيمتان متساويتان؟ أما = واحدة فهي للإسناد. != تعني غير متساويتين. نجمع الشروط بـand إذا أردنا تحققها كلها، وبـor إذا كفى تحقق واحد، ونعكس الشرط بـnot."
          }
        ]
      },
      {
        "id": "g11py-6-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-6-s2-b1",
            "kind": "code",
            "code": "age = 16\nhas_ticket = True\nprint(age >= 12 and has_ticket)\nprint(not has_ticket)",
            "output": "True\nFalse",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-6-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-6-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "استخدام = بدل == داخل الشرط."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-7",
    "number": 7,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "التكرار: while وfor",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-7-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-7-s1-b1",
            "kind": "paragraph",
            "text": "التكرار يعيد تنفيذ الأوامر بدل كتابتها مرات كثيرة. while تستمر ما دام الشرط صحيحًا، لذلك يجب تغيير القيمة داخلها. for مناسبة عندما نعرف عدد المرات أو نمر على عناصر قائمة. range(1, 6) يعطي الأعداد من 1 إلى 5."
          }
        ]
      },
      {
        "id": "g11py-7-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-7-s2-b1",
            "kind": "code",
            "code": "total = 0\nfor number in range(1, 6):\n    total += number\nprint(total)",
            "output": "15",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-7-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-7-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان تحديث متغير الشرط في while، فيدخل البرنامج في تكرار لا نهائي."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-8",
    "number": 8,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الدوال: تعريف واستدعاء وإرجاع",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-8-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-8-s1-b1",
            "kind": "paragraph",
            "text": "الدالة مجموعة أوامر لها اسم، نعرّفها مرة ونستدعيها عند الحاجة. المدخلات تسمى معاملات، وreturn تعيد نتيجة يمكن حفظها واستخدامها. print تعرض فقط، أما return فتعيد قيمة للبرنامج."
          }
        ]
      },
      {
        "id": "g11py-8-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-8-s2-b1",
            "kind": "code",
            "code": "def rectangle_area(width, height):\n    return width * height\n\narea = rectangle_area(6, 4)\nprint(area)",
            "output": "24",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-8-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-8-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "كتابة print داخل الدالة ثم توقع أن النتيجة محفوظة في متغير؛ من دون return تكون النتيجة None."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-9",
    "number": 9,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "دوال متقدمة وإرجاع أكثر من قيمة",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-9-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-9-s1-b1",
            "kind": "paragraph",
            "text": "يمكن للدالة أن تستقبل أكثر من معامل، وأن تعيد أكثر من قيمة مرة واحدة. عند الاستدعاء نستقبل القيم في متغيرات بنفس الترتيب. اجعل اسم الدالة يعبّر عن مهمتها، واجعل كل دالة تؤدي مهمة واضحة واحدة قدر الإمكان."
          }
        ]
      },
      {
        "id": "g11py-9-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-9-s2-b1",
            "kind": "code",
            "code": "def min_max(numbers):\n    return min(numbers), max(numbers)\n\nsmall, large = min_max([8, 3, 12, 5])\nprint(small, large)",
            "output": "3 12",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-9-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-9-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "تبديل ترتيب المتغيرات عند استقبال القيم، أو استدعاء الدالة قبل تعريفها."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-10",
    "number": 10,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "القوائم: إنشاء ووصول وتعديل",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-10-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-10-s1-b1",
            "kind": "paragraph",
            "text": "القائمة تحفظ عناصر كثيرة في متغير واحد بين قوسين مربعين. أول عنصر رقمه 0، وlen تعطي عدد العناصر. append تضيف عنصرًا في النهاية، ويمكن تغيير عنصر بكتابة رقمه ثم قيمة جديدة."
          }
        ]
      },
      {
        "id": "g11py-10-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-10-s2-b1",
            "kind": "code",
            "code": "subjects = [\"رياضيات\", \"علوم\", \"برمجة\"]\nsubjects.append(\"لغة عربية\")\nprint(subjects[0])\nprint(len(subjects))",
            "output": "رياضيات\n4",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-10-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-10-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "الظن أن أول عنصر رقمه 1، أو طلب رقم أكبر من آخر رقم موجود في القائمة."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-11",
    "number": 11,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "القوائم مع التكرار والحسابات",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-11-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-11-s1-b1",
            "kind": "paragraph",
            "text": "نمر على عناصر القائمة بـfor لحساب مجموع أو عدّ عناصر تحقق شرطًا أو البحث عن أكبر قيمة. ابدأ المجموع من صفر والعدّاد من صفر، ثم حدّثهما داخل التكرار."
          }
        ]
      },
      {
        "id": "g11py-11-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-11-s2-b1",
            "kind": "code",
            "code": "scores = [70, 85, 92, 60]\ntotal = 0\npassed = 0\nfor score in scores:\n    total += score\n    if score >= 65:\n        passed += 1\nprint(total, passed)",
            "output": "307 3",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-11-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-11-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "وضع total = 0 داخل التكرار؛ عندها يتصفر المجموع في كل مرة."
          }
        ]
      }
    ]
  },
  {
    "id": "g11py-12",
    "number": 12,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المخطط الانسيابي وخطة الحل",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11py-12-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11py-12-s1-b1",
            "kind": "paragraph",
            "text": "المخطط الانسيابي يرسم خطوات الحل قبل كتابة الكود: بداية ونهاية، إدخال وإخراج، عملية حسابية، وقرار له مخرجان نعم/لا. قبل البرمجة اسأل: ما المدخلات؟ ما الخطوات؟ ما الشروط؟ وما الناتج المطلوب؟"
          }
        ]
      },
      {
        "id": "g11py-12-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11py-12-s2-b1",
            "kind": "code",
            "code": "age = 13\nif age >= 12:\n    print(\"يمكنه الاشتراك\")\nelse:\n    print(\"لا يمكنه الاشتراك بعد\")",
            "output": "يمكنه الاشتراك",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11py-12-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11py-12-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "البدء في كتابة الكود قبل فهم المطلوب، أو نسيان حالة من حالات القرار في المخطط."
          }
        ]
      }
    ]
  }
];

export const grade11PlatformPythonLessons: Grade11PlatformPythonLesson[] =
  allGrade11PlatformPythonLessons;
