// بنك أسئلة منهج المنصة — 184 سؤالًا تفاعليًا من ملف أسئلة جافاسكربت المرفق.
//
// Grouped by lesson: 24 questions for each of lessons 1–7 and 16 for lesson 8.
// Every item keeps the four options, the recorded answer letter/index and the
// source explanation verbatim. Questions are locked inside the platform track
// until all 8 platform lessons are completed.

export type Grade10PlatformQuestion = {
  id: string;
  order: number;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  questionNumber: number;
  question: string;
  options: string[];
  /** Index of the correct option in options. */
  answer: number;
  answerText: string;
  explanation: string;
};

export type Grade10PlatformQuestionGroup = {
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  questions: Grade10PlatformQuestion[];
};

export const grade10PlatformQuestionGroups: Grade10PlatformQuestionGroup[] = [
  {
    "lessonId": "g10p-1",
    "lessonNumber": 1,
    "lessonTitle": "مقدمة",
    "questions": [
      {
        "id": "g10p-1-q01",
        "order": 1,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 1,
        "question": "ما المقصود بالبرمجة؟",
        "options": [
          "تشغيل الكمبيوتر وتصليحه",
          "إعطاء تعليمات للكمبيوتر بلغة يفهمها",
          "تصميم شكل الشاشة فقط",
          "كتابة ملاحظات بلغة عادية داخل البرنامج"
        ],
        "answer": 1,
        "answerText": "إعطاء تعليمات للكمبيوتر بلغة يفهمها",
        "explanation": "البرمجة هي إعطاء تعليمات للكمبيوتر بكلمات ورموز من لغة برمجة، مثل أوامر تحريك الروبوت."
      },
      {
        "id": "g10p-1-q02",
        "order": 2,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 2,
        "question": "مجموعة التعليمات التي نكتبها للكمبيوتر بلغة البرمجة تُسمى...",
        "options": [
          "ملفًا",
          "لغة برمجة",
          "برنامجًا",
          "وحدة تحكم"
        ],
        "answer": 2,
        "answerText": "برنامجًا",
        "explanation": "لغة البرمجة هي وسيلة كتابة التعليمات، ومجموعة التعليمات نفسها هي البرنامج."
      },
      {
        "id": "g10p-1-q03",
        "order": 3,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 3,
        "question": "أي عبارة صحيحة عن لغات البرمجة في العالم؟",
        "options": [
          "يوجد أكثر من 100 لغة، ولكل لغة مجال تتميز فيه، لذلك نستخدم مزيجًا منها",
          "توجد ثلاث لغات فقط في العالم كله",
          "كل اللغات تؤدي العمل نفسه تمامًا فلا حاجة لأكثر من لغة",
          "JavaScript هي اللغة الوحيدة المستخدمة في كل المجالات"
        ],
        "answer": 0,
        "answerText": "يوجد أكثر من 100 لغة، ولكل لغة مجال تتميز فيه، لذلك نستخدم مزيجًا منها",
        "explanation": "في العالم أكثر من 100 لغة برمجة، ولكل لغة مجال تتميز فيه؛ وفي هذا المنهج نتعلم HTML وCSS وJavaScript."
      },
      {
        "id": "g10p-1-q04",
        "order": 4,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 4,
        "question": "أي اختيار يطابق دور كل لغة من لغات المنهج الثلاث؟",
        "options": [
          "HTML للشكل، وCSS للسلوك، وJavaScript للهيكل",
          "HTML للسلوك، وCSS للهيكل، وJavaScript للشكل",
          "HTML وCSS وJavaScript كلها مسؤولة عن الألوان فقط",
          "HTML للهيكل، وCSS للشكل، وJavaScript للسلوك"
        ],
        "answer": 3,
        "answerText": "HTML للهيكل، وCSS للشكل، وJavaScript للسلوك",
        "explanation": "HTML لعناصر الصفحة وهيكلها، وCSS للألوان والخطوط ومكان كل عنصر، وJavaScript لجعل الصفحة ترد وتتحرك وتتخذ قرارًا."
      },
      {
        "id": "g10p-1-q05",
        "order": 5,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 5,
        "question": "أين نكتب البرنامج، وأين تظهر نتيجته بعد التشغيل؟",
        "options": [
          "نكتب في وحدة التحكم، وتظهر النتيجة في المحرر",
          "نكتب وتظهر النتيجة في المحرر نفسه",
          "نكتب في المحرر، وتظهر النتيجة في وحدة التحكم",
          "نكتب في المتصفح، وتظهر النتيجة في المفكرة"
        ],
        "answer": 2,
        "answerText": "نكتب في المحرر، وتظهر النتيجة في وحدة التحكم",
        "explanation": "المحرر هو الشاشة التي نكتب فيها الكود، وبعد تشغيله تظهر النتيجة في وحدة التحكم."
      },
      {
        "id": "g10p-1-q06",
        "order": 6,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 6,
        "question": "ما الناتج الذي سيظهر في وحدة التحكم؟\n```\nconsole.log(\"Good morning\");\nconsole.log(\"Good evening\");\n```",
        "options": [
          "Good evening ثم Good morning",
          "Good morning ثم Good evening",
          "Good morning Good evening في سطر واحد",
          "لن يظهر شيء لأن النص لا يُطبع"
        ],
        "answer": 1,
        "answerText": "Good morning ثم Good evening",
        "explanation": "أمر console.log يطبع ما بين القوسين، ويُنفذ الكود سطرًا بعد سطر، فيظهر النصان بالترتيب نفسه."
      },
      {
        "id": "g10p-1-q07",
        "order": 7,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 7,
        "question": "ما الذي سيحدث عند تشغيل هذا السطر؟\n```\nconsole.log(Good luck);\n```",
        "options": [
          "سيطبع Good luck",
          "سيطبع Good فقط",
          "سيطبع luck فقط",
          "سيظهر خطأ لأن النص غير موضوع بين علامتي تنصيص"
        ],
        "answer": 3,
        "answerText": "سيظهر خطأ لأن النص غير موضوع بين علامتي تنصيص",
        "explanation": "النص يجب أن يكون بين علامتي تنصيص؛ ونسيانهما أشهر خطأ، وبدونهما لا يفهم الكمبيوتر الكلمتين نصًا فيظهر خطأ ولا يُطبع شيء."
      },
      {
        "id": "g10p-1-q08",
        "order": 8,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 8,
        "question": "أي سطر يطبع كلمة Hello في وحدة التحكم بطريقة صحيحة؟",
        "options": [
          "console.log(\"Hello\");",
          "Console.log(\"Hello\");",
          "console.log(\"Hello\";",
          "console.log(Hello);"
        ],
        "answer": 0,
        "answerText": "console.log(\"Hello\");",
        "explanation": "يُكتب console.log بحروف صغيرة، ويوضع النص بين علامتي تنصيص داخل قوسين مغلقين، وينتهي الأمر بفاصلة منقوطة."
      },
      {
        "id": "g10p-1-q09",
        "order": 9,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 9,
        "question": "ما وظيفة الفاصلة المنقوطة ; في نهاية الأمر؟",
        "options": [
          "تحويل النص إلى تعليق",
          "إنهاء الجملة أو الأمر، مثل النقطة في نهاية الكلام",
          "طباعة النص في وحدة التحكم",
          "فتح قوس جديد للأمر التالي"
        ],
        "answer": 1,
        "answerText": "إنهاء الجملة أو الأمر، مثل النقطة في نهاية الكلام",
        "explanation": "الفاصلة المنقوطة تعني نهاية الأمر، والقاعدة في الملزمة أن نضعها في آخر كل أمر ولا نهملها."
      },
      {
        "id": "g10p-1-q10",
        "order": 10,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 10,
        "question": "ما الناتج الذي سيظهر عند تشغيل هذا الكود؟\n```\n//When executed, the text is output to the console.\nconsole.log(\"Hello\");\n```",
        "options": [
          "When executed, the text is output to the console. ثم Hello",
          "Hello ثم When executed, the text is output to the console.",
          "لن يظهر شيء",
          "Hello فقط"
        ],
        "answer": 3,
        "answerText": "Hello فقط",
        "explanation": "السطر الذي يبدأ بـ // تعليق يشرح الكود لمن يقرأه ولا يُنفذ، لذلك يُطبع Hello فقط."
      },
      {
        "id": "g10p-1-q11",
        "order": 11,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 11,
        "question": "ما الناتج الذي سيظهر عند تشغيل هذا الكود؟\n```\nconsole.log(\"Eggs\");\n//console.log(\"Apple\");\nconsole.log(\"Milk\");\n```",
        "options": [
          "Eggs ثم Apple ثم Milk",
          "Apple فقط",
          "Eggs ثم Milk",
          "Milk ثم Eggs"
        ],
        "answer": 2,
        "answerText": "Eggs ثم Milk",
        "explanation": "وضع // قبل سطر فيه كود يوقفه مؤقتًا عن التنفيذ، وهو ما تسميه الملزمة «تعليقًا خارج البرنامج»، فلا يُطبع Apple."
      },
      {
        "id": "g10p-1-q12",
        "order": 12,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 12,
        "question": "أي برنامج يبدأ بتعليق يشرح الكود، ثم يطبع الاسم Sara؟",
        "options": [
          "//Print my name\nconsole.log(\"Sara\");",
          "Print my name\nconsole.log(\"Sara\");",
          "console.log(\"//Print my name\");\nconsole.log(\"Sara\");",
          "//console.log(\"Sara\");"
        ],
        "answer": 0,
        "answerText": "//Print my name\nconsole.log(\"Sara\");",
        "explanation": "التعليق يبدأ بـ // فلا يُنفذ ولا يسبب خطأ، ثم يطبع أمر console.log الاسم الموضوع بين علامتي تنصيص."
      },
      {
        "id": "g10p-1-q13",
        "order": 13,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 13,
        "question": "طالب كتب تعليمات تجعل روبوتًا يتقدم ثم يدور، فنفّذ الروبوت الحركتين. ما الوصف الأدق لما كتبه الطالب؟",
        "options": [
          "لغة برمجة جديدة اخترعها الطالب",
          "تعليق يشرح حركة الروبوت",
          "برنامج مكوّن من تعليمات مكتوبة بلغة برمجة",
          "وحدة تحكم تعرض نتيجة الحركة"
        ],
        "answer": 2,
        "answerText": "برنامج مكوّن من تعليمات مكتوبة بلغة برمجة",
        "explanation": "مجموعة التعليمات التي نعطيها للكمبيوتر بلغة البرمجة هي البرنامج، مثل أوامر تحريك الروبوت."
      },
      {
        "id": "g10p-1-q14",
        "order": 14,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 14,
        "question": "ما ترتيب الناتج عند تشغيل هذا الكود؟\n```\nconsole.log(\"Third\");\nconsole.log(\"First\");\nconsole.log(\"Second\");\n```",
        "options": [
          "Third ثم First ثم Second",
          "First ثم Second ثم Third",
          "Second ثم Third ثم First",
          "Third First Second في سطر واحد"
        ],
        "answer": 0,
        "answerText": "Third ثم First ثم Second",
        "explanation": "الكود يُنفذ سطرًا بعد سطر من الأعلى إلى الأسفل، فتظهر النصوص بترتيب أوامر الطباعة نفسه لا بمعنى الكلمات."
      },
      {
        "id": "g10p-1-q15",
        "order": 15,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 15,
        "question": "أين الخطأ في هذا السطر؟\n```\nconsole.log(\"Welcome\";\n```",
        "options": [
          "كلمة console مكتوبة بحروف صغيرة",
          "النص موضوع بين علامتي تنصيص",
          "الفاصلة المنقوطة موجودة في نهاية السطر",
          "قوس الإغلاق ) مفقود قبل الفاصلة المنقوطة"
        ],
        "answer": 3,
        "answerText": "قوس الإغلاق ) مفقود قبل الفاصلة المنقوطة",
        "explanation": "أمر console.log يحتاج قوس إغلاق ) بعد النص، ثم الفاصلة المنقوطة في النهاية."
      },
      {
        "id": "g10p-1-q16",
        "order": 16,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 16,
        "question": "أي كود يطبع سطرين: Start في السطر الأول وFinish في السطر الثاني؟",
        "options": [
          "console.log(Start);\nconsole.log(Finish);",
          "console.log(\"Start\");\nconsole.log(\"Finish\");",
          "Console.log(\"Start\");\nConsole.log(\"Finish\");",
          "console.log(\"Start\");\nconsole.log(\"Finish\";"
        ],
        "answer": 1,
        "answerText": "console.log(\"Start\");\nconsole.log(\"Finish\");",
        "explanation": "كل نص يوضع بين علامتي تنصيص داخل console.log بحروف صغيرة، مع قوس إغلاق وفاصلة منقوطة لكل أمر."
      },
      {
        "id": "g10p-1-q17",
        "order": 17,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 17,
        "question": "لماذا تسبب ملاحظة مكتوبة بلغة عادية داخل البرنامج خطأ إذا لم تبدأ بـ //؟",
        "options": [
          "لأن الملاحظات لا تُكتب إلا في وحدة التحكم",
          "لأن الكمبيوتر يفهم لغة البرمجة، فلا يميز الملاحظة العادية من التعليمات",
          "لأن كل سطر في البرنامج يجب أن يطبع نصًا",
          "لأن علامتي التنصيص ممنوعتان في التعليقات"
        ],
        "answer": 1,
        "answerText": "لأن الكمبيوتر يفهم لغة البرمجة، فلا يميز الملاحظة العادية من التعليمات",
        "explanation": "التعليق يبدأ بـ // حتى يعرف الكمبيوتر أن السطر شرح لمن يقرأ الكود وليس أمرًا للتنفيذ."
      },
      {
        "id": "g10p-1-q18",
        "order": 18,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 18,
        "question": "صفحة فيها عنوان وصورة، وألوانها وخطوطها مرتبة، وعند الضغط على زر فيها تظهر رسالة. أي جزء يمثل دور JavaScript؟",
        "options": [
          "وجود العنوان والصورة في الصفحة",
          "ألوان الصفحة وخطوطها",
          "مكان كل عنصر في الصفحة",
          "رد الصفحة بظهور رسالة عند الضغط على الزر"
        ],
        "answer": 3,
        "answerText": "رد الصفحة بظهور رسالة عند الضغط على الزر",
        "explanation": "HTML للهيكل والعناصر، وCSS للشكل والألوان والخطوط والأماكن، وJavaScript للسلوك: أن ترد الصفحة وتتحرك وتتخذ قرارًا."
      },
      {
        "id": "g10p-1-q19",
        "order": 19,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 19,
        "question": "ما الذي سيحدث عند تشغيل هذا الكود؟\n```\nconsole.log(\"Hello\");\nconsole.log(Hello);\n```",
        "options": [
          "سيُطبع Hello مرة، ثم يظهر خطأ في السطر الثاني",
          "سيُطبع Hello مرتين من دون خطأ",
          "لن يُطبع شيء لأن الخطأ في أي سطر يلغي البرنامج كله قبل التنفيذ",
          "سيُطبع Hello في السطر الثاني فقط"
        ],
        "answer": 0,
        "answerText": "سيُطبع Hello مرة، ثم يظهر خطأ في السطر الثاني",
        "explanation": "السطر الأول صحيح فيُطبع Hello، أما الثاني فالنص فيه بلا علامتي تنصيص فيظهر خطأ عند الوصول إليه."
      },
      {
        "id": "g10p-1-q20",
        "order": 20,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 20,
        "question": "في هذا الكود سطران متوقفان بالتعليق. ما الذي سيظهر فعلًا في وحدة التحكم؟\n```\n//console.log(\"Red\");\nconsole.log(\"Blue\");\n//console.log(\"Green\");\nconsole.log(\"Yellow\");\n```",
        "options": [
          "Red ثم Blue ثم Green ثم Yellow",
          "Blue ثم Green",
          "Blue ثم Yellow",
          "Yellow ثم Blue"
        ],
        "answer": 2,
        "answerText": "Blue ثم Yellow",
        "explanation": "السطران اللذان يبدآن بـ // متوقفان عن التنفيذ، فيُطبع Blue ثم Yellow فقط."
      },
      {
        "id": "g10p-1-q21",
        "order": 21,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 21,
        "question": "أي سطر مكتوب بالصورة الصحيحة كاملة لطباعة كلمة Ready؟",
        "options": [
          "console.Log(\"Ready\");",
          "console.log(\"Ready\";",
          "console.log(\"Ready\");",
          "console.log(Ready\");"
        ],
        "answer": 2,
        "answerText": "console.log(\"Ready\");",
        "explanation": "الصورة الصحيحة: console.log بحروف صغيرة، والنص بين علامتي تنصيص، وقوس إغلاق، وفاصلة منقوطة في النهاية."
      },
      {
        "id": "g10p-1-q22",
        "order": 22,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 22,
        "question": "غيّر طالب النص المكتوب في المحرر، لكنه لم يشغّل الكود بعد. ما المتوقع في وحدة التحكم؟",
        "options": [
          "تبقى النتيجة السابقة حتى يشغّل الكود فتظهر النتيجة الجديدة",
          "تتغير النتيجة فورًا بمجرد الكتابة في المحرر",
          "ينتقل الكود نفسه إلى وحدة التحكم",
          "تختفي وحدة التحكم لأن المحرر تغيّر"
        ],
        "answer": 0,
        "answerText": "تبقى النتيجة السابقة حتى يشغّل الكود فتظهر النتيجة الجديدة",
        "explanation": "نكتب في المحرر ثم نشغّل الكود، وبعد التشغيل تظهر النتيجة في وحدة التحكم."
      },
      {
        "id": "g10p-1-q23",
        "order": 23,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 23,
        "question": "ما الناتج عند تشغيل هذا الكود؟\n```\n//Print the school name\nconsole.log(\"School\");\n//console.log(\"Class\");\n```",
        "options": [
          "Print the school name ثم School ثم Class",
          "School فقط",
          "School ثم Class",
          "Class فقط"
        ],
        "answer": 1,
        "answerText": "School فقط",
        "explanation": "السطر الأول تعليق يشرح الكود، والسطر الأخير كود متوقف بـ //، فلا يُنفذ إلا أمر طباعة School."
      },
      {
        "id": "g10p-1-q24",
        "order": 24,
        "lessonId": "g10p-1",
        "lessonNumber": 1,
        "lessonTitle": "مقدمة",
        "questionNumber": 24,
        "question": "ماذا تُسمى عملية طباعة ما بين قوسي console.log في وحدة التحكم؟",
        "options": [
          "تعليق",
          "إسناد",
          "تشغيل المحرر",
          "إخراج"
        ],
        "answer": 3,
        "answerText": "إخراج",
        "explanation": "أمر console.log يطبع ما بين القوسين في وحدة التحكم، وهذه العملية اسمها في البرمجة إخراج."
      }
    ]
  },
  {
    "lessonId": "g10p-2",
    "lessonNumber": 2,
    "lessonTitle": "الحسابات والنصوص",
    "questions": [
      {
        "id": "g10p-2-q01",
        "order": 25,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 1,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(1+1);\n```",
        "options": [
          "1+1",
          "11",
          "2",
          "خطأ"
        ],
        "answer": 2,
        "answerText": "2",
        "explanation": "من دون علامتي تنصيص يحسب الكمبيوتر العملية داخل console.log ويطبع الناتج 2."
      },
      {
        "id": "g10p-2-q02",
        "order": 26,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 2,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(\"1+1\");\n```",
        "options": [
          "1+1",
          "2",
          "11",
          "خطأ"
        ],
        "answer": 0,
        "answerText": "1+1",
        "explanation": "ما بين علامتي التنصيص نص يُعرض كما هو من دون حساب، فيظهر 1+1."
      },
      {
        "id": "g10p-2-q03",
        "order": 27,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 3,
        "question": "ما المعاملان الصحيحان للضرب والقسمة في البرمجة؟",
        "options": [
          "x للضرب و÷ للقسمة",
          "* للضرب و÷ للقسمة",
          "x للضرب و/ للقسمة",
          "* للضرب و/ للقسمة"
        ],
        "answer": 3,
        "answerText": "* للضرب و/ للقسمة",
        "explanation": "رموز العمليات الأربع هي + و- و* و/؛ فالضرب بـ * لا x، والقسمة بـ / لا ÷."
      },
      {
        "id": "g10p-2-q04",
        "order": 28,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 4,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(1400+3600);\n```",
        "options": [
          "500",
          "5000",
          "14003600",
          "خطأ لأن الأرقام كبيرة"
        ],
        "answer": 1,
        "answerText": "5000",
        "explanation": "بالبرمجة يمكن إجراء حسابات بأرقام كبيرة، ومجموع 1400 و3600 هو 5000."
      },
      {
        "id": "g10p-2-q05",
        "order": 29,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 5,
        "question": "ما الناتج الذي سيظهر عند تشغيل هذا الكود؟\n```\nconsole.log(100-50);\nconsole.log(10/2);\n```",
        "options": [
          "50 ثم 5",
          "150 ثم 20",
          "50 ثم 20",
          "5 ثم 50"
        ],
        "answer": 0,
        "answerText": "50 ثم 5",
        "explanation": "السطر الأول طرح: 100-50=50، والسطر الثاني قسمة: 10/2=5، ويظهران بالترتيب."
      },
      {
        "id": "g10p-2-q06",
        "order": 30,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 6,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(6*7);\n```",
        "options": [
          "13",
          "67",
          "42",
          "خطأ"
        ],
        "answer": 2,
        "answerText": "42",
        "explanation": "الرمز * يعني الضرب، وحاصل ضرب 6 في 7 هو 42."
      },
      {
        "id": "g10p-2-q07",
        "order": 31,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 7,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(\"Set of 2 coffees \" + (250 * 2) + \" codycoins\");\n```",
        "options": [
          "Set of 2 coffees 250 * 2 codycoins",
          "Set of 2 coffees 500 codycoins",
          "Set of 2 coffees250500codycoins",
          "خطأ لأن النص لا يلتصق برقم"
        ],
        "answer": 1,
        "answerText": "Set of 2 coffees 500 codycoins",
        "explanation": "تُحسب الصيغة بين القوسين أولًا: 250*2=500، ثم تلزق علامة + النص بالناتج وبالنص الأخير في سطر واحد."
      },
      {
        "id": "g10p-2-q08",
        "order": 32,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 8,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(\"Good \" + \"morning\");\n```",
        "options": [
          "Goodmorning",
          "Good + morning",
          "خطأ لأن + للجمع الحسابي فقط",
          "Good morning"
        ],
        "answer": 3,
        "answerText": "Good morning",
        "explanation": "علامة + تلزق النصوص أيضًا، والمسافة الموجودة في نهاية النص الأول تظهر بين الكلمتين."
      },
      {
        "id": "g10p-2-q09",
        "order": 33,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 9,
        "question": "أي سطر يعرض Total 350 بحيث يحسب الكمبيوتر 200+150 بنفسه؟",
        "options": [
          "console.log(\"Total \" + \"200+150\");",
          "console.log(Total + (200+150));",
          "console.log(\"Total \" + (200+150));",
          "console.log(\"Total 200+150\");"
        ],
        "answer": 2,
        "answerText": "console.log(\"Total \" + (200+150));",
        "explanation": "النص بين علامتي تنصيص، والصيغة الحسابية بين قوسين من دون تنصيص، وتلزقهما علامة + فيظهر Total 350."
      },
      {
        "id": "g10p-2-q10",
        "order": 34,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 10,
        "question": "ما الذي سيحدث عند تشغيل هذا السطر؟\n```\nconsole.log(5 x 5);\n```",
        "options": [
          "سيظهر خطأ لأن رمز الضرب الصحيح هو *",
          "سيطبع 25",
          "سيطبع 5 x 5",
          "سيطبع 55"
        ],
        "answer": 0,
        "answerText": "سيظهر خطأ لأن رمز الضرب الصحيح هو *",
        "explanation": "كتابة x بدل * من الأخطاء الشائعة في الحساب، فلا يفهمها الكمبيوتر عملية ضرب ويظهر خطأ."
      },
      {
        "id": "g10p-2-q11",
        "order": 35,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 11,
        "question": "ما ناتج هذا السطر؟\n```\nconsole.log(\"Total \" + \"200+150\");\n```",
        "options": [
          "Total 350",
          "350",
          "خطأ",
          "Total 200+150"
        ],
        "answer": 3,
        "answerText": "Total 200+150",
        "explanation": "وضع علامتي التنصيص حول الصيغة الحسابية يجعلها نصًا يُعرض كما هو، فلا تُحسب؛ ولحسابها تُكتب بين قوسين من دون تنصيص."
      },
      {
        "id": "g10p-2-q12",
        "order": 36,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 12,
        "question": "أي سطر هو التصحيح الصحيح للسطر console.log(Total + 200+150); ليعرض Total 350؟",
        "options": [
          "console.log(\"Total\" + 200 + 150);",
          "console.log(\"Total \" + (200+150));",
          "console.log(Total + (200+150));",
          "console.log(\"Total \" + \"(200+150)\");"
        ],
        "answer": 1,
        "answerText": "console.log(\"Total \" + (200+150));",
        "explanation": "كلمة Total نص فتحتاج علامتي تنصيص ومسافة بعدها، والصيغة 200+150 توضع بين قوسين من دون تنصيص لتُحسب ثم تُلزق بالنص."
      },
      {
        "id": "g10p-2-q13",
        "order": 37,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 13,
        "question": "ما الناتج عند تشغيل هذا الكود؟\n```\nconsole.log(20-5);\nconsole.log(4*3);\nconsole.log(18/3);\n```",
        "options": [
          "25 ثم 7 ثم 15",
          "15 ثم 12 ثم 6",
          "15 ثم 12 ثم 21",
          "20-5 ثم 4*3 ثم 18/3"
        ],
        "answer": 1,
        "answerText": "15 ثم 12 ثم 6",
        "explanation": "من دون علامتي تنصيص تُحسب العمليات: 20-5=15، و4*3=12، و18/3=6، وتظهر بالترتيب."
      },
      {
        "id": "g10p-2-q14",
        "order": 38,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 14,
        "question": "طالب نسي وضع الأقواس حول 10 + 5 في هذا السطر. ما الذي سيظهر؟\n```\nconsole.log(\"Score \" + 10 + 5);\n```",
        "options": [
          "Score 15",
          "Score 10+5",
          "خطأ لأن النص لا يلتصق برقم",
          "Score 105"
        ],
        "answer": 3,
        "answerText": "Score 105",
        "explanation": "من دون أقواس حول 10+5 تُلزق علامة + النص بالرقم 10 ثم بالرقم 5، فيظهر Score 105؛ ولحساب المجموع أولًا نكتب (10+5)."
      },
      {
        "id": "g10p-2-q15",
        "order": 39,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 15,
        "question": "أي سطر يعرض Two muffins 640 codycoins بحيث يحسب الكمبيوتر 320 * 2 بنفسه؟",
        "options": [
          "console.log(\"Two muffins \" + (320 * 2) + \" codycoins\");",
          "console.log(\"Two muffins \" + \"320 * 2\" + \" codycoins\");",
          "console.log(Two muffins + (320 * 2) + codycoins);",
          "console.log(\"Two muffins \" + (320 x 2) + \" codycoins\");"
        ],
        "answer": 0,
        "answerText": "console.log(\"Two muffins \" + (320 * 2) + \" codycoins\");",
        "explanation": "النصوص بين علامتي تنصيص، والصيغة الحسابية بين قوسين من دون تنصيص وبعلامة * للضرب، وتلزق علامة + الأجزاء."
      },
      {
        "id": "g10p-2-q16",
        "order": 40,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 16,
        "question": "طالب كتب رمز القسمة كما في الرياضيات. ما نتيجة تشغيل سطره؟\n```\nconsole.log(20 ÷ 4);\n```",
        "options": [
          "سيطبع 5",
          "سيطبع 20 ÷ 4",
          "سيظهر خطأ لأن رمز القسمة الصحيح هو /",
          "سيطبع 24"
        ],
        "answer": 2,
        "answerText": "سيظهر خطأ لأن رمز القسمة الصحيح هو /",
        "explanation": "كتابة ÷ بدل / من الأخطاء الشائعة في الحساب؛ رمز القسمة في البرمجة هو /."
      },
      {
        "id": "g10p-2-q17",
        "order": 41,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 17,
        "question": "ما الناتج عند تشغيل هذا الكود؟\n```\nconsole.log(\"7*8\");\nconsole.log(7*8);\n```",
        "options": [
          "56 ثم 56",
          "7*8 ثم 7*8",
          "56 ثم 7*8",
          "7*8 ثم 56"
        ],
        "answer": 3,
        "answerText": "7*8 ثم 56",
        "explanation": "السطر الأول نص بين علامتي تنصيص فيُعرض كما هو، والثاني بلا تنصيص فيحسب الكمبيوتر 7*8 ويطبع 56."
      },
      {
        "id": "g10p-2-q18",
        "order": 42,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 18,
        "question": "دفع طالب 100 مقابل شيء ثمنه 35. أي ناتج يعرضه هذا السطر للباقي؟\n```\nconsole.log(\"Change \" + (100-35));\n```",
        "options": [
          "Change 100-35",
          "Change 65",
          "Change 135",
          "خطأ لأن الطرح لا يلتصق بنص"
        ],
        "answer": 1,
        "answerText": "Change 65",
        "explanation": "تُحسب الصيغة بين القوسين أولًا: 100-35=65، ثم تلزق علامة + النص بالناتج."
      },
      {
        "id": "g10p-2-q19",
        "order": 43,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 19,
        "question": "أي سطر يحسب حاصل ضرب 9 في 4 ويعرض الناتج وحده؟",
        "options": [
          "console.log(\"9*4\");",
          "console.log(9 x 4);",
          "console.log(9*4);",
          "console.log(9/4);"
        ],
        "answer": 2,
        "answerText": "console.log(9*4);",
        "explanation": "الضرب رمزه *، والصيغة بلا علامتي تنصيص حتى تُحسب فيظهر 36."
      },
      {
        "id": "g10p-2-q20",
        "order": 44,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 20,
        "question": "ما الناتج عند تشغيل هذا الكود؟\n```\nconsole.log(2500+7500);\nconsole.log(9000-4000);\n```",
        "options": [
          "10000 ثم 5000",
          "25007500 ثم 5000",
          "10000 ثم 13000",
          "5000 ثم 10000"
        ],
        "answer": 0,
        "answerText": "10000 ثم 5000",
        "explanation": "بالبرمجة يمكن إجراء حسابات بأرقام كبيرة: 2500+7500=10000، و9000-4000=5000."
      },
      {
        "id": "g10p-2-q21",
        "order": 45,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 21,
        "question": "ما الذي سيظهر عند لزق هذه النصوص الثلاثة بعلامة +؟\n```\nconsole.log(\"Good\" + \" \" + \"night\");\n```",
        "options": [
          "Good night",
          "Goodnight",
          "Good + night",
          "خطأ لأن المسافة وحدها ليست نصًا"
        ],
        "answer": 0,
        "answerText": "Good night",
        "explanation": "علامة + تلزق النصوص، والنص الأوسط مسافة واحدة، فتظهر بين الكلمتين في الناتج Good night."
      },
      {
        "id": "g10p-2-q22",
        "order": 46,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 22,
        "question": "لماذا لا يعرض هذا السطر Total 500؟\n```\nconsole.log(\"Total \" + \"(300+200)\");\n```",
        "options": [
          "لأن علامة + لا تلزق نصًا بنص",
          "لأن الأقواس ممنوعة داخل console.log",
          "لأن الصيغة بين علامتي تنصيص فتُعرض نصًا كما هي ولا تُحسب",
          "لأن مجموع 300 و200 ليس 500"
        ],
        "answer": 2,
        "answerText": "لأن الصيغة بين علامتي تنصيص فتُعرض نصًا كما هي ولا تُحسب",
        "explanation": "وضع علامتي التنصيص حول الصيغة الحسابية يجعلها نصًا؛ ولحسابها تُكتب بين قوسين من دون تنصيص: (300+200)."
      },
      {
        "id": "g10p-2-q23",
        "order": 47,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 23,
        "question": "احسب ناتج هذا السطر مع الانتباه لما بين القوسين أولًا:\n```\nconsole.log((2+3)*4);\n```",
        "options": [
          "14",
          "20",
          "2+3*4",
          "24"
        ],
        "answer": 1,
        "answerText": "20",
        "explanation": "ما بين القوسين يُحسب أولًا: 2+3=5، ثم 5*4=20."
      },
      {
        "id": "g10p-2-q24",
        "order": 48,
        "lessonId": "g10p-2",
        "lessonNumber": 2,
        "lessonTitle": "الحسابات والنصوص",
        "questionNumber": 24,
        "question": "أي سطر يعرض Price 900 بحيث يحسب الكمبيوتر 450 * 2 بنفسه؟",
        "options": [
          "console.log(\"Price \" + \"450 * 2\");",
          "console.log(Price + (450 * 2));",
          "console.log(\"Price \" + (450 x 2));",
          "console.log(\"Price \" + (450 * 2));"
        ],
        "answer": 3,
        "answerText": "console.log(\"Price \" + (450 * 2));",
        "explanation": "كلمة Price نص بين علامتي تنصيص مع مسافة بعدها، والصيغة بين قوسين من دون تنصيص وبعلامة *، فتُحسب 900 وتُلزق بالنص."
      }
    ]
  },
  {
    "lessonId": "g10p-3",
    "lessonNumber": 3,
    "lessonTitle": "المتغيرات",
    "questions": [
      {
        "id": "g10p-3-q01",
        "order": 49,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 1,
        "question": "ما المتغير؟",
        "options": [
          "أمر يعرض قيمة على الشاشة",
          "اسم نحجزه في ذاكرة الكمبيوتر لنخزن فيه قيمة ونستخدمه بعد ذلك بالاسم",
          "علامة تنصيص تحوّل الاسم إلى نص",
          "قيمة رقمية لا يمكن تغييرها أبدًا"
        ],
        "answer": 1,
        "answerText": "اسم نحجزه في ذاكرة الكمبيوتر لنخزن فيه قيمة ونستخدمه بعد ذلك بالاسم",
        "explanation": "المتغير اسم محجوز في الذاكرة لتخزين قيمة واستخدامها لاحقًا بالاسم."
      },
      {
        "id": "g10p-3-q02",
        "order": 50,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 2,
        "question": "ما اسم عملية إنشاء متغير جديد؟",
        "options": [
          "العرض",
          "الإسناد",
          "الإعلان",
          "إعادة الإسناد"
        ],
        "answer": 2,
        "answerText": "الإعلان",
        "explanation": "إنشاء متغير جديد اسمه الإعلان، ويتم بكلمة let."
      },
      {
        "id": "g10p-3-q03",
        "order": 51,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 3,
        "question": "ماذا تعني علامة = في السطر التالي؟\n```\nlet fish = 0;\n```",
        "options": [
          "تخزين القيمة 0 داخل المتغير fish",
          "عرض قيمة fish",
          "تحويل fish إلى نص",
          "حذف المتغير fish من الذاكرة"
        ],
        "answer": 0,
        "answerText": "تخزين القيمة 0 داخل المتغير fish",
        "explanation": "علامة = هنا للإسناد: وضع القيمة التي على اليمين داخل المتغير الذي على اليسار."
      },
      {
        "id": "g10p-3-q04",
        "order": 52,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 4,
        "question": "ما ناتج الكود التالي؟\n```\nlet fish = 0;\nfish = fish + 3;\nfish = fish + 7;\nconsole.log(fish);\n```",
        "options": [
          "0",
          "3",
          "7",
          "10"
        ],
        "answer": 3,
        "answerText": "10",
        "explanation": "تبدأ القيمة بـ0، ثم تصبح 3، ثم 3+7=10، وكل إعادة إسناد تستبدل القيمة القديمة."
      },
      {
        "id": "g10p-3-q05",
        "order": 53,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 5,
        "question": "ما الفرق بين fish و\"fish\"؟",
        "options": [
          "لا يوجد فرق؛ كلاهما يعرض قيمة المتغير",
          "fish تعني قيمة المتغير، أما \"fish\" فهي نص يُعرض كما هو",
          "fish نص حرفي، أما \"fish\" فتعني قيمة المتغير",
          "كلاهما نص حرفي يُعرض كما هو"
        ],
        "answer": 1,
        "answerText": "fish تعني قيمة المتغير، أما \"fish\" فهي نص يُعرض كما هو",
        "explanation": "اسم المتغير وحده يعطي قيمته، أما وضعه بين علامتي تنصيص فيجعله نصًا حرفيًا."
      },
      {
        "id": "g10p-3-q06",
        "order": 54,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 6,
        "question": "ما ناتج الكود التالي؟\n```\nlet apple = 0;\napple = apple + 10;\nconsole.log(\"apple\");\n```",
        "options": [
          "apple",
          "10",
          "0",
          "لن يُعرض شيء"
        ],
        "answer": 0,
        "answerText": "apple",
        "explanation": "لأن apple مكتوبة بين علامتي تنصيص، فتُعرض كنص كما هي، لا كقيمة المتغير."
      },
      {
        "id": "g10p-3-q07",
        "order": 55,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 7,
        "question": "أي اختيار يجمع إعلان المتغير apple وإسناد القيمة الأولى 0 إليه في سطر واحد؟",
        "options": [
          "apple = 0;",
          "console.log(apple);",
          "let apple = 0;",
          "\"let apple = 0;\""
        ],
        "answer": 2,
        "answerText": "let apple = 0;",
        "explanation": "السطر let apple = 0; يجمع الإعلان بـlet والإسناد الأولي في سطر واحد."
      },
      {
        "id": "g10p-3-q08",
        "order": 56,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 8,
        "question": "ما ناتج الكود التالي؟\n```\nlet allowance = 700;\nallowance = allowance + 1500;\nconsole.log(allowance);\n```",
        "options": [
          "700",
          "1500",
          "800",
          "2200"
        ],
        "answer": 3,
        "answerText": "2200",
        "explanation": "القيمة الأولى لا يلزم أن تكون صفرًا؛ 700+1500=2200."
      },
      {
        "id": "g10p-3-q09",
        "order": 57,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 9,
        "question": "ما الترتيب الصحيح لخطوات حل مسألة متغيرات؟",
        "options": [
          "الإعلان، ثم إسناد القيمة الأولى، ثم الإضافة أو التغيير، ثم العرض",
          "العرض، ثم الإعلان، ثم إسناد القيمة الأولى، ثم الإضافة",
          "إسناد القيمة الأولى، ثم العرض، ثم الإعلان، ثم الإضافة",
          "الإضافة، ثم الإعلان، ثم العرض، ثم إسناد القيمة الأولى"
        ],
        "answer": 0,
        "answerText": "الإعلان، ثم إسناد القيمة الأولى، ثم الإضافة أو التغيير، ثم العرض",
        "explanation": "الخطوات الأربع بالترتيب: أعلن، اسند القيمة الأولى، أضف أو غيّر، اعرض بـconsole.log."
      },
      {
        "id": "g10p-3-q10",
        "order": 58,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 10,
        "question": "أثناء تتبع الكود سطرًا سطرًا، ما قيمة apple بعد تنفيذ السطر الثاني؟\n```\nlet apple = 0;\napple = apple + 5;\napple = apple + 8;\nconsole.log(apple);\n```",
        "options": [
          "0",
          "5",
          "8",
          "13"
        ],
        "answer": 1,
        "answerText": "5",
        "explanation": "الكمبيوتر ينفذ من الأعلى إلى الأسفل؛ بعد السطر الثاني تصبح القيمة 0+5=5، وفي النهاية تصبح 13."
      },
      {
        "id": "g10p-3-q11",
        "order": 59,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 11,
        "question": "لماذا يعرض الكود التالي 0 وليس 10؟\n```\nlet apple = 0;\napple + 10;\nconsole.log(apple);\n```",
        "options": [
          "لأن console.log تعرض دائمًا القيمة الأولى",
          "لأن apple مكتوبة بين علامتي تنصيص",
          "لأن القيمة الأولى يجب ألا تكون صفرًا",
          "لأن ناتج الجمع لم يُعد إسناده إلى apple، فبقيت قيمته 0"
        ],
        "answer": 3,
        "answerText": "لأن ناتج الجمع لم يُعد إسناده إلى apple، فبقيت قيمته 0",
        "explanation": "لتغيير القيمة يجب إعادة إسناد الناتج: apple = apple + 10; أما apple + 10 وحدها فلا تخزن الناتج."
      },
      {
        "id": "g10p-3-q12",
        "order": 60,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 12,
        "question": "أي كود يعلن apple بقيمة 0، ثم يضيف 5، ثم يضيف 8، ثم يعرض القيمة؟",
        "options": [
          "let apple = 0;\napple = apple + 5;\napple = apple + 8;\nconsole.log(\"apple\");",
          "let apple = 0;\napple + 5;\napple + 8;\nconsole.log(apple);",
          "let apple = 0;\napple = apple + 5;\napple = apple + 8;\nconsole.log(apple);",
          "let apple = 5;\napple = apple + 8;\nconsole.log(apple);"
        ],
        "answer": 2,
        "answerText": "let apple = 0;\napple = apple + 5;\napple = apple + 8;\nconsole.log(apple);",
        "explanation": "الكود الصحيح يعيد إسناد كل إضافة إلى apple ويعرض الاسم دون تنصيص، فيعرض 13."
      },
      {
        "id": "g10p-3-q13",
        "order": 61,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 13,
        "question": "تتبّع قيمة points حتى نهاية الكود: ما الذي سيظهر؟\n```\nlet points = 4;\npoints = points + 6;\npoints = points + 9;\nconsole.log(points);\n```",
        "options": [
          "10",
          "15",
          "19",
          "24"
        ],
        "answer": 2,
        "answerText": "19",
        "explanation": "تبدأ points بـ4، ثم تصبح 4+6=10، ثم 10+9=19؛ كل إعادة إسناد تستخدم أحدث قيمة."
      },
      {
        "id": "g10p-3-q14",
        "order": 62,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 14,
        "question": "في الكود التالي يوجد أمران للعرض. ما الذي سيظهر بالترتيب؟\n```\nlet bag = 2;\nconsole.log(bag);\nbag = bag + 4;\nconsole.log(bag);\n```",
        "options": [
          "2 ثم 6",
          "6 ثم 6",
          "2 ثم 2",
          "6 ثم 2"
        ],
        "answer": 0,
        "answerText": "2 ثم 6",
        "explanation": "العرض الأول يحدث قبل التغيير فيُظهر 2، وبعد إعادة الإسناد تصبح القيمة 6 فيُظهرها العرض الثاني."
      },
      {
        "id": "g10p-3-q15",
        "order": 63,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 15,
        "question": "ما قيمة score في نهاية الكود التالي؟\n```\nlet score = 20;\nscore = 7;\nconsole.log(score);\n```",
        "options": [
          "20",
          "27",
          "13",
          "7"
        ],
        "answer": 3,
        "answerText": "7",
        "explanation": "إعادة الإسناد score = 7 تستبدل القيمة القديمة 20 بالقيمة 7، ولا تضيفها إليها."
      },
      {
        "id": "g10p-3-q16",
        "order": 64,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 16,
        "question": "بعد تنفيذ count = count + count ثم أمر العرض، ما القيمة التي ستظهر؟\n```\nlet count = 9;\ncount = count + count;\nconsole.log(count);\n```",
        "options": [
          "9",
          "18",
          "81",
          "0"
        ],
        "answer": 1,
        "answerText": "18",
        "explanation": "يُحسب الطرف الأيمن أولًا بالقيمة القديمة: 9+9=18، ثم تُخزَّن النتيجة 18 في count."
      },
      {
        "id": "g10p-3-q17",
        "order": 65,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 17,
        "question": "أي كود يبدأ بـbooks وقيمته 3، ثم يضيف إليه 4 بإعادة الإسناد، ثم يعرض القيمة؟",
        "options": [
          "let books = 3;\nbooks + 4;\nconsole.log(books);",
          "let books = 3;\nbooks = books + 4;\nconsole.log(books);",
          "let books = 3;\nbooks = books + 4;\nconsole.log(\"books\");",
          "let books = 3;\nbooks = 4;\nconsole.log(books);"
        ],
        "answer": 1,
        "answerText": "let books = 3;\nbooks = books + 4;\nconsole.log(books);",
        "explanation": "الكود الصحيح يعيد إسناد books + 4 إلى books نفسه، ثم يعرض الاسم دون علامتي تنصيص فيظهر 7."
      },
      {
        "id": "g10p-3-q18",
        "order": 66,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 18,
        "question": "يعرض الكود التالي 3 وليس 15. ما سبب ذلك؟\n```\nlet total = 0;\ntotal + 12;\ntotal = total + 3;\nconsole.log(total);\n```",
        "options": [
          "لأن القيمة الأولى يجب أن تكون أكبر من صفر",
          "لأن console.log تعرض آخر رقم مكتوب في الكود فقط",
          "لأن إعادة الإسناد الثانية تلغي الإضافة الأولى دائمًا",
          "لأن total + 12 لم تُسند نتيجتها إلى total، فلم تتغير قيمته إلا بإضافة 3"
        ],
        "answer": 3,
        "answerText": "لأن total + 12 لم تُسند نتيجتها إلى total، فلم تتغير قيمته إلا بإضافة 3",
        "explanation": "سطر total + 12 يحسب 12 دون تخزينها، فيبقى total صفرًا حتى يصبح 0+3=3 في السطر التالي."
      },
      {
        "id": "g10p-3-q19",
        "order": 67,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 19,
        "question": "ما الذي سيعرضه الكود التالي بالضبط؟\n```\nlet stars = 8;\nstars = stars + 2;\nconsole.log(\"stars + 2\");\n```",
        "options": [
          "stars + 2",
          "12",
          "10",
          "stars"
        ],
        "answer": 0,
        "answerText": "stars + 2",
        "explanation": "كل ما بين علامتي التنصيص نص حرفي يُعرض كما هو، فلا تُحسب العملية ولا تُقرأ قيمة المتغير."
      },
      {
        "id": "g10p-3-q20",
        "order": 68,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 20,
        "question": "بعد تنفيذ الكود التالي، ما قيمة blue؟\n```\nlet red = 3;\nlet blue = 5;\nred = red + 4;\nconsole.log(blue);\n```",
        "options": [
          "3",
          "7",
          "5",
          "12"
        ],
        "answer": 2,
        "answerText": "5",
        "explanation": "إعادة إسناد red تغيّر red وحده ليصبح 7، أما blue فيبقى بقيمته 5 لأن لكل متغير قيمته الخاصة."
      },
      {
        "id": "g10p-3-q21",
        "order": 69,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 21,
        "question": "ما الذي سيظهر عند تنفيذ الكود التالي؟\n```\nlet level = 1;\nconsole.log(level);\nlevel = level + 5;\n```",
        "options": [
          "6",
          "0",
          "1",
          "level"
        ],
        "answer": 2,
        "answerText": "1",
        "explanation": "أمر العرض يأتي قبل إعادة الإسناد، والكمبيوتر ينفذ من الأعلى إلى الأسفل، فيعرض القيمة 1 قبل أن تصبح 6."
      },
      {
        "id": "g10p-3-q22",
        "order": 70,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 22,
        "question": "السطران let pen; ثم pen = 6; يمكن كتابتهما في سطر واحد له المعنى نفسه. أي اختيار هو؟",
        "options": [
          "pen = 6;",
          "let pen = 6;",
          "let pen; 6;",
          "\"let pen = 6;\""
        ],
        "answer": 1,
        "answerText": "let pen = 6;",
        "explanation": "السطر let pen = 6; يجمع إعلان المتغير بـlet وإسناد قيمته الأولى 6 في سطر واحد."
      },
      {
        "id": "g10p-3-q23",
        "order": 71,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 23,
        "question": "بدأ wallet بقيمة غير صفرية ثم تغيّر مرتين. ما قيمته الأخيرة؟\n```\nlet wallet = 180;\nwallet = wallet + 20;\nwallet = wallet + 35;\nconsole.log(wallet);\n```",
        "options": [
          "200",
          "215",
          "55",
          "235"
        ],
        "answer": 3,
        "answerText": "235",
        "explanation": "القيمة تمر بـ180 ثم 180+20=200 ثم 200+35=235."
      },
      {
        "id": "g10p-3-q24",
        "order": 72,
        "lessonId": "g10p-3",
        "lessonNumber": 3,
        "lessonTitle": "المتغيرات",
        "questionNumber": 24,
        "question": "في الكود التالي، أي سطر هو إعادة إسناد؟\n```\nlet cup = 2;\ncup = cup + 3;\nconsole.log(cup);\n```",
        "options": [
          "السطر الثاني",
          "السطر الأول",
          "السطر الثالث",
          "لا يوجد سطر إعادة إسناد"
        ],
        "answer": 0,
        "answerText": "السطر الثاني",
        "explanation": "السطر الأول إعلان مع إسناد أولي، والثاني يغيّر قيمة cup الموجود أصلًا فهو إعادة إسناد، والثالث للعرض."
      }
    ]
  },
  {
    "lessonId": "g10p-4",
    "lessonNumber": 4,
    "lessonTitle": "الشروط",
    "questions": [
      {
        "id": "g10p-4-q01",
        "order": 73,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 1,
        "question": "متى تُنفَّذ الجملة التي بعد else؟",
        "options": [
          "دائمًا، سواء تحقق الشرط أم لا",
          "عندما يتحقق شرط if",
          "عندما لا يتحقق شرط if",
          "قبل اختبار شرط if"
        ],
        "answer": 2,
        "answerText": "عندما لا يتحقق شرط if",
        "explanation": "else تعني «وإلا»؛ تُنفَّذ عندما يكون شرط if غير متحقق."
      },
      {
        "id": "g10p-4-q02",
        "order": 74,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 2,
        "question": "ما الفرق بين if وحدها وif-else؟",
        "options": [
          "if وحدها تنفذ الكود عند تحقق الشرط فقط، أما if-else فتنفذ بديلًا عند عدم تحققه",
          "if وحدها تنفذ الكود عند عدم تحقق الشرط، أما if-else فتنفذه دائمًا",
          "لا يوجد فرق؛ else مجرد كلمة إضافية لا تغير التنفيذ",
          "if-else تنفذ فرع if وفرع else معًا دائمًا"
        ],
        "answer": 0,
        "answerText": "if وحدها تنفذ الكود عند تحقق الشرط فقط، أما if-else فتنفذ بديلًا عند عدم تحققه",
        "explanation": "if وحدها: «لو الشرط صح اعمل كذا»، أما if-else: «لو الشرط صح اعمل كذا، وإلا اعمل كذا»."
      },
      {
        "id": "g10p-4-q03",
        "order": 75,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 3,
        "question": "ما ناتج الكود التالي؟\n```\nlet science = 100;\nif (science == 100) { console.log(\"Increased allowance!\"); }\nelse { console.log(\"Weeding the garden\"); }\n```",
        "options": [
          "Weeding the garden",
          "Increased allowance!",
          "Increased allowance! ثم Weeding the garden",
          "لن يُعرض شيء"
        ],
        "answer": 1,
        "answerText": "Increased allowance!",
        "explanation": "الشرط science == 100 متحقق، فيُنفَّذ فرع if ولا يُنفَّذ فرع else."
      },
      {
        "id": "g10p-4-q04",
        "order": 76,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 4,
        "question": "ما ناتج الكود التالي؟\n```\nlet egg = 10;\nif (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse { console.log(\"I still have some.\"); }\n```",
        "options": [
          "Let's go buy some.",
          "لن يُعرض شيء",
          "Let's go buy some. ثم I still have some.",
          "I still have some."
        ],
        "answer": 3,
        "answerText": "I still have some.",
        "explanation": "قيمة egg هي 10 وليست 0، فالشرط غير متحقق ويُنفَّذ فرع else."
      },
      {
        "id": "g10p-4-q05",
        "order": 77,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 5,
        "question": "متى يتحقق الشرط math == 50؟",
        "options": [
          "عندما تكون قيمة math هي 50 بالضبط",
          "عندما تكون قيمة math هي 50 أو أقل",
          "عندما تكون قيمة math هي 50 أو أكثر",
          "عندما تكون قيمة math أي قيمة غير 50"
        ],
        "answer": 0,
        "answerText": "عندما تكون قيمة math هي 50 بالضبط",
        "explanation": "المعامل == يسأل عن قيمة واحدة بالضبط، فلا يتحقق إلا عند 50 نفسها."
      },
      {
        "id": "g10p-4-q06",
        "order": 78,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 6,
        "question": "ما ناتج الكود التالي؟\n```\nlet math = 50;\nif (math <= 50) { console.log(\"Add homework\"); }\nelse { console.log(\"No homework!\"); }\n```",
        "options": [
          "No homework!",
          "لن يُعرض شيء",
          "Add homework",
          "Add homework ثم No homework!"
        ],
        "answer": 2,
        "answerText": "Add homework",
        "explanation": "المعامل <= يعني أصغر من أو يساوي، فيشمل القيمة 50 نفسها؛ لذلك يتحقق الشرط."
      },
      {
        "id": "g10p-4-q07",
        "order": 79,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 7,
        "question": "أي شرط يتحقق عندما تكون word أكبر من أو تساوي 70؟",
        "options": [
          "word > 70",
          "word < 70",
          "word == 70",
          "word >= 70"
        ],
        "answer": 3,
        "answerText": "word >= 70",
        "explanation": "المعامل >= يعني أكبر من أو يساوي، فيتحقق عند 70 أو أكثر."
      },
      {
        "id": "g10p-4-q08",
        "order": 80,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 8,
        "question": "ما ناتج الكود التالي؟\n```\nlet height = 130;\nif (height > 130) { console.log(\"Can ride\"); }\nelse { console.log(\"Cannot ride\"); }\n```",
        "options": [
          "Can ride",
          "Cannot ride",
          "Can ride ثم Cannot ride",
          "لن يُعرض شيء"
        ],
        "answer": 1,
        "answerText": "Cannot ride",
        "explanation": "المعامل > يعني أكبر من فقط دون علامة يساوي، فالقيمة 130 نفسها لا تدخل في الشرط."
      },
      {
        "id": "g10p-4-q09",
        "order": 81,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 9,
        "question": "ما ناتج الكود التالي؟\n```\nlet height = 91;\nif (height < 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }\n```",
        "options": [
          "Can ride",
          "Cannot ride",
          "Can ride ثم Cannot ride",
          "لن يُعرض شيء"
        ],
        "answer": 0,
        "answerText": "Can ride",
        "explanation": "91 ليست أصغر من 80، فالشرط غير متحقق ويُنفَّذ فرع else؛ اتجاه الرمز يحدد نتيجة الشرط."
      },
      {
        "id": "g10p-4-q10",
        "order": 82,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 10,
        "question": "ما ناتج الكود التالي؟\n```\nlet num = 2;\nif (num >= 1) { console.log(\"New bicycle\"); }\nelse if (num == 2) { console.log(\"Pair of tickets to the aquarium\"); }\nelse { console.log(\"Try again\"); }\n```",
        "options": [
          "Pair of tickets to the aquarium",
          "Try again",
          "New bicycle ثم Pair of tickets to the aquarium",
          "New bicycle"
        ],
        "answer": 3,
        "answerText": "New bicycle",
        "explanation": "الشروط تُختبر بالترتيب من الأعلى؛ أول شرط num >= 1 متحقق فيُنفَّذ ويُتخطى الباقي، لذا ترتيب الشروط مهم والشرط العام في الأعلى يحجب ما بعده."
      },
      {
        "id": "g10p-4-q11",
        "order": 83,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 11,
        "question": "ما الخطأ في الكود التالي؟\n```\nlet num = 2;\nelse if (num == 2) { console.log(\"Pair of tickets to the aquarium\"); }\nelse { console.log(\"Try again\"); }\n```",
        "options": [
          "لا يوجد خطأ؛ يمكن أن يبدأ الكود بـelse if",
          "else if لا تأتي وحدها؛ يجب أن تسبقها if، وتكون else آخر واحدة",
          "الخطأ أن console.log مكتوبة داخل أقواس",
          "الخطأ أن num قيمتها 2 وليست 1"
        ],
        "answer": 1,
        "answerText": "else if لا تأتي وحدها؛ يجب أن تسبقها if، وتكون else آخر واحدة",
        "explanation": "else if يجب أن تأتي بعد if (شرط سابق)، وelse تكون آخر واحدة لما لا يتحقق أي شرط."
      },
      {
        "id": "g10p-4-q12",
        "order": 84,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 12,
        "question": "بافتراض أن egg معلن مسبقًا، أي كود يعرض Let's go buy some. إذا كانت egg تساوي 0، وإلا يعرض I still have some.؟",
        "options": [
          "if (egg == 0) { console.log(\"I still have some.\"); }\nelse { console.log(\"Let's go buy some.\"); }",
          "if (egg > 0) { console.log(\"Let's go buy some.\"); }\nelse { console.log(\"I still have some.\"); }",
          "if (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse { console.log(\"I still have some.\"); }",
          "if (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse (egg == 0) { console.log(\"I still have some.\"); }"
        ],
        "answer": 2,
        "answerText": "if (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse { console.log(\"I still have some.\"); }",
        "explanation": "الشرط egg == 0 يطابق المطلوب، وفرع else للبديل، مع وضع الأقواس { } في أماكنها الصحيحة حول كل فرع."
      },
      {
        "id": "g10p-4-q13",
        "order": 85,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 13,
        "question": "قيمة word عند الحد تمامًا. ما ناتج الكود التالي؟\n```\nlet word = 70;\nif (word >= 70) { console.log(\"Good\"); }\nelse { console.log(\"Try again\"); }\n```",
        "options": [
          "Try again",
          "Good",
          "Good ثم Try again",
          "لن يُعرض شيء"
        ],
        "answer": 1,
        "answerText": "Good",
        "explanation": "المعامل >= يعني أكبر من أو يساوي، فيشمل 70 نفسها ويتحقق الشرط."
      },
      {
        "id": "g10p-4-q14",
        "order": 86,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 14,
        "question": "ما ناتج الكود التالي عندما تكون القيمة مساوية للحد؟\n```\nlet height = 80;\nif (height < 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }\n```",
        "options": [
          "Cannot ride",
          "لن يُعرض شيء",
          "Cannot ride ثم Can ride",
          "Can ride"
        ],
        "answer": 3,
        "answerText": "Can ride",
        "explanation": "المعامل < يعني أصغر من فقط، و80 ليست أصغر من 80، فيُنفَّذ فرع else."
      },
      {
        "id": "g10p-4-q15",
        "order": 87,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 15,
        "question": "درجة math هي 51 والشرط math <= 50. أي رسالة ستظهر؟\n```\nlet math = 51;\nif (math <= 50) { console.log(\"Add homework\"); }\nelse { console.log(\"No homework!\"); }\n```",
        "options": [
          "No homework!",
          "Add homework",
          "Add homework ثم No homework!",
          "لن يُعرض شيء"
        ],
        "answer": 0,
        "answerText": "No homework!",
        "explanation": "51 أكبر من 50، فلا يتحقق شرط أصغر من أو يساوي 50، ويُنفَّذ فرع else."
      },
      {
        "id": "g10p-4-q16",
        "order": 88,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 16,
        "question": "الطول 131 والشرط height > 130. أي رسالة ستظهر؟\n```\nlet height = 131;\nif (height > 130) { console.log(\"Can ride\"); }\nelse { console.log(\"Cannot ride\"); }\n```",
        "options": [
          "Cannot ride",
          "لن يُعرض شيء",
          "Can ride",
          "Can ride ثم Cannot ride"
        ],
        "answer": 2,
        "answerText": "Can ride",
        "explanation": "131 أكبر من 130 فعلًا، فيتحقق شرط > ويُنفَّذ فرع if وحده."
      },
      {
        "id": "g10p-4-q17",
        "order": 89,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 17,
        "question": "تغيّرت قيمة egg قبل اختبار الشرط. ما ناتج الكود؟\n```\nlet egg = 0;\negg = egg + 6;\nif (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse { console.log(\"I still have some.\"); }\n```",
        "options": [
          "Let's go buy some.",
          "لن يُعرض شيء",
          "I still have some.",
          "Let's go buy some. ثم I still have some."
        ],
        "answer": 2,
        "answerText": "I still have some.",
        "explanation": "عند الوصول إلى الشرط تكون egg قد أصبحت 6 لا 0، فالشرط غير متحقق ويُنفَّذ فرع else."
      },
      {
        "id": "g10p-4-q18",
        "order": 90,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 18,
        "question": "ما ناتج سلسلة الشروط التالية؟\n```\nlet num = 4;\nif (num == 1) { console.log(\"New bicycle\"); }\nelse if (num == 2) { console.log(\"Pair of tickets to the aquarium\"); }\nelse { console.log(\"Try again\"); }\n```",
        "options": [
          "Try again",
          "New bicycle",
          "Pair of tickets to the aquarium",
          "لن يُعرض شيء"
        ],
        "answer": 0,
        "answerText": "Try again",
        "explanation": "لا يتحقق الشرط الأول ولا الثاني لأن num تساوي 4، فتصل السلسلة إلى else الأخيرة."
      },
      {
        "id": "g10p-4-q19",
        "order": 91,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 19,
        "question": "ما ناتج الكود التالي، ولماذا لا يظهر Excellent رغم أن الدرجة 95؟\n```\nlet score = 95;\nif (score >= 50) { console.log(\"Pass\"); }\nelse if (score >= 90) { console.log(\"Excellent\"); }\nelse { console.log(\"Fail\"); }\n```",
        "options": [
          "Excellent",
          "Fail",
          "Pass ثم Excellent",
          "Pass"
        ],
        "answer": 3,
        "answerText": "Pass",
        "explanation": "الشروط تُختبر من الأعلى، وأول شرط متحقق هو score >= 50 فيُنفَّذ Pass ويُتخطى ما بعده؛ الشرط العام في الأعلى يحجب الشرط الأخص."
      },
      {
        "id": "g10p-4-q20",
        "order": 92,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 20,
        "question": "بافتراض أن height معلن مسبقًا، أي كود يعرض Cannot ride إذا كان height أصغر من أو يساوي 80، وإلا يعرض Can ride؟",
        "options": [
          "if (height < 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }",
          "if (height <= 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }",
          "if (height >= 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }",
          "if (height <= 80) { console.log(\"Cannot ride\"); }\nelse (height > 80) { console.log(\"Can ride\"); }"
        ],
        "answer": 1,
        "answerText": "if (height <= 80) { console.log(\"Cannot ride\"); }\nelse { console.log(\"Can ride\"); }",
        "explanation": "المعامل <= يشمل القيمة 80 نفسها كما هو مطلوب، وelse تأتي دون شرط خاص بها."
      },
      {
        "id": "g10p-4-q21",
        "order": 93,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 21,
        "question": "في الكود التالي توجد if وحدها دون else. ما الذي سيظهر؟\n```\nlet math = 30;\nif (math == 50) { console.log(\"Add homework\"); }\n```",
        "options": [
          "Add homework",
          "لن يُعرض شيء",
          "No homework!",
          "خطأ لأن else إجبارية دائمًا"
        ],
        "answer": 1,
        "answerText": "لن يُعرض شيء",
        "explanation": "الشرط غير متحقق، وif وحدها لا تنفذ شيئًا عند عدم تحقق الشرط؛ else هي التي تضيف البديل."
      },
      {
        "id": "g10p-4-q22",
        "order": 94,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 22,
        "question": "ما ناتج الشرط المتداخل التالي؟\n```\nlet num = 2;\nif (num == 1) { console.log(\"New bicycle\"); }\nelse {\n  if (num == 2) { console.log(\"Pair of tickets to the aquarium\"); }\n  else { console.log(\"Try again\"); }\n}\n```",
        "options": [
          "New bicycle",
          "Try again",
          "Pair of tickets to the aquarium",
          "لن يُعرض شيء"
        ],
        "answer": 2,
        "answerText": "Pair of tickets to the aquarium",
        "explanation": "الشرط الخارجي غير متحقق فندخل else، وداخلها يتحقق num == 2 فيُعرض Pair of tickets to the aquarium."
      },
      {
        "id": "g10p-4-q23",
        "order": 95,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 23,
        "question": "يغيّر الفرع المنفَّذ قيمة allowance ثم تُعرض بعد الشرط. ما الناتج؟\n```\nlet allowance = 700;\nlet science = 100;\nif (science == 100) { allowance = allowance + 300; }\nelse { allowance = allowance + 100; }\nconsole.log(allowance);\n```",
        "options": [
          "700",
          "800",
          "300",
          "1000"
        ],
        "answer": 3,
        "answerText": "1000",
        "explanation": "الشرط متحقق، فيُنفَّذ فرع if وحده ويصبح allowance مساويًا 700+300=1000 قبل عرضه."
      },
      {
        "id": "g10p-4-q24",
        "order": 96,
        "lessonId": "g10p-4",
        "lessonNumber": 4,
        "lessonTitle": "الشروط",
        "questionNumber": 24,
        "question": "كُتب شرط بين قوسين بعد else في الكود التالي. ما المشكلة؟\n```\nlet egg = 5;\nif (egg == 0) { console.log(\"Let's go buy some.\"); }\nelse (egg > 0) { console.log(\"I still have some.\"); }\n```",
        "options": [
          "else لا تأخذ شرطًا بين قوسين؛ الشرط يكون مع if أو else if فقط",
          "لا يوجد خطأ، ويمكن كتابة شرط بعد else دائمًا",
          "الخطأ أن egg قيمتها 5 وليست 0",
          "الخطأ أن console.log لا تعمل داخل أقواس { }"
        ],
        "answer": 0,
        "answerText": "else لا تأخذ شرطًا بين قوسين؛ الشرط يكون مع if أو else if فقط",
        "explanation": "else تعني «وإلا» وتُنفَّذ عند عدم تحقق ما قبلها، فلا يُكتب بعدها شرط؛ لو احتجنا شرطًا آخر لاستخدمنا else if."
      }
    ]
  },
  {
    "lessonId": "g10p-5",
    "lessonNumber": 5,
    "lessonTitle": "المنطق والتكرار",
    "questions": [
      {
        "id": "g10p-5-q01",
        "order": 97,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 1,
        "question": "الشرط المركّب باستخدام العامل && يتحقق متى؟",
        "options": [
          "إذا تحقق شرط واحد على الأقل من الشرطين",
          "إذا تحقق الشرطان معًا في نفس الوقت",
          "إذا لم يتحقق أي شرط من الشرطين",
          "يتحقق دائمًا مهما كانت قيم الشرطين"
        ],
        "answer": 1,
        "answerText": "إذا تحقق الشرطان معًا في نفس الوقت",
        "explanation": "العامل && معناه «و»، فلا يتنفذ الكود إلا إذا كان الشرطان صحيحين معًا؛ لو واحد منهما فقط خطأ لا يتنفذ."
      },
      {
        "id": "g10p-5-q02",
        "order": 98,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 2,
        "question": "ما ناتج الكود؟\n```\nlet numberOfPeople = 4;\nlet fee = 2500;\nif (numberOfPeople >= 2 && fee >= 3000) {\n    console.log(\"20% off\");\n}\n```",
        "options": [
          "يطبع 20% off",
          "يطبع 20% off مرتين",
          "لا يطبع شيئًا",
          "يحدث خطأ لأن الشرط فيه جزأين"
        ],
        "answer": 2,
        "answerText": "لا يطبع شيئًا",
        "explanation": "الشرط الأول صحيح لأن 4 >= 2، لكن الثاني خطأ لأن 2500 أصغر من 3000، و&& يحتاج الشرطين معًا فلا يتنفذ الطبع."
      },
      {
        "id": "g10p-5-q03",
        "order": 99,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 3,
        "question": "ما ناتج الكود؟\n```\nlet age = 70;\nif (age <= 12 || age >= 65) {\n    console.log(\"30% off\");\n}\n```",
        "options": [
          "يطبع 30% off",
          "لا يطبع شيئًا",
          "يطبع 30% off مرتين",
          "يحدث خطأ لأن العمر أكبر من 65"
        ],
        "answer": 0,
        "answerText": "يطبع 30% off",
        "explanation": "العامل || معناه «أو» ويكفي تحقق شرط واحد؛ هنا age >= 65 صحيح لأن العمر 70، فيتنفذ الطبع مرة واحدة."
      },
      {
        "id": "g10p-5-q04",
        "order": 100,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 4,
        "question": "ما ناتج الكود؟\n```\nlet age = 15;\nif (age <= 12 || age >= 65) {\n    console.log(\"30% off\");\n}\n```",
        "options": [
          "يطبع 30% off",
          "يطبع 30% off مرتين",
          "يحدث خطأ في الكود",
          "لا يطبع شيئًا"
        ],
        "answer": 3,
        "answerText": "لا يطبع شيئًا",
        "explanation": "العمر 15 ليس أصغر من أو يساوي 12، وليس أكبر من أو يساوي 65، فالشرطان خطأ، و|| يحتاج واحدًا صحيحًا على الأقل."
      },
      {
        "id": "g10p-5-q05",
        "order": 101,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 5,
        "question": "أي شرط يعبّر بدقة عن: age أقل من أو يساوي 18 و people أكبر من أو يساوي 5 في نفس الوقت؟",
        "options": [
          "age <= 18 || people >= 5",
          "age < 18 && people > 5",
          "age <= 18 && people >= 5",
          "age >= 18 && people <= 5"
        ],
        "answer": 2,
        "answerText": "age <= 18 && people >= 5",
        "explanation": "كلمة «و» تعني &&، و«أقل من أو يساوي» هي <= و«أكبر من أو يساوي» هي >=، فيشمل الشرط القيمتين 18 و5 نفسيهما."
      },
      {
        "id": "g10p-5-q06",
        "order": 102,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 6,
        "question": "في الكود التالي كُتب الشرط على أكثر من سطر وأُزيح سطر الطبع للداخل. ما أثر هذه المسافة البادئة (Indentation)؟\n```\nlet numberOfPeople = 2;\nlet fee = 3500;\nif (numberOfPeople >= 2 && fee >= 3000)\n{\n    console.log(\"Free mug\");\n}\n```",
        "options": [
          "لا تغيّر النتيجة، لكنها تجعل الكود مقروءًا وتوضح ما داخل الشرط وما خارجه",
          "تجعل سطر الطبع يتكرر مرتين",
          "تجعل الشرط صحيحًا دائمًا",
          "تلغي الحاجة إلى قوسي الشرط { }"
        ],
        "answer": 0,
        "answerText": "لا تغيّر النتيجة، لكنها تجعل الكود مقروءًا وتوضح ما داخل الشرط وما خارجه",
        "explanation": "كسر السطر والمسافة البادئة لا يغيّران النتيجة، وفائدتهما القراءة ومعرفة أين تُغلق الأقواس؛ وهنا الشرطان صحيحان فيُطبع Free mug مرة واحدة."
      },
      {
        "id": "g10p-5-q07",
        "order": 103,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 7,
        "question": "كم مرة تُطبع كلمة silk عند تشغيل الكود؟\n```\nfor (let count = 0; count < 10; count = count + 1) {\n    console.log(\"silk\");\n}\n```",
        "options": [
          "9 مرات",
          "11 مرة",
          "مرة واحدة",
          "10 مرات"
        ],
        "answer": 3,
        "answerText": "10 مرات",
        "explanation": "جملة for تكرر الكود داخل القوسين بدل كتابة السطر نفسه مرات كثيرة؛ يبدأ العد من 0 ويستمر ما دام count أصغر من 10، أي 10 دورات."
      },
      {
        "id": "g10p-5-q08",
        "order": 104,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 8,
        "question": "في حلقة for التالية، ما معنى الجزء i < 3؟\n```\nfor (let i = 0; i < 3; i++) {\n    console.log(\"genius\");\n}\n```",
        "options": [
          "ابدأ العد من صفر",
          "استمر في التكرار ما دام i أصغر من 3",
          "زوّد i بمقدار واحد كل دورة",
          "اطبع كلمة genius"
        ],
        "answer": 1,
        "answerText": "استمر في التكرار ما دام i أصغر من 3",
        "explanation": "أجزاء for هي: let i = 0 لبدء العد من صفر (وi اسم شائع للعدّاد)، وi < 3 شرط الاستمرار، وi++ الزيادة كل دورة، وسطر الطبع هو ما يتكرر."
      },
      {
        "id": "g10p-5-q09",
        "order": 105,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 9,
        "question": "ما المشكلة في حلقة for التالية؟\n```\nfor (let i = 0; i < 3;) {\n    console.log(\"Go\");\n}\n```",
        "options": [
          "تطبع Go ثلاث مرات ثم تقف",
          "لا تطبع شيئًا",
          "تطبع Go مرة واحدة فقط",
          "لا توجد زيادة لـ i، فلا يتغير العد ولا يقف التكرار"
        ],
        "answer": 3,
        "answerText": "لا توجد زيادة لـ i، فلا يتغير العد ولا يقف التكرار",
        "explanation": "من دون جزء الزيادة مثل i++ تظل قيمة i صفرًا ويظل الشرط i < 3 صحيحًا دائمًا، فلا يقف التكرار."
      },
      {
        "id": "g10p-5-q10",
        "order": 106,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 10,
        "question": "ما ناتج الكود؟\n```\nlet count = 4;\ncount++;\nconsole.log(count);\n```",
        "options": [
          "4",
          "5",
          "6",
          "8"
        ],
        "answer": 1,
        "answerText": "5",
        "explanation": "count++ هي الصورة المختصرة من count = count + 1، أي تزوّد القيمة بمقدار واحد، فتصبح 5."
      },
      {
        "id": "g10p-5-q11",
        "order": 107,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 11,
        "question": "ما ناتج الكود؟\n```\nfor (let i = 1; i < 3; i++) {\n    console.log(i);\n}\n```",
        "options": [
          "يطبع 1 ثم 2",
          "يطبع 0 ثم 1 ثم 2",
          "يطبع 1 ثم 2 ثم 3",
          "يطبع 2 فقط"
        ],
        "answer": 0,
        "answerText": "يطبع 1 ثم 2",
        "explanation": "يبدأ العد من 1 بدل 0 فيقل عدد المرات؛ يطبع عند i = 1 وi = 2، ويقف قبل 3 لأن الشرط i < 3."
      },
      {
        "id": "g10p-5-q12",
        "order": 108,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 12,
        "question": "أي كود يطبع Go for it خمس مرات؟",
        "options": [
          "for (let i = 0; i < 4; i++) {\n    console.log(\"Go for it\");\n}",
          "for (let i = 1; i < 5; i++) {\n    console.log(\"Go for it\");\n}",
          "for (let i = 0; i < 5; i++) {\n    console.log(\"Go for it\");\n}",
          "for (let i = 0; i < 5;) {\n    console.log(\"Go for it\");\n}"
        ],
        "answer": 2,
        "answerText": "for (let i = 0; i < 5; i++) {\n    console.log(\"Go for it\");\n}",
        "explanation": "الرقم في الشرط هو الذي يحدد عدد المرات؛ i < 5 مع البدء من 0 يعطي القيم 0 و1 و2 و3 و4 أي خمس دورات، والخيار الأخير بلا زيادة فلا يقف."
      },
      {
        "id": "g10p-5-q13",
        "order": 109,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 13,
        "question": "ما ناتج الكود؟ انتبه لقيمتَي الحدّ نفسهما.\n```\nlet numberOfPeople = 2;\nlet fee = 3000;\nif (numberOfPeople >= 2 && fee >= 3000) {\n    console.log(\"20% off\");\n}\n```",
        "options": [
          "لا يطبع شيئًا لأن fee ليست أكبر من 3000",
          "يطبع 20% off مرتين، مرة لكل شرط",
          "يطبع 20% off مرة واحدة",
          "لا يطبع شيئًا لأن عدد الأشخاص ليس أكبر من 2"
        ],
        "answer": 2,
        "answerText": "يطبع 20% off مرة واحدة",
        "explanation": "علامة >= تعني «أكبر من أو يساوي» فتشمل قيمة الحد نفسها؛ الشرطان صحيحان عند 2 و3000 بالضبط، و&& يحتاج تحققهما معًا، فيتنفذ الطبع مرة واحدة."
      },
      {
        "id": "g10p-5-q14",
        "order": 110,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 14,
        "question": "ما ناتج الكود إذا تحقق الشرطان معًا في شرط ||؟\n```\nlet score = 90;\nif (score >= 80 || score >= 50) {\n    console.log(\"Excellent\");\n}\n```",
        "options": [
          "يطبع Excellent مرة واحدة",
          "يطبع Excellent مرتين لأن الشرطين صحيحان",
          "لا يطبع شيئًا لأن || يحتاج شرطًا واحدًا فقط صحيحًا",
          "يحدث خطأ لأن الشرطين عن المتغير نفسه"
        ],
        "answer": 0,
        "answerText": "يطبع Excellent مرة واحدة",
        "explanation": "العامل || يحتاج شرطًا واحدًا صحيحًا على الأقل، وتحقق الشرطين معًا لا يكرر التنفيذ؛ جسم if يتنفذ مرة واحدة فيُطبع Excellent مرة واحدة."
      },
      {
        "id": "g10p-5-q15",
        "order": 111,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 15,
        "question": "ما ناتج الكود الذي يربط ثلاثة شروط بـ &&؟\n```\nlet age = 14;\nlet fee = 2500;\nif (age >= 10 && age <= 18 && fee >= 3000) {\n    console.log(\"Discount\");\n}\n```",
        "options": [
          "يطبع Discount لأن شرطين من الثلاثة صحيحان",
          "لا يطبع شيئًا لأن العمر خارج المدى المطلوب",
          "يحدث خطأ لأن && لا تُستخدم إلا بين شرطين فقط",
          "لا يطبع شيئًا لأن fee أصغر من 3000"
        ],
        "answer": 3,
        "answerText": "لا يطبع شيئًا لأن fee أصغر من 3000",
        "explanation": "يمكن ربط أكثر من شرطين بـ &&، وعندها يجب أن تتحقق الشروط كلها؛ العمر داخل المدى لكن fee تساوي 2500 وهي أصغر من 3000، فلا يتنفذ الطبع."
      },
      {
        "id": "g10p-5-q16",
        "order": 112,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 16,
        "question": "المطلوب: خصم إذا كان العمر 12 أو أقل، أو 65 أو أكثر. ما الخطأ الذي يمنع طبع الخصم رغم أن العمر 70؟\n```\nlet age = 70;\nif (age <= 12 && age >= 65) {\n    console.log(\"30% off\");\n}\n```",
        "options": [
          "استخدام >= بدلًا من > في الشرط الثاني",
          "استخدام && بدلًا من ||",
          "وضع الشرطين داخل قوسين واحدين",
          "كتابة العمر في متغير بدلًا من كتابته في الشرط مباشرة"
        ],
        "answer": 1,
        "answerText": "استخدام && بدلًا من ||",
        "explanation": "المطلوب تحقق أحد الشرطين، وهذا معنى ||؛ أما && فيطلب أن يكون العمر 12 أو أقل و65 أو أكثر في الوقت نفسه، وهو مستحيل، فلا يُطبع الخصم أبدًا بهذا الكود."
      },
      {
        "id": "g10p-5-q17",
        "order": 113,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 17,
        "question": "تتبّع قيمة total حتى نهاية الحلقة: ما ناتج الكود؟\n```\nlet total = 0;\nfor (let i = 0; i < 4; i++) {\n    total = total + i;\n}\nconsole.log(total);\n```",
        "options": [
          "3",
          "10",
          "4",
          "6"
        ],
        "answer": 3,
        "answerText": "6",
        "explanation": "تأخذ i القيم 0 ثم 1 ثم 2 ثم 3، فيُضاف كل منها إلى total: يصبح 0 ثم 1 ثم 3 ثم 6، ويُطبع 6 بعد انتهاء الحلقة."
      },
      {
        "id": "g10p-5-q18",
        "order": 114,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 18,
        "question": "يبدأ العدّاد من 2 بدلًا من 0: ما القيم التي يطبعها الكود بالترتيب؟\n```\nfor (let i = 2; i < 7; i++) {\n    console.log(i);\n}\n```",
        "options": [
          "2 ثم 3 ثم 4 ثم 5 ثم 6",
          "2 ثم 3 ثم 4 ثم 5 ثم 6 ثم 7",
          "0 ثم 1 ثم 2 ثم 3 ثم 4 ثم 5 ثم 6",
          "2 ثم 4 ثم 6"
        ],
        "answer": 0,
        "answerText": "2 ثم 3 ثم 4 ثم 5 ثم 6",
        "explanation": "يبدأ العد من 2 ويزيد واحدًا كل دورة ما دام i أصغر من 7، فتُطبع القيم من 2 إلى 6، وتقف الحلقة عند i = 7 لأن الشرط لم يعد صحيحًا."
      },
      {
        "id": "g10p-5-q19",
        "order": 115,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 19,
        "question": "الزيادة في الحلقة بمقدار 2 كل دورة: ما القيم التي يطبعها الكود بالترتيب؟\n```\nfor (let i = 0; i < 10; i = i + 2) {\n    console.log(i);\n}\n```",
        "options": [
          "0 ثم 1 ثم 2 ثم 3 ثم 4 ثم 5 ثم 6 ثم 7 ثم 8 ثم 9",
          "2 ثم 4 ثم 6 ثم 8 ثم 10",
          "0 ثم 2 ثم 4 ثم 6 ثم 8",
          "0 ثم 2 ثم 4 ثم 6 ثم 8 ثم 10"
        ],
        "answer": 2,
        "answerText": "0 ثم 2 ثم 4 ثم 6 ثم 8",
        "explanation": "الزيادة هنا i = i + 2 أي يقفز العدّاد بمقدار 2 كل دورة، فتكون القيم 0 و2 و4 و6 و8، ويقف قبل طبع 10 لأن الشرط i < 10."
      },
      {
        "id": "g10p-5-q20",
        "order": 116,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 20,
        "question": "كم مرة تُطبع كلمة Hi عند تشغيل الكود؟\n```\nfor (let i = 0; i <= 3; i++) {\n    console.log(\"Hi\");\n}\n```",
        "options": [
          "3 مرات",
          "4 مرات",
          "مرتين",
          "لا تقف الحلقة أبدًا"
        ],
        "answer": 1,
        "answerText": "4 مرات",
        "explanation": "الشرط i <= 3 يشمل القيمة 3 نفسها، فتأخذ i القيم 0 و1 و2 و3، أي أربع دورات، بخلاف i < 3 التي تعطي ثلاث دورات فقط."
      },
      {
        "id": "g10p-5-q21",
        "order": 117,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 21,
        "question": "ما قيمة count التي تُطبع بعد انتهاء الحلقة؟\n```\nlet count = 10;\nfor (let i = 0; i < 3; i++) {\n    count++;\n}\nconsole.log(count);\n```",
        "options": [
          "13",
          "10",
          "12",
          "30"
        ],
        "answer": 0,
        "answerText": "13",
        "explanation": "الحلقة تدور ثلاث مرات، وفي كل دورة تزوّد count++ قيمة count بمقدار واحد، فتنتقل من 10 إلى 11 ثم 12 ثم 13."
      },
      {
        "id": "g10p-5-q22",
        "order": 118,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 22,
        "question": "أي كود يطبع Good morning أربع مرات بالضبط؟",
        "options": [
          "for (let i = 1; i < 4; i++) {\n    console.log(\"Good morning\");\n}",
          "for (let i = 0; i < 3; i++) {\n    console.log(\"Good morning\");\n}",
          "for (let i = 0; i <= 4; i++) {\n    console.log(\"Good morning\");\n}",
          "for (let i = 0; i < 4; i++) {\n    console.log(\"Good morning\");\n}"
        ],
        "answer": 3,
        "answerText": "for (let i = 0; i < 4; i++) {\n    console.log(\"Good morning\");\n}",
        "explanation": "البدء من 0 مع الشرط i < 4 يعطي القيم 0 و1 و2 و3 أي أربع دورات؛ الخيار الأول يبدأ من 1 فيعطي ثلاثًا، والثاني ثلاثًا، والثالث يشمل 4 فيعطي خمسًا."
      },
      {
        "id": "g10p-5-q23",
        "order": 119,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 23,
        "question": "ما ناتج الكود؟ انتبه لما داخل قوسَي الحلقة وما خارجهما.\n```\nfor (let i = 0; i < 3; i++) {\n    console.log(\"A\");\n}\nconsole.log(\"B\");\n```",
        "options": [
          "A ثم B ثم A ثم B ثم A ثم B",
          "A ثم A ثم A ثم B",
          "A ثم B ثم B ثم B",
          "B ثم A ثم A ثم A"
        ],
        "answer": 1,
        "answerText": "A ثم A ثم A ثم B",
        "explanation": "سطر طبع A داخل قوسَي for فيتكرر ثلاث مرات، أما سطر طبع B فخارج القوسين فيتنفذ مرة واحدة فقط بعد انتهاء الحلقة."
      },
      {
        "id": "g10p-5-q24",
        "order": 120,
        "lessonId": "g10p-5",
        "lessonNumber": 5,
        "lessonTitle": "المنطق والتكرار",
        "questionNumber": 24,
        "question": "ما ناتج الكود إذا كان شرط الحلقة خطأ من أول مرة؟\n```\nfor (let i = 5; i < 3; i++) {\n    console.log(\"Hi\");\n}\n```",
        "options": [
          "يطبع Hi خمس مرات",
          "يطبع Hi مرة واحدة ثم يقف",
          "لا يطبع شيئًا",
          "لا يقف التكرار أبدًا"
        ],
        "answer": 2,
        "answerText": "لا يطبع شيئًا",
        "explanation": "يبدأ i من 5، والشرط i < 3 خطأ من أول مرة، فلا تدخل الحلقة ولا يتنفذ ما داخلها ولا مرة واحدة."
      }
    ]
  },
  {
    "lessonId": "g10p-6",
    "lessonNumber": 6,
    "lessonTitle": "الدوال",
    "questions": [
      {
        "id": "g10p-6-q01",
        "order": 121,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 1,
        "question": "ما الدالة؟",
        "options": [
          "متغير يخزن رقمًا واحدًا فقط",
          "شرط يتحقق أو لا يتحقق",
          "مجموعة أوامر لها اسم، نستخدمها عندما نكتب اسمها",
          "عملية تكرار عددًا معينًا من المرات"
        ],
        "answer": 2,
        "answerText": "مجموعة أوامر لها اسم، نستخدمها عندما نكتب اسمها",
        "explanation": "الدالة مجموعة أوامر لها اسم نستدعيها بكتابة اسمها، وفي اللغة دوال جاهزة توفر علينا شغلًا كبيرًا مثل دالة التقريب."
      },
      {
        "id": "g10p-6-q02",
        "order": 122,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 2,
        "question": "ما ناتج الكود؟\n```\nconsole.log(Math.round(9.6));\nconsole.log(Math.round(9.2));\n```",
        "options": [
          "يطبع 10 ثم 9",
          "يطبع 9 ثم 10",
          "يطبع 10 ثم 10",
          "يطبع 9 ثم 9"
        ],
        "answer": 0,
        "answerText": "يطبع 10 ثم 9",
        "explanation": "Math.round تقرّب لأقرب عدد صحيح؛ 9.6 أقرب إلى 10، و9.2 أقرب إلى 9."
      },
      {
        "id": "g10p-6-q03",
        "order": 123,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 3,
        "question": "ما ناتج الكود؟\n```\nconsole.log(Math.max(5, 10, 50));\nconsole.log(Math.min(5, 10));\n```",
        "options": [
          "يطبع 5 ثم 50",
          "يطبع 50 ثم 10",
          "يطبع 10 ثم 5",
          "يطبع 50 ثم 5"
        ],
        "answer": 3,
        "answerText": "يطبع 50 ثم 5",
        "explanation": "Math.max ترجع أكبر قيمة بين القيم التي تأخذها، وMath.min ترجع أصغر قيمة؛ فالناتج 50 ثم 5."
      },
      {
        "id": "g10p-6-q04",
        "order": 124,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 4,
        "question": "في الاستدعاء Math.max(5, 10, 50)، ماذا تسمى القيم الموجودة بين القوسين؟",
        "options": [
          "قيمة الإرجاع",
          "المعاملات",
          "اسم الدالة",
          "الشرط"
        ],
        "answer": 1,
        "answerText": "المعاملات",
        "explanation": "القيم التي توضع بين القوسين عند استدعاء الدالة اسمها المعاملات، والنتيجة التي ترجعها الدالة اسمها قيمة الإرجاع."
      },
      {
        "id": "g10p-6-q05",
        "order": 125,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 5,
        "question": "ما ناتج الكود؟\n```\nfunction split5(total) {\n    let result = total / 5;\n    return result;\n}\nconsole.log(split5(100));\n```",
        "options": [
          "20",
          "5",
          "100",
          "500"
        ],
        "answer": 0,
        "answerText": "20",
        "explanation": "عند استدعاء split5(100) تدخل القيمة 100 في المعامل total، فتحسب الدالة 100 / 5 وترجع النتيجة بـ return، فيُطبع 20."
      },
      {
        "id": "g10p-6-q06",
        "order": 126,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 6,
        "question": "أي كود يعرّف دالة اسمها sum تأخذ رقمين وترجع مجموعهما؟",
        "options": [
          "function sum(a, b) {\n    let result = a + b;\n}",
          "function sum(a, b) {\n    return a - b;\n}",
          "sum function(a, b) {\n    return a + b;\n}",
          "function sum(a, b) {\n    return a + b;\n}"
        ],
        "answer": 3,
        "answerText": "function sum(a, b) {\n    return a + b;\n}",
        "explanation": "شكل الدالة: كلمة function ثم اسم الدالة ثم المعاملات بين قوسين ثم الأوامر التي تنتهي بـ return لإرجاع النتيجة؛ الخيار الأول بلا return فلا يرجع المجموع، والثالث ترتيبه خطأ."
      },
      {
        "id": "g10p-6-q07",
        "order": 127,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 7,
        "question": "أي اسم دالة غير صحيح حسب قواعد تسمية الدوال في الدرس؟",
        "options": [
          "split3",
          "split total",
          "totalPrice",
          "calc"
        ],
        "answer": 1,
        "answerText": "split total",
        "explanation": "اسم الدالة مثل اسم المتغير: حروف إنجليزية من غير مسافات ويبدأ بحرف، والأفضل أن يكون معناه واضحًا من اسمه؛ وجود مسافة في split total يجعله غير صحيح."
      },
      {
        "id": "g10p-6-q08",
        "order": 128,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 8,
        "question": "ما ناتج الكود؟\n```\nconsole.log(Math.round(10.5));\nconsole.log(Math.floor(10.5));\n```",
        "options": [
          "يطبع 10 ثم 10",
          "يطبع 11 ثم 11",
          "يطبع 11 ثم 10",
          "يطبع 10 ثم 11"
        ],
        "answer": 2,
        "answerText": "يطبع 11 ثم 10",
        "explanation": "Math.round تقرّب لأقرب عدد صحيح فتعطي 11، أما Math.floor فتشيل الجزء العشري وتأخذ العدد الصحيح الأقل فتعطي 10."
      },
      {
        "id": "g10p-6-q09",
        "order": 129,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 9,
        "question": "ما ناتج الكود؟\n```\nconsole.log(Math.floor(7.8));\n```",
        "options": [
          "8",
          "7",
          "7.8",
          "0.8"
        ],
        "answer": 1,
        "answerText": "7",
        "explanation": "Math.floor لا تقرّب لأقرب عدد، بل تقطع الجزء العشري خالص وتأخذ العدد الصحيح الأقل، فتكون النتيجة 7 وليست 8."
      },
      {
        "id": "g10p-6-q10",
        "order": 130,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 10,
        "question": "ماذا ترجع الدالة Math.random()؟",
        "options": [
          "عددًا صحيحًا بين 1 و10",
          "القيمة 0.5 دائمًا",
          "رقمًا أكبر من 1 دائمًا",
          "رقمًا عشوائيًا بين 0 و1"
        ],
        "answer": 3,
        "answerText": "رقمًا عشوائيًا بين 0 و1",
        "explanation": "Math.random() ترجع رقمًا عشوائيًا بين 0 و1، وهي مفيدة في القرارات العشوائية، وقيمتها لا تكون ثابتة من مرة لأخرى."
      },
      {
        "id": "g10p-6-q11",
        "order": 131,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 11,
        "question": "ما الصحيح عن ناتج الكود؟\n```\nif (Math.random() >= 0.5) {\n    console.log(\"Lucky today\");\n} else {\n    console.log(\"Unlucky today\");\n}\n```",
        "options": [
          "يطبع Lucky today دائمًا",
          "يطبع Unlucky today دائمًا",
          "قد يطبع أيًا منهما بحسب القيمة العشوائية في كل تشغيل",
          "يطبع الجملتين معًا في كل تشغيل"
        ],
        "answer": 2,
        "answerText": "قد يطبع أيًا منهما بحسب القيمة العشوائية في كل تشغيل",
        "explanation": "إذا كانت القيمة العشوائية أكبر من أو تساوي 0.5 يُطبع Lucky today، وإلا يُطبع Unlucky today؛ فالناتج غير ثابت ولا تُطبع الجملتان معًا."
      },
      {
        "id": "g10p-6-q12",
        "order": 132,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 12,
        "question": "ما القيم الممكنة لناتج الكود؟\n```\nconsole.log(Math.floor(Math.random() * 10));\n```",
        "options": [
          "عدد صحيح من 0 إلى 9",
          "عدد صحيح من 1 إلى 10",
          "رقم عشري بين 0 و1",
          "القيمة 5 دائمًا"
        ],
        "answer": 0,
        "answerText": "عدد صحيح من 0 إلى 9",
        "explanation": "للحصول على رقم عشوائي أكبر نضرب ناتج Math.random() في 10، ولجعله عددًا صحيحًا نضعه داخل Math.floor، فتكون القيم الممكنة من 0 إلى 9، والقيمة نفسها غير ثابتة."
      },
      {
        "id": "g10p-6-q13",
        "order": 133,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 13,
        "question": "ما ناتج جمع نتيجتَي التقريب في الكود التالي؟\n```\nconsole.log(Math.round(4.5) + Math.round(4.4));\n```",
        "options": [
          "8",
          "9",
          "10",
          "18"
        ],
        "answer": 1,
        "answerText": "9",
        "explanation": "Math.round(4.5) ترجع 5 وMath.round(4.4) ترجع 4، ثم تُجمع قيمتا الإرجاع فيكون الناتج 9."
      },
      {
        "id": "g10p-6-q14",
        "order": 134,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 14,
        "question": "ما ناتج طرح أصغر قيمة من أكبر قيمة في الكود التالي؟\n```\nconsole.log(Math.max(3, 9, 7) - Math.min(3, 9, 7));\n```",
        "options": [
          "12",
          "3",
          "9",
          "6"
        ],
        "answer": 3,
        "answerText": "6",
        "explanation": "Math.max ترجع أكبر قيمة وهي 9، وMath.min ترجع أصغر قيمة وهي 3، والفرق بين قيمتَي الإرجاع 9 - 3 = 6."
      },
      {
        "id": "g10p-6-q15",
        "order": 135,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 15,
        "question": "أي اسم دالة صحيح حسب قواعد التسمية في الدرس؟",
        "options": [
          "splitThree",
          "3split",
          "split three",
          "split-three"
        ],
        "answer": 0,
        "answerText": "splitThree",
        "explanation": "اسم الدالة مثل اسم المتغير: حروف إنجليزية من غير مسافات ويبدأ بحرف؛ الخيار الثاني يبدأ برقم، والثالث فيه مسافة، والرابع فيه شرطة ليست حرفًا."
      },
      {
        "id": "g10p-6-q16",
        "order": 136,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 16,
        "question": "ما ناتج الكود عند استدعاء الدالة نفسها مرتين بقيم مختلفة؟\n```\nfunction perPerson(total, people) {\n    return total / people;\n}\nconsole.log(perPerson(200, 4));\nconsole.log(perPerson(200, 5));\n```",
        "options": [
          "يطبع 40 ثم 50",
          "يطبع 50 ثم 50",
          "يطبع 50 ثم 40",
          "يطبع 90 مرة واحدة"
        ],
        "answer": 2,
        "answerText": "يطبع 50 ثم 40",
        "explanation": "في الاستدعاء الأول يدخل 200 في total و4 في people فيرجع 50، وفي الثاني يدخل 200 و5 فيرجع 40؛ تعريف واحد للدالة يكفي لاستدعاءات متكررة بقيم مختلفة."
      },
      {
        "id": "g10p-6-q17",
        "order": 137,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 17,
        "question": "ما ناتج الكود؟ انتبه للفرق بين القطع والتقريب.\n```\nconsole.log(Math.floor(9.9) + Math.round(9.1));\n```",
        "options": [
          "18",
          "19",
          "20",
          "9"
        ],
        "answer": 0,
        "answerText": "18",
        "explanation": "Math.floor(9.9) تقطع الجزء العشري فترجع 9، وMath.round(9.1) تقرّب لأقرب عدد صحيح فترجع 9 أيضًا، ومجموعهما 18."
      },
      {
        "id": "g10p-6-q18",
        "order": 138,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 18,
        "question": "ما المشكلة في الكود التالي؟\n```\nfunction split3(total) {\n    return total / 3;\n}\nconsole.log(split4(90));\n```",
        "options": [
          "الرقم 90 لا يقبل القسمة على 3",
          "اسم الدالة في الاستدعاء مختلف عن اسمها عند التعريف",
          "كلمة return لا تُكتب داخل الدالة",
          "console.log لا تستطيع طباعة ناتج دالة"
        ],
        "answer": 1,
        "answerText": "اسم الدالة في الاستدعاء مختلف عن اسمها عند التعريف",
        "explanation": "الدالة معرّفة باسم split3 لكن الاستدعاء كتب split4، فلا يجد البرنامج دالة بهذا الاسم ويحدث خطأ؛ يجب أن يطابق اسم الاستدعاء اسم التعريف حرفيًا."
      },
      {
        "id": "g10p-6-q19",
        "order": 139,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 19,
        "question": "ما ناتج الكود بعد تخزين نتيجتَي الاستدعاءين في متغيرين؟\n```\nfunction split4(total) {\n    let result = total / 4;\n    return result;\n}\nlet first = split4(100);\nlet second = split4(60);\nconsole.log(first + second);\n```",
        "options": [
          "25",
          "15",
          "40",
          "160"
        ],
        "answer": 2,
        "answerText": "40",
        "explanation": "الاستدعاء الأول يرجع 100 / 4 = 25 فيُخزن في first، والثاني يرجع 60 / 4 = 15 فيُخزن في second، ومجموع قيمتَي الإرجاع 40."
      },
      {
        "id": "g10p-6-q20",
        "order": 140,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 20,
        "question": "ما ناتج الكود الذي يقطع الجزء العشري من ناتج الدالة؟\n```\nfunction split3(total) {\n    return total / 3;\n}\nconsole.log(Math.floor(split3(100)));\n```",
        "options": [
          "34",
          "100",
          "3",
          "33"
        ],
        "answer": 3,
        "answerText": "33",
        "explanation": "split3(100) ترجع 100 / 3 أي 33.333...، ثم تأخذ Math.floor هذه القيمة وتقطع جزأها العشري فتكون النتيجة 33."
      },
      {
        "id": "g10p-6-q21",
        "order": 141,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 21,
        "question": "أي كود يعرّف دالة اسمها average تأخذ رقمين وترجع متوسطهما؟",
        "options": [
          "function average(a, b) {\n    return a + b;\n}",
          "function average(a, b) {\n    return (a + b) / 2;\n}",
          "function average(a, b) {\n    return (a - b) / 2;\n}",
          "function average(a, b) {\n    let result = (a + b) / 2;\n}"
        ],
        "answer": 1,
        "answerText": "function average(a, b) {\n    return (a + b) / 2;\n}",
        "explanation": "متوسط رقمين هو مجموعهما مقسومًا على 2، ويجب إرجاع النتيجة بـ return؛ الخيار الأول يرجع المجموع فقط، والثالث يطرح بدل أن يجمع، والرابع يحسب النتيجة ولا يرجعها."
      },
      {
        "id": "g10p-6-q22",
        "order": 142,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 22,
        "question": "ما ناتج الكود الذي فيه دالة داخل دالة؟\n```\nconsole.log(Math.round(Math.max(4.2, 7.6)));\n```",
        "options": [
          "7",
          "4",
          "8",
          "12"
        ],
        "answer": 2,
        "answerText": "8",
        "explanation": "تتنفذ الدالة الداخلية أولًا: Math.max(4.2, 7.6) ترجع 7.6، ثم تقرّبها Math.round لأقرب عدد صحيح فتكون النتيجة 8."
      },
      {
        "id": "g10p-6-q23",
        "order": 143,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 23,
        "question": "أضفنا 1 إلى الرقم العشوائي الصحيح: ما القيم الممكنة لناتج الكود؟\n```\nconsole.log(Math.floor(Math.random() * 10) + 1);\n```",
        "options": [
          "عدد صحيح من 0 إلى 9",
          "عدد صحيح من 1 إلى 9",
          "عدد صحيح من 0 إلى 10",
          "عدد صحيح من 1 إلى 10"
        ],
        "answer": 3,
        "answerText": "عدد صحيح من 1 إلى 10",
        "explanation": "Math.floor(Math.random() * 10) تعطي عددًا صحيحًا من 0 إلى 9، وإضافة 1 تزيح المدى كله بمقدار واحد فيصبح من 1 إلى 10، والقيمة نفسها تختلف من تشغيل لآخر."
      },
      {
        "id": "g10p-6-q24",
        "order": 144,
        "lessonId": "g10p-6",
        "lessonNumber": 6,
        "lessonTitle": "الدوال",
        "questionNumber": 24,
        "question": "لماذا لا يطبع الكود الرقم 10؟\n```\nfunction doubleNumber(n) {\n    let result = n * 2;\n}\nconsole.log(doubleNumber(5));\n```",
        "options": [
          "لأن الدالة تحسب result لكنها لا ترجعه بـ return",
          "لأن اسم result ممنوع داخل الدوال",
          "لأن المعامل n لا يقبل قيمة رقمية",
          "لأن console.log لا تستطيع طباعة ناتج دالة"
        ],
        "answer": 0,
        "answerText": "لأن الدالة تحسب result لكنها لا ترجعه بـ return",
        "explanation": "الحساب يحدث داخل الدالة، لكن من دون return لا تصل النتيجة إلى مكان الاستدعاء، فلا تجد console.log قيمة 10 لتطبعها."
      }
    ]
  },
  {
    "lessonId": "g10p-7",
    "lessonNumber": 7,
    "lessonTitle": "الأنواع والمصفوفة",
    "questions": [
      {
        "id": "g10p-7-q01",
        "order": 145,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 1,
        "question": "أي كود يطبع 1+1 كما هي دون حسابها؟",
        "options": [
          "console.log(1 + 1);",
          "console.log(\"1 + 1\");",
          "console.log(Number(\"100\"));",
          "console.log(typeof 500);"
        ],
        "answer": 1,
        "answerText": "console.log(\"1 + 1\");",
        "explanation": "ما بين علامتي التنصيص نص يُطبع كما هو، أما 1 + 1 دون تنصيص فهي عملية حسابية ناتجها 2."
      },
      {
        "id": "g10p-7-q02",
        "order": 146,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 2,
        "question": "ما ناتج الكود؟\n```\nlet fee = \"1000 codycoins\";\nif (fee == \"1000 codycoins\") {\n  console.log(\"50 codycoins off\");\n}\n```",
        "options": [
          "1000",
          "1000 codycoins",
          "50 codycoins off",
          "لا يطبع شيئًا"
        ],
        "answer": 2,
        "answerText": "50 codycoins off",
        "explanation": "قيمة fee النصية تساوي النص الموجود في الشرط، فيُنفَّذ أمر الطباعة داخل if."
      },
      {
        "id": "g10p-7-q03",
        "order": 147,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 3,
        "question": "ما ناتج الكود؟\n```\nconsole.log(typeof 500);\nconsole.log(typeof \"500 codycoins\");\n```",
        "options": [
          "number ثم string",
          "string ثم number",
          "number ثم number",
          "string ثم string"
        ],
        "answer": 0,
        "answerText": "number ثم string",
        "explanation": "500 دون تنصيص رقم نوعه number، و\"500 codycoins\" بين تنصيص نص نوعه string."
      },
      {
        "id": "g10p-7-q04",
        "order": 148,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 4,
        "question": "أي مقارنة نتيجتها غير صحيحة لأن النوع مختلف رغم أن القيمة تبدو متساوية؟",
        "options": [
          "1 === 1",
          "\"1\" === \"1\"",
          "1 == \"1\"",
          "1 === \"1\""
        ],
        "answer": 3,
        "answerText": "1 === \"1\"",
        "explanation": "=== تقارن القيمة والنوع معًا، والرقم 1 نوعه مختلف عن النص \"1\"، أما == فتقارن القيمة فقط."
      },
      {
        "id": "g10p-7-q05",
        "order": 149,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 5,
        "question": "ما ناتج الكود؟\n```\nconsole.log(typeof Number(\"100\"));\nconsole.log(typeof String(100));\n```",
        "options": [
          "string ثم number",
          "number ثم string",
          "number ثم number",
          "string ثم string"
        ],
        "answer": 1,
        "answerText": "number ثم string",
        "explanation": "Number(\"100\") ترجع رقمًا، وString(100) ترجع نصًا، رغم أن شكلهما على الشاشة واحد."
      },
      {
        "id": "g10p-7-q06",
        "order": 150,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 6,
        "question": "عندنا let price = \"250\"; ونريد الحصول على الرقم 250. أي تعبير هو الصحيح؟\n```\nlet price = \"250\";\n```",
        "options": [
          "String(price)",
          "typeof price",
          "\"250\"",
          "Number(price)"
        ],
        "answer": 3,
        "answerText": "Number(price)",
        "explanation": "التحويل من نص إلى رقم يتم بـ Number()، أما String() فتحوّل الرقم إلى نص وtypeof تعرض النوع فقط."
      },
      {
        "id": "g10p-7-q07",
        "order": 151,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 7,
        "question": "أي كود يجمع درجات الحرارة السبع في مصفوفة واحدة كتابةً صحيحة؟",
        "options": [
          "let tempList = [36; 36; 26; 27; 28; 33; 36];",
          "let tempList = [36 36 26 27 28 33 36];",
          "let tempList = [36, 36, 26, 27, 28, 33, 36];",
          "let tempList = \"36, 36, 26, 27, 28, 33, 36\";"
        ],
        "answer": 2,
        "answerText": "let tempList = [36, 36, 26, 27, 28, 33, 36];",
        "explanation": "المصفوفة تُكتب بين قوسين مربعين وبين كل قيمة والتالية فاصلة، ووضع القيم بين تنصيص يجعلها نصًا واحدًا."
      },
      {
        "id": "g10p-7-q08",
        "order": 152,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 8,
        "question": "ما ناتج الكود؟\n```\nlet tempList = [36, 36, 26, 27, 28, 33, 36];\nconsole.log(tempList[4]);\n```",
        "options": [
          "28",
          "27",
          "33",
          "36"
        ],
        "answer": 0,
        "answerText": "28",
        "explanation": "العدّ في المصفوفة يبدأ من صفر، فالقيمة ذات الرقم 4 هي خامس قيمة وتساوي 28."
      },
      {
        "id": "g10p-7-q09",
        "order": 153,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 9,
        "question": "ما ناتج الكود؟\n```\nlet tempList = [36, 36, 26, 27, 28, 33, 36];\nconsole.log(tempList.length);\nconsole.log(tempList[6]);\n```",
        "options": [
          "6 ثم 36",
          "7 ثم 33",
          "6 ثم 33",
          "7 ثم 36"
        ],
        "answer": 3,
        "answerText": "7 ثم 36",
        "explanation": "length تقول إن المصفوفة فيها 7 قيم، وأرقامها من 0 إلى 6، فآخر قيمة رقمها 6 وتساوي 36."
      },
      {
        "id": "g10p-7-q10",
        "order": 154,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 10,
        "question": "ما ناتج الكود؟\n```\nlet scores = [10, 20, 30];\nlet total = 0;\nfor (let i = 0; i < 3; i++) {\n  total = total + scores[i];\n}\nconsole.log(total);\n```",
        "options": [
          "30",
          "60",
          "20",
          "0"
        ],
        "answer": 1,
        "answerText": "60",
        "explanation": "تبدأ total من صفر ثم تُضاف إليها القيم 10 و20 و30 واحدة بعد الأخرى، فيصبح المجموع 60."
      },
      {
        "id": "g10p-7-q11",
        "order": 155,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 11,
        "question": "المصفوفة tempList فيها 7 قيم. ما الخطأ في حدود هذا التكرار؟\n```\nlet tempList = [36, 36, 26, 27, 28, 33, 36];\nfor (let i = 0; i <= 7; i++) {\n  console.log(tempList[i]);\n}\n```",
        "options": [
          "سيقرأ قيمة برقم 7 وهي غير موجودة؛ الصحيح i < 7",
          "سيبدأ من القيمة الثانية؛ الصحيح أن يبدأ i من 1",
          "لن يقرأ آخر قيمة؛ الصحيح i <= 8",
          "لا يوجد خطأ، فأرقام القيم من 1 إلى 7"
        ],
        "answer": 0,
        "answerText": "سيقرأ قيمة برقم 7 وهي غير موجودة؛ الصحيح i < 7",
        "explanation": "قيم المصفوفة السبع أرقامها من 0 إلى 6، فالشرط i <= 7 يجعل التكرار يصل إلى الرقم 7 غير الموجود."
      },
      {
        "id": "g10p-7-q12",
        "order": 156,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 12,
        "question": "ما ناتج الكود؟\n```\nlet marks = [20, 30, 40];\nlet total = 0;\nfor (let i = 0; i < marks.length; i++) {\n  total = total + marks[i];\n}\nconsole.log(total / 3);\n```",
        "options": [
          "90",
          "40",
          "30",
          "20"
        ],
        "answer": 2,
        "answerText": "30",
        "explanation": "marks.length تساوي 3 فيمر التكرار على القيم كلها ومجموعها 90، والمتوسط 90 ÷ 3 = 30."
      },
      {
        "id": "g10p-7-q13",
        "order": 157,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 13,
        "question": "تتبّع الكود بعد تحويل قيمة age: ماذا يُطبع؟\n```\nlet age = \"15\";\nconsole.log(Number(age) + 5);\n```",
        "options": [
          "20",
          "155",
          "15",
          "5"
        ],
        "answer": 0,
        "answerText": "20",
        "explanation": "Number(age) تحوّل النص \"15\" إلى الرقم 15، ثم تُضاف إليه 5 فيكون الناتج 20."
      },
      {
        "id": "g10p-7-q14",
        "order": 158,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 14,
        "question": "قارن بين نتيجتي المقارنتين في هذا الكود: ماذا يُطبع بالترتيب؟\n```\nlet code = \"42\";\nconsole.log(code == 42);\nconsole.log(code === 42);\n```",
        "options": [
          "true ثم true",
          "false ثم false",
          "true ثم false",
          "false ثم true"
        ],
        "answer": 2,
        "answerText": "true ثم false",
        "explanation": "== تقارن القيمة فقط فتكون النتيجة true، أما === فتقارن القيمة والنوع، والنص \"42\" نوعه مختلف عن الرقم 42 فتكون false."
      },
      {
        "id": "g10p-7-q15",
        "order": 159,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 15,
        "question": "بعد تنفيذ التحويل في السطر الأول، ما نوع x وما نتيجة مقارنتها الصارمة بالرقم 7؟\n```\nlet x = String(7);\nconsole.log(typeof x);\nconsole.log(x === 7);\n```",
        "options": [
          "number ثم true",
          "string ثم false",
          "string ثم true",
          "number ثم false"
        ],
        "answer": 1,
        "answerText": "string ثم false",
        "explanation": "String(7) ترجع النص \"7\" فنوع x هو string، والمقارنة الصارمة مع الرقم 7 غير صحيحة لاختلاف النوع."
      },
      {
        "id": "g10p-7-q16",
        "order": 160,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 16,
        "question": "عندنا let score = 90; ونريد تحويل قيمتها إلى نص. أي تعبير يحقق ذلك؟\n```\nlet score = 90;\n```",
        "options": [
          "Number(score)",
          "typeof score",
          "score",
          "String(score)"
        ],
        "answer": 3,
        "answerText": "String(score)",
        "explanation": "التحويل من رقم إلى نص يتم بـ String()، أما typeof فتعرض النوع فقط ولا تحوّل القيمة."
      },
      {
        "id": "g10p-7-q17",
        "order": 161,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 17,
        "question": "من المصفوفة التالية، ما القيمة ذات الرقم 1 وكم عدد قيم المصفوفة؟\n```\nlet colors = [\"red\", \"green\", \"blue\"];\nconsole.log(colors[1]);\nconsole.log(colors.length);\n```",
        "options": [
          "red ثم 3",
          "green ثم 2",
          "green ثم 3",
          "blue ثم 3"
        ],
        "answer": 2,
        "answerText": "green ثم 3",
        "explanation": "العدّ يبدأ من صفر، فالقيمة ذات الرقم 1 هي \"green\"، وlength تساوي 3 لأن المصفوفة فيها ثلاث قيم."
      },
      {
        "id": "g10p-7-q18",
        "order": 162,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 18,
        "question": "احسب مجموع أول قيمة وآخر قيمة في المصفوفة كما يفعل الكود: ما الناتج؟\n```\nlet points = [5, 8, 13, 21];\nconsole.log(points[0] + points[3]);\n```",
        "options": [
          "26",
          "13",
          "21",
          "34"
        ],
        "answer": 0,
        "answerText": "26",
        "explanation": "points[0] تساوي 5 وpoints[3] تساوي 21، ومجموعهما 26."
      },
      {
        "id": "g10p-7-q19",
        "order": 163,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 19,
        "question": "يبدأ التكرار هنا من i = 1. ما الأسماء التي تُطبع وبالترتيب؟\n```\nlet names = [\"Ali\", \"Mona\", \"Sara\", \"Omar\"];\nfor (let i = 1; i < names.length; i++) {\n  console.log(names[i]);\n}\n```",
        "options": [
          "Ali ثم Mona ثم Sara ثم Omar",
          "Mona ثم Sara",
          "Ali ثم Mona ثم Sara",
          "Mona ثم Sara ثم Omar"
        ],
        "answer": 3,
        "answerText": "Mona ثم Sara ثم Omar",
        "explanation": "البدء من الرقم 1 يتخطى أول قيمة Ali، ويمر التكرار على Mona وSara وOmar حتى نهاية المصفوفة."
      },
      {
        "id": "g10p-7-q20",
        "order": 164,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 20,
        "question": "يجمع الكود قيم المصفوفة ثم يقسم المجموع على عددها. ما المتوسط المطبوع؟\n```\nlet values = [12, 18, 24];\nlet total = 0;\nfor (let i = 0; i < values.length; i++) {\n  total = total + values[i];\n}\nconsole.log(total / values.length);\n```",
        "options": [
          "54",
          "18",
          "24",
          "12"
        ],
        "answer": 1,
        "answerText": "18",
        "explanation": "المجموع 12 + 18 + 24 = 54، وvalues.length تساوي 3، فالمتوسط 54 ÷ 3 = 18."
      },
      {
        "id": "g10p-7-q21",
        "order": 165,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 21,
        "question": "أي تعبير يطبع آخر قيمة في arr مستخدمًا length، مهما كان عدد قيم المصفوفة؟\n```\nlet arr = [40, 50, 60, 70];\n```",
        "options": [
          "console.log(arr[arr.length]);",
          "console.log(arr[4]);",
          "console.log(arr[arr.length - 1]);",
          "console.log(arr[length - 1]);"
        ],
        "answer": 2,
        "answerText": "console.log(arr[arr.length - 1]);",
        "explanation": "length تساوي 4 لكن أرقام القيم من 0 إلى 3، لذلك رقم آخر قيمة هو arr.length - 1."
      },
      {
        "id": "g10p-7-q22",
        "order": 166,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 22,
        "question": "حدود التكرار هنا i < 2 فقط. ما المجموع الذي يُطبع؟\n```\nlet scores = [10, 20, 30, 40];\nlet total = 0;\nfor (let i = 0; i < 2; i++) {\n  total = total + scores[i];\n}\nconsole.log(total);\n```",
        "options": [
          "100",
          "70",
          "10",
          "30"
        ],
        "answer": 3,
        "answerText": "30",
        "explanation": "يمر التكرار على الرقمين 0 و1 فقط، فيجمع 10 + 20 = 30 ولا يصل إلى باقي القيم."
      },
      {
        "id": "g10p-7-q23",
        "order": 167,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 23,
        "question": "بعد التحويل في كل سطر، ما نتيجتا المقارنتين الصارمتين؟\n```\nconsole.log(Number(\"8\") === 8);\nconsole.log(String(8) === \"8\");\n```",
        "options": [
          "true ثم true",
          "true ثم false",
          "false ثم true",
          "false ثم false"
        ],
        "answer": 0,
        "answerText": "true ثم true",
        "explanation": "Number(\"8\") ترجع الرقم 8 فيطابق الرقم 8 قيمةً ونوعًا، وString(8) ترجع النص \"8\" فيطابق النص \"8\" قيمةً ونوعًا."
      },
      {
        "id": "g10p-7-q24",
        "order": 168,
        "lessonId": "g10p-7",
        "lessonNumber": 7,
        "lessonTitle": "الأنواع والمصفوفة",
        "questionNumber": 24,
        "question": "في المصفوفة التالية قيم من أنواع مختلفة. ما نوعا القيمتين اللتين يفحصهما الكود؟\n```\nlet data = [10, \"20\", 30];\nconsole.log(typeof data[1]);\nconsole.log(typeof data[2]);\n```",
        "options": [
          "number ثم string",
          "string ثم number",
          "string ثم string",
          "number ثم number"
        ],
        "answer": 1,
        "answerText": "string ثم number",
        "explanation": "data[1] هي \"20\" بين تنصيص فنوعها string، وdata[2] هي 30 دون تنصيص فنوعها number."
      }
    ]
  },
  {
    "lessonId": "g10p-8",
    "lessonNumber": 8,
    "lessonTitle": "باقي المنهج — HTML وCSS",
    "questions": [
      {
        "id": "g10p-8-q01",
        "order": 169,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 1,
        "question": "أي كود يكتب فقرة فيها كلمة Bread كتابةً صحيحة؟",
        "options": [
          "<p>Bread<p>",
          "</p>Bread<p>",
          "<p>Bread</p>",
          "p<Bread>/p"
        ],
        "answer": 2,
        "answerText": "<p>Bread</p>",
        "explanation": "الوسم يفتح ويُقفل وبينهما المحتوى، ووسم الفقرة هو <p> ووسم إغلاقه </p>."
      },
      {
        "id": "g10p-8-q02",
        "order": 170,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 2,
        "question": "ماذا تعرض الصفحة عند تنفيذ هذا الكود؟\n```\n<h1>Cody's Notepad</h1>\n<h2>Today's shopping list</h2>\n<p>Bread<br>Ham</p>\n```",
        "options": [
          "عنوان كبير، ثم عنوان أصغر، ثم Bread وHam في سطرين",
          "عنوان صغير، ثم عنوان أكبر منه، ثم Bread وHam في سطر واحد",
          "ثلاث فقرات بنفس الحجم",
          "عنوان كبير فقط، ولا يظهر باقي المحتوى"
        ],
        "answer": 0,
        "answerText": "عنوان كبير، ثم عنوان أصغر، ثم Bread وHam في سطرين",
        "explanation": "<h1> أكبر عنوان و<h2> عنوان أصغر منه، و<br> ينقل ما بعده إلى سطر جديد داخل الفقرة."
      },
      {
        "id": "g10p-8-q03",
        "order": 171,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 3,
        "question": "أي كود يعمل قائمة نقطية فيها عنصران؟",
        "options": [
          "<li><ul>Bread</ul><ul>Ham</ul></li>",
          "<ul>Bread, Ham</ul>",
          "<p><li>Bread</li><li>Ham</li></p>",
          "<ul><li>Bread</li><li>Ham</li></ul>"
        ],
        "answer": 3,
        "answerText": "<ul><li>Bread</li><li>Ham</li></ul>",
        "explanation": "القائمة النقطية تُكتب بـ <ul> وداخلها كل عنصر في وسم <li>."
      },
      {
        "id": "g10p-8-q04",
        "order": 172,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 4,
        "question": "أي وسم يعرض الصورة curry.png في الصفحة؟",
        "options": [
          "<p src=\"curry.png\">",
          "<img src=\"curry.png\">",
          "<ul src=\"curry.png\">",
          "<br src=\"curry.png\">"
        ],
        "answer": 1,
        "answerText": "<img src=\"curry.png\">",
        "explanation": "الصورة تُعرض بوسم <img> ويُكتب اسم ملفها داخل src."
      },
      {
        "id": "g10p-8-q05",
        "order": 173,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 5,
        "question": "أي زوج من التعليقات مكتوب كتابةً صحيحة؟",
        "options": [
          "في HTML: /* ملحوظة */ — وفي CSS: <!-- ملحوظة -->",
          "في HTML: <!-- ملحوظة --> — وفي CSS: <!-- ملحوظة -->",
          "في HTML: <!-- ملحوظة --> — وفي CSS: /* ملحوظة */",
          "في HTML: <p>ملحوظة</p> — وفي CSS: p { ملحوظة }"
        ],
        "answer": 2,
        "answerText": "في HTML: <!-- ملحوظة --> — وفي CSS: /* ملحوظة */",
        "explanation": "تعليق HTML يُكتب بين <!-- و-->، وتعليق CSS يُكتب بين /* و*/."
      },
      {
        "id": "g10p-8-q06",
        "order": 174,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 6,
        "question": "ما أثر كود CSS التالي على الصفحة؟\n```\nh1 {\n  color: red;\n}\n```",
        "options": [
          "يجعل كل الفقرات حمراء",
          "يجعل نص العنوان الكبير أحمر",
          "يكتب كلمة red عنوانًا في الصفحة",
          "يجعل خلفية الصفحة حمراء"
        ],
        "answer": 1,
        "answerText": "يجعل نص العنوان الكبير أحمر",
        "explanation": "نكتب اسم الوسم ثم الأوامر بين قوسين متعرجين، وcolor تغيّر لون النص، فتصبح عناوين h1 حمراء."
      },
      {
        "id": "g10p-8-q07",
        "order": 175,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 7,
        "question": "أي كود CSS يجعل نص الفقرات عريضًا؟",
        "options": [
          "p { font-weight: bold; }",
          "p { color: bold; }",
          "p { font-size: bold; }",
          "bold { p: font-weight; }"
        ],
        "answer": 0,
        "answerText": "p { font-weight: bold; }",
        "explanation": "سماكة الخط تُغيَّر بـ font-weight، وقيمة bold تجعل الخط عريضًا، وتُكتب الأوامر بعد اسم الوسم بين قوسين متعرجين."
      },
      {
        "id": "g10p-8-q08",
        "order": 176,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 8,
        "question": "عندنا فقرتان ونريد واحدة منهما فقط باللون الأزرق. أي كود هو الصحيح؟",
        "options": [
          "<p class=\"sea\">Hello</p>  و  sea { color: blue; }",
          "<p sea=\"class\">Hello</p>  و  .sea { color: blue; }",
          "<p class=\"sea\">Hello</p>  و  p { color: blue; }",
          "<p class=\"sea\">Hello</p>  و  .sea { color: blue; }"
        ],
        "answer": 3,
        "answerText": "<p class=\"sea\">Hello</p>  و  .sea { color: blue; }",
        "explanation": "الفئة (class) تعطي نفس الوسم أشكالًا مختلفة: نكتب class=\"sea\" في HTML و.sea في CSS لتطبيق الشكل على هذه الفقرة فقط."
      },
      {
        "id": "g10p-8-q09",
        "order": 177,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 9,
        "question": "ما الخطأ في كود CSS التالي؟\n```\np {\n  color blue;\n}\n```",
        "options": [
          "اسم الوسم p لا يُستخدم في CSS",
          "ينقص نقطتان رأسيتان بين الخاصية وقيمتها؛ الصحيح color: blue;",
          "القوسان المتعرجان لا يُستخدمان في CSS",
          "كلمة blue لا تصلح قيمة للون"
        ],
        "answer": 1,
        "answerText": "ينقص نقطتان رأسيتان بين الخاصية وقيمتها؛ الصحيح color: blue;",
        "explanation": "أمر CSS يُكتب اسم الخاصية ثم نقطتين رأسيتين ثم القيمة ثم فاصلة منقوطة، مثل color: blue;."
      },
      {
        "id": "g10p-8-q10",
        "order": 178,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 10,
        "question": "أي خاصية في CSS تُستخدم لتغيير حجم الخط؟",
        "options": [
          "color",
          "background",
          "font-size",
          "font-weight"
        ],
        "answer": 2,
        "answerText": "font-size",
        "explanation": "font-size لحجم الخط، أما color فلون النص وfont-weight لسماكة الخط وbackground للخلفية."
      },
      {
        "id": "g10p-8-q11",
        "order": 179,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 11,
        "question": "عندنا عنوان رئيسي بـ <h1> ونريد إضافة عنوان فرعي أصغر منه مباشرة. أي سطر هو الصحيح؟",
        "options": [
          "<h2>Shopping</h2>",
          "<p>Shopping</p>",
          "<br>Shopping</br>",
          "<ul>Shopping</ul>"
        ],
        "answer": 0,
        "answerText": "<h2>Shopping</h2>",
        "explanation": "العناوين من <h1> الأكبر إلى <h6>، فالعنوان الفرعي الأصغر من الرئيسي مباشرة يُكتب بـ <h2>."
      },
      {
        "id": "g10p-8-q12",
        "order": 180,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 12,
        "question": "أي كود CSS يجعل خلفية الفقرات صفراء دون تغيير لون نصها؟",
        "options": [
          "p { color: yellow; }",
          "p { background: yellow; }",
          "p { font-size: yellow; }",
          "yellow { background: p; }"
        ],
        "answer": 1,
        "answerText": "p { background: yellow; }",
        "explanation": "background تغيّر لون الخلفية، أما color فتغيّر لون النص نفسه."
      },
      {
        "id": "g10p-8-q13",
        "order": 181,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 13,
        "question": "ما الخطأ في سطر HTML التالي؟\n```\n<h1>Welcome</p>\n```",
        "options": [
          "كلمة Welcome لا تُكتب داخل عنوان",
          "وسم <h1> لا يحتاج إلى إغلاق",
          "وسم الإغلاق لا يطابق وسم الفتح؛ الصحيح </h1>",
          "العنوان يجب أن يكون داخل <ul>"
        ],
        "answer": 2,
        "answerText": "وسم الإغلاق لا يطابق وسم الفتح؛ الصحيح </h1>",
        "explanation": "كل وسم يفتح ويُقفل بوسم من نفس الاسم، فالعنوان الذي فُتح بـ <h1> يُقفل بـ </h1> لا بـ </p>."
      },
      {
        "id": "g10p-8-q14",
        "order": 182,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 14,
        "question": "ماذا يحدث للفقرتين عند تطبيق كود CSS هذا عليهما؟\n```\n<p class=\"note\">First</p>\n<p>Second</p>\n\n.note {\n  font-weight: bold;\n}\n```",
        "options": [
          "تصبح الفقرتان عريضتين",
          "لا تتغير أي فقرة",
          "تصبح الفقرة الثانية فقط عريضة",
          "تصبح الفقرة الأولى فقط عريضة"
        ],
        "answer": 3,
        "answerText": "تصبح الفقرة الأولى فقط عريضة",
        "explanation": "الفئة note مطبقة على الفقرة الأولى فقط، وfont-weight: bold تجعل خطها عريضًا دون الفقرة الثانية."
      },
      {
        "id": "g10p-8-q15",
        "order": 183,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 15,
        "question": "أي كود CSS يجعل العنوان الكبير أحمر وعريضًا معًا؟",
        "options": [
          "h1 { color: red; font-weight: bold; }",
          "p { color: red; font-weight: bold; }",
          "h1 { color: bold; font-weight: red; }",
          "h1 color: red; font-weight: bold;"
        ],
        "answer": 0,
        "answerText": "h1 { color: red; font-weight: bold; }",
        "explanation": "نكتب اسم الوسم h1 ثم الأوامر بين قوسين متعرجين: color: red للون الأحمر وfont-weight: bold للخط العريض."
      },
      {
        "id": "g10p-8-q16",
        "order": 184,
        "lessonId": "g10p-8",
        "lessonNumber": 8,
        "lessonTitle": "باقي المنهج — HTML وCSS",
        "questionNumber": 16,
        "question": "في أمر CSS التالي، ما اسم الخاصية التي تُغيَّر؟\n```\np {\n  color: blue;\n}\n```",
        "options": [
          "p",
          "color",
          "blue",
          "القوسان المتعرجان"
        ],
        "answer": 1,
        "answerText": "color",
        "explanation": "p اسم الوسم، وcolor اسم الخاصية، وblue قيمتها، وتُكتب الأوامر بين قوسين متعرجين."
      }
    ]
  }
];

export const allGrade10PlatformQuestions: Grade10PlatformQuestion[] =
  grade10PlatformQuestionGroups.flatMap(group => group.questions);

export const GRADE10_PLATFORM_QUESTION_COUNT =
  allGrade10PlatformQuestions.length;
