import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Plus,
  Package,
  Edit3,
  Trash2,
  Copy,
  RefreshCw,
  X,
  SlidersHorizontal,
  Settings,
  ChevronRight,
  Tag,
  Check,
  Layers,
  Link2,
  ArrowUpDown,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';

// ============================================================================
// INICIALIZAÇÃO DO SERVIÇO EM NUVEM
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
let db = null;
if (firebaseApp) {
  try {
    db = initializeFirestore(firebaseApp, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
      })
    });
  } catch {
    db = getFirestore(firebaseApp);
  }
}
const appId = typeof __app_id !== 'undefined' ? __app_id : 'acervo-pessoal-default';

// ============================================================================
// CONFIGURAÇÃO & VARIÁVEIS DE AMBIENTE (ARQUITETURA MODULAR)
// ============================================================================
const ENV_CONFIG = {
  THEME_STORAGE_KEY: 'acervo_pessoal_tema_v1'
};

// ============================================================================
// ITENS INICIAIS DE EXEMPLO (SEED INICIAL NA NUVEM)
// ============================================================================
const INITIAL_ITEMS = [
  {
    id: 'item-1',
    name: 'Creme Hidratante Facial Toleriane',
    brand: 'La Roche-Posay',
    category: 'Skincare',
    parentId: null,
    variants: [],
    createdAt: '2026-11-25T10:00:00.000Z',
    updatedAt: '2026-11-25T10:00:00.000Z'
  },
  {
    id: 'item-2',
    name: 'Apple Watch Series 10',
    brand: 'Apple',
    category: 'Eletrônicos',
    parentId: null,
    variants: [],
    createdAt: '2026-11-26T10:00:00.000Z',
    updatedAt: '2026-11-26T10:00:00.000Z'
  },
  {
    id: 'item-3',
    name: 'Bolsa Tote Minimalista',
    brand: 'COS',
    category: 'Bolsas & Acessórios',
    parentId: null,
    variants: [
      { id: 'var-1', name: 'Preta' },
      { id: 'var-2', name: 'Off-White' },
      { id: 'var-3', name: 'Caramelo' }
    ],
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T10:00:00.000Z'
  },
  {
    id: 'item-4',
    name: 'Pulseira Esportiva Estelar',
    brand: 'Apple',
    category: 'Bolsas & Acessórios',
    parentId: 'item-2',
    variants: [],
    createdAt: '2026-11-27T11:00:00.000Z',
    updatedAt: '2026-11-27T11:00:00.000Z'
  },
  {
    id: 'item-5',
    name: 'Pulseira Loop Alpina Oliva',
    brand: 'Apple',
    category: 'Bolsas & Acessórios',
    parentId: 'item-2',
    variants: [],
    createdAt: '2026-11-27T12:00:00.000Z',
    updatedAt: '2026-11-27T12:00:00.000Z'
  },
  {
    id: 'item-6',
    name: 'Camiseta Supima Algodão',
    brand: 'Uniqlo',
    category: 'Vestuário',
    parentId: null,
    variants: [
      { id: 'var-4', name: 'Branca · M' },
      { id: 'var-5', name: 'Preta · M' },
      { id: 'var-6', name: 'Azul Marinho · G' }
    ],
    createdAt: '2026-11-28T09:00:00.000Z',
    updatedAt: '2026-11-28T09:00:00.000Z'
  },
  {
    id: 'item-7',
    name: 'iPad Air M2 11"',
    brand: 'Apple',
    category: 'Eletrônicos',
    parentId: null,
    variants: [],
    createdAt: '2026-11-28T14:00:00.000Z',
    updatedAt: '2026-11-28T14:00:00.000Z'
  },
  {
    id: 'item-8',
    name: 'Apple Pencil Pro',
    brand: 'Apple',
    category: 'Eletrônicos',
    parentId: 'item-7',
    variants: [],
    createdAt: '2026-11-28T14:15:00.000Z',
    updatedAt: '2026-11-28T14:15:00.000Z'
  },
  {
    id: 'item-9',
    name: 'Smart Folio Carvão',
    brand: 'Apple',
    category: 'Bolsas & Acessórios',
    parentId: 'item-7',
    variants: [],
    createdAt: '2026-11-28T14:30:00.000Z',
    updatedAt: '2026-11-28T14:30:00.000Z'
  },
  {
    id: 'item-10',
    name: 'Sérum Niacinamida 10% + Zinco',
    brand: 'The Ordinary',
    category: 'Skincare',
    parentId: null,
    variants: [],
    createdAt: '2026-11-29T10:00:00.000Z',
    updatedAt: '2026-11-29T10:00:00.000Z'
  },
  {
    id: 'item-11',
    name: 'Luminária de Mesa Minimal',
    brand: 'Muji',
    category: 'Casa',
    parentId: null,
    variants: [],
    createdAt: '2026-11-30T08:30:00.000Z',
    updatedAt: '2026-11-30T08:30:00.000Z'
  },
  {
    id: 'item-12',
    name: 'Garrafa Térmica Inox 500ml',
    brand: 'Stanley',
    category: 'Casa',
    parentId: null,
    variants: [
      { id: 'var-7', name: 'Fosco Preto' },
      { id: 'var-8', name: 'Quartzo' }
    ],
    createdAt: '2026-11-30T11:00:00.000Z',
    updatedAt: '2026-11-30T11:00:00.000Z'
  }
];

