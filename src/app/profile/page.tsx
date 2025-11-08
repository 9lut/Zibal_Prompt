'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Image from 'next/image';
import { User, Mail, Shield, Calendar, Save, Loader } from 'lucide-react';

export default function ProfilePage() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState(user?.displayName || '');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('คุณสมบัตินี้กำลังพัฒนา!', {
      icon: '🚧',
      style: {
        borderRadius: '12px',
        background: '#3b82f6',
        color: '#fff',
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 flex items-center justify-center">
        <Loader className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }
  
  if (!user) return null;

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-sky-50 py-12">
      
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">โปรไฟล์</h1>
          <p className="text-gray-600">จัดการข้อมูลส่วนตัวของคุณ</p>
        </div>

        <div className="grid gap-6">
          {/* Profile Card */}
          <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
            <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  width={120}
                  height={120}
                  className="rounded-full ring-4 ring-blue-100"
                />
              ) : (
                <div className="w-30 h-30 rounded-full bg-linear-to-r from-blue-600 to-sky-600 flex items-center justify-center text-white text-4xl font-bold">
                  {user.displayName?.charAt(0) || 'U'}
                </div>
              )}
              
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{user.displayName}</h2>
                <p className="text-gray-600 flex items-center gap-2 justify-center md:justify-start mb-3">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </p>
                {userData && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium ${
                    userData.role === 'admin' 
                      ? 'bg-sky-100 text-sky-700 ring-2 ring-sky-200' 
                      : userData.role === 'staff' 
                      ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-200' 
                      : 'bg-gray-100 text-gray-700 ring-2 ring-gray-200'
                  }">
                    <Shield className="w-4 h-4" />
                    <span className="capitalize">{userData.role}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Edit Form */}
            <form onSubmit={handleUpdate} className="space-y-6">
              <div>
                <label className="flex items-center gap-2 font-semibold text-gray-700 mb-2">
                  <User className="w-5 h-5" />
                  ชื่อแสดง
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="ชื่อของคุณ"
                />
              </div>

              <button
                type="submit"
                className="w-full md:w-auto flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105"
              >
                <Save className="w-5 h-5" />
                บันทึกการเปลี่ยนแปลง
              </button>
            </form>
          </div>

          {/* Account Info Card */}
          <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Shield className="w-6 h-6 text-blue-600" />
              ข้อมูลบัญชี
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-500 mb-1">User ID</p>
                  <p className="text-gray-900 font-mono text-sm break-all">{user.uid}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-500 mb-1">Provider</p>
                  <p className="text-gray-900">Google Authentication</p>
                </div>
              </div>

              {userData && (
                <>
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5 text-sky-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-500 mb-1">สถานะบัญชี</p>
                      <p className="text-gray-900 capitalize">{userData.status}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-500 mb-1">สมัครเมื่อ</p>
                      <p className="text-gray-900">
                        {new Date(userData.createdAt).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
