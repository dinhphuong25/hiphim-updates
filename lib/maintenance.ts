import { getSiteConfig, getSiteConfigAsync, saveSiteConfig, saveSiteConfigAsync } from "./site-config";

export interface MaintenanceState {
  enabled: boolean;
  reason?: string;
  startedAt?: string;
  estimatedEndTime?: string;
  updatedAt?: string;
}

export const BYPASS_COOKIE_NAME = "hiphim_maintenance_bypass";
export const MAINTENANCE_COOKIE_NAME = "hiphim_maintenance_active";

function getConfiguredMaintenanceToken(): string | null {
  const token =
    process.env.SYSTEM_MAINTENANCE_TOKEN?.trim() ||
    (globalThis as { __ENV__?: Record<string, string> }).__ENV__?.SYSTEM_MAINTENANCE_TOKEN?.trim();
  if (!token || token === "hiphim_secret_2026") return null;
  return token;
}

declare global {
  var __HIPHIM_MAINTENANCE__: MaintenanceState | undefined;
}

export function getMaintenanceState(): MaintenanceState {
  const isEnvEnabled = process.env.MAINTENANCE_MODE === "true" || process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";
  let configMaintenance = false;
  let reason = "Hệ thống đang được nâng cấp định kỳ để cải thiện dịch vụ và nâng cấp máy chủ. Vui lòng quay lại sau, xin thông cảm vì sự bất tiện này.";
  let estimatedEndTime = "";

  try {
    const config = getSiteConfig();
    configMaintenance = Boolean(config?.maintenance?.enabled);
    if (config?.maintenance?.reason) {
      reason = config.maintenance.reason;
    }
    if (config?.maintenance?.estimatedEndTime) {
      estimatedEndTime = config.maintenance.estimatedEndTime;
    }
  } catch (err) {
    console.warn("Could not read site config in getMaintenanceState:", err);
  }

  if (reason.includes("trải nghiệm xem phim")) {
    reason = reason.replace(
      /để cải thiện trải nghiệm xem phim\.?/gi,
      "để cải thiện dịch vụ và nâng cấp máy chủ. Vui lòng quay lại sau, xin thông cảm vì sự bất tiện này."
    );
  }

  const isEnabled = isEnvEnabled || configMaintenance || Boolean(globalThis.__HIPHIM_MAINTENANCE__?.enabled);

  return {
    enabled: isEnabled,
    reason,
    estimatedEndTime,
    updatedAt: globalThis.__HIPHIM_MAINTENANCE__?.updatedAt,
  };
}

export function setMaintenanceState(newState: Partial<MaintenanceState>, persist = true): MaintenanceState {
  const current = getMaintenanceState();
  const isEnabled = newState.enabled !== undefined ? Boolean(newState.enabled) : current.enabled;
  let reason = newState.reason || current.reason || "Hệ thống đang được nâng cấp định kỳ để cải thiện dịch vụ và nâng cấp máy chủ. Vui lòng quay lại sau, xin thông cảm vì sự bất tiện này.";
  if (reason.includes("trải nghiệm xem phim")) {
    reason = reason.replace(
      /để cải thiện trải nghiệm xem phim\.?/gi,
      "để cải thiện dịch vụ và nâng cấp máy chủ. Vui lòng quay lại sau, xin thông cảm vì sự bất tiện này."
    );
  }
  const estimatedEndTime = newState.estimatedEndTime || current.estimatedEndTime || "";

  // 1. Update in-memory config (and persist in background when called synchronously)
  try {
    const maintenance = { enabled: isEnabled, reason, estimatedEndTime };
    if (persist) {
      saveSiteConfig({ maintenance });
    } else {
      const cfg = getSiteConfig();
      globalThis.__HIPHIM_SITE_CONFIG__ = { ...cfg, maintenance: { ...cfg.maintenance, ...maintenance } };
    }
  } catch (err) {
    console.error("Could not persist maintenance config:", err);
  }

  const updated: MaintenanceState = {
    ...current,
    ...newState,
    enabled: isEnabled,
    reason,
    estimatedEndTime,
    updatedAt: new Date().toISOString(),
  };

  globalThis.__HIPHIM_MAINTENANCE__ = updated;
  return updated;
}

export function verifyMaintenanceToken(token: string | null | undefined): boolean {
  const configured = getConfiguredMaintenanceToken();
  if (!configured || !token) return false;
  return timingSafeEqual(token, configured);
}

/** KV key mirrored by custom-worker.mjs so maintenance applies to every isolate and cached page. */
export const MAINTENANCE_KV_KEY = "system:maintenance";

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Value stored in the bypass cookie: SHA-256 of the secret, never the raw secret. */
export async function computeBypassCookieValue(secret: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`hiphim-bypass:${secret}`));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getKvNamespace(): Promise<{ put(k: string, v: string): Promise<void> } | null> {
  if (process.env.VERCEL) return null;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    const kv = (ctx?.env as Record<string, unknown>)?.HIPHIM_KV as { put(k: string, v: string): Promise<void> } | undefined;
    return kv && typeof kv.put === "function" ? kv : null;
  } catch {
    return null;
  }
}

/** Reads the authoritative state from the database (refreshing the isolate cache). */
export async function getMaintenanceStateAsync(): Promise<MaintenanceState> {
  try {
    await getSiteConfigAsync();
  } catch {}
  return getMaintenanceState();
}

/** Persists the state to the database and the global KV flag before responding. */
export async function setMaintenanceStateAsync(newState: Partial<MaintenanceState>): Promise<MaintenanceState> {
  await getMaintenanceStateAsync();
  const updated = setMaintenanceState(newState, false);
  await saveSiteConfigAsync({
    maintenance: {
      enabled: updated.enabled,
      reason: updated.reason || "",
      estimatedEndTime: updated.estimatedEndTime || "",
    },
  });
  const kv = await getKvNamespace();
  if (kv) {
    await kv.put(MAINTENANCE_KV_KEY, updated.enabled ? "1" : "0").catch((err) => {
      console.warn("[Maintenance] Could not write KV flag:", err);
    });
  }
  return updated;
}

/** Mirrors the maintenance flag into KV (read by custom-worker.mjs). */
export async function syncMaintenanceFlag(enabled: boolean): Promise<void> {
  const kv = await getKvNamespace();
  if (!kv) return;
  await kv.put(MAINTENANCE_KV_KEY, enabled ? "1" : "0").catch((err) => {
    console.warn("[Maintenance] Could not write KV flag:", err);
  });
}
