import dns from "dns";
import { promisify } from "util";

const lookupPromise = promisify(dns.lookup);

/**
 * Checks if an IP address is a private, loopback, or link-local address.
 */
export function isPrivateIp(ip: string): boolean {
  // IPv4 Private Ranges
  // 10.0.0.0 - 10.255.255.255
  // 172.16.0.0 - 172.31.255.255
  // 192.168.0.0 - 192.168.255.255
  // 127.0.0.0 - 127.255.255.255 (Loopback)
  // 169.254.0.0 - 169.254.255.255 (Link-local)
  
  if (ip === "::1" || ip === "0.0.0.0") return true;

  const ipv4Match = ip.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4Match) {
    const [, o1, o2, o3, o4] = ipv4Match.map(Number);
    if (o1 === 10) return true;
    if (o1 === 172 && o2 >= 16 && o2 <= 31) return true;
    if (o1 === 192 && o2 === 168) return true;
    if (o1 === 127) return true;
    if (o1 === 169 && o2 === 254) return true;
  }

  // IPv6 Private/Local Ranges
  if (ip.toLowerCase().startsWith("fe80:") || ip.toLowerCase().startsWith("fc00:") || ip.toLowerCase().startsWith("fd00:")) {
    return true;
  }

  return false;
}

/**
 * Validates a URL to prevent SSRF by ensuring it is http/https and does not resolve to private IPs.
 */
export async function validateUrlForSsrf(urlStr: string): Promise<boolean> {
  try {
    const parsed = new URL(urlStr);
    
    // 1. Check protocol
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }

    const hostname = parsed.hostname;

    // 2. Reject obvious local hostnames
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname.endsWith(".local") ||
      hostname === "0.0.0.0"
    ) {
      return false;
    }

    // 3. Resolve DNS and check IP
    try {
      const result = await lookupPromise(hostname);
      if (isPrivateIp(result.address)) {
        return false;
      }
    } catch {
      // If DNS lookup fails, let the request fail naturally, but block it just in case
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
