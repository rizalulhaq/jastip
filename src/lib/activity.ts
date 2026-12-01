import { getDb } from '@/lib/db';

export function logActivity(action: string, description: string, adminUser: string = 'admin') {
  try {
    const db = getDb();
    db.prepare(
      "INSERT INTO activity_log (action, description, admin_user) VALUES (?, ?, ?)"
    ).run(action, description, adminUser);
  } catch (error) {
    console.error('Gagal log aktivitas:', error);
  }
}
