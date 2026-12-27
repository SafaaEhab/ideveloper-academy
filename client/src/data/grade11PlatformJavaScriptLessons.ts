// منهج المنصة — تانية بكالوريا — جافا سكريبت (Grade 11, JavaScript)
//
// Fourteen ordered JavaScript lessons covering the open topics. Each lesson
// carries the simplified idea, a short original JavaScript/HTML code example
// with its output, and the common mistake. Code is rendered LTR by the shared
// platform lesson renderer.

export type Grade11PlatformJavaScriptCalloutTone = "info" | "success" | "warning" | "summary";
export type Grade11PlatformJavaScriptLessonBlock =
  | { id: string; kind: "paragraph"; text: string }
  | { id: string; kind: "callout"; tone: Grade11PlatformJavaScriptCalloutTone; text: string }
  | { id: string; kind: "code"; code: string; output: string; outputLabel: string | null }
  | { id: string; kind: "table"; headers: string[]; rows: string[][] };
export type Grade11PlatformJavaScriptLessonSection = {
  id: string;
  title: string;
  blocks: Grade11PlatformJavaScriptLessonBlock[];
};
export type Grade11PlatformJavaScriptLesson = {
  id: string;
  number: number;
  month: number;
  phase: number;
  kind: "core";
  title: string;
  subtitle: string;
  sections: Grade11PlatformJavaScriptLessonSection[];
};

