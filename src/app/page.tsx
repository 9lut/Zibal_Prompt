'use client';

import { useEffect, useState } from 'react';
import { Prompt, Category } from '@/types';
import Link from 'next/link';
import { 
  Search, 
  Sparkles, 
  Copy, 
  Heart, 
  Eye, 
  Zap,
  Users,
  Shield,
} from 'lucide-react';

export default function Home() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/prompts').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ])
      .then(([promptsData, categoriesData]) => {
        if (Array.isArray(promptsData)) setPrompts(promptsData);
        if (Array.isArray(categoriesData)) setCategories(categoriesData);
      })
      .catch(err => console.error('Error:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredPrompts = prompts.filter(p =>
    (!selectedCategory || p.professionSlugs?.includes(selectedCategory)) &&
    (!search || p.title?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <div className="min-h-screen bg-white">
      {/* Hero Section - Enhanced */}
      <div className="relative bg-linear-to-br from-sky-600 via-sky-500 to-sky-400 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
          <div className="max-w-4xl mx-auto text-center mb-12">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-medium">แหล่งรวม Prompt</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              ค้นหา Prompt ที่ใช่
              <br />
              <span className="bg-linear-to-r from-yellow-300 via-white to-blue-300 bg-clip-text text-transparent">
                สำหรับทุกอาชีพ
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-2xl mx-auto">
              คอลเล็กชัน Prompt ที่ผ่านการคัดสรรมาเพื่อคุณ พร้อมใช้งานทันที
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                href="/prompts"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
              >
                เริ่มต้นใช้งาน
              </Link>
            </div>
          </div>
        </div>

        {/* Wave Separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-auto" viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F8FAFC"/>
          </svg>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
            ทำไมต้องเลือก <span className="bg-linear-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent">Zibal Prompt</span>
          </h2>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto">
            แพลตฟอร์มรวม Prompt ที่ช่วยให้คุณทำงานได้อย่างมีประสิทธิภาพ
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {/* Feature 1 */}
          <div className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="w-14 h-14 bg-linear-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Prompt ที่ดี</h3>
            <p className="text-gray-600 leading-relaxed">
              คัดสรร Prompt จากผู้เชี่ยวชาญในแต่ละสาขาอาชีพ ผ่านการตรวจสอบจาก Admin
            </p>
          </div>

          {/* Feature 2 */}
          <div className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="w-14 h-14 bg-linear-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Zap className="w-7 h-7 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">ใช้งานง่าย รวดเร็ว</h3>
            <p className="text-gray-600 leading-relaxed">
              Copy Prompt ได้ทันที ไม่ต้องสมัครสมาชิก ใช้งานผ่าน Google Account
            </p>
          </div>

          {/* Feature 3 */}
          <div className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="w-14 h-14 bg-linear-to-br from-sky-100 to-sky-200 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="w-7 h-7 text-sky-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">ชุมชนผู้ใช้งาน</h3>
            <p className="text-gray-600 leading-relaxed">
              แชร์และค้นพบ Prompt ใหม่ๆ จากชุมชนผู้ใช้งานหลากหลายอาชีพ
            </p>
          </div>

          {/* Feature 4 */}
          <div className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
            <div className="w-14 h-14 bg-linear-to-br from-sky-100 to-sky-200 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Shield className="w-7 h-7 text-sky-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">ปลอดภัย เชื่อถือได้</h3>
            <p className="text-gray-600 leading-relaxed">
              ระบบตรวจสอบและอนุมัติ Prompt จาก Admin เพื่อความน่าเชื่อถือ
            </p>
          </div>
        </div>

      </div>

      {/* Category Pills */}
      <div id="prompts" className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            เลือกตามหมวดหมู่
          </h2>
          <p className="text-gray-600 text-lg">
            ค้นหา Prompt ที่เหมาะกับอาชีพของคุณ
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-12">
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                selectedCategory === ''
                  ? 'bg-linear-to-r from-blue-600 to-sky-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                ทั้งหมด
              </span>
            </button>
            {categories.map(cat => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                  selectedCategory === cat.slug
                    ? 'bg-linear-to-r from-blue-600 to-sky-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{cat.icon} {cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prompts Grid */}
      <div className="container mx-auto px-4 pb-20">
        {/* Results Header */}
        {!loading && (
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                {filteredPrompts.length === 0 ? 'ไม่พบผลลัพธ์' : `พบ ${filteredPrompts.length} Prompts`}
              </h3>
              {search && (
                <p className="text-gray-600 mt-1">
                  ผลการค้นหาสำหรับ &ldquo;<span className="font-semibold text-blue-600">{search}</span>&rdquo;
                </p>
              )}
            </div>
            {filteredPrompts.length > 0 && (
              <select className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 cursor-pointer hover:border-blue-600 transition-colors">
                <option>เรียงตาม: ยอดนิยม</option>
                <option>เรียงตาม: ใหม่ล่าสุด</option>
                <option>เรียงตาม: ยอด Copy</option>
              </select>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-3xl p-8 shadow-xl animate-pulse border border-gray-100">
                <div className="h-8 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-6"></div>
                <div className="flex gap-4">
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredPrompts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-32 h-32 mx-auto mb-8 bg-linear-to-br from-blue-100 to-sky-100 rounded-full flex items-center justify-center">
              <Search className="w-16 h-16 text-blue-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-700 mb-4">ไม่พบ Prompt ที่ค้นหา</h3>
            <p className="text-gray-500 text-lg mb-8">ลองเปลี่ยนคำค้นหาหรือหมวดหมู่ดูครับ</p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('');
              }}
              className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all"
            >
              <Sparkles className="w-5 h-5" />
              รีเซ็ตการค้นหา
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPrompts.map(prompt => (
              <Link
                key={prompt.slug}
                href={`/prompts/${prompt.slug}`}
                className="group bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 hover:border-blue-200"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="bg-linear-to-br from-blue-100 via-sky-100 to-sky-100 p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    <Sparkles className="w-7 h-7 text-blue-600" />
                  </div>
                  <div className="flex items-center gap-2 bg-linear-to-r from-blue-50 to-sky-50 px-4 py-2 rounded-xl border border-blue-200">
                    <Eye className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-blue-600">{prompt.stats.views}</span>
                  </div>
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-gray-800 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
                  {prompt.title}
                </h2>
                
                {/* Description */}
                <p className="text-gray-600 mb-6 line-clamp-3 text-base leading-relaxed">
                  {prompt.excerpt}
                </p>

                {/* Stats Bar */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Copy className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-semibold">{prompt.stats.copies}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="w-8 h-8 bg-sky-50 rounded-lg flex items-center justify-center">
                        <Heart className="w-4 h-4 text-sky-600" />
                      </div>
                      <span className="font-semibold">{prompt.stats.likes}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                        <Eye className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="font-semibold">{prompt.stats.views}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-3 transition-all">
                    <span>ดูเพิ่มเติม</span>
                    <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center group-hover:translate-x-1 transition-transform">
                      <span className="text-white text-sm">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Final CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="relative bg-linear-to-br from-sky-600 via-sky-500 to-sky-400 rounded-3xl p-12 md:p-16 overflow-hidden shadow-2xl">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              พร้อมเริ่มต้นแล้วหรือยัง?
            </h2>
            
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              เข้าร่วมกับผู้ใช้งานหลายพันคนที่ใช้ Zibal Prompt<br />
              เพื่อเพิ่มประสิทธิภาพในการทำงานกับ AI
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/prompts"
                className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-xl font-bold hover:shadow-2xl transition-all hover:scale-105"
              >
                <Search className="w-5 h-5" />
                เริ่มค้นหา Prompt
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
