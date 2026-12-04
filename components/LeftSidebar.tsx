import React, { useEffect, useId, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { usePersonalTasks } from '../contexts/TaskContext';
import { notificationService, NotificationPrivacyMode, PRIVACY_MODE_OPTIONS } from '../lib/notificationService';

interface LeftSidebarProps {
  isVisible: boolean;
  onClose: () => void;
  activeView: string;
  onChangeView: (view: string) => void;
  onNewEntry: () => void;
  journals: string[];
  activeJournal: string | null;
  onSelectJournal: (journal: string | null) => void;
  theme?: string;
  onToggleTheme?: () => void;
  onLock?: () => void;
  onOpenProfile?: () => void;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({ 
    isVisible, 
    onClose, 
    journals,
    activeJournal,
    onSelectJournal,
    theme,
    onToggleTheme,
    onLock,
    onOpenProfile
}) => {
  const { todayTasks, carriedForwardTasks } = usePersonalTasks();
  const activeCount = todayTasks.length + carriedForwardTasks.length;
  const asideRef = useRef<HTMLElement>(null);
  const settingsDialogRef = useRef<HTMLDialogElement>(null);
  const closingSettingsProgrammaticallyRef = useRef(false);
  const pressedSettingsOutsideRef = useRef(false);
  const settingsTitleId = useId();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState<NotificationPrivacyMode>(() => notificationService.getPrivacyMode());
  const [privacySavedFeedback, setPrivacySavedFeedback] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = asideRef.current;
    if (el && 'inert' in HTMLElement.prototype) {
      (el as HTMLElement & { inert: boolean }).inert = !isVisible;
    }
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible || !isMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, isMobile, onClose]);

  useEffect(() => {
    const dialog = settingsDialogRef.current;
    if (!dialog) return;
    if (isSettingsOpen) {
      setPrivacyMode(notificationService.getPrivacyMode());
      if (!dialog.open) {
        closingSettingsProgrammaticallyRef.current = false;
        dialog.showModal();
      }
    } else if (dialog.open) {
      closingSettingsProgrammaticallyRef.current = true;
      dialog.close();
    }
  }, [isSettingsOpen]);

  const handlePrivacyChange = (mode: NotificationPrivacyMode) => {
    setPrivacyMode(mode);
    notificationService.setPrivacyMode(mode);
    setPrivacySavedFeedback(true);
    setTimeout(() => setPrivacySavedFeedback(false), 1800);
  };

  const isOutsideSettingsDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = settingsDialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
  };

  const navItems = [
    { path: '/app', end: true, label: 'Timeline', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg> },
    { 
      path: '/app/tasks', 
      label: 'Tasks', 
      badge: activeCount > 0 ? activeCount : null,
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> 
    },
    { path: '/app/calendar', label: 'Calendar', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
    { path: '/app/search', label: 'Search', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
    { path: '/app/profile', label: 'Profile', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
    { path: '/app/mystuff', label: 'My Stuff', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg> }
  ];

  const handleLinkClick = () => {
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <aside
      ref={asideRef}
      id="app-left-sidebar"
      role={isVisible && isMobile ? 'dialog' : undefined}
      aria-modal={isVisible && isMobile ? true : undefined}
      aria-label={isVisible && isMobile ? 'Navigation menu' : undefined}
      className={`bg-[#F4EFE9] dark:bg-slate-900 border-r border-[#EAE1D6] dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out w-72 max-w-[85vw] md:w-64 fixed inset-y-0 left-0 md:inset-y-auto md:top-0 md:left-0 md:absolute z-50 md:z-30 h-full shadow-2xl md:shadow-none pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] ${isVisible ? 'translate-x-0 pointer-events-auto' : '-translate-x-full pointer-events-none md:pointer-events-auto'}`}
    >
      <div className="flex items-center justify-between px-4 border-b border-[#EAE1D6] dark:border-slate-800 h-14 sm:h-16">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Diary</h1>
        <button type="button" onClick={onClose} aria-label="Close navigation menu" className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <NavLink
            to="/app/new"
            onClick={handleLinkClick}
            className='w-full flex items-center gap-3 p-3 rounded-lg text-white font-semibold transition-colors bg-indigo-500 hover:bg-indigo-600 shadow-sm mb-6'
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
          <span>New Entry</span>
        </NavLink>
        
        <div>
            <h3 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Views</h3>
            {navItems.map(item => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={handleLinkClick}
                    className={({ isActive }) => `w-full flex items-center justify-between p-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                        isActive
                        ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800'
                    }`}
                >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge != null && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex-shrink-0">
                        {item.badge}
                      </span>
                    )}
                </NavLink>
            ))}
        </div>

        <div className="pt-6">
            <h3 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Journals</span>
                <span className="bg-slate-200 dark:bg-slate-700 text-[10px] px-1.5 py-0.5 rounded-full text-slate-600 dark:text-slate-300">{journals.length}</span>
            </h3>
            <div className="space-y-1">
                <button
                    onClick={() => { onSelectJournal(null); handleLinkClick(); }}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                        activeJournal === null
                        ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800'
                    }`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 opacity-70" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                    </svg>
                    <span>All Entries</span>
                </button>
                
                {journals.map(journal => (
                     <button
                        key={journal}
                        onClick={() => { onSelectJournal(journal); handleLinkClick(); }}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
                            activeJournal === journal
                            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 opacity-70" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                        </svg>
                        <span className="truncate">{journal}</span>
                    </button>
                ))}
            </div>
        </div>
      </nav>
      <div className="px-3 py-2 border-t border-[#EAE1D6] dark:border-slate-800 bg-[#F4EFE9] dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          aria-label="Open Settings"
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="flex items-center gap-3">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Settings</span>
          </span>
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      <div className="p-3 px-4 border-t border-[#EAE1D6] dark:border-slate-800 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 bg-[#F4EFE9] dark:bg-slate-900 select-none">
        <span className="font-medium text-slate-600 dark:text-slate-400">Diary</span>
        <span className="font-mono bg-stone-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[11px] text-slate-500 dark:text-slate-400">
          v{import.meta.env.VITE_APP_VERSION || '1.0.8'}
        </span>
      </div>

      <dialog
        ref={settingsDialogRef}
        aria-labelledby={settingsTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (closingSettingsProgrammaticallyRef.current) {
            closingSettingsProgrammaticallyRef.current = false;
            return;
          }
          setIsSettingsOpen(false);
        }}
        onPointerDown={(e) => {
          pressedSettingsOutsideRef.current = e.target === settingsDialogRef.current && isOutsideSettingsDialog(e);
        }}
        onPointerUp={(e) => {
          if (!('closedBy' in HTMLDialogElement.prototype) && pressedSettingsOutsideRef.current && e.target === settingsDialogRef.current && isOutsideSettingsDialog(e)) {
            setIsSettingsOpen(false);
          }
          pressedSettingsOutsideRef.current = false;
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md bg-transparent p-0 border-0 text-inherit backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        {isSettingsOpen && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <h1 id={settingsTitleId} className="text-lg font-bold text-slate-800 dark:text-slate-100">
                App Settings
              </h1>
              <button
                type="button"
                autoFocus
                onClick={() => setIsSettingsOpen(false)}
                aria-label="Close settings"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75dvh] overflow-y-auto">
              {onToggleTheme && (
                <div className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700">
                  <div>
                    <h2 id="sidebar-dark-mode-label" className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Dark Mode
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Switch between warm paper and dark theme.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={theme === 'dark'}
                    aria-labelledby="sidebar-dark-mode-label"
                    onClick={onToggleTheme}
                    className={`relative inline-flex items-center h-6 rounded-full w-11 flex-shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                        theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Notification Privacy
                  </h2>
                  {privacySavedFeedback && (
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      Saved
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {PRIVACY_MODE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handlePrivacyChange(opt.value)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        privacyMode === opt.value
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {opt.icon} {opt.label}
                        </span>
                        {privacyMode === opt.value && (
                          <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {opt.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-2.5">
                {onOpenProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      onOpenProfile();
                      if (isMobile) onClose();
                    }}
                    className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer text-center"
                  >
                    Profile, Biometrics & Data Backups
                  </button>
                )}
                {onLock && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      if (isMobile) onClose();
                      onLock();
                    }}
                    className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors cursor-pointer text-center"
                  >
                    Lock Diary Now
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </aside>
  );
};

export default LeftSidebar;
