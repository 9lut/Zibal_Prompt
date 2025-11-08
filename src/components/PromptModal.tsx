'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

interface PromptModalProps {
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => void;
      editSlug?: string;
      initialData?: {
            title: string;
            excerpt: string;
            content: string;
            profession: string;
            tags: string[];
      };
}

export default function PromptModal({ isOpen, onClose, onSuccess, editSlug, initialData }: PromptModalProps) {
      const [formData, setFormData] = useState({
            title: '',
            excerpt: '',
            content: '',
            profession: '',
            tags: [] as string[],
      });
      const [tagInput, setTagInput] = useState('');
      const [loading, setLoading] = useState(false);

      useEffect(() => {
            if (initialData) {
                  setFormData(initialData);
            } else {
                  // Reset form when creating new
                  setFormData({
                        title: '',
                        excerpt: '',
                        content: '',
                        profession: '',
                        tags: [],
                  });
            }
      }, [initialData, isOpen]);

      const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();

            if (!formData.title || !formData.content) {
                  toast.error('กรุณากรอกชื่อและเนื้อหา Prompt');
                  return;
            }

            setLoading(true);
            try {
                  const url = editSlug ? `/api/admin/prompts/${editSlug}` : '/api/admin/prompts';
                  const method = editSlug ? 'PUT' : 'POST';

                  const res = await fetch(url, {
                        method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(formData),
                  });

                  if (!res.ok) {
                        const errorData = await res.json().catch(() => ({}));
                        console.error('API Error:', errorData);
                        throw new Error(errorData.error || 'Failed to save prompt');
                  }

                  toast.success(editSlug ? 'แก้ไข Prompt สำเร็จ' : 'สร้าง Prompt สำเร็จ');
                  onSuccess();
                  onClose();
            } catch (error) {
                  console.error('Error saving prompt:', error);
                  const errorMessage = error instanceof Error ? error.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
                  toast.error(errorMessage);
            } finally {
                  setLoading(false);
            }
      };

      const addTag = () => {
            if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
                  setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
                  setTagInput('');
            }
      };

      const removeTag = (tag: string) => {
            setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
      };

      if (!isOpen) return null;

      return (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                              <h2 className="text-2xl font-bold text-gray-900">
                                    {editSlug ? 'แก้ไข Prompt' : 'สร้าง Prompt ใหม่'}
                              </h2>
                              <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    disabled={loading}
                              >
                                    <X className="w-6 h-6" />
                              </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                              {/* Title */}
                              <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                          ชื่อ Prompt <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                          type="text"
                                          value={formData.title}
                                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                          placeholder="ใส่ชื่อ Prompt"
                                          required
                                    />
                              </div>

                              {/* Excerpt */}
                              <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                          คำอธิบายสั้น
                                    </label>
                                    <textarea
                                          value={formData.excerpt}
                                          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                          rows={3}
                                          placeholder="คำอธิบายสั้นๆ เกี่ยวกับ Prompt นี้"
                                    />
                              </div>

                              {/* Content */}
                              <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                          เนื้อหา Prompt <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                          value={formData.content}
                                          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
                                          rows={10}
                                          placeholder="ใส่เนื้อหา Prompt ที่นี่"
                                          required
                                    />
                              </div>

                              {/* Profession */}
                              <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                          หมวดหมู่อาชีพ
                                    </label>
                                    <input
                                          type="text"
                                          value={formData.profession}
                                          onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                          placeholder="เช่น Developer, Designer, Marketer"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">สามารถพิมพ์เพิ่มได้เอง</p>
                              </div>

                              {/* Tags */}
                              <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                          แท็ก
                                    </label>
                                    <div className="flex gap-2 mb-2">
                                          <input
                                                type="text"
                                                value={tagInput}
                                                onChange={(e) => setTagInput(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="เพิ่มแท็ก (กด Enter)"
                                          />
                                          <button
                                                type="button"
                                                onClick={addTag}
                                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                          >
                                                เพิ่ม
                                          </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                          {formData.tags.map((tag) => (
                                                <span
                                                      key={tag}
                                                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                                >
                                                      {tag}
                                                      <button
                                                            type="button"
                                                            onClick={() => removeTag(tag)}
                                                            className="hover:text-blue-900"
                                                      >
                                                            <X className="w-3 h-3" />
                                                      </button>
                                                </span>
                                          ))}
                                    </div>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-3 pt-4 border-t border-gray-200">
                                    <button
                                          type="button"
                                          onClick={onClose}
                                          disabled={loading}
                                          className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                                    >
                                          ยกเลิก
                                    </button>
                                    <button
                                          type="submit"
                                          disabled={loading}
                                          className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                          {loading ? (
                                                <>
                                                      <Loader className="w-5 h-5 animate-spin" />
                                                      <span>กำลังบันทึก...</span>
                                                </>
                                          ) : (
                                                <>
                                                      <Save className="w-5 h-5" />
                                                      <span>{editSlug ? 'บันทึกการแก้ไข' : 'สร้าง Prompt'}</span>
                                                </>
                                          )}
                                    </button>
                              </div>
                        </form>
                  </div>
            </div>
      );
}
