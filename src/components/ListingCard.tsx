import React, { useState } from 'react';
import { Listing, MOTORCYCLE_CONDITIONS } from '../types';
import { MapPin, Calendar, Compass, PhoneCall, Gauge, Layers, Eye, ShieldAlert, ChevronLeft, ChevronRight, Wrench, Settings } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
  key?: string | number | null;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const [showPhone, setShowPhone] = useState(false);
  const [currImgIndex, setCurrImgIndex] = useState(0);

  // Helper to format prices (e.g., 320000 -> 320,000)
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ', {
      style: 'decimal',
    }).format(price);
  };

  const conditionObj = MOTORCYCLE_CONDITIONS.find(c => c.value === listing.condition);
  
  // Format dates elegantly
  const formatRelativeTime = (isoString?: string) => {
    if (!isoString) return 'قبل فترة وجيزة';
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 5) return 'الآن';
      if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
      if (diffHours < 24) return `منذ ${diffHours} ساعة`;
      return `منذ ${diffDays} يوم`;
    } catch {
      return 'قبل قليل';
    }
  };

  const category = listing.category || 'motorcycle';
  const imagesList = listing.image_urls && listing.image_urls.length > 0 
    ? listing.image_urls 
    : [listing.image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600'];

  const categoryLabel = category === 'spare_part' 
    ? '⚙️ قطعة غيار' 
    : category === 'accessory' 
      ? '🎒 إكسسوارات' 
      : '🏍️ دراجة نارية';

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrImgIndex(prev => (prev + 1) % imagesList.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrImgIndex(prev => (prev - 1 + imagesList.length) % imagesList.length);
  };

  return (
    <div 
      className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group h-full"
      style={{ direction: 'rtl' }}
      id={`listing-card-${listing.id}`}
    >
      
      {/* Listing Image & Multi-Image Pager Carousel */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950 border-b border-slate-100">
        
        {/* Category Label Pin */}
        <div className="absolute top-3 left-3 z-10">
          <span className="text-[9px] font-black bg-slate-900/90 backdrop-blur-md text-orange-400 px-2 py-1 rounded-lg border border-slate-800 shadow-lg uppercase tracking-wide">
            {categoryLabel}
          </span>
        </div>

        {/* Condition Tag on Image */}
        {conditionObj && (
          <div className="absolute top-3 right-3 z-10 flex items-center">
            <span className={`text-[10px] font-black text-white px-2.5 py-1 rounded-lg ${conditionObj.color} shadow-md uppercase tracking-wider`}>
              {conditionObj.label}
            </span>
          </div>
        )}

        {/* Dynamic Carousel Navigation Arrows */}
        {imagesList.length > 1 && (
          <>
            <button
              onClick={handlePrevImage}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 p-1 bg-black/40 hover:bg-black/60 rounded-full text-white transition-all cursor-pointer opacity-0 group-hover:opacity-100"
              title="الصورة السابقة"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-1 bg-black/40 hover:bg-black/60 rounded-full text-white transition-all cursor-pointer opacity-0 group-hover:opacity-100"
              title="الصورة التالية"
            >
              <ChevronRight size={16} />
            </button>

            {/* Bottom dots list indicator */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1">
              {imagesList.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrImgIndex(dotIdx);
                  }}
                  className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                    currImgIndex === dotIdx ? 'bg-orange-500 w-3' : 'bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
            
            {/* Pages count floating badge */}
            <div className="absolute bottom-3.5 right-3.5 z-10 text-[9px] px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md font-mono text-white">
              {currImgIndex + 1}/{imagesList.length}
            </div>
          </>
        )}

        <img
          src={imagesList[currImgIndex]}
          alt={listing.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500"
          onError={(e) => {
            // Replace broken image with a stylish fallback container
            (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600';
          }}
        />

        {/* Location tag on bottom left of image */}
        <div className="absolute bottom-3.5 left-3.5 z-10">
          <span className="inline-flex items-center gap-1 bg-slate-950/80 backdrop-blur-md text-white text-[10px] px-2.5 py-1 rounded-lg font-bold">
            <MapPin size={10} className="text-orange-500" />
            <span>{listing.wilaya}</span>
          </span>
        </div>
      </div>

      {/* Card Content body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Header row with Brand & Year */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-bold">
            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] uppercase tracking-wide font-black">
              {listing.brand}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={12} className="text-slate-400" />
              <span>{listing.year || 'عام 2024'}</span>
            </span>
          </div>

          {/* Title */}
          <h3 className="font-extrabold text-slate-800 text-sm line-clamp-2 leading-snug group-hover:text-orange-600 transition-colors">
            {listing.title}
          </h3>

          {/* Core specs row: Dynamic Based on Category */}
          {category === 'motorcycle' ? (
            <div className="grid grid-cols-2 gap-2 mt-3 p-2 bg-slate-50 rounded-xl text-center">
              <div className="flex flex-col items-center justify-center border-l border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block">المسافة المقطوعة</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Gauge size={12} className="text-orange-500" />
                  <span className="text-xs font-black text-slate-700">{(listing.mileage || 0).toLocaleString()} كم</span>
                </div>
              </div>
              
              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-bold block">سعة المحرك / الصنف</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Layers size={12} className="text-orange-500" />
                  <span className="text-xs font-black text-slate-700 truncate max-w-[90px]">{listing.engine_size || listing.model}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 mt-3 p-2 bg-slate-50 rounded-xl text-center">
              <div className="flex flex-col items-center justify-center border-l border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block">التوافق</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Wrench size={12} className="text-orange-500" />
                  <span className="text-xs font-black text-slate-700 truncate max-w-[90px]" title={listing.compatibility}>
                    {listing.compatibility || 'جميع الموديلات'}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-bold block">سنة التوافق / الفئة</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Layers size={12} className="text-orange-500" />
                  <span className="text-xs font-black text-slate-700 truncate max-w-[90px]">{listing.model}</span>
                </div>
              </div>
            </div>
          )}

          {/* Description summary */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-3">
            {listing.description}
          </p>
        </div>

        {/* Price Tag & Action buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-xs font-bold text-slate-400">السعر المطلوب:</span>
            <div className="text-right">
              <span className="text-base font-black text-orange-600 font-mono tracking-tight leading-none">
                {formatPrice(listing.price)}
              </span>
              <span className="text-[11px] font-extrabold text-slate-500 mr-1">دج (DA)</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-1.5 w-full">
            {showPhone ? (
               <a
                 href={`tel:${listing.phone}`}
                 className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl shadow-lg shadow-emerald-600/10 transition-all font-mono"
                 id={`call-button-${listing.id}`}
               >
                 <PhoneCall size={14} />
                 <span>إتصل: {listing.phone}</span>
               </a>
            ) : (
              <button
                onClick={() => setShowPhone(true)}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all cursor-pointer"
                id={`reveal-phone-${listing.id}`}
              >
                <PhoneCall size={14} className="text-orange-500" />
                <span>إظهار رقم الهاتف</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mt-2.5 text-[10px] text-slate-400 font-bold">
            <span>تاريخ الإعلان:</span>
            <span>{formatRelativeTime(listing.created_at)}</span>
          </div>

        </div>

      </div>

    </div>
  );
}
