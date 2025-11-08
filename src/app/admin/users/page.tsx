'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { User } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import Image from 'next/image';
import {
  Users,
  Shield,
  User as UserIcon,
  Mail,
  Calendar,
  CheckCircle,
  XCircle,
  Edit,
  Save,
  X,
  Loader,
  Search,
  UserX,
  Briefcase,
  RefreshCw
} from 'lucide-react';

interface EditUserData {
  displayName: string;
  role: string;
  status: string;
}

export default function AdminUsersPage() {
  const { userData, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [fetchingLoading, setFetchingLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<EditUserData>({
    displayName: '',
    role: '',
    status: ''
  });
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [syncing, setSyncing] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  useEffect(() => {
    if (!loading && (!userData || userData.role !== 'admin')) {
      router.push('/');
    }
  }, [userData, loading, router]);

  const fetchUsers = async () => {
    try {
      setFetchingLoading(true);
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('ไม่สามารถโหลดผู้ใช้ได้');
    } finally {
      setFetchingLoading(false);
    }
  };

  useEffect(() => {
    if (userData?.role === 'admin') {
      fetchUsers();
    }
  }, [userData]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  const handleUpdate = async () => {
    if (!editingUser) return;

    const updateData: Record<string, string> = {};
    
    if (editForm.displayName && editForm.displayName !== editingUser.displayName) {
      updateData.displayName = editForm.displayName;
    }
    if (editForm.role && editForm.role !== editingUser.role) {
      updateData.role = editForm.role;
    }
    if (editForm.status && editForm.status !== editingUser.status) {
      updateData.status = editForm.status;
    }

    if (Object.keys(updateData).length === 0) {
      toast.error('ไม่มีการเปลี่ยนแปลง');
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.uid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });
      
      if (res.ok) {
        const result = await res.json();
        
        // Show success with user stats
        toast.success(
          <div>
            <div className="font-bold mb-1">อัพเดทผู้ใช้สำเร็จ!</div>
            <div className="text-sm opacity-90">
              📝 โปรมต์: {result.stats?.promptsCount || 0} | ❤️ ถูกใจ: {result.stats?.likesCount || 0} | 🔖 บันทึก: {result.stats?.bookmarksCount || 0}
            </div>
          </div>,
          {
            style: {
              borderRadius: '12px',
              background: '#10b981',
              color: '#fff',
              fontWeight: 'bold'
            },
            duration: 4000,
          }
        );
        setEditingUser(null);
        setEditForm({ displayName: '', role: '', status: '' });
        fetchUsers();
      } else {
        const error = await res.json();
        toast.error(error.message || 'ไม่สามารถอัพเดทได้');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setProcessing(false);
    }
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditForm({
      displayName: user.displayName || '',
      role: user.role,
      status: user.status
    });
  };

  const closeEditModal = () => {
    setEditingUser(null);
    setEditForm({ displayName: '', role: '', status: '' });
  };

  const handleSyncStats = async () => {
    if (!confirm('คุณต้องการ sync สถิติของผู้ใช้ทั้งหมดใช่ไหม?\n(อาจใช้เวลาสักครู่)')) {
      return;
    }

    setSyncing(true);
    try {
      const res = await fetch('/api/admin/users/sync-stats', {
        method: 'POST',
      });
      
      const result = await res.json();
      
      if (res.ok) {
        toast.success(
          `✅ Sync สำเร็จ!\nอัพเดท ${result.syncedCount} จาก ${result.totalUsers} คน`,
          {
            duration: 5000,
            style: {
              borderRadius: '12px',
              background: '#10b981',
              color: '#fff',
              fontWeight: 'bold'
            },
          }
        );
        fetchUsers(); // Reload users list
      } else {
        toast.error(result.error || 'ไม่สามารถ sync ได้');
      }
    } catch (error) {
      console.error('Error syncing stats:', error);
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <Loader className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!userData || userData.role !== 'admin') return null;

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Stats
  const stats = {
    total: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    staff: users.filter(u => u.role === 'staff').length,
    user: users.filter(u => u.role === 'user').length,
    active: users.filter(u => u.status === 'active').length,
    suspended: users.filter(u => u.status === 'suspended').length,
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return Shield;
      case 'staff': return Briefcase;
      default: return UserIcon;
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-sky-100 text-sky-700 ring-sky-200';
      case 'staff': return 'bg-blue-100 text-blue-700 ring-blue-200';
      default: return 'bg-gray-100 text-gray-700 ring-gray-200';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    return status === 'active'
      ? 'bg-green-100 text-green-700 ring-green-200'
      : 'bg-red-100 text-red-700 ring-red-200';
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">จัดการผู้ใช้</h1>
              <p className="text-gray-600">แก้ไขชื่อ บทบาท และสถานะของผู้ใช้</p>
            </div>
          </div>
          
          {/* Sync Stats Button */}
          <button
            onClick={handleSyncStats}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'กำลัง Sync...' : 'Sync สถิติ'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-600">ทั้งหมด</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.admin}</p>
                <p className="text-sm text-gray-600">Admin</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.staff}</p>
                <p className="text-sm text-gray-600">Staff</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.user}</p>
                <p className="text-sm text-gray-600">User</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                <p className="text-sm text-gray-600">Active</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.suspended}</p>
                <p className="text-sm text-gray-600">Suspended</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาด้วยชื่อหรืออีเมล..."
            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {['all', 'admin', 'staff', 'user'].map((role) => {
            const Icon = role === 'all' ? Users : getRoleIcon(role);
            const isActive = roleFilter === role;
            
            return (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="capitalize">{role === 'all' ? 'ทั้งหมด' : role}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100">
        {/* Results Summary */}
        {!fetchingLoading && filteredUsers.length > 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b border-gray-200">
            <p className="text-sm text-gray-600">
              แสดง <span className="font-bold text-gray-900">{startIndex + 1}</span> ถึง{' '}
              <span className="font-bold text-gray-900">{Math.min(endIndex, filteredUsers.length)}</span>{' '}
              จากทั้งหมด <span className="font-bold text-gray-900">{filteredUsers.length}</span> ผู้ใช้
              {filteredUsers.length !== users.length && (
                <span className="text-gray-500"> (กรองจาก {users.length})</span>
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
              <span className="text-sm text-gray-600">คน</span>
            </div>
          </div>
        )}

        {fetchingLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <UserX className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">ไม่พบผู้ใช้</h3>
            <p className="text-gray-500">ลองค้นหาด้วยคำอื่นหรือเปลี่ยนตัวกรอง</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {paginatedUsers.map((user) => {
              const RoleIcon = getRoleIcon(user.role);
              const StatusIcon = user.status === 'active' ? CheckCircle : XCircle;
              
              return (
                <div key={user.uid} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                          {user.photoURL ? (
                            <Image 
                              src={user.photoURL} 
                              alt={user.displayName || 'User'} 
                              width={48}
                              height={48}
                              className="w-full h-full object-cover" 
                            />
                          ) : (
                            <UserIcon className="w-6 h-6 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{user.displayName}</h3>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Mail className="w-4 h-4" />
                            {user.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mb-3">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ring-2 font-medium ${getRoleBadgeClass(user.role)}`}>
                          <RoleIcon className="w-4 h-4" />
                          <span className="capitalize">{user.role}</span>
                        </div>

                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ring-2 font-medium ${getStatusBadgeClass(user.status)}`}>
                          <StatusIcon className="w-4 h-4" />
                          <span className="capitalize">{user.status}</span>
                        </div>

                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg">
                          <Calendar className="w-4 h-4" />
                          {new Date(user.createdAt).toLocaleDateString('th-TH')}
                        </div>

                        {/* User Stats */}
                        {user.stats && (
                          <>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-medium">
                              <span>📝</span>
                              <span>{user.stats.promptsCount} โปรมต์</span>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-lg font-medium">
                              <span>❤️</span>
                              <span>{user.stats.likesCount} ถูกใจ</span>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg font-medium">
                              <span>🔖</span>
                              <span>{user.stats.bookmarksCount} บันทึก</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => openEditModal(user)}
                      className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-sky-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all font-medium"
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

      {/* Pagination Controls */}
      {!fetchingLoading && filteredUsers.length > 0 && totalPages > 1 && (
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

              {/* Page Numbers - Desktop */}
              <div className="hidden sm:flex items-center gap-1">
                {currentPage > 3 && (
                  <>
                    <button
                      onClick={() => setCurrentPage(1)}
                      className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      1
                    </button>
                    {currentPage > 4 && <span className="px-2 text-gray-400">...</span>}
                  </>
                )}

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

                {currentPage < totalPages - 2 && (
                  <>
                    {currentPage < totalPages - 3 && <span className="px-2 text-gray-400">...</span>}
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

            {/* Jump to Page - Mobile */}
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

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-slideUp">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-sky-600 bg-clip-text text-transparent">
                  แก้ไขผู้ใช้
                </h2>
                <button
                  onClick={closeEditModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={processing}
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Display Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อผู้ใช้
                </label>
                <input
                  type="text"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                  placeholder="กรอกชื่อผู้ใช้"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                  disabled={processing}
                />
              </div>

              {/* Role Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  บทบาท (Role)
                </label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                  disabled={processing}
                >
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="user">User</option>
                </select>
              </div>

              {/* Status Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  สถานะ (Status)
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                  disabled={processing}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              {/* User Info */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-sky-400 to-sky-400 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                    {editingUser.photoURL ? (
                      <Image 
                        src={editingUser.photoURL} 
                        alt={editingUser.displayName || 'User'} 
                        width={48}
                        height={48}
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      editingUser.displayName?.charAt(0).toUpperCase() || '?'
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{editingUser.email}</p>
                    <p className="text-xs text-gray-500">UID: {editingUser.uid.substring(0, 12)}...</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex space-x-3">
              <button
                onClick={closeEditModal}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={processing}
              >
                ยกเลิก
              </button>
              <button
                onClick={handleUpdate}
                disabled={processing}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-sky-500 to-sky-500 text-white font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {processing ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    <span>บันทึกการเปลี่ยนแปลง</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

