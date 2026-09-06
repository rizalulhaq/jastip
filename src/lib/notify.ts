import axios from 'axios';

export async function sendWhatsappNotification(
  orderId: string,
  customerName: string,
  customerPhone: string,
  status: string
): Promise<boolean> {
  try {
    const statusMessages: Record<string, string> = {
      diterima: '✅ Pesanan kamu sudah diterima dan sedang diproses!',
      dimasak: '🍳 Pesanan kamu sedang dimasak, sebentar ya!',
      diantar: '🛵 Pesanan kamu sedang dalam perjalanan!',
      selesai: '✅ Pesanan kamu sudah selesai! Selamat menikmati!',
      dibatalkan: '❌ Pesanan kamu dibatalkan.',
    };

    const message = `Halo ${customerName}! 👋\n\nOrder ID: ${orderId}\n${statusMessages[status] || 'Status pesanan diperbarui.'}\n\nTerima kasih sudah pesan di JASPREK! 🔥`;

    await axios.post(
      'https://api.fonnte.com/send',
      {
        target: customerPhone,
        message,
      },
      {
        headers: {
          Authorization: process.env.WHATSAPP_API_KEY,
        },
      }
    );

    return true;
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
    return false;
  }
}
