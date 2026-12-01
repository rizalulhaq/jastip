import type { Metadata } from 'next';
import MenuClient from './MenuClient';

export const metadata: Metadata = {
  title: 'Menu Geprek',
  description:
    'Pilih geprek favoritmu dari warung terbaik di sekitar UPN Veteran Jawa Timur. Ayam geprek, geprek keju, sambal matah, dan banyak lagi.',
};

export default function MenuPage() {
  return <MenuClient />;
}