export const allGrade11PlatformJavaScriptLessons: Grade11PlatformJavaScriptLesson[] = [
  {
    "id": "g11js-1",
    "number": 1,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "البداية وconsole.log",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-1-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-1-s1-b1",
            "kind": "paragraph",
            "text": "جافا سكريبت لغة تشغّل التفاعل في صفحات الويب وتُستخدم أيضًا خارج المتصفح. نعرض النتائج أثناء التعلم بـconsole.log، ونكتب التعليق بعد //. الأقواس المعقوفة { } تجمع الأوامر التابعة لشرط أو دالة أو تكرار."
          }
        ]
      },
      {
        "id": "g11js-1-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-1-s2-b1",
            "kind": "code",
            "code": "console.log(\"أهلًا يا بطل\");\nconsole.log(3 + 4);",
            "output": "أهلًا يا بطل\n7",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-1-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-1-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "كتابة Console بحرف كبير؛ جافا سكريبت حساسة لحالة الحروف، والصح console."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-2",
    "number": 2,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الحسابات والنصوص",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-2-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-2-s1-b1",
            "kind": "paragraph",
            "text": "عمليات الحساب الأساسية مثل بايثون تقريبًا: + و- و* و/، وعلامة % لباقي القسمة، و** للأس. النصوص بين علامتي تنصيص أو علامتين خلفيتين (Backtick)، والقالب النصي يسمح بوضع قيمة داخل ${ }."
          }
        ]
      },
      {
        "id": "g11js-2-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-2-s2-b1",
            "kind": "code",
            "code": "let price = 25;\nlet count = 4;\nconsole.log(price * count);\nconsole.log(`الإجمالي = ${price * count}`);",
            "output": "100\nالإجمالي = 100",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-2-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-2-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "استخدام علامات تنصيص عادية ثم توقع أن ${ } ستعمل؛ القالب النصي يحتاج علامتين خلفيتين."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-3",
    "number": 3,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المتغيرات: let وconst",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-3-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-3-s1-b1",
            "kind": "paragraph",
            "text": "نستخدم let لقيمة قد تتغير، وconst لقيمة لا نعيد إسنادها بعد تعريفها. اختر const افتراضيًا، وغيّرها إلى let فقط إذا احتجت تعديل القيمة. أسماء المتغيرات واضحة وتبدأ بحرف أو _ أو $."
          }
        ]
      },
      {
        "id": "g11js-3-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-3-s2-b1",
            "kind": "code",
            "code": "const school = \"iDeveloper\";\nlet level = 1;\nlevel = level + 1;\nconsole.log(school, level);",
            "output": "iDeveloper 2",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-3-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-3-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "محاولة إعادة إسناد const، أو استخدام متغير قبل تعريفه."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-4",
    "number": 4,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "أنواع البيانات والتحويل",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-4-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-4-s1-b1",
            "kind": "paragraph",
            "text": "أهم الأنواع: number للعدد، وstring للنص، وboolean لقيمة true أو false. typeof تخبرنا بنوع القيمة. Number() تحوّل النص الرقمي إلى عدد، وString() تحوّل القيمة إلى نص."
          }
        ]
      },
      {
        "id": "g11js-4-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-4-s2-b1",
            "kind": "code",
            "code": "let text = \"42\";\nlet number = Number(text);\nconsole.log(number + 8);\nconsole.log(typeof number);",
            "output": "50\nnumber",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-4-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-4-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "جمع \"42\" + 8 من دون تحويل؛ الناتج نص \"428\" لا عدد 50."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-5",
    "number": 5,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الشرط if وelse if وelse",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-5-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-5-s1-b1",
            "kind": "paragraph",
            "text": "نستخدم if لتنفيذ أوامر عند تحقق شرط، وelse if لاحتمالات إضافية، وelse لما عدا ذلك. الشرط يوضع بين قوسين، والأوامر التابعة بين قوسين معقوفين."
          }
        ]
      },
      {
        "id": "g11js-5-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-5-s2-b1",
            "kind": "code",
            "code": "let score = 76;\nif (score >= 85) {\n  console.log(\"ممتاز\");\n} else if (score >= 65) {\n  console.log(\"جيد\");\n} else {\n  console.log(\"حاول مرة أخرى\");\n}",
            "output": "جيد",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-5-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-5-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان الأقواس حول الشرط أو الأقواس المعقوفة حول الأوامر."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-6",
    "number": 6,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المقارنة والعوامل المنطقية",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-6-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-6-s1-b1",
            "kind": "paragraph",
            "text": "=== تقارن القيمة والنوع معًا وهي الاختيار الآمن غالبًا، و!== تعني غير متساويين في القيمة أو النوع. && تعني تحقق الشرطين، و|| تعني تحقق واحد على الأقل، و! تعكس القيمة المنطقية."
          }
        ]
      },
      {
        "id": "g11js-6-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-6-s2-b1",
            "kind": "code",
            "code": "let age = 16;\nlet hasTicket = true;\nconsole.log(age >= 12 && hasTicket);\nconsole.log(age !== \"16\");",
            "output": "true\ntrue",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-6-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-6-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "استخدام = واحدة بدل ===، أو == من دون انتباه لتحويل الأنواع."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-7",
    "number": 7,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "switch وباقي القسمة",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-7-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-7-s1-b1",
            "kind": "paragraph",
            "text": "switch مناسبة عندما نقارن قيمة واحدة باختيارات ثابتة كثيرة. كل case تحتاج break حتى لا يكمل التنفيذ إلى الاختيارات التالية، وdefault للحالة غير المذكورة. باقي القسمة % يساعد في معرفة الزوجي والفردي."
          }
        ]
      },
      {
        "id": "g11js-7-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-7-s2-b1",
            "kind": "code",
            "code": "let day = 2;\nswitch (day) {\n  case 1:\n    console.log(\"السبت\");\n    break;\n  case 2:\n    console.log(\"الأحد\");\n    break;\n  default:\n    console.log(\"يوم آخر\");\n}\nconsole.log(14 % 2 === 0);",
            "output": "الأحد\ntrue",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-7-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-7-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "نسيان break بعد case فيتنفذ أكثر من اختيار."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-8",
    "number": 8,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "التكرار: while وfor",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-8-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-8-s1-b1",
            "kind": "paragraph",
            "text": "while تكرر ما دام الشرط صحيحًا، وfor تجمع البداية والشرط والتحديث في سطر واحد. في for نكتب: قيمة البداية؛ شرط الاستمرار؛ مقدار التغيير. احرص دائمًا أن يقترب المتغير من إنهاء الشرط."
          }
        ]
      },
      {
        "id": "g11js-8-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-8-s2-b1",
            "kind": "code",
            "code": "let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total += i;\n}\nconsole.log(total);",
            "output": "15",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-8-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-8-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "كتابة i <= 5 ثم نسيان i++، أو استخدام فاصلة عربية بدل الفاصلة المنقوطة في for."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-9",
    "number": 9,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الدوال وإرجاع النتائج",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-9-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-9-s1-b1",
            "kind": "paragraph",
            "text": "الدالة تجمع خطوات لها اسم. نعرّفها بـfunction، ونمرر لها قيمًا، ونعيد النتيجة بـreturn. استدعاء الدالة يكون باسمها متبوعًا بقوسين."
          }
        ]
      },
      {
        "id": "g11js-9-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-9-s2-b1",
            "kind": "code",
            "code": "function rectangleArea(width, height) {\n  return width * height;\n}\n\nlet area = rectangleArea(6, 4);\nconsole.log(area);",
            "output": "24",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-9-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-9-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "كتابة اسم الدالة من دون قوسين عند الاستدعاء، أو نسيان return ثم توقع الحصول على قيمة."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-10",
    "number": 10,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المصفوفات: إنشاء ووصول وطول",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-10-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-10-s1-b1",
            "kind": "paragraph",
            "text": "المصفوفة قائمة عناصر بين قوسين مربعين، وأول عنصر رقمه 0. length تعطي عدد العناصر، وآخر عنصر رقمه length - 1. يمكن تعديل عنصر برقمه."
          }
        ]
      },
      {
        "id": "g11js-10-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-10-s2-b1",
            "kind": "code",
            "code": "let subjects = [\"رياضيات\", \"علوم\", \"برمجة\"];\nconsole.log(subjects[0]);\nconsole.log(subjects.length);\nconsole.log(subjects[subjects.length - 1]);",
            "output": "رياضيات\n3\nبرمجة",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-10-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-10-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "طلب subjects[3] في مصفوفة طولها 3؛ الناتج undefined لأن الأرقام من 0 إلى 2."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-11",
    "number": 11,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "عمليات المصفوفة وfor...of",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-11-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-11-s1-b1",
            "kind": "paragraph",
            "text": "push تضيف عنصرًا في النهاية، وpop تحذف آخر عنصر وتعيده. for...of تمر على قيم المصفوفة مباشرة، وهي مناسبة للجمع والعد والبحث."
          }
        ]
      },
      {
        "id": "g11js-11-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-11-s2-b1",
            "kind": "code",
            "code": "let scores = [70, 85, 92];\nscores.push(60);\nlet total = 0;\nfor (let score of scores) {\n  total += score;\n}\nconsole.log(scores.length, total);",
            "output": "4 307",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-11-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-11-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "الخلط بين push وpop، أو استخدام for...of عندما نحتاج رقم العنصر نفسه لا قيمته."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-12",
    "number": 12,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "HTML وCSS وجافا سكريبت في صفحة",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-12-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-12-s1-b1",
            "kind": "paragraph",
            "text": "HTML تبني محتوى الصفحة وعناصرها، وCSS تنسق الألوان والحجم والمسافات، وجافا سكريبت تضيف التفاعل مثل الاستجابة لضغط زر وتغيير النص. افصل كل جزء في مكانه حتى يسهل تعديل الصفحة."
          }
        ]
      },
      {
        "id": "g11js-12-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-12-s2-b1",
            "kind": "code",
            "code": "<h1 id=\"title\">مرحبًا</h1>\n<button id=\"btn\">غيّر العنوان</button>\n<style>\n  h1 { color: teal; }\n</style>\n<script>\n  document.querySelector(\"#btn\").onclick = function () {\n    document.querySelector(\"#title\").textContent = \"أحسنت\";\n  };\n</script>",
            "output": "عند ضغط الزر يتغير العنوان إلى: أحسنت",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-12-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-12-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "كتابة id في HTML باسم وكتابته في جافا سكريبت باسم مختلف، أو نسيان علامة # عند اختيار العنصر بـquerySelector."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-13",
    "number": 13,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "شروط وتكرار متقدم والمخطط الانسيابي",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-13-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-13-s1-b1",
            "kind": "paragraph",
            "text": "في المسائل الأكبر قسّم الحل: مدخلات، قرار، تكرار، ثم ناتج. يمكن وضع شرط داخل تكرار لعدّ الحالات المطلوبة فقط. المخطط الانسيابي يساعدك ترى ترتيب القرارات قبل كتابة الكود وتمنع نسيان حالة."
          }
        ]
      },
      {
        "id": "g11js-13-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-13-s2-b1",
            "kind": "code",
            "code": "let numbers = [4, 12, 9, 20, 15];\nlet count = 0;\nfor (let n of numbers) {\n  if (n > 10) {\n    count++;\n  }\n}\nconsole.log(count);",
            "output": "3",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-13-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-13-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "زيادة العدّاد خارج الشرط، فيعدّ كل العناصر بدل العناصر المطلوبة فقط."
          }
        ]
      }
    ]
  },
  {
    "id": "g11js-14",
    "number": 14,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "بناء موقع صغير خطوة بخطوة",
    "subtitle": "الفكرة ببساطة · مثال وناتج · خطأ شائع",
    "sections": [
      {
        "id": "g11js-14-section-1",
        "title": "الفكرة ببساطة",
        "blocks": [
          {
            "id": "g11js-14-s1-b1",
            "kind": "paragraph",
            "text": "ابدأ بهدف الصفحة، ثم اكتب المحتوى بـHTML، ونسّقه بـCSS، وبعدها أضف تفاعلًا واحدًا بجافا سكريبت واختبره. لا تضف كل شيء مرة واحدة؛ اختبر كل خطوة، وصحح أول خطأ يظهر، ثم انتقل للخطوة التالية."
          }
        ]
      },
      {
        "id": "g11js-14-section-2",
        "title": "مثال وناتج",
        "blocks": [
          {
            "id": "g11js-14-s2-b1",
            "kind": "code",
            "code": "<input id=\"name\" placeholder=\"اكتب اسمك\">\n<button id=\"hello\">رحّب بي</button>\n<p id=\"out\"></p>\n<script>\n  document.querySelector(\"#hello\").onclick = function () {\n    let name = document.querySelector(\"#name\").value;\n    document.querySelector(\"#out\").textContent = \"أهلًا \" + name;\n  };\n</script>",
            "output": "إذا كتب المستخدم «ليان» وضغط الزر يظهر: أهلًا ليان",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g11js-14-section-3",
        "title": "خطأ شائع",
        "blocks": [
          {
            "id": "g11js-14-s3-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "قراءة value قبل أن يكتب المستخدم أو يضغط الزر، بدل قراءتها داخل حدث الضغط."
          }
        ]
      }
    ]
  }
];

export const grade11PlatformJavaScriptLessons: Grade11PlatformJavaScriptLesson[] =
  allGrade11PlatformJavaScriptLessons;
