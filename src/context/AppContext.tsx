// Global Application Context
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { TowTicket } from '../types/ticket';
import { Driver } from '../types/driver';
import { MOCK_DRIVERS } from '../constants/mockData';

interface AppState {
  // All tickets (shared across portals)
  tickets: TowTicket[];
  addTicket: (ticket: TowTicket) => void;
  updateTicket: (id: string, updates: Partial<TowTicket>) => void;
  getTicketById: (id: string) => TowTicket | undefined;

  // All drivers
  drivers: Driver[];
  updateDriverStatus: (driverId: string, status: Driver['status']) => void;
  getDriverById: (id: string) => Driver | undefined;
  getAvailableDrivers: () => Driver[];

  // Current active ticket (being created/tracked)
  activeTicket: TowTicket | null;
  setActiveTicket: (ticket: TowTicket | null) => void;

  // Current driver assignment
  activeDriver: Driver | null;
  assignDriver: (ticket: TowTicket, driver: Driver) => void;

  // System status
  isOnline: boolean;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<TowTicket[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>(MOCK_DRIVERS);
  const [activeTicket, setActiveTicket] = useState<TowTicket | null>(null);
  const [activeDriver, setActiveDriver] = useState<Driver | null>(null);
  const [isOnline] = useState(true);

  const addTicket = useCallback((ticket: TowTicket) => {
    setTickets(prev => [ticket, ...prev]);
    setActiveTicket(ticket);
  }, []);

  const updateTicket = useCallback((id: string, updates: Partial<TowTicket>) => {
    setTickets(prev =>
      prev.map(t => (t.id === id ? { ...t, ...updates } : t))
    );
    // Also update activeTicket if it matches
    setActiveTicket(prev =>
      prev?.id === id ? { ...prev, ...updates } : prev
    );
  }, []);

  const getTicketById = useCallback((id: string) => {
    return tickets.find(t => t.id === id);
  }, [tickets]);

  const updateDriverStatus = useCallback((driverId: string, status: Driver['status']) => {
    setDrivers(prev =>
      prev.map(d => (d.id === driverId ? { ...d, status } : d))
    );
  }, []);

  const getDriverById = useCallback((id: string) => {
    return drivers.find(d => d.id === id);
  }, [drivers]);

  const getAvailableDrivers = useCallback(() => {
    return drivers.filter(d => d.status === 'available');
  }, [drivers]);

  const assignDriver = useCallback((ticket: TowTicket, driver: Driver) => {
    // Calculate ETA
    const miles = parseFloat(driver.distance.split(' ')[0]) || 2;
    const eta = Math.ceil(5 + miles * 2);

    // Update ticket
    const updatedTicket: TowTicket = {
      ...ticket,
      status: 'en_route',
      driverId: driver.id,
      driverName: driver.name,
      assignedAt: Date.now(),
      eta,
    };

    updateTicket(ticket.id, updatedTicket);
    setActiveTicket(updatedTicket);
    setActiveDriver(driver);

    // Update driver status
    updateDriverStatus(driver.id, 'en_route');
  }, [updateTicket, updateDriverStatus]);

  const value: AppState = {
    tickets,
    addTicket,
    updateTicket,
    getTicketById,
    drivers,
    updateDriverStatus,
    getDriverById,
    getAvailableDrivers,
    activeTicket,
    setActiveTicket,
    activeDriver,
    assignDriver,
    isOnline,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export { AppContext };
