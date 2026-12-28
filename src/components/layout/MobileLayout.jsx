import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useProjectStore } from '../../store/useProjectStore';


const navItems = [
  {
    label: 'Dashboard',
    path: '/',
    exact: true,
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: 'Transaction',
    path: '/transactions',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    label: 'Chat',
    path: '/chat',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
          d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    label: 'Wallet',
    path: '/wallets',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
];

export default function MobileLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const activeProject = useProjectStore((state) => state.activeProject);

  // Role diambil dari pivot project aktif, fallback ke user.role
  const role = activeProject?.pivot?.role || activeProject?.role || user?.role;

  const ROLE_COLOR = {
    owner:  'bg-emerald-100 text-emerald-700',
    member: 'bg-blue-100 text-blue-700',
    viewer: 'bg-slate-100 text-slate-500',
  };

  // Modal & Report Sub-dropdown State
  const [moreModalOpen, setMoreModalOpen] = useState(false);
  const [reportSubOpen, setReportSubOpen] = useState(false);

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const isMoreActive = 
    location.pathname.startsWith('/master') ||
    location.pathname.startsWith('/configuration') ||
    location.pathname.startsWith('/log') ||
    location.pathname.startsWith('/report') ||
    location.pathname === '/projects';

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };


  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      <main className={`flex-1 overflow-y-auto ${location.pathname === '/chat' ? 'pb-16' : 'pb-20'}`}>
        {children}
      </main>

      {/* ── BOTTOM NAVIGATION ── */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-40 safe-area-pb shadow-lg">
        <div className="grid grid-cols-5 items-center px-1 py-2">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center gap-1 px-1 py-1.5 rounded-2xl transition-all min-w-0"
              >
                <span className={active ? 'text-emerald-500' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span className={`text-[9px] font-black uppercase tracking-wider truncate max-w-full ${active ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* MORE BUTTON */}
          <button
            onClick={() => setMoreModalOpen(true)}
            className="flex flex-col items-center justify-center gap-1 px-1 py-1.5 rounded-2xl transition-all min-w-0"
          >
            <span className={isMoreActive || moreModalOpen ? 'text-emerald-500' : 'text-slate-400'}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </span>
            <span className={`text-[9px] font-black uppercase tracking-wider truncate max-w-full ${isMoreActive || moreModalOpen ? 'text-emerald-500' : 'text-slate-400'}`}>
              More
            </span>
          </button>
        </div>
      </nav>

      {/* ── FULLSCREEN MORE MODAL (LIGHT THEME) ── */}
      {moreModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-50 text-slate-900 flex flex-col justify-between p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="space-y-6">
            {/* Header Modal */}
            <div className="flex justify-between items-center border-b border-slate-200/80 pb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Navigation Menu</p>
                <h2 className="text-2xl font-black tracking-tighter italic text-slate-900">
                  Uang<span className="text-emerald-500">Gue</span>
                </h2>
              </div>
              <button
                onClick={() => setMoreModalOpen(false)}
                className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-900 flex items-center justify-center font-black text-xl shadow-sm active:scale-95 transition-all"
              >
                ✕
              </button>
            </div>

            {/* User Info Card */}
            <div className="flex items-center gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-base text-slate-700 flex-shrink-0">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-slate-900 truncate">{user?.name || 'User'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
              </div>
              {role && (
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider flex-shrink-0 ${ROLE_COLOR[role] || ROLE_COLOR.member}`}>
                  {role}
                </span>
              )}
            </div>


            {/* Menu List */}
            <div className="space-y-3">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">
                Activity
              </p>

              {/* 1. Projects */}
              <button
                onClick={() => { setMoreModalOpen(false); navigate('/projects'); }}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm font-black text-sm uppercase tracking-wider text-slate-800 text-left active:scale-95 transition-all hover:bg-slate-100/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
                    </svg>
                  </span>
                  Projects
                </div>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* 2. Activity Log */}
              <button
                onClick={() => { setMoreModalOpen(false); navigate('/log'); }}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm font-black text-sm uppercase tracking-wider text-slate-800 text-left active:scale-95 transition-all hover:bg-slate-100/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  Activity Log
                </div>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* 3. Report Group Dropdown */}
              <div className="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm">
                <button
                  onClick={() => setReportSubOpen(!reportSubOpen)}
                  className="w-full flex justify-between items-center p-3 text-left font-black text-sm uppercase tracking-wider text-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-6m3 6V7m3 10v-3m5 8H4a2 2 0 01-2-2V4a2 2 0 012-2h9l7 7v11a2 2 0 01-2 2z" />
                      </svg>
                    </span>
                    Report
                  </div>
                  <svg className={`w-4 h-4 text-slate-400 transition-transform ${reportSubOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {reportSubOpen && (
                  <div className="pl-14 pr-3 py-2 space-y-2 border-t border-slate-100 mt-1">
                    <button
                      onClick={() => { setMoreModalOpen(false); navigate('/report'); }}
                      className="w-full text-left text-xs font-bold text-slate-600 hover:text-emerald-500 uppercase tracking-wider py-1.5"
                    >
                      Report Period
                    </button>
                    <button
                      onClick={() => { setMoreModalOpen(false); navigate('/report-range'); }}
                      className="w-full text-left text-xs font-bold text-slate-600 hover:text-emerald-500 uppercase tracking-wider py-1.5"
                    >
                      Report Range
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 pt-2">
                Configuration
              </p>

              {/* 4. Master Data */}
              <button
                onClick={() => { setMoreModalOpen(false); navigate('/master'); }}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm font-black text-sm uppercase tracking-wider text-slate-800 text-left active:scale-95 transition-all hover:bg-slate-100/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4" />
                    </svg>
                  </span>
                  Master Data
                </div>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* 5. Telegram */}
              <button
                onClick={() => { setMoreModalOpen(false); navigate('/configuration/telegram'); }}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm font-black text-sm uppercase tracking-wider text-slate-800 text-left active:scale-95 transition-all hover:bg-slate-100/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </span>
                  Telegram
                </div>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Logout Button */}
          <div className="pt-6 border-t border-slate-200/80">
            <button
              onClick={handleLogout}
              className="w-full py-4 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all font-black text-xs tracking-widest border border-rose-200 active:scale-95 bg-white shadow-sm"
            >
              LOGOUT
            </button>
          </div>

        </div>
      )}
    </div>
  );
}