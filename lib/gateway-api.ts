import { TelemetryData, NodeType } from '@/types/hydroponic';

/**
 * Fetch the latest telemetry reading from a specific system/node module.
 * Strictly uses relative path (/api/telemetry/latest?system=DFT|VERTICAL)
 * forwarded by Next.js rewrites to http://127.0.0.1:5000/api/telemetry/latest.
 */
export async function fetchLatestTelemetry(nodeOrSystem: NodeType | 'DFT' | 'VERTICAL' = 'DFT'): Promise<TelemetryData> {
  const isVert =
    String(nodeOrSystem).toLowerCase() === 'vertikal' ||
    String(nodeOrSystem).toUpperCase() === 'VERTICAL';
  const system = isVert ? 'VERTICAL' : 'DFT';
  const node = isVert ? 'vertikal' : 'dft';

  const res = await fetch(`/api/telemetry/latest?system=${system}&node=${node}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Gateway error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

/**
 * Fetch historical telemetry data for charts and analysis.
 * Uses relative path (/api/telemetry/history).
 */
export async function fetchHistoryData(
  nodeOrSystem: NodeType | 'DFT' | 'VERTICAL' = 'dft',
  hours: number = 24
): Promise<TelemetryData[]> {
  const isVert =
    String(nodeOrSystem).toLowerCase() === 'vertikal' ||
    String(nodeOrSystem).toUpperCase() === 'VERTICAL';
  const system = isVert ? 'VERTICAL' : 'DFT';
  const node = isVert ? 'vertikal' : 'dft';

  const res = await fetch(`/api/telemetry/history?system=${system}&node=${node}&hours=${hours}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`History fetch failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Send actuator control command (solenoid valve / peristaltic pumps).
 * Strictly POST /api/actuator/control
 */
export async function controlActuator(
  actuatorId: string,
  state: boolean,
  system?: string
): Promise<{ success: boolean; message?: string }> {
  const res = await fetch('/api/actuator/control', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actuator: actuatorId, state, system }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Actuator control failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Update setpoint configuration.
 * POST /api/setpoints
 */
export async function updateSetpoints(setpoints: {
  ph_min: number;
  ph_max: number;
  tds_min: number;
  tds_max: number;
}): Promise<{ success: boolean }> {
  const res = await fetch('/api/setpoints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(setpoints),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`Setpoints update failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Register a new user account.
 * POST /api/register
 */
export async function registerUser(payload: {
  nama: string;
  email: string;
  password: string;
  confirm_password: string;
}): Promise<{ message: string }> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: 'Registrasi gagal' }));
    throw new Error(data.message || 'Registrasi gagal');
  }

  return res.json();
}

/**
 * Login with email and password.
 * POST /api/login
 */
export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ message: string; token?: string }> {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: 'Login gagal' }));
    throw new Error(data.message || 'Login gagal');
  }

  return res.json();
}
