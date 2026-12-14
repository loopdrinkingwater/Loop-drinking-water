export interface ResolvedOfficeMap {
  embedUrl: string | null;
  externalUrl: string | null;
  isShortLink: boolean;
}

function cleanInputUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Support pasting full <iframe src="..."></iframe> snippet from Google Maps
  if (trimmed.toLowerCase().includes('<iframe')) {
    const srcMatch = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    if (srcMatch?.[1]) {
      return srcMatch[1].trim();
    }
  }

  return trimmed;
}

function isPlaceholderAddress(address?: string): boolean {
  if (!address) return true;
  const lower = address.toLowerCase();
  return !address.trim() || lower.includes('placeholder');
}

export function resolveOfficeMapLinks(
  rawInput: string | null | undefined,
  officeAddress?: string
): ResolvedOfficeMap {
  const cleaned = cleanInputUrl(rawInput || '');

  if (!cleaned) {
    if (!isPlaceholderAddress(officeAddress)) {
      const query = encodeURIComponent(officeAddress!.trim());
      return {
        embedUrl: null,
        externalUrl: `https://www.google.com/maps/search/?api=1&query=${query}`,
        isShortLink: false,
      };
    }
    return { embedUrl: null, externalUrl: null, isShortLink: false };
  }

  // Raw coordinates like "23.8103, 90.4125"
  const coordOnlyMatch = cleaned.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (coordOnlyMatch) {
    const coords = `${coordOnlyMatch[1]},${coordOnlyMatch[2]}`;
    return {
      embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&z=16&output=embed`,
      externalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords)}`,
      isShortLink: false,
    };
  }

  if (!/^https?:\/\//i.test(cleaned)) {
    // Treat plain place/address text as a Google Maps search query
    const query = encodeURIComponent(cleaned);
    return {
      embedUrl: `https://maps.google.com/maps?q=${query}&z=15&output=embed`,
      externalUrl: `https://www.google.com/maps/search/?api=1&query=${query}`,
      isShortLink: false,
    };
  }

  const normalizedUrl = cleaned.replace(/^http:\/\//i, 'https://');
  let parsed: URL | null = null;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return { embedUrl: null, externalUrl: normalizedUrl, isShortLink: false };
  }

  const host = parsed.hostname.toLowerCase();
  const fullPath = `${parsed.pathname}${parsed.search}`;

  // Short share links (maps.app.goo.gl / goo.gl/maps) cannot be loaded directly inside iframes
  if (host === 'maps.app.goo.gl' || (host === 'goo.gl' && parsed.pathname.startsWith('/maps'))) {
    const fallbackEmbed = !isPlaceholderAddress(officeAddress)
      ? `https://maps.google.com/maps?q=${encodeURIComponent(officeAddress!.trim())}&z=15&output=embed`
      : null;
    return {
      embedUrl: fallbackEmbed,
      externalUrl: normalizedUrl,
      isShortLink: true,
    };
  }

  // Official Google Maps embed URL or URL already containing output=embed
  if (
    parsed.pathname.includes('/maps/embed') ||
    parsed.searchParams.get('output') === 'embed'
  ) {
    const fallbackExternal = !isPlaceholderAddress(officeAddress)
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress!.trim())}`
      : normalizedUrl;
    return {
      embedUrl: normalizedUrl,
      externalUrl: parsed.pathname.includes('/maps/embed')
        ? fallbackExternal
        : normalizedUrl.replace(/[&?]output=embed/gi, ''),
      isShortLink: false,
    };
  }

  // Standard Google Maps browser links -> convert to embeddable URL
  if (host.includes('google.') && (parsed.pathname.includes('/maps') || host.startsWith('maps.google.'))) {
    const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
    const atCoords = fullPath.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    const dataCoords = fullPath.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/);

    let embedQuery: string | null = null;
    if (dataCoords) {
      embedQuery = `${dataCoords[1]},${dataCoords[2]}`;
    } else if (qParam) {
      embedQuery = qParam;
    } else if (placeMatch?.[1]) {
      embedQuery = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    } else if (atCoords) {
      embedQuery = `${atCoords[1]},${atCoords[2]}`;
    } else if (!isPlaceholderAddress(officeAddress)) {
      embedQuery = officeAddress!.trim();
    }

    return {
      embedUrl: embedQuery
        ? `https://maps.google.com/maps?q=${encodeURIComponent(embedQuery)}&z=16&output=embed`
        : null,
      externalUrl: normalizedUrl,
      isShortLink: false,
    };
  }

  // Any other valid HTTPS map/location link
  return {
    embedUrl: null,
    externalUrl: normalizedUrl,
    isShortLink: false,
  };
}
