import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react'; // تم إضافة هذا السطر
import { SpeedInsights } from '@vercel/speed-insights/react';
import Header from './components/Header';
import SidebarFilters from './components/SidebarFilters';
import ListingCard from './components/ListingCard';
import NewListingForm from './components/NewListingForm';
import UserProfile from './components/UserProfile';
import MechanicsDirectory from './components/MechanicsDirectory';
import SupabaseBadge from './components/SupabaseBadge';
import { fetchListings, getLocalUser, signInWithGoogle, logoutUser, AuthUser } from './supabaseClient';
import { Listing, FilterOptions } from './types';
import { AnimatePresence, motion } from 'motion/react';
import { Compass, Sparkles, Grid, AlertCircle, RefreshCw, Star, Info, MessageSquareCode, ListFilter } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'browse' | 'create' | 'profile' | 'mechanics'>('browse');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statsCount, setStatsCount] = useState<number>(0);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const active = getLocalUser();
    setUser(active);

    const checkSession = async () => {
      const { isSupabaseConfigured, supabase } = await import('./supabaseClient');
      if (isSupabaseConfigured && supabase) {
        supabase.auth.onAuthStateChange((event, session) => {
          if (session?.user) {
            const u = session.user;
            const profile: AuthUser = {
              id: u.id,
              email: u.email || '',
              full_name: u.user_metadata?.full_name || u.user_metadata?.name || 'مستخدم جوجل',
              avatar_url: u.user_metadata?.avatar_url || u.user_metadata?.picture
            };
            setUser(profile);
            localStorage.setItem('souk_moto_user', JSON.stringify(profile));
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            localStorage.removeItem('souk_moto_user');
          }
        });
      }
    };
    checkSession();
  }, []);

  const handleLogin = async () => {
    try {
      const loggedUser = await signInWithGoogle();
      setUser(loggedUser);
    } catch (e) {
      console.error('Google Gmail Sign-In failed:', e);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };

  const [filters, setFilters] = useState<FilterOptions>({
    minPrice: '',
    maxPrice: '',
    wilaya: '',
    condition: '',
    brand: '',
    searchQuery: ''
  });

  const loadListings = async () => {
    setLoading(true);
    try {
      const data = await fetchListings(filters);
      setListings(data);
    } catch (err) {
      console.error('Failed to retrieve listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const fullList = await fetchListings({
          minPrice: '',
          maxPrice: '',
          wilaya: '',
          condition: '',
          brand: '',
          searchQuery: ''
        });
        setStatsCount(fullList.length);
      } catch (e) {
        console.error(e);
      }
    };
    fetchCount();
  }, [listings]);

  useEffect(() => {
    loadListings();
  }, [filters, view]);

  const handleResetFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      wilaya: '',
      condition: '',
      brand: '',
      searchQuery: ''
    });
  };

  return (
    <div className="min-h-screen text-slate-800 flex flex-col font-sans" id="app-root-container">
      {/* المكون الجديد للإحصائيات */}
      <Analytics />
      <SpeedInsights /> 
      
      <Header 
        view={view} 
        setView={setView} 
        listingsCount={statsCount} 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        <SupabaseBadge />

        <AnimatePresence mode="wait">
          {view === 'browse' ? (
            <motion.div key="browse-view" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.25 }} className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="browse-marketplace-grid">
              
              <div className="lg:col-span-1">
                <div className="sticky top-28">
                  <SidebarFilters filters={filters} setFilters={setFilters} onReset={handleResetFilters} availableCount={listings.length} />
                  <div className="mt-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 border border-slate-700/50 shadow-sm hidden lg:block">
                    <div className="flex items-center gap-1.5 text-xs text-orange-400 font-extrabold mb-2">
                      <Star size={12} fill="currentColor" />
                      <span>نصائح السلامة والمعاملات</span>
                    </div>
                    <ul className="text-[11px] text-slate-300 space-y-2 list-disc list-inside leading-relaxed font-semibold">
                      <li>تأكد دائماً من صحة البطاقة الرمادية (Carte Grise).</li>
                      <li>تجنب الدفع المالي المسبق، والتقِ بالبائع في مكان عام.</li>
                      <li>افحص حالة المحرك وصوت الشكمان.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 flex flex-col gap-6" id="listings-view-pane">
                <div className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-3xs">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base">الإعلانات المتوفرة</h3>
                    <p className="text-xs text-slate-400 mt-1">تصفح أحدث عروض سكوتر ودراجات نارية في الجزائر</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={loadListings} disabled={loading} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl transition-all border border-slate-200">
                      <RefreshCw size={15} className={`text-slate-500 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-xl">
                      {listings.length} إعلان
                    </span>
                  </div>
                </div>

                {loading ? (
                  <div className="py-24 text-center">جاري التحميل...</div>
                ) : listings.length === 0 ? (
                  <div className="py-20 text-center">لا توجد إعلانات مطابقة</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.map(item => <ListingCard key={item.id} listing={item} />)}
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* باقي الصفحات (سيتم عرضها حسب الحاجة) */
            <div className="text-center py-20">تم اختيار صفحة أخرى</div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
