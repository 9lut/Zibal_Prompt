'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Prompt } from '@/types';
import { useAuth } from '@/lib/auth';
import LoginButton from '@/components/LoginButton';
import {
  Heart,
  Bookmark,
  Copy,
  Eye,
  Sparkles,
  ArrowLeft,
  FileText,
  Share2,
  Check,
  Calendar,
  Tag
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function PromptDetail() {
  const { slug } = useParams() as { slug: string };
  const { user } = useAuth();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const aiOptions = [
    { name: 'ChatGPT', display: 'ChatGPT', url: 'https://chat.openai.com/', param: 'q' },
    { name: 'Claude', display: 'Claude', url: 'https://claude.ai/new', param: 'message' },
    { name: 'Gemini', display: 'Gemini', url: 'https://gemini.google.com/app' },
    { name: 'Copilot', display: 'Copilot', url: 'https://copilot.microsoft.com/', param: 'q' },
    { name: 'Grok', display: 'Grok', url: 'https://grok.x.ai/' },
    { name: 'Perplexity', display: 'Perplexity', url: 'https://www.perplexity.ai/', param: 'q' },
    { name: 'DeepSeek', display: 'DeepSeek', url: 'https://chat.deepseek.com/', param: 'q' }
  ];
  const [selectedAI, setSelectedAI] = useState(aiOptions[0]);

  useEffect(() => {
    fetch(`/api/prompts/${slug}`)
      .then(res => res.json())
      .then(data => {
        setPrompt(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error('ไม่พบ Prompt นี้');
        setLoading(false);
      });
    if (user) {
      fetch(`/api/prompts/${slug}/like`).then(res => res.json()).then(data => setLiked(data.liked));
      fetch(`/api/prompts/${slug}/bookmark`).then(res => res.json()).then(data => setBookmarked(data.bookmarked));
    }
  }, [slug, user]);

  const handleCopy = async () => {
    if (!user) {
      toast.error('กรุณา Login ก่อน');
      return;
    }
    try {
      const response = await fetch(`/api/prompts/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to increment copy count');
      const data = await response.json();
      await navigator.clipboard.writeText(prompt?.body || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Copy แล้ว!', {
        style: { borderRadius: '12px', background: '#10b981', color: '#fff', fontWeight: 'bold' }
      });
      setPrompt(prev => prev ? { ...prev, stats: { ...prev.stats, copies: data.copies || (prev.stats.copies + 1) } } : null);
    } catch {
      toast.error('เกิดข้อผิดพลาดในการ Copy', {
        style: { borderRadius: '12px', background: '#ef4444', color: '#fff' }
      });
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('กรุณา Login ก่อน');
      return;
    }
    const newLiked = !liked;
    setLiked(newLiked);
    setPrompt(prev => prev ? { ...prev, stats: { ...prev.stats, likes: prev.stats.likes + (newLiked ? 1 : -1) } } : null);
    await fetch(`/api/prompts/${slug}/like`, { method: 'POST' });
    toast.success(newLiked ? 'ถูกใจแล้ว!' : 'ยกเลิกถูกใจแล้ว');
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error('กรุณา Login ก่อน');
      return;
    }
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    await fetch(`/api/prompts/${slug}/bookmark`, { method: 'POST' });
    toast.success(newBookmarked ? 'บันทึกแล้ว!' : 'ยกเลิกบันทึกแล้ว');
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('คัดลอกลิงก์แล้ว!', {
        icon: '🔗',
        style: { borderRadius: '12px', background: '#3b82f6', color: '#fff' }
      });
    } catch { }
  };

  function buildAIUrl(ai: { url: string; param?: string }, text: string) {
    if (!ai.param) return ai.url;
    const sep = ai.url.includes('?') ? '&' : '?';
    return `${ai.url}${sep}${ai.param}=${encodeURIComponent(text)}`;
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }
  }

  async function handleCopyAndOpen() {
    if (!user) {
      toast.error('กรุณา Login ก่อน');
      return;
    }

    const text = (prompt?.body || '').trim();
    if (!text) {
      toast.error('ยังไม่มี Prompt');
      return;
    }

    try {
      const res = await fetch(`/api/prompts/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = res.ok ? await res.json() : null;
      setPrompt(prev =>
        prev
          ? { ...prev, stats: { ...prev.stats, copies: data?.copies ?? (prev.stats.copies + 1) } }
          : prev
      );
    } catch { }

    const copiedOK = await copyToClipboard(text);
    if (copiedOK) {
      toast.success('คัดลอกแล้ว!', {
        style: {
          borderRadius: '12px',
          background: '#10b981',
          color: '#fff',
          fontWeight: 'bold'
        }
      });
    } else {
      toast('คัดลอกไม่ได้ แต่จะเปิดหน้า AI ให้วางเอง', { icon: '📋' });
    }

    const targetUrl = buildAIUrl(selectedAI, text);
    window.open(targetUrl, '_blank');
  }


  const formatDate = (dateString: string | Date | undefined) => {
    if (!dateString) return 'ไม่ระบุ';
    try {
      let date: Date;
      if (dateString instanceof Date) date = dateString;
      else if (typeof dateString === 'string') date = new Date(dateString);
      else if (typeof dateString === 'object' && dateString !== null && 'seconds' in dateString) {
        const timestamp = dateString as { seconds: number; nanoseconds?: number };
        date = new Date(timestamp.seconds * 1000);
      } else return 'ไม่ระบุ';
      if (isNaN(date.getTime())) return 'ไม่ระบุ';
      return new Intl.DateTimeFormat('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
    } catch {
      return 'ไม่ระบุ';
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">กำลังโหลด...</p>
        </div>
      </div>
    );

  if (!prompt)
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-32 h-32 mx-auto mb-6 bg-linear-to-br from-red-100 to-sky-100 rounded-full flex items-center justify-center">
            <FileText className="w-16 h-16 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">ไม่พบ Prompt</h2>
          <p className="text-gray-600 mb-6">Prompt ที่คุณกำลังค้นหาอาจถูกลบหรือไม่มีอยู่จริง</p>
          <Link href="/prompts" className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all">
            <ArrowLeft className="w-5 h-5" />
            กลับไปดู Prompts อื่น
          </Link>
        </div>
      </div>
    );

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50">
        <div className="relative bg-linear-to-br from-blue-600 via-blue-500 to-blue-400 text-white py-8 md:py-16 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 md:w-96 h-64 md:h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-48 md:w-64 h-48 md:h-64 bg-white rounded-full blur-3xl animate-pulse delay-700"></div>
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <Link href="/prompts" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 md:mb-6 transition-colors group">
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm md:text-base font-medium">กลับ</span>
            </Link>
            <div className="max-w-4xl">
              <div className="flex items-start gap-3 md:gap-6 mb-4 md:mb-6">
                <div className="bg-white/20 backdrop-blur-lg p-3 md:p-5 rounded-xl md:rounded-2xl border border-white/30 shadow-xl shrink-0">
                  <Sparkles className="w-6 h-6 md:w-10 md:h-10 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-2 md:mb-4 leading-tight">{prompt.title}</h1>
                  <p className="text-base md:text-xl text-blue-50 leading-relaxed">{prompt.excerpt}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 md:gap-4 text-white/80 text-sm md:text-base">
                {prompt.publishedAt && (
                  <div className="flex items-center gap-1.5 md:gap-2 bg-white/10 backdrop-blur-sm px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-white/20">
                    <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    <span className="text-xs md:text-sm font-medium">{formatDate(prompt.publishedAt)}</span>
                  </div>
                )}
                {prompt.professionSlugs && prompt.professionSlugs.length > 0 && (
                  <div className="flex items-center gap-1.5 md:gap-2 bg-white/10 backdrop-blur-sm px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-white/20">
                    <Tag className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    <span className="text-xs md:text-sm font-medium">{prompt.professionSlugs.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 -mt-4 md:-mt-8 pb-8 md:pb-16 relative z-20">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
              <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-1 md:mb-2">
                  <Eye className="w-6 h-6 md:w-8 md:h-8 text-blue-500 mb-2 md:mb-0" />
                  <span className="text-2xl md:text-3xl font-bold text-gray-900">{prompt.stats?.views || 0}</span>
                </div>
                <p className="text-xs md:text-sm text-gray-600 font-medium">เข้าชม</p>
              </div>
              <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-1 md:mb-2">
                  <Copy className="w-6 h-6 md:w-8 md:h-8 text-green-500 mb-2 md:mb-0" />
                  <span className="text-2xl md:text-3xl font-bold text-gray-900">{prompt.stats?.copies || 0}</span>
                </div>
                <p className="text-xs md:text-sm text-gray-600 font-medium">คัดลอก</p>
              </div>
              <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-1 md:mb-2">
                  <Heart className="w-6 h-6 md:w-8 md:h-8 text-red-500 mb-2 md:mb-0" />
                  <span className="text-2xl md:text-3xl font-bold text-gray-900">{prompt.stats?.likes || 0}</span>
                </div>
                <p className="text-xs md:text-sm text-gray-600 font-medium">ถูกใจ</p>
              </div>
              <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-1 md:mb-2">
                  <Bookmark className="w-6 h-6 md:w-8 md:h-8 text-yellow-500 mb-2 md:mb-0" />
                  <span className="text-2xl md:text-3xl font-bold text-gray-900">{prompt.stats?.bookmarks || 0}</span>
                </div>
                <p className="text-xs md:text-sm text-gray-600 font-medium">บันทึก</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
              <div className="p-4 md:p-8">
                {user ? (
                  <>
                    <div className="flex flex-wrap gap-2 md:gap-3 mb-6 md:mb-8">
                      <button onClick={handleCopy} disabled={copied} className={`cursor-pointer flex-1 md:flex-none flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-xl font-bold transition-all shadow-lg text-sm md:text-base ${copied ? 'bg-green-500 text-white' : 'bg-linear-to-r from-blue-600 to-sky-600 text-white hover:shadow-2xl hover:scale-105'}`}>
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">คัดลอกแล้ว!</span>
                            <span className="sm:hidden">Copy แล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">คัดลอก Prompt</span>
                            <span className="sm:hidden">Copy</span>
                          </>
                        )}
                      </button>
                      <button onClick={handleLike} className={`cursor-pointer flex items-center justify-center gap-1.5 md:gap-2 px-4 md:px-6 py-3 md:py-4 rounded-xl font-bold transition-all hover:scale-105 text-sm md:text-base ${liked ? 'bg-red-500 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-red-50 border-2 border-gray-200 hover:border-red-500'}`}>
                        <Heart className="w-4 h-4 md:w-5 md:h-5" fill={liked ? 'currentColor' : 'none'} />
                        <span className="hidden sm:inline">{liked ? 'ถูกใจแล้ว' : 'ถูกใจ'}</span>
                      </button>
                      <button onClick={handleBookmark} className={`cursor-pointer flex items-center justify-center gap-1.5 md:gap-2 px-4 md:px-6 py-3 md:py-4 rounded-xl font-bold transition-all hover:scale-105 text-sm md:text-base ${bookmarked ? 'bg-yellow-500 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-yellow-50 border-2 border-gray-200 hover:border-yellow-500'}`}>
                        <Bookmark className="w-4 h-4 md:w-5 md:h-5" fill={bookmarked ? 'currentColor' : 'none'} />
                        <span className="hidden sm:inline">{bookmarked ? 'บันทึกแล้ว' : 'บันทึก'}</span>
                      </button>
                      <button onClick={handleShare} className="cursor-pointer flex items-center justify-center gap-1.5 md:gap-2 px-4 md:px-6 py-3 md:py-4 rounded-xl font-bold transition-all hover:scale-105 bg-white text-gray-700 hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-500 text-sm md:text-base">
                        <Share2 className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="hidden sm:inline">แชร์</span>
                      </button>
                      <div className="mt-6 md:mt-6 pt-6 md:pt-6 border-t border-gray-200">
                        <div className="flex items-center gap-2 mb-3 md:mb-4">
                          <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-sky-600" />
                          <h3 className="text-base md:text-lg font-bold text-gray-900">ใช้กับ AI</h3>
                        </div>
                        <div className="flex items-center gap-3 flex-1 md:flex-none min-w-0">
                          <select value={selectedAI.name} onChange={(e) => setSelectedAI(aiOptions.find(ai => ai.name === e.target.value) || aiOptions[0])} className="cursor-pointer h-12 px-4 py-2 rounded-lg border border-gray-300 text-sm bg-white shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500">
                            {aiOptions.map(ai => <option key={ai.name} value={ai.name}>{ai.display}</option>)}
                          </select>
                          <button onClick={handleCopyAndOpen} disabled={!user || !prompt?.body} className={`cursor-pointer h-12 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg text-sm md:text-base ${!user || !prompt?.body ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-linear-to-r from-sky-600 to-blue-600 text-white hover:shadow-2xl hover:scale-105'}`}>
                            <Copy className="w-4 h-4" />
                            คัดลอก & เปิด {selectedAI.name}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="bg-linear-to-br from-gray-50 to-blue-50 rounded-xl md:rounded-2xl p-4 md:p-8 border-2 border-gray-200 shadow-inner">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4 md:mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-linear-to-br from-blue-500 to-sky-500 rounded-xl flex items-center justify-center shadow-lg shrink-0">
                            <FileText className="w-5 h-5 md:w-6 md:h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg md:text-xl font-bold text-gray-900">Prompt Content</h3>
                            <p className="text-xs md:text-sm text-gray-500">คัดลอกไปใช้งานได้เลย</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-gray-200 shadow-sm self-start md:self-auto">
                          <span className="text-xs font-bold text-gray-600 uppercase">Language:</span>
                          <span className="text-xs md:text-sm font-bold text-blue-600">{prompt.language?.toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200 shadow-sm">
                        <pre className="whitespace-pre-wrap text-gray-800 leading-relaxed font-sans text-sm md:text-base wrap-break-word overflow-x-auto">{prompt.body}</pre>
                      </div>
                    </div>
                    {prompt.tagSlugs && prompt.tagSlugs.length > 0 && (
                      <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-gray-200">
                        <div className="flex items-center gap-2 mb-3 md:mb-4">
                          <Tag className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
                          <h3 className="text-base md:text-lg font-bold text-gray-900">Tags</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {prompt.tagSlugs.map(tag => (
                            <span key={tag} className="px-3 md:px-4 py-1.5 md:py-2 bg-linear-to-r from-blue-50 to-sky-50 text-blue-700 rounded-lg border border-blue-200 text-xs md:text-sm font-medium">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="relative bg-linear-to-br from-blue-100 via-sky-100 to-sky-100 rounded-2xl md:rounded-3xl p-8 md:p-12 text-center overflow-hidden">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl"></div>
                      <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-500 rounded-full blur-3xl"></div>
                    </div>
                    <div className="relative z-10">
                      <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-4 md:mb-6 bg-linear-to-br from-blue-500 to-sky-500 rounded-full flex items-center justify-center shadow-2xl">
                        <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-white" />
                      </div>
                      <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 md:mb-4">เข้าสู่ระบบเพื่อดู Prompt</h3>
                      <p className="text-gray-700 text-base md:text-lg mb-6 md:mb-8 max-w-md mx-auto leading-relaxed px-4 md:px-0">Login เพื่อดู Prompt เต็มรูปแบบ คัดลอกไปใช้งาน และบันทึกเป็นบุ๊กมาร์ก</p>
                      <div className="flex justify-center">
                        <LoginButton />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-8 md:mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6 px-2 md:px-0">Prompts ที่เกี่ยวข้อง</h2>
              <div className="bg-white rounded-xl md:rounded-2xl p-6 md:p-8 text-center border border-gray-200">
                <p className="text-sm md:text-base text-gray-500 mb-3 md:mb-4">คุณสามารถดู Prompts อื่นๆ ได้ที่</p>
                <Link href="/prompt" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold text-sm md:text-base">
                  <Sparkles className="w-5 h-5" />
                  ดู Prompts ทั้งหมด
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
