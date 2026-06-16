import { createClient } from '@supabase/supabase-js';
import { Listing, FilterOptions } from './types';

// Check if environment variables are configured with real values rather than default placeholders
const rawSupabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const rawSupabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// Clean the strings of potential surrounding quotes (Vite raw env parsing issues sometimes retain quotes)
export const supabaseUrl = typeof rawSupabaseUrl === 'string' ? rawSupabaseUrl.trim().replace(/['"]/g, '') : '';
export const supabaseAnonKey = typeof rawSupabaseAnonKey === 'string' ? rawSupabaseAnonKey.trim().replace(/['"]/g, '') : '';

// Detect if Supabase is actually configured properly (URL must be a valid HTTP/HTTPS endpoint and not represent a placeholder)
export const isSupabaseConfigured = (() => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  
  // A valid Supabase URL must start with http:// or https://
  if (!supabaseUrl.startsWith('http://') && !supabaseUrl.startsWith('https://')) return false;

  // Key should have visible length typical of standard API keys
  if (supabaseAnonKey.length < 20) return false;

  const lowercaseUrl = supabaseUrl.toLowerCase();
  const lowercaseKey = supabaseAnonKey.toLowerCase();

  // Check for common placeholders
  const placeholders = [
    'your-project',
    'your-project-id',
    'your-anon-key',
    'your-anon-key-here',
    'your-anon-public-key-here',
    'your-supabase-url',
    'placeholder',
    'example.com'
  ];

  for (const placeholder of placeholders) {
    if (lowercaseUrl.includes(placeholder) || lowercaseKey.includes(placeholder)) {
      return false;
    }
  }

  return true;
})();

// Initialize the Supabase client safely with fallback support
let supabaseInstance: any = null;
if (isSupabaseConfigured) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  } catch (e) {
    console.error('Supabase initialization failed:', e);
  }
}

export const supabase = supabaseInstance;

// -------------------------------------------------------------
// USER SIGN-IN VIA GOOGLE (GMAIL) HELPERS
// -------------------------------------------------------------
export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
}

