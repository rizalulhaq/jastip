import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-4">JASPREK</h1>
          <p className="text-2xl mb-6 font-medium">Geprek-in aja, biar beres!</p>
          <p className="text-lg mb-8 max-w-2xl mx-auto text-white/90">
            Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur.
            Praktis, cepat, dan aman.
          </p>
          <Link
            href="/menu"
            className="inline-block bg-accent text-secondary px-8 py-4 rounded-lg font-bold text-lg hover:bg-accent-dark transition"
          >
            Pesan Sekarang
          </Link>
        </div>
      </section>

      {/* KEUNGGULAN */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            Kenapa Pilih Jasprek?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-5xl mb-4">🍗</div>
              <h3 className="text-xl font-bold mb-2">2 Pilihan Warung</h3>
              <p className="text-gray-600">Geprek Bu Choy & Geprek Bu Rara</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Cepat & Praktis</h3>
              <p className="text-gray-600">Pesan via website, geprek diantar</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2">Harga Terjangkau</h3>
              <p className="text-gray-600">Makin rame, makin hemat jasanya</p>
            </div>
          </div>
        </div>
      </section>

      {/* CARA ORDER */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Cara Order</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">1</div>
              <h3 className="text-xl font-bold mb-2">Pilih Menu</h3>
              <p className="text-gray-600">Pilih geprek favorit dari Bu Choy atau Bu Rara</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">2</div>
              <h3 className="text-xl font-bold mb-2">Bayar QRIS</h3>
              <p className="text-gray-600">Bayar otomatis via QRIS, langsung diverifikasi</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">3</div>
              <h3 className="text-xl font-bold mb-2">Lacak Pesanan</h3>
              <p className="text-gray-600">Pantau status pesanan via search bar</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
