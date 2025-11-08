'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { 
  Home, 
  FileText, 
  Shield, 
  Users, 
  Menu,
  X,
  LogOut,
  ChevronLeft,
  CheckCircle,
  Tag,
  Activity
} from 'lucide-react';
import { useState } from 'react';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function NavbarAdmin() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { href: '/admin', icon: Home, label: 'หน้าหลัก', color: 'text-gray-400' },
    { href: '/admin/approve', icon: CheckCircle, label: 'อนุมัติ/ปฏิเสธ', color: 'text-green-400' },
    { href: '/admin/prompts', icon: FileText, label: 'จัดการ Prompts', color: 'text-blue-400' },
    { href: '/admin/categories', icon: Tag, label: 'จัดการหมวดหมู่', color: 'text-orange-400' },
    { href: '/admin/logs', icon: Activity, label: 'Audit Logs', color: 'text-yellow-400' },
    { href: '/admin/users', icon: Users, label: 'จัดการผู้ใช้', color: 'text-sky-400' },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-linear-to-r from-blue-600 to-sky-600 text-white p-3 z-50 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-bold text-base">Admin Panel</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 mt-[52px]"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed h-screen bg-gray-900 text-white z-50 transition-all duration-300 flex flex-col
        md:top-0 top-[52px]
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between">
            {sidebarOpen ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-linear-to-r from-blue-600 to-sky-600 rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm">Admin Panel</h2>
                    <p className="text-xs text-gray-400">Zibal Prompt</p>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="hidden md:block p-1 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setSidebarOpen(true)}
                className="hidden md:block mx-auto p-1 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-3 rounded-xl transition-all group
                  ${isActive 
                    ? 'bg-linear-to-r from-blue-600 to-sky-600 text-white shadow-lg' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : item.color}`} />
                {sidebarOpen && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Profile Section */}
        {user && (
          <div className="p-4 border-t border-gray-800">
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-800 transition-colors group"
            >
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName || 'Admin'}
                  width={40}
                  height={40}
                  className="rounded-full ring-2 ring-gray-700"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-linear-to-r from-blue-600 to-sky-600 flex items-center justify-center text-white font-bold">
                  {user.displayName?.charAt(0)?.toUpperCase() || 'A'}
                </div>
              )}
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-white truncate">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-gray-400 truncate">Admin</p>
                </div>
              )}
            </Link>

            {/* Logout Button */}
            <button
              onClick={() => firebaseSignOut(auth)}
              className={`
                mt-2 w-full flex items-center gap-3 px-3 py-3 rounded-xl 
                text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors
                ${!sidebarOpen && 'justify-center'}
              `}
            >
              <LogOut className="w-5 h-5" />
              {sidebarOpen && <span className="font-medium">ออกจากระบบ</span>}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
