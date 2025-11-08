'use client';

import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/lib/auth';
import { LogIn, LogOut, Loader, Sparkles } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';

const provider = new GoogleAuthProvider();

export default function LoginButton() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);      
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      
      console.log('Sending login request to API...');
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      toast.success('เข้าสู่ระบบสำเร็จ!', {
        style: {
          borderRadius: '12px',
          background: 'linear-gradient(to right, #2563eb, #9333ea)',
          color: '#fff',
        },
      });
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('Login error:', error);
      toast.error('เข้าสู่ระบบไม่สำเร็จ: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
      toast.success('ออกจากระบบแล้ว', {
        style: {
          borderRadius: '12px',
        },
      });
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('เกิดข้อผิดพลาด');
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-md border border-gray-100">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
            {user.photoURL ? (
              <Image 
                src={user.photoURL} 
                alt={user.displayName || 'User'} 
                width={32}
                height={32}
                className="w-full h-full object-cover" 
              />
            ) : (
              <Sparkles className="w-4 h-4 text-gray-500" />
            )}
          </div>
          <span className="font-semibold text-gray-900">{user.displayName}</span>
        </div>
        
        <button
          onClick={handleLogout}
          disabled={loading}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition-all hover:shadow-lg disabled:opacity-50 font-semibold"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span className="hidden md:inline">กำลังออก...</span>
            </>
          ) : (
            <>
              <LogOut className="w-5 h-5" />
              <span className="hidden md:inline">ออกจากระบบ</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={login}
      disabled={loading}
      className="flex items-center gap-2 bg-linear-to-r from-blue-600 to-sky-600 text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-semibold"
    >
      {loading ? (
        <>
          <Loader className="w-5 h-5 animate-spin" />
          <span>กำลังเข้าสู่ระบบ...</span>
        </>
      ) : (
        <>
          <LogIn className="w-5 h-5" />
          <span>เข้าสู่ระบบด้วย Google</span>
        </>
      )}
    </button>
  );
}
