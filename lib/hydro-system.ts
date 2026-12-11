export type HydroNodeKey = 'dft' | 'vertikal';
export type HydroSystemApiKey = 'DFT' | 'VERTICAL';

export interface SystemDetail {
  key: HydroNodeKey;
  apiKey: HydroSystemApiKey;
  name: string;
  crop: string;
  label: string;
  fullName: string;
  cropTitle: string;
  description: string;
  iconEmoji: string;
  nodeId: string;
  thresholds: {
    ph: { min: number; max: number; label: string };
    tds: { min: number; max: number; label: string };
    temp: { min: number; max: number; label: string };
    water: { min: number; max: number; label: string };
  };
}

export const HYDRO_SYSTEMS: Record<HydroNodeKey, SystemDetail> = {
  dft: {
    key: 'dft',
    apiKey: 'DFT',
    name: 'Sistem DFT',
    crop: 'Pakcoy',
    label: 'DFT (Pakcoy)',
    fullName: 'Sistem DFT (Deep Flow Technique)',
    cropTitle: 'Komoditas: Tanaman Pakcoy / Sawi Sendok',
    description: 'Instalasi pipa talang datar dengan genangan nutrisi konstan untuk pertumbuhan vegetatif daun pakcoy.',
    iconEmoji: 'sprout',
    nodeId: 'NODE-DFT-01',
    thresholds: {
      ph: { min: 5.5, max: 6.8, label: '5.5 – 6.8 pH' },
      tds: { min: 800, max: 1200, label: '800 – 1200 PPM' },
      temp: { min: 24, max: 28, label: '24 – 28 °C' },
      water: { min: 50, max: 100, label: '> 50%' },
    },
  },
  vertikal: {
    key: 'vertikal',
    apiKey: 'VERTICAL',
    name: 'Sistem Vertikal',
    crop: 'Selada',
    label: 'Vertikal (Selada)',
    fullName: 'Sistem Vertikal (Vertical Tower)',
    cropTitle: 'Komoditas: Tanaman Selada Keriting Hijau',
    description: 'Instalasi menara pipa vertikal irigasi bertingkat, sirkulasi aerasi optimal khusus kanopi daun selada.',
    iconEmoji: 'layers',
    nodeId: 'NODE-VERT-02',
    thresholds: {
      ph: { min: 5.5, max: 6.5, label: '5.5 – 6.5 pH' },
      tds: { min: 560, max: 850, label: '560 – 850 PPM' }, // Selada butuh TDS lebih rendah untuk cegah tip-burn
      temp: { min: 22, max: 27, label: '22 – 27 °C' },
      water: { min: 50, max: 100, label: '> 50%' },
    },
  },
};

const STORAGE_KEY = 'hydrosmart_selected_node';

/**
 * Mengambil node hidroponik aktif dari localStorage (default: 'dft')
 */
export function getStoredHydroNode(): HydroNodeKey {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'vertikal' || saved === 'dft') return saved;
  }
  return 'dft';
}

/**
 * Menyimpan node hidroponik aktif ke localStorage dan broadcast event
 */
export function setStoredHydroNode(node: HydroNodeKey) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, node);
    window.dispatchEvent(new CustomEvent('hydrosmart_node_changed', { detail: node }));
  }
}

