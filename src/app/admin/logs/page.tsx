'use client';

import { useEffect, useState } from 'react';
import { FileText, Filter, Calendar, User, Activity } from 'lucide-react';

interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userName?: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
  metadata?: Record<string, unknown>;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');
  const [targetTypeFilter, setTargetTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('7'); // days
  const [searchUser, setSearchUser] = useState('');
  
  // Sorting state
  const [sortField, setSortField] = useState<'timestamp' | 'userName' | 'action' | 'targetType'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter, targetTypeFilter, dateFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (actionFilter !== 'all') params.append('action', actionFilter);
      if (targetTypeFilter !== 'all') params.append('targetType', targetTypeFilter);
      if (dateFilter !== 'all') params.append('days', dateFilter);
      if (searchUser) params.append('user', searchUser);

      const response = await fetch(`/api/admin/logs?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch logs');

      const data = await response.json();
      setLogs(data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchLogs();
  };

  // Get unique actions and target types for filters
  const actions = [
    'all',
    'USER_LOGIN',
    'USER_LOGOUT', 
    'PROMPT_CREATE',
    'PROMPT_UPDATE',
    'PROMPT_DELETE',
    'PROMPT_APPROVE',
    'PROMPT_REJECT',
    'PROMPT_LIKE',
    'PROMPT_UNLIKE',
    'PROMPT_BOOKMARK',
    'PROMPT_UNBOOKMARK',
    'USER_ROLE_CHANGE',
    'USER_SYNC_STATS'
  ];
  const targetTypes = ['all', 'prompt', 'user', 'category', 'system'];

  // Format timestamp
  const formatDate = (timestamp: Date) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  };

  // Get action badge color and display name
  const getActionColor = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('create')) return 'bg-green-100 text-green-800';
    if (actionLower.includes('update')) return 'bg-blue-100 text-blue-800';
    if (actionLower.includes('delete')) return 'bg-red-100 text-red-800';
    if (actionLower.includes('approve')) return 'bg-sky-100 text-sky-800';
    if (actionLower.includes('reject')) return 'bg-orange-100 text-orange-800';
    if (actionLower.includes('login')) return 'bg-cyan-100 text-cyan-800';
    if (actionLower.includes('logout')) return 'bg-gray-100 text-gray-800';
    if (actionLower.includes('like') || actionLower.includes('bookmark')) return 'bg-sky-100 text-sky-800';
    return 'bg-gray-100 text-gray-800';
  };

  // Sort function
  const handleSort = (field: 'timestamp' | 'userName' | 'action' | 'targetType') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Apply sorting to logs
  const sortedLogs = [...logs].sort((a, b) => {
    let comparison = 0;
    
    switch (sortField) {
      case 'timestamp':
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        break;
      case 'userName':
        comparison = (a.userName || '').localeCompare(b.userName || '');
        break;
      case 'action':
        comparison = a.action.localeCompare(b.action);
        break;
      case 'targetType':
        comparison = a.targetType.localeCompare(b.targetType);
        break;
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Pagination calculations
  const totalPages = Math.ceil(sortedLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLogs = sortedLogs.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [actionFilter, targetTypeFilter, dateFilter, searchUser, sortField, sortDirection]);

  // Stats
  const stats = {
    total: logs.length,
    creates: logs.filter(l => l.action.toLowerCase().includes('create')).length,
    updates: logs.filter(l => l.action.toLowerCase().includes('update')).length,
    deletes: logs.filter(l => l.action.toLowerCase().includes('delete')).length,
  };

  return (
    <div className="min-h-screen">      
      <div className="max-w-7xl mx-auto p-3 sm:p-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2 sm:gap-3">
            <FileText className="w-6 h-6 sm:w-8 sm:h-8" />
            Audit Logs
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            บันทึกการทำงานทั้งหมดในระบบ
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="bg-white rounded-lg shadow p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">ทั้งหมด</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">สร้าง</p>
                <p className="text-xl sm:text-2xl font-bold text-green-600">{stats.creates}</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">แก้ไข</p>
                <p className="text-xl sm:text-2xl font-bold text-blue-600">{stats.updates}</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">ลบ</p>
                <p className="text-xl sm:text-2xl font-bold text-red-600">{stats.deletes}</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-red-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">ตัวกรอง</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Action Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                การดำเนินการ
              </label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {actions.map(action => (
                  <option key={action} value={action}>
                    {action === 'all' ? 'ทั้งหมด' : action}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Type Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                ประเภท
              </label>
              <select
                value={targetTypeFilter}
                onChange={(e) => setTargetTypeFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {targetTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'ทั้งหมด' : type}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                ช่วงเวลา
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1">1 วันที่แล้ว</option>
                <option value="7">7 วันที่แล้ว</option>
                <option value="30">30 วันที่แล้ว</option>
                <option value="90">90 วันที่แล้ว</option>
                <option value="all">ทั้งหมด</option>
              </select>
            </div>

            {/* User Search */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                ค้นหาผู้ใช้
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  placeholder="UID"
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSearch}
                  className="px-3 sm:px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                >
                  ค้นหา
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        {!loading && logs.length > 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <p className="text-sm text-gray-600">
              แสดง <span className="font-bold text-gray-900">{startIndex + 1}</span> ถึง{' '}
              <span className="font-bold text-gray-900">{Math.min(endIndex, sortedLogs.length)}</span>{' '}
              จากทั้งหมด <span className="font-bold text-gray-900">{sortedLogs.length}</span> รายการ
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
        )}

        {/* Logs Table/Cards */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">
              กำลังโหลด...
            </div>
          ) : logs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              ไม่พบบันทึก
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th 
                        onClick={() => handleSort('timestamp')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                      >
                        <div className="flex items-center gap-2">
                          <span>เวลา</span>
                          {sortField === 'timestamp' && (
                            <span className="text-blue-600">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('userName')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                      >
                        <div className="flex items-center gap-2">
                          <span>ผู้ใช้</span>
                          {sortField === 'userName' && (
                            <span className="text-blue-600">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('action')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                      >
                        <div className="flex items-center gap-2">
                          <span>การดำเนินการ</span>
                          {sortField === 'action' && (
                            <span className="text-blue-600">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleSort('targetType')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                      >
                        <div className="flex items-center gap-2">
                          <span>ประเภท</span>
                          {sortField === 'targetType' && (
                            <span className="text-blue-600">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        เป้าหมาย
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        รายละเอียด
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            {formatDate(log.timestamp)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <div>
                              <div className="text-gray-900 font-medium">
                                {log.userName || `User-${log.userId?.substring(0, 6)}`}
                              </div>
                              <div className="text-xs text-gray-500">
                                {log.userId?.substring(0, 12)}...
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.targetType}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {log.targetId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {log.details || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-gray-200">
                {paginatedLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-gray-50">
                    {/* Header: Time & Action */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                        <span className="text-xs">{formatDate(log.timestamp)}</span>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </div>

                    {/* User Info */}
                    <div className="flex items-start gap-2 mb-3">
                      <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-900 font-medium truncate">
                          {log.userName || `User-${log.userId?.substring(0, 6)}`}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {log.userId?.substring(0, 12)}...
                        </div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="space-y-2 text-sm">
                      <div className="flex">
                        <span className="text-gray-500 w-20 shrink-0">ประเภท:</span>
                        <span className="text-gray-900 font-medium">{log.targetType}</span>
                      </div>
                      <div className="flex">
                        <span className="text-gray-500 w-20 shrink-0">เป้าหมาย:</span>
                        <span className="text-gray-600 text-xs break-all">{log.targetId}</span>
                      </div>
                      {log.details && (
                        <div className="flex">
                          <span className="text-gray-500 w-20 shrink-0">รายละเอียด:</span>
                          <span className="text-gray-600 text-xs wrap-break-word">{log.details}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Pagination Controls */}
        {!loading && sortedLogs.length > 0 && totalPages > 1 && (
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
      </div>
    </div>
  );
}
