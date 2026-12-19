import { useState } from 'react';
import axios from 'axios';

const FIELD_LABELS = {
  kind: 'Jenis Transaksi',
  title: 'Judul',
  amount: 'Nominal',
  transaction_date: 'Tanggal',
  master_outcome_category_id: 'Kategori',
  master_outcome_type_id: 'Tipe Pengeluaran',
  master_income_type_id: 'Tipe Pemasukan',
  master_payment_id: 'Metode Pembayaran',
  outcome_id: 'Parent Transaksi',
};

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Halo! Ketik transaksi kamu, misal: "Kopi kenangan 28rb gopay" atau "Gaji 10jt masuk BCA".',
    },
  ]);
  const [draft, setDraft] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [missingOptions, setMissingOptions] = useState({});

  const submitText = async (text, draftOverride = null) => {
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await axios.post('/chat/extract', {
        text,
        draft: draftOverride ?? draft,
      });
      setDraft(data.transaction);
      setIsComplete(Boolean(data.is_complete));
      const opts = { ...(data.missing_options || {}) };
      if ((data.missing_fields || []).includes('kind')) {
        opts.kind = [
          { id: 'outcome_flat', name: 'Pengeluaran' },
          { id: 'outcome_parent', name: 'Pengeluaran Ber-detail' },
          { id: 'income', name: 'Pemasukan' },
          { id: 'outcome_detail', name: 'Detail Transaksi' },
        ];
      }
      setMissingOptions(opts);

      if (data.is_complete) {
        setMessages((prev) => [
          ...prev,
          { role: 'bot', text: 'Transaksi sudah lengkap. Silakan konfirmasi di bawah:' },
        ]);
      } else {
        const missingNames = (data.missing_fields || [])
          .map((f) => FIELD_LABELS[f] || f)
          .join(', ');
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            text: `Masih kurang: ${missingNames}. Pilih opsi di bawah atau ketik langsung:`,
          },
        ]);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memproses pesan.';
      setMessages((prev) => [...prev, { role: 'bot', text: msg }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    submitText(input.trim());
  };

  const handleReset = () => {
    setDraft(null);
    setIsComplete(false);
    setMissingOptions({});
  };

  const handleSave = async () => {
    if (!draft || !isComplete || saving) return;
    setSaving(true);
    try {
      if (draft.kind === 'income') {
        await axios.post('/incomes', {
          title: draft.title,
          amount: draft.amount,
          date: draft.transaction_date,
          master_period_id: draft.master_period_id,
          master_income_type_id: draft.master_income_type_id,
          master_payment_id: draft.master_payment_id,
          note: draft.note,
        });
      } else if (draft.kind === 'outcome_detail') {
        await axios.post('/outcome-details', {
          outcome_id: draft.outcome_id,
          title: draft.title,
          amount: draft.amount,
          date: draft.transaction_date,
          master_payment_id: draft.master_payment_id,
          tags: draft.tag_ids,
          note: draft.note,
        });
      } else if (draft.kind === 'outcome_parent') {
        await axios.post('/outcomes', {
          title: draft.title,
          date: draft.transaction_date,
          has_detail: true,
          master_period_id: draft.master_period_id,
          master_outcome_category_id: draft.master_outcome_category_id,
          master_outcome_type_id: draft.master_outcome_type_id,
          note: draft.note,
        });
      } else {
        await axios.post('/outcomes', {
          title: draft.title,
          amount: draft.amount,
          date: draft.transaction_date,
          has_detail: false,
          master_period_id: draft.master_period_id,
          master_outcome_category_id: draft.master_outcome_category_id,
          master_outcome_type_id: draft.master_outcome_type_id,
          master_payment_id: draft.master_payment_id,
          note: draft.note,
        });
      }

      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: '✅ Transaksi berhasil disimpan!' },
      ]);
      handleReset();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan transaksi.';
      setMessages((prev) => [...prev, { role: 'bot', text: `❌ ${msg}` }]);
    } finally {
      setSaving(false);
    }
  };

  const handleConnectTelegram = async () => {
    try {
      const res = await axios.post('/telegram/link-token');
      if (res.data?.url) {
        window.open(res.data.url, '_blank', 'noopener,noreferrer');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Gagal membuat link Telegram. Silakan coba lagi.' },
      ]);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700"
        >
          💬 Chat Catat
        </button>
      ) : (
        <div className="flex h-[480px] w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96">
          <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
            <span className="font-semibold">UangGue Assistant</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleConnectTelegram}
                className="rounded bg-white/15 px-2 py-0.5 text-xs hover:bg-white/25"
                title="Hubungkan ke Bot Telegram"
              >
                Telegram
              </button>
              {draft && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs underline opacity-90 hover:opacity-100"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm opacity-80 hover:opacity-100"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 ${
                  m.role === 'user'
                    ? 'ml-auto bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {m.text}
              </div>
            ))}

            {!isComplete && Object.keys(missingOptions).length > 0 && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                {Object.entries(missingOptions).map(([field, opts]) => (
                  <div key={field}>
                    <div className="mb-1 font-semibold text-slate-700">
                      {FIELD_LABELS[field] || field}:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {opts.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            submitText(
                              `${FIELD_LABELS[field] || field}: ${opt.name}`,
                              { ...(draft || {}), [field]: opt.id }
                            )
                          }
                          className="rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                        >
                          {opt.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {draft && isComplete && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-slate-800">
                <div className="font-semibold">Konfirmasi ({draft.kind})</div>
                <div>Judul: {draft.title}</div>
                {draft.amount != null && (
                  <div>Nominal: Rp {Number(draft.amount).toLocaleString('id-ID')}</div>
                )}
                <div>Tanggal: {draft.transaction_date}</div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleReset}
                    className="rounded-lg bg-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-300"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ketik transaksi..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? '...' : 'Kirim'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
