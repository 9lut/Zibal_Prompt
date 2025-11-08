'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Copy,
  Heart,
  ArrowRight
} from 'lucide-react';

interface DashboardStats {
  totalPrompts: number;
  pendingPrompts: number;
  approvedPrompts: number;
  rejectedPrompts: number;
  totalUsers: number;
  totalViews: number;
  totalCopies: number;
  totalBookmarks: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPrompts: 0,
    pendingPrompts: 0,
    approvedPrompts: 0,
    rejectedPrompts: 0,
    totalUsers: 0,
    totalViews: 0,
    totalCopies: 0,
    totalBookmarks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Fetch prompts from API (same as landing page)
      const promptsRes = await fetch('/api/prompts');
      const promptsData = await promptsRes.json();
      
      console.log('Fetched prompts from API:', promptsData);

      // Fetch users from API
      const usersRes = await fetch('/api/admin/users');
      const usersData = await usersRes.json();
      
      console.log('Fetched users from API:', usersData);

      if (Array.isArray(promptsData)) {
        // Calculate stats like landing page
        interface PromptStats {
          status?: string;
          stats?: {
            views?: number;
            copies?: number;
            bookmarks?: number;
          };
        }
        const prompts = promptsData as PromptStats[];
        const totalPrompts = prompts.length;
        const pendingPrompts = prompts.filter(p => p.status === 'pending').length;
        const approvedPrompts = prompts.filter(p => p.status === 'published').length;
        const rejectedPrompts = prompts.filter(p => p.status === 'rejected').length;
        
        const totalViews = prompts.reduce((sum, p) => sum + (p.stats?.views || 0), 0);
        const totalCopies = prompts.reduce((sum, p) => sum + (p.stats?.copies || 0), 0);
        const totalBookmarks = prompts.reduce((sum, p) => sum + (p.stats?.bookmarks || 0), 0);

        // Calculate user stats like users page
        const totalUsers = Array.isArray(usersData) ? usersData.length : 0;

        setStats({
          totalPrompts,
          pendingPrompts,
          approvedPrompts,
          rejectedPrompts,
          totalUsers,
          totalViews,
          totalCopies,
          totalBookmarks,
        });

        console.log('Stats calculated:', {
          totalPrompts,
          pendingPrompts,
          approvedPrompts,
          rejectedPrompts,
          totalUsers,
          totalViews,
          totalCopies,
          totalBookmarks
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'รอตรวจสอบ',
      value: stats.pendingPrompts,
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
      link: '/admin/prompts?filter=pending',
    },
    {
      title: 'เผยแพร่แล้ว',
      value: stats.approvedPrompts,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      link: '/admin/prompts?filter=published',
    },
    {
      title: 'ปฏิเสธ',
      value: stats.rejectedPrompts,
      icon: XCircle,
      color: 'from-red-500 to-rose-500',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
      link: '/admin/prompts?filter=rejected',
    },
    {
      title: 'ผู้ใช้ทั้งหมด',
      value: stats.totalUsers,
      icon: Users,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      link: '/admin/users',
    },
  ];

  const activityStats = [
    {
      title: 'การเข้าชม',
      value: stats.totalViews.toLocaleString(),
      icon: Eye,
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
    },
    {
      title: 'การคัดลอก',
      value: stats.totalCopies.toLocaleString(),
      icon: Copy,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
    },
    {
      title: 'บุ๊กมาร์ก',
      value: stats.totalBookmarks.toLocaleString(),
      icon: Heart,
      color: 'text-sky-600',
      bgColor: 'bg-sky-50',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-linear-to-r from-blue-600 to-sky-600 rounded-2xl flex items-center justify-center">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">ภาพรวมของระบบ Zibal Prompt</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {/* Loading skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statsCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.title}
                  href={stat.link}
                  className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">{stat.title}</h3>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </Link>
              );
            })}
          </div>

          {/* Activity Stats */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">สถิติกิจกรรม</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activityStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.title}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">การจัดการ</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link
                href="/admin/prompts"
                className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                      จัดการ Prompts
                    </h3>
                    <p className="text-sm text-gray-600">
                      อนุมัติ ปฏิเสธ หรือแก้ไข Prompts จากสมาชิก
                    </p>
                    <div className="mt-3 flex items-center text-sm text-blue-600 font-medium">
                      <span>ดูทั้งหมด {stats.totalPrompts} Prompts</span>
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/admin/users"
                className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-sky-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-sky-600 transition-colors">
                      จัดการผู้ใช้
                    </h3>
                    <p className="text-sm text-gray-600">
                      แก้ไขบทบาทและสถานะของผู้ใช้ในระบบ
                    </p>
                    <div className="mt-3 flex items-center text-sm text-sky-600 font-medium">
                      <span>ดูทั้งหมด {stats.totalUsers} ผู้ใช้</span>
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* System Overview */}
          <div className="bg-linear-to-br from-blue-50 via-sky-50 to-sky-50 rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">สถิติรวม</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Prompts ทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPrompts}</p>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">การดูทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalViews.toLocaleString()}</p>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">การคัดลอก</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalCopies.toLocaleString()}</p>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">บุ๊กมาร์ก</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBookmarks.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
