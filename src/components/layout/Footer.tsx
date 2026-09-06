import Link from 'next/link';

export default function Footer() {
  const adminPhone = process.env.NEXT_PUBLIC_ADMIN_PHONE || '628123456789';

  return (
    <footer className="bg-secondary text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent">JASPREK</h3>
            <p className="text-gray-400">Geprek-in aja, biar beres!</p>
            <p className="text-gray-400 mt-2">Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Menu</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/menu" className="hover:text-accent transition">Pesan Geprek</Link></li>
              <li><Link href="/lacak" className="hover:text-accent transition">Lacak Pesanan</Link></li>
              <li><Link href="/about" className="hover:text-accent transition">Tentang Kami</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Kontak</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href={`https://wa.me/${adminPhone}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition">
                  WhatsApp: {adminPhone}
                </a>
              </li>
              <li>UPN Veteran Jawa Timur</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-500">
          <p>&copy; 2026 JASPREK. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