// ============================================================================
// FÍSICA DE SHEET & ANCORAGEM ESPACIAL APPLE
// ============================================================================
function captureAnchorFromEvent(e) {
  if (!e || !e.currentTarget) return null;
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function useAppleSheetPhysics(isOpen, onClose, anchorPoint) {
  const sheetRef = useRef(null);
  const backdropRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startY: 0,
    currentY: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0
  });

  const transformOrigin = useMemo(() => {
    if (!anchorPoint || typeof window === 'undefined') return 'center center';
    const xPct = Math.max(10, Math.min(90, (anchorPoint.x / window.innerWidth) * 100));
    const yPct = Math.max(10, Math.min(90, (anchorPoint.y / window.innerHeight) * 100));
    return `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
  }, [anchorPoint]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      currentY: 0,
      lastY: e.clientY,
      lastTime: now,
      velocityY: 0
    };
    if (sheetRef.current) {
      sheetRef.current.style.transition = 'none';
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const st = dragStateRef.current;
    if (!st.active || !sheetRef.current) return;

    const now = performance.now();
    const dt = Math.max(1, now - st.lastTime);
    st.velocityY = ((e.clientY - st.lastY) / dt) * 1000;
    st.lastY = e.clientY;
    st.lastTime = now;

    const rawDelta = e.clientY - st.startY;
    // Rubber-banding suave ao arrastar para cima
    const translateY =
      rawDelta < 0
        ? (rawDelta * 180 * 0.55) / (180 + 0.55 * Math.abs(rawDelta))
        : rawDelta;

    st.currentY = translateY;
    sheetRef.current.style.transform = `translate3d(0, ${translateY}px, 0)`;

    if (backdropRef.current && rawDelta > 0) {
      const progress = Math.min(1, rawDelta / 320);
      backdropRef.current.style.opacity = String(1 - progress * 0.65);
    }
  };

  const onPointerUp = () => {
    const st = dragStateRef.current;
    if (!st.active) return;
    st.active = false;

    const projectedY = st.currentY + ((st.velocityY / 1000) * 0.996) / (1 - 0.996);

    if (projectedY > 130 || st.currentY > 110) {
      onClose();
      return;
    }

    if (sheetRef.current) {
      sheetRef.current.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
      sheetRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
    if (backdropRef.current) {
      backdropRef.current.style.transition = 'opacity 240ms ease';
      backdropRef.current.style.opacity = '1';
    }
  };

  return {
    sheetRef,
    backdropRef,
    transformOrigin,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp
    }
  };
}

// ============================================================================
// CAMADA DE PERSISTÊNCIA EM NUVEM (cloudRepository)
// ============================================================================
const cloudRepository = {
  getItemsCollection() {
    return collection(db, 'artifacts', appId, 'public', 'data', 'inventory_items');
  },

  getItemDoc(itemId) {
    return doc(db, 'artifacts', appId, 'public', 'data', 'inventory_items', itemId);
  },

  getCategoriesCollection() {
    return collection(db, 'artifacts', appId, 'public', 'data', 'inventory_categories');
  },

  getCategoryDoc(catId) {
    return doc(db, 'artifacts', appId, 'public', 'data', 'inventory_categories', catId);
  },

  async saveItem(item) {
    if (!db) return;
    await setDoc(this.getItemDoc(item.id), {
      ...item,
      variantsJson: JSON.stringify(Array.isArray(item.variants) ? item.variants : []),
      updatedAt: item.updatedAt || new Date().toISOString()
    });
  },

  async removeItem(itemId) {
    if (!db) return;
    await deleteDoc(this.getItemDoc(itemId));
  },

  async saveCategory(name) {
    if (!db) return;
    const slug = `cat-${name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')}`;
    await setDoc(this.getCategoryDoc(slug), {
      name,
      createdAt: new Date().toISOString()
    });
    return name;
  },

  async seedInitialItems(initialItems) {
    if (!db) return;
    const batch = writeBatch(db);
    initialItems.forEach((item) => {
      batch.set(this.getItemDoc(item.id), {
        ...item,
        variantsJson: JSON.stringify(Array.isArray(item.variants) ? item.variants : [])
      });
    });
    await batch.commit();
  },

  async clearAll(currentItems, currentCategoryDocs) {
    if (!db) return;
    const batch = writeBatch(db);
    currentItems.forEach((item) => {
      batch.delete(this.getItemDoc(item.id));
    });
    currentCategoryDocs.forEach((catDoc) => {
      batch.delete(this.getCategoryDoc(catDoc.id));
    });
    await batch.commit();
  },

  getThemeMode() {
    try {
      const saved = window.name && JSON.parse(window.name)?.themeMode;
      return ['light', 'dark', 'auto'].includes(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  },

  saveThemeMode(mode) {
    try {
      window.name = JSON.stringify({ themeMode: mode });
    } catch {
      // Ignora restrições de ambiente
    }
  }
};

// ============================================================================
// UTILITÁRIOS VISUAIS & ÓPTICOS
// ============================================================================
function getCategoryPillStyle(category) {
  const palette = {
    Skincare:
      'bg-[#FFF1F3] text-[#BE123C] border-[#FECDD3]/80 dark:bg-[#F43F5E]/[0.12] dark:text-[#F4A3B3] dark:border-[#F43F5E]/20',
    Eletrônicos:
      'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]/80 dark:bg-[#38BDF8]/[0.12] dark:text-[#93C5FD] dark:border-[#38BDF8]/20',
    'Bolsas & Acessórios':
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]/80 dark:bg-[#F59E0B]/[0.12] dark:text-[#E5C07B] dark:border-[#F59E0B]/20',
    Vestuário:
      'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]/80 dark:bg-[#A78BFA]/[0.12] dark:text-[#C4B5FD] dark:border-[#A78BFA]/20',
    Casa:
      'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]/80 dark:bg-[#34D399]/[0.12] dark:text-[#86EFAC] dark:border-[#34D399]/20'
  };
  return (
    palette[category] ||
    'bg-[#F5F5F7] text-[#3A3A3C] border-black/[0.08] dark:bg-white/[0.06] dark:text-[#D1D1D6] dark:border-white/[0.1]'
  );
}

// ============================================================================
// ÍCONE DE CENOURA FOFA (STATUS DE SINCRONIZAÇÃO NA NUVEM)
// ============================================================================
function CuteCarrotIcon({ status }) {
  const isSynced = status === 'synced';
  const isConnecting = status === 'connecting';

  const bodyFill = isSynced
    ? '#FF7A1A'
    : isConnecting
    ? '#F59E0B'
    : '#9CA3AF';
  const bodyHighlight = isSynced
    ? '#FFB36B'
    : isConnecting
    ? '#FCD34D'
    : '#D1D5DB';
  const leafFill = isSynced
    ? '#22C55E'
    : isConnecting
    ? '#A3E635'
    : '#8E8E93';
  const ridgeStroke = isSynced
    ? '#C2410C'
    : isConnecting
    ? '#B45309'
    : '#6B7280';

  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 28 28"
        className={`w-[23px] h-[23px] transition-all duration-300 ${
          isConnecting
            ? 'animate-bounce scale-95'
            : isSynced
            ? 'scale-105'
            : 'grayscale opacity-50 scale-95'
        }`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Folhas fofas no topo */}
        <path
          d="M17.5 9.5C17.2 6.6 18.8 4.2 21.4 3.8C21.8 6.4 20.3 8.8 17.5 9.5Z"
          fill={leafFill}
          className="transition-colors duration-300"
        />
        <path
          d="M18.6 10.6C21.5 10.8 23.9 9.2 24.3 6.6C21.7 6.2 19.3 7.7 18.6 10.6Z"
          fill={leafFill}
          className="transition-colors duration-300"
        />
        <path
          d="M16.4 9.1C15.1 6.7 15.6 4.1 17.6 3C18.9 5.2 18.4 7.7 16.4 9.1Z"
          fill={leafFill}
          opacity="0.85"
          className="transition-colors duration-300"
        />

        {/* Corpo gordinho e arredondado da cenoura */}
        <path
          d="M14.2 8.8C16.9 7.6 20.4 11.1 19.2 13.8C17.6 17.5 11.1 21.8 6.6 23.2C5.4 23.6 4.4 22.6 4.8 21.4C6.2 16.9 10.5 10.4 14.2 8.8Z"
          fill={bodyFill}
          className="transition-colors duration-300"
        />

        {/* Brilho suave para dar volume fofo */}
        <path
          d="M14.4 10.6C12.3 12 9.9 15.2 8.5 17.8"
          stroke={bodyHighlight}
          strokeWidth="1.6"
          strokeLinecap="round"
          className="transition-colors duration-300"
        />

        {/* Ranhuras delicadas */}
        <path
          d="M15.8 12.2L14.3 13.7M13.2 15.8L11.8 17.2"
          stroke={ridgeStroke}
          strokeWidth="1.3"
          strokeLinecap="round"
          className="transition-colors duration-300"
        />

        {/* Olhinhos fofos: acordados e sorrindo quando salvo, fechados/sonolentos quando não salvo */}
        {isSynced ? (
          <>
            <circle cx="13.8" cy="13.2" r="0.95" fill="#3A1D08" />
            <circle cx="15.8" cy="15.1" r="0.95" fill="#3A1D08" />
            <path
              d="M13.6 14.8C14.1 15.5 14.8 15.5 15.2 14.9"
              stroke="#3A1D08"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M13.1 13.3H14.5M15.1 15.2H16.5"
              stroke="#374151"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>

      {/* Ponto indicador no canto do ícone para contraste imediato */}
      <span
        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--apple-surface)] transition-colors duration-300 ${
          isSynced
            ? 'bg-[#22C55E]'
            : isConnecting
            ? 'bg-[#F59E0B] animate-ping'
            : 'bg-[#FF3B30]'
        }`}
      />
    </div>
  );
}

// ============================================================================
// ESTILOS GLOBAIS APPLE DESIGN (MATERIAIS, TIPOGRAFIA ÓPTICA & MODO NOTURNO)
// ============================================================================
const APPLE_DESIGN_STYLES = `
  :root {
    color-scheme: light;
    --apple-bg: #F5F5F7;
    --apple-surface: #FFFFFF;
    --apple-surface-secondary: #F9F9FB;
    --apple-surface-elevated: #FFFFFF;
    --apple-control-bg: rgba(255, 255, 255, 0.95);
    --apple-control-hover: #FFFFFF;
    --apple-input-bg: rgba(245, 245, 247, 0.65);
    --apple-pill-bg: #F5F5F7;
    --apple-pill-hover: #E5E5EA;
    --apple-row-hover: rgba(245, 245, 247, 0.7);
    --apple-matrix-bg: rgba(249, 249, 251, 0.9);
    --apple-matrix-hover: rgba(242, 242, 247, 0.9);
    --apple-glass-bg: rgba(245, 245, 247, 0.74);
    --apple-glass-scrolled: rgba(245, 245, 247, 0.86);
    --apple-hairline: rgba(0, 0, 0, 0.06);
    --apple-hairline-strong: rgba(0, 0, 0, 0.11);
    --apple-tree-line: rgba(0, 0, 0, 0.15);
    --apple-label: #1D1D1F;
    --apple-label-secondary: #6E6E73;
    --apple-label-tertiary: #86868B;
    --apple-blue: #0071E3;
    --apple-blue-hover: #0077ED;
    --apple-red: #FF3B30;
  }

  .dark {
    color-scheme: dark;
    --apple-bg: #000000;
    --apple-surface: #1C1C1E;
    --apple-surface-secondary: #242426;
    --apple-surface-elevated: #1C1C1E;
    --apple-control-bg: rgba(44, 44, 46, 0.85);
    --apple-control-hover: #3A3A3C;
    --apple-input-bg: rgba(44, 44, 46, 0.8);
    --apple-pill-bg: #2C2C2E;
    --apple-pill-hover: #3A3A3C;
    --apple-row-hover: rgba(255, 255, 255, 0.04);
    --apple-matrix-bg: rgba(44, 44, 46, 0.42);
    --apple-matrix-hover: rgba(58, 58, 60, 0.55);
    --apple-glass-bg: rgba(28, 28, 30, 0.72);
    --apple-glass-scrolled: rgba(28, 28, 30, 0.88);
    --apple-hairline: rgba(255, 255, 255, 0.09);
    --apple-hairline-strong: rgba(255, 255, 255, 0.16);
    --apple-tree-line: rgba(255, 255, 255, 0.2);
    --apple-label: #F5F5F7;
    --apple-label-secondary: #98989D;
    --apple-label-tertiary: #8E8E93;
    --apple-blue: #0A84FF;
    --apple-blue-hover: #409CFF;
    --apple-red: #FF453A;
  }

  .apple-app-shell {
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
    color: var(--apple-label);
    background-color: var(--apple-bg);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    transition: background-color 240ms ease, color 240ms ease;
  }

  .apple-safe-top {
    padding-top: env(safe-area-inset-top, 0px);
  }

  .apple-safe-bottom {
    padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
  }

  .apple-title-optical {
    letter-spacing: -0.022em;
    font-feature-settings: "kern" 1, "liga" 1;
  }

  .apple-tabular {
    font-variant-numeric: tabular-nums;
  }

  /* Barra Superior Translúcida Apple Chrome */
  .apple-chrome-bar {
    background: var(--apple-glass-bg);
    backdrop-filter: blur(22px) saturate(185%);
    -webkit-backdrop-filter: blur(22px) saturate(185%);
    border-bottom: 1px solid var(--apple-hairline);
    transition: box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease;
  }

  .apple-chrome-bar.is-scrolled {
    background: var(--apple-glass-scrolled);
    box-shadow: 0 1px 0 var(--apple-hairline), 0 8px 24px -12px rgba(0, 0, 0, 0.18);
  }

  /* Cartão Principal Elevado com Profundidade em Camadas */
  .apple-elevated-card {
    background: var(--apple-surface);
    border: 1px solid var(--apple-hairline);
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.04),
      0 12px 32px -12px rgba(0, 0, 0, 0.08);
  }

  .dark .apple-elevated-card {
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.4),
      0 16px 40px -12px rgba(0, 0, 0, 0.55);
  }

  /* Controles, Inputs e Superfícies Adaptáveis */
  .apple-control {
    background-color: var(--apple-control-bg);
    border-color: var(--apple-hairline-strong);
    color: var(--apple-label);
  }
  .apple-control:hover {
    background-color: var(--apple-control-hover);
  }

  /* Efeito Translúcido Limpo (Vidro Fosco Discreto) */
  .apple-liquid-glass {
    background: rgba(255, 255, 255, 0.45);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    color: var(--apple-label);
    transition: transform 95ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, border-color 140ms ease;
  }

  .apple-liquid-glass:hover {
    background: rgba(255, 255, 255, 0.68);
  }

  .dark .apple-liquid-glass {
    background: rgba(44, 44, 46, 0.42);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
    color: var(--apple-label);
  }

  .dark .apple-liquid-glass:hover {
    background: rgba(58, 58, 60, 0.62);
  }

  .apple-liquid-glass-primary {
    background: rgba(0, 113, 227, 0.22);
    backdrop-filter: blur(6px) saturate(140%);
    -webkit-backdrop-filter: blur(6px) saturate(140%);
    border: 1px solid rgba(0, 113, 227, 0.34);
    box-shadow: 0 4px 16px rgba(0, 113, 227, 0.12);
    color: var(--apple-blue);
    transition: transform 95ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, box-shadow 140ms ease;
  }

  .apple-liquid-glass-primary:hover {
    background: rgba(0, 113, 227, 0.34);
    box-shadow: 0 6px 20px rgba(0, 113, 227, 0.18);
  }

  .dark .apple-liquid-glass-primary {
    background: rgba(10, 132, 255, 0.22);
    border: 1px solid rgba(64, 156, 255, 0.36);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.28);
    color: #FFFFFF;
  }

  .dark .apple-liquid-glass-primary:hover {
    background: rgba(10, 132, 255, 0.36);
  }

  .apple-input {
    background-color: var(--apple-input-bg);
    border-color: var(--apple-hairline-strong);
    color: var(--apple-label);
  }
  .apple-input:focus {
    background-color: var(--apple-surface-elevated);
    border-color: var(--apple-blue);
  }

  .apple-pill-btn {
    background-color: var(--apple-pill-bg);
    color: var(--apple-label-secondary);
  }
  .apple-pill-btn:hover {
    background-color: var(--apple-pill-hover);
    color: var(--apple-label);
  }

  .apple-table-row:hover {
    background-color: var(--apple-row-hover);
  }

  .apple-matrix-bg {
    background-color: var(--apple-matrix-bg);
  }
  .apple-matrix-bg:hover {
    background-color: var(--apple-matrix-hover);
  }

  /* Resposta Tátil Imediata no Pointer-Down (Kill Latency) */
  .apple-press {
    transition: transform 95ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
    will-change: transform;
  }
  .apple-press:active:not(:disabled) {
    transform: scale(0.965);
  }

  .apple-press-subtle {
    transition: transform 95ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease;
  }
  .apple-press-subtle:active {
    transform: scale(0.992);
  }

  /* Materialização Espacial de Modal / Sheet */
  @keyframes appleSheetMaterialize {
    0% {
      opacity: 0;
      transform: scale(0.94) translateY(8px);
      filter: blur(6px);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
      filter: blur(0px);
    }
  }

  @keyframes appleBackdropFade {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  @keyframes appleToastSpring {
    0% {
      opacity: 0;
      transform: translate3d(0, 14px, 0) scale(0.94);
    }
    100% {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }

  .apple-sheet-enter {
    animation: appleSheetMaterialize 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    will-change: transform, opacity, filter;
  }

  .apple-backdrop-enter {
    animation: appleBackdropFade 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    background: rgba(15, 15, 18, 0.32);
    backdrop-filter: blur(10px) saturate(140%);
    -webkit-backdrop-filter: blur(10px) saturate(140%);
  }

  .dark .apple-backdrop-enter {
    background: rgba(0, 0, 0, 0.56);
  }

  .apple-toast-enter {
    animation: appleToastSpring 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  /* Expansão Suave da Matriz de Variantes (Grid Height Transition) */
  .apple-matrix-row {
    animation: appleVariantSlide 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  @keyframes appleVariantSlide {
    0% {
      opacity: 0;
      transform: translateY(-4px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* ======================================================================== */
  /* ACESSIBILIDADE: REDUCED MOTION, REDUCED TRANSPARENCY & HIGH CONTRAST     */
  /* ======================================================================== */
  @media (prefers-reduced-motion: reduce) {
    .apple-press,
    .apple-press-subtle,
    .apple-sheet-enter,
    .apple-backdrop-enter,
    .apple-toast-enter,
    .apple-matrix-row,
    .apple-chrome-bar,
    .apple-app-shell {
      animation: none !important;
      transition-duration: 0.01ms !important;
      transform: none !important;
      filter: none !important;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .apple-chrome-bar,
    .apple-chrome-bar.is-scrolled {
      background: var(--apple-bg) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    .apple-backdrop-enter {
      background: rgba(15, 15, 18, 0.72) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
  }

  @media (prefers-contrast: more) {
    :root {
      --apple-hairline: rgba(0, 0, 0, 0.28);
      --apple-hairline-strong: rgba(0, 0, 0, 0.45);
      --apple-label-secondary: #3A3A3C;
    }
    .dark {
      --apple-hairline: rgba(255, 255, 255, 0.3);
      --apple-hairline-strong: rgba(255, 255, 255, 0.48);
      --apple-label-secondary: #D1D1D6;
    }
    .apple-elevated-card {
      border-width: 1.5px;
    }
  }
`;

// ============================================================================
// COMPONENTE PRINCIPAL DO APLICATIVO
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('connecting'); // 'connecting' | 'synced' | 'offline'
  const [items, setItems] = useState([]);
  const [categoryDocs, setCategoryDocs] = useState([]);
  const [themeMode, setThemeMode] = useState(() => cloudRepository.getThemeMode());
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Autenticação inicial na nuvem
  useEffect(() => {
    if (!auth) {
      setItems(INITIAL_ITEMS);
      setSyncStatus('offline');
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Erro na autenticação em nuvem:', err);
        setSyncStatus('offline');
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Escuta em tempo real dos itens na nuvem
  useEffect(() => {
    if (!user || !db) return;

    let seededOnce = false;
    const unsubscribeItems = onSnapshot(
      cloudRepository.getItemsCollection(),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.empty && !snapshot.metadata.fromCache && !seededOnce) {
          seededOnce = true;
          cloudRepository.seedInitialItems(INITIAL_ITEMS).catch(() => {});
          return;
        }

        const loaded = snapshot.docs.map((docSnap) => {
          const data = docSnap.data({ serverTimestamps: 'estimate' });
          let parsedVariants = [];
          if (typeof data.variantsJson === 'string') {
            try {
              parsedVariants = JSON.parse(data.variantsJson);
            } catch {
              parsedVariants = [];
            }
          } else if (Array.isArray(data.variants)) {
            parsedVariants = data.variants;
          }

          return {
            id: docSnap.id,
            name: data.name || '',
            brand: data.brand || '',
            category: data.category || '',
            parentId: data.parentId || null,
            variants: parsedVariants,
            createdAt: data.createdAt || data.updatedAt || '',
            updatedAt: data.updatedAt || ''
          };
        });

        loaded.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setItems(loaded);
        setSyncStatus(snapshot.metadata.hasPendingWrites ? 'connecting' : 'synced');
      },
      (error) => {
        console.error('Erro ao sincronizar itens:', error);
        setSyncStatus('offline');
      }
    );

    const unsubscribeCategories = onSnapshot(
      cloudRepository.getCategoriesCollection(),
      (snapshot) => {
        const docs = snapshot.docs
          .map((d) => ({ id: d.id, name: d.data().name || '' }))
          .filter((c) => Boolean(c.name));
        setCategoryDocs(docs);
      },
      (error) => {
        console.error('Erro ao sincronizar categorias:', error);
      }
    );

    return () => {
      unsubscribeItems();
      unsubscribeCategories();
    };
  }, [user]);

  const categories = useMemo(() => {
    const names = new Set([
      ...categoryDocs.map((c) => c.name),
      ...items.map((i) => i.category).filter(Boolean)
    ]);
    return Array.from(names).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [categoryDocs, items]);

  // Filtros e busca
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedBrand, setSelectedBrand] = useState('Todas');
  const [sortBy, setSortBy] = useState('added');
  const [isScrolled, setIsScrolled] = useState(false);

  // Modais e âncoras espaciais
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [modalAnchor, setModalAnchor] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsAnchor, setSettingsAnchor] = useState(null);
  const [expandedItems, setExpandedItems] = useState(() => ({
    'item-2': true,
    'item-3': true
  }));

  const searchInputRef = useRef(null);

  // Toast discreto estilo pill Apple
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  // Detecta rolagem para elevar sutilmente a barra translúcida superior
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 6);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Atalho Cmd+K / Ctrl+K para focar a busca instantânea
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchExpanded(true);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openSearchBar = () => {
    setIsSearchExpanded(true);
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  const closeSearchBar = () => {
    setSearchQuery('');
    setIsSearchExpanded(false);
  };

  useEffect(() => {
    cloudRepository.saveThemeMode(themeMode);
  }, [themeMode]);

  // Escuta preferência de tema do sistema operacional
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setSystemPrefersDark(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const isDarkTheme =
    themeMode === 'dark' || (themeMode === 'auto' && systemPrefersDark);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', isDarkTheme);
  }, [isDarkTheme]);

  // Marcas dinâmicas ordenadas
  const brands = useMemo(() => {
    const unique = new Set(
      items.map((item) => (item.brand || '').trim()).filter(Boolean)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [items]);

  useEffect(() => {
    if (selectedBrand !== 'Todas' && !brands.includes(selectedBrand)) {
      setSelectedBrand('Todas');
    }
  }, [brands, selectedBrand]);

  // Filtragem e ordenação instantânea
  const filteredItems = useMemo(() => {
    const q = searchQuery
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

    const filtered = items.filter((item) => {
      if (selectedCategory !== 'Todas' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== 'Todas' && (item.brand || '').trim() !== selectedBrand) {
        return false;
      }
      if (q) {
        const variantsText = Array.isArray(item.variants)
          ? item.variants.map((v) => v.name).join(' ')
          : '';
        const accessoriesText = items
          .filter((acc) => acc.parentId === item.id)
          .map((acc) => acc.name)
          .join(' ');
        const parentName = item.parentId
          ? items.find((p) => p.id === item.parentId)?.name || ''
          : '';
        const searchable = `${item.name} ${item.brand} ${item.category} ${variantsText} ${accessoriesText} ${parentName}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!searchable.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'added_oldest') {
      sorted.reverse();
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } else if (sortBy === 'name_desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name, 'pt-BR'));
    }
    return sorted;
  }, [items, searchQuery, selectedCategory, selectedBrand, sortBy]);

  // Mapas de relacionamento para variantes e acessórios vinculados
  const itemNameById = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      map[item.id] = item.name;
    });
    return map;
  }, [items]);

  const accessoriesByParentId = useMemo(() => {
    const grouped = {};
    items.forEach((item) => {
      if (item.parentId) {
        if (!grouped[item.parentId]) grouped[item.parentId] = [];
        grouped[item.parentId].push(item);
      }
    });
    return grouped;
  }, [items]);

  const toggleExpandItem = (id) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Ações rápidas da tabela (sincronizadas na nuvem)
  const handleDuplicateItem = async (item) => {
    const now = new Date().toISOString();
    const copy = {
      ...item,
      id: `item-${Date.now()}`,
      name: `${item.name} (Cópia)`,
      variants: Array.isArray(item.variants)
        ? item.variants.map((v, idx) => ({ ...v, id: `var-${Date.now()}-${idx}` }))
        : [],
      createdAt: now,
      updatedAt: now
    };
    setItems((prev) => [copy, ...prev]);
    try {
      await cloudRepository.saveItem(copy);
      showToast('Item duplicado na nuvem');
    } catch {
      showToast('Erro ao duplicar na nuvem');
    }
  };

  const handleDeleteItem = async (id) => {
    const orphanedAccessories = items.filter((i) => i.parentId === id);
    setItems((prev) =>
      prev
        .filter((i) => i.id !== id)
        .map((i) => (i.parentId === id ? { ...i, parentId: null } : i))
    );
    try {
      await cloudRepository.removeItem(id);
      await Promise.all(
        orphanedAccessories.map((acc) =>
          cloudRepository.saveItem({ ...acc, parentId: null })
        )
      );
      showToast('Item removido');
    } catch {
      showToast('Erro ao remover da nuvem');
    }
  };

  const handleAddCategory = (categoryName) => {
    const trimmed = (categoryName || '').trim();
    if (!trimmed) return '';
    const matched = categories.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (matched) return matched;
    cloudRepository.saveCategory(trimmed).catch(() => {});
    return trimmed;
  };

  const handleSaveItem = async (formData, newCategoryName) => {
    let finalCategory = formData.category;

    if (newCategoryName && newCategoryName.trim()) {
      finalCategory = handleAddCategory(newCategoryName);
    } else if (finalCategory) {
      handleAddCategory(finalCategory);
    }

    const now = new Date().toISOString();

    if (editingItem) {
      const updatedItem = {
        ...editingItem,
        ...formData,
        category: finalCategory,
        updatedAt: now
      };
      setItems((prev) =>
        prev.map((item) => (item.id === editingItem.id ? updatedItem : item))
      );
      try {
        await cloudRepository.saveItem(updatedItem);
        showToast('Sincronizado na nuvem');
      } catch {
        showToast('Erro ao salvar na nuvem');
      }
    } else {
      const newItem = {
        ...formData,
        id: `item-${Date.now()}`,
        category: finalCategory,
        createdAt: now,
        updatedAt: now
      };
      setItems((prev) => [newItem, ...prev]);
      if (
        (Array.isArray(newItem.variants) && newItem.variants.length > 0) ||
        newItem.parentId
      ) {
        setExpandedItems((prev) => ({
          ...prev,
          ...(Array.isArray(newItem.variants) && newItem.variants.length > 0
            ? { [newItem.id]: true }
            : {}),
          ...(newItem.parentId ? { [newItem.parentId]: true } : {})
        }));
      }
      try {
        await cloudRepository.saveItem(newItem);
        showToast('Item salvo na nuvem');
      } catch {
        showToast('Erro ao salvar na nuvem');
      }
    }

    setIsFormOpen(false);
    setEditingItem(null);
  };

  const openCreateModal = (e) => {
    setModalAnchor(captureAnchorFromEvent(e));
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const openEditModal = (item, e) => {
    setModalAnchor(captureAnchorFromEvent(e));
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleResetDemo = async () => {
    try {
      await cloudRepository.clearAll(items, categoryDocs);
      await cloudRepository.seedInitialItems(INITIAL_ITEMS);
      showToast('Exemplos restaurados na nuvem');
    } catch {
      showToast('Erro ao restaurar exemplos');
    }
    setIsSettingsOpen(false);
  };

  const handleClearAll = async () => {
    try {
      await cloudRepository.clearAll(items, categoryDocs);
      setItems([]);
      setCategoryDocs([]);
      showToast('Inventário limpo na nuvem');
    } catch {
      showToast('Erro ao limpar inventário');
    }
    setIsSettingsOpen(false);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategory !== 'Todas' ||
    selectedBrand !== 'Todas' ||
    sortBy !== 'added';

  return (
    <div
      className={`apple-app-shell ${
        isDarkTheme ? 'dark' : ''
      } min-h-screen w-full flex flex-col selection:bg-[#0071E3] selection:text-white`}
    >
      <style>{APPLE_DESIGN_STYLES}</style>

      {/* ==================================================================== */}
      {/* BARRA SUPERIOR TRANSLÚCIDA (CHROME) OTIMIZADA PARA IPHONE 17         */}
      {/* ==================================================================== */}
      <header
        className={`apple-chrome-bar apple-safe-top sticky top-0 z-20 w-full ${
          isScrolled ? 'is-scrolled' : ''
        }`}
      >
        <div className="w-full px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          {/* Lupa de Pesquisa Compacta (expande ao clicar) + Filtros Dinâmicos */}
          <div className="flex flex-1 items-center gap-2 min-w-0">
            <div
              onClick={() => {
                if (!isSearchExpanded) openSearchBar();
              }}
              className={`relative flex items-center transition-all duration-300 ease-out shrink-0 ${
                isSearchExpanded || searchQuery
                  ? 'w-52 sm:w-72 md:w-80'
                  : 'w-28 sm:w-32 cursor-pointer'
              }`}
            >
              <Search
                className={`w-[16px] h-[16px] transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10 ${
                  isSearchExpanded || searchQuery
                    ? 'text-[var(--apple-blue)]'
                    : 'text-[var(--apple-label-secondary)]'
                }`}
              />
              <input
                ref={searchInputRef}
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                placeholder="Buscar"
                onFocus={() => setIsSearchExpanded(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => {
                  if (!searchQuery.trim()) setIsSearchExpanded(false);
                }}
                aria-label="Buscar"
                className={`w-full h-11 sm:h-10 pl-9 text-[16px] sm:text-[13.5px] rounded-[12px] text-[var(--apple-label)] placeholder:text-[var(--apple-label-secondary)] focus:outline-none transition-all duration-300 ${
                  isSearchExpanded || searchQuery
                    ? 'pr-9 bg-[var(--apple-surface-elevated)] border border-[var(--apple-blue)] ring-3 ring-[#0071E3]/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                    : 'pr-3 apple-liquid-glass cursor-pointer'
                }`}
              />
              {(isSearchExpanded || searchQuery) && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeSearchBar();
                  }}
                  aria-label="Fechar busca"
                  className="apple-press apple-liquid-glass absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer z-10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filtros Horizontais Deslizáveis no iPhone (sem quebra de linha) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 min-w-0">
              {/* Filtro por Categoria */}
              <div className="relative shrink-0">
                <select
                  aria-label="Filtrar por categoria"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`apple-press apple-liquid-glass appearance-none h-11 sm:h-10 text-[13px] font-medium rounded-[12px] pl-3 pr-7 transition-all cursor-pointer focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 max-w-[132px] sm:max-w-none truncate ${
                    selectedCategory !== 'Todas'
                      ? '!bg-[#0071E3]/[0.16] !text-[var(--apple-blue)] !border-[#0071E3]/40'
                      : ''
                  }`}
                >
                  <option value="Todas">Categorias</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <SlidersHorizontal
                  className={`w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    selectedCategory !== 'Todas'
                      ? 'text-[var(--apple-blue)]'
                      : 'text-[var(--apple-label-tertiary)]'
                  }`}
                />
              </div>

              {/* Filtro por Marca */}
              <div className="relative shrink-0">
                <select
                  aria-label="Filtrar por marca"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className={`apple-press apple-liquid-glass appearance-none h-11 sm:h-10 text-[13px] font-medium rounded-[12px] pl-3 pr-7 transition-all cursor-pointer focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 max-w-[122px] sm:max-w-none truncate ${
                    selectedBrand !== 'Todas'
                      ? '!bg-[#0071E3]/[0.16] !text-[var(--apple-blue)] !border-[#0071E3]/40'
                      : ''
                  }`}
                >
                  <option value="Todas">Marcas</option>
                  {brands.map((brandItem) => (
                    <option key={brandItem} value={brandItem}>
                      {brandItem}
                    </option>
                  ))}
                </select>
                <Tag
                  className={`w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    selectedBrand !== 'Todas'
                      ? 'text-[var(--apple-blue)]'
                      : 'text-[var(--apple-label-tertiary)]'
                  }`}
                />
              </div>

              {/* Seletor de Ordenação */}
              <div className="relative shrink-0">
                <select
                  aria-label="Ordenar itens"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`apple-press apple-liquid-glass appearance-none h-11 sm:h-10 text-[13px] font-medium rounded-[12px] pl-3 pr-7 transition-all cursor-pointer focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 max-w-[128px] sm:max-w-none truncate ${
                    sortBy !== 'added'
                      ? '!bg-[#0071E3]/[0.16] !text-[var(--apple-blue)] !border-[#0071E3]/40'
                      : ''
                  }`}
                >
                  <option value="added">Adição (Recentes)</option>
                  <option value="added_oldest">Adição (Antigos)</option>
                  <option value="name_asc">Nome (A–Z)</option>
                  <option value="name_desc">Nome (Z–A)</option>
                </select>
                <ArrowUpDown
                  className={`w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    sortBy !== 'added'
                      ? 'text-[var(--apple-blue)]'
                      : 'text-[var(--apple-label-tertiary)]'
                  }`}
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchExpanded(false);
                    setSelectedCategory('Todas');
                    setSelectedBrand('Todas');
                    setSortBy('added');
                  }}
                  aria-label="Limpar filtros"
                  className="apple-press apple-liquid-glass shrink-0 h-11 sm:h-10 px-3 text-[12.5px] font-medium !text-[var(--apple-blue)] rounded-[12px] cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Ações à Direita com Alvo Tátil >= 44px */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Indicador de salvamento na nuvem (Cenoura fofa sem texto) */}
            <div
              title={
                syncStatus === 'synced'
                  ? 'Salvo na nuvem'
                  : syncStatus === 'connecting'
                  ? 'Salvando alterações...'
                  : 'Não salvo (offline)'
              }
              aria-label={
                syncStatus === 'synced'
                  ? 'Salvo na nuvem'
                  : syncStatus === 'connecting'
                  ? 'Salvando alterações'
                  : 'Não salvo'
              }
              className={`apple-liquid-glass w-11 h-11 sm:w-10 sm:h-10 rounded-[12px] flex items-center justify-center transition-all duration-300 ${
                syncStatus === 'synced'
                  ? '!bg-[#FF7A1A]/[0.18] !border-[#FF7A1A]/45 shadow-[0_2px_10px_rgba(255,122,26,0.18)]'
                  : syncStatus === 'connecting'
                  ? '!bg-[#F59E0B]/[0.18] !border-[#F59E0B]/45'
                  : '!bg-[#FF3B30]/[0.12] !border-[#FF3B30]/35'
              }`}
            >
              <CuteCarrotIcon status={syncStatus} />
            </div>

            <button
              type="button"
              onClick={(e) => {
                setSettingsAnchor(captureAnchorFromEvent(e));
                setIsSettingsOpen(true);
              }}
              title="Configurações"
              aria-label="Configurações"
              className="apple-press apple-liquid-glass w-11 h-11 sm:w-10 sm:h-10 rounded-[12px] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)] flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* TABELA PRINCIPAL DE INVENTÁRIO (TELA CHEIA COM MARGEM LIMPA)         */}
      {/* ==================================================================== */}
      <main className="flex-1 flex flex-col w-full px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-4 sm:pb-6">
        <section className="apple-elevated-card relative flex-1 flex flex-col rounded-[20px] sm:rounded-[18px] overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center">
              <div
                style={{
                  backgroundColor: 'var(--apple-surface-secondary)',
                  borderColor: 'var(--apple-hairline)'
                }}
                className="w-14 h-14 rounded-[18px] border text-[var(--apple-label-tertiary)] flex items-center justify-center mb-4"
              >
                <Package className="w-7 h-7 stroke-[1.6]" />
              </div>
              <h3 className="apple-title-optical text-[16px] font-semibold text-[var(--apple-label)]">
                Nenhum item encontrado
              </h3>
              <p className="text-[13.5px] text-[var(--apple-label-secondary)] mt-1 max-w-sm leading-relaxed">
                {items.length === 0
                  ? 'Seu inventário está vazio. Toque no botão + no canto inferior direito para começar.'
                  : 'Nenhum item corresponde aos filtros ativos no momento.'}
              </p>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchExpanded(false);
                    setSelectedCategory('Todas');
                    setSelectedBrand('Todas');
                    setSortBy('added');
                  }}
                  className="apple-press apple-liquid-glass mt-4 px-4 py-2 rounded-[12px] text-[13.5px] font-medium !text-[var(--apple-blue)] cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto pb-20">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    style={{
                      borderColor: 'var(--apple-hairline)',
                      backgroundColor: 'var(--apple-surface-secondary)'
                    }}
                    className="border-b text-[11px] sm:text-[11.5px] font-semibold text-[var(--apple-label-tertiary)] uppercase tracking-[0.04em]"
                  >
                    <th className="py-3 pl-[44px] sm:pl-[52px] pr-2 sm:pr-3">Produto</th>
                    <th className="py-3 px-3 hidden md:table-cell">Marca</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Categoria</th>
                    <th className="py-3 pl-2 sm:pl-3 pr-3.5 sm:pr-5 text-right w-14 sm:w-16" aria-label="Ações" />
                  </tr>
                </thead>
                <tbody
                  style={{ borderColor: 'var(--apple-hairline)' }}
                  className="divide-y divide-black/[0.05] dark:divide-white/[0.07] text-[14px]"
                >
                  {filteredItems.map((item) => {
                    const hasVariants =
                      Array.isArray(item.variants) && item.variants.length > 0;
                    const linkedAccessories = accessoriesByParentId[item.id] || [];
                    const hasChildren = hasVariants || linkedAccessories.length > 0;
                    const isExpanded = Boolean(expandedItems[item.id]);

                    return (
                      <React.Fragment key={item.id}>
                        <tr
                          onClick={
                            hasChildren ? () => toggleExpandItem(item.id) : undefined
                          }
                          className={`apple-table-row group transition-colors duration-150 ${
                            hasChildren ? 'cursor-pointer' : ''
                          }`}
                        >
                          {/* Coluna Produto: Chevron + Nome + Badges Variantes/Acessórios */}
                          <td className="py-3.5 sm:py-4 pl-3.5 sm:pl-5 pr-2 sm:pr-3 align-middle">
                            <div className="flex items-center gap-2.5 sm:gap-3">
                              {/* Indicador de Expansão Matriz (largura idêntica em todas as linhas) */}
                              {hasChildren ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleExpandItem(item.id);
                                  }}
                                  aria-label={
                                    isExpanded
                                      ? 'Recolher detalhes'
                                      : 'Expandir variantes e acessórios'
                                  }
                                  className="apple-press w-6 h-6 -ml-1 rounded-[8px] text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label)] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] flex items-center justify-center shrink-0 cursor-pointer"
                                >
                                  <ChevronRight
                                    className={`w-4 h-4 transition-transform duration-200 ease-out ${
                                      isExpanded
                                        ? 'rotate-90 text-[var(--apple-label)]'
                                        : ''
                                    }`}
                                  />
                                </button>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="w-6 h-6 -ml-1 shrink-0 inline-block"
                                />
                              )}

                              {/* Nome e Metadados Centralizados Verticalmente */}
                              <div className="min-w-0 flex flex-col justify-center">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-medium text-[var(--apple-label)] text-[14.5px] sm:text-[14px] leading-[1.35] line-clamp-2">
                                    {item.name}
                                  </span>

                                  {hasVariants && (
                                    <span
                                      style={{
                                        backgroundColor: 'var(--apple-pill-bg)',
                                        borderColor: 'var(--apple-hairline)'
                                      }}
                                      className="apple-tabular hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-[var(--apple-label-secondary)] border"
                                    >
                                      <Layers className="w-3 h-3 text-[var(--apple-label-tertiary)]" />
                                      {item.variants.length}
                                    </span>
                                  )}

                                  {linkedAccessories.length > 0 && (
                                    <span className="apple-tabular hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0071E3]/[0.1] text-[var(--apple-blue)] border border-[#0071E3]/25">
                                      <Link2 className="w-3 h-3" />
                                      {linkedAccessories.length}
                                    </span>
                                  )}
                                </div>

                                {(item.brand ||
                                  hasVariants ||
                                  linkedAccessories.length > 0 ||
                                  item.category) && (
                                  <div className="sm:hidden flex flex-wrap items-center gap-1.5 mt-1 empty:hidden">
                                    {item.brand && (
                                      <span className="text-[12px] text-[var(--apple-label-secondary)]">
                                        {item.brand}
                                      </span>
                                    )}
                                    {hasVariants && (
                                      <span
                                        style={{
                                          backgroundColor: 'var(--apple-pill-bg)',
                                          borderColor: 'var(--apple-hairline)'
                                        }}
                                        className="apple-tabular inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-[var(--apple-label-secondary)] border"
                                      >
                                        <Layers className="w-3 h-3 text-[var(--apple-label-tertiary)]" />
                                        {item.variants.length}
                                      </span>
                                    )}
                                    {linkedAccessories.length > 0 && (
                                      <span className="apple-tabular inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0071E3]/[0.1] text-[var(--apple-blue)] border border-[#0071E3]/25">
                                        <Link2 className="w-3 h-3" />
                                        {linkedAccessories.length}
                                      </span>
                                    )}
                                    {item.category && (
                                      <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium border ${getCategoryPillStyle(
                                          item.category
                                        )}`}
                                      >
                                        {item.category}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Coluna Marca */}
                          <td className="py-3.5 px-3 align-middle hidden md:table-cell whitespace-nowrap">
                            {item.brand ? (
                              <span className="text-[13.5px] font-medium text-[var(--apple-label-secondary)]">
                                {item.brand}
                              </span>
                            ) : (
                              <span className="text-[13px] text-[var(--apple-label-tertiary)] opacity-50">
                                —
                              </span>
                            )}
                          </td>

                          {/* Coluna Categoria */}
                          <td className="py-3.5 px-3 align-middle hidden sm:table-cell whitespace-nowrap">
                            {item.category ? (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${getCategoryPillStyle(
                                  item.category
                                )}`}
                              >
                                {item.category}
                              </span>
                            ) : (
                              <span className="text-[13px] text-[var(--apple-label-tertiary)] opacity-50">
                                —
                              </span>
                            )}
                          </td>

                          {/* Coluna de Ações (Editar) */}
                          <td
                            onClick={(e) => e.stopPropagation()}
                            className="py-3 sm:py-3.5 pl-2 sm:pl-3 pr-3 sm:pr-5 align-middle text-right whitespace-nowrap"
                          >
                            <div className="inline-flex items-center justify-end">
                              <button
                                type="button"
                                onClick={(e) => openEditModal(item, e)}
                                title="Editar item"
                                aria-label="Editar item"
                                className="apple-press apple-liquid-glass w-9 h-9 sm:w-8 sm:h-8 rounded-[10px] text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)] flex items-center justify-center cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Linhas de Expansão Matriz (Variantes) */}
                        {hasVariants &&
                          isExpanded &&
                          item.variants.map((variant, vIdx) => {
                            const isLastRow =
                              vIdx === item.variants.length - 1 &&
                              linkedAccessories.length === 0;

                            return (
                              <tr
                                key={variant.id}
                                className={`apple-matrix-row apple-matrix-bg transition-colors ${
                                  !isLastRow
                                    ? 'border-b border-black/[0.04] dark:border-white/[0.05]'
                                    : ''
                                }`}
                              >
                                {/* Hierarquia Espacial + Nome da Variante */}
                                <td className="py-2.5 pl-3.5 sm:pl-5 pr-2 sm:pr-3 align-middle">
                                  <div className="flex items-center gap-2.5 sm:gap-3 pl-4 sm:pl-7">
                                    {/* Conector de Árvore Apple Outline */}
                                    <span
                                      aria-hidden="true"
                                      style={{ borderColor: 'var(--apple-tree-line)' }}
                                      className="w-3.5 h-4 border-l-[1.5px] border-b-[1.5px] rounded-bl-[6px] -mt-2 shrink-0"
                                    />

                                    <div className="min-w-0 flex items-center gap-1.5">
                                      <span className="text-[13.5px] font-medium text-[var(--apple-label)] block truncate">
                                        {variant.name}
                                      </span>
                                      <Layers className="sm:hidden w-3 h-3 text-[var(--apple-label-tertiary)] shrink-0" />
                                    </div>
                                  </div>
                                </td>

                                {/* Marca (vazia na linha de variante) */}
                                <td className="py-2.5 px-3 align-middle hidden md:table-cell whitespace-nowrap" />

                                {/* Categoria (ícone de camada na linha de variante) */}
                                <td className="py-2.5 px-3 align-middle hidden sm:table-cell whitespace-nowrap">
                                  <span
                                    style={{
                                      backgroundColor: 'var(--apple-pill-bg)',
                                      borderColor: 'var(--apple-hairline)'
                                    }}
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium text-[var(--apple-label-secondary)] border"
                                  >
                                    <Layers className="w-3 h-3 text-[var(--apple-label-tertiary)]" />
                                  </span>
                                </td>

                                {/* Célula direita vazia para manter o alinhamento da matriz */}
                                <td className="py-2.5 pl-2 sm:pl-3 pr-3.5 sm:pr-5 align-middle" />
                              </tr>
                            );
                          })}

                        {/* Linhas de Expansão Matriz (Acessórios vinculados a este item) */}
                        {linkedAccessories.length > 0 &&
                          isExpanded &&
                          linkedAccessories.map((acc, aIdx) => {
                            const isLastAccessory = aIdx === linkedAccessories.length - 1;

                            return (
                              <tr
                                key={`acc-${item.id}-${acc.id}`}
                                className={`apple-matrix-row apple-matrix-bg transition-colors ${
                                  !isLastAccessory
                                    ? 'border-b border-black/[0.04] dark:border-white/[0.05]'
                                    : ''
                                }`}
                              >
                                <td className="py-2.5 pl-3.5 sm:pl-5 pr-2 sm:pr-3 align-middle">
                                  <div className="flex items-center gap-2.5 sm:gap-3 pl-4 sm:pl-7">
                                    <span
                                      aria-hidden="true"
                                      className="w-3.5 h-4 border-l-[1.5px] border-b-[1.5px] border-[#0071E3]/40 rounded-bl-[6px] -mt-2 shrink-0"
                                    />

                                    <div className="min-w-0 flex items-center gap-1.5">
                                      <span className="text-[13.5px] font-medium text-[var(--apple-label)] block truncate">
                                        {acc.name}
                                      </span>
                                      <Link2 className="sm:hidden w-3 h-3 text-[var(--apple-blue)] shrink-0" />
                                    </div>
                                  </div>
                                </td>

                                <td className="py-2.5 px-3 align-middle hidden md:table-cell whitespace-nowrap">
                                  <span className="text-[12.5px] text-[var(--apple-label-tertiary)]">
                                    {acc.brand || '—'}
                                  </span>
                                </td>

                                <td className="py-2.5 px-3 align-middle hidden sm:table-cell whitespace-nowrap">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0071E3]/[0.1] text-[var(--apple-blue)] border border-[#0071E3]/25">
                                    <Link2 className="w-3 h-3" />
                                  </span>
                                </td>

                                <td className="py-2.5 pl-2 sm:pl-3 pr-3.5 sm:pr-5 align-middle" />
                              </tr>
                            );
                          })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ==================================================================== */}
      {/* BOTÃO TRANSLÚCIDO FIXO ACOMPANHANDO A TELA (SOMENTE +)               */}
      {/* ==================================================================== */}
      <button
        type="button"
        onClick={openCreateModal}
        aria-label="Novo item"
        title="Novo item"
        style={{
          bottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))',
          right: 'max(1.25rem, env(safe-area-inset-right, 1.25rem))'
        }}
        className="apple-press apple-liquid-glass-primary fixed z-30 inline-flex items-center justify-center w-14 h-14 rounded-full cursor-pointer"
      >
        <Plus className="w-6 h-6 stroke-[2.4]" />
      </button>

      {/* ==================================================================== */}
      {/* MODAIS & SHEETS COM FÍSICA APPLE                                     */}
      {/* ==================================================================== */}
      {isFormOpen && (
        <ItemFormModal
          initialData={editingItem}
          items={items}
          categories={categories}
          brands={brands}
          anchorPoint={modalAnchor}
          onAddCategory={handleAddCategory}
          onDuplicate={(itemToCopy) => {
            handleDuplicateItem(itemToCopy);
            setIsFormOpen(false);
            setEditingItem(null);
          }}
          onDelete={(idToDelete) => {
            handleDeleteItem(idToDelete);
            setIsFormOpen(false);
            setEditingItem(null);
          }}
          onClose={() => {
            setIsFormOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveItem}
        />
      )}

      {isSettingsOpen && (
        <SettingsSheetModal
          anchorPoint={settingsAnchor}
          themeMode={themeMode}
          onChangeThemeMode={setThemeMode}
          onClose={() => setIsSettingsOpen(false)}
          onResetDemo={handleResetDemo}
          onClearAll={handleClearAll}
        />
      )}

      {/* ==================================================================== */}
      {/* TOAST PILL DISCRETO (RESPEITA HOME INDICATOR DO IPHONE)              */}
      {/* ==================================================================== */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))' }}
          className="apple-toast-enter fixed left-1/2 -translate-x-1/2 z-50 bg-[#1D1D1F]/92 dark:bg-[#2C2C2E]/95 backdrop-blur-md text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.28)] border border-white/12 flex items-center gap-2 whitespace-nowrap"
        >
          <span className="w-4 h-4 rounded-full bg-[#34C759]/20 text-[#34C759] flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[2.75]" />
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODAL DE CONFIGURAÇÕES COM FÍSICA DE SHEET APPLE
// ============================================================================
function SettingsSheetModal({
  anchorPoint,
  themeMode,
  onChangeThemeMode,
  onClose,
  onResetDemo,
  onClearAll
}) {
  const [confirmingClearAll, setConfirmingClearAll] = useState(false);

  const { sheetRef, backdropRef, transformOrigin, dragHandlers } = useAppleSheetPhysics(
    true,
    onClose,
    anchorPoint
  );

  const themeOptions = [
    { id: 'light', label: 'Claro', icon: Sun },
    { id: 'dark', label: 'Escuro', icon: Moon },
    { id: 'auto', label: 'Automático', icon: Monitor }
  ];

  return (
    <div
      ref={backdropRef}
      onClick={onClose}
      className="apple-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transformOrigin,
          backgroundColor: 'var(--apple-surface-elevated)',
          borderColor: 'var(--apple-hairline-strong)'
        }}
        className="apple-sheet-enter rounded-[22px] max-w-md w-full overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.3)] border"
      >
        <div
          {...dragHandlers}
          style={{ borderColor: 'var(--apple-hairline)' }}
          className="px-6 pt-2.5 pb-4 border-b cursor-grab active:cursor-grabbing select-none touch-none"
        >
          <div className="w-9 h-1 rounded-full bg-black/[0.16] dark:bg-white/[0.2] mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <h3 className="apple-title-optical text-[16px] font-semibold text-[var(--apple-label)]">
              Configurações
            </h3>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Fechar configurações"
              className="apple-press apple-liquid-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Aparência / Modo de Cor */}
          <div>
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[var(--apple-label-tertiary)] mb-2.5">
              Aparência
            </h4>
            <div
              style={{
                backgroundColor: 'var(--apple-surface-secondary)',
                borderColor: 'var(--apple-hairline)'
              }}
              className="grid grid-cols-3 gap-1 p-1 rounded-[13px] border"
            >
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeThemeMode(opt.id)}
                    className={`apple-press py-2 px-2.5 rounded-[10px] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'apple-liquid-glass text-[var(--apple-label)]'
                        : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[var(--apple-label-tertiary)] mb-2.5">
              Gerenciamento do inventário
            </h4>
            <div className="space-y-2">
              <button
                type="button"
                onClick={onResetDemo}
                className="apple-press apple-liquid-glass w-full px-4 py-3 rounded-[13px] text-left text-[13.5px] font-medium text-[var(--apple-label)] flex items-center justify-between cursor-pointer"
              >
                <span>Restaurar itens de exemplo</span>
                <RefreshCw className="w-4 h-4 text-[var(--apple-label-tertiary)]" />
              </button>

              {!confirmingClearAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmingClearAll(true)}
                  className="apple-press apple-liquid-glass w-full px-4 py-3 rounded-[13px] text-left text-[13.5px] font-medium !text-[var(--apple-red)] flex items-center justify-between cursor-pointer"
                >
                  <span>Limpar todos os itens e categorias</span>
                  <Trash2 className="w-4 h-4 text-[var(--apple-red)]" />
                </button>
              ) : (
                <div
                  style={{
                    backgroundColor: 'var(--apple-surface-secondary)',
                    borderColor: 'rgba(255, 59, 48, 0.35)'
                  }}
                  className="p-3.5 rounded-[13px] border space-y-2.5"
                >
                  <p className="text-[13px] font-medium text-[var(--apple-label)]">
                    Você tem certeza que deseja apagar tudo?
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingClearAll(false)}
                      className="apple-press apple-liquid-glass px-3 py-1.5 rounded-[9px] text-[12.5px] font-medium text-[var(--apple-label-secondary)] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={onClearAll}
                      className="apple-press px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold bg-[#FF3B30] text-white cursor-pointer"
                    >
                      Sim, apagar tudo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FORMULÁRIO MODAL DE CADASTRO / EDIÇÃO MINIMALISTA & VARIANTES
// ============================================================================
function ItemFormModal({
  initialData,
  items = [],
  categories,
  brands = [],
  anchorPoint,
  onAddCategory,
  onDuplicate,
  onDelete,
  onClose,
  onSave
}) {
  const isEditing = Boolean(initialData);
  const hasCategories = categories.length > 0;
  const hasBrands = brands.length > 0;

  const { sheetRef, backdropRef, transformOrigin, dragHandlers } = useAppleSheetPhysics(
    true,
    onClose,
    anchorPoint
  );

  const [name, setName] = useState(initialData?.name || '');
  const [brand, setBrand] = useState(initialData?.brand || '');
  const [isCreatingBrand, setIsCreatingBrand] = useState(
    !hasBrands || Boolean(initialData?.brand && !brands.includes(initialData.brand))
  );
  const [newBrandName, setNewBrandName] = useState('');
  const [localBrands, setLocalBrands] = useState(brands);

  const [category, setCategory] = useState(initialData?.category || categories[0] || '');
  const [parentId, setParentId] = useState(initialData?.parentId || '');
  const [variants, setVariants] = useState(
    Array.isArray(initialData?.variants) ? initialData.variants : []
  );
  const [isCreatingCategory, setIsCreatingCategory] = useState(!hasCategories);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Itens elegíveis como item principal (exclui o próprio item sendo editado e evita ciclos)
  const availableParentItems = useMemo(() => {
    return items.filter(
      (candidate) =>
        candidate.id !== initialData?.id && candidate.parentId !== initialData?.id
    );
  }, [items, initialData]);

  // Gerenciamento de Variantes
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}-${prev.length}`,
        name: ''
      }
    ]);
  };

  const handleUpdateVariant = (id, patch) => {
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const handleRemoveVariant = (id) => {
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  // Confirmação de categoria via Enter sem submeter o formulário principal
  const handleConfirmCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const savedCategory = onAddCategory(trimmed);
    setCategory(savedCategory);
    setNewCategoryName('');
    setIsCreatingCategory(false);
  };

  const handleCategoryKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleConfirmCategory();
    }
  };

  // Confirmação de nova marca via Enter sem submeter o formulário principal
  const handleConfirmBrand = () => {
    const trimmed = newBrandName.trim();
    if (!trimmed) return;
    const matched = localBrands.find((b) => b.toLowerCase() === trimmed.toLowerCase());
    const finalBrandName = matched || trimmed;
    if (!matched) {
      setLocalBrands((prev) =>
        [...prev, trimmed].sort((a, b) => a.localeCompare(b, 'pt-BR'))
      );
    }
    setBrand(finalBrandName);
    setNewBrandName('');
    setIsCreatingBrand(false);
  };

  const handleBrandKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleConfirmBrand();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanVariants = variants
      .filter((v) => v.name && v.name.trim())
      .map((v) => ({
        id: v.id,
        name: v.name.trim()
      }));

    const finalBrand = isCreatingBrand ? newBrandName.trim() : brand.trim();

    onSave(
      {
        name: name.trim(),
        brand: finalBrand,
        category: isCreatingCategory ? newCategoryName.trim() : category,
        parentId: parentId || null,
        variants: cleanVariants
      },
      isCreatingCategory ? newCategoryName : ''
    );
  };

  return (
    <div
      ref={backdropRef}
      onClick={onClose}
      className="apple-backdrop-enter fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
    >
      <div
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transformOrigin,
          backgroundColor: 'var(--apple-surface-elevated)',
          borderColor: 'var(--apple-hairline-strong)'
        }}
        className="apple-sheet-enter apple-safe-bottom rounded-t-[26px] sm:rounded-[22px] max-w-lg w-full shadow-[0_24px_64px_rgba(0,0,0,0.3)] border overflow-hidden mt-auto sm:my-auto"
      >
        {/* Alça de Arrasto + Cabeçalho Limpo do Sheet */}
        <div
          {...dragHandlers}
          style={{ borderColor: 'var(--apple-hairline)' }}
          className="px-6 pt-2.5 pb-3.5 border-b cursor-grab active:cursor-grabbing select-none touch-none"
        >
          <div className="w-9 h-1 rounded-full bg-black/[0.16] dark:bg-white/[0.2] mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <h2 className="apple-title-optical text-[17px] font-semibold text-[var(--apple-label)]">
              {isEditing ? 'Editar item' : 'Novo item'}
            </h2>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Fechar janela"
              className="apple-press apple-liquid-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Nome do Produto */}
          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-medium text-[var(--apple-label)]">
              Nome do produto
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
            />
          </div>

          {/* Marca (Selecionável como Categoria) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-medium text-[var(--apple-label)]">
                Marca
              </label>
              {localBrands.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCreatingBrand(!isCreatingBrand)}
                  className="text-[12.5px] font-medium text-[var(--apple-blue)] hover:underline underline-offset-2 cursor-pointer"
                >
                  {isCreatingBrand ? 'Selecionar existente' : '+ Nova marca'}
                </button>
              )}
            </div>

            {isCreatingBrand || localBrands.length === 0 ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  onKeyDown={handleBrandKeyDown}
                  placeholder="Nome da marca"
                  className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
                />
                {newBrandName.trim() && (
                  <button
                    type="button"
                    onClick={handleConfirmBrand}
                    title="Confirmar marca"
                    className="apple-press apple-liquid-glass-primary px-3.5 py-2 rounded-[11px] text-[13px] font-medium cursor-pointer shrink-0 flex items-center gap-1"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 cursor-pointer transition-all"
              >
                <option value="">Sem marca</option>
                {localBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Categoria */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[12.5px] font-medium text-[var(--apple-label)]">
                Categoria
              </label>
              {hasCategories && (
                <button
                  type="button"
                  onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                  className="text-[12.5px] font-medium text-[var(--apple-blue)] hover:underline underline-offset-2 cursor-pointer"
                >
                  {isCreatingCategory ? 'Selecionar existente' : '+ Nova categoria'}
                </button>
              )}
            </div>

            {isCreatingCategory || !hasCategories ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={handleCategoryKeyDown}
                  placeholder="Nome da categoria"
                  className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
                />
                {newCategoryName.trim() && (
                  <button
                    type="button"
                    onClick={handleConfirmCategory}
                    title="Confirmar categoria"
                    className="apple-press apple-liquid-glass-primary px-3.5 py-2 rounded-[11px] text-[13px] font-medium cursor-pointer shrink-0 flex items-center gap-1"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 cursor-pointer transition-all"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Vínculo como Acessório de Outro Item */}
          {availableParentItems.length > 0 && (
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--apple-label)]">
                <Link2 className="w-3.5 h-3.5 text-[var(--apple-blue)]" />
                Acessório de
              </label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="apple-input w-full px-3.5 py-2.5 sm:py-2 text-[16px] sm:text-[14px] border rounded-[11px] focus:outline-none focus:ring-3 focus:ring-[#0071E3]/15 cursor-pointer transition-all"
              >
                <option value="">Nenhum</option>
                {availableParentItems.map((parentOption) => (
                  <option key={parentOption.id} value={parentOption.id}>
                    {parentOption.name}
                    {parentOption.brand ? ` (${parentOption.brand})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Variantes do produto */}
          <div
            style={{
              backgroundColor: 'var(--apple-surface-secondary)',
              borderColor: 'var(--apple-hairline)'
            }}
            className="space-y-2.5 p-3.5 rounded-[14px] border"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[12.5px] font-medium text-[var(--apple-label)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[var(--apple-label-secondary)]" />
                Variantes
              </h3>
              <button
                type="button"
                onClick={handleAddVariant}
                className="apple-press apple-liquid-glass inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] text-[12px] font-medium cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--apple-blue)]" />
                Adicionar
              </button>
            </div>

            {variants.length > 0 && (
              <div className="space-y-2 pt-0.5">
                {variants.map((v) => (
                  <div key={v.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={v.name}
                      onChange={(e) => handleUpdateVariant(v.id, { name: e.target.value })}
                      className="apple-control flex-1 min-w-0 px-3 py-2 sm:py-1.5 text-[16px] sm:text-[13.5px] border rounded-[10px] focus:outline-none focus:border-[var(--apple-blue)] focus:ring-3 focus:ring-[#0071E3]/15 transition-all"
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(v.id)}
                      aria-label="Remover variante"
                      className="apple-press apple-liquid-glass p-2 rounded-[9px] text-[var(--apple-label-tertiary)] hover:!text-[var(--apple-red)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rodapé de Ações */}
          <div
            style={{ borderColor: 'var(--apple-hairline)' }}
            className="pt-3 flex items-center justify-between gap-2 border-t"
          >
            {isEditing ? (
              <div className="flex items-center gap-1.5">
                {onDuplicate && (
                  <button
                    type="button"
                    onClick={() => onDuplicate(initialData)}
                    className="apple-press apple-liquid-glass inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)] rounded-[11px] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicar</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(initialData.id)}
                    className="apple-press apple-liquid-glass inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium !text-[var(--apple-red)] rounded-[11px] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                )}
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="apple-press apple-liquid-glass px-3.5 py-2 text-[13.5px] font-medium text-[var(--apple-label-secondary)] hover:text-[var(--apple-label)] rounded-[11px] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="apple-press apple-liquid-glass-primary px-4.5 py-2 text-[13.5px] font-medium rounded-[11px] cursor-pointer"
              >
                {isEditing ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
