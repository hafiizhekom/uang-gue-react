import { useEffect, useRef, useState } from 'react';
import { FIELD_LABELS, useChatStore } from '../../store/useChatStore';

export default function Chat() {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, missingOptions, isComplete]);

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading || saving) return;
    setInput('');
    submitText(trimmed);
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col bg-slate-50 text-slate-800">
      <div className="flex shrink-0 items-center justify-between rounded-b-[2rem] bg-emerald-500 px-5 pb-5 pt-10 shadow-sm">
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-emerald-100/70">
            Chat Assistant
          </p>
          <h1 className="mt-0.5 text-xl font-black tracking-tighter text-white">
            Quick Transaction Assistant
          </h1>
        </div>
        {draft && (
          <button
            type="button"
            onClick={resetDraft}
            className="rounded-xl bg-white/15 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-white/25"
          >
            Reset
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4 text-sm">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
              m.role === 'user'
                ? 'ml-auto bg-emerald-600 text-white'
                : 'border border-slate-100 bg-white text-slate-800 shadow-sm'
            }`}
          >
            {m.text}
          </div>
        ))}

        {!isComplete && Object.keys(missingOptions).length > 0 && (
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
            {Object.entries(missingOptions).map(([field, opts]) => (
              <div key={field}>
                <div className="mb-1.5 font-semibold text-slate-700">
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
                      className="rounded-full border border-emerald-300 bg-emerald-50/50 px-3 py-1.5 text-emerald-700 active:scale-95 disabled:opacity-50"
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
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-slate-800 shadow-sm">
            <div className="font-semibold">Konfirmasi ({draft.kind})</div>
            <div>Judul: {draft.title}</div>
            {draft.amount != null && (
              <div>Nominal: Rp {Number(draft.amount).toLocaleString('id-ID')}</div>
            )}
            <div>Tanggal: {draft.transaction_date}</div>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={saveDraft}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-white active:scale-95 disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={resetDraft}
                className="rounded-xl bg-slate-200 px-3.5 py-2 font-semibold text-slate-700 active:scale-95"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={sendMessage}
        className="flex shrink-0 gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik transaksi..."
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || saving}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white active:scale-95 disabled:opacity-50"
        >
          {loading ? '...' : 'Kirim'}
        </button>
      </form>
    </div>
  );
}
