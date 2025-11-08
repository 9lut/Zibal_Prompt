'use client';

import { Search, CheckCircle, Rocket } from "lucide-react";

export default function howtouse() {
      return (
            <section>
                  {/* How It Works */}
                  <div className="bg-white rounded-3xl p-8 md:p-12 mb-16">
                        <h3 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
                              เริ่มต้นใช้งาน<span className="bg-linear-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent">ใน 3 ขั้นตอน</span>
                        </h3>

                        <div className="grid md:grid-cols-3 gap-8">
                              {/* Step 1 */}
                              <div className="relative text-center">
                                    <div className="w-16 h-16 bg-linear-to-r from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                                          <span className="text-3xl font-bold text-white">1</span>
                                    </div>
                                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                                <Search className="w-6 h-6 text-blue-600" />
                                          </div>
                                          <h4 className="text-xl font-bold text-gray-900 mb-2">ค้นหา Prompt</h4>
                                          <p className="text-gray-600">
                                                เลือกหมวดหมู่หรือค้นหา Prompt ที่ต้องการ
                                          </p>
                                    </div>
                              </div>

                              {/* Step 2 */}
                              <div className="relative text-center">
                                    <div className="w-16 h-16 bg-linear-to-r from-sky-600 to-sky-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                                          <span className="text-3xl font-bold text-white">2</span>
                                    </div>
                                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                                          <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                                <CheckCircle className="w-6 h-6 text-sky-600" />
                                          </div>
                                          <h4 className="text-xl font-bold text-gray-900 mb-2">เลือกและ Copy</h4>
                                          <p className="text-gray-600">
                                                คลิกปุ่ม Copy เพื่อคัดลอก Prompt
                                          </p>
                                    </div>
                              </div>

                              {/* Step 3 */}
                              <div className="relative text-center">
                                    <div className="w-16 h-16 bg-linear-to-r from-sky-600 to-sky-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                                          <span className="text-3xl font-bold text-white">3</span>
                                    </div>
                                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                                          <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                                <Rocket className="w-6 h-6 text-sky-600" />
                                          </div>
                                          <h4 className="text-xl font-bold text-gray-900 mb-2">นำไปใช้งาน</h4>
                                          <p className="text-gray-600">
                                                นำ Prompt ไปใช้กับ AI ที่คุณชอบ
                                          </p>
                                    </div>
                              </div>
                        </div>
                  </div>
            </section>
      );
}
