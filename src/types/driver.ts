// Driver-related types

export type DriverStatus =
  | 'available'
  | 'busy'
  | 'offline'
  | 'en_route';

export type VehicleType =
  | 'flatbed'
  | 'wheel_lift'
  | 'heavy_duty';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;

  // Vehicle info
  vehicle: string;
  vehicleType?: VehicleType;

  // Status
  status: DriverStatus;
  distance: string;

  // Performance
  rating: number;
  totalJobs?: number;

  // Current assignment
  activeTicketId?: string;
}

// Driver job history
export interface DriverJob {
  id: string;
  ticketId: string;
  driverId: string;

  // Job details
  customerLocation: string;
  destination: string;
  issue: string;
  vehicle: string;

  // Financials
  earnings: number;
  tip?: number;

  // Performance
  rating?: number;
  feedback?: string;

  // Timing
  acceptedAt: number;
  completedAt?: number;
  status: 'active' | 'completed' | 'cancelled';
}

// Driver earnings summary
export interface DriverEarningsSummary {
  today: {
    earnings: number;
    jobs: number;
    hours?: number;
  };
  thisWeek: {
    earnings: number;
    jobs: number;
    avgRating: number;
  };
  thisMonth: {
    earnings: number;
    jobs: number;
  };
}

// Calculate ETA based on distance
export function calculateETA(distanceStr: string): number {
  const miles = parseFloat(distanceStr.split(' ')[0]) || 2;
  // 5 minutes base + 2 minutes per mile
  return Math.ceil(5 + (miles * 2));
}

// Format driver status for display
export function formatDriverStatus(status: DriverStatus): string {
  const labels: Record<DriverStatus, string> = {
    available: 'Available',
    busy: 'Busy',
    offline: 'Offline',
    en_route: 'En Route',
  };
  return labels[status];
}

// Get status color
export function getDriverStatusColor(status: DriverStatus): string {
  const colors: Record<DriverStatus, string> = {
    available: 'text-emerald-500',
    busy: 'text-amber-500',
    offline: 'text-gray-400',
    en_route: 'text-blue-500',
  };
  return colors[status];
}
