'use client';

import { useEffect, useState } from 'react';
import { Prompt, Category } from '@/types';
import Link from 'next/link';
import { 
  Search, 
  Sparkles, 
  Copy, 
  Heart, 
  Filter,
  X,
  SlidersHorizontal,
  Grid,
  Eye,
  List,
  Bookmark
} from 'lucide-react';

type SortOption = 'popular' | 'newest' | 'mostCopied' | 'mostLiked';
type ViewMode = 'grid' | 'list';

export default function PromptPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const categoryParam = selectedCategory ? `?category=${selectedCategory}` : '';
      
      const [promptsData, categoriesData] = await Promise.all([
        fetch(`/api/prompts${categoryParam}`).then(res => res.json()),
        fetch('/api/categories').then(res => res.json())
      ]);

      if (Array.isArray(promptsData)) setPrompts(promptsData);
      if (Array.isArray(categoriesData)) setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter prompts
  const filteredPrompts = prompts.filter(p => {
    const matchesSearch = !searchQuery || 
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // Sort prompts
  const sortedPrompts = [...filteredPrompts].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime();
      case 'mostCopied':
        return (b.stats?.copies || 0) - (a.stats?.copies || 0);
      case 'mostLiked':
        return (b.stats?.likes || 0) - (a.stats?.likes || 0);
      case 'popular':
      default:
        return (b.stats?.views || 0) - (a.stats?.views || 0);
    }
  });

  return (
    <>
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50">
        {/* Hero Header */}
        <div className="bg-linear-to-br from-sky-600 via-sky-500 to-sky-400 text-white py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-medium">Prompt ทั้งหมด</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                ค้นหา Prompt ที่คุณต้องการ
              </h1>
              
              <p className="text-xl text-blue-100 mb-8">
                Prompt คุณภาพสูงจากผู้เชี่ยวชาญ พร้อมใช้งานทันที
              </p>

              {/* Search Bar */}
              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="ค้นหา Prompt ที่คุณต้องการ..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-50 font-medium focus:outline-none focus:ring-4 focus:ring-white/30 shadow-xl"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Left: Filter Toggle & Category */}
              <div className="flex items-center gap-4 flex-wrap">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    showFilters 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  ตัวกรอง
                </button>

                {selectedCategory && (
                  <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg border border-blue-200">
                    <span className="font-medium">
                      {categories.find(c => c.slug === selectedCategory)?.name}
                    </span>
                    <button
                      onClick={() => setSelectedCategory('')}
                      className="hover:bg-blue-200 rounded-full p-1 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <span className="text-gray-600 font-medium">
                  {sortedPrompts.length} Prompts
                </span>
              </div>

              {/* Right: Sort & View Mode */}
              <div className="flex items-center gap-4">
                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700 font-medium cursor-pointer hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="popular">เรียง: ยอดนิยม</option>
                  <option value="newest">เรียง: ใหม่ล่าสุด</option>
                  <option value="mostCopied">เรียง: Copy มากสุด</option>
                  <option value="mostLiked">เรียง: ถูกใจมากสุด</option>
                </select>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Grid View"
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="List View"
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="w-5 h-5 text-gray-600" />
                  <h3 className="font-bold text-gray-900">หมวดหมู่</h3>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                      selectedCategory === ''
                        ? 'bg-linear-to-r from-blue-600 to-sky-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      ทั้งหมด
                    </span>
                  </button>
                  
                  {categories.filter(c => c.active).map(cat => (
                    <button
                      key={cat.slug}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`px-4 py-2 rounded-xl font-semibold transition-all ${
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
            )}
          </div>

          {/* Results */}
          {loading ? (
            <div className={viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
            }>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-6"></div>
                  <div className="flex gap-4">
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : sortedPrompts.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-32 h-32 mx-auto mb-8 bg-linear-to-br from-blue-100 to-sky-100 rounded-full flex items-center justify-center">
                <Search className="w-16 h-16 text-blue-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-700 mb-4">ไม่พบ Prompt</h3>
              <p className="text-gray-500 text-lg mb-8">
                {searchQuery 
                  ? 'ลองเปลี่ยนคำค้นหาหรือหมวดหมู่ดูนะครับ'
                  : 'ยังไม่มี Prompt ในหมวดหมู่นี้'
                }
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                }}
                className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all"
              >
                <Sparkles className="w-5 h-5" />
                รีเซ็ตการค้นหา
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedPrompts.map(prompt => (
                <Link
                  key={prompt.slug}
                  href={`/prompts/${prompt.slug}`}
                  className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 hover:border-blue-200"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-linear-to-br from-blue-100 via-sky-100 to-sky-100 p-3 rounded-xl group-hover:scale-110 transition-transform">
                      <Sparkles className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex items-center gap-2 bg-linear-to-r from-blue-50 to-sky-50 px-3 py-1.5 rounded-lg border border-blue-200">
                      <Eye className="w-4 h-4 text-blue-600" />
                      <span className="font-bold text-blue-600 text-sm">{prompt.stats?.views || 0}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {prompt.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-600 mb-4 line-clamp-2 text-sm leading-relaxed">
                    {prompt.excerpt}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Copy className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <span className="text-sm font-semibold">{prompt.stats?.copies || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <div className="w-7 h-7 bg-sky-50 rounded-lg flex items-center justify-center">
                        <Heart className="w-3.5 h-3.5 text-sky-600" />
                      </div>
                      <span className="text-sm font-semibold">{prompt.stats?.likes || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <div className="w-7 h-7 bg-yellow-50 rounded-lg flex items-center justify-center">
                        <Bookmark className="w-3.5 h-3.5 text-yellow-600" />
                      </div>
                      <span className="text-sm font-semibold">{prompt.stats?.bookmarks || 0}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedPrompts.map(prompt => (
                <Link
                  key={prompt.slug}
                  href={`/prompts/${prompt.slug}`}
                  className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all hover:border-blue-200 border border-gray-100 flex items-center gap-6"
                >
                  {/* Icon */}
                  <div className="bg-linear-to-br from-blue-100 via-sky-100 to-sky-100 p-4 rounded-xl group-hover:scale-110 transition-transform shrink-0">
                    <Sparkles className="w-8 h-8 text-blue-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {prompt.title}
                    </h3>
                    <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed">
                      {prompt.excerpt}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Eye className="w-5 h-5 text-green-600" />
                      <span className="font-bold">{prompt.stats?.views || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Copy className="w-5 h-5 text-blue-600" />
                      <span className="font-bold">{prompt.stats?.copies || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Heart className="w-5 h-5 text-sky-600" />
                      <span className="font-bold">{prompt.stats?.likes || 0}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
