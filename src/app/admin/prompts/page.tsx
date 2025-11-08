'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Prompt } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import PromptModal from '@/components/PromptModal';
import { 
  Shield,
  CheckCircle, 
  XCircle, 
  Clock,
  FileText,
  Eye,
  Loader,
  Edit,
  Trash2,
  User,
  Calendar,
  TrendingUp,
  Copy as CopyIcon,
  Plus,
  Tag,
  Briefcase,
  Filter as FilterIcon
} from 'lucide-react';

// Extended Prompt type with owner info
interface PromptWithOwner extends Prompt {
  owner?: {
    name: string;
    email: string;
    photoURL?: string;
  };
  author?: string;
  category?: string;
  profession?: string;
  content?: string;
  tags?: string[];
}

export default function AdminPromptsManagementPage() {
  const { userData, loading } = useAuth();
  const router = useRouter();
  const [prompts, setPrompts] = useState<PromptWithOwner[]>([]);
  const [allPrompts, setAllPrompts] = useState<PromptWithOwner[]>([]);
  const [categories, setCategories] = useState<Array<{ slug: string; name: string }>>([]);
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [professionFilter, setProfessionFilter] = useState('all');
  const [fetchingLoading, setFetchingLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptWithOwner | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  useEffect(() => {
    if (!loading && (!userData || userData.role !== 'admin')) {
      router.push('/');
    }
  }, [userData, loading, router]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          setCategories(data || []);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const fetchPrompts = async () => {
    try {
      setFetchingLoading(true);
      const status = filter === 'all' ? '' : filter;
      const res = await fetch(`/api/admin/prompts${status ? `?status=${status}` : ''}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAllPrompts(data);
        setPrompts(data);
      }
    } catch (error) {
      console.error('Error fetching prompts:', error);
      toast.error('ไม่สามารถโหลด Prompts ได้');
    } finally {
      setFetchingLoading(false);
    }
  };

  useEffect(() => {
    if (userData?.role === 'admin') {
      fetchPrompts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, userData]);

  // Apply client-side filters
  useEffect(() => {
    let filtered = allPrompts;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((p: Prompt) => 
        p.professionSlugs && p.professionSlugs.includes(categoryFilter)
      );
    }

    if (professionFilter !== 'all') {
      filtered = filtered.filter((p: Prompt) => 
        p.professionSlugs && p.professionSlugs.includes(professionFilter)
      );
    }

    setPrompts(filtered);
    setCurrentPage(1); // Reset to page 1 when filters change
  }, [categoryFilter, professionFilter, allPrompts]);

  const handleDelete = async (slug: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบ Prompt นี้? การกระทำนี้ไม่สามารถย้อนกลับได้')) {
      return;
    }

    setProcessing(slug);
    try {
      const res = await fetch(`/api/admin/prompts/${slug}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('ลบ Prompt แล้ว', {
          style: {
            borderRadius: '12px',
            background: '#ef4444',
            color: '#fff',
          },
        });
        fetchPrompts();
      } else {
        toast.error('ไม่สามารถลบได้');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(null);
    }
  };

  const statusConfig = {
    all: { label: 'ทั้งหมด', color: 'bg-gray-100 text-gray-800', icon: FileText },
    pending: { label: 'รอตรวจสอบ', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    published: { label: 'เผยแพร่แล้ว', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    rejected: { label: 'ปฏิเสธ', color: 'bg-red-100 text-red-800', icon: XCircle },
    draft: { label: 'ร่าง', color: 'bg-gray-100 text-gray-800', icon: Edit },
  };

  if (loading || !userData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Extract unique professions from all prompts
  const professions = ['all', ...Array.from(new Set(
    allPrompts.flatMap((p: Prompt) => p.professionSlugs || [])
  ))];

  // Pagination calculations
  const totalPages = Math.ceil(prompts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPrompts = prompts.slice(startIndex, endIndex);

  return (
    <div className="max-w-7xl mx-auto">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-linear-to-br from-blue-500 to-sky-600 rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">จัดการ Prompts</h1>
              <p className="text-gray-600">ดูแล แก้ไข และลบ Prompts ทั้งหมดในระบบ</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditingPrompt(null);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              สร้าง Prompt
            </button>
            <Link
              href="/admin/approve"
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
              <CheckCircle className="w-5 h-5" />
              อนุมัติ/ปฏิเสธ
            </Link>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4 mb-6">
        {/* Status Filter */}
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <FilterIcon className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">กรองตามสถานะ</h3>
          </div>
          <div className="flex gap-2 flex-wrap">
            {Object.entries(statusConfig).map(([key, config]) => {
              const StatusIcon = config.icon;
              return (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    filter === key
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <StatusIcon className="w-4 h-4" />
                  {config.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category & Profession Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category Filter */}
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-5 h-5 text-sky-600" />
              <h3 className="font-semibold text-gray-900">หมวดหมู่</h3>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="all">ทั้งหมด</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Profession Filter */}
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">อาชีพ/หมวดหมู่ย่อย</h3>
            </div>
            <select
              value={professionFilter}
              onChange={(e) => setProfessionFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">ทั้งหมด</option>
              {professions.slice(1).map((prof) => (
                <option key={prof} value={prof}>{prof}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        {(categoryFilter !== 'all' || professionFilter !== 'all') && (
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-blue-900">ตัวกรองที่เปิดใช้:</span>
                {categoryFilter !== 'all' && (
                  <span className="px-3 py-1 bg-sky-100 text-sky-800 rounded-full text-sm font-medium flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {categoryFilter}
                  </span>
                )}
                {professionFilter !== 'all' && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium flex items-center gap-1">
                    <Briefcase className="w-3 h-3" />
                    {professionFilter}
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setCategoryFilter('all');
                  setProfessionFilter('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                ล้างตัวกรอง
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {fetchingLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600 text-lg">ไม่มี Prompts ที่ตรงกับตัวกรอง</p>
          <p className="text-gray-500 text-sm mt-2">ลองเปลี่ยนตัวกรองหรือล้างตัวกรองทั้งหมด</p>
        </div>
      ) : (
        <>
          {/* Results Count & Items Per Page */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 px-2">
            <p className="text-gray-600">
              แสดง <span className="font-bold text-gray-900">{startIndex + 1}</span> ถึง{' '}
              <span className="font-bold text-gray-900">{Math.min(endIndex, prompts.length)}</span>{' '}
              จากทั้งหมด <span className="font-bold text-gray-900">{prompts.length}</span> Prompts
              {prompts.length !== allPrompts.length && (
                <span className="text-gray-500"> (กรองจาก {allPrompts.length})</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 whitespace-nowrap">แสดง:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-600">รายการ</span>
            </div>
          </div>

          {/* Table View - Desktop */}
          <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      หัวข้อ & ผู้เขียน
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      สถานะ
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      สถิติ
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      การดำเนินการ
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedPrompts.map((prompt) => {
                    const StatusIcon = statusConfig[prompt.status as keyof typeof statusConfig]?.icon || FileText;
                    const statusColor = statusConfig[prompt.status as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800';
                    
                    return (
                      <tr key={prompt.slug} className="hover:bg-gray-50 transition-colors">
                        {/* Title & Author Column */}
                        <td className="px-4 py-4">
                          <div className="max-w-md">
                            <Link
                              href={`/prompts/${prompt.slug}`}
                              target="_blank"
                              className="text-base font-bold text-gray-900 hover:text-blue-600 transition-colors block mb-1"
                            >
                              {prompt.title}
                            </Link>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                              {prompt.excerpt}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <User className="w-4 h-4" />
                              <span>{prompt.author || prompt.owner?.name || 'Unknown'}</span>
                              <span className="text-gray-300">•</span>
                              <Calendar className="w-4 h-4" />
                              <span>
                                {prompt.createdAt
                                  ? new Date(prompt.createdAt).toLocaleDateString('th-TH', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric',
                                    })
                                  : 'ไม่ทราบ'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Status Column */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className={`flex items-center gap-2 px-3 py-1 ${statusColor} rounded-full text-sm font-medium w-fit`}>
                            <StatusIcon className="w-4 h-4" />
                            <span>{statusConfig[prompt.status as keyof typeof statusConfig]?.label || prompt.status}</span>
                          </div>
                        </td>

                        {/* Stats Column */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Eye className="w-4 h-4" />
                              <span>{prompt.stats?.views || 0} views</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CopyIcon className="w-4 h-4" />
                              <span>{prompt.stats?.copies || 0} copies</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-4 h-4" />
                              <span>{prompt.stats?.bookmarks || 0} bookmarks</span>
                            </div>
                          </div>
                        </td>

                        {/* Actions Column */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingPrompt(prompt);
                                setModalOpen(true);
                              }}
                              className="flex items-center gap-1 bg-amber-500 text-white px-3 py-1.5 rounded-lg hover:bg-amber-600 transition-colors text-sm font-medium"
                              title="แก้ไข"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(prompt.slug)}
                              disabled={processing === prompt.slug}
                              className="flex items-center gap-1 bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm font-medium"
                              title="ลบ"
                            >
                              {processing === prompt.slug ? (
                                <Loader className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                            <Link
                              href={`/prompts/${prompt.slug}`}
                              target="_blank"
                              className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                              title="ดูหน้าจริง"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card View - Mobile & Tablet */}
          <div className="lg:hidden space-y-4">
            {paginatedPrompts.map((prompt) => {
              const StatusIcon = statusConfig[prompt.status as keyof typeof statusConfig]?.icon || FileText;
              const statusColor = statusConfig[prompt.status as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800';
              
              return (
                <div
                  key={prompt.slug}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:border-blue-300 transition-all"
                >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <Link
                      href={`/prompts/${prompt.slug}`}
                      target="_blank"
                      className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors mb-2 inline-block"
                    >
                      {prompt.title}
                    </Link>
                    <p className="text-gray-600 mb-3">{prompt.excerpt}</p>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span>{prompt.author || prompt.owner?.name || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {prompt.createdAt
                            ? new Date(prompt.createdAt).toLocaleDateString('th-TH', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : 'ไม่ทราบ'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className={`flex items-center gap-2 px-3 py-1 ${statusColor} rounded-full text-sm font-medium`}>
                    <StatusIcon className="w-4 h-4" />
                    <span>{statusConfig[prompt.status as keyof typeof statusConfig]?.label || prompt.status}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex gap-6 mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Eye className="w-5 h-5" />
                    <span className="text-sm">
                      <span className="font-semibold">{prompt.stats?.views || 0}</span> ครั้ง
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <CopyIcon className="w-5 h-5" />
                    <span className="text-sm">
                      <span className="font-semibold">{prompt.stats?.copies || 0}</span> copy
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <TrendingUp className="w-5 h-5" />
                    <span className="text-sm">
                      <span className="font-semibold">{prompt.stats?.bookmarks || 0}</span> bookmark
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => {
                      setEditingPrompt(prompt);
                      setModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors font-medium"
                  >
                    <Edit className="w-4 h-4" />
                    แก้ไข
                  </button>
                  <button
                    onClick={() => handleDelete(prompt.slug)}
                    disabled={processing === prompt.slug}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
                  >
                    {processing === prompt.slug ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        กำลังลบ...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        ลบ
                      </>
                    )}
                  </button>
                  <Link
                    href={`/prompts/${prompt.slug}`}
                    target="_blank"
                    className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    ดูหน้าจริง
                  </Link>
                </div>
              </div>
            );
          })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-6 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Page Info */}
                <p className="text-sm text-gray-600">
                  หน้า <span className="font-bold text-gray-900">{currentPage}</span> จาก{' '}
                  <span className="font-bold text-gray-900">{totalPages}</span>
                </p>

                {/* Pagination Buttons */}
                <div className="flex items-center gap-2">
                  {/* Previous Button */}
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ← ก่อนหน้า
                  </button>

                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {/* First Page */}
                    {currentPage > 3 && (
                      <>
                        <button
                          onClick={() => setCurrentPage(1)}
                          className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          1
                        </button>
                        {currentPage > 4 && (
                          <span className="px-2 text-gray-400">...</span>
                        )}
                      </>
                    )}

                    {/* Page Range */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        return page === currentPage || 
                               page === currentPage - 1 || 
                               page === currentPage + 1 ||
                               (page === currentPage - 2 && currentPage <= 3) ||
                               (page === currentPage + 2 && currentPage >= totalPages - 2);
                      })
                      .map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            currentPage === page
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                    {/* Last Page */}
                    {currentPage < totalPages - 2 && (
                      <>
                        {currentPage < totalPages - 3 && (
                          <span className="px-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(totalPages)}
                          className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </div>

                  {/* Next Button */}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ถัดไป →
                  </button>
                </div>

                {/* Jump to Page - Mobile Only */}
                <div className="sm:hidden flex items-center gap-2">
                  <label className="text-sm text-gray-600">ไปหน้า:</label>
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={currentPage}
                    onChange={(e) => {
                      const page = Number(e.target.value);
                      if (page >= 1 && page <= totalPages) {
                        setCurrentPage(page);
                      }
                    }}
                    className="w-16 px-2 py-1.5 text-sm text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Prompt Modal */}
      <PromptModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPrompt(null);
        }}
        onSuccess={() => {
          fetchPrompts();
        }}
        editSlug={editingPrompt?.slug}
        initialData={editingPrompt ? {
          title: editingPrompt.title,
          excerpt: editingPrompt.excerpt || '',
          content: editingPrompt.content || editingPrompt.body || '',
          profession: editingPrompt.profession || editingPrompt.professionSlugs?.[0] || '',
          tags: editingPrompt.tags || editingPrompt.tagSlugs || [],
        } : undefined}
      />
    </div>
  );
}
