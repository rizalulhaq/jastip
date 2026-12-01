export interface MenuItem {
  id: string;
  warung: string;
  nama: string;
  deskripsi: string;
  harga: number;
  foto?: string;
  kategori: string;
  tersedia: boolean;
  levelPedas: number;
}

export interface Warung {
  id: string;
  nama: string;
  slug: string;
  alamat: string;
  noHP: string;
  jamBuka: string;
  foto?: string;
  deskripsi: string;
}

export interface CartItem {
  menuId: string;
  nama: string;
  harga: number;
  qty: number;
  levelPedas: number;
  catatan?: string;
  warung: string;
}

export interface Order {
  id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  jasa_jasprek: number;
  ongkir: number;
  total: number;
  status: 'pending' | 'diterima' | 'dimasak' | 'diantar' | 'selesai' | 'dibatalkan';
  payment_status: 'pending' | 'paid' | 'failed';
  payment_method: string;
  payment_number?: string;
  warung?: string;
  admin_notes?: string;
  estimated_minutes?: number;
  voucher_kode?: string | null;
  diskon?: number;
  created_at: string;
  updated_at: string;
  paid_at?: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  description: string;
  admin_user: string;
  created_at: string;
}

export interface CustomerData {
  nama: string;
  noHP: string;
  alamat: string;
  catatan?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface Review {
  id: string;
  order_id: string;
  rating: number;
  comment?: string;
  customer_name: string;
  customer_phone: string;
  created_at: string;
}
