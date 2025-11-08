'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Prompt } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import {
      Shield,
      CheckCircle,
      XCircle,
      Clock,
      Eye,
      Loader,
      Send,
      User,
      Calendar,
      Tag,
      Briefcase,
      TrendingUp,
} from 'lucide-react';

// Extended Prompt type with owner info from API
interface PromptWithOwner extends Prompt {
      owner?: {
            name: string;
            email: string;
            photoURL?: string;
      };
      category?: string;
      profession?: string;
}

export default function AdminApprovePage() {
      const { userData, loading } = useAuth();
      const router = useRouter();
      const [prompts, setPrompts] = useState<PromptWithOwner[]>([]);
      const [fetchingLoading, setFetchingLoading] = useState(true);
      const [rejectReason, setRejectReason] = useState('');
      const [rejectingSlug, setRejectingSlug] = useState('');
      const [processing, setProcessing] = useState<string | null>(null);

      useEffect(() => {
            if (!loading && (!userData || userData.role !== 'admin')) {
                  router.push('/');
            }
      }, [userData, loading, router]);

      const fetchPrompts = async () => {
            try {
                  setFetchingLoading(true);
                  // Fetch prompts with status "review" (waiting for approval)
                  const res = await fetch(`/api/admin/prompts?status=review`);
                  const data = await res.json();
                  if (Array.isArray(data)) {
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
      }, [userData]);

      const handleApprove = async (slug: string) => {
            if (!confirm('คุณแน่ใจหรือไม่ที่จะอนุมัติ Prompt นี้?')) return;

            setProcessing(slug);
            try {
                  const res = await fetch(`/api/admin/prompts/${slug}/approve`, {
                        method: 'PUT',
                  });

                  if (res.ok) {
                        toast.success('อนุมัติ Prompt แล้ว', {
                              style: {
                                    borderRadius: '12px',
                                    background: '#10b981',
                                    color: '#fff',
                              },
                        });
                        fetchPrompts();
                  } else {
                        toast.error('ไม่สามารถอนุมัติได้');
                  }
            } catch (error) {
                  console.error('Error approving:', error);
                  toast.error('เกิดข้อผิดพลาด');
            } finally {
                  setProcessing(null);
            }
      };

      const handleReject = async (slug: string) => {
            if (!rejectReason.trim()) {
                  toast.error('กรุณาระบุเหตุผลในการปฏิเสธ');
                  return;
            }

            setProcessing(slug);
            try {
                  const res = await fetch(`/api/admin/prompts/${slug}/reject`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ reason: rejectReason }),
                  });

                  if (res.ok) {
                        toast.success('❌ ปฏิเสธ Prompt แล้ว', {
                              style: {
                                    borderRadius: '12px',
                                    background: '#ef4444',
                                    color: '#fff',
                              },
                        });
                        setRejectingSlug('');
                        setRejectReason('');
                        fetchPrompts();
                  } else {
                        toast.error('ไม่สามารถปฏิเสธได้');
                  }
            } catch (error) {
                  console.error('Error rejecting:', error);
                  toast.error('เกิดข้อผิดพลาด');
            } finally {
                  setProcessing(null);
            }
      };

      if (loading || !userData) {
            return (
                  <div className="flex items-center justify-center min-h-screen">
                        <Loader className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
            );
      }

      return (
            <div className="max-w-7xl mx-auto">
                  <Toaster position="top-right" />

                  {/* Header */}
                  <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                              <div className="p-3 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl">
                                    <CheckCircle className="w-8 h-8 text-white" />
                              </div>
                              <div>
                                    <h1 className="text-3xl font-bold text-gray-900">อนุมัติ/ปฏิเสธ Prompts</h1>
                                    <p className="text-gray-600">ตรวจสอบและอนุมัติ Prompts ที่รอการตรวจสอบจากสมาชิก</p>
                              </div>
                        </div>
                  </div>

                  {/* Stats Card */}
                  <div className="bg-linear-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-6 mb-6">
                        <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                    <div className="p-3 bg-yellow-500 rounded-lg">
                                          <Clock className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                          <p className="text-sm text-gray-600 mb-1">Prompts รอตรวจสอบ</p>
                                          <p className="text-3xl font-bold text-gray-900">{prompts.length}</p>
                                    </div>
                              </div>
                              <Link
                                    href="/admin/prompts"
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                              >
                                    <Shield className="w-5 h-5" />
                                    ดูหน้าจัดการทั้งหมด
                              </Link>
                        </div>
                  </div>

                  {/* Content */}
                  {fetchingLoading ? (
                        <div className="flex items-center justify-center py-12">
                              <Loader className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                  ) : prompts.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                              <CheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                        <p className="text-gray-600 text-lg mb-2">ไม่มี Prompts ที่รอตรวจสอบ</p>
                        <p className="text-gray-500 text-sm">Prompts ทั้งหมดได้รับการตรวจสอบแล้ว</p>
                  </div>
            ) : (
                  <div className="space-y-4">
                        {prompts.map((prompt) => (
                              <div
                                    key={prompt.slug}
                                    className="bg-white rounded-xl p-6 shadow-sm border-2 border-yellow-200 hover:border-yellow-300 transition-all"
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
                                                            <span>{prompt.owner?.name || 'Unknown'}</span>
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
                                                      <div className="flex items-center gap-1">
                                                            <Tag className="w-4 h-4" />
                                                            <span>{prompt.category || prompt.professionSlugs?.[0] || '-'}</span>
                                                      </div>
                                                      <div className="flex items-center gap-1">
                                                            <Briefcase className="w-4 h-4" />
                                                            <span>{prompt.profession || prompt.professionSlugs?.[0] || '-'}</span>
                                                      </div>
                                                </div>
                                          </div>

                                          {/* Status Badge */}
                                          <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                                                <Clock className="w-4 h-4" />
                                                <span>รอตรวจสอบ</span>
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
                                                <TrendingUp className="w-5 h-5" />
                                                <span className="text-sm">
                                                      <span className="font-semibold">{prompt.stats?.copies || 0}</span> copy
                                                </span>
                                          </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-3">
                                          {rejectingSlug === prompt.slug ? (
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
                                                                  onClick={() => handleReject(prompt.slug)}
                                                                  disabled={processing === prompt.slug}
                                                                  className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 font-medium"
                                                            >
                                                                  {processing === prompt.slug ? (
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
                                                                        setRejectingSlug('');
                                                                        setRejectReason('');
                                                                  }}
                                                                  disabled={processing === prompt.slug}
                                                                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                                                            >
                                                                  ยกเลิก
                                                            </button>
                                                      </div>
                                                </div>
                                          ) : (
                                                <div className="flex gap-2 flex-wrap">
                                                      <button
                                                            onClick={() => handleApprove(prompt.slug)}
                                                            disabled={processing === prompt.slug}
                                                            className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 font-medium text-base"
                                                      >
                                                            {processing === prompt.slug ? (
                                                                  <>
                                                                        <Loader className="w-5 h-5 animate-spin" />
                                                                        กำลังอนุมัติ...
                                                                  </>
                                                            ) : (
                                                                  <>
                                                                        <CheckCircle className="w-5 h-5" />
                                                                        อนุมัติ Prompt นี้
                                                                  </>
                                                            )}
                                                      </button>
                                                      <button
                                                            onClick={() => setRejectingSlug(prompt.slug)}
                                                            disabled={processing === prompt.slug}
                                                            className="flex items-center gap-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 font-medium text-base"
                                                      >
                                                            <XCircle className="w-5 h-5" />
                                                            ปฏิเสธ
                                                      </button>
                                                      <Link
                                                            href={`/prompts/${prompt.slug}`}
                                                            target="_blank"
                                                            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium text-base"
                                                      >
                                                            <Eye className="w-5 h-5" />
                                                            ดูรายละเอียดเต็ม
                                                      </Link>
                                                </div>
                                          )}
                                    </div>
                              </div>
                        ))}
                  </div>
            )
      }
            </div >
      );
}
