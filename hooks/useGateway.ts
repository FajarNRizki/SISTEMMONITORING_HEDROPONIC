'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { TelemetryData, NodeType, GATEWAY_CONFIG } from '@/types/hydroponic';
import { fetchLatestTelemetry, fetchHistoryData } from '@/lib/gateway-api';

const STORAGE_KEY = 'hydrosmart_selected_node';

export function getPersistedNode(): NodeType {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'vertikal' || saved === 'dft') return saved;
  }
  return 'dft'; // Default to DFT
}

export function setPersistedNode(node: NodeType) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, node);
    window.dispatchEvent(new CustomEvent('hydrosmart_node_changed', { detail: node }));
  }
}

interface UseGatewayReturn {
  selectedNode: NodeType;
  setSelectedNode: (node: NodeType) => void;
  latestData: TelemetryData | null;
  historyData: TelemetryData[];
  isOnline: boolean;
  nodeStatusText: string;
  lastUpdated: string;
  errorMessage: string | null;
  isLoading: boolean;
}

/**
 * Custom hook that manages real-time polling of the Raspberry Pi gateway per node (DFT / Vertikal).
 * Selected node is strictly persisted in localStorage across page navigations.
 * Polls every 3 seconds, evaluates node online/offline status based on a 15-second timestamp freshness window,
 * and maintains rolling history.
 */
export function useGateway(): UseGatewayReturn {
  const [selectedNode, setSelectedNodeState] = useState<NodeType>('dft');
  const [latestData, setLatestData] = useState<TelemetryData | null>(null);
  const [historyData, setHistoryData] = useState<TelemetryData[]>([]);
  const [isOnline, setIsOnline] = useState(false);
  const [nodeStatusText, setNodeStatusText] = useState('Node Tidak Aktif');
  const [lastUpdated, setLastUpdated] = useState('-');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const failCountRef = useRef(0);
  const rollingHistoryRef = useRef<Record<string, TelemetryData[]>>({ dft: [], vertikal: [] });

  // Load persisted node on mount and listen to cross-page/component changes
  useEffect(() => {
    setSelectedNodeState(getPersistedNode());

    const handleNodeChange = (e: Event) => {
      const customEvent = e as CustomEvent<NodeType>;
      if (customEvent.detail === 'vertikal' || customEvent.detail === 'dft') {
        setSelectedNodeState(customEvent.detail);
      } else {
        setSelectedNodeState(getPersistedNode());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === 'vertikal' || e.newValue === 'dft')) {
        setSelectedNodeState(e.newValue);
      }
    };

    window.addEventListener('hydrosmart_node_changed', handleNodeChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('hydrosmart_node_changed', handleNodeChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setSelectedNode = useCallback((node: NodeType) => {
    setSelectedNodeState(node);
    setPersistedNode(node);
  }, []);

  // Fetch latest telemetry from the selected node ('dft' or 'vertikal')
  const fetchTelemetry = useCallback(async () => {
    try {
      const data = await fetchLatestTelemetry(selectedNode);
      setLatestData(data);
      setErrorMessage(null);
      setLastUpdated(new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }));
      failCountRef.current = 0;

      // ─── Logika Deteksi Status Real-Time Online/Offline (15 Detik) ───
      let active = false;
      if (data?.timestamp) {
        const timeMs = new Date(data.timestamp.replace(' ', 'T')).getTime();
        if (!isNaN(timeMs)) {
          const diffSec = (Date.now() - timeMs) / 1000;
          // Node dianggap ONLINE jika data dikirim kurang dari 15 detik yang lalu
          if (diffSec >= -5 && diffSec <= 15) {
            active = true;
          }
        }
      }

      setIsOnline(active);
      setNodeStatusText(active ? 'ONLINE' : 'Node Tidak Aktif');

      // Update rolling history buffer for this node
      if (data) {
        const curBuf = rollingHistoryRef.current[selectedNode] || [];
        if (curBuf.length === 0) {
          // Provide initial baseline points anchored on live reading
          const initialPoints: TelemetryData[] = Array.from({ length: 6 }, (_, i) => {
            const pastTime = new Date(Date.now() - (5 - i) * 3000);
            const safePh = data.ph ?? 10.3;
            const safeTds = data.tds ?? 5.2;
            const safeTemp = data.temperature ?? 24.3;
            return {
              ...data,
              id: (data.id || 100) - (5 - i),
              timestamp: pastTime.toISOString().replace('T', ' ').substring(0, 19),
              ph: Number((safePh + (i === 5 ? 0 : Math.sin(i) * 0.04)).toFixed(2)),
              tds: Math.max(0, Number((safeTds + (i === 5 ? 0 : Math.cos(i) * 0.2)).toFixed(1))),
              temperature: Number((safeTemp + (i === 5 ? 0 : Math.sin(i) * 0.1)).toFixed(1)),
            };
          });
          rollingHistoryRef.current[selectedNode] = initialPoints;
          if (selectedNode === 'vertikal') {
            setHistoryData(initialPoints);
          }
        } else {
          const isDuplicate = curBuf[curBuf.length - 1].timestamp === data.timestamp;
          if (!isDuplicate) {
            const updated = [...curBuf, data].slice(-20);
            rollingHistoryRef.current[selectedNode] = updated;
            if (selectedNode === 'vertikal') {
              setHistoryData(updated);
            }
          }
        }
      }
    } catch (err) {
      failCountRef.current += 1;
      setIsOnline(false);
      setNodeStatusText('Node Tidak Aktif');
      if (failCountRef.current >= 2) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Koneksi ke gateway terputus'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedNode]);

  // Fetch history data (if DFT, fetch from server API; if Vertikal, use rolling buffer)
  const fetchHistory = useCallback(async () => {
    if (selectedNode === 'dft') {
      try {
        const history = await fetchHistoryData();
        if (Array.isArray(history) && history.length > 0) {
          setHistoryData(history);
          rollingHistoryRef.current.dft = history;
        }
      } catch {
        // Silently ignore history fetch failures
      }
    } else {
      // For vertikal, keep accumulated rolling history
      const vertikalHistory = rollingHistoryRef.current.vertikal;
      if (vertikalHistory.length > 0) {
        setHistoryData(vertikalHistory);
      }
    }
  }, [selectedNode]);

  // Polling interval whenever selectedNode changes
  useEffect(() => {
    setIsLoading(true);
    failCountRef.current = 0;

    // Immediate fetch on node switch
    fetchTelemetry();
    fetchHistory();

    // Set up polling interval every 3 seconds
    const interval = setInterval(() => {
      fetchTelemetry();
      fetchHistory();
    }, GATEWAY_CONFIG.pollingInterval);

    return () => clearInterval(interval);
  }, [fetchTelemetry, fetchHistory]);

  return {
    selectedNode,
    setSelectedNode,
    latestData,
    historyData,
    isOnline,
    nodeStatusText,
    lastUpdated,
    errorMessage,
    isLoading,
  };
}
