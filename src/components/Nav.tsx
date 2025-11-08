'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import LoginButton from '@/components/LoginButton';
import Image from 'next/image';
import {
      Home,
      Bookmark,
      FileText,
      Shield,
      Menu,
      X,
      User as UserIcon,
      LogOut,
      ChevronDown
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function Nav() {
      const { user, userData } = useAuth();
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
      const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
      const dropdownRef = useRef<HTMLDivElement>(null);

      // Close dropdown when clicking outside
      useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                  if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                        setProfileDropdownOpen(false);
                  }
            };

            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
      }, []);

      const handleSignOut = async () => {
            try {
                  await firebaseSignOut(auth);
                  setProfileDropdownOpen(false);
            } catch (error) {
                  console.error('Sign out error:', error);
            }
      };

      return (
            <nav className="bg-white/90 border-b border-gray-200 sticky top-0 z-50 backdrop-blur-md shadow-sm">
                  <div className="container mx-auto px-4">
                        <div className="flex justify-between items-center h-16">
                              {/* Logo */}
                              <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                                    <div className="p-2">
                                          {/* <Sparkles className="w-5 h-5 text-white" /> */}
                                          <Image
                                                src="/LOGO.png"
                                                alt="Zibal_Prompt_Logo"
                                                width={32}
                                                height={32}
                                          />
                                    </div>
                                    <span className="font-bold text-xl bg-linear-to-r from-sky-600 to-sky-400 bg-clip-text text-transparent">
                                          Zibal Prompt
                                    </span>
                              </Link>

                              {/* Desktop Menu */}
                              <div className="hidden md:flex items-center gap-6">
                                    {/* <Link
                                          href="/"
                                          className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                                    >
                                          <Home className="w-4 h-4" />
                                          หน้าแรก
                                    </Link> */}

                                    {user && (
                                          <>
                                                <Link
                                                      href="/prompts"
                                                      className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                                                >
                                                      <Bookmark className="w-4 h-4" />
                                                      เลือกใช้งาน Prompt
                                                </Link>
                                                <Link
                                                      href="/how-to-use"
                                                      className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
                                                >
                                                      <Bookmark className="w-4 h-4" />
                                                      วิธีการใช้งาน
                                                </Link>

                                                {/* Profile Dropdown */}
                                                <div className="relative" ref={dropdownRef}>
                                                      <button
                                                            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                                            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                                                      >
                                                            {user.photoURL ? (
                                                                  <Image
                                                                        src={user.photoURL}
                                                                        alt={user.displayName || 'User'}
                                                                        width={32}
                                                                        height={32}
                                                                        className="rounded-full ring-2 ring-gray-200"
                                                                  />
                                                            ) : (
                                                                  <div className="w-8 h-8 rounded-full bg-linear-to-r from-blue-600 to-sky-600 flex items-center justify-center text-white text-sm font-bold">
                                                                        {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
                                                                  </div>
                                                            )}
                                                            <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                                                      </button>

                                                      {/* Dropdown Menu */}
                                                      {profileDropdownOpen && (
                                                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                                                                  <div className="px-4 py-3 border-b border-gray-100">
                                                                        <p className="font-semibold text-gray-900">{user.displayName}</p>
                                                                        <p className="text-sm text-gray-500 truncate">{user.email}</p>
                                                                  </div>

                                                                  <Link
                                                                        href="/profile"
                                                                        onClick={() => setProfileDropdownOpen(false)}
                                                                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                                                                  >
                                                                        <UserIcon className="w-4 h-4" />
                                                                        <span>โปรไฟล์ของฉัน</span>
                                                                  </Link>
                                                                  <Link
                                                                        onClick={() => setProfileDropdownOpen(false)}
                                                                        className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                                                                        href="/bookmarks"
                                                                  >
                                                                        <Bookmark className="w-4 h-4" />
                                                                        <span>บุ๊กมาร์กของฉัน</span>
                                                                  </Link>
                                                                  {userData && ['staff', 'admin'].includes(userData.role) && (
                                                                        <Link
                                                                              href="/staff/my-prompts"
                                                                              className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                                                                        >
                                                                              <FileText className="w-4 h-4" />
                                                                              <span>Prompts ของฉัน</span>
                                                                        </Link>
                                                                  )}

                                                                  {userData && userData.role === 'admin' && (
                                                                        <Link
                                                                              href="/admin"
                                                                              className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                                                                        >
                                                                              <Shield className="w-4 h-4" />
                                                                              <span>แผงควบคุม Admin</span>
                                                                        </Link>
                                                                  )}

                                                                  <button
                                                                        onClick={handleSignOut}
                                                                        className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                                                                  >
                                                                        <LogOut className="w-4 h-4" />
                                                                        <span>ออกจากระบบ</span>
                                                                  </button>
                                                            </div>
                                                      )}
                                                </div>
                                          </>
                                    )}

                                    {!user && <LoginButton />}
                              </div>

                              {/* Mobile Menu Button */}
                              <button
                                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                    className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                    aria-label="Toggle menu"
                              >
                                    {mobileMenuOpen ? (
                                          <X className="w-6 h-6 text-gray-700" />
                                    ) : (
                                          <Menu className="w-6 h-6 text-gray-700" />
                                    )}
                              </button>
                        </div>

                        {/* Mobile Menu */}
                        {mobileMenuOpen && (
                              <div className="md:hidden pb-4 border-t border-gray-200 animate-in slide-in-from-top duration-200">
                                    <div className="flex flex-col gap-1 pt-2">
                                          <Link
                                                href="/"
                                                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                                onClick={() => setMobileMenuOpen(false)}
                                          >
                                                <Home className="w-5 h-5" />
                                                <span className="font-medium">หน้าแรก</span>
                                          </Link>

                                          {user ? (
                                                <>
                                                      <Link
                                                            href="/bookmarks"
                                                            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                                            onClick={() => setMobileMenuOpen(false)}
                                                      >
                                                            <Bookmark className="w-5 h-5" />
                                                            <span className="font-medium">บุ๊กมาร์ก</span>
                                                      </Link>

                                                      {userData && ['staff', 'admin'].includes(userData.role) && (
                                                            <Link
                                                                  href="/staff/my-prompts"
                                                                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                                                  onClick={() => setMobileMenuOpen(false)}
                                                            >
                                                                  <FileText className="w-5 h-5" />
                                                                  <span className="font-medium">Prompts ของฉัน</span>
                                                            </Link>
                                                      )}

                                                      {userData && userData.role === 'admin' && (
                                                            <Link
                                                                  href="/admin/prompts"
                                                                  className="flex items-center gap-3 mx-2 px-4 py-3 bg-linear-to-r from-blue-600 to-sky-600 text-white rounded-xl hover:shadow-lg transition-all"
                                                                  onClick={() => setMobileMenuOpen(false)}
                                                            >
                                                                  <Shield className="w-5 h-5" />
                                                                  <span className="font-semibold">Admin Panel</span>
                                                            </Link>
                                                      )}

                                                      <div className="h-px bg-gray-200 my-2"></div>

                                                      <Link
                                                            href="/profile"
                                                            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors"
                                                            onClick={() => setMobileMenuOpen(false)}
                                                      >
                                                            {user.photoURL ? (
                                                                  <Image
                                                                        src={user.photoURL}
                                                                        alt={user.displayName || 'User'}
                                                                        width={40}
                                                                        height={40}
                                                                        className="rounded-full ring-2 ring-blue-200"
                                                                  />
                                                            ) : (
                                                                  <div className="w-10 h-10 rounded-full bg-linear-to-r from-blue-600 to-sky-600 flex items-center justify-center text-white font-bold">
                                                                        {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
                                                                  </div>
                                                            )}
                                                            <div className="flex-1">
                                                                  <p className="font-semibold text-gray-900">{user.displayName}</p>
                                                                  <p className="text-sm text-gray-500">ดูโปรไฟล์</p>
                                                            </div>
                                                            <UserIcon className="w-5 h-5 text-gray-400" />
                                                      </Link>

                                                      <div className="px-4 pt-2">
                                                            <LoginButton />
                                                      </div>
                                                </>
                                          ) : (
                                                <div className="px-4 pt-2">
                                                      <LoginButton />
                                                </div>
                                          )}
                                    </div>
                              </div>
                        )}
                  </div>
            </nav>
      );
}

