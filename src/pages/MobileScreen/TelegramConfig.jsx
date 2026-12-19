import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { useTelegramConfig } from '../../hooks/useTelegramConfig';
import Toast from '../../components/Toast';

export default function TelegramConfig() {
  const { toast, showToast, hideToast } = useToast();
  const [confirmUnlinkOpen, setConfirmUnlinkOpen] = useState(false);

  const {
    status,
    loading,
    checking,
    generating,
    unlinking,
    linkData,
    fetchStatus,
    handleGenerateLink,
    handleCopyLink,
    handleUnlink,
  } = useTelegramConfig(showToast);

  const onConfirmUnlink = async () => {
    const ok = await handleUnlink();
    if (ok) setConfirmUnlinkOpen(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
        Loading Telegram settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-800">
      <Toast data={toast} onClose={hideToast} />

      <div className="rounded-b-[2rem] bg-emerald-500 px-5 pb-6 pt-10 shadow-sm">
        <p className="text-[9px] font-black uppercase tracking-widest text-emerald-100/70">
          Configuration
        </p>
        <h1 className="mt-0.5 text-xl font-black tracking-tighter text-white">
          Telegram
        </h1>
        <p className="mt-0.5 text-[10px] font-bold text-emerald-100/70">
          Bot Integration
        </p>
      </div>

      <div className="mt-6 space-y-4 px-4">
        <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Status Koneksi
              </p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${
                  status.linked
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {status.linked ? 'Terhubung' : 'Belum Terhubung'}
              </span>
            </div>
            <button
              type="button"
              disabled={checking}
              onClick={() => fetchStatus()}
              className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-slate-600 active:scale-95 disabled:opacity-50"
            >
              {checking ? 'Cek...' : 'Cek Status'}
            </button>
          </div>

          {status.linked && (
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Project Aktif Bot
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {status.active_project?.name || 'Belum ada project aktif'}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          {status.linked ? (
            <>
              <p className="text-xs leading-relaxed text-slate-600">
                Akun UangGue kamu sudah terhubung dengan bot Telegram. Kamu bisa langsung kirim pesan transaksi lewat Telegram.
              </p>
              <button
                type="button"
                onClick={() => setConfirmUnlinkOpen(true)}
                className="w-full rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs font-black uppercase tracking-wider text-rose-600 active:scale-95"
              >
                Putuskan Koneksi
              </button>
            </>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-slate-600">
                Hubungkan akun UangGue kamu ke bot Telegram untuk mencatat transaksi cepat lewat chat Telegram.
              </p>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateLink}
                className="w-full rounded-xl bg-emerald-600 py-3 text-xs font-black uppercase tracking-wider text-white shadow-sm active:scale-95 disabled:opacity-50"
              >
                {generating ? 'Membuat Link...' : 'Hubungkan Telegram'}
              </button>

              {linkData?.url && (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <p className="text-[11px] font-bold text-emerald-800">
                    Link siap digunakan (Berlaku 10 menit):
                  </p>
                  <div className="flex flex-col gap-2">
                    <a
                      href={linkData.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-black uppercase tracking-wider text-white"
                    >
                      Buka Telegram
                    </a>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="flex-1 rounded-xl border border-emerald-300 bg-white py-2.5 text-xs font-bold text-emerald-700"
                      >
                        Salin Link
                      </button>
                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => fetchStatus()}
                        className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 disabled:opacity-50"
                      >
                        {checking ? 'Cek...' : 'Cek Status'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {confirmUnlinkOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-black text-slate-900">
              Putuskan Koneksi Telegram?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Bot Telegram tidak akan bisa mencatat transaksi ke akun UangGue kamu sampai dihubungkan kembali.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={unlinking}
                onClick={() => setConfirmUnlinkOpen(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={unlinking}
                onClick={onConfirmUnlink}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {unlinking ? 'Memutuskan...' : 'Ya, Putuskan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