export async function signInWithGoogle(): Promise<AuthUser> {
  if (isSupabaseConfigured && supabase) {
    try {
      // For real Supabase Google OAuth integration:
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
      
      // If we got user context back in session, parse it
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const u = session.user;
        const profile: AuthUser = {
          id: u.id,
          email: u.email || '',
          full_name: u.user_metadata?.full_name || u.user_metadata?.name || 'مستخدم جوجل',
          avatar_url: u.user_metadata?.avatar_url || u.user_metadata?.picture
        };
        localStorage.setItem('souk_moto_user', JSON.stringify(profile));
        return profile;
      }
    } catch (err) {
      console.warn('Real Google provider flow redirect initiated or failed. Triggering instant fallback simulation for testing:', err);
    }
  }

  // Fallback / Demonstration simulation for Google Login
  const randomId = Math.random().toString(36).substr(2, 5);
  const simulatedUser: AuthUser = {
    id: `google-${randomId}`,
    email: 'hirech992@gmail.com', // Use representative user email or generic
    full_name: 'الحاج بومدين',
    avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${randomId}`
  };
  localStorage.setItem('souk_moto_user', JSON.stringify(simulatedUser));
  return simulatedUser;
}

export function getLocalUser(): AuthUser | null {
  const stored = localStorage.getItem('souk_moto_user');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export async function logoutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('SignOut failed', e);
    }
  }
  localStorage.removeItem('souk_moto_user');
}

// Initial sample data for Algerian Motorcycle Marketplace (Souk Moto DZ)
const FALLBACK_LISTINGS_KEY = 'souk_moto_dz_listings';
const DEFAULT_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'VMS Driver 125cc حالة ممتازة',
    brand: 'VMS',
    model: 'Driver',
    year: 2024,
    price: 325000,
    wilaya: 'الجزائر - 16',
    condition: 'like_new',
    mileage: 1800,
    phone: '0550414243',
    description: 'دراجة نارية VMS Driver طراز 2024 للبيع، ماشية 1800 كلم فقط. المحرك نظيف جداً، صيانة دورية، خالية من الصدمات والخدوش. كارت غريز متوفرة والبيع مهتم ومستعجل.',
    image_url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: '2',
    title: 'SYM Symphony ST 150cc للبيع',
    brand: 'SYM',
    model: 'Symphony ST',
    year: 2023,
    price: 430000,
    wilaya: 'وهران - 31',
    condition: 'very_good',
    mileage: 8400,
    phone: '0661223344',
    description: 'SYM ST 150 للبيع في وهران. الدراجة في حالة ممتازة، كادنص رائع، زيت المحرك تم تغييره حديثاً. الإطارات بحالة جيدة جداً. الشاري يتصل مرحبا به.',
    image_url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=600',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: '3',
    title: 'Yamaha TMAX 560 Tech MAX 00km',
    brand: 'Yamaha',
    model: 'TMAX 560',
    year: 2024,
    price: 2550000,
    wilaya: 'سطيف - 19',
    condition: 'new',
    mileage: 100,
    phone: '0770987654',
    description: 'TMAX 560 TechMax جديد 2024 وارد فرنسا. متوفر في سطيف، كامل المواصفات (سخان المقاعد، مثبت السرعة، شاشة ذكية). الأوراق صافية كارت غريز. السعر عالي وقابل للتفاوض الطفيف.',
    image_url: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?q=80&w=600',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: '4',
    title: 'Keeway Superlight 200cc كلاسيك',
    brand: 'Keeway',
    model: 'Superlight',
    year: 2021,
    price: 295000,
    wilaya: 'البليدة - 09',
    condition: 'good',
    mileage: 15000,
    phone: '0555331122',
    description: 'دراجة كلاسيكية من نوع كواي سوبرلايت 200 سي سي. حالة جيدة جداً، مريحة جدا في السفر والطريق الطويل. تم تركيب بطارية شحن جديدة مع فحص كامل للفرامل ومستوى الزيت.',
    image_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?q=80&w=600',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: '5',
    title: 'Peugeot Tweet 125 Active',
    brand: 'Peugeot',
    model: 'Tweet',
    year: 2022,
    price: 360000,
    wilaya: 'قسنطينة - 25',
    condition: 'used',
    mileage: 12000,
    phone: '0799345678',
    description: 'دراجة پژو تويت 125 للبيع. اقتصادية جداً ومثالية للتنقل اليومي وتفادي زحمة السير. فيها بعض الخدوش الطفيفة الموضحة في الصور والمحرك لم يفتح وممتاز.',
    image_url: 'https://images.unsplash.com/photo-1515777315635-bf81660c02c5?q=80&w=600',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

// Initialize local storage listings if not exist
if (!localStorage.getItem(FALLBACK_LISTINGS_KEY)) {
  localStorage.setItem(FALLBACK_LISTINGS_KEY, JSON.stringify(DEFAULT_LISTINGS));
}

// -------------------------------------------------------------
// MAIN DB FUNCTION: fetchListings
// -------------------------------------------------------------
/**
 * Fetches listings based on filters (price, wilaya, condition, brand, search query, category).
 * If Supabase is configured, triggers a query to the Supabase Database.
 * Otherwise, falls back dynamically to Client-Side LocalStorage with absolute fidelity.
 */
export async function fetchListings(filters: FilterOptions): Promise<Listing[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      console.log('Fetching listings from Supabase Database with filters:', filters);
      
      let query = supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });

      // Search filters
      if (filters.searchQuery) {
        query = query.or(`title.ilike.%${filters.searchQuery}%,brand.ilike.%${filters.searchQuery}%,model.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
      }
      
      if (filters.brand) {
        query = query.eq('brand', filters.brand);
      }
      
      if (filters.wilaya) {
        query = query.eq('wilaya', filters.wilaya);
      }
      
      if (filters.condition) {
        query = query.eq('condition', filters.condition);
      }

      if (filters.category) {
        query = query.eq('category', filters.category);
      }
      
      if (filters.minPrice !== '' && filters.minPrice !== undefined) {
        query = query.gte('price', Number(filters.minPrice));
      }
      
      if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
        query = query.lte('price', Number(filters.maxPrice));
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return data || [];
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to LocalStorage:', err);
      return fetchLocalStorageListings(filters);
    }
  } else {
    // LocalStorage Fallback Flow
    return fetchLocalStorageListings(filters);
  }
}

