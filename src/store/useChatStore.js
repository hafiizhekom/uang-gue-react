import { create } from 'zustand';
import axios from 'axios';

export const FIELD_LABELS = {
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

const INITIAL_MESSAGE = {
  role: 'bot',
  text: 'Halo! Ketik transaksi kamu, misal: "Kopi kenangan 28rb gopay" atau "Gaji 10jt masuk BCA".',
};

export const useChatStore = create((set, get) => ({
  messages: [INITIAL_MESSAGE],
  draft: null,
  isComplete: false,
  missingOptions: {},
  loading: false,
  saving: false,

  submitText: async (text, draftOverride = null) => {
    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed || get().loading || get().saving) return;

    const currentDraft = draftOverride ?? get().draft;
    set((state) => ({
      messages: [...state.messages, { role: 'user', text: trimmed }],
      loading: true,
    }));

    try {
      const { data } = await axios.post('/chat/extract', {
        text: trimmed,
        draft: currentDraft,
      });

      const opts = { ...(data.missing_options || {}) };
      if ((data.missing_fields || []).includes('kind')) {
        opts.kind = [
          { id: 'outcome_flat', name: 'Pengeluaran' },
          { id: 'outcome_parent', name: 'Pengeluaran Ber-detail' },
          { id: 'income', name: 'Pemasukan' },
          { id: 'outcome_detail', name: 'Detail Transaksi' },
        ];
      }

      const isComplete = Boolean(data.is_complete);
      const botText = isComplete
        ? 'Transaksi sudah lengkap. Silakan konfirmasi di bawah:'
        : `Masih kurang: ${(data.missing_fields || [])
            .map((f) => FIELD_LABELS[f] || f)
            .join(', ')}. Pilih opsi di bawah atau ketik langsung:`;

      set((state) => ({
        draft: data.transaction,
        isComplete,
        missingOptions: opts,
        messages: [...state.messages, { role: 'bot', text: botText }],
      }));
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memproses pesan.';
      set((state) => ({
        messages: [...state.messages, { role: 'bot', text: msg }],
      }));
    } finally {
      set({ loading: false });
    }
  },

  saveDraft: async () => {
    const { draft, isComplete, saving, loading } = get();
    if (!draft || !isComplete || saving || loading) return;

    set({ saving: true });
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

      set((state) => ({
        messages: [
          ...state.messages,
          { role: 'bot', text: '✅ Transaksi berhasil disimpan!' },
        ],
        draft: null,
        isComplete: false,
        missingOptions: {},
      }));
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan transaksi.';
      set((state) => ({
        messages: [...state.messages, { role: 'bot', text: `❌ ${msg}` }],
      }));
    } finally {
      set({ saving: false });
    }
  },

  resetDraft: () => set({ draft: null, isComplete: false, missingOptions: {} }),

  resetSession: () =>
    set({
      messages: [INITIAL_MESSAGE],
      draft: null,
      isComplete: false,
      missingOptions: {},
      loading: false,
      saving: false,
    }),
}));
