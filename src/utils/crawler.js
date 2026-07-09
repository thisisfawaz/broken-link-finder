import { validateAndCheckSsrf, isPrivateIp } from './ssrf.js';

// Global scans map to store in-memory states of scans
// In a server environment, this acts as the store for current scanning session.
export const activeScans = new Map();

// Helper to determine content type category from URL extensions or headers
export function classifyUrl(urlString) {
  try {
    const url = new URL(urlString);
    const pathname = url.pathname.toLowerCase();
    
    if (/\.(png|jpe?g|gif|webp|svg|bmp|tiff|ico)$/i.test(pathname)) {
      return 'image';
    }
    if (/\.pdf$/i.test(pathname)) {
      return 'pdf';
    }
    if (/\.(docx?)$/i.test(pathname)) {
      return 'word';
    }
    if (/\.(xlsx?|csv)$/i.test(pathname)) {
      return 'excel';
    }
    if (/\.(mp4|webm|ogg|avi|mov|flv|wmv|mkv)$/i.test(pathname)) {
      return 'video';
    }
    return 'page';
  } catch {
    return 'other';
  }
}

// Robots.txt parser helper
async function checkRobotsTxt(startOrigin, userAgent = '*') {
  try {
    const robotsUrl = new URL('/robots.txt', startOrigin).toString();
    const res = await fetch(robotsUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return () => true; // If no robots.txt, assume everything allowed
    
    const text = await res.text();
    const lines = text.split('\n');
    
    let isTargetUserAgent = false;
    const disallows = [];
    
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('#')) continue;
      
      const parts = line.split(':');
      if (parts.length < 2) continue;
      const key = parts[0].trim().toLowerCase();
      const val = parts.slice(1).join(':').trim();
      
      if (key === 'user-agent') {
        const ua = val.toLowerCase();
        isTargetUserAgent = (ua === '*' || ua.includes(userAgent.toLowerCase()));
      } else if (key === 'disallow' && isTargetUserAgent) {
        if (val) {
          // Normalize paths by adding starting slash if missing
          const disallowPath = val.startsWith('/') ? val : '/' + val;
          disallows.push(disallowPath);
        }
      }
    }
    
    // Return a check function
    return (pathname) => {
      // Return true if allowed, false if disallowed
      for (const pattern of disallows) {
        // Simple prefix match
        if (pathname.startsWith(pattern)) {
          return false; // Disallowed
        }
      }
      return true; // Allowed
    };
  } catch {
    // If request fails or error, assume allowed
    return () => true;
  }
}