// Helper to filter listings in local storage
function fetchLocalStorageListings(filters: FilterOptions): Listing[] {
  const data = localStorage.getItem(FALLBACK_LISTINGS_KEY);
  let list: Listing[] = data ? JSON.parse(data) : DEFAULT_LISTINGS;

  // Apply order by date desc (newest first)
  list.sort((a, b) => {
    const dateA = new Date(a.created_at || '');
    const dateB = new Date(b.created_at || '');
    return dateB.getTime() - dateA.getTime();
  });

  // Filter Search
  if (filters.searchQuery) {
    const q = filters.searchQuery.toLowerCase();
    list = list.filter(item => 
      item.title.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  }

  // Filter Brand
  if (filters.brand) {
    list = list.filter(item => item.brand === filters.brand);
  }

  // Filter Wilaya
  if (filters.wilaya) {
    list = list.filter(item => item.wilaya === filters.wilaya);
  }

  // Filter Condition
  if (filters.condition) {
    list = list.filter(item => item.condition === filters.condition);
  }

  // Filter Category
  if (filters.category) {
    list = list.filter(item => (item.category || 'motorcycle') === filters.category);
  }

  // Filter Price Min
  if (filters.minPrice !== '' && filters.minPrice !== undefined) {
    list = list.filter(item => item.price >= Number(filters.minPrice));
  }

  // Filter Price Max
  if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
    list = list.filter(item => item.price <= Number(filters.maxPrice));
  }

  return list;
}

// -------------------------------------------------------------
// MAIN DB FUNCTION: addListing
// -------------------------------------------------------------
/**
 * Inserts a new listing (motorcycle, spare part, or accessory).
 * Stores in Supabase database if configured, else saves to browser's LocalStorage.
 */
export async function addListing(listing: Omit<Listing, 'id' | 'created_at'>): Promise<Listing> {
  const newListing: Listing = {
    ...listing,
    category: listing.category || 'motorcycle',
    id: Math.random().toString(36).substr(2, 9), // Generate a random string ID
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabase) {
    try {
      console.log('Inserting listing to Supabase Database:', newListing);
      
      const { data, error } = await supabase
        .from('listings')
        .insert([{
          title: newListing.title,
          brand: newListing.brand,
          model: newListing.model,
          year: Number(newListing.year),
          price: Number(newListing.price),
          wilaya: newListing.wilaya,
          condition: newListing.condition,
          mileage: Number(newListing.mileage),
          phone: newListing.phone,
          description: newListing.description,
          image_url: newListing.image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600',
          image_urls: newListing.image_urls || [newListing.image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=600'],
          category: newListing.category,
          engine_size: newListing.engine_size,
          compatibility: newListing.compatibility,
          created_at: newListing.created_at,
          user_id: newListing.user_id,
          user_email: newListing.user_email
        }])
        .select()
        .single();

      if (error) throw error;
      return data || newListing;
    } catch (err) {
      console.warn('Supabase insert failed, falling back to LocalStorage persist:', err);
      return saveToLocalStorage(newListing);
    }
  } else {
    return saveToLocalStorage(newListing);
  }
}

function saveToLocalStorage(newListing: Listing): Listing {
  const data = localStorage.getItem(FALLBACK_LISTINGS_KEY);
  const list: Listing[] = data ? JSON.parse(data) : DEFAULT_LISTINGS;
  list.unshift(newListing); // Add to the front
  localStorage.setItem(FALLBACK_LISTINGS_KEY, JSON.stringify(list));
  return newListing;
}

/**
 * Uploads a motorcycle image file to the Supabase Storage Bucket ('listings').
 * Returns the public URL of the uploaded image.
 */
export async function uploadListingImage(file: File): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('قاعدة بيانات Supabase غير متصلة. يرجى تهيئتها أولاً.');
  }

  // Clean filename: generate a unique name to avoid conflicts
  const fileExt = file.name.split('.').pop() || 'jpg';
  const fileName = `${Math.random().toString(36).substring(2, 10)}-${Date.now()}.${fileExt}`;

  // Upload file directly to 'listings' bucket
  const { data, error } = await supabase.storage
    .from('listings')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Supabase Storage Upload Error:', error);
    throw new Error(`فشل رفع الصورة السحابية: ${error.message}. تأكد من إنشاء مسار Storage Bucket باسم "listings" في لوحة تحكم Supabase الخاص بك.`);
  }

  // Retrieve public url
  const { data: { publicUrl } } = supabase.storage
    .from('listings')
    .getPublicUrl(fileName);

  return publicUrl;
}

