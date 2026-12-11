import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { RouterProvider, createHashRouter, Navigate, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabaseClient';
import PWAUpdateManager from './components/PWAUpdateManager';
import NotFound from './components/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import DiaryLayout from './DiaryLayout';
import { CryptoProvider } from './contexts/CryptoContext';
import { ToastProvider } from './contexts/ToastContext';
import { Session } from '@supabase/supabase-js';
import { NativeBackButtonHandler } from './lib/native/useAndroidBackButton';
import { Outlet } from 'react-router-dom';
import { TaskProvider } from './contexts/TaskContext';

// Dynamic route code splitting to reduce initial bundle from ~2MB to lightweight chunks
const Timeline = React.lazy(() => import('./routes/Timeline'));
const Calendar = React.lazy(() => import('./routes/Calendar'));
const Search = React.lazy(() => import('./routes/Search'));
const Profile = React.lazy(() => import('./routes/Profile'));
const EntryDetail = React.lazy(() => import('./routes/EntryDetail'));
const Editor = React.lazy(() => import('./routes/Editor'));
const MyStuffHome = React.lazy(() => import('./routes/MyStuff/MyStuffHome'));
const MyStuffImages = React.lazy(() => import('./routes/MyStuff/MyStuffImages'));
const MyStuffAudio = React.lazy(() => import('./routes/MyStuff/MyStuffAudio'));
const TasksHub = React.lazy(() => import('./routes/Tasks/TasksHub'));
const LandingPage = React.lazy(() => import('./components/LandingPage'));
const Auth = React.lazy(() => import('./components/Auth'));
const PrivacyPolicy = React.lazy(() => import('./components/PrivacyPolicy'));
const TermsOfUse = React.lazy(() => import('./components/TermsOfUse'));
const DeleteAccountWeb = React.lazy(() => import('./routes/DeleteAccountWeb'));

const RouteLoadingSkeleton: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] p-8 animate-pulse text-slate-400">
    <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
    <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
    <div className="h-2 w-48 bg-slate-100 dark:bg-slate-800 rounded" />
  </div>
);

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<RouteLoadingSkeleton />}>
    <Component />
  </Suspense>
);

const ProtectedRoute = ({ children, session }: { children: React.ReactNode, session: Session | null }) => {
  // We can't use useLocation here if this component is rendered *outside* the provider context
  // BUT, since this component is used inside 'element' of the router, it IS inside the context.
  // However, createHashRouter defines the tree.
  // actually, components rendered by RouterProvider have access to hooks.
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};

const RootLayout: React.FC = () => {
  return (
    <>
      <NativeBackButtonHandler />
      <Outlet />
    </>
  );
};

const COLOR_SCHEME_STORAGE_KEY = 'color-scheme';

const getSystemColorScheme = (): 'light' | 'dark' =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

const readStoredColorScheme = (): 'light' | 'dark' | null => {
  try {
    const stored = localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    const legacy = localStorage.getItem('theme');
    if (legacy === 'dark') {
      return 'dark';
    }
  } catch {
    /* ignore storage access errors */
  }
  return null;
};

const AUTH_REDIRECT_ERROR_KEY = 'diary_auth_redirect_error';

function formatAuthRedirectError(
  errorCode: string | null,
  errorDescription: string | null,
  error: string | null
): string {
  const normalizedCode = (errorCode || '').toLowerCase();
  const rawDesc = errorDescription || error || '';
  if (normalizedCode === 'signup_disabled' || /signups not allowed/i.test(rawDesc)) {
    return 'Account creation is currently disabled on the server. Please try again later or contact support.';
  }
  if (normalizedCode === 'otp_expired' || /invalid or has expired/i.test(rawDesc)) {
    return 'Your confirmation link has expired or was already used. Please sign up again or sign in.';
  }
  return rawDesc || 'Authentication could not be completed. Please try again.';
}

function consumeAuthRedirectErrorFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const rawHash = window.location.hash || '';
    const hashParams =
      rawHash.startsWith('#') && !rawHash.startsWith('#/')
        ? new URLSearchParams(rawHash.slice(1))
        : new URLSearchParams();
    const searchParams = new URLSearchParams(window.location.search || '');

    const errorCode = hashParams.get('error_code') || searchParams.get('error_code');
    const errorDesc = hashParams.get('error_description') || searchParams.get('error_description');
    const error = hashParams.get('error') || searchParams.get('error');

    if (errorCode || errorDesc || error) {
      sessionStorage.setItem(
        AUTH_REDIRECT_ERROR_KEY,
        formatAuthRedirectError(errorCode, errorDesc, error)
      );
      const url = new URL(window.location.href);
      url.searchParams.delete('error');
      url.searchParams.delete('error_code');
      url.searchParams.delete('error_description');
      url.hash = '#/login';
      window.history.replaceState(null, '', url.toString());
    }
  } catch {
    /* ignore URL parsing or sessionStorage access errors */
  }
}

