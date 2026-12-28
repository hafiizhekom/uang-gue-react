import { useState } from 'react';
import { FIELD_LABELS, useChatStore } from '../store/useChatStore';

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const {
    messages,
    draft,
    isComplete,
    missingOptions,
    loading,
    saving,
    submitText,
    saveDraft,
    resetDraft,
  } = useChatStore();

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading || saving) return;
    setInput('');
    submitText(trimmed);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700"
        >
          💬 Chat Assistant
        </button>
      ) : (
        <div className="flex h-[480px] w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96">
          <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
            <span className="font-semibold">Quick Transaction Assistant</span>
            <div className="flex items-center gap-3">
              {draft && (
                <button
                  type="button"
                  onClick={resetDraft}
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
                          disabled={loading || saving}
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
                    onClick={saveDraft}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={resetDraft}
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
              disabled={loading || saving}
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
