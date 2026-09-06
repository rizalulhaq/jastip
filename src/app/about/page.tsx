export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">Tentang JASPREK</h1>

        <div className="space-y-6">
          <p className="text-gray-600 text-lg">
            <strong>JASPREK</strong> adalah jasa titip geprek online yang hadir untuk mahasiswa UPN Veteran Jawa Timur.
            Kami memudahkan kamu untuk memesan geprek favorit tanpa perlu antre.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">Visi</h2>
          <p className="text-gray-600">
            Menjadi solusi praktis bagi mahasiswa UPN Veteran Jawa Timur untuk mendapatkan geprek enak dengan cepat dan mudah.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">Mitra Warung</h2>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg">Geprek Bu Choy</h3>
              <p className="text-gray-600">Geprek legendaris dengan sambal bawang yang menggugah selera.</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg">Geprek Bu Rara</h3>
              <p className="text-gray-600">Geprek dengan berbagai varian sambal, termasuk sambal matah.</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mt-8 mb-4">Cara Kerja</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Pilih menu dari warung favorit kamu</li>
            <li>Bayar via QRIS (otomatis diverifikasi)</li>
            <li>Kami belikan dan antarkan geprek pesanan kamu</li>
            <li>Pantau status pesanan real-time</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
