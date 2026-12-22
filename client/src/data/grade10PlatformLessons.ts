// منهج المنصة — أولى بكالوريا (Grade 10, JavaScript)
//
// Snapshot of the eight JavaScript lessons from «ملزمة جافاسكربت أولى بكالوريا»
// in booklet order. Every paragraph, callout, code sample, result and table is
// transcribed from the booklet pages for lessons 1–8 (lesson pages only; the
// booklet's end-of-lesson questions, review and answer-key pages are excluded).
// Inline code is stored as Markdown backticks and rendered LTR monospace.

export type Grade10PlatformCalloutTone =
  | "info"
  | "success"
  | "warning"
  | "summary";

export type Grade10PlatformLessonBlock =
  | { id: string; kind: "paragraph"; text: string }
  | { id: string; kind: "callout"; tone: Grade10PlatformCalloutTone; text: string }
  | {
      id: string;
      kind: "code";
      code: string;
      output: string;
      outputLabel: string | null;
    }
  | { id: string; kind: "table"; headers: string[]; rows: string[][] };

export type Grade10PlatformLessonSection = {
  id: string;
  title: string;
  blocks: Grade10PlatformLessonBlock[];
};

export type Grade10PlatformLesson = {
  id: string;
  number: number;
  /** Curriculum-compatible metadata for account-backed progress seeding. */
  month: number;
  phase: number;
  kind: "core";
  title: string;
  subtitle: string;
  sections: Grade10PlatformLessonSection[];
};

