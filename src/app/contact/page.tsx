export default function ContactPage() {
  const adminPhone = process.env.NEXT_PUBLIC_ADMIN_PHONE || '628123456789';

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">Hubungi Kami</h1>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-lg mb-2">WhatsApp Admin</h3>
              <a
                href={`https://wa.me/${adminPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {adminPhone}
              </a>
              <p className="text-sm text-gray-500 mt-1">Klik untuk chat langsung</p>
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
          </div>
        </div>
      </div>
    </div>
  );
}
