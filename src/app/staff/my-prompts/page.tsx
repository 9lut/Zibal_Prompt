'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Prompt } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import { 
  FileText, 
  Plus, 
  Eye, 
  Copy, 
  Heart, 
  Bookmark, 
  TrendingUp,
  Loader,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Edit
} from 'lucide-react';

export default function StaffMyPromptsPage() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [fetchingLoading, setFetchingLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!userData || !['admin', 'staff'].includes(userData.role))) {
      router.push('/');
    }
  }, [userData, loading, router]);

  const fetchMyPrompts = async () => {
    try {
      setFetchingLoading(true);
      const res = await fetch('/api/staff/my-prompts');
      const data = await res.json();
      if (Array.isArray(data)) {
        setPrompts(data);
      }
    } catch (error) {
      console.error('Error fetching my prompts:', error);
      toast.error('ไม่สามารถโหลด Prompts ได้');
    } finally {
      setFetchingLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyPrompts();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <Loader className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }
  
  if (!userData || !['admin', 'staff'].includes(userData.role)) return null;

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'published':
        return {
          icon: CheckCircle,
          bg: 'bg-green-100',
          text: 'text-green-700',
          label: 'Published',
          ringColor: 'ring-green-200'
        };
      case 'review':
        return {
          icon: Clock,
          bg: 'bg-yellow-100',
          text: 'text-yellow-700',
          label: 'Under Review',
          ringColor: 'ring-yellow-200'
        };
      case 'rejected':
        return {
          icon: XCircle,
          bg: 'bg-red-100',
          text: 'text-red-700',
          label: 'Rejected',
          ringColor: 'ring-red-200'
        };
      case 'draft':
        return {
          icon: Edit,
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          label: 'Draft',
          ringColor: 'ring-gray-200'
        };
      default:
        return {
          icon: AlertCircle,
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          label: status,
          ringColor: 'ring-gray-200'
        };
    }
  };

  // Calculate stats
  const totalViews = prompts.reduce((sum, p) => sum + p.stats.views, 0);
  const totalCopies = prompts.reduce((sum, p) => sum + p.stats.copies, 0);
  const totalLikes = prompts.reduce((sum, p) => sum + p.stats.likes, 0);
  const totalBookmarks = prompts.reduce((sum, p) => sum + p.stats.bookmarks, 0);

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 py-12">
        <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-linear-to-r from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">My Prompts</h1>
                <p className="text-gray-600">จัดการ Prompts ของคุณ</p>
              </div>
            </div>
            <Link
              href="/staff/create"
              className="flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              สร้าง Prompt ใหม่
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-blue-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{totalViews.toLocaleString()}</p>
            <p className="text-gray-600 text-sm">Total Views</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Copy className="w-6 h-6 text-green-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{totalCopies.toLocaleString()}</p>
            <p className="text-gray-600 text-sm">Total Copies</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-red-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{totalLikes.toLocaleString()}</p>
            <p className="text-gray-600 text-sm">Total Likes</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center">
                <Bookmark className="w-6 h-6 text-sky-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{totalBookmarks.toLocaleString()}</p>
            <p className="text-gray-600 text-sm">Total Bookmarks</p>
          </div>
        </div>

        {/* Prompts List */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Prompts ({prompts.length})</h2>
          </div>

          {fetchingLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : prompts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <FileText className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">ยังไม่มี Prompts</h3>
              <p className="text-gray-500 mb-6">เริ่มสร้าง Prompt แรกของคุณกันเลย!</p>
              <Link
                href="/staff/create"
                className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                สร้าง Prompt ใหม่
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {prompts.map((prompt) => {
                const statusConfig = getStatusConfig(prompt.status);
                const StatusIcon = statusConfig.icon;

                return (
                  <div key={prompt.slug} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <Link
                        href={`/prompts/${prompt.slug}`}
                        className="flex-1 group"
                      >
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                          {prompt.title}
                        </h3>
                        <p className="text-gray-600 line-clamp-2">{prompt.excerpt}</p>
                      </Link>
                      
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium ml-4 ring-2 ${statusConfig.bg} ${statusConfig.text} ${statusConfig.ringColor}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span>{statusConfig.label}</span>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Eye className="w-4 h-4" />
                        <span className="text-sm font-medium">{prompt.stats.views}</span>
                        <span className="text-sm text-gray-500">views</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Copy className="w-4 h-4" />
                        <span className="text-sm font-medium">{prompt.stats.copies}</span>
                        <span className="text-sm text-gray-500">copies</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Heart className="w-4 h-4" />
                        <span className="text-sm font-medium">{prompt.stats.likes}</span>
                        <span className="text-sm text-gray-500">likes</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Bookmark className="w-4 h-4" />
                        <span className="text-sm font-medium">{prompt.stats.bookmarks}</span>
                        <span className="text-sm text-gray-500">bookmarks</span>
                      </div>
                    </div>

                    {/* Reject Reason */}
                    {prompt.rejectReason && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-red-900 mb-1">เหตุผลที่ปฏิเสธ:</p>
                            <p className="text-red-700">{prompt.rejectReason}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link
                        href={`/prompts/${prompt.slug}`}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        ดู
                      </Link>
                      <button
                        onClick={() => toast('คุณสมบัตินี้กำลังพัฒนา', { icon: '🚧' })}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium"
                      >
                        <Edit className="w-4 h-4" />
                        แก้ไข
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
