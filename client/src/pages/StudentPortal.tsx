import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileText,
  GraduationCap,
  Lightbulb,
  LockKeyhole,
  Map,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import { useTheme } from "@/contexts/ThemeContext";
import ArabicPhaseMeta from "@/components/ArabicPhaseMeta";
import { stripSectionNumberPrefix } from "@/lib/sectionTitle";
import { useDocumentLocale } from "@/hooks/useDocumentLocale";
import StudentPerformanceSection from "@/components/performance/StudentPerformanceSection";
import StudentAssignments from "@/components/StudentAssignments";
import {
  allPythonLessons,
  coreLessons,
  curriculumPhases,
  problemSolvingLessons,
  type CurriculumLesson,
} from "@/data/pythonCurriculum";
import {
  allScratchLessons,
  curriculumPhases as scratchPhases,
} from "@/data/scratchCurriculum";
import {
  allGrade10Lessons,
  curriculumPhases as grade10Phases,
  QUESTION_BANK_PHASE,
  questionBank,
  quickTrainingQuestions,
  type Grade10Lesson,
} from "@/data/grade10Curriculum";
import {
  allGrade10SchoolEnglishLessons,
  grade10EnglishPhases,
  GRADE10_ENGLISH_QUESTION_BANK_PHASE,
  GRADE10_ENGLISH_QUESTION_COUNT as GRADE10_ENGLISH_TOTAL_QUESTION_COUNT,
  completedEnglishLessonCount,
  schoolEnglishQuestionBank,
  schoolEnglishQuickQuestions,
} from "@/data/grade10SchoolEnglishCurriculum";
import {
  allGrade10PlatformLessons,
  completedPlatformLessonCount,
} from "@/data/grade10PlatformCurriculum";
import {
  allGrade11Lessons,
  allGrade11PlatformLessons,
  allGrade11PlatformPythonLessons,
  completedGrade11LessonCount,
  completedGrade11PlatformLessonCount,
  completedGrade11PythonLessonCount,
} from "@/data/grade11Curriculum";
import Grade10LessonContent, { renderGrade10Inline } from "@/components/Grade10LessonContent";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import Grade10PlatformPortal from "@/components/Grade10PlatformPortal";
import {
  Grade10TrackChooser,
  Grade10TrackSwitcher,
  type Grade10Track,
} from "@/components/Grade10TrackSelector";
import Grade11SchoolPortal from "@/components/Grade11SchoolPortal";
import Grade11PlatformPortal from "@/components/Grade11PlatformPortal";
import {
  Grade11TrackChooser,
  Grade11TrackSwitcher,
  type Grade11Track,
} from "@/components/Grade11TrackSelector";
import { useGrade10Progress } from "@/hooks/useGrade10Progress";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import {
  loadGrade10EnglishLessons,
  saveGrade10EnglishLessons,
  summarizeGrade10Progress,
} from "@/lib/grade10Progress";
import WebCourse from "@/components/WebCourse";
import PythonRunner from "@/components/PythonRunner";
import CertificateClaim from "@/components/CertificateClaim";
import ScratchBlocks from "@/components/ScratchBlocks";
import LessonArt, {
  LessonMini,
  MarkMini,
  PYTHON_LOGO,
  PYTHON_PHASES,
  SCRATCH_LOGO,
} from "@/components/LessonArt";
import CurriculumFigure from "@/components/CurriculumFigure";

type Track = "core" | "problem";
const courseCatalog = [
  {
    name: "Scratch",
    description: "قصص مرئية وألعاب وتفكير إبداعي",
    icon: Sparkles,
    color: "from-pink-500/20 to-rose-500/5",
  },
  {
    name: "Robotics",
    description: "ابنِ وتحمّل الأجهزة الذكية واستكشفها",
    icon: Target,
    color: "from-orange-500/20 to-amber-500/5",
  },
  {
    name: "Web",
    description: "أنشئ أول موقع إلكتروني وأفكارك الرقمية",
    icon: Code2,
    color: "from-cyan-500/20 to-blue-500/5",
  },
  {
    name: "Python",
    description: "رحلة خمسة أشهر من الأساسيات إلى حل المشكلات",
    icon: BookOpen,
    color: "from-violet-500/20 to-indigo-500/5",
  },
  {
    name: "Grade10",
    description: "أولى بكالوريا — البرمجة والذكاء الاصطناعي: مراجعة الفصل الدراسي الأول",
    icon: GraduationCap,
    color: "from-teal-500/20 to-emerald-500/5",
  },
  {
    name: "Grade11",
    description: "تانية بكالوريا — البرمجة والذكاء الاصطناعي: مراجعة الفصل الدراسي الأول",
    icon: GraduationCap,
    color: "from-sky-500/20 to-blue-500/5",
  },
] as const;

/**
 * The Baccalaureate course mark and unit names, mirroring PYTHON_LOGO and
 * PYTHON_PHASES: one cover for every session, one Arabic name per unit.
 */
const GRADE10_HERO = "/curriculum/grade10/hero-bac-ai.jpg";
const GRADE10_PHASES: Record<number, string> = Object.fromEntries(
  grade10Phases.map(item => [item.id, item.en]),
);
const GRADE10_ENGLISH_PHASES: Record<number, string> = Object.fromEntries(
  grade10EnglishPhases.map(item => [item.id, item.en]),
);

const text = {
  back: "العودة للرئيسية",
  title: "مساحة التعلم",
  sub: "كود الكورس يفتح لك الدروس والمنهج كامل",
  placeholder: "IDA-XXXXXXXX",
  unlock: "فتح الكورس",
  invalid: "هذا الكود غير صحيح أو غير مفعّل. تأكد منه وجرّب مرة أخرى.",
  welcome: "أهلًا",
  sessions: "جلسة",
  coreTrack: "مسار أساسيات Python",
  problemTrack: "مسار حل المشكلات",
  coreSub: "من print() إلى الدوال",
  problemSub: "تحديات تطبيقية للشهر الأخير",
  roadmap: "خريطة الخمسة أشهر",
  curriculum: "خريطة المنهج",
  progress: "تقدمك",
  phase: "المرحلة",
  lesson: "الجلسة",
  read: "دليل الدرس",
  topics: "الأفكار الأساسية",
  example: "جرّب المثال",
  run: "تشغيل المثال",
  copied: "تم نسخ الكود",
  copy: "نسخ الكود",
  mission: "مهمتك",
  complete: "علّم الجلسة كمكتملة",
  completed: "الجلسة مكتملة",
  quiz: "اختبر فهمك",
  submitQuiz: "أظهر نتيجتي",
  resetQuiz: "إعادة الاختبار",
  correct: "إجابة صحيحة",
  tryAgain: "اقرأ الشرح وحاول مرة أخرى",
  signOut: "تسجيل الخروج",
  noPython: "كورس Python غير مسجّل لهذا الطالب بعد.",
  tip: "نصيحة المدرّب",
  show: "إظهار الشرح",
  hide: "إخفاء الشرح",
};