// Extract links from HTML
export function extractLinks(html, baseUrl) {
  const links = [];
  
  // Extract <a> tags href and content
  const aRegex = /<a\s+[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gis;
  let match;
  while ((match = aRegex.exec(html)) !== null) {
    const rawHref = match[1].trim();
    const anchorText = match[2].replace(/<[^>]*>/g, '').trim() || '(No Anchor Text)';
    links.push({ url: rawHref, type: 'a', anchorText });
  }

  // Extract <img> tags
  const imgRegex = /<img\s+[^>]*src=["']([^"']*)["']/gis;
  while ((match = imgRegex.exec(html)) !== null) {
    links.push({ url: match[1].trim(), type: 'img', anchorText: 'Image' });
  }

  // Extract stylesheet links
  const linkRelRegex = /<link\s+[^>]*href=["']([^"']*)["']/gis;
  while ((match = linkRelRegex.exec(html)) !== null) {
    links.push({ url: match[1].trim(), type: 'link', anchorText: 'Asset/Stylesheet' });
  }

  // Resolve links
  const resolved = [];
  for (const item of links) {
    const raw = item.url;
    if (!raw || raw.startsWith('javascript:') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('#')) {
      continue;
    }
    
    try {
      const resolvedUrl = new URL(raw, baseUrl).toString();
      resolved.push({
        url: resolvedUrl,
        rawUrl: raw,
        type: item.type,
        anchorText: item.anchorText
      });
    } catch {
      // Ignore invalid URL
    }
  }

  return resolved;
}

// Validate individual link
// Returns { statusCode, statusText, error, isRedirect, redirectUrl }
export async function validateLink(urlString, cache) {
  if (cache && cache.has(urlString)) {
    return cache.get(urlString);
  }

  const result = {
    statusCode: null,
    statusText: '',
    error: null,
    isRedirect: false,
    redirectUrl: null
  };

  try {
    const ssrfCheck = await validateAndCheckSsrf(urlString);
    if (!ssrfCheck.valid) {
      result.error = ssrfCheck.error || 'Blocked by security checks';
      result.statusCode = 'Blocked';
      if (cache) cache.set(urlString, result);
      return result;
    }

    // Try HEAD first, then fallback to GET
    let res;
    let method = 'HEAD';
    try {
      res = await fetch(urlString, {
        method,
        redirect: 'manual', // Identify redirects manually
        headers: { 'User-Agent': 'BrokenLinkOpportunityFinder/1.0' },
        signal: AbortSignal.timeout(6000)
      });
    } catch (err) {
      // HEAD may fail or be unsupported, retry with GET
      method = 'GET';
      res = await fetch(urlString, {
        method,
        redirect: 'manual',
        headers: { 'User-Agent': 'BrokenLinkOpportunityFinder/1.0' },
        signal: AbortSignal.timeout(8000)
      });
    }

    result.statusCode = res.status;
    result.statusText = res.statusText;

    if (res.status >= 300 && res.status < 400) {
      result.isRedirect = true;
      result.redirectUrl = res.headers.get('location');
    }

    if (res.status >= 400) {
      result.error = `HTTP Error ${res.status}`;
    }
  } catch (err) {
    if (err.name === 'TimeoutError' || err.message?.toLowerCase().includes('timeout')) {
      result.error = 'Timeout';
      result.statusCode = 'Timeout';
    } else if (err.message?.toLowerCase().includes('ssl') || err.message?.toLowerCase().includes('tls')) {
      result.error = 'SSL Failure';
      result.statusCode = 'SSL_Err';
    } else if (err.message?.toLowerCase().includes('getaddrinfo') || err.message?.toLowerCase().includes('dns')) {
      result.error = 'DNS Failure';
      result.statusCode = 'DNS_Err';
    } else {
      result.error = err.message || 'Connection Failure';
      result.statusCode = 'Conn_Err';
    }
  }

  if (cache) {
    cache.set(urlString, result);
  }
  return result;
}

// Start async crawling task
export async function runCrawl(scanId, startUrlString, options = {}) {
  const limit = options.limit || 100; // max pages to crawl
  const scanState = {
    scanId,
    startUrl: startUrlString,
    status: 'crawling', // 'crawling', 'completed', 'cancelled', 'failed'
    pagesCrawledCount: 0,
    linksCheckedCount: 0,
    brokenLinksCount: 0,
    redirectsCount: 0,
    imagesCheckedCount: 0,
    filesCheckedCount: 0,
    elapsedTimeMs: 0,
    currentPage: '',
    pagesCrawled: [], // Visited pages URLs
    brokenLinks: [], // Array of { url, statusCode, type, foundOn, anchorText, count, classification }
    redirects: [], // Array of { url, statusCode, redirectUrl, foundOn, anchorText }
    allLinks: [], // Array of checked links
    error: null,
    startTime: Date.now()
  };

  activeScans.set(scanId, scanState);

  // Interval to update elapsed time
  const timer = setInterval(() => {
    if (scanState.status === 'crawling') {
      scanState.elapsedTimeMs = Date.now() - scanState.startTime;
    } else {
      clearInterval(timer);
    }
  }, 1000);

  try {
    const ssrfStart = await validateAndCheckSsrf(startUrlString);
    if (!ssrfStart.valid) {
      throw new Error(ssrfStart.error || 'Invalid start URL or SSRF block');
    }

    const startUrl = ssrfStart.parsedUrl;
    const origin = startUrl.origin;
    
    // Get robots.txt exclusion rules
    const isPathAllowed = await checkRobotsTxt(origin);

    const crawlQueue = [startUrl.toString()];
    const visitedPages = new Set();
    const linkValidationCache = new Map(); // Cache URL checks to save network requests

    while (crawlQueue.length > 0 && visitedPages.size < limit) {
      // Check cancellation
      if (scanState.status === 'cancelled') {
        break;
      }

      const currentUrl = crawlQueue.shift();
      if (visitedPages.has(currentUrl)) continue;

      visitedPages.add(currentUrl);
      scanState.currentPage = currentUrl;
      scanState.pagesCrawledCount = visitedPages.size;
      scanState.pagesCrawled.push(currentUrl);

      // Verify page URL isn't blocked by robots.txt
      const parsedCurrent = new URL(currentUrl);
      if (!isPathAllowed(parsedCurrent.pathname)) {
        continue;
      }

      // Fetch the page
      let pageHtml = '';
      try {
        const response = await fetch(currentUrl, {
          headers: { 'User-Agent': 'BrokenLinkOpportunityFinder/1.0' },
          signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
          // Main page has failed
          scanState.brokenLinks.push({
            url: currentUrl,
            statusCode: response.status,
            type: 'page',
            foundOn: 'Start URL / Queue Link',
            anchorText: 'Direct Access',
            count: 1,
            classification: 'page'
          });
          scanState.brokenLinksCount++;
          continue;
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html')) {
          continue; // Skip non-HTML files for crawling links
        }

        pageHtml = await response.text();
      } catch (err) {
        let errType = 'Conn_Err';
        if (err.name === 'TimeoutError') errType = 'Timeout';
        scanState.brokenLinks.push({
          url: currentUrl,
          statusCode: errType,
          type: 'page',
          foundOn: 'Parent reference',
          anchorText: 'Navigation link',
          count: 1,
          classification: 'page'
        });
        scanState.brokenLinksCount++;
        continue;
      }

      // Extract links
      const foundLinks = extractLinks(pageHtml, currentUrl);

      // Process found links asynchronously in chunks (concurrency limit = 5)
      const chunkSize = 5;
      for (let i = 0; i < foundLinks.length; i += chunkSize) {
        if (scanState.status === 'cancelled') break;

        const chunk = foundLinks.slice(i, i + chunkSize);
        
        await Promise.all(chunk.map(async (linkItem) => {
          const { url: resolvedUrl, type, anchorText } = linkItem;
          
          const isInternal = resolvedUrl.startsWith(origin);
          const linkClass = classifyUrl(resolvedUrl);

          // Update counts
          scanState.linksCheckedCount++;
          if (linkClass === 'image') {
            scanState.imagesCheckedCount++;
          } else if (linkClass !== 'page') {
            scanState.filesCheckedCount++;
          }

          // Validate link
          const validation = await validateLink(resolvedUrl, linkValidationCache);

          // Save link checking details in allLinks
          scanState.allLinks.push({
            url: resolvedUrl,
            statusCode: validation.statusCode,
            type: isInternal ? 'internal' : 'external',
            foundOn: currentUrl,
            anchorText,
            classification: linkClass,
            error: validation.error
          });

          // Check if broken
          if (validation.statusCode >= 400 || validation.error) {
            // Check if already in brokenLinks to update occurrences
            const existing = scanState.brokenLinks.find(l => l.url === resolvedUrl && l.foundOn === currentUrl);
            if (existing) {
              existing.count++;
            } else {
              scanState.brokenLinks.push({
                url: resolvedUrl,
                statusCode: validation.statusCode,
                type: isInternal ? 'internal' : 'external',
                foundOn: currentUrl,
                anchorText,
                count: 1,
                classification: linkClass
              });
              scanState.brokenLinksCount++;
            }
          }

          // Check if redirect
          if (validation.isRedirect) {
            scanState.redirectsCount++;
            scanState.redirects.push({
              url: resolvedUrl,
              statusCode: validation.statusCode,
              redirectUrl: validation.redirectUrl,
              foundOn: currentUrl,
              anchorText
            });
          }

          // Queue internal page link for further crawling if it's a page and not visited
          if (isInternal && linkClass === 'page' && !visitedPages.has(resolvedUrl) && !crawlQueue.includes(resolvedUrl)) {
            // Check robots check path
            try {
              const u = new URL(resolvedUrl);
              if (isPathAllowed(u.pathname)) {
                crawlQueue.push(resolvedUrl);
              }
            } catch {
              // Ignore invalid queue items
            }
          }
        }));
      }
    }

    if (scanState.status === 'crawling') {
      scanState.status = 'completed';
    }
  } catch (err) {
    scanState.status = 'failed';
    scanState.error = err.message || 'An error occurred during crawling';
  } finally {
    scanState.elapsedTimeMs = Date.now() - scanState.startTime;
    clearInterval(timer);
  }
}
