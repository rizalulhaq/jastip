import type { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  title: 'Hubungi Kami',
  description:
    'Hubungi admin JASPREK via WhatsApp untuk pemesanan, kerja sama, atau pertanyaan lainnya. Melayani UPN Veteran Jawa Timur.',
};

export default function ContactPage() {
  return <ContactClient />;
}