export const grade10PlatformLessons: Grade10PlatformLesson[] = [
  {
    "id": "g10p-1",
    "number": 1,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "مقدمة",
    "subtitle": "البرمجة إيه؟ · كام لغة برمجة في الدنيا؟ · المحرر ووحدة التحكم · إخراج النص في وحدة التحكم",
    "sections": [
      {
        "id": "g10p-1-section-1",
        "title": "البرمجة إيه؟",
        "blocks": [
          {
            "id": "g10p-1-s1-b1",
            "kind": "paragraph",
            "text": "البرمجة ببساطة هي إعطاء تعليمات للكمبيوتر. التعليمات دي بنكتبها بكلمات ورموز بلغة خاصة الكمبيوتر بيفهمها، اسمها لغة البرمجة، ومجموعة التعليمات دي اسمها برنامج."
          },
          {
            "id": "g10p-1-s1-b2",
            "kind": "callout",
            "tone": "info",
            "text": "مثال من حياتك: الروبوت جواه كمبيوتر، فلما تعطيه أوامر بتخليه يتحرك، فأنت كده كتبت برنامج. ونفس الحكاية في الأجهزة المنزلية والعربيات والحواسيب، كلها مبرمجة."
          }
        ]
      },
      {
        "id": "g10p-1-section-2",
        "title": "كام لغة برمجة في الدنيا؟",
        "blocks": [
          {
            "id": "g10p-1-s2-b1",
            "kind": "paragraph",
            "text": "في العالم أكتر من ١٠٠ لغة برمجة، وكل لغة ليها مجال بتتميز فيه، عشان كده بنستخدم مزيج منهم. وإحنا في المنهج ده هنتعلم تلات لغات:"
          },
          {
            "id": "g10p-1-s2-b2",
            "kind": "table",
            "headers": [
              "JavaScript",
              "CSS",
              "HTML"
            ],
            "rows": [
              [
                "السلوك\nالصفحة ترد وتتحرك وتاخد قرار.",
                "الشكل\nالألوان والخطوط ومكان كل عنصر.",
                "الهيكل\nعناصر الصفحة: عنوان، صورة، خانة إدخال."
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-1-section-3",
        "title": "المحرر ووحدة التحكم",
        "blocks": [
          {
            "id": "g10p-1-s3-b1",
            "kind": "paragraph",
            "text": "بنكتب البرنامج في شاشة سوداء اسمها محرر النصوص (أو المحرر)، والنتيجة بتظهر في شاشة سوداء تانية على اليمين اسمها وحدة التحكم. المحرر ← تشغيل الكود ← وحدة التحكم"
          },
          {
            "id": "g10p-1-s3-b2",
            "kind": "code",
            "code": "console.log(\"Hello\");",
            "output": "Hello",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-1-s3-b3",
            "kind": "callout",
            "tone": "success",
            "text": "ليه بنكتب بالشكل ده؟ لو كتبت حروف عادية زي `Hello` لوحدها، الكمبيوتر مش هيفهمها وهيعتبرها خطأ. لازم تكتبها بلغة البرمجة: `console.log(\"Hello\");`"
          }
        ]
      },
      {
        "id": "g10p-1-section-4",
        "title": "إخراج النص في وحدة التحكم",
        "blocks": [
          {
            "id": "g10p-1-s4-b1",
            "kind": "paragraph",
            "text": "الأمر `console.log()` بيطبع اللي بين القوسين في وحدة التحكم، والعملية دي في البرمجة اسمها إخراج. النص لازم يكون بين علامتي تنصيص."
          },
          {
            "id": "g10p-1-s4-b2",
            "kind": "code",
            "code": "console.log(\"Good morning\");\nconsole.log(\"Good evening\");",
            "output": "Good morning\nGood evening",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-1-section-5",
        "title": "أول ما تشوف خطأ",
        "blocks": [
          {
            "id": "g10p-1-s5-b1",
            "kind": "paragraph",
            "text": "لو البرنامج اختلف ولو بحرف واحد، ممكن يطلع ناتج غلط أو يظهر خطأ. مجرد فقدان حرف أو رمز كفاية عشان يظهر خطأ، بس متقلقش: بتعدل البرنامج وبيشتغل."
          },
          {
            "id": "g10p-1-s5-b2",
            "kind": "code",
            "code": "console.log(Good luck);",
            "output": "Uncaught ReferenceError: Good is not defined",
            "outputLabel": "خطأ"
          },
          {
            "id": "g10p-1-s5-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "أشهر خطأ: نسيان علامتي التنصيص \" \" حوالين النص. الصح: `console.log(\"Good luck\");`"
          }
        ]
      },
      {
        "id": "g10p-1-section-6",
        "title": "الفاصلة المنقوطة",
        "blocks": [
          {
            "id": "g10p-1-s6-b1",
            "kind": "paragraph",
            "text": "الـ `;` في آخر السطر معناها نهاية الجملة، زي النقطة في آخر الكلام بالظبط. القاعدة: حط الفاصلة المنقوطة في آخر كل أمر وما تهملهاش."
          },
          {
            "id": "g10p-1-s6-b2",
            "kind": "code",
            "code": "console.log(\"Good luck\");",
            "output": "Good luck",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-1-s6-b3",
            "kind": "callout",
            "tone": "info",
            "text": "خد بالك: `console.log` بيتكتب بحروف صغيرة، والقوس اللي بيتقفل `)` لازم يكون موجود، والفاصلة المنقوطة في الآخر."
          }
        ]
      },
      {
        "id": "g10p-1-section-7",
        "title": "التعليق إيه؟",
        "blocks": [
          {
            "id": "g10p-1-s7-b1",
            "kind": "paragraph",
            "text": "لو كتبت ملاحظة في البرنامج بلغة عادية، الكمبيوتر هيعتبرها خطأ لأنه مش بيفهم غير لغة البرمجة. الحل: التعليق، وبنكتبه بشرطتين مائلتين `//` في أول السطر."
          },
          {
            "id": "g10p-1-s7-b2",
            "kind": "code",
            "code": "//When executed, the text is output to the console.\nconsole.log(\"Hello\");",
            "output": "Hello",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-1-s7-b3",
            "kind": "callout",
            "tone": "success",
            "text": "فايدة التعليق: بتشرح الكود للي هيقراه بعدك، ومفيد جدا في البرامج الطويلة والمعقدة."
          }
        ]
      },
      {
        "id": "g10p-1-section-8",
        "title": "تعليق خارج البرنامج",
        "blocks": [
          {
            "id": "g10p-1-s8-b1",
            "kind": "paragraph",
            "text": "لو حطيت `//` في أول سطر فيه كود، السطر ده مش بيتنفذ. الطريقة دي اسمها «تعليق خارج البرنامج»، وبتستخدمها لما تعطل سطر مؤقتا وانت بتجرب."
          },
          {
            "id": "g10p-1-s8-b2",
            "kind": "code",
            "code": "console.log(\"Eggs\");\n//console.log(\"Apple\");\nconsole.log(\"Milk\");",
            "output": "Eggs\nMilk",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-1-s8-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "الفرق بين الاتنين: التعليق بشرطتين `//` بيشرح، ولما تحط `//` قدام كود موجود فأنت بتوقف السطر ده عن التنفيذ."
          },
          {
            "id": "g10p-1-s8-b4",
            "kind": "callout",
            "tone": "summary",
            "text": "خلاصة الدرس: البرمجة تعليمات للكمبيوتر، بتتكتب بلغة البرمجة في المحرر، والنتيجة بتظهر في وحدة التحكم بأمر `console.log`، وكل أمر بينتهي بـ `;`، والتعليق بيتكتب بـ `//`."
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-2",
    "number": 2,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الحسابات والنصوص",
    "subtitle": "الكمبيوتر بيحسب بدالك · الفارق: علامات التنصيص · العمليات الأربع · حسابات أكبر من الآلة الحاسبة",
    "sections": [
      {
        "id": "g10p-2-section-1",
        "title": "الكمبيوتر بيحسب بدالك",
        "blocks": [
          {
            "id": "g10p-2-s1-b1",
            "kind": "paragraph",
            "text": "الكمبيوتر شاطر جدا في الحساب، وأجهزة اسمها الحواسيب الفائقة بتعمل في ثانية عمليات حسابية ممكن تاخد من الإنسان أيام. وهنا هنتعلم إزاي نخلي الكمبيوتر يحسب ويكتب الناتج."
          }
        ]
      },
      {
        "id": "g10p-2-section-2",
        "title": "الفارق: علامات التنصيص",
        "blocks": [
          {
            "id": "g10p-2-s2-b1",
            "kind": "paragraph",
            "text": "لما تحط النص بين \" \" بيتعرض زي ما هو، ولما تشيلهم الكمبيوتر بيحسب. قارن بين الاتنين:"
          },
          {
            "id": "g10p-2-s2-b2",
            "kind": "code",
            "code": "console.log(\"1+1\");",
            "output": "1+1",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-2-s2-b3",
            "kind": "code",
            "code": "console.log(1+1);",
            "output": "2",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-2-s2-b4",
            "kind": "callout",
            "tone": "info",
            "text": "القاعدة: عايز تحسب؟ شيل علامات التنصيص. عايز تعرض نص أو جملة؟ لازم تحطهم، وإلا هيظهر خطأ."
          }
        ]
      },
      {
        "id": "g10p-2-section-3",
        "title": "العمليات الأربع",
        "blocks": [
          {
            "id": "g10p-2-s3-b1",
            "kind": "paragraph",
            "text": "الجمع والطرح والضرب والقسمة اسمهم العمليات الحسابية الأربع، والرموز اللي بنستخدمها في الحساب اسمها المعاملات. خد بالك: الضرب بـ `*` والقسمة بـ `/`، مش زي الرياضة."
          },
          {
            "id": "g10p-2-s3-b2",
            "kind": "table",
            "headers": [
              "العملية",
              "الرمز",
              "مثال",
              "الناتج"
            ],
            "rows": [
              [
                "جمع",
                "+",
                "console.log(432+345);",
                "777"
              ],
              [
                "طرح",
                "-",
                "console.log(100-50);",
                "50"
              ],
              [
                "ضرب",
                "*",
                "console.log(5*9);",
                "45"
              ],
              [
                "قسمة",
                "/",
                "console.log(10/2);",
                "5"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-2-section-4",
        "title": "حسابات أكبر من الآلة الحاسبة",
        "blocks": [
          {
            "id": "g10p-2-s4-b1",
            "kind": "paragraph",
            "text": "بالبرمجة تقدر تعمل حسابات فيها عشرات الأرقام، حاجة الآلة الحاسبة العادية مش بتعملها."
          },
          {
            "id": "g10p-2-s4-b2",
            "kind": "code",
            "code": "console.log(1400+3600);",
            "output": "5000",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-2-section-5",
        "title": "نص + صيغة حسابية في سطر واحد",
        "blocks": [
          {
            "id": "g10p-2-s5-b1",
            "kind": "paragraph",
            "text": "لو عايز تعرض نص وحساب مع بعض، بتلزقهم بعلامة `+`، وبتحط الصيغة الحسابية بين أقواس. زي ما في الرياضة بتحط الصيغة بين أقواس."
          },
          {
            "id": "g10p-2-s5-b2",
            "kind": "code",
            "code": "console.log(\"Set of 2 coffees \" + (250 * 2) + \" codycoins\");",
            "output": "Set of 2 coffees 500 codycoins",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-2-s5-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "أشهر غلطة: نسيان الأقواس حوالين الصيغة الحسابية. الصح `\"...\" + (250 * 2) + \"...\"` مش `\"...\" + 250 * 2 + \"...\"`"
          }
        ]
      },
      {
        "id": "g10p-2-section-6",
        "title": "+ بتلزق النصوص كمان",
        "blocks": [
          {
            "id": "g10p-2-s6-b1",
            "kind": "paragraph",
            "text": "نفس العلامة `+` بتلزق نصين مع بعض، أو نص مع رقم، وبتطلع سطر واحد."
          },
          {
            "id": "g10p-2-s6-b2",
            "kind": "code",
            "code": "console.log(\"Set of 3 coffees \" + (250 * 3) + \" codycoins\");\nconsole.log(\"One muffin \" + (320 * 1) + \" codycoins\");",
            "output": "Set of 3 coffees 750 codycoins\nOne muffin 320 codycoins",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-2-s6-b3",
            "kind": "callout",
            "tone": "success",
            "text": "جرب بنفسك: اكتب أمر يعرض `\"Two muffins 640 codycoins\"` بحيث الكمبيوتر يحسب `320 * 2` بنفسه."
          }
        ]
      },
      {
        "id": "g10p-2-section-7",
        "title": "اقرأ الكود قبل ما تجرب",
        "blocks": [
          {
            "id": "g10p-2-s7-b1",
            "kind": "paragraph",
            "text": "قبل ما تشغل أي برنامج، اقرأه وخمن الناتج. الطريقة دي بتخليك تفهم مش تحفظ. شوف الأمثلة دي وحدد الناتج بنفسك الأول:"
          },
          {
            "id": "g10p-2-s7-b2",
            "kind": "table",
            "headers": [
              "الكود",
              "الناتج",
              "ليه"
            ],
            "rows": [
              [
                "console.log(5+5);",
                "10",
                "حساب لأن مفيش تنصيص"
              ],
              [
                "console.log(\"5+5\");",
                "5+5",
                "نص بيتعرض زي ما هو"
              ],
              [
                "console.log(100-50);",
                "50",
                "طرح عادي"
              ],
              [
                "console.log(6*7);",
                "42",
                "الضرب بـ `*`"
              ],
              [
                "console.log(9/3);",
                "3",
                "القسمة بـ `/`"
              ],
              [
                "console.log(\"Total \" + (200+150));",
                "Total 350",
                "نص + صيغة بين أقواس"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-2-section-8",
        "title": "أخطاء شائعة في الحساب",
        "blocks": [
          {
            "id": "g10p-2-s8-b1",
            "kind": "callout",
            "tone": "warning",
            "text": "اتجنب التلاتة دول: كتابة `x` بدل `*`، وكتابة `÷` بدل `/`، وسيبان علامات التنصيص حوالين الصيغة الحسابية."
          },
          {
            "id": "g10p-2-s8-b2",
            "kind": "callout",
            "tone": "summary",
            "text": "خلاصة الدرس: بنحسب جوه `console.log` بعد شيل علامات التنصيص، والعمليات الأربع رموزها `+ - * /`، ولما نخلط نص مع حساب بنحط الحساب بين أقواس وبنلزق بـ `+`."
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-3",
    "number": 3,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المتغيرات",
    "subtitle": "المتغير إيه؟ · إعادة الإسناد · الاسم لوحده مش نص · إعلان وإسناد في سطر واحد",
    "sections": [
      {
        "id": "g10p-3-section-1",
        "title": "المتغير إيه؟",
        "blocks": [
          {
            "id": "g10p-3-s1-b1",
            "kind": "paragraph",
            "text": "المتغير اسم بنحجزه في ذاكرة الكمبيوتر عشان نخزن فيه قيمة، ونستخدمه بعدين بالاسم. تخيله دلو سمك: في الأول فاضي (صفر)، وبعدين بتحط فيه سمك، وتقدر تشوف جواه في أي وقت."
          },
          {
            "id": "g10p-3-s1-b2",
            "kind": "code",
            "code": "let fish;\nfish = 0;",
            "output": "",
            "outputLabel": null
          },
          {
            "id": "g10p-3-s1-b3",
            "kind": "table",
            "headers": [
              "console.log",
              "=",
              "let"
            ],
            "rows": [
              [
                "عرض\nبتشوف القيمة اللي جوه المتغير.",
                "إسناد\nبتخزن قيمة جوه المتغير.",
                "إعلان\nبتقول للكمبيوتر: اعمل متغير جديد اسمه كذا."
              ]
            ]
          },
          {
            "id": "g10p-3-s1-b4",
            "kind": "callout",
            "tone": "info",
            "text": "مصطلحات: إنشاء متغير جديد اسمه إعلان، وحط القيمة جواه اسمه إسناد، ولو غيرت القيمة بعدين اسمه إعادة إسناد."
          }
        ]
      },
      {
        "id": "g10p-3-section-2",
        "title": "إعادة الإسناد",
        "blocks": [
          {
            "id": "g10p-3-s2-b1",
            "kind": "paragraph",
            "text": "كل مرة بتضيف حاجة للدلو، بتكتب القيمة القديمة `+` الجديدة. والكمبيوتر بيحسب ويحط الناتج."
          },
          {
            "id": "g10p-3-s2-b2",
            "kind": "code",
            "code": "let fish;\nfish = 0;\nfish = fish + 3;\nfish = fish + 7;\nconsole.log(fish);",
            "output": "10",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-3-section-3",
        "title": "الاسم لوحده مش نص",
        "blocks": [
          {
            "id": "g10p-3-s3-b1",
            "kind": "paragraph",
            "text": "لو كتبت اسم المتغير لوحده، الكمبيوتر بيعرض القيمة اللي جواه. ولو حطيت الاسم بين علامتي تنصيص، بيتعرض كنص زي ما هو."
          },
          {
            "id": "g10p-3-s3-b2",
            "kind": "code",
            "code": "let fish = 0;\nfish = fish + 3;\nfish = fish + 7;\nconsole.log(fish);",
            "output": "10",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-3-s3-b3",
            "kind": "code",
            "code": "console.log(\"fish\");",
            "output": "fish",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-3-s3-b4",
            "kind": "callout",
            "tone": "info",
            "text": "خد بالك: علامة التنصيص بتغير المعنى تماما. `fish` قيمة المتغير، و `\"fish\"` كلمة بتتعرض زي ما هي."
          }
        ]
      },
      {
        "id": "g10p-3-section-4",
        "title": "إعلان وإسناد في سطر واحد",
        "blocks": [
          {
            "id": "g10p-3-s4-b1",
            "kind": "paragraph",
            "text": "في الأول كنا بنكتب الإعلان في سطر والقيمة في سطر تاني، بس ينفع نجمعهم في سطر واحد. من هنا ورايح اتعود تكتبهم مع بعض."
          },
          {
            "id": "g10p-3-s4-b2",
            "kind": "table",
            "headers": [
              "الطريقة القديمة",
              "الطريقة الأسهل"
            ],
            "rows": [
              [
                "let apple;\napple = 0;",
                "let apple = 0;"
              ],
              [
                "سطرين",
                "سطر واحد"
              ],
              [
                "let fish;\nfish = 0;",
                "let fish = 0;"
              ]
            ]
          },
          {
            "id": "g10p-3-s4-b3",
            "kind": "code",
            "code": "let apple = 0;\napple = apple + 10;\nconsole.log(apple);",
            "output": "10",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-3-s4-b4",
            "kind": "callout",
            "tone": "success",
            "text": "القيمة الأولى مش لازم صفر: ينفع تبدأ بأي قيمة رقمية. مثلا `let allowance = 700;` وبعدها `allowance = allowance + 1500;` هتعرض `2200`."
          }
        ]
      },
      {
        "id": "g10p-3-section-5",
        "title": "خطوات أي مسألة متغيرات",
        "blocks": [
          {
            "id": "g10p-3-s5-b1",
            "kind": "paragraph",
            "text": "أي مسألة متغيرات بتحلها بأربع خطوات ثابتة، امشي عليهم بالترتيب:"
          },
          {
            "id": "g10p-3-s5-b2",
            "kind": "table",
            "headers": [
              "الخطوة",
              "اللي بتكتبه"
            ],
            "rows": [
              [
                "١ — أعلن",
                "let num;  /  let num = 0;"
              ],
              [
                "٢ — اسند القيمة الأولى",
                "num = 2;"
              ],
              [
                "٣ — أضف أو غير",
                "num = num + 8;"
              ],
              [
                "٤ — اعرض",
                "console.log(num);"
              ]
            ]
          },
          {
            "id": "g10p-3-s5-b3",
            "kind": "code",
            "code": "let num;\nnum = 2;\nnum = num + 8;\nconsole.log(num);",
            "output": "10",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-3-section-6",
        "title": "تتبع القيمة زي الكمبيوتر",
        "blocks": [
          {
            "id": "g10p-3-s6-b1",
            "kind": "paragraph",
            "text": "الكمبيوتر بينفذ من فوق لتحت، وكل إسناد بيمسح القيمة القديمة ويحط الجديدة. امشي سطر سطر واكتب القيمة اللي جوه المتغير بعد كل سطر."
          },
          {
            "id": "g10p-3-s6-b2",
            "kind": "code",
            "code": "let apple = 0;\napple = apple + 5;\napple = apple + 8;\nconsole.log(apple);",
            "output": "13",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-3-s6-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "غلطة بتتكرر: كتابة اسم المتغير بين علامتي تنصيص في `console.log` بتعرض الاسم مش القيمة. الصح `console.log(apple);`"
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-4",
    "number": 4,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الشروط",
    "subtitle": "من if لـ if-else · مثال تاني: البيض · معامل المقارنة إيه؟ · مثال: الدرجة والواجب",
    "sections": [
      {
        "id": "g10p-4-section-1",
        "title": "من if لـ if-else",
        "blocks": [
          {
            "id": "g10p-4-s1-b1",
            "kind": "paragraph",
            "text": "في الدرس اللي فات عرفنا إن `if` بتنفذ الكود لما الشرط يكون صح، ولو الشرط غلط مفيش حاجة بتحصل. عشان كده بنضيف `else` عشان ينفذ حاجة تانية لما الشرط ميتحققش."
          },
          {
            "id": "g10p-4-s1-b2",
            "kind": "code",
            "code": "let science = 100;\nif (science == 100){console.log(\"Increased allowance!\");}\nelse {console.log(\"Weeding the garden\");}",
            "output": "Increased allowance!",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s1-b3",
            "kind": "paragraph",
            "text": "لو الدرجة 80، الشرط بيبقى غلط، فبيتنفذ اللي بعد `else`:"
          },
          {
            "id": "g10p-4-s1-b4",
            "kind": "code",
            "code": "let science = 80;\nif (science == 100){console.log(\"Increased allowance!\");}\nelse {console.log(\"Weeding the garden\");}",
            "output": "Weeding the garden",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s1-b5",
            "kind": "callout",
            "tone": "warning",
            "text": "الفرق: `if` لوحدها = «لو الشرط صح اعمل كذا». `if-else` = «لو الشرط صح اعمل كذا، وإلا اعمل كذا»."
          }
        ]
      },
      {
        "id": "g10p-4-section-2",
        "title": "مثال تاني: البيض",
        "blocks": [
          {
            "id": "g10p-4-s2-b1",
            "kind": "code",
            "code": "let egg = 10;\nif (egg == 0){console.log(\"Let's go buy some.\");}\nelse {console.log(\"I still have some.\");}",
            "output": "I still have some.",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s2-b2",
            "kind": "callout",
            "tone": "info",
            "text": "خد بالك من الأقواس: أسهل غلطة في `if-else` إن القوس `{` أو `}` يتحط في مكان غلط. راجع السطرين بتوع `if` و `else` قوس قوس."
          }
        ]
      },
      {
        "id": "g10p-4-section-3",
        "title": "معامل المقارنة إيه؟",
        "blocks": [
          {
            "id": "g10p-4-s3-b1",
            "kind": "paragraph",
            "text": "الرموز اللي بنقارن بيها القيم اسمها معاملات المقارنة، وزي الرياضة بالظبط: يساوي، أكبر من، أصغر من، أكبر من أو يساوي، أصغر من أو يساوي. وفي البرمجة بنستخدم نفس الرموز جوه الشرط."
          },
          {
            "id": "g10p-4-s3-b2",
            "kind": "table",
            "headers": [
              "المعامل",
              "معناه",
              "مثال شرط",
              "بيتحقق امتى"
            ],
            "rows": [
              [
                "==",
                "يساوي",
                "math == 50",
                "لو القيمة 50 بالظبط"
              ],
              [
                "<=",
                "أصغر من أو يساوي",
                "math <= 50",
                "لو 50 أو أقل"
              ],
              [
                ">=",
                "أكبر من أو يساوي",
                "word >= 70",
                "لو 70 أو أكثر"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-4-section-4",
        "title": "مثال: الدرجة والواجب",
        "blocks": [
          {
            "id": "g10p-4-s4-b1",
            "kind": "code",
            "code": "let math = 30;\nif (math == 50){console.log(\"Add homework\");}\nelse {console.log(\"No homework!\");}",
            "output": "No homework!",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s4-b2",
            "kind": "paragraph",
            "text": "البرنامج ده بيقول: لو الدرجة 50 بالظبط ضيف واجب، وإلا مفيش واجب. فلو الدرجة 30 أو 100، الناتج واحد: `No homework!` عشان كده بنستخدم `<=` عشان يشمل الأقل من 50 كمان:"
          },
          {
            "id": "g10p-4-s4-b3",
            "kind": "code",
            "code": "let math = 30;\nif (math <= 50){console.log(\"Add homework\");}\nelse {console.log(\"No homework!\");}",
            "output": "Add homework",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s4-b4",
            "kind": "callout",
            "tone": "success",
            "text": "الفرق المهم: `==` بيسأل عن قيمة واحدة بالظبط، أما `<=` و `>=` فبيشملوا القيمة نفسها كمان."
          }
        ]
      },
      {
        "id": "g10p-4-section-5",
        "title": "> و <",
        "blocks": [
          {
            "id": "g10p-4-s5-b1",
            "kind": "paragraph",
            "text": "لو مش عايز القيمة نفسها تدخل في الشرط، بتستخدم `>` (أكبر من) أو `<` (أصغر من) من غير علامة يساوي."
          },
          {
            "id": "g10p-4-s5-b2",
            "kind": "table",
            "headers": [
              "الشرط",
              "بيتحقق لو"
            ],
            "rows": [
              [
                "height > 130",
                "الطول أكبر من 130 بس، ولو 130 بالظبط ما بيتحققش"
              ],
              [
                "height >= 130",
                "الطول 130 أو أكبر"
              ],
              [
                "height < 80",
                "الطول أصغر من 80 بس"
              ],
              [
                "height <= 80",
                "الطول 80 أو أصغر"
              ]
            ]
          },
          {
            "id": "g10p-4-s5-b3",
            "kind": "code",
            "code": "let height = 91;\nif (height > 130){console.log(\"Can ride\");}\nelse {console.log(\"Cannot ride\");}",
            "output": "Cannot ride",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s5-b4",
            "kind": "code",
            "code": "let height = 91;\nif (height < 80){console.log(\"Cannot ride\");}\nelse {console.log(\"Can ride\");}",
            "output": "Can ride",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s5-b5",
            "kind": "callout",
            "tone": "warning",
            "text": "اتجاه الرمز: خد بالك انت كاتب `<` ولا `>`. قلب الرمز بيقلب نتيجة الشرط كلها."
          },
          {
            "id": "g10p-4-s5-b6",
            "kind": "callout",
            "tone": "info",
            "text": "القاعدة: الفرق بين `<` و `<=` هو علامة اليساوي. وجودها معناه إن القيمة نفسها داخلة في الشرط، وغيابها معناه إنها مش داخلة."
          }
        ]
      },
      {
        "id": "g10p-4-section-6",
        "title": "أكتر من احتمال",
        "blocks": [
          {
            "id": "g10p-4-s6-b1",
            "kind": "paragraph",
            "text": "لو عندك أكتر من حالة، بتضيف `else if` بعد أول `if`. الكمبيوتر بيختبر الشروط بالترتيب، وأول شرط يتحقق بينفذ اللي جواه وبيقف."
          },
          {
            "id": "g10p-4-s6-b2",
            "kind": "code",
            "code": "let num = 1;\nif (num == 1){console.log(\"New bicycle\");}\nelse if (num == 2){console.log(\"Pair of tickets to the aquarium\");}",
            "output": "New bicycle",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s6-b3",
            "kind": "table",
            "headers": [
              "if",
              "else if",
              "else"
            ],
            "rows": [
              [
                "الشرط الأول",
                "الشرط التاني",
                "لو كله غلط"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-4-section-7",
        "title": "ترتيب الشروط مهم",
        "blocks": [
          {
            "id": "g10p-4-s7-b1",
            "kind": "paragraph",
            "text": "الشروط بتتقرأ من فوق لتحت. أول شرط يتحقق بيتنفذ، والباقي بيتخطى، فلو حطيت الشرط العام فوق، الشروط اللي بعده مش هتوصلها."
          },
          {
            "id": "g10p-4-s7-b2",
            "kind": "code",
            "code": "let num = 2;\nif (num == 1){console.log(\"New bicycle\");}\nelse if (num == 2){console.log(\"Pair of tickets to the aquarium\");}\nelse {console.log(\"Try again\");}",
            "output": "Pair of tickets to the aquarium",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-4-s7-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "غلطة شائعة: كتابة `else if` لوحدها من غير `if` قبلها. `else if` لازم تيجي بعد شرط، و `else` لازم تكون آخر واحدة."
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-5",
    "number": 5,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "المنطق والتكرار",
    "subtitle": "شرطين مع بعض: && · شرط أو شرط: || · كسر السطر والمسافة البادئة · بدل ما تكرر السطر ١٠ مرات",
    "sections": [
      {
        "id": "g10p-5-section-1",
        "title": "شرطين مع بعض: &&",
        "blocks": [
          {
            "id": "g10p-5-s1-b1",
            "kind": "paragraph",
            "text": "لو عايز شرطين يتحققوا الاتنين في نفس الوقت، بتربطهم بالعامل المنطقي `&&` ومعناه «و». الكمبيوتر بينفذ الكود بس لو الشرطين صح."
          },
          {
            "id": "g10p-5-s1-b2",
            "kind": "code",
            "code": "let numberOfPeople = 3;\nlet fee = 3500;\nif (numberOfPeople >= 2 && fee >= 3000){console.log(\"20% off\");}",
            "output": "20% off",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-5-s1-b3",
            "kind": "table",
            "headers": [
              "numberOfPeople",
              "fee",
              "النتيجة"
            ],
            "rows": [
              [
                "3",
                "3500",
                "الشرطين صح ← بيتنفذ"
              ],
              [
                "1",
                "3500",
                "الشرط الأول غلط ← مفيش تنفيذ"
              ],
              [
                "3",
                "2000",
                "الشرط التاني غلط ← مفيش تنفيذ"
              ]
            ]
          },
          {
            "id": "g10p-5-s1-b4",
            "kind": "callout",
            "tone": "info",
            "text": "القاعدة: `&&` محتاج الشرطين يتحققوا. لو واحد بس غلط، الكود مش بيتنفذ."
          }
        ]
      },
      {
        "id": "g10p-5-section-2",
        "title": "شرط أو شرط: ||",
        "blocks": [
          {
            "id": "g10p-5-s2-b1",
            "kind": "paragraph",
            "text": "لو يكفي إن واحد من الشرطين يتحقق، بتربطهم بالعامل `||` ومعناه «أو». الكود بيتنفذ لو واحد على الأقل صح."
          },
          {
            "id": "g10p-5-s2-b2",
            "kind": "code",
            "code": "let age = 15;\nif (age <= 12 || age >= 65){console.log(\"30% off\");}",
            "output": "30% off",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-5-s2-b3",
            "kind": "table",
            "headers": [
              "العامل",
              "معناه",
              "بيتنفذ امتى"
            ],
            "rows": [
              [
                "&&",
                "و",
                "لما الشرطين يتحققوا"
              ],
              [
                "||",
                "أو",
                "لما واحد على الأقل يتحقق"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-5-section-3",
        "title": "كسر السطر والمسافة البادئة",
        "blocks": [
          {
            "id": "g10p-5-s3-b1",
            "kind": "paragraph",
            "text": "لو السطر طويل، ينفع تكسر البرنامج على أكتر من سطر. والمهم إن الكود اللي جوه الأقواس يتزحزح لداخل بمسافة، عشان تعرف بسرعة إيه اللي جوه الشرط وإيه اللي بره."
          },
          {
            "id": "g10p-5-s3-b2",
            "kind": "code",
            "code": "let numberOfPeople = 2;\nlet fee = 3500;\nif (numberOfPeople >= 2 && fee >= 3000)\n{\n    console.log(\"Free mug\");\n}",
            "output": "Free mug",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-5-s3-b3",
            "kind": "callout",
            "tone": "success",
            "text": "ليه بنزحزح الكود؟ المسافة البادئة (Indentation) مش بتغير النتيجة، لكنها بتخلي البرنامج مقروء، وبتوريك بسرعة الأقواس بتقفل فين."
          }
        ]
      },
      {
        "id": "g10p-5-section-4",
        "title": "بدل ما تكرر السطر ١٠ مرات",
        "blocks": [
          {
            "id": "g10p-5-s4-b1",
            "kind": "paragraph",
            "text": "لو عايز تطبع نفس الكلمة عشر مرات، مش منطقي تكتب نفس السطر عشر مرات. بنستخدم جملة `for`، ومعناها «كرر»، والبرنامج اللي بيكرر عملية عدد مرات معين اسمه العملية التكرارية."
          },
          {
            "id": "g10p-5-s4-b2",
            "kind": "code",
            "code": "for (let count = 0; count < 10; count = count + 1)\n{\n    console.log(\"silk\");\n}",
            "output": "silk\nsilk\n(١٠ مرات...)",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-5-s4-b3",
            "kind": "table",
            "headers": [
              "الجزء",
              "معناه"
            ],
            "rows": [
              [
                "let count = 0",
                "ابدأ العد من صفر"
              ],
              [
                "count < 10",
                "كمل طول ما العدد أقل من ١٠"
              ],
              [
                "count = count + 1",
                "زود واحد كل دورة"
              ],
              [
                "{ console.log(\"silk\"); }",
                "اللي بيتكرر كل دورة"
              ]
            ]
          },
          {
            "id": "g10p-5-s4-b4",
            "kind": "callout",
            "tone": "warning",
            "text": "خد بالك: لو نسيت الزيادة `count = count + 1` العد مش هيزيد والتكرار مش هيقف."
          }
        ]
      },
      {
        "id": "g10p-5-section-5",
        "title": "count = count + 1 بدل count++",
        "blocks": [
          {
            "id": "g10p-5-s5-b1",
            "kind": "paragraph",
            "text": "في عالم البرمجة بنكتب الزيادة بشكل أقصر: `count++` معناها نفس الحكاية، زود واحد. واسم المتغير في العداد غالبا بيكون `i`."
          },
          {
            "id": "g10p-5-s5-b2",
            "kind": "code",
            "code": "for (let i = 0; i < 10; i++)\n{\n    console.log(\"genius\");\n}",
            "output": "genius\n(١٠ مرات...)",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-5-section-6",
        "title": "تغيير عدد المرات",
        "blocks": [
          {
            "id": "g10p-5-s6-b1",
            "kind": "paragraph",
            "text": "عايز تكرر ٣ مرات بدل ١٠؟ غير الرقم اللي في الشرط وبس. ولو بدأت العد من ١ بدل ٠، عدد المرات بيقل واحد."
          },
          {
            "id": "g10p-5-s6-b2",
            "kind": "code",
            "code": "for (let i = 0; i < 3; i++)\n{\n    console.log(\"Red lorry, yellow lorry\");\n}",
            "output": "Red lorry, yellow lorry\nRed lorry, yellow lorry\nRed lorry, yellow lorry",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-5-s6-b3",
            "kind": "callout",
            "tone": "info",
            "text": "مقارنة: `i < 3` بتكرر ٣ مرات (٠، ١، ٢). `i < 100` بتكرر ١٠٠ مرة. الرقم هو اللي بيحدد عدد المرات."
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-6",
    "number": 6,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الدوال",
    "subtitle": "الدالة إيه؟ · القيمة العظمى والصغرى · شكل الدالة · اقطع الكسر: Math.floor",
    "sections": [
      {
        "id": "g10p-6-section-1",
        "title": "الدالة إيه؟",
        "blocks": [
          {
            "id": "g10p-6-s1-b1",
            "kind": "paragraph",
            "text": "الدالة مجموعة أوامر ليها اسم، بنستخدمها لما نكتب اسمها. فيه دوال جاهزة في اللغة بتوفر علينا شغل كبير، زي دالة التقريب للأقرب."
          },
          {
            "id": "g10p-6-s1-b2",
            "kind": "code",
            "code": "console.log(Math.round(9.6));",
            "output": "10",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-6-s1-b3",
            "kind": "code",
            "code": "console.log(Math.round(9.2));",
            "output": "9",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-6-section-2",
        "title": "القيمة العظمى والصغرى",
        "blocks": [
          {
            "id": "g10p-6-s2-b1",
            "kind": "paragraph",
            "text": "دالة `Math.max` بترجع أكبر قيمة، و `Math.min` بترجع أصغر قيمة، وبتاخد أكتر من قيمة بين الأقواس."
          },
          {
            "id": "g10p-6-s2-b2",
            "kind": "code",
            "code": "console.log(Math.max(5,10,50));\nconsole.log(Math.min(5,10));",
            "output": "50\n5",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-6-s2-b3",
            "kind": "callout",
            "tone": "info",
            "text": "مصطلحات: القيم اللي بتتحط بين الأقواس اسمها المعاملات، والنتيجة اللي الدالة بترجعها اسمها قيمة الإرجاع."
          }
        ]
      },
      {
        "id": "g10p-6-section-3",
        "title": "شكل الدالة",
        "blocks": [
          {
            "id": "g10p-6-s3-b1",
            "kind": "paragraph",
            "text": "لو مفيش دالة جاهزة تعمل اللي انت عايزه، بتكتبها بنفسك بالشكل ده: كلمة `function` وبعدها اسم الدالة، وبعدها المعاملات، وبعدها الأوامر اللي بتنتهي بـ `return` عشان ترجع النتيجة."
          },
          {
            "id": "g10p-6-s3-b2",
            "kind": "code",
            "code": "function split3(total)\n{\n    let result = total / 3;\n    return result;\n}\nconsole.log(split3(2800));",
            "output": "933.3333333333334",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-6-s3-b3",
            "kind": "table",
            "headers": [
              "الجزء",
              "معناه"
            ],
            "rows": [
              [
                "function",
                "بداية تعريف دالة جديدة"
              ],
              [
                "split3",
                "اسم الدالة"
              ],
              [
                "(total)",
                "المعامل: القيمة اللي بتدخل الدالة"
              ],
              [
                "return result;",
                "القيمة اللي الدالة بترجعها"
              ]
            ]
          },
          {
            "id": "g10p-6-s3-b4",
            "kind": "callout",
            "tone": "success",
            "text": "نقط مهمة في الاسم: اسم الدالة زي اسم المتغير، بيتكتب بحروف إنجليزي من غير مسافات، وبيبدأ بحرف، والأفضل يكون معناه واضح من اسمه."
          }
        ]
      },
      {
        "id": "g10p-6-section-4",
        "title": "اقطع الكسر: Math.floor",
        "blocks": [
          {
            "id": "g10p-6-s4-b1",
            "kind": "paragraph",
            "text": "دالة `Math.round` بتقرب لأقرب عدد صحيح، لكن `Math.floor` بتشيل الجزء العشري خالص وتاخد العدد الصحيح الأقل."
          },
          {
            "id": "g10p-6-s4-b2",
            "kind": "code",
            "code": "console.log(Math.round(10.5));\nconsole.log(Math.floor(10.5));",
            "output": "11\n10",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-6-section-5",
        "title": "قيمة عشوائية: Math.random",
        "blocks": [
          {
            "id": "g10p-6-s5-b1",
            "kind": "paragraph",
            "text": "دالة `Math.random()` بترجع رقم عشوائي بين 0 و 1، ومفيدة في القرارات العشوائية."
          },
          {
            "id": "g10p-6-s5-b2",
            "kind": "code",
            "code": "if (Math.random() >= 0.5)\n{\n    console.log(\"Lucky today\");\n} else {\n    console.log(\"Unlucky today\");\n}",
            "output": "Lucky today / Unlucky today (عشوائي)",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-6-s5-b3",
            "kind": "callout",
            "tone": "success",
            "text": "عايز رقم عشوائي أكبر؟ اضرب الناتج في 10، ولو عايز عدد صحيح حط الدالة جوه `Math.floor`: `Math.floor(Math.random() * 10)`"
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-7",
    "number": 7,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "الأنواع والمصفوفة",
    "subtitle": "نص ولا رقم؟ · أعرف النوع: typeof · === بدل == · التحويل بين الأنواع",
    "sections": [
      {
        "id": "g10p-7-section-1",
        "title": "نص ولا رقم؟",
        "blocks": [
          {
            "id": "g10p-7-s1-b1",
            "kind": "paragraph",
            "text": "القيمة اللي بين علامتي تنصيص دي نص حتى لو جواها أرقام. والقيمة من غير تنصيص دي رقم. والفرق بينهم بيغير نتيجة البرنامج."
          },
          {
            "id": "g10p-7-s1-b2",
            "kind": "code",
            "code": "console.log(\"1+1\");\nconsole.log(1+1);",
            "output": "1+1\n2",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s1-b3",
            "kind": "code",
            "code": "let fee = 1000;\nif (fee == 1000) {console.log(\"50 codycoins off\");}",
            "output": "50 codycoins off",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s1-b4",
            "kind": "code",
            "code": "let fee = \"1000 codycoins\";\nif (fee == \"1000 codycoins\") {console.log(\"50 codycoins off\");}",
            "output": "50 codycoins off",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-7-section-2",
        "title": "أعرف النوع: typeof",
        "blocks": [
          {
            "id": "g10p-7-s2-b1",
            "kind": "paragraph",
            "text": "لو مش متأكد النوع إيه، استخدم `typeof`. والكمبيوتر هيقولك."
          },
          {
            "id": "g10p-7-s2-b2",
            "kind": "code",
            "code": "console.log(typeof 500);\nconsole.log(typeof \"500 codycoins\");",
            "output": "number\nstring",
            "outputLabel": "الناتج"
          }
        ]
      },
      {
        "id": "g10p-7-section-3",
        "title": "=== بدل ==",
        "blocks": [
          {
            "id": "g10p-7-s3-b1",
            "kind": "paragraph",
            "text": "عشان تتأكد إن القيمة والنوع زي بعض، بنستخدم `===` بتلات علامات يساوي."
          },
          {
            "id": "g10p-7-s3-b2",
            "kind": "table",
            "headers": [
              "المقارنة",
              "بتسأل عن"
            ],
            "rows": [
              [
                "1 == \"1\"",
                "القيمة بس"
              ],
              [
                "1 === 1",
                "القيمة والنوع"
              ],
              [
                "1 === \"1\"",
                "غلط لأن النوع مختلف"
              ]
            ]
          }
        ]
      },
      {
        "id": "g10p-7-section-4",
        "title": "التحويل بين الأنواع",
        "blocks": [
          {
            "id": "g10p-7-s4-b1",
            "kind": "paragraph",
            "text": "لو عندك نص وعايز تحوله لرقم، استخدم `Number()`، ولو عندك رقم وعايزه نص، استخدم `String()`."
          },
          {
            "id": "g10p-7-s4-b2",
            "kind": "code",
            "code": "console.log(Number(\"100\"));\nconsole.log(String(100));",
            "output": "100\n100",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s4-b3",
            "kind": "callout",
            "tone": "info",
            "text": "خد بالك: `Number(\"100\")` بترجع رقم، و `String(100)` بترجع نص. الناتج شكله واحد على الشاشة لكن النوع مختلف."
          }
        ]
      },
      {
        "id": "g10p-7-section-5",
        "title": "بدل ما تعمل متغير لكل قيمة",
        "blocks": [
          {
            "id": "g10p-7-s5-b1",
            "kind": "paragraph",
            "text": "لو عندك سبع درجات حرارة، مش منطقي تعمل سبع متغيرات. بنحطهم كلهم في مصفوفة واحدة بين أقواس مربعة، وبين كل قيمة والتانية فاصلة."
          },
          {
            "id": "g10p-7-s5-b2",
            "kind": "code",
            "code": "let tempList = [36, 36, 26, 27, 28, 33, 36];",
            "output": "",
            "outputLabel": null
          }
        ]
      },
      {
        "id": "g10p-7-section-6",
        "title": "استخراج قيمة من المصفوفة",
        "blocks": [
          {
            "id": "g10p-7-s6-b1",
            "kind": "paragraph",
            "text": "كل قيمة ليها رقم، والعد بيبدأ من صفر مش واحد. أول قيمة رقمها 0، والتانية رقمها 1، وهكذا."
          },
          {
            "id": "g10p-7-s6-b2",
            "kind": "table",
            "headers": [
              "القيمة",
              "36",
              "36",
              "26",
              "27",
              "28",
              "33",
              "36"
            ],
            "rows": [
              [
                "رقمها",
                "0",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6"
              ]
            ]
          },
          {
            "id": "g10p-7-s6-b3",
            "kind": "code",
            "code": "console.log(tempList[4]);",
            "output": "28",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s6-b4",
            "kind": "code",
            "code": "console.log(tempList.length);",
            "output": "7",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s6-b5",
            "kind": "callout",
            "tone": "success",
            "text": "length: بتقولك المصفوفة فيها كام قيمة، مفيدة لما تلف على كل القيم."
          }
        ]
      },
      {
        "id": "g10p-7-section-7",
        "title": "نلف على كل القيم",
        "blocks": [
          {
            "id": "g10p-7-s7-b1",
            "kind": "paragraph",
            "text": "أقوى استخدام للمصفوفة إنك تلف عليها بـ `for` وتحسب حاجة من كل القيم، زي المجموع أو المتوسط."
          },
          {
            "id": "g10p-7-s7-b2",
            "kind": "code",
            "code": "let tempList = [36, 36, 26, 27, 28, 33, 36];\nlet total = 0;\nfor (let i = 0; i < 7; i++)\n{\n    total = total + tempList[i];\n}\nconsole.log(total);\nconsole.log(total / 7);",
            "output": "222\n31.714285714285715",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-7-s7-b3",
            "kind": "callout",
            "tone": "warning",
            "text": "خد بالك من حدود التكرار: المصفوفة فيها 7 قيم بأرقام من 0 لـ 6، فالتكرار بيمشي `i < 7`. لو زودت الرقم هتقرأ قيمة مش موجودة."
          },
          {
            "id": "g10p-7-s7-b4",
            "kind": "callout",
            "tone": "summary",
            "text": "خلاصة الدرس: النص بين تنصيص والرقم من غير، و `typeof` بيوريك النوع، و `===` بتقارن النوع والقيمة، و `Number/String` بتحول بينهم، والمصفوفة بتجمع القيم وبتقرأ منها برقم يبدأ من صفر."
          }
        ]
      }
    ]
  },
  {
    "id": "g10p-8",
    "number": 8,
    "month": 1,
    "phase": 1,
    "kind": "core",
    "title": "باقي المنهج — HTML وCSS",
    "subtitle": "هيكل الصفحة: HTML · شكل الصفحة: CSS",
    "sections": [
      {
        "id": "g10p-8-section-1",
        "title": "هيكل الصفحة: HTML",
        "blocks": [
          {
            "id": "g10p-8-s1-b1",
            "kind": "paragraph",
            "text": "الصفحة بتتبني بوسوم (Tags)، كل وسم بيفتح وبيتقفل، وبينهم المحتوى. العناوين بوسوم `<h1>` لأكبر عنوان لحد `<h6>`، والفقرة `<p>`، والسطر الجديد `<br>`."
          },
          {
            "id": "g10p-8-s1-b2",
            "kind": "code",
            "code": "<h1>Cody's Notepad</h1>\n<h2>Today's shopping list</h2>\n<p>Bread<br>\n   Ham<br>\n   Cheese</p>",
            "output": "عنوان كبير + عنوان أصغر + 3 سطور",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-8-s1-b3",
            "kind": "callout",
            "tone": "info",
            "text": "القائمة النقاطة بتتكتب بـ `<ul>` وجواها كل عنصر في `<li>`، والصورة بوسم `<img src=\"curry.png\">`، والتعليق في HTML بيتكتب بين `<!-- -->`."
          }
        ]
      },
      {
        "id": "g10p-8-section-2",
        "title": "شكل الصفحة: CSS",
        "blocks": [
          {
            "id": "g10p-8-s2-b1",
            "kind": "paragraph",
            "text": "CSS بتغير الشكل: لون النص، لون الخلفية، سماكة الخط، وحجمه. بتكتب اسم الوسم وبعده الأوامر بين أقواس متعرجة، والتعليق بين `/* */`."
          },
          {
            "id": "g10p-8-s2-b2",
            "kind": "code",
            "code": "h1 {\n    color: red;\n}\np {\n    font-weight: bold;\n}",
            "output": "العنوان أحمر • الفقرة عريضة",
            "outputLabel": "الناتج"
          },
          {
            "id": "g10p-8-s2-b3",
            "kind": "callout",
            "tone": "success",
            "text": "الفئة (class): لو عايز نفس الوسم ياخد شكلين مختلفين، بتدي كل واحد فئة باسمها: `<p class=\"sea\">` وفي CSS بتكتب `.sea{ color: blue; }`"
          }
        ]
      }
    ]
  }
];

export const allGrade10PlatformLessons = grade10PlatformLessons;

export const GRADE10_PLATFORM_LESSON_COUNT = grade10PlatformLessons.length;
