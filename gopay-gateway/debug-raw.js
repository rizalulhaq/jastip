require('dotenv').config();
const axios = require('axios');
const sessionManager = require('./sessionManager');

const URL = 'https://api.gojekapi.com/merchant-analytics/v2/merchants/transactions';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

(async () => {
  const headers = await sessionManager.getValidHeaders(UA);
  if (!headers) { console.log('NO SESSION'); return; }
  const now = new Date();
  const res = await axios.get(URL, { headers, params: {
    from: 0, size: 5,
    statuses: 'SETTLEMENT,CAPTURE,REFUND,PARTIAL_REFUND',
    payment_types: 'QRIS,GOPAY,OFFLINE_CREDIT_CARD,OFFLINE_DEBIT_CARD,CREDIT_CARD',
    start_time: new Date(now.getTime() - 24 * 3600 * 1000).toISOString(),
    end_time: now.toISOString(),
    merchant_ids: process.env.GOPAY_MERCHANT_ID || ''
  }, timeout: 15000 });

  const raw = res.data;
  const txs = raw?.transactions || raw?.data?.transactions || [];
  console.log('jumlah transaksi:', txs.length);
  for (const tx of txs) {
    console.log('---');
    console.log('order_id      :', tx.order_id);
    console.log('gross_amount   :', JSON.stringify(tx.gross_amount));
    console.log('real_gross_amt :', JSON.stringify(tx.real_gross_amount));
    console.log('amount         :', JSON.stringify(tx.amount));
    console.log('status/time    :', tx.transaction_status, tx.transaction_time);
  }
  if (!txs.length) console.log('respon mentah:', JSON.stringify(raw).slice(0, 800));
})().catch(e => console.error('ERR:', e.response ? JSON.stringify(e.response.data).slice(0,500) : e.message));
