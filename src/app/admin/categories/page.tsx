'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import {
  Tag,
  Plus,
  Edit,
  Trash2,
  Loader,
  Save,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface Category {
  slug: string;
  name: string;
  icon: string;
  order: number;
  active: boolean;
}

export default function AdminCategoriesPage() {
  const { userData, loading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [fetchingLoading, setFetchingLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    slug: '',
    name: '',
    icon: '',
    order: 0,
    active: true,
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  useEffect(() => {
    if (!loading && (!userData || userData.role !== 'admin')) {
      router.push('/');
    }
  }, [userData, loading, router]);

  const fetchCategories = async () => {
    try {
      setFetchingLoading(true);
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data.sort((a, b) => a.order - b.order));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('ไม่สามารถโหลดหมวดหมู่ได้');
    } finally {
      setFetchingLoading(false);
    }
  };

  useEffect(() => {
    if (userData?.role === 'admin') {
      fetchCategories();
    }
  }, [userData]);

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData(category);
    } else {
      setEditingCategory(null);
      setFormData({
        slug: '',
        name: '',
        icon: '',
        order: categories.length,
        active: true,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
    setFormData({ slug: '', name: '', icon: '', order: 0, active: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.slug) {
      toast.error('กรุณากรอกชื่อและ Slug');
      return;
    }

    setProcessing(editingCategory ? editingCategory.slug : 'new');
    try {
      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.slug}`
        : '/api/admin/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to save category');

      toast.success(editingCategory ? 'แก้ไขหมวดหมู่สำเร็จ' : 'สร้างหมวดหมู่สำเร็จ');
      fetchCategories();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(null);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบหมวดหมู่นี้?')) return;

    setProcessing(slug);
    try {
      const res = await fetch(`/api/admin/categories/${slug}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete category');

      toast.success('ลบหมวดหมู่สำเร็จ');
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(null);
    }
  };

  const handleToggleActive = async (category: Category) => {
    setProcessing(category.slug);
    try {
      const res = await fetch(`/api/admin/categories/${category.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...category, active: !category.active }),
      });

      if (!res.ok) throw new Error('Failed to toggle category');

      toast.success(category.active ? 'ปิดใช้งานแล้ว' : 'เปิดใช้งานแล้ว');
      fetchCategories();
    } catch (error) {
      console.error('Error toggling category:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(null);
    }
  };

  const handleReorder = async (category: Category, direction: 'up' | 'down') => {
    const currentIndex = categories.findIndex(c => c.slug === category.slug);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === categories.length - 1)
    ) {
      return;
    }

    const newCategories = [...categories];
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    [newCategories[currentIndex], newCategories[targetIndex]] = [
      newCategories[targetIndex],
      newCategories[currentIndex],
    ];

    // Update order
    const updates = newCategories.map((cat, index) => ({
      ...cat,
      order: index,
    }));

    setCategories(updates);

    try {
      // Update all orders in batch
      await Promise.all(
        updates.map(cat =>
          fetch(`/api/admin/categories/${cat.slug}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cat),
          })
        )
      );
      toast.success('เปลี่ยนลำดับสำเร็จ');
    } catch (error) {
      console.error('Error reordering:', error);
      toast.error('เกิดข้อผิดพลาด');
      fetchCategories(); // Revert
    }
  };

  if (loading || !userData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!userData || userData.role !== 'admin') {
    return null;
  }

  // Pagination calculations
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCategories = categories.slice(startIndex, endIndex);

  return (
    <div className="max-w-7xl mx-auto">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-linear-to-br from-sky-500 to-sky-600 rounded-xl">
              <Tag className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">จัดการหมวดหมู่</h1>
              <p className="text-gray-600">เพิ่ม แก้ไข และจัดลำดับหมวดหมู่ Prompts</p>
            </div>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            เพิ่มหมวดหมู่
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <p className="text-gray-600 text-sm mb-1">ทั้งหมด</p>
          <p className="text-3xl font-bold text-gray-900">{categories.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 border-2 border-green-200">
          <p className="text-gray-600 text-sm mb-1">เปิดใช้งาน</p>
          <p className="text-3xl font-bold text-green-600">
            {categories.filter(c => c.active).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <p className="text-gray-600 text-sm mb-1">ปิดใช้งาน</p>
          <p className="text-3xl font-bold text-gray-600">
            {categories.filter(c => !c.active).length}
          </p>
        </div>
      </div>

      {/* Content */}
      {fetchingLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ลำดับ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ไอคอน
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ชื่อหมวดหมู่
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Slug
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedCategories.map((category, index) => (
                <tr key={category.slug} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900 font-medium">{startIndex + index + 1}</span>
                      <div className="flex flex-col gap-1">
                        {index > 0 && (
                          <button
                            onClick={() => handleReorder(category, 'up')}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                        )}
                        {index < categories.length - 1 && (
                          <button
                            onClick={() => handleReorder(category, 'down')}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-2xl">{category.icon || '📁'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 font-medium">{category.name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                      {category.slug}
                    </code>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleActive(category)}
                      disabled={processing === category.slug}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        category.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {category.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal(category)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.slug)}
                        disabled={processing === category.slug}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ชื่อหมวดหมู่ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="เช่น Marketing, Development"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Slug <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="marketing, development"
                  required
                  disabled={!!editingCategory}
                />
                <p className="text-xs text-gray-500 mt-1">ใช้ในการอ้างอิง URL (ไม่สามารถแก้ไขได้)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ไอคอน (Emoji)
                </label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="📁"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ลำดับ
                </label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-sky-600 rounded focus:ring-sky-500"
                />
                <label htmlFor="active" className="text-sm font-medium text-gray-700">
                  เปิดใช้งาน
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={!!processing}
                  className="flex-1 px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>บันทึก</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
