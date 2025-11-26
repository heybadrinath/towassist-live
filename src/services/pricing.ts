// Pricing Service for cost estimation

export type IssueType =
  | 'flat_tire'
  | 'dead_battery'
  | 'accident'
  | 'breakdown'
  | 'lockout'
  | 'fuel_delivery'
  | 'other';

export interface PriceBreakdown {
  label: string;
  amount: number;
  note?: string;
}

export interface PriceEstimate {
  basePrice: number;
  distanceCharge: number;
  distanceMiles: number;
  serviceFee: number;
  total: number;
  breakdown: PriceBreakdown[];
}

// Pricing configuration
const PRICING_CONFIG = {
  basePrices: {
    flat_tire: 75,
    dead_battery: 85,
    lockout: 65,
    fuel_delivery: 55,
    breakdown: 95,
    accident: 125,
    other: 85,
  } as Record<IssueType, number>,
  perMileRate: 4.50,
  minimumCharge: 75,
  serviceFeePercent: 0.10, // 10%
  hookupFee: 25,
};

// Map spoken issue types to standardized types
export function normalizeIssueType(issue: string): IssueType {
  const lowered = issue.toLowerCase();

  if (lowered.includes('flat') || lowered.includes('tire')) return 'flat_tire';
  if (lowered.includes('battery') || lowered.includes('dead') || lowered.includes('jump')) return 'dead_battery';
  if (lowered.includes('accident') || lowered.includes('crash') || lowered.includes('collision')) return 'accident';
  if (lowered.includes('lock') || lowered.includes('key')) return 'lockout';
  if (lowered.includes('fuel') || lowered.includes('gas') || lowered.includes('empty')) return 'fuel_delivery';
  if (lowered.includes('break') || lowered.includes('won\'t start') || lowered.includes('stall')) return 'breakdown';

  return 'other';
}

// Format issue type for display
export function formatIssueType(issueType: IssueType): string {
  const labels: Record<IssueType, string> = {
    flat_tire: 'Flat Tire',
    dead_battery: 'Dead Battery',
    accident: 'Accident Recovery',
    breakdown: 'Breakdown',
    lockout: 'Lockout Service',
    fuel_delivery: 'Fuel Delivery',
    other: 'General Service',
  };
  return labels[issueType];
}

export function calculatePrice(
  issue: string,
  distanceMiles: number
): PriceEstimate {
  const issueType = normalizeIssueType(issue);
  const basePrice = PRICING_CONFIG.basePrices[issueType];
  const distanceCharge = Math.round(distanceMiles * PRICING_CONFIG.perMileRate * 100) / 100;
  const subtotal = basePrice + distanceCharge;
  const serviceFee = Math.round(subtotal * PRICING_CONFIG.serviceFeePercent * 100) / 100;
  const total = Math.max(subtotal + serviceFee, PRICING_CONFIG.minimumCharge);

  const breakdown: PriceBreakdown[] = [
    {
      label: formatIssueType(issueType),
      amount: basePrice,
      note: 'Base service fee'
    },
    {
      label: 'Distance',
      amount: distanceCharge,
      note: `${distanceMiles.toFixed(1)} mi @ $${PRICING_CONFIG.perMileRate}/mi`
    },
    {
      label: 'Platform Fee',
      amount: serviceFee,
      note: '10%'
    },
  ];

  return {
    basePrice,
    distanceCharge,
    distanceMiles,
    serviceFee,
    total: Math.round(total * 100) / 100,
    breakdown,
  };
}

// Quick estimate without route calculation (uses average distance)
export function quickEstimate(issue: string): { min: number; max: number } {
  const issueType = normalizeIssueType(issue);
  const basePrice = PRICING_CONFIG.basePrices[issueType];

  // Assume 3-15 miles typical range
  const minDistance = 3;
  const maxDistance = 15;

  const minTotal = basePrice + (minDistance * PRICING_CONFIG.perMileRate);
  const maxTotal = basePrice + (maxDistance * PRICING_CONFIG.perMileRate);

  return {
    min: Math.round(minTotal * 1.1), // Include service fee
    max: Math.round(maxTotal * 1.1),
  };
}

// Calculate driver earnings from ticket price
export function calculateDriverEarnings(ticketPrice: number): number {
  // Driver gets 70% of the total
  return Math.round(ticketPrice * 0.70 * 100) / 100;
}

export { PRICING_CONFIG };
