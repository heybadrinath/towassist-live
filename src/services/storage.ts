// LocalStorage Service for persistence

const STORAGE_KEYS = {
  TICKET_HISTORY: 'towassist_ticket_history',
  DRIVER_JOBS: 'towassist_driver_jobs',
  DRIVER_EARNINGS: 'towassist_driver_earnings',
  USER_PREFERENCES: 'towassist_preferences',
  CURRENT_DRIVER_ID: 'towassist_current_driver',
} as const;

export const storage = {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage: ${key}`, error);
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage: ${key}`, error);
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage: ${key}`, error);
    }
  },

  clear(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Error clearing localStorage', error);
    }
  },
};

// Ticket History
export interface StoredTicket {
  id: string;
  pickup: string;
  destination: string;
  issue: string;
  vehicle: string;
  billing: string;
  status: string;
  driverName?: string;
  price?: number;
  createdAt: number;
  completedAt?: number;
}

export function getTicketHistory(): StoredTicket[] {
  return storage.get<StoredTicket[]>(STORAGE_KEYS.TICKET_HISTORY) || [];
}

export function saveTicketToHistory(ticket: StoredTicket): void {
  const history = getTicketHistory();
  // Keep only last 50 tickets
  const updated = [ticket, ...history].slice(0, 50);
  storage.set(STORAGE_KEYS.TICKET_HISTORY, updated);
}

export function clearTicketHistory(): void {
  storage.remove(STORAGE_KEYS.TICKET_HISTORY);
}

// Driver Jobs
export interface StoredJob {
  id: string;
  ticketId: string;
  driverId: string;
  customerLocation: string;
  destination: string;
  issue: string;
  vehicle: string;
  earnings: number;
  rating?: number;
  status: 'completed' | 'cancelled';
  completedAt: number;
  acceptedAt: number;
}

export function getDriverJobs(driverId: string): StoredJob[] {
  const allJobs = storage.get<StoredJob[]>(STORAGE_KEYS.DRIVER_JOBS) || [];
  return allJobs.filter(job => job.driverId === driverId);
}

export function saveDriverJob(job: StoredJob): void {
  const allJobs = storage.get<StoredJob[]>(STORAGE_KEYS.DRIVER_JOBS) || [];
  const updated = [job, ...allJobs].slice(0, 100);
  storage.set(STORAGE_KEYS.DRIVER_JOBS, updated);
}

// Driver Earnings
export interface DailyEarnings {
  date: string; // YYYY-MM-DD
  driverId: string;
  totalEarnings: number;
  jobCount: number;
  averageRating: number;
}

export function getDriverEarnings(driverId: string): DailyEarnings[] {
  const allEarnings = storage.get<DailyEarnings[]>(STORAGE_KEYS.DRIVER_EARNINGS) || [];
  return allEarnings.filter(e => e.driverId === driverId);
}

export function updateDriverEarnings(driverId: string, earnings: number, rating?: number): void {
  const allEarnings = storage.get<DailyEarnings[]>(STORAGE_KEYS.DRIVER_EARNINGS) || [];
  const today = new Date().toISOString().split('T')[0];

  const existingIndex = allEarnings.findIndex(
    e => e.driverId === driverId && e.date === today
  );

  if (existingIndex >= 0) {
    const existing = allEarnings[existingIndex];
    const newJobCount = existing.jobCount + 1;
    const newAvgRating = rating
      ? (existing.averageRating * existing.jobCount + rating) / newJobCount
      : existing.averageRating;

    allEarnings[existingIndex] = {
      ...existing,
      totalEarnings: existing.totalEarnings + earnings,
      jobCount: newJobCount,
      averageRating: Math.round(newAvgRating * 10) / 10,
    };
  } else {
    allEarnings.unshift({
      date: today,
      driverId,
      totalEarnings: earnings,
      jobCount: 1,
      averageRating: rating || 5.0,
    });
  }

  // Keep only last 90 days
  storage.set(STORAGE_KEYS.DRIVER_EARNINGS, allEarnings.slice(0, 90 * 10));
}

// Current Driver (for driver portal)
export function getCurrentDriverId(): string | null {
  return storage.get<string>(STORAGE_KEYS.CURRENT_DRIVER_ID);
}

export function setCurrentDriverId(driverId: string): void {
  storage.set(STORAGE_KEYS.CURRENT_DRIVER_ID, driverId);
}

export { STORAGE_KEYS };
