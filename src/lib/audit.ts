import type { AuditLog } from "./types";

const GENESIS_HASH = "0".repeat(64);

function canonicalPayload(entry: Omit<AuditLog, "hash">): string {
  return JSON.stringify({
    id: entry.id,
    complaintId: entry.complaintId,
    previousStatus: entry.previousStatus,
    newStatus: entry.newStatus,
    actor: entry.actor,
    actorRole: entry.actorRole,
    timestamp: entry.timestamp,
    details: entry.details,
    prevHash: entry.prevHash ?? GENESIS_HASH,
  });
}

/**
 * Pure SHA-256 hex digest using the browser Web Crypto API when available,
 * with a deterministic synchronous fallback for non-secure / SSR contexts.
 */
export async function sha256Hex(input: string): Promise<string> {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return fallbackHashHex(input);
}

function fallbackHashHex(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const p2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return (p1 + p2).repeat(4);
}

export async function createChainedAuditLog(
  existingLogs: AuditLog[],
  entry: Omit<AuditLog, "prevHash" | "hash">
): Promise<AuditLog> {
  const last = existingLogs[existingLogs.length - 1];
  const prevHash = last?.hash ?? GENESIS_HASH;
  const unsigned: Omit<AuditLog, "hash"> = {
    ...entry,
    prevHash,
  };
  const hash = await sha256Hex(canonicalPayload(unsigned));
  return { ...unsigned, hash };
}

export interface AuditChainStatus {
  valid: boolean;
  checkedCount: number;
  legacyCount: number;
  brokenAtId?: string;
}

/**
 * Verifies integrity of all hash-chained entries in a complaint's audit log.
 * Seeded legacy entries (created before hashing was introduced) are counted separately.
 */
export async function verifyAuditChain(logs: AuditLog[]): Promise<AuditChainStatus> {
  let checkedCount = 0;
  let legacyCount = 0;
  let expectedPrev = GENESIS_HASH;

  for (const log of logs) {
    if (!log.hash) {
      legacyCount += 1;
      expectedPrev = GENESIS_HASH;
      continue;
    }

    const prevHash = log.prevHash ?? GENESIS_HASH;
    if (prevHash !== expectedPrev) {
      return { valid: false, checkedCount, legacyCount, brokenAtId: log.id };
    }

    const recomputed = await sha256Hex(canonicalPayload({
      id: log.id,
      complaintId: log.complaintId,
      previousStatus: log.previousStatus,
      newStatus: log.newStatus,
      actor: log.actor,
      actorRole: log.actorRole,
      timestamp: log.timestamp,
      details: log.details,
      prevHash,
    }));

    if (recomputed !== log.hash) {
      return { valid: false, checkedCount, legacyCount, brokenAtId: log.id };
    }

    checkedCount += 1;
    expectedPrev = log.hash;
  }

  return { valid: true, checkedCount, legacyCount };
}
