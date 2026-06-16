import React, { useState, useRef } from 'react';
import { Listing, ALGERIAN_WILAYAS, MOTORCYCLE_CONDITIONS, POPULAR_BRANDS } from '../types';
import { addListing, uploadListingImage, isSupabaseConfigured, AuthUser } from '../supabaseClient';
import { PlusCircle, Image as ImageIcon, MapPin, Phone, FileText, ChevronRight, CheckCircle2, RotateCcw, Sparkles, UploadCloud, Trash2 } from 'lucide-react';

interface NewListingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  user: AuthUser | null;
}

const PRESET_IMAGES = [
  { name: 'سكوتر / Scooter (SYM/VMS)', url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800' },
  { name: 'دراجة رياضية / Sport (Honda/Yamaha)', url: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?q=80&w=800' },
  { name: 'دراجة كلاسيك / Cruiser (Keeway)', url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?q=80&w=800' },
  { name: 'كروس / Enduro (KTM)', url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=800' }
];

export default function NewListingForm({ onSuccess, onCancel, user }: NewListingFormProps) {
  // Form states
  const [category, setCategory] = useState<'motorcycle' | 'spare_part' | 'accessory'>('motorcycle');
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('VMS');
  const [model, setModel] = useState('');
  const [year, setYear] = useState<number>(2024);
  const [price, setPrice] = useState<number | ''>('');
  const [wilaya, setWilaya] = useState('الجزائر - 16');
  const [condition, setCondition] = useState<'new' | 'like_new' | 'very_good' | 'good' | 'used'>('like_new');
  const [mileage, setMileage] = useState<number | ''>('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [engineSize, setEngineSize] = useState('');
  const [compatibility, setCompatibility] = useState('');

  // Multi-image state: list of image items (can be preset URL or custom File)
  const [images, setImages] = useState<{ file: File | null; url: string }[]>([
    { file: null, url: PRESET_IMAGES[0].url }
  ]);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Drag and drop states
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const processFiles = (files: FileList) => {
    const validFiles: { file: File; url: string }[] = [];
    let err = '';
    
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        err = 'يرجى تحميل ملف صور صالح فقط (PNG, JPG, JPEG)';
        return;
      }
      validFiles.push({
        file,
        url: URL.createObjectURL(file)
      });
    });

    if (err) {
      setErrorMsg(err);
      return;
    }

    if (validFiles.length > 0) {
      setImages(prev => {
        // If there's only 1 item and it's a default preset image, we overwrite/clear it
        const isOnlyDefaultPreset = prev.length === 1 && prev[0].file === null && PRESET_IMAGES.some(p => p.url === prev[0].url);
        const base = isOnlyDefaultPreset ? [] : prev;
        return [...base, ...validFiles].slice(0, 5); // limit to 5 images
      });
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Generate Year range
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1980 + 1 }, (_, i) => currentYear - i);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Field Validations
    if (!title.trim() || title.length < 5) {
      setErrorMsg('عنوان الإعلان يجب أن يكون أطول من 5 أحرف');
      return;
    }
    if (!model.trim()) {
      setErrorMsg(category === 'motorcycle' ? 'فضلاً قم بإدخال فئة / موديل الدراجة' : 'فضلاً قم بإدخال فئة / نوع الغرض');
      return;
    }
    if (price === '' || price <= 0) {
      setErrorMsg('فضلاً قم بتحديد سعر صحيح أكبر من الصفر');
      return;
    }
    if (category === 'motorcycle' && (mileage === '' || mileage < 0)) {
      setErrorMsg('فضلاً قم بتحديد المسافة المقطوعة للدراجة (0 في حال كانت جديدة تماما)');
      return;
    }
    const phoneRegex = /^(05|06|07)[0-9]{8}$/;
    if (!phoneRegex.test(phone.trim())) {
      setErrorMsg('رقم موبايل جزائري غير صالح (مطلوب 10 أرقام تبدأ بـ 05 أو 06 أو 07)');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setErrorMsg('الرجاء توفير وصف كاف ومفصل (10 أحرف كحد أدنى)');
      return;
    }
    if (images.length === 0) {
      setErrorMsg('يرجى إضافة صورة واحدة على الأقل للإعلان');
      return;
    }

    setLoading(true);

    try {
      const finalImageUrls: string[] = [];

      // Loop through all images to upload custom files or keep direct URLs
      for (const img of images) {
        if (img.file && isSupabaseConfigured) {
          try {
            const uploadedUrl = await uploadListingImage(img.file);
            finalImageUrls.push(uploadedUrl);
          } catch (uploadErr: any) {
            console.error("Storage upload failed for a file:", uploadErr);
            throw new Error(`فشل رفع إحدى الصور: ${uploadErr.message || uploadErr}`);
          }
        } else {
          // It's a preset URL or pre-uploaded direct URL
          finalImageUrls.push(img.url);
        }
      }

      await addListing({
        category,
        title: title.trim(),
        brand,
        model: model.trim(),
        year: Number(category === 'motorcycle' ? year : currentYear),
        price: Number(price),
        wilaya,
        condition,
        mileage: Number(category === 'motorcycle' ? mileage : 0),
        phone: phone.trim(),
        description: description.trim(),
        image_url: finalImageUrls[0] || PRESET_IMAGES[0].url,
        image_urls: finalImageUrls.length > 0 ? finalImageUrls : [PRESET_IMAGES[0].url],
        engine_size: category === 'motorcycle' ? engineSize.trim() : undefined,
        compatibility: category !== 'motorcycle' ? compatibility.trim() : undefined,
        user_id: user?.id,
        user_email: user?.email
      });

      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(err.message || 'فشلت عملية حفظ الإعلان. حاول مجددا.');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm" id="create-listing-form">
      
      {/* Title & Cancel link */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-800">إضافة إعلان جديد لبيع دراجة</h2>
          <p className="text-xs text-slate-400 mt-1">يرجى ملء جميع الخانات بشكل دقيق لضمان صدارة إعلانك وزيادة الاتصالات</p>
        </div>
        <button
          onClick={onCancel}
          className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all cursor-pointer"
        >
          <ChevronRight size={14} />
          <span>للخلف</span>
        </button>
      </div>

      {success ? (
        <div className="py-12 flex flex-col items-center justify-center text-center animate-fade-in" id="form-success-banner">
          <div className="p-4 bg-emerald-50 text-emerald-500 rounded-full mb-4 animate-bounce">
            <CheckCircle2 size={48} strokeWidth={2.5} />
          </div>
          <h3 className="text-lg font-extrabold text-slate-800">لقد تم نشر إعلانك بنجاح!</h3>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm">
            تم تسجيل معلومات الدراجة النارية وحفظها بالنجاح وسيظهر إعلانك أمام المتصفحين الآن.
          </p>
          <div className="w-16 h-1.5 bg-emerald-500 rounded-full mt-6 animate-pulse"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2" id="form-error-msg">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* SECTION 1: CORE DATA & CATEGORY */}
          <div className="space-y-4">
            
            {/* Category Dropdown */}
            <div className="flex flex-col gap-1.5 p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10" id="ad-category-selector-container">
              <label className="text-xs font-black text-slate-800">نوع الإعلان (التصنيف) <span className="text-rose-500">*</span></label>
              <select
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-black text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                value={category}
                id="ad-category-select"
                onChange={e => {
                  const val = e.target.value as any;
                  setCategory(val);
                  if (val !== 'motorcycle') {
                    setMileage(0);
                  } else {
                    setMileage('');
                  }
                }}
              >
                <option value="motorcycle">🏍️ دراجة نارية أو سكوتر كامل (Moto / Scooter)</option>
                <option value="spare_part">⚙️ قطعة غيار (Pièce de rechange)</option>
                <option value="accessory">🎒 إكسسوارات وخوذات (Accessoires / Équipements)</option>
              </select>
            </div>

            <h3 className="text-xs font-black text-slate-400 tracking-wide uppercase flex items-center gap-1.5 pb-2 border-b border-dashed border-slate-100 pt-2">
              <Sparkles size={13} className="text-orange-500" />
              <span>البيانات الأساسية للغرض المعروض</span>
            </h3>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-slate-700">
                {category === 'motorcycle' 
                  ? 'عنوان الإعلان المختصر للدراجة' 
                  : category === 'spare_part' 
                    ? 'عنوان الإعلان لقطعة الغيار' 
                    : 'عنوان الإعلان للإكسسوار'
                } <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={category === 'motorcycle' 
                  ? "مثال: SYM ST 150cc حالة كالنظامي للبيع العاجل" 
                  : category === 'spare_part'
                    ? "مثال: كربراتور أصلي Keeway Superlight 200cc"
                    : "مثال: خوذة حماية Nolan N87 مستعملة بحالة ممتازة"
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            {/* Brand, Model, Year, Engine Size */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-700">العلامة التجارية (الشركة) <span className="text-rose-500">*</span></label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                  value={brand}
                  onChange={e => setBrand(e.target.value)}
                >
                  {POPULAR_BRANDS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-700">الفئة / الموديل أو المسمى <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="مثال: Symphony, Fiddle 3, Cuxi, Brembo"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                  value={model}
                  onChange={e => setModel(e.target.value)}
                />
              </div>

              {category === 'motorcycle' ? (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-extrabold text-slate-700">سنة الصنع (العام) <span className="text-rose-500">*</span></label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                    value={year}
                    onChange={e => setYear(Number(e.target.value))}
                  >
                    {years.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-extrabold text-slate-700">سنة الاصدار (اختياري)</label>
                  <input
                    type="number"
                    placeholder="مثال: 2024"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                    value={year}
                    onChange={e => setYear(Number(e.target.value))}
                  />
                </div>
              )}
            </div>

            {/* Price, Mileage/Compatibility, Condition */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-700">السعر المطلوب (بالدينار DA) <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    placeholder="مثال: 380000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pr-4 pl-12 text-xs font-black text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    value={price}
                    onChange={e => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                  <span className="absolute left-3.5 top-3.5 text-xs text-slate-500 font-extrabold pointer-events-none">DA</span>
                </div>
              </div>

              {category === 'motorcycle' ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-extrabold text-slate-700">المسافة المقطوعة (كم) <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        placeholder="مثال: 4500"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pr-4 pl-12 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                        value={mileage}
                        onChange={e => setMileage(e.target.value === '' ? '' : Number(e.target.value))}
                      />
                      <span className="absolute left-3.5 top-3.5 text-xs text-slate-500 font-extrabold pointer-events-none">KM</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-extrabold text-slate-700">سعة المحرك (مثال: 125cc / 150cc)</label>
                    <input
                      type="text"
                      placeholder="مثال: 125cc, 300cc, 1100cc"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-mono"
                      value={engineSize}
                      onChange={e => setEngineSize(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-extrabold text-slate-700">التوافق مع الدراجات النارية <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="بيان الموديلات المتوافقة مع القطعة (مثال: متوافق مع SYM Symphony ST / VMS Driver)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                    value={compatibility}
                    onChange={e => setCompatibility(e.target.value)}
                  />
                </div>
              )}

              {category === 'motorcycle' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-extrabold text-slate-700">حالة الدراجة <span className="text-rose-500">*</span></label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                    value={condition}
                    onChange={e => setCondition(e.target.value as any)}
                  >
                    {MOTORCYCLE_CONDITIONS.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {category !== 'motorcycle' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-extrabold text-slate-700">حالة القطعة أو الغرض المعروض <span className="text-rose-500">*</span></label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                    value={condition}
                    onChange={e => setCondition(e.target.value as any)}
                  >
                    <option value="new">🆕 جديد وفي العلبة (Neuf)</option>
                    <option value="like_new">✨ شبه جديد / ممتاز (Très bon état)</option>
                    <option value="good">👍 مستعمل نظيف (Bon état)</option>
                    <option value="used">🛠️ مستعمل (Occasion)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: LOCATION & CONTACT */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 tracking-wide uppercase flex items-center gap-1.5 pb-2 border-b border-dashed border-slate-100">
              <MapPin size={13} className="text-orange-500" />
              <span>الموقع وجهات الاتصال</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-700">الولاية (موقع تواجد الدراجة) <span className="text-rose-500">*</span></label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                  value={wilaya}
                  onChange={e => setWilaya(e.target.value)}
                >
                  {ALGERIAN_WILAYAS.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-extrabold text-slate-700">رقم الهاتف للتواصل <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="مثال: 0550123456"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pr-10 pl-4 text-xs font-bold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 placeholder:text-right text-left"
                    style={{ direction: 'ltr' }}
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                  <Phone className="absolute right-3.5 top-3.5 text-slate-400" size={15} />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: DESCRIPTION & MEDIA */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 tracking-wide uppercase flex items-center gap-1.5 pb-2 border-b border-dashed border-slate-100">
              <ImageIcon size={13} className="text-orange-500" />
              <span>صورة ووصف الإعلان المعمق</span>
            </h3>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-slate-700">وصف تفصيلي للدراجة (سيرفيس، خدوش ومواصفات) <span className="text-rose-500">*</span></label>
              <textarea
                required
                rows={4}
                placeholder="أكتب تفاصيل عن المحرك، الزيت، الإطارات، الصيانة، الأوراق، شروط التوصيل أو التبادل إن وجدت..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all leading-relaxed"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            {/* Multi-image upload section */}
            <div className="flex flex-col gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <div>
                <label className="text-xs font-black text-slate-800 block">صور ومعرض الإعلان (حتى 5 صور) <span className="text-rose-500">*</span></label>
                <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                  قم بإرفاق صور حية وواضحة لعرضك. الصورة الأولى ستكون الغلاف لبطاقة الإعلان.
                </span>
              </div>

              {/* Grid of uploaded images and add button */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5" id="multi-images-grid-container">
                {images.map((img, index) => (
                  <div key={index} className="relative aspect-square border border-slate-200 bg-slate-900 rounded-xl overflow-hidden group shadow-3xs">
                    <img 
                      src={img.url} 
                      alt={`preview-${index}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                    
                    {/* Badge for cover image */}
                    {index === 0 && (
                      <span className="absolute bottom-1 right-1 bg-orange-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-sm">
                        صورة الغلاف
                      </span>
                    )}

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImages(prev => prev.filter((_, i) => i !== index));
                      }}
                      className="absolute top-1 left-1 bg-rose-600/90 text-white p-1 rounded-md hover:bg-rose-700 transition-colors cursor-pointer shadow-sm"
                      title="حذف الصورة"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}

                {images.length < 5 && (
                  <div 
                    onClick={triggerFileInput}
                    className={`aspect-square border-2 border-dashed border-slate-300 bg-white hover:border-orange-500 hover:bg-orange-500/5 transition-all rounded-xl flex flex-col items-center justify-center text-center cursor-pointer p-2 ${
                      dragActive ? 'border-orange-500 bg-orange-500/5' : ''
                    }`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    id="add-more-photos-uploader-slot"
                  >
                    <UploadCloud size={20} className="text-slate-400 group-hover:text-orange-500 mb-1" />
                    <span className="text-[10px] font-black text-slate-700">تحميل صورة</span>
                    <span className="text-[8px] text-slate-400 mt-0.5 font-bold">({images.length}/5) مرفوع</span>
                  </div>
                )}
              </div>

              {/* Hidden file input supporting multiple files selection */}
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*"
                multiple
                onChange={handleFileChange}
              />

              {/* Prest fast-pick images */}
              <div className="border-t border-slate-200/60 pt-3">
                <span className="text-[10px] text-slate-500 font-extrabold block mb-2">أو أضف صوراً سريعة جاهزة كبديل فوري:</span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_IMAGES.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      disabled={images.length >= 5}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (images.length >= 5) return;
                        setImages(prev => {
                          const isOnlyDefaultPreset = prev.length === 1 && prev[0].file === null && PRESET_IMAGES.some(p => p.url === prev[0].url);
                          const base = isOnlyDefaultPreset ? [] : prev;
                          return [...base, { file: null, url: img.url }].slice(0, 5);
                        });
                      }}
                      className="text-[10px] px-2.5 py-1.5 rounded-lg border font-bold bg-white border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      + {img.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* URL manual addition fallback */}
              <div className="border-t border-slate-200/60 pt-3">
                <details className="text-slate-500 text-[10px] font-bold cursor-pointer">
                  <summary className="text-slate-400 hover:text-slate-600">هل تفضل تزويد رابط مباشر لصور من الإنترنت؟ اضغط هنا</summary>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="url"
                      id="manual-url-file-input"
                      placeholder="رابط الصورة المباشر (Direct image URL) مثل Unsplash..."
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-[10px] font-mono text-slate-600 outline-none focus:border-orange-500 transition-all text-left"
                      style={{ direction: 'ltr' }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = (e.currentTarget as HTMLInputElement).value.trim();
                          if (val && images.length < 5) {
                            setImages(prev => {
                              const isOnlyDefaultPreset = prev.length === 1 && prev[0].file === null && PRESET_IMAGES.some(p => p.url === prev[0].url);
                              const base = isOnlyDefaultPreset ? [] : prev;
                              return [...base, { file: null, url: val }].slice(0, 5);
                            });
                            (e.currentTarget as HTMLInputElement).value = '';
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const inp = document.getElementById('manual-url-file-input') as HTMLInputElement;
                        const val = inp?.value.trim();
                        if (val && images.length < 5) {
                          setImages(prev => {
                            const isOnlyDefaultPreset = prev.length === 1 && prev[0].file === null && PRESET_IMAGES.some(p => p.url === prev[0].url);
                            const base = isOnlyDefaultPreset ? [] : prev;
                            return [...base, { file: null, url: val }].slice(0, 5);
                          });
                          inp.value = '';
                        }
                      }}
                      className="text-[10px] px-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                    >
                      إضافة
                    </button>
                  </div>
                </details>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              onClick={onCancel}
              type="button"
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all ${
                loading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-95'
              }`}
              id="submit-ad-btn"
            >
              <PlusCircle size={15} />
              <span>{loading ? 'جاري الحفظ والتحميل...' : 'اضغط لنشر إعلانك الآن مَجانًا'}</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
