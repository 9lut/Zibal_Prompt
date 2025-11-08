'use client';

import { Sparkles, Clock, Eye, Copy, Target } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
      return (
            <footer className="bg-gray-900 text-white py-12 mt-20">
                  <div className="container mx-auto px-4">
                        <div className="grid md:grid-cols-3 gap-8">
                              {/* Brand & Logo */}
                              <div>
                                    <div className="flex items-center gap-3 mb-4">
                                          <Image 
                                                src="/LOGO.png" 
                                                alt="Zibal Prompt Logo" 
                                                width={40} 
                                                height={40}
                                                className="rounded-lg"
                                          />
                                          <span className="font-bold text-xl">Zibal Prompt</span>
                                    </div>
                                    <p className="text-gray-400 leading-relaxed mb-4">
                                          แพลตฟอร์มรวม Prompt คุณภาพสูงสำหรับทุกอาชีพ<br />
                                          ช่วยให้คุณทำงานกับ AI ได้อย่างมีประสิทธิภาพ
                                    </p>
                                    <div className="flex items-center gap-2 text-gray-400">
                                          <Clock className="w-4 h-4" />
                                          <span className="text-sm">© 2025 Zibal Prompt</span>
                                    </div>
                              </div>

                              {/* Quick Links */}
                              <div>
                                    <h3 className="font-bold text-lg mb-4">เมนู</h3>
                                    <ul className="space-y-2">
                                          <li>
                                                <Link href="/" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
                                                      <span>→</span>
                                                      <span>หน้าแรก</span>
                                                </Link>
                                          </li>
                                          <li>
                                                <Link href="/prompts" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
                                                      <span>→</span>
                                                      <span>Prompts</span>
                                                </Link>
                                          </li>
                                          <li>
                                                <Link href="/bookmarks" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
                                                      <span>→</span>
                                                      <span>บุ๊กมาร์ก</span>
                                                </Link>
                                          </li>
                                          <li>
                                                <Link href="/how-to-use" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
                                                      <span>→</span>
                                                      <span>วิธีใช้งาน</span>
                                                </Link>
                                          </li>
                                    </ul>
                              </div>

                              {/* Contact & Info */}
                              <div>
                                    <h3 className="font-bold text-lg mb-4">เกี่ยวกับ</h3>
                                    <ul className="space-y-2 text-gray-400">
                                          <li className="flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-blue-400" />
                                                <span>Prompt คุณภาพสูง</span>
                                          </li>
                                          <li className="flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-green-400" />
                                                <span>ใช้งานง่าย</span>
                                          </li>
                                          <li className="flex items-center gap-2">
                                                <Copy className="w-4 h-4 text-sky-400" />
                                                <span>Copy ได้ทันที</span>
                                          </li>
                                          <li className="flex items-center gap-2">
                                                <Target className="w-4 h-4 text-sky-400" />
                                                <span>หลากหลายหมวดหมู่</span>
                                          </li>
                                    </ul>
                              </div>
                        </div>

                        {/* Bottom Bar */}
                        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
                              <p>Made with ❤️ for Thai AI Community | All rights reserved.</p>
                        </div>
                  </div>
            </footer>
      );
}
