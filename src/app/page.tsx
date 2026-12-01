import Link from 'next/link';
import Marquee from '@/components/ui/Marquee';
import SectionHead from '@/components/ui/SectionHead';
import PopularSection from '@/components/home/PopularSection';
import RatingSection from '@/components/home/RatingSection';
import TestimoniSection from '@/components/home/TestimoniSection';
import Reveal from '@/components/ui/Reveal';

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <Reveal delay={0}>
        <section className="bg-white dark:bg-gray-950">
          <div className="max-w-6xl mx-auto px-4 pt-12 pb-14 sm:pt-20 sm:pb-20">
            <p className="eyebrow text-primary mb-6 flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              JASPREK — Jasa Titip Geprek Online
            </p>
            <h1 className="display-xl text-[clamp(2.75rem,11vw,7.5rem)] text-secondary dark:text-white">
              JASPREK:
              <br />
              <span className="text-primary">Geprek Cepat & Murah</span>
            </h1>

            <div className="hairline mt-10 grid gap-8 pt-10 md:grid-cols-2 md:items-center">
              <div className="order-2 md:order-1">
                <p className="max-w-xl text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                  Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur.
                  Praktis, cepat, dan aman.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/menu" className="btn btn-solid btn-arrow w-full sm:w-auto">
                    Pesan Sekarang
                  </Link>
                  <Link href="/riwayat" className="btn btn-outline w-full sm:w-auto">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Riwayat Pesanan
                  </Link>
                </div>
              </div>
              <div className="group order-1 overflow-hidden md:order-2">
                <img
                  src="/og-image.png"
                  alt="JASPREK — jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur"
                  width={1200}
                  height={630}
                  className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      <Marquee
        items={['PESAN TANPA ANTRI', 'TINGGAL SCAN QRIS', 'DIANTAR KE KAMU', 'UPN VETERAN JAWA TIMUR']}
      />

      {/* KEUNGGULAN */}
      <Reveal delay={1}>
        <section className="py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4">
            <SectionHead label="Keunggulan" title="Kenapa pilih Jasprek?" />

            <div className="mt-10 grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-3">
              <Reveal delay={1} className="card-lift">
                <div className="hairline pt-6">
                  <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <h3 className="title-lg mt-5 text-xl sm:text-2xl">2 Pilihan Warung</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Geprek Bu Choy & Geprek Bu Rara</p>
                </div>
              </Reveal>
              <Reveal delay={2} className="card-lift">
                <div className="hairline pt-6">
                  <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 className="title-lg mt-5 text-xl sm:text-2xl">Cepat & Praktis</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Pesan via website, geprek diantar</p>
                </div>
              </Reveal>
              <Reveal delay={3} className="card-lift">
                <div className="hairline pt-6">
                  <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599 1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="title-lg mt-5 text-xl sm:text-2xl">Harga Terjangkau</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Makin rame, makin hemat jasanya</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </Reveal>

      {/* RATING PUBLIK */}
      <Reveal delay={2}>
        <RatingSection />
      </Reveal>

      {/* CARA ORDER */}
      <Reveal delay={3}>
        <section className="py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4">
            <SectionHead label="Langkah Pemesanan" title="Cara Order" />

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              <Reveal delay={1} className="card-lift">
                <div className="hairline pt-6">
                  <div className="index-num text-5xl sm:text-6xl">01</div>
                  <h3 className="title-lg mt-4 text-lg sm:text-xl">Pilih Menu</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Pilih geprek favorit dari Bu Choy atau Bu Rara</p>
                </div>
              </Reveal>
              <Reveal delay={2} className="card-lift">
                <div className="hairline pt-6">
                  <div className="index-num text-5xl sm:text-6xl">02</div>
                  <h3 className="title-lg mt-4 text-lg sm:text-xl">Bayar QRIS</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Bayar otomatis via QRIS, langsung diverifikasi</p>
                </div>
              </Reveal>
              <Reveal delay={3} className="card-lift">
                <div className="hairline pt-6">
                  <div className="index-num text-5xl sm:text-6xl">03</div>
                  <h3 className="title-lg mt-4 text-lg sm:text-xl">Lacak Pesanan</h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 sm:text-base">Pantau status pesanan via search bar</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </Reveal>

      {/* TESTIMONI */}
      <Reveal delay={4}>
        <TestimoniSection />
      </Reveal>

      <Marquee
        inverted
        items={['MENU ANDALAN', 'GEPREK BU CHOY', 'GEPREK BU RARA', 'UPN VETERAN JAWA TIMUR']}
      />

      {/* MENU FAVORIT */}
      <Reveal delay={5}>
        <PopularSection />
      </Reveal>
    </div>
  );
}