'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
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

  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <h1 className="text-3xl font-bold mb-8">Pengaturan</h1>

          <div className="max-w-xl space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h2 className="font-bold text-lg mb-4">Toko</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Toko</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Toko</label>
                  <textarea
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                    rows={2}
                    placeholder="Jl. Raya Sukolilo, Surabaya"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h2 className="font-bold text-lg mb-4">Admin</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">No. HP Admin (WhatsApp)</label>
                  <input
                    type="text"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                    placeholder="08123456789"
                  />
                  <p className="text-xs text-gray-400 mt-1">Untuk notifikasi pesanan masuk</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password Admin</label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                  />
                  <p className="text-xs text-gray-400 mt-1">Default: admin</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleSave}
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
            >
              Simpan Pengaturan
            </button>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
