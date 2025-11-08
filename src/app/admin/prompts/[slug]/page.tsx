'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from "next/image";
import { useAuth } from '@/lib/auth';
import {
  ArrowLeft,
  Calendar,
  User,
  Eye,
  Copy,
  Bookmark,
  Tag,
  Briefcase,
  CheckCircle,
  XCircle,
  Clock,
  Edit,
  Trash2,
  ExternalLink,
  Loader,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Prompt {
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  status: 'pending' | 'published' | 'rejected' | 'draft';
  category: string;
  profession: string;
  owner: {
    name: string;
    email: string;
    photoURL?: string;
  };
  stats: {
    views: number;
    copies: number;
    bookmarks: number;
  };
  createdAt: string | Date;
  updatedAt: string | Date;
  rejectReason?: string;
  approvedBy?: {
    name: string;
    email: string;
  };
  approvedAt?: string | Date;
  rejectedBy?: {
    name: string;
    email: string;
  };
  rejectedAt?: string | Date;
}

export default function AdminPromptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const fetchPrompt = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/prompts/${params.slug}`);
      if (res.ok) {
        const data = await res.json();
        setPrompt(data);
      } else {
        toast.error('ไม่พบ Prompt นี้');
        router.push('/admin/prompts');
      }
    } catch (error) {
      console.error('Error fetching prompt:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  }, [params.slug, router]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }
    if (user) {
      fetchPrompt();
    }
  }, [user, authLoading, router, fetchPrompt]);

  const handleApprove = async () => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะอนุมัติ Prompt นี้?')) return;
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/prompts/${params.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'published' }),
      });

      if (res.ok) {
        toast.success('✅ อนุมัติ Prompt แล้ว', {
          style: { borderRadius: '12px', background: '#10b981', color: '#fff' },
        });
        fetchPrompt();
      } else {
        toast.error('ไม่สามารถอนุมัติได้');
      }
    } catch (error) {
      console.error('Error approving:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('กรุณาระบุเหตุผลในการปฏิเสธ');
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/prompts/${params.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejectReason }),
      });

      if (res.ok) {
        toast.success('❌ ปฏิเสธ Prompt แล้ว', {
          style: { borderRadius: '12px', background: '#ef4444', color: '#fff' },
        });
        setShowRejectForm(false);
        setRejectReason('');
        fetchPrompt();
      } else {
        toast.error('ไม่สามารถปฏิเสธได้');
      }
    } catch (error) {
      console.error('Error rejecting:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบ Prompt นี้? การกระทำนี้ไม่สามารถย้อนกลับได้')) {
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/prompts/${params.slug}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('🗑️ ลบ Prompt แล้ว', {
          style: { borderRadius: '12px', background: '#ef4444', color: '#fff' },
        });
        router.push('/admin/prompts');
      } else {
        toast.error('ไม่สามารถลบได้');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (timestamp: string | Date | { toDate: () => Date } | null | undefined) => {
    if (!timestamp) return 'ไม่ทราบ';

    let date: Date;
    if (typeof timestamp === 'string') {
      date = new Date(timestamp);
    } else if (timestamp instanceof Date) {
      date = timestamp;
    } else if (typeof timestamp === 'object' && 'toDate' in timestamp) {
      date = timestamp.toDate();
    } else {
      return 'ไม่ทราบ';
    }

    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const statusConfig = {
    pending: { label: 'รอตรวจสอบ', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    published: { label: 'เผยแพร่แล้ว', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    rejected: { label: 'ปฏิเสธ', color: 'bg-red-100 text-red-800', icon: XCircle },
    draft: { label: 'ร่าง', color: 'bg-gray-100 text-gray-800', icon: Edit },
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">ไม่พบ Prompt นี้</p>
          <Link
            href="/admin/prompts"
            className="text-blue-500 hover:underline flex items-center gap-2 justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับไปหน้าจัดการ Prompts
          </Link>
        </div>
      </div>
    );
  }

  const StatusIcon = statusConfig[prompt.status].icon;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/admin/prompts"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">กลับไปหน้าจัดการ Prompts</span>
        </Link>

        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-3xl font-bold text-gray-900">{prompt.title}</h1>
          <div className="flex items-center gap-2">
            <StatusIcon className="w-5 h-5" />
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[prompt.status].color
                }`}
            >
              {statusConfig[prompt.status].label}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Excerpt */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">คำอธิบายสั้น</h2>
            <p className="text-gray-700">{prompt.excerpt}</p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">เนื้อหา Prompt</h2>
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200 text-sm">
                {prompt.content}
              </pre>
            </div>
          </div>

          {/* Rejection Reason */}
          {prompt.rejectReason && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-red-900 mb-3 flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                เหตุผลในการปฏิเสธ
              </h2>
              <p className="text-red-800">{prompt.rejectReason}</p>
              {prompt.rejectedBy && (
                <p className="text-sm text-red-700 mt-3">
                  ปฏิเสธโดย: {prompt.rejectedBy.name} ({prompt.rejectedBy.email})
                  {prompt.rejectedAt && ` • ${formatDate(prompt.rejectedAt)}`}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">การจัดการ</h2>

            {/* Approve/Reject Actions */}
            {prompt.status === 'pending' && (
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                {showRejectForm ? (
                  <div className="space-y-3">
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="ระบุเหตุผลในการปฏิเสธ..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                      rows={4}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleReject}
                        disabled={processing}
                        className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 font-medium"
                      >
                        {processing ? (
                          <>
                            <Loader className="w-4 h-4 animate-spin" />
                            กำลังปฏิเสธ...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            ยืนยันปฏิเสธ
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setShowRejectForm(false);
                          setRejectReason('');
                        }}
                        disabled={processing}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={handleApprove}
                      disabled={processing}
                      className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 font-medium"
                    >
                      {processing ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          กำลังอนุมัติ...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          อนุมัติ
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setShowRejectForm(true)}
                      disabled={processing}
                      className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      ปฏิเสธ
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Universal Actions */}
            <div className="flex gap-2 flex-wrap">
              <Link
                href={`/admin/prompts/${prompt.slug}/edit`}
                className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors font-medium"
              >
                <Edit className="w-4 h-4" />
                แก้ไข
              </Link>
              <button
                onClick={handleDelete}
                disabled={processing}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
              >
                {processing ? (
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
                className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium"
              >
                <ExternalLink className="w-4 h-4" />
                ดูหน้าจริง
              </Link>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">สถิติ</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Eye className="w-5 h-5" />
                  <span>จำนวนการดู</span>
                </div>
                <span className="font-semibold text-gray-900">{prompt.stats.views}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Copy className="w-5 h-5" />
                  <span>จำนวนการคัดลอก</span>
                </div>
                <span className="font-semibold text-gray-900">{prompt.stats.copies}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Bookmark className="w-5 h-5" />
                  <span>จำนวนบุ๊คมาร์ค</span>
                </div>
                <span className="font-semibold text-gray-900">{prompt.stats.bookmarks}</span>
              </div>
            </div>
          </div>

          {/* Owner Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">ข้อมูลเจ้าของ</h2>
            <div className="flex items-center gap-3 mb-4">
              {prompt.owner.photoURL ? (
                <Image
                  src={prompt.owner?.photoURL || "/default-avatar.png"}
                  alt={prompt.owner?.name || "Unknown user"}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-500" />
                </div>
              )}
              <div>
                <p className="font-semibold text-gray-900">{prompt.owner.name}</p>
                <p className="text-sm text-gray-600">{prompt.owner.email}</p>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">หมวดหมู่</h2>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-700">
                <Tag className="w-5 h-5 text-sky-500" />
                <span className="font-medium">หมวดหมู่:</span>
                <span>{prompt.category}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Briefcase className="w-5 h-5 text-blue-500" />
                <span className="font-medium">อาชีพ:</span>
                <span>{prompt.profession}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">ไทม์ไลน์</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-700">สร้างเมื่อ</p>
                  <p className="text-gray-600">{formatDate(prompt.createdAt)}</p>
                </div>
              </div>
              {prompt.updatedAt && (
                <div className="flex items-start gap-2">
                  <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-700">อัพเดทล่าสุด</p>
                    <p className="text-gray-600">{formatDate(prompt.updatedAt)}</p>
                  </div>
                </div>
              )}
              {prompt.approvedAt && (
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-700">อนุมัติเมื่อ</p>
                    <p className="text-gray-600">{formatDate(prompt.approvedAt)}</p>
                    {prompt.approvedBy && (
                      <p className="text-gray-500 text-xs mt-1">
                        โดย {prompt.approvedBy.name}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
