'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Category, ContentTag } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FileText, 
  Sparkles, 
  Save, 
  X, 
  Loader, 
  Eye,
  Tag,
  Briefcase,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';

export default function StaffCreatePromptPage() {
  const { userData, loading } = useAuth();
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<ContentTag[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!loading && (!userData || !['admin', 'staff'].includes(userData.role))) {
      router.push('/');
    }
  }, [userData, loading, router]);

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCategories(data);
      });

    fetch('/api/tags')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTags(data);
      })
      .catch(() => {
        setTags([
          { slug: 'resume', name: 'Resume', active: true },
          { slug: 'social-media', name: 'Social Media', active: true },
          { slug: 'email', name: 'Email', active: true },
          { slug: 'code-review', name: 'Code Review', active: true },
          { slug: 'marketing', name: 'Marketing', active: true },
        ]);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !excerpt || !body) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน!');
      return;
    }

    if (selectedCategories.length === 0) {
      toast.error('กรุณาเลือกหมวดหมู่อย่างน้อย 1 รายการ!');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          excerpt,
          body,
          professionSlugs: selectedCategories,
          tagSlugs: selectedTags,
          visibility: 'login_required',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(
          userData?.role === 'admin' 
            ? 'Prompt ถูกเผยแพร่แล้ว!' 
            : 'ส่ง Prompt เพื่อตรวจสอบแล้ว!',
          {
            duration: 4000,
            style: {
              borderRadius: '12px',
              background: '#10b981',
              color: '#fff',
            },
          }
        );
        router.push(`/prompts/${data.slug}`);
      } else {
        toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
      }
    } catch (error) {
      console.error('Error creating prompt:', error);
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleCategory = (slug: string) => {
    setSelectedCategories(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  const toggleTag = (slug: string) => {
    setSelectedTags(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <Loader className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }
  
  if (!userData || !['admin', 'staff'].includes(userData.role)) return null;

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 py-12">
        <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>กลับ</span>
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-linear-to-r from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">สร้าง Prompt ใหม่</h1>
              <p className="text-gray-600">แชร์ Prompt ที่ยอดเยี่ยมกับคนอื่น ๆ</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 space-y-6">
              {/* Title */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-gray-900 mb-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  หัวข้อ *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="เช่น Prompt สำหรับเขียน Resume มืออาชีพ"
                  required
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-gray-900 mb-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  คำอธิบายสั้น *
                </label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  rows={3}
                  placeholder="สรุปสั้น ๆ ว่า Prompt นี้ช่วยอะไรได้บ้าง (2-3 ประโยค)"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">{excerpt.length} / 300 ตัวอักษร</p>
              </div>

              {/* Body */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="flex items-center gap-2 font-semibold text-gray-900">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    เนื้อหา Prompt *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    {showPreview ? 'แก้ไข' : 'ดูตัวอย่าง'}
                  </button>
                </div>
                
                {showPreview ? (
                  <div className="border border-gray-300 rounded-xl p-4 bg-gray-50 min-h-[300px]">
                    <pre className="whitespace-pre-wrap text-gray-700 font-mono text-sm">
                      {body || 'ยังไม่มีเนื้อหา...'}
                    </pre>
                  </div>
                ) : (
                  <>
                    <textarea
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono text-sm resize-none"
                      rows={12}
                      placeholder="ใส่เนื้อหา Prompt แบบเต็ม...

ตัวอย่าง:
You are an expert resume writer. Please help me create a professional resume with the following information:
- Name: [Your Name]
- Experience: [Years of experience]
..."
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">{body.length} ตัวอักษร</p>
                  </>
                )}
              </div>

              {/* Categories */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-gray-900 mb-3">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  หมวดหมู่อาชีพ * (เลือกได้หลายรายการ)
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => toggleCategory(cat.slug)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                        selectedCategories.includes(cat.slug)
                          ? 'bg-linear-to-r from-blue-600 to-sky-600 text-white shadow-md ring-2 ring-blue-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {selectedCategories.includes(cat.slug) && (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
                {selectedCategories.length === 0 && (
                  <p className="text-sm text-orange-600 mt-2">⚠️ กรุณาเลือกอย่างน้อย 1 หมวดหมู่</p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="flex items-center gap-2 font-semibold text-gray-900 mb-3">
                  <Tag className="w-5 h-5 text-blue-600" />
                  แท็ก (ไม่บังคับ)
                </label>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <button
                      key={tag.slug}
                      type="button"
                      onClick={() => toggleTag(tag.slug)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                        selectedTags.includes(tag.slug)
                          ? 'bg-green-500 text-white shadow-md ring-2 ring-green-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {selectedTags.includes(tag.slug) && (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      <span>{tag.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      กำลังบันทึก...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      {userData?.role === 'admin' ? 'เผยแพร่เลย' : 'ส่งเพื่อตรวจสอบ'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>

          {/* Sidebar - Tips */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900">เคล็ดลับ</h3>
              </div>
              
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>ใช้หัวข้อที่ชัดเจนและน่าสนใจ</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>เขียนคำอธิบายที่อธิบายประโยชน์ของ Prompt</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>ใช้ภาษาอังกฤษใน Prompt เพื่อผลลัพธ์ที่ดีที่สุด</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>ระบุ context และตัวอย่างที่ชัดเจน</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>เลือกหมวดหมู่และแท็กที่เหมาะสม</span>
                </li>
              </ul>

              {userData?.role !== 'admin' && (
                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>📝 หมายเหตุ:</strong> Prompt ของคุณจะถูกส่งไปตรวจสอบโดย Admin ก่อนเผยแพร่
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
