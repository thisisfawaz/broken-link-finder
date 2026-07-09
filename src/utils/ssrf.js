import dns from 'dns';
import { promisify } from 'util';

const lookupAsync = promisify(dns.lookup);

/**
 * Checks if an IP address is a private, loopback, or link-local address.
 * @param {string} ip 
 * @returns {boolean}
 */
export function isPrivateIp(ip) {
  if (!ip) return true;
  
  // Clean IPv6 brackets or mapped addresses if any
  let cleanIp = ip.trim().toLowerCase();
  
  // Check loopback
  if (cleanIp === 'localhost' || cleanIp === '::1' || cleanIp === '0.0.0.0') {
    return true;
  }

  // Handle IPv4-mapped IPv6 (e.g., ::ffff:127.0.0.1)
  if (cleanIp.startsWith('::ffff:')) {
    cleanIp = cleanIp.substring(7);
  }

  // IPv4 check
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const ipv4Match = cleanIp.match(ipv4Regex);
  
  if (ipv4Match) {
    const [, o1, o2, o3, o4] = ipv4Match.map(Number);
    if (o1 > 255 || o2 > 255 || o3 > 255 || o4 > 255) return true; // Invalid IP

    // 127.0.0.0/8 - Loopback
    if (o1 === 127) return true;
    // 10.0.0.0/8 - Private Class A
    if (o1 === 10) return true;
    // 172.16.0.0/12 - Private Class B
    if (o1 === 172 && o2 >= 16 && o2 <= 31) return true;
    // 192.168.0.0/16 - Private Class C
    if (o1 === 192 && o2 === 168) return true;
    // 169.254.0.0/16 - Link-local
    if (o1 === 169 && o2 === 254) return true;
    // 224.0.0.0/4 - Multicast
    if (o1 >= 224 && o1 <= 239) return true;
    // 240.0.0.0/4 - Reserved
    if (o1 >= 240) return true;
    // 0.0.0.0/8 - Current network
    if (o1 === 0) return true;

    return false;
  }

  // IPv6 check
  // Private / Link-local ranges for IPv6:
  // fc00::/7 (Unique Local Address) -> fc or fd
  // fe80::/10 (Link-Local Address) -> fe8, fe9, fea, feb
  if (cleanIp.startsWith('fc') || cleanIp.startsWith('fd') || cleanIp.startsWith('fe')) {
    const prefix = cleanIp.substring(0, 3);
    if (['fc0', 'fd0', 'fe8', 'fe9', 'fea', 'feb'].some(p => cleanIp.startsWith(p))) {
      return true;
    }
  }

  return false;
}

/**
 * Validates a URL and ensures its hostname does not resolve to a private/local IP address.
 * @param {string} urlString 
 * @returns {Promise<{valid: boolean, error?: string, parsedUrl?: URL}>}
 */
export async function validateAndCheckSsrf(urlString) {
  try {
    if (!urlString) {
      return { valid: false, error: 'Empty URL' };
    }
    
    let parsedUrl;
    try {
      parsedUrl = new URL(urlString);
    } catch {
      // Try adding protocol if missing
      if (!/^https?:\/\//i.test(urlString)) {
        parsedUrl = new URL(`http://${urlString}`);
      } else {
        throw new Error('Invalid URL format');
      }
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return { valid: false, error: 'Only HTTP and HTTPS protocols are supported' };
    }

    const hostname = parsedUrl.hostname;
    
    // Check if hostname looks like a raw IP
    if (/^[0-9a-f.:]+$/i.test(hostname)) {
      if (isPrivateIp(hostname)) {
        return { valid: false, error: 'Access to private or local network is forbidden' };
      }
    }

    // Resolve DNS hostname to verify the IP address
    try {
      const { address } = await lookupAsync(hostname);
      if (isPrivateIp(address)) {
        return { valid: false, error: 'Access to private or local network is forbidden (DNS Resolved)' };
      }
    } catch (dnsErr) {
      // If DNS resolution fails here, it might be an invalid domain.
      // We will let the crawler handle it as a DNS failure or mark it invalid.
      return { valid: false, error: `DNS resolution failed for hostname: ${hostname}` };
    }

    return { valid: true, parsedUrl };
  } catch (err) {
    return { valid: false, error: err.message || 'Invalid URL' };
  }
}
