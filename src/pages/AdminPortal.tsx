// Admin Portal - Dashboard
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Users, Car, MapPin, Clock, CheckCircle, AlertTriangle,
  TrendingUp, DollarSign, Activity, ArrowLeft, X, Phone, Star, Filter,
  RefreshCw, Eye, Settings, BarChart3, Truck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOCK_DRIVERS, MOCK_ACTIVE_TICKETS, MOCK_METRICS } from '../constants/mockData';
import { getStatusColor, getStatusLabel, TowTicket } from '../types/ticket';
import { Driver, formatDriverStatus, getDriverStatusColor } from '../types/driver';

// Metric Card Component
const MetricCard: React.FC<{
  label: string;
  value: string | number;
  icon: any;
  trend?: string;
  color: string;
}> = ({ label, value, icon: Icon, trend, color }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        {trend && (
          <p className="text-sm text-green-600 flex items-center gap-1 mt-2">
            <TrendingUp size={14} />
            {trend}
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
    </div>
  </div>
);

// Ticket Detail Modal
const TicketDetailModal: React.FC<{
  ticket: Partial<TowTicket>;
  onClose: () => void;
}> = ({ ticket, onClose }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Car className="text-blue-600" size={20} />
          <h2 className="font-bold text-lg">Ticket #{ticket.id?.split('-')[1]}</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
          <X size={20} />
        </button>
      </div>

      <div className="p-6">
        {/* Status */}
        <div className="flex items-center gap-3 mb-6">
          <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${getStatusColor(ticket.status as any)}`}>
            {getStatusLabel(ticket.status as any)}
          </span>
          {ticket.driverName && (
            <span className="text-sm text-slate-600">
              Assigned to <span className="font-semibold">{ticket.driverName}</span>
            </span>
          )}
        </div>

        {/* Details Grid */}
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider">Pickup Location</label>
            <p className="text-slate-800 font-medium flex items-center gap-2 mt-1">
              <MapPin size={16} className="text-red-500" />
              {ticket.pickup}
            </p>
          </div>
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider">Destination</label>
            <p className="text-slate-800 font-medium flex items-center gap-2 mt-1">
              <MapPin size={16} className="text-green-500" />
              {ticket.destination}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider">Issue</label>
              <p className="text-slate-800 font-medium mt-1">{ticket.issue}</p>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider">Vehicle</label>
              <p className="text-slate-800 font-medium mt-1">{ticket.vehicle}</p>
            </div>
          </div>
          {ticket.eta && (
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider">ETA</label>
              <p className="text-slate-800 font-medium flex items-center gap-2 mt-1">
                <Clock size={16} className="text-blue-500" />
                {ticket.eta} minutes
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-4 border-t">
          <button className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors">
            View on Map
          </button>
          <button className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-sm transition-colors">
            Contact Driver
          </button>
        </div>
      </div>
    </div>
  </div>
);

// Tickets Table Component
const TicketsTable: React.FC<{
  tickets: Partial<TowTicket>[];
  onSelectTicket: (ticket: Partial<TowTicket>) => void;
}> = ({ tickets, onSelectTicket }) => {
  const [filter, setFilter] = useState<string>('all');

  const filteredTickets = filter === 'all'
    ? tickets
    : tickets.filter(t => t.status === filter);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h3 className="font-bold text-slate-800">Active Tickets</h3>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5"
          >
            <option value="all">All Status</option>
            <option value="submitted">Awaiting</option>
            <option value="en_route">En Route</option>
            <option value="completed">Completed</option>
          </select>
          <button className="p-2 hover:bg-slate-100 rounded-lg">
            <RefreshCw size={16} className="text-slate-500" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
            <tr>
              <th className="text-left p-4">Ticket ID</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Issue</th>
              <th className="text-left p-4">Location</th>
              <th className="text-left p-4">Driver</th>
              <th className="text-left p-4">ETA</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                  No tickets found
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <span className="font-mono text-sm text-slate-600">
                      #{ticket.id?.split('-')[1]?.substring(0, 8)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(ticket.status as any)}`}>
                      {getStatusLabel(ticket.status as any)}
                    </span>
                  </td>
                  <td className="p-4 text-slate-700">{ticket.issue}</td>
                  <td className="p-4 text-slate-500 text-sm max-w-[200px] truncate">
                    {ticket.pickup}
                  </td>
                  <td className="p-4">
                    {ticket.driverName ? (
                      <span className="font-medium text-slate-700">{ticket.driverName}</span>
                    ) : (
                      <span className="text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="p-4">
                    {ticket.eta ? (
                      <span className="flex items-center gap-1 text-blue-600 font-medium">
                        <Clock size={14} />
                        {ticket.eta} min
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => onSelectTicket(ticket)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Eye size={16} className="text-slate-500" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Driver Management Component
const DriverManagement: React.FC = () => {
  const drivers = MOCK_DRIVERS;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h3 className="font-bold text-slate-800">Driver Fleet</h3>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          + Add Driver
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {drivers.map((driver) => (
          <div key={driver.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                driver.status === 'available' ? 'bg-emerald-500' :
                driver.status === 'busy' || driver.status === 'en_route' ? 'bg-blue-500' :
                'bg-slate-400'
              }`}>
                {driver.name.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-slate-800">{driver.name}</div>
                <div className="text-sm text-slate-500">{driver.vehicle}</div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className={`text-sm font-medium ${getDriverStatusColor(driver.status)}`}>
                  {formatDriverStatus(driver.status)}
                </div>
                <div className="text-xs text-slate-400">{driver.distance}</div>
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={14} className="fill-amber-400" />
                <span className="font-medium">{driver.rating}</span>
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg">
                <Settings size={16} className="text-slate-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// System Status Component
const SystemStatus: React.FC = () => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
      <Activity size={18} className="text-green-500" />
      System Status
    </h3>
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-slate-600 text-sm">API Connection</span>
        <span className="flex items-center gap-2 text-green-600 text-sm font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Connected
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-slate-600 text-sm">Voice Agent</span>
        <span className="flex items-center gap-2 text-green-600 text-sm font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Active
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-slate-600 text-sm">Geoapify (Address)</span>
        <span className="flex items-center gap-2 text-green-600 text-sm font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          2,847 / 3,000 req
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-slate-600 text-sm">Last Update</span>
        <span className="text-slate-500 text-sm">
          {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  </div>
);

// Main Admin Portal
const AdminPortal: React.FC = () => {
  const { activeTicket, activeDriver, tickets } = useApp();
  const [selectedTicket, setSelectedTicket] = useState<Partial<TowTicket> | null>(null);

  // Combine real tickets with mock data for demo
  const allTickets = [
    ...(activeTicket ? [activeTicket] : []),
    ...MOCK_ACTIVE_TICKETS,
  ];

  const metrics = {
    ...MOCK_METRICS,
    activeTickets: allTickets.filter(t => t.status !== 'completed').length,
    availableDrivers: MOCK_DRIVERS.filter(d => d.status === 'available').length,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-slate-600" />
            </Link>
            <div className="flex items-center gap-2">
              <LayoutDashboard className="text-indigo-600" size={24} />
              <span className="text-xl font-bold text-slate-800">Admin Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">
              <BarChart3 size={18} />
              Reports
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">
              <Settings size={18} />
              Settings
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            label="Active Tickets"
            value={metrics.activeTickets}
            icon={AlertTriangle}
            color="bg-amber-500"
          />
          <MetricCard
            label="Available Drivers"
            value={metrics.availableDrivers}
            icon={Truck}
            color="bg-emerald-500"
          />
          <MetricCard
            label="Avg Response Time"
            value={metrics.avgResponseTime}
            icon={Clock}
            trend="+8% faster"
            color="bg-blue-500"
          />
          <MetricCard
            label="Today's Revenue"
            value={`$${metrics.todayRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend="+12% vs yesterday"
            color="bg-purple-500"
          />
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Tickets Table - 2 columns */}
          <div className="lg:col-span-2">
            <TicketsTable
              tickets={allTickets}
              onSelectTicket={setSelectedTicket}
            />
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            <SystemStatus />

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-4">Today's Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Completed</span>
                  <span className="font-bold text-green-600">{metrics.completedToday}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Cancelled</span>
                  <span className="font-bold text-red-600">{metrics.cancelledToday}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Completion Rate</span>
                  <span className="font-bold text-blue-600">
                    {Math.round((metrics.completedToday / (metrics.completedToday + metrics.cancelledToday)) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Driver Management */}
        <div className="mt-8">
          <DriverManagement />
        </div>
      </main>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
};

export default AdminPortal;
