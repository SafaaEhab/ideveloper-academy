import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Menu, Moon, Sun } from "lucide-react";
import AcademyLogo from "@/components/AcademyLogo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { NAV_ITEMS } from "@/data/academyContent";

/**
 * The shared public header. It is sticky on every page and carries the same
 * two pieces of feedback the landing page had: the hairline that tightens once
 * the page moves, and the reading-progress bar (right-to-left aware).
 */
export default function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const isInstructor = user?.role === "instructor";
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b bg-background/85 backdrop-blur transition-[box-shadow,border-color] duration-300 ${
        scrolled ? "border-border shadow-[0_10px_30px_-24px_rgba(0,0,0,.55)]" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-5 sm:py-4 lg:px-8">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          <AcademyLogo />
          <span className="hidden text-xs leading-tight text-muted-foreground sm:block">
            أكاديمية البرمجة والروبوتات للأطفال
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          {NAV_ITEMS.map(item => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-foreground">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="فتح القائمة"
            aria-expanded={menuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="تبديل الوضع الليلي">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            asChild
            variant={isInstructor ? "default" : "outline"}
            size="sm"
            className="rounded-full px-2.5 text-xs sm:px-4 sm:text-sm"
          >
            <Link href={isInstructor ? "/instructor" : "/student"}>
              {isInstructor ? "بوابة المدرّب" : "للمشتركين"}
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="rounded-full px-2.5 text-xs sm:px-4 sm:text-sm"
          >
            <Link href="/register">اشترك الآن</Link>
          </Button>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id="site-mobile-menu"
          side="right"
          dir="rtl"
          closeLabel="إغلاق القائمة"
          className="w-[min(20rem,85vw)]"
        >
          <SheetHeader>
            <SheetTitle>القائمة</SheetTitle>
            <SheetDescription>روابط الموقع والتسجيل</SheetDescription>
          </SheetHeader>
          <nav aria-label="قائمة الموقع" className="flex flex-col gap-1 px-4">
            {NAV_ITEMS.map(item => (
              <SheetClose asChild key={item.href}>
                <a
                  href={item.href}
                  className="rounded-xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </SheetClose>
            ))}
          </nav>
          <div className="mt-auto space-y-2 border-t border-border p-4">
            <Button
              asChild
              variant={isInstructor ? "default" : "outline"}
              className="w-full justify-center rounded-full"
            >
              <Link href={isInstructor ? "/instructor" : "/student"} onClick={() => setMenuOpen(false)}>
                {isInstructor ? "بوابة المدرّب" : "للمشتركين"}
              </Link>
            </Button>
            <Button asChild className="w-full justify-center rounded-full">
              <Link href="/register" onClick={() => setMenuOpen(false)}>اشترك الآن</Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-transparent" aria-hidden>
        <div
          className="h-full origin-right bg-gradient-to-l from-primary via-sky-400 to-emerald-400"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </header>
  );
}
