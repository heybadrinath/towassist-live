// Mock data for demo purposes
import { Driver } from '../types/driver';
import { TowTicket } from '../types/ticket';

export const MOCK_DRIVERS: Driver[] = [
  {
    id: 'd1',
    name: 'Phil Martinez',
    status: 'available',
    distance: '2.4 miles',
    rating: 4.9,
    vehicle: 'Flatbed #42',
    vehicleType: 'flatbed',
    phone: '(555) 012-3456',
    totalJobs: 1247,
  },
  {
    id: 'd2',
    name: 'Casey Johnson',
    status: 'available',
    distance: '5.1 miles',
    rating: 4.8,
    vehicle: 'Wheel-Lift #12',
    vehicleType: 'wheel_lift',
    phone: '(555) 019-8765',
    totalJobs: 892,
  },
  {
    id: 'd3',
    name: 'John Williams',
    status: 'busy',
    distance: '8.0 miles',
    rating: 4.7,
    vehicle: 'Heavy Duty #05',
    vehicleType: 'heavy_duty',
    phone: '(555) 011-2233',
    totalJobs: 2103,
  },
  {
    id: 'd4',
    name: 'Joe Thompson',
    status: 'available',
    distance: '1.2 miles',
    rating: 5.0,
    vehicle: 'Flatbed #99',
    vehicleType: 'flatbed',
    phone: '(555) 014-5588',
    totalJobs: 567,
  },
  {
    id: 'd5',
    name: 'Maria Garcia',
    status: 'available',
    distance: '3.7 miles',
    rating: 4.9,
    vehicle: 'Wheel-Lift #08',
    vehicleType: 'wheel_lift',
    phone: '(555) 016-7890',
    totalJobs: 1534,
  },
  {
    id: 'd6',
    name: 'David Chen',
    status: 'offline',
    distance: '6.2 miles',
    rating: 4.6,
    vehicle: 'Heavy Duty #03',
    vehicleType: 'heavy_duty',
    phone: '(555) 018-4321',
    totalJobs: 743,
  },
];

// Sample completed tickets for history
export const MOCK_TICKET_HISTORY: Partial<TowTicket>[] = [
  {
    id: 'TOW-1732580400000',
    pickup: '123 Main Street, Springfield, IL',
    destination: "Joe's Auto Repair, 456 Oak Ave",
    issue: 'Flat tire',
    vehicle: '2019 Honda Civic',
    billing: 'Insurance',
    status: 'completed',
    driverName: 'Phil Martinez',
    estimatedPrice: 125,
    timestamp: Date.now() - 86400000 * 2, // 2 days ago
    completedAt: Date.now() - 86400000 * 2 + 3600000,
  },
  {
    id: 'TOW-1732494000000',
    pickup: '789 Elm Street, Springfield, IL',
    destination: 'Home - 321 Pine Road',
    issue: 'Dead battery',
    vehicle: '2021 Toyota Camry',
    billing: 'Personal',
    status: 'completed',
    driverName: 'Casey Johnson',
    estimatedPrice: 95,
    timestamp: Date.now() - 86400000 * 5, // 5 days ago
    completedAt: Date.now() - 86400000 * 5 + 2700000,
  },
  {
    id: 'TOW-1732407600000',
    pickup: 'Highway 66, Mile Marker 42',
    destination: 'Springfield Honda Dealership',
    issue: 'Breakdown - engine overheated',
    vehicle: '2018 Ford F-150',
    billing: 'Motor Club',
    status: 'completed',
    driverName: 'John Williams',
    estimatedPrice: 185,
    timestamp: Date.now() - 86400000 * 8, // 8 days ago
    completedAt: Date.now() - 86400000 * 8 + 5400000,
  },
];

// Mock driver earnings data
export const MOCK_DRIVER_EARNINGS = {
  today: {
    earnings: 247.50,
    jobs: 3,
    hours: 6.5,
  },
  thisWeek: {
    earnings: 1423.75,
    jobs: 18,
    avgRating: 4.9,
  },
  thisMonth: {
    earnings: 5892.00,
    jobs: 72,
  },
};

// Mock active tickets for admin view
export const MOCK_ACTIVE_TICKETS: Partial<TowTicket>[] = [
  {
    id: 'TOW-1732666800000',
    pickup: '555 Market St, Downtown',
    destination: 'ABC Auto Care',
    issue: 'Lockout',
    vehicle: '2022 BMW 3 Series',
    status: 'en_route',
    driverName: 'Phil Martinez',
    eta: 8,
    timestamp: Date.now() - 600000,
  },
  {
    id: 'TOW-1732666900000',
    pickup: '888 Industrial Blvd',
    destination: 'Owner residence',
    issue: 'Flat tire',
    vehicle: '2020 Chevy Silverado',
    status: 'submitted',
    timestamp: Date.now() - 180000,
  },
];

// App metrics for admin dashboard
export const MOCK_METRICS = {
  activeTickets: 2,
  availableDrivers: 4,
  avgResponseTime: '4.2 min',
  todayRevenue: 1247.50,
  completedToday: 12,
  cancelledToday: 1,
};
