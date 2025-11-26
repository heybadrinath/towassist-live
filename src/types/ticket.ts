// Ticket-related types

export type TicketStatus =
  | 'collecting'   // Agent gathering info
  | 'submitted'    // Ready for dispatch
  | 'assigned'     // Driver accepted
  | 'en_route'     // Driver heading to pickup
  | 'arrived'      // Driver at location
  | 'in_progress'  // Towing in progress
  | 'completed'    // Job done
  | 'cancelled';   // Cancelled

export type BillingType =
  | 'Personal'
  | 'Insurance'
  | 'Motor Club';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface TowTicket {
  id: string;

  // Location data
  pickup: string;
  pickupFormatted?: string;
  pickupCoordinates?: Coordinates;

  destination: string;
  destinationFormatted?: string;
  destinationCoordinates?: Coordinates;

  // Service details
  issue: string;
  vehicle: string;

  // Safety and billing
  safe: boolean;
  billing: string;

  // Status tracking
  status: TicketStatus;

  // Assignment
  driverId?: string;
  driverName?: string;

  // Timing
  timestamp: number;
  assignedAt?: number;
  completedAt?: number;
  eta?: number; // Minutes

  // Pricing
  estimatedPrice?: number;
  finalPrice?: number;
  distanceMiles?: number;

  // Customer
  customerId?: string;
}

// Legacy interface for backward compatibility
export interface LegacyTowTicket {
  pickup: string;
  issue: string;
  vehicle: string;
  safe: boolean;
  destination: string;
  billing: string;
  status: 'collecting' | 'submitted' | 'accepted' | 'en_route';
  driverId?: string;
  timestamp: number;
  eta?: number;
}

// Create new ticket from Gemini submission
export function createTicketFromSubmission(args: {
  pickup: string;
  issue: string;
  vehicle: string;
  safe: boolean;
  destination: string;
  billing: string;
}): TowTicket {
  return {
    id: `TOW-${Date.now()}`,
    pickup: args.pickup,
    issue: args.issue,
    vehicle: args.vehicle,
    safe: args.safe,
    destination: args.destination,
    billing: args.billing,
    status: 'submitted',
    timestamp: Date.now(),
  };
}

// Status display helpers
export function getStatusColor(status: TicketStatus): string {
  const colors: Record<TicketStatus, string> = {
    collecting: 'bg-gray-100 text-gray-700',
    submitted: 'bg-amber-100 text-amber-700',
    assigned: 'bg-blue-100 text-blue-700',
    en_route: 'bg-blue-100 text-blue-700',
    arrived: 'bg-purple-100 text-purple-700',
    in_progress: 'bg-indigo-100 text-indigo-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  return colors[status];
}

export function getStatusLabel(status: TicketStatus): string {
  const labels: Record<TicketStatus, string> = {
    collecting: 'Collecting Info',
    submitted: 'Awaiting Driver',
    assigned: 'Driver Assigned',
    en_route: 'En Route',
    arrived: 'Driver Arrived',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return labels[status];
}
