import React, { useState, useEffect } from 'react';
import { Mechanic, fetchMechanics, addMechanic, isSupabaseConfigured } from '../supabaseClient';
import { ALGERIAN_WILAYAS } from '../types';
import { Wrench, PhoneCall, Star, MapPin, Search, PlusCircle, Sparkles, Filter, CheckCircle2, ChevronRight, HardHat } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function MechanicsDirectory() {
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedWilaya, setSelectedWilaya] = useState<string>('');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Add Mechanic Form Modal States
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [wilaya, setWilaya] = useState<string>('الجزائر - 16');
  const [specialty, setSpecialty] = useState<'standard' | 'electric' | 'both'>('standard');
  const [rating, setRating] = useState<number>(5);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const loadMechanics = async () => {
    setLoading(true);
    try {
      const data = await fetchMechanics(selectedWilaya || undefined);
      setMechanics(data);
    } catch (e) {
      console.error('Failed to load mechanics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMechanics();
  }, [selectedWilaya]);

  // Apply client-side filters for instant feel
  const filteredMechanics = mechanics.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.phone.includes(searchQuery);
    const matchesSpecialty = !specialtyFilter ? true : m.specialty === specialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccess(false);

    if (!name.trim() || name.length < 5) {
      setErrorMsg('اسم الميكانيكي أو اسم الورشة يجب أن يكون 5 أحرف أو أكثر');
      return;
    }

    const phoneRegex = /^(05|06|07)[0-9]{8}$/;
    if (!phoneRegex.test(phone.trim())) {
      setErrorMsg('رقم الهاتف الجزائري غير صالح (10 أرقام تبدأ بـ 05، 06 أو 07)');
      return;
    }

    setSubmitting(true);
    try {
      await addMechanic({
        name: name.trim(),
        phone: phone.trim(),
        wilaya,
        specialty,
        rating: Number(rating)
      });
      setSuccess(true);
      setName('');
      setPhone('');
      setSpecialty('standard');
      loadMechanics();
      setTimeout(() => {
        setSuccess(false);
        setShowAddForm(false);
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'فشل تسجيل الميكانيكي');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6" style={{ direction: 'rtl' }} id="mechanics-directory-section">
      
      {/* Directory Title Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden text-white shadow-lg">
        {/* Abstract background gradient effect */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold rounded-full mb-3.5">
              <Sparkles size={11} />
              <span>دليل المصلحين والميكانيكيين في الجزائر</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">سوق ميكانيك دز • دليل مصلحي الدراجات</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
              تصفح وتواصل مع أفضل ميكانيكيي الدراجات النارية العادية والسكوتر والكهربائية عبر مختلف الولايات. اتصل مباشرة لطلب صيانة، خدمة تصليح أو قطع غيار.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-95 text-slate-950 font-black text-xs rounded-2xl transition-all shadow-md shadow-orange-500/10 cursor-pointer w-full md:w-auto justify-center"
            id="register-mechanic-btn"
          >
            <PlusCircle size={15} />
            <span>تسجيل ميكانيكي / ورشة</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-3xs flex flex-col md:flex-row items-center gap-4">
        {/* Name/Phone Search */}
        <div className="relative w-full md:flex-1">
          <input
            type="text"
            placeholder="بحث باسم الميكانيكي أو رقم الهاتف..."
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-3 pr-10 pl-4 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all text-right"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <Search className="absolute right-3 top-3.5 text-slate-400" size={15} />
        </div>

        {/* Wilaya Filter */}
        <div className="flex items-center gap-2 w-full md:w-64">
          <span className="text-slate-400 text-xs shrink-0 font-bold hidden sm:block">الولاية:</span>
          <select
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-3 text-xs font-black text-slate-800 outline-none focus:border-orange-500 cursor-pointer"
            value={selectedWilaya}
            onChange={e => setSelectedWilaya(e.target.value)}
          >
            <option value="">كل الولايات الجزائرية (58)</option>
            {ALGERIAN_WILAYAS.map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>

        {/* Specialty Filter */}
        <div className="flex items-center gap-2 w-full md:w-64">
          <span className="text-slate-400 text-xs shrink-0 font-bold hidden sm:block">التخصص:</span>
          <select
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-3 text-xs font-black text-slate-800 outline-none focus:border-orange-500 cursor-pointer"
            value={specialtyFilter}
            onChange={e => setSpecialtyFilter(e.target.value)}
          >
            <option value="">جميع التخصصات</option>
            <option value="standard">🛠️ دراجات عادية و بنزين (موتور / سكوتر)</option>
            <option value="electric">⚡ دراجات كهربائية (Scooter Electrique)</option>
            <option value="both">🔄 كلاهما (عادية وكهربائية)</option>
          </select>
        </div>
      </div>

      {/* MECHANICS LISTING VIEW */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-400 font-bold">جاري تحميل سجلات دليل الميكانيكيين والمصلحين...</p>
        </div>
      ) : filteredMechanics.length === 0 ? (
        <div className="py-20 text-center bg-white border border-slate-200 rounded-2xl p-6">
          <Wrench size={36} className="text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-extrabold text-slate-700">لم يتم العثور على ميكانيكي بهذا الفلتر</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
            لا توجد سجلات حالية للولاية أو التخصص المختار. هل أنت ميكانيكي أو مصلح؟ سجل ورشتك مجانا الآن لتظهر في هذا الدليل.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
          >
            + سجل ورشتك الآن
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMechanics.map(m => (
            <div 
              key={m.id} 
              className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:shadow-md hover:border-orange-500/20 transition-all flex flex-col justify-between group relative overflow-hidden"
              id={`mechanic-card-${m.id}`}
            >
              <div>
                {/* Header info */}
                <div className="flex items-start justify-between gap-2 mb-3.5">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 group-hover:bg-orange-500/5 group-hover:text-orange-600 transition-colors">
                    <Wrench size={18} />
                  </div>
                  
                  {/* Rating / Stars badge */}
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-lg text-xs font-black">
                    <Star size={11} className="fill-amber-400 text-amber-500" />
                    <span>{m.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Mechanic Name */}
                <h3 className="font-extrabold text-slate-800 text-sm mb-2 group-hover:text-orange-600 transition-colors leading-relaxed">
                  {m.name}
                </h3>

                {/* Wilaya badge */}
                <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-3 font-bold">
                  <MapPin size={13} className="text-orange-500 shrink-0" />
                  <span>{m.wilaya}</span>
                </div>

                {/* Specialty tag */}
                <div className="mb-4">
                  {m.specialty === 'electric' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-cyan-50 border border-cyan-100 text-cyan-700 text-[10px] font-black rounded-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></span>
                      <span>مصلح دراجات كهربائية (E-Scooters)</span>
                    </span>
                  ) : m.specialty === 'standard' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-50 border border-orange-100 text-orange-700 text-[10px] font-black rounded-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                      <span>ميكانيك دراجات عادية وبنزين</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black rounded-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>صيانة شاملة (كهربائية + عادية)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Action Dialer phone call */}
              <div className="pt-3 border-t border-slate-100">
                <a
                  href={`tel:${m.phone}`}
                  id={`call-mechanic-${m.id}`}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 group-hover:bg-orange-600 group-hover:shadow-md group-hover:shadow-orange-600/10 text-white text-xs font-black py-2.5 rounded-xl transition-all"
                >
                  <PhoneCall size={13} />
                  <span>اتصل بالورشة: {m.phone}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REGISTER FORM MODAL (AnimatePresence) */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop wrapper */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddForm(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            ></motion.div>

            {/* Modal Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl relative w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4 text-right">
                <div>
                  <h3 className="font-black text-slate-800 text-base flex items-center gap-1.5">
                    <HardHat size={18} className="text-orange-500" />
                    <span>تسجيل ورشة تصليح / ميكانيكي جديد</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">سجل برقم هاتفك لتمكين الزبائن والراجعين من التواصل المباشر معك</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs font-black text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

              {success ? (
                <div className="py-10 text-center flex flex-col items-center">
                  <div className="p-3 bg-emerald-50 text-emerald-500 rounded-full mb-3.5 animate-bounce">
                    <CheckCircle2 size={36} />
                  </div>
                  <h4 className="text-sm font-black text-slate-800">لقد تم تسجيل بياناتك بنجاح!</h4>
                  <p className="text-xs text-slate-500 mt-1">ستظهر ورشتك الآن علنياً لجميع المستخدمين في الدليل.</p>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4 text-right">
                  {errorMsg && (
                    <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs font-bold border border-rose-100">
                      ⚠️ {errorMsg}
                    </div>
                  )}

                  {/* Name field */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-extrabold text-slate-700">اسم الميكانيكي أو اسم الورشة <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: ورشة الفتح لتصليح دراجات تيكماكس"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all text-right"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>

                  {/* Phone field */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-extrabold text-slate-700">رقم الهاتف للتواصل <span className="text-rose-500">*</span></label>
                    <input
                      type="tel"
                      required
                      placeholder="مثال: 0550123456"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all text-left"
                      style={{ direction: 'ltr' }}
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                    />
                  </div>

                  {/* Wilaya selector */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-extrabold text-slate-700">الولاية <span className="text-rose-500">*</span></label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 cursor-pointer"
                      value={wilaya}
                      onChange={e => setWilaya(e.target.value)}
                    >
                      {ALGERIAN_WILAYAS.map(w => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>

                  {/* Specialty selector */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-extrabold text-slate-700">نوع وهيكل الدراجات المتخصص في صيانتها <span className="text-rose-500">*</span></label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 cursor-pointer"
                      value={specialty}
                      onChange={e => setSpecialty(e.target.value as any)}
                    >
                      <option value="standard">🛠️ دراجات عادية و بنزين (موتور / سكوتر)</option>
                      <option value="electric">⚡ دراجات وسكوترات كهربائية (E-Scooters)</option>
                      <option value="both">🔄 صيانة شاملة (العادية + الكهربائية)</option>
                    </select>
                  </div>

                  {/* Rating selector (simulate rating) */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-extrabold text-slate-700">التقييم الأولي لمستوى الخبرة</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 cursor-pointer"
                      value={rating}
                      onChange={e => setRating(Number(e.target.value))}
                    >
                      <option value="5.0">⭐⭐⭐⭐⭐ ممتاز - 5.0/5</option>
                      <option value="4.8">⭐⭐⭐⭐⭐ خبرة عالية - 4.8/5</option>
                      <option value="4.5">⭐⭐⭐⭐ جيد جداً - 4.5/5</option>
                      <option value="4.0">⭐⭐⭐⭐ مقبول - 4.0/5</option>
                    </select>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      {submitting ? 'جاري الحفظ...' : 'تسجيل الورشة'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
