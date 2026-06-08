// Bitta xarajat yozuvi
export interface Expense {
  id: string;
  amount: number;    // so'm
  cat: string;       // kategoriya kaliti (CATEGORIES.key)
  note: string;
  ts: number;        // qo'shilgan vaqt (Date.now())
  budgetId: string;  // qaysi budjetdan sarflandi
}

// Budjet (pul manbai): Mening, Oila, kimningdir puli (qarz) va h.k.
export interface Budget {
  id: string;
  name: string;
  color: string;
  limit: number | null; // ajratilgan summa (ixtiyoriy). null bo'lsa — faqat sarf kuzatiladi (qarz)
}

export const DEFAULT_BUDGET_ID = 'personal';

export const DEFAULT_BUDGET: Budget = {
  id: DEFAULT_BUDGET_ID,
  name: 'Mening',
  color: '#e07a5f',
  limit: null,
};

// Yangi budjet uchun rang palitrasi (navbat bilan beriladi)
export const BUDGET_COLORS = [
  '#e07a5f', '#3d8a8a', '#9b6a9e', '#5b8c5a', '#c96b8e', '#e9b949', '#8a7d6b',
];

export interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { key: 'oziq',      label: 'Oziq-ovqat',   icon: '🍽️', color: '#e07a5f' },
  { key: 'transport', label: 'Transport',    icon: '🚕', color: '#3d8a8a' },
  { key: 'kommunal',  label: 'Kommunal',     icon: '💡', color: '#e9b949' },
  { key: 'kongil',    label: 'Ko‘ngilochar', icon: '🎬', color: '#9b6a9e' },
  { key: 'sogliq',    label: 'Sog‘liq',      icon: '💊', color: '#5b8c5a' },
  { key: 'kiyim',     label: 'Kiyim',        icon: '👕', color: '#c96b8e' },
  { key: 'boshqa',    label: 'Boshqa',       icon: '🪙', color: '#8a7d6b' },
];

// Kalit bo'yicha tez topish uchun
export const CAT_MAP: Record<string, Category> =
  CATEGORIES.reduce((m, c) => {
    m[c.key] = c;
    return m;
  }, {} as Record<string, Category>);
