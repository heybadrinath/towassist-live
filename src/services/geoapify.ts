// Geoapify Geocoding Service - Replaces Google Maps
// Free tier: 3000 requests/day

export interface ValidationResult {
  isValid: boolean;
  formattedAddress?: string;
  coordinates?: { lat: number; lng: number };
  errorMessage?: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface RouteResult {
  distanceMeters: number;
  distanceMiles: number;
  timeSeconds: number;
  timeMinutes: number;
}

interface GeoapifyPlace {
  place_id: string;
  formatted: string;
  lat: number;
  lon: number;
  address_line1: string;
  address_line2: string;
  result_type: string;
  rank: {
    confidence: number;
    match_type: string;
  };
}

interface GeoapifyGeocodeResponse {
  results: GeoapifyPlace[];
}

const getApiKey = (): string | undefined => {
  return (import.meta as any).env?.VITE_GEOAPIFY_API_KEY;
};

export async function geocodeAddress(address: string): Promise<ValidationResult> {
  const apiKey = getApiKey();

  console.log('[Geoapify] geocodeAddress called for:', address);
  console.log('[Geoapify] API key configured:', apiKey ? 'Yes (length: ' + apiKey.length + ')' : 'No');

  // Graceful degradation if no API key
  if (!apiKey) {
    console.warn('[Geoapify] API key not configured. Skipping address validation.');
    return {
      isValid: true,
      formattedAddress: address,
      confidence: 'low',
      errorMessage: 'Validation unavailable (no API key)',
    };
  }

  try {
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${apiKey}&limit=1`;
    console.log('[Geoapify] Fetching URL:', url.replace(apiKey, 'API_KEY_HIDDEN'));

    const response = await fetch(url);
    console.log('[Geoapify] Response status:', response.status);

    if (!response.ok) {
      throw new Error(`Geoapify API error: ${response.status}`);
    }

    const data: GeoapifyGeocodeResponse = await response.json();
    console.log('[Geoapify] Response data:', data);

    if (!data.results || data.results.length === 0) {
      console.log('[Geoapify] No results found for address');
      return {
        isValid: false,
        errorMessage: 'Address not found. Please provide a more specific address.',
        confidence: 'low',
      };
    }

    const result = data.results[0];
    console.log('[Geoapify] Best result:', result.formatted, 'confidence:', result.rank?.confidence);
    const confidenceScore = result.rank?.confidence || 0;

    // Determine confidence level
    let confidence: 'high' | 'medium' | 'low';
    if (confidenceScore > 0.8) {
      confidence = 'high';
    } else if (confidenceScore > 0.5) {
      confidence = 'medium';
    } else {
      confidence = 'low';
    }

    // Check if it's too generic (just a city or state)
    const genericTypes = ['city', 'state', 'country', 'county'];
    if (genericTypes.includes(result.result_type) && confidenceScore < 0.7) {
      return {
        isValid: false,
        errorMessage: 'Please provide a more specific address with a street name and number.',
        confidence: 'low',
      };
    }

    return {
      isValid: confidence !== 'low',
      formattedAddress: result.formatted,
      coordinates: { lat: result.lat, lng: result.lon },
      confidence,
    };

  } catch (error) {
    console.error('Geoapify geocoding error:', error);
    // Graceful degradation on error
    return {
      isValid: true,
      formattedAddress: address,
      confidence: 'low',
      errorMessage: 'Validation service temporarily unavailable',
    };
  }
}

export async function calculateRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Promise<RouteResult | null> {
  const apiKey = getApiKey();

  if (!apiKey) {
    console.warn('Geoapify API key not configured. Cannot calculate route.');
    return null;
  }

  try {
    const url = `https://api.geoapify.com/v1/routing?waypoints=${from.lat},${from.lng}|${to.lat},${to.lng}&mode=drive&apiKey=${apiKey}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Geoapify routing error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
      return null;
    }

    const properties = data.features[0].properties;
    const distanceMeters = properties.distance || 0;
    const timeSeconds = properties.time || 0;

    return {
      distanceMeters,
      distanceMiles: distanceMeters / 1609.34, // Convert meters to miles
      timeSeconds,
      timeMinutes: Math.ceil(timeSeconds / 60),
    };

  } catch (error) {
    console.error('Geoapify routing error:', error);
    return null;
  }
}

// Retry wrapper with exponential backoff
export async function geocodeAddressWithRetry(
  address: string,
  maxRetries: number = 2
): Promise<ValidationResult> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await geocodeAddress(address);
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }

  // Final fallback
  return {
    isValid: true,
    formattedAddress: address,
    confidence: 'low',
    errorMessage: lastError?.message || 'Validation failed after retries',
  };
}
