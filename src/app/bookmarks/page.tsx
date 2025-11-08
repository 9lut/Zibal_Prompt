'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Prompt } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import { Bookmark, Eye, Copy, Heart, Sparkles, Loader, BookmarkX } from 'lucide-react';

export default function BookmarksPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [fetchingLoading, setFetchingLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const fetchBookmarks = async () => {
    try {
      setFetchingLoading(true);
      const res = await fetch('/api/bookmarks');
      const data = await res.json();
      if (Array.isArray(data)) {
        setPrompts(data);
      }
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      toast.error('ไม่สามารถโหลดบุ๊กมาร์กได้');
    } finally {
      setFetchingLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookmarks();
    }
  }, [user]);

  if (loading) {
    return (
      <>
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin" />
        </div>
      </>
    );
  }
  
  if (!user) return null;

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 py-12">
      
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-linear-to-r from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center">
              <Bookmark className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Bookmarks</h1>
          </div>
          <p className="text-gray-600">Prompts ที่คุณบันทึกไว้</p>
        </div>

        {/* Loading State */}
        {fetchingLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : prompts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <BookmarkX className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">ยังไม่มี Bookmarks</h3>
            <p className="text-gray-500 mb-6">เริ่มบันทึก Prompts ที่ชอบได้เลย</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
            >
              <Sparkles className="w-5 h-5" />
              ค้นหา Prompts
            </Link>
          </div>
        ) : (
          /* Prompts Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((prompt) => (
              <Link
                key={prompt.slug}
                href={`/prompts/${prompt.slug}`}
                className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-linear-to-r from-blue-100 to-sky-100 p-3 rounded-xl">
                    <Sparkles className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="bg-blue-50 p-2 rounded-full">
                    <Bookmark className="w-5 h-5 text-blue-600 fill-blue-600" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {prompt.title}
                </h3>
                
                <p className="text-gray-600 mb-4 line-clamp-2 text-sm leading-relaxed">
                  {prompt.excerpt}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Copy className="w-4 h-4" />
                      <span>{prompt.stats.copies}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span>{prompt.stats.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>{prompt.stats.views}</span>
                    </div>
                  </div>
                  
                  <span className="text-blue-600 font-semibold group-hover:gap-2 flex items-center transition-all">
                    ดู
                    <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
                  </span>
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
