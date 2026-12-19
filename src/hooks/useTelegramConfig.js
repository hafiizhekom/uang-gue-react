import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

export function useTelegramConfig(showToast) {
  const [status, setStatus] = useState({ linked: false, active_project: null });
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [linkData, setLinkData] = useState(null);

  const fetchStatus = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setChecking(true);
      }
      try {
        const res = await axios.get('/telegram/status');
        const nextStatus = {
          linked: Boolean(res.data?.linked),
          active_project: res.data?.active_project || null,
        };
        setStatus(nextStatus);
        if (nextStatus.linked) {
          setLinkData(null);
        }
      } catch (err) {
        if (!silent && showToast) {
          showToast(
            err.response?.data?.message || 'Gagal memuat status Telegram.',
            'error'
          );
        }
      } finally {
        setLoading(false);
        setChecking(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (!linkData || status.linked) return undefined;

    const onReturn = () => fetchStatus({ silent: true });
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchStatus({ silent: true });
      }
    };

    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [linkData, status.linked, fetchStatus]);

  const handleGenerateLink = useCallback(async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const res = await axios.post('/telegram/link-token');
      const url = res.data?.url;
      if (url) {
        setLinkData({
          url,
          expires_in: res.data?.expires_in ?? 600,
        });
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      if (showToast) {
        showToast(
          err.response?.data?.message || 'Gagal membuat link Telegram.',
          'error'
        );
      }
    } finally {
      setGenerating(false);
    }
  }, [generating, showToast]);

  const handleCopyLink = useCallback(async () => {
    if (!linkData?.url) return;
    try {
      await navigator.clipboard.writeText(linkData.url);
      if (showToast) showToast('Link Telegram disalin!', 'success');
    } catch {
      if (showToast) showToast('Gagal menyalin link.', 'error');
    }
  }, [linkData, showToast]);

  const handleUnlink = useCallback(async () => {
    if (unlinking) return false;
    setUnlinking(true);
    try {
      const res = await axios.delete('/telegram/unlink');
      setStatus({ linked: false, active_project: null });
      setLinkData(null);
      if (showToast) {
        showToast(
          res.data?.message || 'Akun Telegram berhasil diputuskan.',
          'success'
        );
      }
      return true;
    } catch (err) {
      if (showToast) {
        showToast(
          err.response?.data?.message || 'Gagal memutuskan koneksi Telegram.',
          'error'
        );
      }
      return false;
    } finally {
      setUnlinking(false);
    }
  }, [unlinking, showToast]);

  return {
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
  };
}
