export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">Hubungi Kami</h1>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-lg mb-2">WhatsApp</h3>
              <p className="text-gray-600">08123456789</p>
              <p className="text-sm text-gray-500">Klik untuk chat langsung</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Lokasi</h3>
              <p className="text-gray-600">UPN Veteran Jawa Timur</p>
              <p className="text-gray-600">Jl. Raya Rungkut Madya, Gn. Anyar, Surabaya</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Jam Operasional</h3>
              <p className="text-gray-600">Senin - Minggu</p>
              <p className="text-gray-600">10:00 - 21:00 WIB</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Email</h3>
              <p className="text-gray-600">hello@jasprek.my.id</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
