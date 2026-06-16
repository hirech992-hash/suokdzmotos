import React from 'react';
import { ShoppingBag, PlusCircle, Bookmark, Compass, Eye, LogIn, LogOut, Wrench } from 'lucide-react';
import { AuthUser } from '../supabaseClient';

interface HeaderProps {
  view: 'browse' | 'create' | 'profile' | 'mechanics';
  setView: (view: 'browse' | 'create' | 'profile' | 'mechanics') => void;
  listingsCount: number;
  user: AuthUser | null;
  onLogin: () => void;
  onLogout: () => void;
}

export default function Header({ view, setView, listingsCount, user, onLogin, onLogout }: HeaderProps) {
  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md border-b border-orange-500/20" id="main-header">
      {/* Algerian Flag subtle visual accent bar (Green, White, Red with crescent) */}
      <div className="h-1.5 w-full flex">
        <div className="bg-emerald-600 h-full flex-1"></div>
        <div className="bg-white h-full flex-1 relative flex justify-center items-center">
          <div className="absolute w-2 h-2 rounded-full border border-rose-600 border-l-0 border-t-0 rotate-45"></div>
        </div>
        <div className="bg-rose-600 h-full flex-1"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('browse')}>
            <div className="bg-gradient-to-tr from-orange-500 to-amber-400 p-2.5 rounded-xl shadow-lg shadow-orange-500/20 text-slate-950">
              <Compass size={28} strokeWidth={2.5} className="animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-orange-100 to-orange-400 bg-clip-text text-transparent">
                  سوق موتو DZ
                </h1>
                <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded-sm">
                  Souk Moto
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">أول منصة جزائرية متخصصة في بيع وشراء الدراجات النارية</p>
            </div>
          </div>

          {/* Navigation/View switcher, counters and Google User authentication block */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-center md:justify-end">
            
            <button
              onClick={() => setView('browse')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                view === 'browse'
                  ? 'bg-orange-500 text-slate-950 shadow-lg shadow-orange-500/10 font-black'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold'
              }`}
              id="nav-browse-btn"
            >
              <ShoppingBag size={17} />
              <span>تصفح الإعلانات</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                view === 'browse' ? 'bg-orange-600 text-white font-extrabold' : 'bg-slate-700 text-slate-400'
              }`}>
                {listingsCount}
              </span>
            </button>

            <button
              onClick={() => setView('mechanics')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                view === 'mechanics'
                  ? 'bg-orange-500 text-slate-950 shadow-lg shadow-orange-500/10 font-black'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold'
              }`}
              id="nav-mechanics-btn"
            >
              <Wrench size={17} />
              <span>دليل الميكانيكيين</span>
            </button>

            <button
              onClick={() => setView('create')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                view === 'create'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/10 font-black'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-semibold'
              }`}
              id="nav-create-btn"
            >
              <PlusCircle size={17} />
              <span>أضف إعلان مجاني</span>
            </button>

            {/* Google Authentication Control interface */}
            <div className="h-8 w-[1px] bg-slate-800 hidden sm:block"></div>

            {user ? (
              <div 
                onClick={() => setView('profile')}
                className={`flex items-center gap-2.5 bg-slate-855 border border-slate-800 p-1.5 pr-3 rounded-2xl cursor-pointer hover:border-orange-500/30 hover:bg-slate-800/20 transition-all ${
                  view === 'profile' ? 'ring-1 ring-orange-500 border-orange-500/50 bg-slate-800' : ''
                }`}
                id="google-user-profile-widget"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-black text-slate-100 leading-none">{user.full_name}</div>
                  <div className="text-[10px] text-slate-500 font-bold mt-0.5" style={{ direction: 'ltr' }}>{user.email}</div>
                </div>
                {user.avatar_url ? (
                  <img 
                    src={user.avatar_url} 
                    alt={user.full_name} 
                    className="w-8 h-8 rounded-full border border-orange-500/30 object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-700 text-white font-extrabold flex items-center justify-center text-xs">
                    {user.full_name.charAt(0)}
                  </div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onLogout();
                  }}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-800 rounded-xl transition-all"
                  title="تسجيل الخروج"
                  id="google-logout-btn"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 hover:border-orange-500/40 rounded-xl text-xs font-black transition-all cursor-pointer"
                id="google-login-btn"
              >
                {/* Google Logo representation badge */}
                <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center text-[10px] font-black text-slate-900 shadow-xs mr-[-2px] shrink-0 font-mono select-none">
                  G
                </div>
                <span>تسجيل دخول بـ Gmail</span>
              </button>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}
