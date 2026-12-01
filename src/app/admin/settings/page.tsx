'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import { useToast } from '@/components/ui/Toast';

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [adminPass, setAdminPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [storeName, setStoreName] = useState('JASPREK');
  const [storeAddress, setStoreAddress] = useState('');

  useEffect(() => {
    const savedPhone = localStorage.getItem('admin-phone') || '';
    const savedPass = localStorage.getItem('admin-password') || 'admin';
    const savedName = localStorage.getItem('store-name') || 'JASPREK';
    const savedAddr = localStorage.getItem('store-address') || '';
    setAdminPhone(savedPhone);
    setNewPass(savedPass);
    setStoreName(savedName);
    setStoreAddress(savedAddr);
  }, []);

  function handleSave() {
    if (newPass.length < 4) {
      showToast('Password minimal 4 karakter', 'error');
      return;
    }
    localStorage.setItem('admin-password', newPass);
    localStorage.setItem('admin-phone', adminPhone);
    localStorage.setItem('store-name', storeName);
    localStorage.setItem('store-address', storeAddress);
    showToast('Pengaturan berhasil disimpan');
  }

  const inputClass =
    'w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none';

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Konfigurasi Sistem</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Pengaturan</h1>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="hairline mb-6" />
          </Reveal>

          <div className="max-w-xl space-y-6">
            <Reveal delay={1}>
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6 card-lift">
                <div className="hairline pt-3 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">Toko</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Nama Toko</label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Alamat Toko</label>
                    <textarea
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      className="w-full p-3 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none resize-none"
                      rows={2}
                      placeholder="Jl. Raya Sukolilo, Surabaya"
                    />
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={2}>
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6 card-lift">
                <div className="hairline pt-3 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">Admin</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">No. HP Admin (WhatsApp)</label>
                    <input
                      type="text"
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      className={inputClass}
                      placeholder="08123456789"
                    />
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Untuk notifikasi pesanan masuk</p>
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Password Admin</label>
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className={inputClass}
                    />
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Default: admin</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={3}>
              <button
                onClick={handleSave}
                className="btn btn-primary btn-arrow min-h-11 w-full sm:w-auto inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Simpan Pengaturan
              </button>
            </Reveal>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