export default function StudentPortal() {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [track, setTrack] = useState<Track>("core");
  const [activePhase, setActivePhase] = useState(1);
  const [activeLessonId, setActiveLessonId] = useState("s0");
  const [grade10Track, setGrade10Track] = useState<Grade10Track | null>(null);
  const [grade11Track, setGrade11Track] = useState<Grade11Track | null>(null);
  const [platformLessonId, setPlatformLessonId] = useState("g10p-1");
  const [platformShowQuestions, setPlatformShowQuestions] = useState(false);
  const [platformQuestionLesson, setPlatformQuestionLesson] = useState(1);
  const [englishCompletedLessons, setEnglishCompletedLessons] = useState<string[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const progressLoadedFor = useRef<string | null>(null);
  const [openSections, setOpenSections] = useState<number[]>([0, 1, 2]);
  const [zoomedImage, setZoomedImage] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<{ lessonId: string; score: number; total: number } | null>(null);
  const [portalView, setPortalView] = useState<
    "curriculum" | "performance" | "assignments"
  >("curriculum");
  const [signedOut, setSignedOut] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const query = trpc.portal.byCode.useQuery(
    { accessCode: code },
    { enabled: false, refetchInterval: LIVE_REFETCH_INTERVAL },
  );
  // A page reload has no access code in memory, but the signed HttpOnly cookie
  // issued at login can still restore the same student. The cookie is the only
  // thing the performance endpoint accepts — never a student id.
  const sessionQuery = trpc.portal.session.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const logout = trpc.portal.logout.useMutation();
  // A browser back/forward cache restore can show a stale student page after the
  // account was deleted or the session changed. Refetch the signed session.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void sessionQuery.refetch();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [sessionQuery.refetch]);
  const student =
    (signedOut ? null : query.data ?? sessionQuery.data) ?? null;
  const learning = trpc.portal.learning.useQuery(undefined, {
    enabled: Boolean(student),
    retry: false,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const completeLesson = trpc.portal.setLessonComplete.useMutation();
  const submitQuizMutation = trpc.portal.submitQuiz.useMutation();
  const grade10Progress = useGrade10Progress(student?.accessCode ?? null);
  const grade10EnglishProgress = useGrade10Progress(
    student?.accessCode ?? null,
    "english",
  );
  const enrolledCourses = useMemo(() => student?.courses ?? [], [student]);
  const enrolledCount = enrolledCourses.length;
  // Single course â†’ open directly. Multiple courses â†’ chooser until one is picked.
  const autoCourse = enrolledCount === 1 ? (enrolledCourses[0] ?? null) : null;
  const effectiveCourse = selectedCourse ?? autoCourse;
  const showChooser = Boolean(student) && enrolledCount > 1 && !selectedCourse;
  const isScratch = effectiveCourse === "Scratch";
  const isGrade10 = effectiveCourse === "Grade10";
  const isGrade11 = effectiveCourse === "Grade11";
  const isEnglishTrack = isGrade10 && grade10Track === "english";
  const courseName = effectiveCourse ?? "Python";
  // Lesson material stays English LTR for Python/Scratch and the English
  // Grade10 track; the two Arabic Grade10 tracks read right-to-left.
  const contentDir = isGrade10 && !isEnglishTrack ? "rtl" : "ltr";
  const contentLang = isGrade10 && !isEnglishTrack ? "ar" : "en";
  // The portal chrome stays Arabic RTL; the English track subtree overrides it.
  useDocumentLocale("ar", "rtl");
  const curriculumLessons = isScratch
    ? allScratchLessons
    : isEnglishTrack
      ? allGrade10SchoolEnglishLessons
      : isGrade10
        ? allGrade10Lessons
        : allPythonLessons;
  const curriculumCoreLessons = isScratch
    ? allScratchLessons.filter(lesson => lesson.kind === "core")
    : isEnglishTrack
      ? allGrade10SchoolEnglishLessons
      : isGrade10
        ? allGrade10Lessons
        : coreLessons;
  const curriculumProblemLessons = isScratch
    ? allScratchLessons.filter(lesson => lesson.kind === "problem")
    : isEnglishTrack
      ? allGrade10SchoolEnglishLessons.filter(lesson => lesson.kind === "problem")
      : isGrade10
        ? allGrade10Lessons
        : problemSolvingLessons;
  // Grade10's Arabic school/platform tracks keep server-accounted completion
  // ids together; the English track keeps its own localStorage keys so no
  // track ever overwrites another and no server schema change is needed.
  const grade10AllLessonIds = useMemo(
    () =>
      [
        ...allGrade10Lessons.map(lesson => lesson.id),
        ...allGrade10PlatformLessons.map(lesson => lesson.id),
      ],
    [],
  );
  const grade10EnglishLessonIds = useMemo(
    () => allGrade10SchoolEnglishLessons.map(lesson => lesson.id),
    [],
  );
  const grade11AllLessonIds = useMemo(
    () => [
      ...allGrade11Lessons.map(lesson => lesson.id),
      ...allGrade11PlatformLessons.map(lesson => lesson.id),
      ...allGrade11PlatformPythonLessons.map(lesson => lesson.id),
    ],
    [],
  );
  const courseProgressLessonIds = useMemo(
    () =>
      isGrade11
        ? grade11AllLessonIds
        : isGrade10
          ? grade10AllLessonIds
          : curriculumLessons.map(lesson => lesson.id),
    [isGrade10, isGrade11, grade10AllLessonIds, grade11AllLessonIds, curriculumLessons],
  );
  useEffect(() => {
    if (!student) return;
    // Web has its own component and cache key; Python/Scratch/Grade10/Grade11 own this one.
    if (
      courseName !== "Python" &&
      courseName !== "Scratch" &&
      courseName !== "Grade10" &&
      courseName !== "Grade11"
    )
      return;
    const courseKey = `idev-progress-${student.accessCode}-${courseName}`;
    const loadKey = `${student.accessCode}-${courseName}`;
    if (!learning.data && progressLoadedFor.current !== loadKey) {
      progressLoadedFor.current = loadKey;
      try {
        const raw = localStorage.getItem(courseKey);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          setCompletedLessons(
            Array.isArray(parsed)
              ? parsed.filter((x): x is string => typeof x === "string")
              : []
          );
        } else {
          // migration Ù…Ù† Ø§Ù„Ù…ÙØªØ§Ø­ Ø§Ù„Ù‚Ø¯ÙŠÙ… Ø§Ù„Ù…Ø´ØªØ±Ùƒ (ÙƒØ§Ù† Ø¨ÙŠØ®Ù„Ø· Python Ùˆ Scratch Ù…Ø¹ Ø¨Ø¹Ø¶)
          const legacyKey = `idev-progress-${student.accessCode}`;
          const legacyRaw = localStorage.getItem(legacyKey);
          if (legacyRaw) {
            const parsed: unknown = JSON.parse(legacyRaw);
            const list = Array.isArray(parsed)
              ? parsed.filter((x): x is string => typeof x === "string")
              : [];
            // ÙÙ„ØªØ±Ø© Ø¹Ù„Ù‰ Ø¯Ø±ÙˆØ³ Ø§Ù„ÙƒÙˆØ±Ø³ Ø§Ù„Ø­Ø§Ù„ÙŠ ÙÙ‚Ø·
            const validIds = new Set(courseProgressLessonIds);
            setCompletedLessons(list.filter(id => validIds.has(id)));
          } else {
            setCompletedLessons([]);
          }
        }
      } catch {
        setCompletedLessons([]);
      }
      return;
    }
    try {
      localStorage.setItem(courseKey, JSON.stringify(completedLessons));
    } catch {
      /* storage unavailable */
    }
  }, [student, completedLessons, courseName, learning.data]);
  useEffect(() => {
    if (!student || !learning.data) return;
    if (
      courseName !== "Python" &&
      courseName !== "Scratch" &&
      courseName !== "Grade10" &&
      courseName !== "Grade11"
    )
      return;
    const ids = new Set(courseProgressLessonIds);
    setCompletedLessons(
      learning.data.completed
        .filter(item => item.course === courseName && ids.has(item.lessonId))
        .map(item => item.lessonId),
    );
  }, [student, courseName, courseProgressLessonIds, learning.data]);
  // Every Grade10 visit starts on the clear three-track chooser; choosing
  // another course also resets the chooser for the next Grade10 entry.
  useEffect(() => {
    setGrade10Track(null);
    setGrade11Track(null);
    setPlatformLessonId("g10p-1");
    setPlatformShowQuestions(false);
    setPlatformQuestionLesson(1);
  }, [student?.id]);
  useEffect(() => {
    if (effectiveCourse !== "Grade10") {
      setGrade10Track(null);
    }
  }, [effectiveCourse]);
  useEffect(() => {
    if (effectiveCourse !== "Grade11") {
      setGrade11Track(null);
    }
  }, [effectiveCourse]);
  // English lesson completion is independent and device-local (own key),
  // mirroring the school track's 18 lessons without touching server schemas.
  useEffect(() => {
    if (!student?.accessCode) {
      setEnglishCompletedLessons([]);
      return;
    }
    const storage = typeof window !== "undefined" ? window.localStorage : null;
    setEnglishCompletedLessons(
      loadGrade10EnglishLessons(
        storage,
        student.accessCode,
        grade10EnglishLessonIds,
      ),
    );
  }, [student?.accessCode, grade10EnglishLessonIds]);
  const journey =
    portalView === "performance"
      ? "أدائي"
      : portalView === "assignments"
        ? "واجباتي"
        : showChooser
        ? "اختر كورسك"
        : isGrade11
          ? grade11Track === null
            ? "اختر منهجك في تانية بكالوريا"
            : "رحلتك في تانية بكالوريا"
          : isGrade10
            ? grade10Track === null
              ? "اختر منهجك في أولى بكالوريا"
              : isEnglishTrack
                ? "Your Grade 10 journey — School Curriculum English"
                : "رحلتك في أولى بكالوريا"
            : `رحلتك في ${courseName}`;
  const questionBankPhase = isEnglishTrack
    ? GRADE10_ENGLISH_QUESTION_BANK_PHASE
    : QUESTION_BANK_PHASE;
  const phases = isScratch
    ? scratchPhases
    : isGrade10
      ? isEnglishTrack
        ? [...grade10EnglishPhases, GRADE10_ENGLISH_QUESTION_BANK_PHASE]
        : [...grade10Phases, QUESTION_BANK_PHASE]
      : curriculumPhases;
  // The Baccalaureate roadmap ends with interactive assessment banks and
  // quick-training questions. They are open from first entry in every track;
  // per-question progress is local to the student's access code.
  const bankMode = isGrade10 && activePhase === questionBankPhase.id;
  const [activeBankWeek, setActiveBankWeek] = useState(1);
  const [bankClosedParts, setBankClosedParts] = useState<number[]>([]);
  const activeQuick = isGrade10 && activeBankWeek === 0;
  const grade10QuestionBankGroups = isEnglishTrack
    ? schoolEnglishQuestionBank
    : questionBank;
  const grade10QuickTraining = isEnglishTrack
    ? schoolEnglishQuickQuestions
    : quickTrainingQuestions;
  const activeGrade10Progress = isEnglishTrack
    ? grade10EnglishProgress
    : grade10Progress;
  const grade10TotalQuestionCount = isEnglishTrack
    ? GRADE10_ENGLISH_TOTAL_QUESTION_COUNT
    : 271;
  const activeBank = activeQuick
    ? null
    : grade10QuestionBankGroups.find(group => group.id === activeBankWeek) ??
      grade10QuestionBankGroups[0];
  const activeWeekQuestions = activeQuick
    ? grade10QuickTraining
    : activeBank?.parts.flatMap(part => part.questions) ?? [];
  const activeWeekProgress = summarizeGrade10Progress(
    activeWeekQuestions,
    activeGrade10Progress.state.records,
  );
  const quickProgress = summarizeGrade10Progress(
    grade10QuickTraining,
    activeGrade10Progress.state.records,
  );
  const visibleLessons = useMemo(
    () =>
      curriculumLessons.filter(
        lesson => lesson.kind === track && lesson.phase === activePhase
      ),
    [activePhase, track, curriculumLessons]
  );
  const selectedLesson: CurriculumLesson =
    curriculumLessons.find(lesson => lesson.id === activeLessonId) ||
    curriculumCoreLessons[0] ||
    curriculumLessons[0];
  const selectedGrade10Lesson = isGrade10
    ? (selectedLesson as Grade10Lesson)
    : null;
  const validCompletedLessons = useMemo(() => {
    const validIds = new Set(
      (isGrade10 ? allGrade10Lessons : curriculumLessons).map(
        lesson => lesson.id,
      ),
    );
    return completedLessons.filter(id => validIds.has(id));
  }, [completedLessons, curriculumLessons, isGrade10]);
  const validEnglishCompletedLessons = useMemo(() => {
    const validIds = new Set(grade10EnglishLessonIds);
    return englishCompletedLessons.filter(id => validIds.has(id));
  }, [englishCompletedLessons, grade10EnglishLessonIds]);
  const activeCompletedLessons = isEnglishTrack
    ? validEnglishCompletedLessons
    : validCompletedLessons;
  const activeCompletedSet = useMemo(
    () => new Set(activeCompletedLessons),
    [activeCompletedLessons],
  );
  const completionPercent =
    curriculumLessons.length === 0
      ? 0
      : Math.round(
          (activeCompletedLessons.length / curriculumLessons.length) * 100
        );
  const quizScore = selectedLesson.quiz.reduce(
    (score, item, index) =>
      score + (quizAnswers[index] === item.answer ? 1 : 0),
    0
  );
  const shownQuizScore =
    quizResult?.lessonId === selectedLesson.id ? quizResult.score : quizScore;
  const shownQuizTotal =
    quizResult?.lessonId === selectedLesson.id
      ? quizResult.total
      : selectedLesson.quiz.length;
  // Ø£ÙˆÙ„ Ù…Ø§ Ø§Ù„ÙƒÙˆØ±Ø³ ÙŠØªÙØªØ­ (Ø£Ùˆ ÙŠØªØ¨Ø¯Ù„)ØŒ Ø§ÙØªØ­ Ø¹Ù„Ù‰ Ø£ÙˆÙ„ Ø¯Ø±Ø³ ÙÙŠÙ‡ Ø¹Ù„Ù‰ Ø·ÙˆÙ„
  useEffect(() => {
    const first = curriculumCoreLessons[0] || curriculumLessons[0];
    if (first) {
      setActiveLessonId(first.id);
      setActivePhase(first.phase);
      setTrack(first.kind);
      setOpenSections([0, 1, 2]);
      setQuizAnswers({});
      setQuizSubmitted(false);
    }
  }, [courseName]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSelectedCourse(null);
    setSignedOut(false);
    setSubmitted(true);
    await query.refetch();
  };
  const signOut = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      /* the cookie may already be gone — still return to the gate */
    }
    setSignedOut(true);
    setSubmitted(false);
    setCode("");
    setSelectedCourse(null);
    setGrade10Track(null);
    setGrade11Track(null);
    setPlatformLessonId("g10p-1");
    setPlatformShowQuestions(false);
    setPlatformQuestionLesson(1);
    setEnglishCompletedLessons([]);
    setPortalView("curriculum");
    await sessionQuery.refetch();
    // The gate renders from `signedOut`; no full reload is needed. Keep the URL
    // on /student so signing out never lands on the public home page.
    window.history.replaceState(null, "", "/student");
  };
  const chooseTrack = (nextTrack: Track) => {
    const pool = isScratch
      ? allScratchLessons
      : isEnglishTrack
        ? allGrade10SchoolEnglishLessons
        : isGrade10
          ? allGrade10Lessons
          : allPythonLessons;
    const corePool = pool.filter(lesson => lesson.kind === "core");
    const problemPool = pool.filter(lesson => lesson.kind === "problem");
    const targetPool = nextTrack === "core" ? corePool : problemPool;
    if (targetPool.length === 0) return;
    const firstPhase = Math.min(...targetPool.map(lesson => lesson.phase));
    const firstLesson =
      targetPool.find(lesson => lesson.phase === firstPhase) || targetPool[0];
    setTrack(nextTrack);
    setActivePhase(firstPhase);
    setActiveLessonId(firstLesson.id);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };
  const chooseGrade10Track = (nextTrack: Grade10Track) => {
    if (nextTrack === grade10Track) return;
    setGrade10Track(nextTrack);
    if (nextTrack === "platform") {
      if (
        !allGrade10PlatformLessons.some(
          lesson => lesson.id === platformLessonId,
        )
      ) {
        setPlatformLessonId(allGrade10PlatformLessons[0]!.id);
      }
      return;
    }
    if (nextTrack === "school") {
      setTrack("core");
      setActivePhase(1);
      setActiveLessonId(allGrade10Lessons[0]!.id);
    } else if (nextTrack === "english") {
      setTrack("core");
      setActivePhase(1);
      setActiveLessonId(allGrade10SchoolEnglishLessons[0]!.id);
    }
    setQuizAnswers({});
    setQuizSubmitted(false);
  };
  const chooseGrade11Track = (nextTrack: Grade11Track) => {
    if (nextTrack === grade11Track) return;
    setGrade11Track(nextTrack);
  };
  const choosePhase = (phaseId: number) => {
    const pool = isScratch
      ? allScratchLessons
      : isEnglishTrack
        ? allGrade10SchoolEnglishLessons
        : isGrade10
          ? allGrade10Lessons
          : allPythonLessons;
    // Only the Python course splits into a second track for the later phases.
    const nextTrack: Track =
      !isScratch && !isGrade10 && phaseId >= 4 ? "problem" : "core";
    const first =
      pool.find(
        lesson => lesson.phase === phaseId && lesson.kind === nextTrack
      ) || pool.find(lesson => lesson.phase === phaseId);
    setTrack(first ? first.kind : nextTrack);
    setActivePhase(phaseId);
    if (first) setActiveLessonId(first.id);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };
  const chooseLesson = (lesson: CurriculumLesson) => {
    setActiveLessonId(lesson.id);
    setOpenSections([0, 1, 2]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    window.setTimeout(
      () =>
        document
          .getElementById("lesson-detail")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      20
    );
  };
  const copyCode = (codeText: string) => {
    navigator.clipboard.writeText(codeText);
    toast.success(text.copied);
  };
  const runExample = () =>
    toast.success("المثال جاهز للتجربة في محرر Python");
  const toggleLessonCompletion = async (lessonId: string) => {
    const isDone = completedLessons.includes(lessonId);
    try {
      await completeLesson.mutateAsync({
        course: courseName as "Scratch" | "Web" | "Python" | "Grade10" | "Grade11",
        lessonId,
        completed: !isDone,
      });
      setCompletedLessons(current =>
        isDone
          ? current.filter(id => id !== lessonId)
          : current.includes(lessonId)
            ? current
            : [...current, lessonId]
      );
      toast.success(
        isDone ? "أُعيدت الجلسة إلى قيد التعلم" : "أحسنت! اكتملت الجلسة",
      );
      void learning.refetch();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تعذّر حفظ تقدمك. جرّب مرة أخرى.",
      );
    }
  };
  const toggleComplete = () => toggleLessonCompletion(selectedLesson.id);
  const toggleEnglishLessonCompletion = (lessonId: string) => {
    const isDone = validEnglishCompletedLessons.includes(lessonId);
    const next = isDone
      ? validEnglishCompletedLessons.filter(id => id !== lessonId)
      : [...validEnglishCompletedLessons, lessonId];
    setEnglishCompletedLessons(next);
    const storage = typeof window !== "undefined" ? window.localStorage : null;
    saveGrade10EnglishLessons(storage, student?.accessCode, next);
    toast.success(
      isDone
        ? "Lesson marked as not completed."
        : "Well done! Lesson completed.",
    );
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="min-h-screen bg-background text-foreground"
    >
      <header className="mx-auto mb-6 flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-3 py-3 sm:mb-8 sm:gap-4 sm:px-5 sm:py-5 lg:px-8">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 sm:gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-primary/20">
            <img
              src="https://res.cloudinary.com/alhiemg0/image/upload/f_auto,q_auto/logo.png"
              alt="iDeveloper"
              className="h-full w-full object-cover"
            />
          </span>
          <span className="hidden whitespace-nowrap text-sm font-semibold leading-5 sm:inline">
            أكاديمية البرمجة والروبوتات للأطفال
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {student ? (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3 text-xs sm:hidden"
              disabled={logout.isPending}
              onClick={signOut}
            >
              {text.signOut}
            </Button>
          ) : null}
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-card/70 px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-foreground sm:px-4 sm:text-sm"
          >
            {text.back}
          </Link>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="تبديل الوضع الليلي"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {sessionQuery.isLoading && !student ? (
        <main className="mx-auto flex min-h-[calc(100vh-90px)] max-w-7xl items-center justify-center px-5 pb-16 lg:px-8">
          <div className="w-full max-w-5xl space-y-4" role="status" aria-live="polite">
            <div className="mx-auto h-8 w-2/3 animate-pulse rounded-xl bg-muted" />
            <div className="mx-auto h-4 w-1/2 animate-pulse rounded-xl bg-muted" />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map(item => (
                <div key={item} className="h-28 animate-pulse rounded-[1.5rem] bg-muted" />
              ))}
            </div>
            <div className="mx-auto h-40 max-w-xl animate-pulse rounded-[2rem] bg-muted" />
            <p className="text-center text-sm text-muted-foreground">
              جارٍ استعادة جلستك…
            </p>
          </div>
        </main>
      ) : !student ? (
        <main className="mx-auto flex min-h-[calc(100vh-90px)] max-w-7xl items-center px-5 pb-16 lg:px-8">
          <div className="w-full">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">
                اختر كورسك وابدأ رحلتك
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
                استخدم كود الكورس لفتح كل الدروس والمنهج كامل.
              </p>
            </div>
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {courseCatalog.map(course => {
                const Icon = course.icon;
                return (
                  <div
                    key={course.name}
                    className={`group rounded-[1.75rem] border border-border bg-gradient-to-br ${course.color} p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl`}
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-background/80 text-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-6 text-center text-xl font-bold">{course.name}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {course.description}
                    </p>
                    <div className="mt-6 text-xs font-semibold text-muted-foreground">
                      تظهر التفاصيل بعد إدخال الكود
                    </div>
                  </div>
                );
              })}
            </div>
            <Card className="mx-auto mt-8 max-w-xl rounded-[2rem] border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <LockKeyhole className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-2xl font-bold">دخول الطالب</h2>
                <p className="mt-2 text-sm text-muted-foreground">{text.sub}</p>
                <form onSubmit={submit} className="mt-5 space-y-3">
                  <Label
                    htmlFor="student-access-code"
                    className="mb-1 block text-start text-sm font-medium"
                  >
                    كود دخول الطالب
                  </Label>
                  <Input
                    id="student-access-code"
                    value={code}
                    dir="ltr"
                    onChange={event =>
                      setCode(event.target.value.toUpperCase())
                    }
                    placeholder={text.placeholder}
                    className="h-13 rounded-2xl bg-background px-5 text-center font-mono tracking-widest"
                  />
                  <Button
                    className="h-13 w-full rounded-2xl text-base"
                    disabled={!code || query.isFetching}
                  >
                    {query.isFetching ? "..." : text.unlock}
                    <ArrowRight className="ms-2 h-5 w-5" />
                  </Button>
                </form>
                {submitted && !student && !query.isFetching && (
                  <p className="mt-4 text-sm text-destructive">
                    {text.invalid}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-7xl px-5 pb-20 pt-8 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-5 sm:mb-8 md:flex-row md:items-end">
            <div>
              <div className="text-sm font-semibold text-primary">
                {text.welcome}، <bdi>{student.name}</bdi>
              </div>
              <h1
                dir={isEnglishTrack ? "ltr" : undefined}
                className="mt-3 break-words text-4xl font-bold tracking-tight md:text-6xl"
              >
                {journey}
              </h1>
            </div>
            <Button
              variant="outline"
              className="hidden rounded-full sm:inline-flex"
              disabled={logout.isPending}
              onClick={signOut}
            >
              {text.signOut}
            </Button>
          </div>
          <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-card/60 p-2">
            <Button
              variant={portalView === "curriculum" ? "default" : "ghost"}
              className="h-11 w-full gap-1 rounded-xl px-1 text-xs sm:gap-2 sm:px-3 sm:text-sm"
              onClick={() => setPortalView("curriculum")}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              مساحة التعلم
            </Button>
            <Button
              variant={portalView === "performance" ? "default" : "ghost"}
              className="h-11 w-full gap-1 rounded-xl px-1 text-xs sm:gap-2 sm:px-3 sm:text-sm"
              onClick={() => setPortalView("performance")}
            >
              <BarChart3 className="h-4 w-4 shrink-0" />
              أدائي
            </Button>
            <Button
              variant={portalView === "assignments" ? "default" : "ghost"}
              className="h-11 w-full gap-1 rounded-xl px-1 text-xs sm:gap-2 sm:px-3 sm:text-sm"
              onClick={() => setPortalView("assignments")}
            >
              <FileText className="h-4 w-4 shrink-0" />
              واجباتي
            </Button>
          </div>
          {portalView === "performance" ? (
            <StudentPerformanceSection />
          ) : portalView === "assignments" ? (
            <StudentAssignments course={effectiveCourse} />
          ) : (
            <>
          {enrolledCount > 1 && selectedCourse && (
            <div className="mb-6 flex flex-wrap gap-2">
              {enrolledCourses.map(course => (
                <Button
                  key={course}
                  variant={selectedCourse === course ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => setSelectedCourse(course)}
                >
                  {course}
                </Button>
              ))}
              <Button
                variant="ghost"
                className="rounded-full"
                onClick={() => setSelectedCourse(null)}
              >
                كل الكورسات
              </Button>
            </div>
          )}
          {showChooser && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courseCatalog
                .filter(course =>
                  enrolledCourses.includes(course.name as never)
                )
                .map(course => {
                  const Icon = course.icon;
                  return (
                    <button
                      key={course.name}
                      type="button"
                      onClick={() => setSelectedCourse(course.name)}
                      className={`group rounded-[1.75rem] border border-border bg-gradient-to-br ${course.color} p-6 text-start transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-background/80 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h2 className="mt-6 text-xl font-bold">{course.name}</h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {course.description}
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                        افتح الكورس
                        <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
          {student.courses?.includes("Grade11") && effectiveCourse === "Grade11" && (
            <div id="python-course" className="scroll-mt-6 space-y-5">
              {grade11Track === null ? (
                <Grade11TrackChooser
                  schoolCompleted={completedGrade11LessonCount(
                    completedLessons,
                  )}
                  platformCompleted={completedGrade11PlatformLessonCount(
                    completedLessons,
                  )}
                  pythonCompleted={completedGrade11PythonLessonCount(
                    completedLessons,
                  )}
                  onChoose={chooseGrade11Track}
                />
              ) : (
                <Grade11TrackSwitcher
                  track={grade11Track}
                  onChange={chooseGrade11Track}
                  schoolCompleted={completedGrade11LessonCount(
                    completedLessons,
                  )}
                  platformCompleted={completedGrade11PlatformLessonCount(
                    completedLessons,
                  )}
                  pythonCompleted={completedGrade11PythonLessonCount(
                    completedLessons,
                  )}
                />
              )}
              {grade11Track === "school" && (
                <Grade11SchoolPortal
                  accessCode={student.accessCode}
                  completedLessonIds={completedLessons}
                  onToggleLessonComplete={toggleLessonCompletion}
                  completePending={completeLesson.isPending}
                />
              )}
              {grade11Track === "platform" && (
                <Grade11PlatformPortal
                  accessCode={student.accessCode}
                  completedLessonIds={completedLessons}
                  onToggleLessonComplete={toggleLessonCompletion}
                  completePending={completeLesson.isPending}
                />
              )}
            </div>
          )}
          {(student.courses?.includes("Python") ||
            student.courses?.includes("Scratch") ||
            student.courses?.includes("Grade10")) &&
          (effectiveCourse === "Python" ||
            effectiveCourse === "Scratch" ||
            effectiveCourse === "Grade10") ? (
            <>
              {isGrade10 && grade10Track === null && (
                <div id="python-course" className="scroll-mt-6">
                  <Grade10TrackChooser
                    schoolCompleted={validCompletedLessons.length}
                    platformCompleted={completedPlatformLessonCount(
                      completedLessons,
                    )}
                    englishCompleted={completedEnglishLessonCount(
                      validEnglishCompletedLessons,
                    )}
                    onChoose={chooseGrade10Track}
                  />
                </div>
              )}
              {isGrade10 && grade10Track !== null && (
                <Grade10TrackSwitcher
                  track={grade10Track}
                  onChange={chooseGrade10Track}
                  schoolCompleted={validCompletedLessons.length}
                  platformCompleted={completedPlatformLessonCount(
                    completedLessons,
                  )}
                  englishCompleted={completedEnglishLessonCount(
                    validEnglishCompletedLessons,
                  )}
                />
              )}
              {isGrade10 && grade10Track === "platform" && (
                <div id="python-course" className="scroll-mt-6">
                  <Grade10PlatformPortal
                    accessCode={student.accessCode}
                    completedLessonIds={completedLessons}
                    onToggleLessonComplete={toggleLessonCompletion}
                    completePending={completeLesson.isPending}
                    selectedLessonId={platformLessonId}
                    onSelectLesson={setPlatformLessonId}
                    showQuestions={platformShowQuestions}
                    onShowQuestionsChange={setPlatformShowQuestions}
                    questionLessonNumber={platformQuestionLesson}
                    onQuestionLessonNumberChange={setPlatformQuestionLesson}
                  />
                </div>
              )}
              {(!isGrade10 || grade10Track === "school" || isEnglishTrack) && (
              <div
                id="python-course"
                dir={isGrade10 ? contentDir : undefined}
                lang={isGrade10 ? contentLang : undefined}
                data-grade10-school-track={
                  isGrade10 ? (isEnglishTrack ? "english" : "school") : undefined
                }
                className="scroll-mt-6"
              >
                <div className="grid gap-4">
                  <Card className="overflow-hidden rounded-[2rem] border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card">
                    <CardContent className="p-6 md:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="text-2xl font-bold sm:text-3xl">
                            {isGrade10
                              ? isEnglishTrack
                                ? "Curriculum Map"
                                : "خريطة المنهج"
                              : text.curriculum}
                          </h2>
                          <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                            {isGrade10
                              ? isEnglishTrack
                                ? "Grade 10 — Programming and Artificial Intelligence: a complete first-term review with simplified explanations and textbook wording to memorize."
                                : "أولى بكالوريا — البرمجة والذكاء الاصطناعي: مراجعة شاملة للفصل الدراسي الأول بشرح مبسّط ونصوص الكتاب للحفظ."
                              : isScratch
                                ? "رحلة أربعة أشهر عبر الألعاب، من أول خطوة إلى التحدي الأخير."
                                : "رحلة خمسة أشهر من الأساسيات إلى حل المشكلات."}
                          </p>
                        </div>
                        {isScratch ? (
                          <div className="hidden overflow-hidden rounded-2xl bg-white ring-1 ring-border sm:block">
                            <img
                              src={SCRATCH_LOGO}
                              alt="Scratch"
                              className="h-16 w-16 object-contain p-1"
                            />
                          </div>
                        ) : isGrade10 ? (
                          <div className="hidden rounded-2xl bg-primary/10 p-4 text-primary sm:block">
                            <GraduationCap className="h-7 w-7" />
                          </div>
                        ) : (
                          <div className="hidden rounded-2xl bg-primary/10 p-4 text-primary sm:block">
                            <Trophy className="h-7 w-7" />
                          </div>
                        )}
                      </div>
                      <div className="mt-7 flex items-center justify-between text-sm sm:text-base">
                        <span>
                          {isGrade10
                            ? isEnglishTrack
                              ? "Your progress"
                              : "تقدمك"
                            : text.progress}
                        </span>
                        <b>{completionPercent}%</b>
                      </div>
                      <Progress
                        value={completionPercent}
                        className="mt-2 h-3"
                      />
                      <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
                        {isGrade10 && isEnglishTrack
                          ? "Your lesson progress is saved on this device under your access code. It is not an instructor assessment."
                          : "شريط التقدم محفوظ في حسابك على الخادم ويُحدَّث تلقائيًا، وليس تقييمًا من المدرّب. التقدم الرسمي يظهر في «أدائي»."}
                      </p>
                      {!isGrade10 && !isGrade11 && (
                        <CertificateClaim
                          studentName={student.name}
                          courseName={courseName}
                          complete={completionPercent === 100}
                        />
                      )}
                    </CardContent>
                  </Card>
                </div>
                <div className="mt-8 grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
                  <aside className="min-w-0 space-y-4">
                    <div className="rounded-2xl border border-border bg-card p-4">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                          <Map className="h-4 w-4 text-primary" />
                          {isGrade10
                            ? isEnglishTrack
                              ? "Curriculum Map"
                              : "خريطة المراحل"
                            : isScratch
                              ? "خريطة الأربعة أشهر"
                              : text.roadmap}
                        </div>
                        <span className="text-xs text-muted-foreground sm:text-sm">
                          {isGrade10
                            ? isEnglishTrack
                              ? `${grade10EnglishPhases.length} units + question bank`
                              : `${grade10Phases.length} وحدات + بنك أسئلة`
                            : `${phases.length} مراحل`}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {phases.map(item => {
                          const isQuestionBankPhase =
                            isGrade10 && item.id === questionBankPhase.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              data-grade10-phase-id={item.id}
                              onClick={() => choosePhase(item.id)}
                              className={`w-full rounded-xl border p-3 text-start transition ${activePhase === item.id ? "border-primary bg-primary/10" : "border-border/70 hover:border-primary/40"}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground sm:text-sm">
                                  {isGrade10
                                    ? isEnglishTrack
                                      ? isQuestionBankPhase
                                        ? "Question Bank"
                                        : `Unit ${("textbookUnit" in item ? item.textbookUnit : null) ?? item.id}`
                                      : isQuestionBankPhase
                                        ? "الأسئلة"
                                        : `الوحدة ${("textbookUnit" in item ? item.textbookUnit : null) ?? item.id}`
                                    : `الشهر ${item.month}`}
                                </span>
                                <span
                                  className={`h-2 w-2 rounded-full bg-gradient-to-r ${item.color}`}
                                />
                              </div>
                              <div
                                dir={contentDir}
                                className="mt-1 text-sm font-bold sm:text-base"
                              >
                                {item.en}
                              </div>
                              <div className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                {isEnglishTrack ? (
                                  item.meta
                                ) : (
                                  <ArabicPhaseMeta meta={item.meta} />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {bankMode ? (
                      <div className="rounded-2xl border border-border bg-card p-4">
                        <div className="mb-3 text-sm font-semibold sm:text-base">
                          {isEnglishTrack
                            ? "Question Bank & Practice"
                            : "بنك التقييمات والتدريب"}
                        </div>
                        <div className="space-y-2">
                          {grade10QuestionBankGroups.map(group => {
                            const groupQuestions = group.parts.flatMap(
                              part => part.questions,
                            );
                            const groupProgress = summarizeGrade10Progress(
                              groupQuestions,
                              activeGrade10Progress.state.records,
                            );
                            return (
                              <button
                                key={group.id}
                                type="button"
                                aria-current={
                                  activeBankWeek === group.id ? "page" : undefined
                                }
                                onClick={() => setActiveBankWeek(group.id)}
                                className={`w-full rounded-xl border p-3 text-start transition ${activeBankWeek === group.id ? "border-primary bg-primary/10 shadow-sm" : "border-border/70 hover:border-primary/40"}`}
                              >
                                <div className="text-sm font-bold leading-6">
                                  {sanitizeGrade10DisplayText(group.title)}
                                </div>
                                <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                                  <span>
                                    {isEnglishTrack
                                      ? `${group.parts.length} parts · ${groupQuestions.length} questions`
                                      : `${group.parts.length} أجزاء · ${groupQuestions.length} سؤالًا`}
                                  </span>
                                  <span>{`${groupProgress.answered}/${groupProgress.total} · ${groupProgress.percent}%`}</span>
                                </div>
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-current={
                              activeBankWeek === 0 ? "page" : undefined
                            }
                            onClick={() => setActiveBankWeek(0)}
                            className={`w-full rounded-xl border p-3 text-start transition ${activeBankWeek === 0 ? "border-primary bg-primary/10 shadow-sm" : "border-border/70 hover:border-primary/40"}`}
                          >
                            <div className="text-sm font-bold leading-6">
                              {isEnglishTrack
                                ? "Quick extra practice — one question per lesson"
                                : "تدريب إضافي سريع — سؤال لكل درس"}
                            </div>
                            <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                              <span>
                                {isEnglishTrack
                                  ? `${quickProgress.total} questions`
                                  : `${quickProgress.total} سؤالًا`}
                              </span>
                              <span>{`${quickProgress.answered}/${quickProgress.total} · ${quickProgress.percent}%`}</span>
                            </div>
                          </button>
                        </div>
                      </div>
                    ) : (
                    <div className="rounded-2xl border border-border bg-card p-4">
                      <div className="mb-3 text-sm font-semibold sm:text-base">
                        {isEnglishTrack
                          ? `Phase ${activePhase}`
                          : `${text.phase} ${activePhase}`}
                      </div>
                      <div className="space-y-2">
                        {visibleLessons.map(lesson => (
                          <button
                            key={lesson.id}
                            type="button"
                            data-grade10-lesson-button={lesson.id}
                            aria-current={
                              selectedLesson.id === lesson.id
                                ? "page"
                                : undefined
                            }
                            onClick={() => chooseLesson(lesson)}
                            className={`w-full rounded-xl border p-3 text-start transition ${selectedLesson.id === lesson.id ? "border-primary bg-primary/10 shadow-sm" : "border-border/70 hover:border-primary/40"}`}
                          >
                            <div className="flex items-center gap-3">
                              {isScratch ? (
                                <MarkMini>
                                  <Sparkles className="h-5 w-5" />
                                </MarkMini>
                              ) : (
                                <LessonMini
                                  logo={isGrade10 ? GRADE10_HERO : PYTHON_LOGO}
                                  alt={
                                    isGrade10
                                      ? isEnglishTrack
                                        ? "Grade 10 — English"
                                        : "أولى بكالوريا"
                                      : "Python"
                                  }
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-xs text-primary sm:text-sm">
                                    {String(lesson.number).padStart(2, "0")}
                                  </span>
                                  <CheckCircle2
                                    className={`h-4 w-4 shrink-0 ${activeCompletedSet.has(lesson.id) ? "text-emerald-500" : "text-muted-foreground"}`}
                                  />
                                </div>
                                <div
                                  dir={contentDir}
                                  className="mt-1 truncate text-start text-sm font-bold sm:text-base"
                                >
                                  {isGrade10
                                    ? sanitizeGrade10DisplayText(lesson.title)
                                    : lesson.title}
                                </div>
                              </div>
                            </div>
                            <div
                              dir={contentDir}
                              className="mt-2 line-clamp-2 text-start text-xs text-muted-foreground sm:text-sm"
                            >
                              {isGrade10
                                ? sanitizeGrade10DisplayText(
                                    (lesson as Grade10Lesson).reference,
                                  )
                                : lesson.subtitle}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                    )}
                  </aside>
                  {!bankMode && (
                  <section id="lesson-detail" className="min-w-0 scroll-mt-6">
                    <Card
                      className={`overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br ${selectedLesson.accent}`}
                    >
                      <CardContent className="p-0">
                        <div className={`border-b border-white/10 bg-card/70 backdrop-blur md:p-9 ${isGrade10 ? "p-4 sm:p-7" : "p-7"}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="rounded-full">
                              {isGrade10
                                ? isEnglishTrack
                                  ? "School Curriculum — English"
                                  : "أولى بكالوريا"
                                : selectedLesson.kind === "problem"
                                  ? "حل المشكلات"
                                  : isScratch
                                    ? "Scratch"
                                    : "أساسيات Python"}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="rounded-full"
                            >
                              {isGrade10
                                ? isEnglishTrack
                                  ? `Unit ${selectedGrade10Lesson?.textbookUnit ?? selectedLesson.phase}`
                                  : `الوحدة ${selectedGrade10Lesson?.textbookUnit ?? selectedLesson.phase}`
                                : `الشهر ${selectedLesson.month}`}
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                              {isEnglishTrack ? "Lesson" : text.lesson}{" "}
                              <bdi dir="ltr" className="inline-block">
                                {selectedLesson.number} / {curriculumLessons.length}
                              </bdi>
                            </Badge>
                          </div>
                          <h2
                            dir={contentDir}
                            className="mt-5 break-words text-start text-2xl font-bold sm:text-3xl md:text-5xl"
                          >
                            {isGrade10
                              ? sanitizeGrade10DisplayText(selectedLesson.title)
                              : selectedLesson.title}
                          </h2>
                          {isGrade10 && selectedGrade10Lesson ? (
                            <>
                              {selectedGrade10Lesson.idea ? (
                                <p
                                  dir={contentDir}
                                  className="mt-3 max-w-4xl whitespace-pre-line text-start text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
                                >
                                  {renderGrade10Inline(selectedGrade10Lesson.idea)}
                                </p>
                              ) : null}
                              <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
                                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                                <span dir={contentDir} className="break-words">
                                  {isEnglishTrack
                                    ? "Book reference: "
                                    : "مرجع الكتاب: "}
                                  {sanitizeGrade10DisplayText(
                                    selectedGrade10Lesson.reference,
                                  )}
                                </span>
                              </div>
                            </>
                          ) : (
                            <p
                              dir={contentDir}
                              className="mt-3 text-start text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
                            >
                              {selectedLesson.subtitle}
                            </p>
                          )}
                          <LessonArt
                            lesson={selectedLesson}
                            unitNumber={
                              isGrade10
                                ? selectedGrade10Lesson?.textbookUnit
                                : undefined
                            }
                            total={curriculumLessons.length}
                            phaseNames={
                              isScratch
                                ? {}
                                : isGrade10
                                  ? isEnglishTrack
                                    ? GRADE10_ENGLISH_PHASES
                                    : GRADE10_PHASES
                                  : PYTHON_PHASES
                            }
                            logo={
                              isScratch
                                ? SCRATCH_LOGO
                                : isGrade10
                                  ? GRADE10_HERO
                                  : PYTHON_LOGO
                            }
                            mark={
                              !isScratch ? (
                                <BookOpen className="h-28 w-28" />
                              ) : undefined
                            }
                            alt={
                              isScratch
                                ? "Scratch"
                                : isGrade10
                                  ? isEnglishTrack
                                    ? "Grade 10 — School Curriculum English"
                                    : "أولى بكالوريا"
                                  : "Python"
                            }
                            labels={{
                              session: isGrade10
                                ? isEnglishTrack
                                  ? "Lesson"
                                  : "الدرس"
                                : "الجلسة",
                              month: isGrade10
                                ? isEnglishTrack
                                  ? "Unit"
                                  : "الوحدة"
                                : "الشهر",
                              phase: isEnglishTrack ? "Phase" : "المرحلة",
                            }}
                          />
                        </div>
                        <div className={`space-y-4 md:p-9 ${isGrade10 ? "p-4 sm:p-7" : "p-7"}`}>
                          {isGrade10 && selectedGrade10Lesson ? (
                            <Grade10LessonContent
                              key={selectedGrade10Lesson.id}
                              lesson={selectedGrade10Lesson}
                              locale={isEnglishTrack ? "en" : "ar"}
                            />
                          ) : (
                          selectedLesson.sections.map((section, index) => {
                            const isOpen = openSections.includes(index);
                            return (
                              <div
                                key={section.title}
                                className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
                              >
                                <button
                                  type="button"
                                  dir={contentDir}
                                  onClick={() =>
                                    setOpenSections(current =>
                                      isOpen
                                        ? current.filter(item => item !== index)
                                        : [...current, index]
                                    )
                                  }
                                  className="flex w-full items-center justify-between gap-4 p-5 text-start"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm text-primary">
                                      {index + 1}
                                    </span>
                                    <span
                                      dir={contentDir}
                                      className="min-w-0 break-words text-start text-lg font-bold"
                                    >
                                      {stripSectionNumberPrefix(section.title)}
                                    </span>
                                  </div>
                                  {isOpen ? (
                                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                  ) : (
                                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                  )}
                                </button>
                                {isOpen && (
                                  <div className="border-t border-border/70 p-5 pt-4">
                                    <div
                                      dir={contentDir}
                                      className="max-w-3xl space-y-2 break-words"
                                    >
                                      {(section.body ?? "")
                                        .split("\n")
                                        .map((line, li) => {
                                          const trimmed = line.trim();
                                          if (!trimmed) return null;
                                          if (
                                            trimmed.startsWith("•") ||
                                            trimmed.startsWith("-")
                                          )
                                            return (
                                              <div
                                                key={li}
                                                className="flex gap-2.5 leading-7 text-muted-foreground"
                                              >
                                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                                  •
                                                </span>
                                                <span>
                                                  {trimmed.replace(
                                                    /^[•-]\s*/,
                                                    ""
                                                  )}
                                                </span>
                                              </div>
                                            );
                                          if (/^\d+\./.test(trimmed)) {
                                            const dot = trimmed.indexOf(".");
                                            return (
                                              <div
                                                key={li}
                                                className="flex gap-2.5 leading-7 text-muted-foreground"
                                              >
                                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                                                  {trimmed.slice(0, dot)}
                                                </span>
                                                <span>
                                                  {trimmed
                                                    .slice(dot + 1)
                                                    .trim()}
                                                </span>
                                              </div>
                                            );
                                          }
                                          return (
                                            <p
                                              key={li}
                                              className="leading-8 text-muted-foreground"
                                            >
                                              {trimmed}
                                            </p>
                                          );
                                        })}
                                    </div>
                                    {section.images &&
                                      section.images.length > 0 && (
                                        <div
                                          className={`mt-5 grid gap-4 ${section.images.length > 1 ? "sm:grid-cols-2" : "max-w-3xl"}`}
                                        >
                                          {section.images.map(src => (
                                            <CurriculumFigure
                                              key={src}
                                              src={src}
                                              alt={section.title}
                                              onZoom={(s, c) =>
                                                setZoomedImage({
                                                  src: s,
                                                  caption: c,
                                                })
                                              }
                                            />
                                          ))}
                                        </div>
                                      )}
                                    {section.videos &&
                                      section.videos.length > 0 && (
                                        <div className="mt-5 grid gap-4 max-w-3xl">
                                          {section.videos.map(src => (
                                            <video
                                              key={src}
                                              src={src}
                                              controls
                                              preload="metadata"
                                              playsInline
                                              className="w-full rounded-2xl border border-border/70 bg-black"
                                            />
                                          ))}
                                        </div>
                                      )}
                                    {section.starterCode ||
                                    section.solutionCode ? (
                                      <div className="mt-5 space-y-4">
                                        <div>
                                          <div className="mb-2 text-sm font-bold">
                                            {isScratch
                                              ? "جرّب بنفسك"
                                              : "جرّب بنفسك — محرر فارغ"}
                                          </div>
                                          {isScratch ? (
                                            <ScratchBlocks
                                              code={
                                                section.starterCode ??
                                                "# Write your code here\n"
                                              }
                                              label="جرّب بنفسك"
                                              copyLabel={text.copy} copiedLabel={text.copied}
                                            />
                                          ) : (
                                            <PythonRunner
                                              code={
                                                section.starterCode ??
                                                "# Write your code here\n"
                                              }
                                              exampleLabel="جرّب بنفسك — محرر فارغ"
                                              runLabel={text.run}
                                              copyLabel={text.copy} copiedLabel={text.copied}
                                            />
                                          )}
                                        </div>
                                        {section.solutionCode && (
                                          <div>
                                            <div className="mb-2 text-sm font-bold">
                                              الحل — قارن بإجابتك
                                            </div>
                                            {isScratch ? (
                                              <ScratchBlocks
                                                code={section.solutionCode}
                                                label="الحل — قارن بإجابتك"
                                                copyLabel={text.copy} copiedLabel={text.copied}
                                              />
                                            ) : (
                                              <PythonRunner
                                                code={section.solutionCode}
                                                exampleLabel="الحل — قارن بإجابتك"
                                                runLabel={text.run}
                                                copyLabel={text.copy} copiedLabel={text.copied}
                                              />
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      section.code && (
                                        <div className="mt-5">
                                          {isScratch ? (
                                            <ScratchBlocks
                                              code={section.code}
                                              label={text.example}
                                              copyLabel={text.copy} copiedLabel={text.copied}
                                            />
                                          ) : (
                                            <PythonRunner
                                              code={section.code}
                                              exampleLabel={text.example}
                                              runLabel={text.run}
                                              copyLabel={text.copy} copiedLabel={text.copied}
                                            />
                                          )}
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })
                          )}
                          {!isGrade10 && selectedLesson.challenge && (
                          <div className="overflow-hidden rounded-2xl border border-primary/20 bg-card/80">
                            <div className="flex items-start gap-3 p-5">
                              <Zap className="mt-1 h-5 w-5 shrink-0 text-primary" />
                              <div className="flex-1">
                                <div className="font-bold">
                                  الواجب المنزلي
                                </div>
                                <div
                                  dir={contentDir}
                                  className="mt-2 max-w-3xl space-y-2"
                                >
                                  {(selectedLesson.challenge ?? "")
                                    .split("\n")
                                    .map((line, li) => {
                                      const trimmed = line.trim();
                                      if (!trimmed) return null;
                                      if (
                                        trimmed.startsWith("•") ||
                                        trimmed.startsWith("-")
                                      )
                                        return (
                                          <div
                                            key={li}
                                            className="flex gap-2.5 leading-7 text-muted-foreground"
                                          >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                              •
                                            </span>
                                            <span>
                                              {trimmed.replace(
                                                /^[•-]\s*/,
                                                ""
                                              )}
                                            </span>
                                          </div>
                                        );
                                      const num =
                                        trimmed.match(/^(\d+)[.)]\s*(.*)$/);
                                      if (num)
                                        return (
                                          <div
                                            key={li}
                                            className="flex gap-2.5 leading-7 text-muted-foreground"
                                          >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                                              {num[1]}
                                            </span>
                                            <span>{num[2]}</span>
                                          </div>
                                        );
                                      return (
                                        <p
                                          key={li}
                                          className="leading-8 text-muted-foreground"
                                        >
                                          {trimmed}
                                        </p>
                                      );
                                    })}
                                </div>
                              </div>
                            </div>
                            {!isScratch && !isGrade10 && (
                              <div className="border-t border-border/70 p-5 pt-4">
                                <PythonRunner
                                  key={selectedLesson.id}
                                  code={"# Write your homework solution here\n"}
                                  exampleLabel="كودك — اكتبه واضغط تشغيل"
                                  runLabel="تشغيل"
                                  copyLabel={text.copy} copiedLabel={text.copied}
                                />
                              </div>
                            )}
                          </div>
                          )}
                          {!isGrade10 && selectedLesson.quiz.length > 0 && (
                          <div className="rounded-2xl border border-border bg-card/80 p-5">
                            <div className="mb-5 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 font-bold">
                                <Trophy className="h-5 w-5 text-amber-500" />
                                {text.quiz}
                                <span className="text-sm font-semibold text-muted-foreground">
                                  {`${selectedLesson.quiz.length} أسئلة`}
                                </span>
                              </div>
                              {quizSubmitted && (
                                <Badge
                                  variant={
                                    quizScore === selectedLesson.quiz.length
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  <bdi dir="ltr" className="inline-block">
                                    {shownQuizScore}/{shownQuizTotal}
                                  </bdi>
                                </Badge>
                              )}
                            </div>
                            <div className="space-y-5">
                              {selectedLesson.quiz.map((item, index) => (
                                <div key={item.question}>
                                  <div
                                    dir={contentDir}
                                    className="text-start font-semibold"
                                  >
                                    {index + 1}. {item.question}
                                  </div>
                                  {item.questionImages &&
                                    item.questionImages.length > 0 && (
                                      <div className="mt-3 grid max-w-2xl gap-3 sm:grid-cols-2">
                                        {item.questionImages.map(src => (
                                          <button
                                            key={src}
                                            type="button"
                                            onClick={() =>
                                              setZoomedImage({
                                                src,
                                                caption: item.question,
                                              })
                                            }
                                            className="overflow-hidden rounded-xl border border-border/70 bg-white transition hover:border-primary/50"
                                          >
                                            <img
                                              src={src}
                                              alt={item.question}
                                              loading="lazy"
                                              className="max-h-40 w-full object-contain p-1"
                                            />
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  <div className="mt-3 grid gap-2 break-words sm:grid-cols-2">
                                    {item.options.map((option, optionIndex) => (
                                      <button
                                        type="button"
                                        key={option}
                                        onClick={() => {
                                          setQuizAnswers(current => ({
                                            ...current,
                                            [index]: optionIndex,
                                          }));
                                          setQuizSubmitted(false);
                                          setQuizResult(null);
                                        }}
                                        dir={contentDir}
                                        className={`rounded-xl border p-3 text-start text-sm transition ${quizAnswers[index] === optionIndex ? "border-primary bg-primary/10" : "border-border/70 hover:border-primary/40"}`}
                                      >
                                        {item.optionImages?.[optionIndex] &&
                                        item.optionImages[optionIndex]!.length >
                                          0 ? (
                                          <span className="block space-y-2">
                                            {item.optionImages[
                                              optionIndex
                                            ]!.map(src => (
                                              <img
                                                key={src}
                                                src={src}
                                                alt={option}
                                                loading="lazy"
                                                className="mx-auto max-h-32 w-full rounded-lg bg-white object-contain p-1"
                                              />
                                            ))}
                                            <span className="block text-xs leading-5 text-muted-foreground">
                                              {option}
                                            </span>
                                          </span>
                                        ) : /^https?:\/\/\S+\.(png|jpe?g|webp|gif|svg)(\?\S*)?$/i.test(
                                            option
                                          ) ? (
                                          <img
                                            src={option}
                                            alt={`اختيار الإجابة ${optionIndex + 1}`}
                                            loading="lazy"
                                            className="mx-auto max-h-44 w-full rounded-lg bg-white object-contain"
                                          />
                                        ) : (
                                          option
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                  {quizSubmitted && (
                                    <div
                                      className={`mt-3 rounded-xl p-3 text-sm leading-6 ${quizAnswers[index] === item.answer ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}
                                    >
                                      <div>
                                        {quizAnswers[index] === item.answer
                                          ? text.correct
                                          : text.tryAgain}
                                      </div>
                                      <div
                                        dir={contentDir}
                                        className="mt-1 text-start"
                                      >
                                        {item.explanation}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                              <Button
                                type="button"
                                className="min-h-11 w-full sm:w-auto"
                                title="أجب عن كل الأسئلة أولًا"
                                disabled={
                                  submitQuizMutation.isPending ||
                                  Object.keys(quizAnswers).length <
                                    selectedLesson.quiz.length
                                }
                                onClick={async () => {
                                  const total = selectedLesson.quiz.length;
                                  const answers = selectedLesson.quiz.map(
                                    (_, index) => quizAnswers[index] ?? -1
                                  );
                                  try {
                                    // The server recalculates this from its own
                                    // answer key; the client never sends a score.
                                    const result = await submitQuizMutation.mutateAsync({
                                      course: courseName as "Scratch" | "Web" | "Python" | "Grade10" | "Grade11",
                                      lessonId: selectedLesson.id,
                                      answers,
                                    });
                                    setQuizResult({
                                      lessonId: selectedLesson.id,
                                      score: result.score,
                                      total: result.total,
                                    });
                                    setQuizSubmitted(true);
                                    if (result.completed) {
                                      setCompletedLessons(current =>
                                        current.includes(selectedLesson.id)
                                          ? current
                                          : [...current, selectedLesson.id]
                                      );
                                      toast.success(
                                        result.score === result.total
                                          ? `ممتاز ${result.score}/${result.total}! اكتملت الجلسة`
                                          : `أحسنت ${result.score}/${result.total}! اكتملت الجلسة`,
                                      );
                                    } else {
                                      toast.success(
                                        `نتيجتك: ${result.score}/${result.total} — تحتاج 60% على الأقل لإتمام الجلسة`,
                                      );
                                    }
                                    void learning.refetch();
                                  } catch (error) {
                                    toast.error(
                                      error instanceof Error
                                        ? error.message
                                        : "تعذّر حفظ نتيجة الاختبار",
                                    );
                                  }
                                }}
                              >
                                {text.submitQuiz}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-11 w-full sm:w-auto"
                                onClick={() => {
                                  setQuizAnswers({});
                                  setQuizSubmitted(false);
                                  setQuizResult(null);
                                }}
                              >
                                <RotateCcw className="me-2 h-4 w-4" />
                                {text.resetQuiz}
                              </Button>
                            </div>
                          </div>
                          )}
                          <Button
                            type="button"
                            data-grade10-complete-lesson
                            className="h-14 w-full rounded-2xl text-base"
                            variant={
                              activeCompletedSet.has(selectedLesson.id)
                                ? "outline"
                                : "default"
                            }
                            onClick={
                              isEnglishTrack
                                ? () =>
                                    toggleEnglishLessonCompletion(
                                      selectedLesson.id,
                                    )
                                : toggleComplete
                            }
                            disabled={!isEnglishTrack && completeLesson.isPending}
                          >
                            <CheckCircle2 className="me-2 h-5 w-5" />
                            {activeCompletedSet.has(selectedLesson.id)
                              ? isEnglishTrack
                                ? "Lesson completed"
                                : "تمت هذه الجلسة"
                              : isEnglishTrack
                                ? "Mark lesson complete"
                                : text.complete}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </section>
                  )}
                  {bankMode && (
                  <section
                    className="min-w-0"
                    data-grade10-question-bank={
                      activeQuick ? "quick" : (activeBank?.id ?? "")
                    }
                  >
                    <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-slate-400/15 via-card to-card">
                      <CardContent className="p-0">
                        <div className="border-b border-white/10 bg-card/70 p-7 backdrop-blur md:p-9">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="rounded-full">
                              {isEnglishTrack ? "Questions" : "الأسئلة"}
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                              {isEnglishTrack
                                ? activeQuick
                                  ? "Quick extra practice"
                                  : "Weekly assessment bank"
                                : activeQuick
                                  ? "تدريب إضافي سريع"
                                  : "بنك التقييمات الأسبوعية"}
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                              {isEnglishTrack
                                ? `${grade10TotalQuestionCount} questions total`
                                : `${grade10TotalQuestionCount} سؤالًا إجمالًا`}
                            </Badge>
                          </div>
                          <h2 className="mt-5 break-words text-2xl font-bold sm:text-3xl">
                            {activeQuick
                              ? isEnglishTrack
                                ? "Quick extra practice — one question per lesson"
                                : "تدريب إضافي سريع — سؤال لكل درس"
                              : activeBank
                                ? sanitizeGrade10DisplayText(activeBank.title)
                                : null}
                          </h2>
                          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                            {isEnglishTrack
                              ? "Choose an answer then press “Confirm answer”; the result, explanation, and book reference appear, and you can press “Try again” without deleting your recorded attempts."
                              : "اختر إجابة ثم اضغط «تأكيد الإجابة»؛ ستظهر النتيجة والتعليل ومرجع الكتاب، ويمكنك «حاول مرة أخرى» دون حذف محاولاتك المسجلة."}
                          </p>
                          <div
                            dir={contentDir}
                            className="mt-5 rounded-2xl border border-border/70 bg-background/60 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                              <span>
                                {isEnglishTrack
                                  ? activeQuick
                                    ? "Quick practice progress"
                                    : "This week's progress"
                                  : activeQuick
                                    ? "تقدم التدريب الإضافي السريع"
                                    : "تقدم هذا الأسبوع"}
                              </span>
                              <span className="text-xs text-muted-foreground sm:text-sm">
                                {isEnglishTrack
                                  ? `Answered ${activeWeekProgress.answered} of ${activeWeekProgress.total} · Correct ${activeWeekProgress.correct} · ${activeWeekProgress.percent}%`
                                  : `أجبت ${activeWeekProgress.answered} من ${activeWeekProgress.total} · الصحيح ${activeWeekProgress.correct} · ${activeWeekProgress.percent}%`}
                              </span>
                            </div>
                            <Progress
                              value={activeWeekProgress.percent}
                              className="mt-2 h-2.5"
                            />
                          </div>
                        </div>
                        <div className="space-y-4 p-7 md:p-9">
                          {activeQuick ? (
                            <div className="space-y-4">
                              {grade10QuickTraining.map((item, quickIndex) => (
                                <Grade10QuestionCard
                                  key={item.id}
                                  question={item}
                                  headingIndex={quickIndex + 1}
                                  record={activeGrade10Progress.state.records[item.id]}
                                  locale={isEnglishTrack ? "en" : "ar"}
                                  onConfirm={selectedIndex =>
                                    activeGrade10Progress.recordAttempt(
                                      item.id,
                                      selectedIndex,
                                      selectedIndex === item.answer,
                                    )
                                  }
                                />
                              ))}
                            </div>
                          ) : activeBank ? (
                            activeBank.parts.map((part, partIndex) => {
                              const open = !bankClosedParts.includes(partIndex);
                              return (
                                <div
                                  key={part.id}
                                  className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setBankClosedParts(current =>
                                        open
                                          ? [...current, partIndex]
                                          : current.filter(index => index !== partIndex)
                                      )
                                    }
                                    className="flex w-full items-center justify-between gap-4 p-5 text-start"
                                  >
                                    <div className="flex min-w-0 items-center gap-3">
                                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm font-bold text-primary">
                                        {partIndex + 1}
                                      </span>
                                      <span className="min-w-0 break-words text-lg font-bold">
                                        {sanitizeGrade10DisplayText(part.title)}
                                      </span>
                                    </div>
                                    <span className="flex shrink-0 items-center gap-3">
                                      <span className="text-xs text-muted-foreground">
                                        {isEnglishTrack
                                          ? `${part.questions.length} questions`
                                          : `${part.questions.length} سؤالًا`}
                                      </span>
                                      {open ? (
                                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                      ) : (
                                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                      )}
                                    </span>
                                  </button>
                                  {open && (
                                    <div className="border-t border-border/70 p-4 pt-4 sm:p-5">
                                      <div className="space-y-4">
                                        {part.questions.map((item, questionIndex) => (
                                          <Grade10QuestionCard
                                            key={item.id}
                                            question={item}
                                            headingIndex={questionIndex + 1}
                                            record={activeGrade10Progress.state.records[item.id]}
                                            locale={isEnglishTrack ? "en" : "ar"}
                                            onConfirm={selectedIndex =>
                                              activeGrade10Progress.recordAttempt(
                                                item.id,
                                                selectedIndex,
                                                selectedIndex === item.answer,
                                              )
                                            }
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          ) : null}
                          <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted-foreground">
                            {isEnglishTrack
                              ? "Book reference: First term — 253 items in the weekly assessment bank + 18 questions in quick training."
                              : "مرجع الكتاب: الفصل الدراسي الأول — 253 بندًا في بنك التقييمات الأسبوعية + 18 سؤالًا في التدريب السريع."}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </section>
                  )}
                </div>
              </div>
              )}
            </>
          ) : null}
          {effectiveCourse === "Robotics" && (
            <Card className="rounded-[2rem]">
              <CardContent className="p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Target className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-2xl font-bold">
                  Robotics — قريبًا
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  هذا الطالب مسجّل في كورس Robotics. ستظهر الدروس هنا بمجرد نشر
                  المسار.
                </p>
              </CardContent>
            </Card>
          )}
          {student.courses?.includes("Web") && effectiveCourse === "Web" && (
            <div id="web-course" className="scroll-mt-6">
              <WebCourse
                studentName={student?.name}
                accessCode={student?.accessCode}
              />
            </div>
          )}
            </>
          )}
        </main>
      )}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomedImage(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-bold text-white transition hover:bg-white/20"
            onClick={() => setZoomedImage(null)}
          >
            <X className="h-4 w-4" />
            إغلاق
          </button>
          <figure
            className="max-h-[90vh] max-w-[95vw]"
            onClick={e => e.stopPropagation()}
          >
            <img
              src={zoomedImage.src}
              alt={zoomedImage.caption}
              className="max-h-[78vh] max-w-[95vw] rounded-2xl border border-white/20 bg-white object-contain shadow-2xl"
            />
            <figcaption
              dir={contentDir}
              className="mx-auto mt-3 w-fit max-w-full truncate rounded-full bg-white/10 px-4 py-1.5 text-sm text-white"
            >
              {zoomedImage.caption}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

