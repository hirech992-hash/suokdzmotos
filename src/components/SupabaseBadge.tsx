import React, { useState } from 'react';
import { isSupabaseConfigured } from '../supabaseClient';
import { Database, Copy, Check, ChevronDown, ChevronUp, AlertCircle, Sparkles } from 'lucide-react';

export default function SupabaseBadge() {
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const sqlCode = `-- 1. أنشئ جدول الإعلانات المطور في Supabase SQL Editor
create table listings (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  brand text not null,
  model text not null,
  year integer not null,
  price numeric not null,
  wilaya text not null,
  condition text not null,
  mileage integer not null,
  phone text not null,
  description text not null,
  image_url text,
  image_urls text[], -- مصفوفة روابط الصور المتعددة
  category text default 'motorcycle' not null, -- motorcycle, spare_part, accessory
  engine_size text, -- تفاصيل سعة المحرك للدراجات
  compatibility text, -- توافق قطع الغيار والإكسسوارات
  user_id text,
  user_email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. أنشئ جدول الميكانيكيين ومصلحي الدراجات
create table mechanics (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  phone text not null,
  wilaya text not null,
  specialty text default 'standard' not null, -- standard, electric, both
  rating numeric default 5.0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. تفعيل الحماية والوصول العام لقراءة وكتابة سجلات الإعلانات
alter table listings enable row level security;

create policy "Allow public read access" on listings for select using (true);
create policy "Allow public insert access" on listings for insert with check (true);
create policy "Allow update access" on listings for update using (true);
create policy "Allow delete access" on listings for delete using (true);

-- 4. تفعيل الحماية والوصول العام للميكانيكيين
alter table mechanics enable row level security;

create policy "Allow public read to mechanics" on mechanics for select using (true);
create policy "Allow public insert to mechanics" on mechanics for insert with check (true);

-- 5. تهيئة مسار وتخزين الصور (Storage Bucket) في Supabase باسم 'listings'
insert into storage.buckets (id, name, public) 
values ('listings', 'listings', true)
on conflict (id) do nothing;

create policy "Allow public upload access to listings" 
  on storage.objects for insert 
  with check (bucket_id = 'listings');

create policy "Allow public read access to listings images" 
  on storage.objects for select 
  using (bucket_id = 'listings');
`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden mb-6" id="supabase-status-badge">
      <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${isSupabaseConfigured ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600 animate-pulse'}`}>
            <Database size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-slate-800 text-sm">حالة الربط بقاعدة البيانات (Supabase)</h4>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isSupabaseConfigured 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {isSupabaseConfigured ? 'متصل سحابياً' : 'تصفح محلي (LocalStorage)'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isSupabaseConfigured 
                ? 'التطبيق متصل الآن بقاعدة بيانات Supabase مباشرة ويعرض الإعلانات الحية.' 
                : 'يتم استخدام التخزين المحلي كبديل تفاعلي رائع للتشغيل الفوري. يمكنك ربط قاعدة بياناتك الحقيقية في أي وقت.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowGuide(!showGuide)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all self-stretch sm:self-auto justify-center"
        >
          {showGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>{showGuide ? 'إخفاء دليل الإعداد' : 'عرض كود SQL وقواعد البيانات'}</span>
        </button>
      </div>

      {showGuide && (
        <div className="border-t border-slate-100 bg-slate-50 p-5 font-sans" id="supabase-setup-guide">
          <div className="flex items-start gap-3 bg-amber-50/70 border border-amber-200/50 rounded-xl p-4 mb-4">
            <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={18} />
            <div>
              <h5 className="font-bold text-amber-800 text-xs">كيفية ربط تطبيقك بقاعدة Supabase الخاصة بك:</h5>
              <ol className="list-decimal list-inside text-xs text-amber-900 leading-relaxed mt-1.5 space-y-1">
                <li>قم بإنشاء مشروع جديد على موقع <strong>supabse.com</strong>.</li>
                <li>افتح قسم <strong>SQL Editor</strong> في لوحة تحكم Supabase وموِّل الكود أدناه لإنشاء الجدول وإعداد الصلاحيات.</li>
                <li>انسخ <strong>Project URL</strong> و <strong>Anon Key</strong> من إعدادات الـ API بموقع Supabase.</li>
                <li>ضع القيم في ملف <code className="bg-white px-1.5 py-0.5 rounded border border-amber-200 font-mono">.env.local</code> أو في إعدادات البيئة (Environment Secrets).</li>
              </ol>
            </div>
          </div>

          <div className="relative">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 text-slate-200 rounded-t-xl text-xs font-mono">
              <span className="flex items-center gap-1.5 text-orange-400">
                <Sparkles size={12} strokeWidth={3} />
                <span>supabase_schema.sql</span>
              </span>
              <button
                onClick={copySql}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-slate-700 hover:bg-slate-600 active:bg-slate-800 rounded transition-all text-white"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>{copied ? 'تم النسخ!' : 'نسخ كود الـ SQL'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-300 font-mono text-[11.5px] rounded-b-xl overflow-x-auto max-h-56 leading-relaxed text-left" style={{ direction: 'ltr' }}>
              <code>{sqlCode}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
