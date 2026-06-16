export interface Listing {
  id: string;
  category?: 'motorcycle' | 'spare_part' | 'accessory'; // Default is 'motorcycle'
  title: string;
  brand: string;
  model: string;
  year: number; // can default or be optional
  price: number; // in DA
  wilaya: string; // e.g., "الجزائر - 16"
  condition: 'new' | 'like_new' | 'very_good' | 'good' | 'used'; // 'جديد' | 'شبه جديد' | 'ممتاز' | 'جيد' | 'مستعمل'
  mileage: number; // in km
  phone: string;
  description: string;
  image_url?: string;
  image_urls?: string[]; // Multiple photos support
  compatibility?: string; // Dynamic field for compatibility
  engine_size?: string; // Dynamic field for engine details (e.g., 50cc, 125cc, 150cc, 250cc)
  created_at?: string;
  user_id?: string;
  user_email?: string;
}

export interface Mechanic {
  id: string;
  name: string;
  phone: string;
  wilaya: string;
  specialty: 'standard' | 'electric' | 'both';
  rating: number;
}

export interface FilterOptions {
  category?: string; // spare parts filter support
  minPrice: number | '';
  maxPrice: number | '';
  wilaya: string;
  condition: string;
  brand: string;
  searchQuery: string;
}

export const ALGERIAN_WILAYAS = [
  "أدرار - 01",
  "الشلف - 02",
  "الأغواط - 03",
  "أم البواقي - 04",
  "باتنة - 05",
  "بجاية - 06",
  "بسكرة - 07",
  "بشار - 08",
  "البليدة - 09",
  "البويرة - 10",
  "تمنراست - 11",
  "تبسة - 12",
  "تلمسان - 13",
  "تيارت - 14",
  "تيزي وزو - 15",
  "الجزائر - 16",
  "الجلفة - 17",
  "جيجل - 18",
  "سطيف - 19",
  "سعيدة - 20",
  "سكيكدة - 21",
  "سيدي بلعباس - 22",
  "عنابة - 23",
  "قالمة - 24",
  "قسنطينة - 25",
  "المدية - 26",
  "مستغانم - 27",
  "المسيلة - 28",
  "معسكر - 29",
  "ورقلة - 30",
  "وهران - 31",
  "البيض - 32",
  "إيليزي - 33",
  "برج بوعريريج - 34",
  "بومرداس - 35",
  "الطارف - 36",
  "تندوف - 37",
  "تيسمسيلت - 38",
  "الوادي - 39",
  "خنشلة - 40",
  "سوق أهراس - 41",
  "تيبازة - 42",
  "ميلة - 43",
  "عين الدفلى - 44",
  "النعامة - 45",
  "عين تموشنت - 46",
  "غرداية - 47",
  "غليزان - 48",
  "تيميمون - 49",
  "برج باجي مختار - 50",
  "أولاد جلال - 51",
  "بني عباس - 52",
  "عين صالح - 53",
  "عين قزام - 54",
  "تقرت - 55",
  "جانت - 56",
  "المغير - 57",
  "المنيعة - 58"
];

export const MOTORCYCLE_CONDITIONS = [
  { value: 'new', label: 'جديد (Neuf)', color: 'bg-emerald-500' },
  { value: 'like_new', label: 'شبه جديد (Comme neuf)', color: 'bg-cyan-500' },
  { value: 'very_good', label: 'حالة ممتازة (Très bon)', color: 'bg-blue-500' },
  { value: 'good', label: 'حالة جيدة (Bon état)', color: 'bg-amber-500' },
  { value: 'used', label: 'مستعمل (Occasion)', color: 'bg-rose-500' }
];

export const POPULAR_BRANDS = [
  "VMS",
  "SYM",
  "Keeway",
  "Yamaha",
  "Honda",
  "Peugeot",
  "BMW",
  "Suzuki",
  "Kawasaki",
  "Benelli",
  "KTM",
  "Ducati",
  "أخرى / Autre"
];
