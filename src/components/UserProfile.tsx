import React, { useState } from 'react';
import { AuthUser, deleteListing, updateListing } from '../supabaseClient';
import { Listing, ALGERIAN_WILAYAS, MOTORCYCLE_CONDITIONS, POPULAR_BRANDS } from '../types';
import { User, Mail, Compass, Edit2, Trash2, ArrowRight, Settings, AlertCircle, Plus, CheckCircle, MapPin, Tag, Calendar, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface UserProfileProps {
  user: AuthUser;
  listings: Listing[];
  onRefreshListings: () => void;
  setView: (view: 'browse' | 'create' | 'profile') => void;
}

export default function UserProfile({ user, listings, onRefreshListings, setView }: UserProfileProps) {
  // Filter listings belonging to the current logged-in user
  const userListings = listings.filter(item => 
    (item.user_id && item.user_id === user.id) || 
    (item.user_email && item.user_email === user.email) ||
    // For local simulation, if user email matches developer email and listing has no owner, let's optionally allow them to view it or just filter strictly
    (item.user_email === user.email)
  );

  // Editing state
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editYear, setEditYear] = useState<number>(2024);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editWilaya, setEditWilaya] = useState('');
  const [editCondition, setEditCondition] = useState<'new' | 'like_new' | 'very_good' | 'good' | 'used'>('very_good');
  const [editMileage, setEditMileage] = useState<number>(0);
  const [editPhone, setEditPhone] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Deleting confirmation state
  const [deletingListingId, setDeletingListingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Open Edit Dialog
  const handleStartEdit = (listing: Listing) => {
    setEditingListing(listing);
    setEditTitle(listing.title);
    setEditBrand(listing.brand);
    setEditModel(listing.model);
    setEditYear(listing.year);
    setEditPrice(listing.price);
    setEditWilaya(listing.wilaya);
    setEditCondition(listing.condition);
    setEditMileage(listing.mileage);
    setEditPhone(listing.phone);
    setEditDescription(listing.description);
    setEditImageUrl(listing.image_url || '');
    setErrorMsg('');
    setSaveSuccess(false);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;

    if (!editTitle.trim() || !editModel.trim() || !editPhone.trim() || !editDescription.trim()) {
      setErrorMsg('فضلاً أكمل جميع الحقول المطلوبة');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    try {
      await updateListing(editingListing.id, {
        title: editTitle.trim(),
        brand: editBrand,
        model: editModel.trim(),
        year: Number(editYear),
        price: Number(editPrice),
        wilaya: editWilaya,
        condition: editCondition,
        mileage: Number(editMileage),
        phone: editPhone.trim(),
        description: editDescription.trim(),
        image_url: editImageUrl
      });

      setSaveSuccess(true);
      onRefreshListings();
      setTimeout(() => {
        setEditingListing(null);
        setSaveSuccess(false);
      }, 1200);
    } catch (err: any) {
      console.error('Update operation failed', err);
      setErrorMsg(err.message || 'فشلت عملية تحديث الإعلان. يرجى المحاولة لاحقاً.');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete Confirm
  const handleDeleteConfirm = async () => {
    if (!deletingListingId) return;

    setIsDeleting(true);
    try {
      await deleteListing(deletingListingId);
      onRefreshListings();
      setDeletingListingId(null);
    } catch (err: any) {
      console.error('Delete operation failed', err);
      alert('عذراً، فشل حذف الإعلان.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper formatting for currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('dz-DZ').format(price) + ' د.ج';
  };

  return (
    <div className="flex flex-col gap-6" id="user-profile-layout">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setView('browse')}
          className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 hover:border-slate-300 rounded-xl text-xs font-black transition-all cursor-pointer"
          id="profile-back-to-browse-btn"
        >
          <ArrowRight size={14} className="text-slate-500" />
          <span>العودة وتصفح السوق</span>
        </button>

        <div className="flex items-center gap-1 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 font-bold select-none cursor-default">
          <Settings size={11} />
          <span>لوحة تحكم البائع الشخصية</span>
        </div>
      </div>

      {/* User Information Profile Header Panel */}
      <div className="bg-slate-900 text-white rounded-3xl overflow-hidden relative border border-slate-800 shadow-xl" id="profile-details-hero">
        {/* Colorful green/red background pattern bar representing Algerian flag styling */}
        <div className="h-2 flex">
          <div className="flex-1 bg-emerald-600"></div>
          <div className="w-[12px] bg-white relative flex justify-center items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute"></div>
          </div>
          <div className="flex-1 bg-rose-600"></div>
        </div>

        {/* Ambient glow accent */}
        <div className="absolute top-1/2 left-1/4 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
            {/* User Avatar Frame */}
            {user.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt={user.full_name} 
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-orange-500/40 shadow-lg object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-slate-950 font-black text-3xl flex items-center justify-center shadow-lg">
                {user.full_name.charAt(0)}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">{user.full_name}</h2>
                <span className="bg-orange-500/20 text-orange-400 text-[10px] font-black px-2.5 py-1 rounded-md border border-orange-500/20">حساب موثق</span>
              </div>
              
              <div className="flex flex-col gap-1.5 mt-2 text-xs font-bold text-slate-400">
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Mail size={13} className="text-slate-500" />
                  <span className="font-mono">{user.email}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">رمز المستخدم: <span className="font-mono text-[9px] text-slate-400">{user.id}</span></div>
              </div>
            </div>
          </div>

          {/* Quick numbers tracker */}
          <div className="flex gap-4 border-t border-slate-800 pt-4 sm:pt-0 sm:border-t-0">
            <div className="bg-slate-800/40 border border-slate-800/80 px-6 py-4 rounded-2xl text-center">
              <span className="block text-2xl font-black text-orange-400 leading-none">{userListings.length}</span>
              <span className="block text-[11px] text-slate-400/80 mt-1.5 font-extrabold">إعلان نشط للسوق</span>
            </div>
          </div>
        </div>
      </div>

      {/* Listings Section */}
      <div id="user-active-listings-section" className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-slate-800 text-base">إعلاناتي المعروضة حالياً ({userListings.length})</h3>
            <p className="text-xs text-slate-400 mt-1">تعديل مواصفات دراجاتك المسجلة أو إزالتها فوراً عند إتمام البيع</p>
          </div>

          <button
            onClick={() => setView('create')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 rounded-xl text-xs font-bold transition-all"
          >
            <Plus size={14} />
            <span>عرض دراجة أخرى للبيع</span>
          </button>
        </div>

        {userListings.length === 0 ? (
          /* Empty listings view */
          <div className="py-20 flex flex-col items-center justify-center text-center bg-white border border-slate-200/50 rounded-2xl p-6 shadow-3xs">
            <div className="p-3 bg-slate-50 text-slate-400 rounded-full mb-3 border border-slate-100">
              <Compass size={24} />
            </div>
            <h4 className="text-sm font-extrabold text-slate-700">ليس لديك أي إعلانات نشطة بعد</h4>
            <p className="text-xs text-slate-400 max-w-sm mt-1.5 leading-relaxed">
              لم تقم بنشر أي دراجة نارية للبيع في سوقنا باسم بريدك الإلكتروني حتى الآن. قم بنشر دراجتك فوراً الآن لتظهر للجميع!
            </p>
            <button
              onClick={() => setView('create')}
              className="mt-5 px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              أضف إعلان مجاني الآن
            </button>
          </div>
        ) : (
          /* Listings List Row cards */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="logged-user-listings-container">
            {userListings.map(listing => {
              const conditionObj = MOTORCYCLE_CONDITIONS.find(c => c.value === listing.condition);
              return (
                <div 
                  key={listing.id} 
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-orange-500/20 transition-all shadow-3xs flex gap-4 p-3 relative group"
                  id={`my-listing-row-${listing.id}`}
                >
                  {/* Thumbnail */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 relative">
                    <img 
                      src={listing.image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=300'} 
                      alt={listing.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {conditionObj && (
                      <span className={`absolute top-1.5 right-1.5 text-[9px] font-black text-white px-2 py-0.5 rounded-md ${conditionObj.color} shadow-xs`}>
                        {conditionObj.label.split(' ')[0]}
                      </span>
                    )}
                  </div>

                  {/* Core details */}
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold">
                        <span>{listing.brand}</span>
                        <span>•</span>
                        <span>{listing.year}</span>
                      </div>
                      
                      <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm line-clamp-1 mt-1">{listing.title}</h4>
                      
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1 font-bold">
                        <MapPin size={11} className="text-slate-400" />
                        <span>{listing.wilaya}</span>
                        <span className="text-slate-300">|</span>
                        <span>{listing.mileage.toLocaleString()} كلم</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-50 pt-2 mt-2">
                      <div className="text-xs font-black text-orange-600 font-mono">
                        {formatPrice(listing.price)}
                      </div>

                      {/* Action controllers */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(listing)}
                          className="p-2 text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all cursor-pointer"
                          title="تعديل الإعلان"
                          id={`btn-edit-listing-${listing.id}`}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => setDeletingListingId(listing.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                          title="حذف الإعلان"
                          id={`btn-delete-listing-${listing.id}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Editing Dialog Modal Overlays */}
      <AnimatePresence>
        {editingListing && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col"
              id="edit-listing-modal"
              style={{ direction: 'rtl' }}
            >
              {/* Header */}
              <div className="px-6 py-4 bg-slate-900 text-white rounded-t-3xl flex items-center justify-between sticky top-0 z-10 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-orange-400 animate-spin-slow" />
                  <h3 className="font-extrabold text-sm">تعديل تفاصيل الإعلان</h3>
                </div>
                <button 
                  onClick={() => setEditingListing(null)} 
                  className="text-slate-400 hover:text-white text-xs font-black p-1.5 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

              {/* Body form */}
              <form onSubmit={handleEditSubmit} className="p-6 space-y-4 flex-1">
                {saveSuccess ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center text-emerald-600 gap-3" id="edit-success-banner">
                    <CheckCircle className="animate-bounce" size={44} />
                    <p className="text-sm font-black">تم تحديث الإعلان بنجاح!</p>
                    <p className="text-xs text-slate-400">جاري العودة وتحديث البيانات...</p>
                  </div>
                ) : (
                  <>
                    {errorMsg && (
                      <div className="p-3 bg-rose-50 text-rose-600 rounded-xl flex items-center gap-2 text-xs font-black border border-rose-100">
                        <AlertCircle size={15} />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label className="text-[11px] font-black text-slate-500">عنوان الإعلان الواضح <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          placeholder="مثلاً: سكوتر VMS Driver 2023 نظيف جداً للبيع"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                          value={editTitle}
                          onChange={e => setEditTitle(e.target.value)}
                        />
                      </div>

                      {/* Brand Selection */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">العلامة التجارية (Marque) <span className="text-rose-500">*</span></label>
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all cursor-pointer"
                          value={editBrand}
                          onChange={e => setEditBrand(e.target.value)}
                        >
                          {POPULAR_BRANDS.map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      {/* Model */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">نوع الموديل الفرعي <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          placeholder="مثلاً: Driver, Fiddle 3, TMAX"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                          value={editModel}
                          onChange={e => setEditModel(e.target.value)}
                        />
                      </div>

                      {/* Year */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">سنة الصنع <span className="text-rose-500">*</span></label>
                        <input
                          type="number"
                          required
                          min={1980}
                          max={new Date().getFullYear() + 1}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all"
                          value={editYear}
                          onChange={e => setEditYear(Number(e.target.value))}
                        />
                      </div>

                      {/* Price */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">السعر المطلوب (دينار جزائري د.ج) <span className="text-rose-500">*</span></label>
                        <input
                          type="number"
                          required
                          min={0}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all"
                          value={editPrice}
                          onChange={e => setEditPrice(Number(e.target.value))}
                        />
                      </div>

                      {/* Wilaya Option */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">الولاية المتواجد بها <span className="text-rose-500">*</span></label>
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all cursor-pointer"
                          value={editWilaya}
                          onChange={e => setEditWilaya(e.target.value)}
                        >
                          {ALGERIAN_WILAYAS.map(w => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </select>
                      </div>

                      {/* Condition Option */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">الحالة التقنية <span className="text-rose-500">*</span></label>
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all cursor-pointer"
                          value={editCondition}
                          onChange={e => setEditCondition(e.target.value as any)}
                        >
                          {MOTORCYCLE_CONDITIONS.map(c => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Mileage */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">المسافة المقطوعة (كلم) <span className="text-rose-500">*</span></label>
                        <input
                          type="number"
                          required
                          min={0}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all"
                          value={editMileage}
                          onChange={e => setEditMileage(Number(e.target.value))}
                        />
                      </div>

                      {/* Phone Number */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-black text-slate-500">رقم الهاتف للتواصل <span className="text-rose-500">*</span></label>
                        <input
                          type="tel"
                          required
                          placeholder="مثلاً: 0555123456"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 transition-all"
                          value={editPhone}
                          onChange={e => setEditPhone(e.target.value)}
                        />
                      </div>

                      {/* Image URL Direct edit */}
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label className="text-[11px] font-black text-slate-500">رابط صورة الدراجة النارية</label>
                        <input
                          type="url"
                          placeholder="رابط مباشر من الإنترنت..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[10px] font-mono text-slate-600 outline-none focus:border-orange-500 transition-all text-left"
                          style={{ direction: 'ltr' }}
                          value={editImageUrl}
                          onChange={e => setEditImageUrl(e.target.value)}
                        />
                      </div>

                      {/* Description */}
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label className="text-[11px] font-black text-slate-500">وصف الإعلان والملاحظات <span className="text-rose-500">*</span></label>
                        <textarea
                          required
                          rows={3}
                          placeholder="اكتب عن الصيانات والأوراق ومستوى الاهتمام بالدراجة..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 transition-all"
                          value={editDescription}
                          onChange={e => setEditDescription(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Submit Controllers */}
                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setEditingListing(null)}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 font-bold transition-all cursor-pointer"
                      >
                        إلغاء التغييرات
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 font-bold text-slate-950 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-orange-500/10"
                      >
                        {saving ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                            <span>جاري حفظ البيانات...</span>
                          </>
                        ) : (
                          <span>حفظ وتعديل الإعلان</span>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation of Deletion dialog */}
      <AnimatePresence>
        {deletingListingId && (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-55 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-100 shadow-2xl text-center"
              id="delete-confirmation-dialog"
              style={{ direction: 'rtl' }}
            >
              <div className="p-3 bg-rose-50 text-rose-600 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4 border border-rose-100">
                <Trash2 size={24} />
              </div>

              <h3 className="text-base font-black text-slate-800">هل أنت متأكد من رغبتك في حذف هذا الإعلان؟</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                سيتم حذف هذا الإعلان نهائياً من قاعدة بيانات "Souk Moto DZ" ولن تتمكن من استرجاعه لاحقاً. يرجى تأكيد إجراء الحذف.
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeletingListingId(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  إلغاء وتراجع
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteConfirm}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/10"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>جاري الحذف...</span>
                    </>
                  ) : (
                    <span>نعم، حذف الإعلان</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
