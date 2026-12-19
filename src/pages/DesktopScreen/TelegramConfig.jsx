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
      <div className="flex min-h-[60vh] items-center justify-center text-xs font-black uppercase tracking-widest text-slate-400">
        Loading Telegram settings...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6 p-8">
      <Toast data={toast} onClose={hideToast} />

      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">
          Telegram Integration
        </h2>
        <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-400">
          Configuration • Hubungkan akun dengan bot Telegram
        </p>
      </header>

      <div className="space-y-6 rounded-[2rem] border border-slate-100 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-700">Status Koneksi</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider ${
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
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {checking ? 'Memeriksa...' : 'Cek Status'}
          </button>
        </div>

        {status.linked ? (
          <div className="space-y-5">
            <p className="text-sm text-slate-600">
              Akun UangGue kamu sudah terhubung dengan bot Telegram. Kamu bisa langsung mencatat pemasukan maupun pengeluaran lewat chat Telegram.
            </p>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                Project Aktif Bot Telegram
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {status.active_project?.name || 'Belum ada project aktif'}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setConfirmUnlinkOpen(true)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100"
              >
                Putuskan Koneksi
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-slate-600">
              Hubungkan akun UangGue kamu dengan bot Telegram untuk mencatat transaksi secara cepat menggunakan bahasa alami langsung dari Telegram.
            </p>

            <div>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateLink}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                {generating ? 'Membuat Link...' : 'Hubungkan Telegram'}
              </button>
            </div>

            {linkData?.url && (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-bold text-emerald-800">
                  Link penghubung siap digunakan (Link berlaku 10 menit). Klik tombol di bawah untuk membuka Telegram:
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={linkData.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Buka Telegram
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    Salin Link
                  </button>
                  <button
                    type="button"
                    disabled={checking}
                    onClick={() => fetchStatus()}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {checking ? 'Memeriksa...' : 'Cek Status'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {confirmUnlinkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              Putuskan Koneksi Telegram?
            </h3>
            <p className="text-sm text-slate-600">
              Bot Telegram tidak akan bisa mencatat transaksi ke akun UangGue kamu sampai kamu menghubungkannya kembali.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={unlinking}
                onClick={() => setConfirmUnlinkOpen(false)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={unlinking}
                onClick={onConfirmUnlink}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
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