/**
 * Updates an existing motorcycle/parts listing.
 * Stores in Supabase database if configured, else saves to browser's LocalStorage.
 */
export async function updateListing(id: string, updatedFields: Partial<Listing>): Promise<Listing> {
  if (isSupabaseConfigured && supabase) {
    try {
      console.log('Updating listing in Supabase Database:', id, updatedFields);
      
      const { data, error } = await supabase
        .from('listings')
        .update({
          title: updatedFields.title,
          brand: updatedFields.brand,
          model: updatedFields.model,
          year: updatedFields.year ? Number(updatedFields.year) : undefined,
          price: updatedFields.price ? Number(updatedFields.price) : undefined,
          wilaya: updatedFields.wilaya,
          condition: updatedFields.condition,
          mileage: updatedFields.mileage ? Number(updatedFields.mileage) : undefined,
          phone: updatedFields.phone,
          description: updatedFields.description,
          image_url: updatedFields.image_url,
          image_urls: updatedFields.image_urls,
          category: updatedFields.category,
          engine_size: updatedFields.engine_size,
          compatibility: updatedFields.compatibility
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase update failed, falling back to LocalStorage update:', err);
      return updateLocalStorageListing(id, updatedFields);
    }
  } else {
    return updateLocalStorageListing(id, updatedFields);
  }
}

function updateLocalStorageListing(id: string, updatedFields: Partial<Listing>): Listing {
  const data = localStorage.getItem(FALLBACK_LISTINGS_KEY);
  let list: Listing[] = data ? JSON.parse(data) : DEFAULT_LISTINGS;
  
  const index = list.findIndex(item => item.id === id);
  if (index === -1) {
    throw new Error('لم يتم العثور على الإعلان المطلوب تعديله.');
  }
  
  const updatedListing = {
    ...list[index],
    ...updatedFields,
    year: updatedFields.year !== undefined ? Number(updatedFields.year) : list[index].year,
    price: updatedFields.price !== undefined ? Number(updatedFields.price) : list[index].price,
    mileage: updatedFields.mileage !== undefined ? Number(updatedFields.mileage) : list[index].mileage,
  };
  
  list[index] = updatedListing;
  localStorage.setItem(FALLBACK_LISTINGS_KEY, JSON.stringify(list));
  return updatedListing;
}

// -------------------------------------------------------------
// MECHANICS DIRECTORY OPERATIONS
// -------------------------------------------------------------
export interface Mechanic {
  id: string;
  name: string;
  phone: string;
  wilaya: string;
  specialty: 'standard' | 'electric' | 'both';
  rating: number;
}

const FALLBACK_MECHANICS_KEY = 'souk_moto_dz_mechanics';
const DEFAULT_MECHANICS: Mechanic[] = [
  {
    id: 'm1',
    name: 'عمي رابح لتصليح دراجات VMS و SYM',
    phone: '0552147896',
    wilaya: 'الجزائر - 16',
    specialty: 'standard',
    rating: 4.9
  },
  {
    id: 'm2',
    name: 'ميكانيك سفيان للدراجات الكهربائية والصينية',
    phone: '0663589741',
    wilaya: 'وهران - 31',
    specialty: 'both',
    rating: 4.8
  },
  {
    id: 'm3',
    name: 'ورشة الأوراس لتصليح الدراجات النارية الكبيرة TMAX / SH',
    phone: '0771452396',
    wilaya: 'باتنة - 05',
    specialty: 'standard',
    rating: 4.7
  },
  {
    id: 'm4',
    name: 'سامي للكهرباء والدراجات سكوتر الكهربائية E-Scooters',
    phone: '0540123456',
    wilaya: 'الجزائر - 16',
    specialty: 'electric',
    rating: 4.6
  },
  {
    id: 'm5',
    name: 'كمال ميكانيك تيزي وزو',
    phone: '0799887766',
    wilaya: 'تيزي وزو - 15',
    specialty: 'standard',
    rating: 4.5
  },
  {
    id: 'm6',
    name: 'سليم كوندور و فايتر كهربائي',
    phone: '0654127893',
    wilaya: 'سطيف - 19',
    specialty: 'electric',
    rating: 4.8
  }
];

export async function fetchMechanics(wilaya?: string): Promise<Mechanic[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      console.log('Fetching mechanics from Supabase Database, wilaya:', wilaya);
      let query = supabase
        .from('mechanics')
        .select('*')
        .order('rating', { ascending: false });
      
      if (wilaya) {
        query = query.eq('wilaya', wilaya);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase fetch mechanics failed, falling back to LocalStorage:', err);
      return fetchLocalStorageMechanics(wilaya);
    }
  } else {
    return fetchLocalStorageMechanics(wilaya);
  }
}

function fetchLocalStorageMechanics(wilaya?: string): Mechanic[] {
  const data = localStorage.getItem(FALLBACK_MECHANICS_KEY);
  let list: Mechanic[] = data ? JSON.parse(data) : DEFAULT_MECHANICS;
  if (!localStorage.getItem(FALLBACK_MECHANICS_KEY)) {
    localStorage.setItem(FALLBACK_MECHANICS_KEY, JSON.stringify(DEFAULT_MECHANICS));
  }
  if (wilaya) {
    list = list.filter(item => item.wilaya === wilaya);
  }
  return list;
}

export async function addMechanic(mechanic: Omit<Mechanic, 'id'>): Promise<Mechanic> {
  const newMechanic: Mechanic = {
    ...mechanic,
    id: Math.random().toString(36).substr(2, 9)
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('mechanics')
        .insert([newMechanic])
        .select()
        .single();
      if (error) throw error;
      return data || newMechanic;
    } catch (err) {
      console.warn('Supabase insert mechanic failed:', err);
      return saveMechanicToLocalStorage(newMechanic);
    }
  } else {
    return saveMechanicToLocalStorage(newMechanic);
  }
}

function saveMechanicToLocalStorage(m: Mechanic): Mechanic {
  const data = localStorage.getItem(FALLBACK_MECHANICS_KEY);
  const list: Mechanic[] = data ? JSON.parse(data) : DEFAULT_MECHANICS;
  list.unshift(m);
  localStorage.setItem(FALLBACK_MECHANICS_KEY, JSON.stringify(list));
  return m;
}

/**
 * Deletes a motorcycle listing by its ID.
 */
export async function deleteListing(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      console.log('Deleting listing from Supabase Database:', id);
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.warn('Supabase delete failed, falling back to LocalStorage delete:', err);
      deleteLocalStorageListing(id);
    }
  } else {
    deleteLocalStorageListing(id);
  }
}

function deleteLocalStorageListing(id: string): void {
  const data = localStorage.getItem(FALLBACK_LISTINGS_KEY);
  if (data) {
    let list: Listing[] = JSON.parse(data);
    list = list.filter(item => item.id !== id);
    localStorage.setItem(FALLBACK_LISTINGS_KEY, JSON.stringify(list));
  }
}