interface AppRouterProps {
  session: Session | null;
  effectiveTheme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AppRouter: React.FC<AppRouterProps> = ({ session, effectiveTheme, toggleTheme }) => {
  const router = useMemo(() => {
     return createHashRouter([
       {
           element: <RootLayout />,
           errorElement: <ErrorBoundary />,
           children: [
        {
            path: "/",
            element: session ? <Navigate to="/app" /> : withSuspense(LandingPage),
        },
        {
            path: "/login",
            element: session ? <Navigate to="/app" /> : withSuspense(Auth),
        },
        {
            path: "/privacy",
            element: withSuspense(PrivacyPolicy),
        },
        {
            path: "/terms",
            element: withSuspense(TermsOfUse),
        },
        {
            path: "/delete-account",
            element: withSuspense(DeleteAccountWeb),
        },
        {
            path: "/app",
            element: (
                <ProtectedRoute session={session}>
                    <TaskProvider userId={session?.user?.id}>
                        <DiaryLayout session={session} theme={effectiveTheme} onToggleTheme={toggleTheme} />
                    </TaskProvider>
                </ProtectedRoute>
            ),
            errorElement: <ErrorBoundary />,
            children: [
                { index: true, element: withSuspense(Timeline) },
                { path: "tasks", element: withSuspense(TasksHub) },
                { path: "calendar", element: withSuspense(Calendar) },
                { path: "search", element: withSuspense(Search) },
                { path: "profile", element: withSuspense(Profile) },
                { path: "mystuff", element: withSuspense(MyStuffHome) },
                { path: "mystuff/images", element: withSuspense(MyStuffImages) },
                { path: "mystuff/audio", element: withSuspense(MyStuffAudio) },
                { path: "entry/:id", element: withSuspense(EntryDetail) },
                { path: "new", element: withSuspense(Editor) },
                { path: "edit/:id", element: withSuspense(Editor) },
            ],
        },
        {
            path: "*",
            element: <NotFound />,
        }
           ]
       }
     ]);
  }, [session, effectiveTheme, toggleTheme]); // Dependencies ensure router updates if these change

  return <RouterProvider router={router} />;
};

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [schemeOverride, setSchemeOverride] = useState<'light' | 'dark' | null>(readStoredColorScheme);
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(getSystemColorScheme);
  const effectiveTheme = schemeOverride ?? systemScheme;

  useEffect(() => {
    // Handle session initialization with error handling to prevent infinite loading
    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error("Error getting session:", error);
        }
        // Ensure we safely access session, defaulting to null if data is missing
        setSession(data?.session ?? null);
      } catch (err) {
        console.error("Unexpected error during auth initialization:", err);
        // Ensure session is null on error so the app can load in unauthenticated state
        setSession(null);
      } finally {
        consumeAuthRedirectErrorFromUrl();
        setLoading(false);
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemScheme(event.matches ? 'dark' : 'light');
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === COLOR_SCHEME_STORAGE_KEY || event.key === null) {
        setSchemeOverride(readStoredColorScheme());
      }
    };

    mediaQuery?.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      mediaQuery?.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    const isDark = effectiveTheme === 'dark';
    root.classList.toggle('dark', isDark);

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute('content', schemeOverride ?? 'light dark');
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#0f172a' : '#FBF8F3');
    }
  }, [effectiveTheme, schemeOverride]);

  const toggleTheme = useCallback(() => {
    const currentEffective = schemeOverride ?? systemScheme;
    const target: 'light' | 'dark' = currentEffective === 'dark' ? 'light' : 'dark';
    const nextOverride = target === systemScheme ? null : target;
    try {
      if (nextOverride) {
        localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
      }
      localStorage.removeItem('theme');
    } catch {
      /* ignore storage access errors */
    }
    setSchemeOverride(nextOverride);
  }, [schemeOverride, systemScheme]);

  if (loading) {
     return (
       <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
         <p className="text-slate-500 dark:text-slate-400">Loading...</p>
       </div>
     );
  }

  return (
    <ToastProvider>
      <CryptoProvider>
        <PWAUpdateManager />
        <AppRouter session={session} effectiveTheme={effectiveTheme} toggleTheme={toggleTheme} />
      </CryptoProvider>
    </ToastProvider>
  );
};

export default App;
