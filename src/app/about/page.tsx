import type { Metadata } from 'next';
import Reveal from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description:
    'Mengenal JASPREK, jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur: visi, mitra warung, dan cara kerjanya.',
};

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <div className="max-w-3xl">
        {/* Hero */}
        <Reveal>
          <p className="eyebrow flex items-center gap-2 text-primary">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
            Tentang Kami
          </p>
          <h1 className="display-xl mt-6 text-[clamp(2.5rem,10vw,6rem)] text-secondary dark:text-white">
            Tentang <span className="text-primary">JASPREK</span>
          </h1>
        </Reveal>

        <Reveal delay={1}>
          <p className="hairline mt-10 max-w-2xl pt-8 text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:text-lg">
            <strong className="font-semibold text-secondary dark:text-white">JASPREK</strong> adalah
            jasa titip geprek online yang hadir untuk mahasiswa UPN Veteran Jawa Timur. Kami
            memudahkan kamu untuk memesan geprek favorit tanpa perlu antre.
          </p>
        </Reveal>

        {/* Visi */}
        <Reveal delay={1}>
          <section className="hairline mt-12 pt-8">
            <p className="eyebrow text-primary">Visi</p>
            <h2 className="title-lg mt-4 text-2xl text-secondary dark:text-white sm:text-3xl">
              Visi Kami
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-gray-300">
              Menjadi solusi praktis bagi mahasiswa UPN Veteran Jawa Timur untuk mendapatkan geprek
              enak dengan cepat dan mudah.
            </p>
          </section>
        </Reveal>

        {/* Mitra Warung */}
        <Reveal delay={2}>
          <section className="hairline mt-12 pt-8">
            <p className="eyebrow text-primary">Mitra</p>
            <h2 className="title-lg mt-4 text-2xl text-secondary dark:text-white sm:text-3xl">
              Mitra Warung
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div className="hairline pt-5">
                <h3 className="title-lg text-lg text-secondary dark:text-white">Geprek Bu Choy</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:text-base">
                  Geprek legendaris dengan sambal bawang yang menggugah selera.
                </p>
              </div>
              <div className="hairline pt-5">
                <h3 className="title-lg text-lg text-secondary dark:text-white">Geprek Bu Rara</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:text-base">
                  Geprek dengan berbagai varian sambal, termasuk sambal matah.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Cara Kerja */}
        <Reveal delay={3}>
          <section className="hairline mt-12 pt-8">
            <p className="eyebrow text-primary">Langkah</p>
            <h2 className="title-lg mt-4 text-2xl text-secondary dark:text-white sm:text-3xl">
              Cara Kerja
            </h2>
            <ol className="mt-8">
              <li className="hairline flex items-baseline gap-5 py-5">
                <span className="index-num display-lg shrink-0 text-3xl">1</span>
                <span className="text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                  Pilih menu dari warung favorit kamu
                </span>
              </li>
              <li className="hairline flex items-baseline gap-5 py-5">
                <span className="index-num display-lg shrink-0 text-3xl">2</span>
                <span className="text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                  Bayar via QRIS (otomatis diverifikasi)
                </span>
              </li>
              <li className="hairline flex items-baseline gap-5 py-5">
                <span className="index-num display-lg shrink-0 text-3xl">3</span>
                <span className="text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                  Kami belikan dan antarkan geprek pesanan kamu
                </span>
              </li>
              <li className="hairline flex items-baseline gap-5 py-5">
                <span className="index-num display-lg shrink-0 text-3xl">4</span>
                <span className="text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                  Pantau status pesanan real-time
                </span>
              </li>
            </ol>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
