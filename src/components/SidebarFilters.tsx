import React from 'react';
import { FilterOptions, ALGERIAN_WILAYAS, MOTORCYCLE_CONDITIONS, POPULAR_BRANDS } from '../types';
import { Search, MapPin, Tag, RotateCcw, DollarSign, ListCheck, Sparkles, ListFilter } from 'lucide-react';

interface SidebarFiltersProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  onReset: () => void;
  availableCount: number;
}

export default function SidebarFilters({ filters, setFilters, onReset, availableCount }: SidebarFiltersProps) {
  
  const handleSelectWilaya = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, wilaya: e.target.value }));
  };

  const handleSelectBrand = (brandName: string) => {
    setFilters(prev => ({ ...prev, brand: prev.brand === brandName ? '' : brandName }));
  };

  const handleSelectCondition = (conditionVal: string) => {
    setFilters(prev => ({ ...prev, condition: prev.condition === conditionVal ? '' : conditionVal }));
  };

  const handlePriceChange = (field: 'minPrice' | 'maxPrice', val: string) => {
    // only positive integers or empty
    if (val === '') {
      setFilters(prev => ({ ...prev, [field]: '' }));
    } else {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        setFilters(prev => ({ ...prev, [field]: parsed }));
      }
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-6" id="filters-sidebar">
      
      {/* Header and Results Counter */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <ListFilter className="text-orange-500" size={20} />
          <h2 className="font-extrabold text-slate-800 text-base">فلترة البحث</h2>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-orange-500 flex items-center gap-1 transition-all cursor-pointer font-bold"
          id="reset-filters-btn"
        >
          <RotateCcw size={12} />
          <span>إعادة ضبط</span>
        </button>
      </div>

      {/* Category selection bar */}
      <div className="flex flex-col gap-1.5" id="filter-category-group">
        <label className="text-xs font-bold text-slate-600 block">تصنيف المنتجات</label>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-50 border border-slate-200/60 rounded-xl">
          <button
            onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
            className={`text-xs py-2 rounded-lg font-black transition-all cursor-pointer text-center ${
              !filters.category 
                ? 'bg-orange-500 text-slate-950 shadow-xs font-black' 
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            🏠 الكل
          </button>
          <button
            onClick={() => setFilters(prev => ({ ...prev, category: 'motorcycle' }))}
            className={`text-xs py-2 rounded-lg font-black transition-all cursor-pointer text-center ${
              filters.category === 'motorcycle' 
                ? 'bg-orange-500 text-slate-950 shadow-xs font-black' 
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            🏍️ دراجات
          </button>
          <button
            onClick={() => setFilters(prev => ({ ...prev, category: 'spare_part' }))}
            className={`text-xs py-2 rounded-lg font-black transition-all cursor-pointer text-center ${
              filters.category === 'spare_part' 
                ? 'bg-orange-500 text-slate-950 shadow-xs font-black' 
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            ⚙️ قطع
          </button>
          <button
            onClick={() => setFilters(prev => ({ ...prev, category: 'accessory' }))}
            className={`text-xs py-2 rounded-lg font-black transition-all cursor-pointer text-center ${
              filters.category === 'accessory' 
                ? 'bg-orange-500 text-slate-950 shadow-xs font-black' 
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            🎒 إكسسوارات
          </button>
        </div>
      </div>

      {/* Free Text Search */}
      <div className="flex flex-col gap-1.5" id="filter-search-group">
        <label className="text-xs font-bold text-slate-600 block">البحث بالكلمة المفتاحية</label>
        <div className="relative">
          <input
            type="text"
            className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl py-2.5 pr-9 pl-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 font-medium"
            placeholder="مثال: VMS Cuxi, SYM 150..."
            value={filters.searchQuery}
            onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
          />
          <Search className="absolute right-3 top-3.5 text-slate-400" size={15} />
        </div>
      </div>

      {/* Wilaya Filter */}
      <div className="flex flex-col gap-1.5" id="filter-wilaya-group">
        <label className="text-xs font-bold text-slate-600 block">الولاية (الموقع)</label>
        <div className="relative">
          <select
            className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl py-2.5 pr-9 pl-3 text-xs text-slate-700 outline-none transition-all cursor-pointer font-bold appearance-none"
            value={filters.wilaya}
            onChange={handleSelectWilaya}
          >
            <option value="">كل الولايات (58 ولاية)</option>
            {ALGERIAN_WILAYAS.map(wilaya => (
              <option key={wilaya} value={wilaya}>{wilaya}</option>
            ))}
          </select>
          <MapPin className="absolute right-3 top-3.5 text-orange-500" size={15} />
          <div className="absolute left-3 top-4 pointer-events-none w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-slate-500"></div>
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="flex flex-col gap-1.5" id="filter-price-group">
        <label className="text-xs font-bold text-slate-600 block">نطاق السعر (بالدينار الجزائري DA)</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="relative">
              <input
                type="number"
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl py-2 pr-2 pl-7 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 font-bold"
                placeholder="الأدنى"
                value={filters.minPrice}
                onChange={(e) => handlePriceChange('minPrice', e.target.value)}
              />
              <span className="absolute left-2.5 top-2.5 text-[10px] bg-slate-200 text-slate-600 px-1 rounded font-extrabold">DA</span>
            </div>
          </div>
          <div>
            <div className="relative">
              <input
                type="number"
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl py-2 pr-2 pl-7 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 font-bold"
                placeholder="الأقصى"
                value={filters.maxPrice}
                onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
              />
              <span className="absolute left-2.5 top-2.5 text-[10px] bg-slate-200 text-slate-600 px-1 rounded font-extrabold">DA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scooter/Motorcycle Condition Filter */}
      <div className="flex flex-col gap-1.5" id="filter-condition-group">
        <label className="text-xs font-bold text-slate-600 block">حالة الدراجة النارية</label>
        <div className="flex flex-wrap gap-1.5">
          {MOTORCYCLE_CONDITIONS.map(cond => {
            const isSelected = filters.condition === cond.value;
            return (
              <button
                key={cond.value}
                onClick={() => handleSelectCondition(cond.value)}
                className={`text-xs px-2.5 py-1.5 rounded-xl font-bold border transition-all ${
                  isSelected 
                    ? 'bg-orange-500 border-orange-500 text-slate-950 font-extrabold shadow-sm'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                {cond.label.split(' ')[0]} {/* Grab Arabic text part */}
              </button>
            );
          })}
        </div>
      </div>

      {/* Popular Motorcycle Brands Filter */}
      <div className="flex flex-col gap-1.5" id="filter-brand-group">
        <label className="text-xs font-bold text-slate-600 block">العلامة الكبرى (Brand)</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
          {POPULAR_BRANDS.map(brand => {
            const isSelected = filters.brand === brand;
            return (
              <button
                key={brand}
                onClick={() => handleSelectBrand(brand)}
                className={`text-xs py-2 px-1.5 rounded-lg border text-center transition-all ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white font-extrabold'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-200/50 text-slate-600 font-semibold'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Info helper */}
      <div className="mt-2 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
        <div className="flex items-center gap-1.5 text-indigo-700 text-xs font-bold mb-1">
          <Sparkles size={13} />
          <span>إحصائيات فورية</span>
        </div>
        <p className="text-[11px] text-indigo-900 leading-relaxed font-medium">
          يوجد الآن <strong className="text-orange-600 font-extrabold">{availableCount}</strong> دراجة معروضة ومطابقة لخيارات الفلترة الحالية.
        </p>
      </div>

    </div>
  );
}
