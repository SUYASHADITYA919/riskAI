const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const AGENT_BASE = import.meta.env.VITE_AGENT_BASE_URL || 'http://localhost:8000';

async function parseJson(res) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json();
}

export async function fetchSuppliers() {
  const res = await fetch(`${API_BASE}/api/suppliers`);
  const data = await parseJson(res);
  if (Array.isArray(data)) return data;
  return data.suppliers ?? data.data ?? [];
}

export async function fetchAlerts() {
  const res = await fetch(`${API_BASE}/api/alerts`);
  const data = await parseJson(res);
  if (Array.isArray(data)) return data;
  return data.alerts ?? data.data ?? [];
}

export async function ingestSignal(payload) {
  const res = await fetch(`${API_BASE}/api/alerts/signals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function triggerRiskUpdate(payload) {
  const res = await fetch(`${API_BASE}/api/internal/risk-update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function runAgentExtraction(text, supplierName) {
  const res = await fetch(`${AGENT_BASE}/process-signal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, supplier_name: supplierName }),
  });
  return parseJson(res);
}