import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Switch } from "wouter";
import AnnouncementPopup from "./components/AnnouncementPopup";
import ErrorBoundary from "./components/ErrorBoundary";
import RouteMetadata from "./components/RouteMetadata";
import { ThemeProvider } from "./contexts/ThemeContext";
import { registerPublicWebMcpTools } from "./lib/webmcp";
import Home from "./pages/Home";

// Public landing page stays eager so the first paint is immediate. The heavy
// dashboards and curriculum pages (Admin, StudentPortal, InstructorPortal) are
// split into their own chunks; a visitor reading the home page never downloads
// the admin workbook or the whole Python curriculum.
const CoursesPage = lazy(() => import("./pages/CoursesPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const Login = lazy(() => import("./pages/Login"));
const StudentPortal = lazy(() => import("./pages/StudentPortal"));
const InstructorPortal = lazy(() => import("./pages/instructor/InstructorPortal"));
const Admin = lazy(() => import("./pages/Admin"));
const LeadsPage = lazy(() => import("./pages/LeadsPage"));

function RouteFallback() {
  return (
    <div dir="rtl" className="min-h-screen bg-background p-5">
      <div className="mx-auto max-w-3xl space-y-5" role="status" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <div className="h-11 w-11 animate-pulse rounded-full bg-muted" />
          <div className="h-11 w-28 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-9 w-2/3 animate-pulse rounded-xl bg-muted" />
        <div className="space-y-4 rounded-3xl border border-border bg-card p-5">
          <div className="h-11 w-full animate-pulse rounded-2xl bg-muted" />
          <div className="h-20 w-full animate-pulse rounded-2xl bg-muted" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 animate-pulse rounded-2xl bg-muted" />
            <div className="h-24 animate-pulse rounded-2xl bg-muted" />
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">جارٍ التحميل...</p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <RouteMetadata />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/courses" component={CoursesPage} />
        <Route path="/courses/python">
          <Redirect to="/courses" replace />
        </Route>
        <Route path="/register" component={RegisterPage} />
        <Route path="/waitlist">
          <Redirect to="/register" replace />
        </Route>
        <Route path="/waiting-list">
          <Redirect to="/register" replace />
        </Route>
        <Route path="/terms" component={TermsPage} />
        <Route path="/privacy" component={PrivacyPage} />
        <Route path="/login" component={Login} />
        <Route path="/student" component={StudentPortal} />
        <Route path="/instructor/analytics" component={InstructorPortal} />
        <Route path="/instructor/analytics/" component={InstructorPortal} />
        <Route path="/instructor/assignments" component={InstructorPortal} />
        <Route path="/instructor/assignments/" component={InstructorPortal} />
        <Route
          path="/instructor/group/:groupId/student/:studentId"
          component={InstructorPortal}
        />
        <Route path="/instructor/group/:groupId" component={InstructorPortal} />
        <Route path="/instructor" component={InstructorPortal} />
        <Route path="/instructor/" component={InstructorPortal} />
        <Route path="/admin" component={Admin} />
        <Route path="/leads" component={LeadsPage} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  useEffect(() => registerPublicWebMcpTools(), []);
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <Toaster containerAriaLabel="الإشعارات" />
          <Router />
          <AnnouncementPopup />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
