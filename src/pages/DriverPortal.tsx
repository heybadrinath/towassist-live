// Driver Portal - Dispatch Console
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Radio, Car, MapPin, Clock, Phone, CheckCircle, X, ChevronRight,
  AlertTriangle, Navigation, DollarSign, Star, TrendingUp, Calendar,
  ArrowLeft, ExternalLink, BarChart3, History, Power
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Driver, DriverEarningsSummary, calculateETA } from '../types/driver';
import { TowTicket } from '../types/ticket';
import { calculateDriverEarnings, calculatePrice } from '../services/pricing';
import {
  getDriverJobs, saveDriverJob, updateDriverEarnings,
  getDriverEarnings, getCurrentDriverId, setCurrentDriverId,
  StoredJob
} from '../services/storage';
import { MOCK_DRIVERS, MOCK_DRIVER_EARNINGS } from '../constants/mockData';

// Navigation Button Component
const NavigationButton: React.FC<{ destination: string; label: string }> = ({ destination, label }) => {
  const openGoogleMaps = () => {
    const encoded = encodeURIComponent(destination);
    // Try native maps first, fallback to web
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.open(`geo:0,0?q=${encoded}`, '_blank');
    } else {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, '_blank');
    }
  };

  const openWaze = () => {
    const encoded = encodeURIComponent(destination);
    window.open(`https://waze.com/ul?q=${encoded}&navigate=yes`, '_blank');
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={openGoogleMaps}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"
      >
        <Navigation size={16} />
        Google Maps
        <ExternalLink size={14} />
      </button>
      <button
        onClick={openWaze}
        className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"
      >
        <Navigation size={16} />
        Waze
        <ExternalLink size={14} />
      </button>
    </div>
  );
};

// Earnings Dashboard Component
const EarningsDashboard: React.FC<{ driverId: string }> = ({ driverId }) => {
  const earnings = MOCK_DRIVER_EARNINGS; // Using mock data for demo

  return (
    <div className="bg-gradient-to-br from-emerald-900 to-emerald-800 rounded-xl p-6 text-white">
      <div className="flex items-center gap-2 mb-4">
        <DollarSign className="text-emerald-300" size={20} />
        <h3 className="font-bold text-lg">Earnings</h3>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Today */}
        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-xs text-emerald-300 uppercase tracking-wider mb-1">Today</div>
          <div className="text-2xl font-bold">${earnings.today.earnings.toFixed(2)}</div>
          <div className="text-sm text-emerald-200">{earnings.today.jobs} jobs</div>
        </div>

        {/* This Week */}
        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-xs text-emerald-300 uppercase tracking-wider mb-1">This Week</div>
          <div className="text-2xl font-bold">${earnings.thisWeek.earnings.toFixed(2)}</div>
          <div className="text-sm text-emerald-200">{earnings.thisWeek.jobs} jobs</div>
        </div>

        {/* This Month */}
        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-xs text-emerald-300 uppercase tracking-wider mb-1">This Month</div>
          <div className="text-2xl font-bold">${earnings.thisMonth.earnings.toFixed(2)}</div>
          <div className="text-sm text-emerald-200">{earnings.thisMonth.jobs} jobs</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-6 mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center gap-2">
          <Star className="text-amber-400 fill-amber-400" size={16} />
          <span className="font-bold">{earnings.thisWeek.avgRating}</span>
          <span className="text-emerald-300 text-sm">avg rating</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="text-emerald-300" size={16} />
          <span className="text-emerald-200 text-sm">+12% vs last week</span>
        </div>
      </div>
    </div>
  );
};

// Job Queue Component
const JobQueue: React.FC<{
  ticket: TowTicket | null;
  onAccept: (driver: Driver) => void;
  onReject: (driverId: string) => void;
  rejectedDrivers: string[];
  currentDriverId: string;
}> = ({ ticket, onAccept, onReject, rejectedDrivers, currentDriverId }) => {
  const { drivers } = useApp();
  const hasRequest = ticket?.status === 'submitted';

  const currentDriver = drivers.find(d => d.id === currentDriverId);
  const canAcceptJob = hasRequest && currentDriver?.status === 'available' && !rejectedDrivers.includes(currentDriverId);

  if (!hasRequest) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-8 text-center">
        <Radio className="mx-auto text-slate-600 mb-4" size={48} />
        <h3 className="text-slate-400 font-medium mb-2">Waiting for Jobs</h3>
        <p className="text-slate-500 text-sm">New tow requests will appear here</p>
      </div>
    );
  }

  // Calculate potential earnings
  const priceEstimate = calculatePrice(ticket.issue, 5); // Assume 5 miles for estimate
  const driverEarnings = calculateDriverEarnings(priceEstimate.total);

  return (
    <div className="bg-amber-500/10 border border-amber-500/50 rounded-xl p-6 animate-pulse-slow">
      <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-amber-400 font-bold text-lg flex items-center gap-2">
            <AlertTriangle size={20} />
            NEW TOW REQUEST
          </h3>
          <p className="text-xs text-amber-500/70 mt-1">
            {new Date(ticket.timestamp).toLocaleTimeString()}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-emerald-400">${driverEarnings.toFixed(0)}</div>
          <div className="text-xs text-slate-400">Est. Earnings</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm mb-6">
        <div>
          <span className="text-amber-500 uppercase text-xs block mb-1">Vehicle</span>
          <span className="text-amber-100">{ticket.vehicle}</span>
        </div>
        <div>
          <span className="text-amber-500 uppercase text-xs block mb-1">Issue</span>
          <span className="text-amber-100">{ticket.issue}</span>
        </div>
        <div className="col-span-2">
          <span className="text-amber-500 uppercase text-xs block mb-1">Pickup Location</span>
          <span className="text-amber-100 flex items-center gap-2">
            <MapPin size={14} />
            {ticket.pickup}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-amber-500 uppercase text-xs block mb-1">Destination</span>
          <span className="text-amber-100 flex items-center gap-2">
            <Navigation size={14} />
            {ticket.destination}
          </span>
        </div>
      </div>

      {canAcceptJob && currentDriver && (
        <div className="flex gap-3">
          <button
            onClick={() => onReject(currentDriverId)}
            className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-lg transition-colors"
          >
            DECLINE
          </button>
          <button
            onClick={() => onAccept(currentDriver)}
            className="flex-1 px-4 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg shadow-lg shadow-emerald-500/20 transition-colors flex items-center justify-center gap-2"
          >
            ACCEPT JOB
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

// Active Job Component
const ActiveJob: React.FC<{ ticket: TowTicket; driver: Driver; onComplete: () => void }> = ({
  ticket,
  driver,
  onComplete,
}) => {
  const [status, setStatus] = useState<'accepted' | 'en_route' | 'arrived' | 'completing'>('en_route');

  const statusSteps = [
    { key: 'accepted', label: 'Accepted' },
    { key: 'en_route', label: 'En Route' },
    { key: 'arrived', label: 'Arrived' },
    { key: 'completing', label: 'Completing' },
  ];

  const currentIndex = statusSteps.findIndex(s => s.key === status);

  const handleNextStatus = () => {
    if (status === 'en_route') setStatus('arrived');
    else if (status === 'arrived') setStatus('completing');
    else if (status === 'completing') onComplete();
  };

  return (
    <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-emerald-400 font-bold text-lg flex items-center gap-2">
          <CheckCircle size={20} />
          ACTIVE JOB
        </h3>
        <div className="flex items-center gap-2 text-white bg-emerald-600 px-3 py-1 rounded-full text-sm font-medium">
          <Clock size={14} />
          {ticket.eta} min ETA
        </div>
      </div>

      {/* Status Progress */}
      <div className="flex items-center gap-2 mb-6">
        {statusSteps.map((step, i) => (
          <React.Fragment key={step.key}>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-all ${
                i <= currentIndex
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-700 text-slate-500'
              }`}
            >
              {i < currentIndex ? <CheckCircle size={16} /> : i + 1}
            </div>
            {i < statusSteps.length - 1 && (
              <div className={`flex-1 h-1 rounded ${i < currentIndex ? 'bg-emerald-500' : 'bg-slate-700'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Job Details */}
      <div className="grid grid-cols-2 gap-4 text-sm mb-6">
        <div>
          <span className="text-slate-500 uppercase text-xs block mb-1">Vehicle</span>
          <span className="text-white">{ticket.vehicle}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase text-xs block mb-1">Issue</span>
          <span className="text-white">{ticket.issue}</span>
        </div>
        <div className="col-span-2">
          <span className="text-slate-500 uppercase text-xs block mb-1">Pickup</span>
          <span className="text-white flex items-center gap-2">
            <MapPin size={14} className="text-red-400" />
            {ticket.pickup}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-slate-500 uppercase text-xs block mb-1">Destination</span>
          <span className="text-white flex items-center gap-2">
            <Navigation size={14} className="text-green-400" />
            {ticket.destination}
          </span>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mb-4">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Navigate to {status === 'arrived' ? 'Destination' : 'Pickup'}</div>
        <NavigationButton
          destination={status === 'arrived' ? ticket.destination : ticket.pickup}
          label={status === 'arrived' ? 'Destination' : 'Pickup'}
        />
      </div>

      {/* Action Button */}
      <button
        onClick={handleNextStatus}
        className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors"
      >
        {status === 'en_route' && "I'VE ARRIVED"}
        {status === 'arrived' && "START TOW"}
        {status === 'completing' && "COMPLETE JOB"}
      </button>
    </div>
  );
};

// Job History Component
const JobHistoryPanel: React.FC<{ driverId: string; onClose: () => void }> = ({ driverId, onClose }) => {
  const jobs = getDriverJobs(driverId);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden border border-slate-700">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div className="flex items-center gap-2 text-white">
            <History size={20} />
            <h2 className="font-bold text-lg">Job History</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {jobs.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <History className="mx-auto mb-2 opacity-50" size={40} />
              <p>No completed jobs yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job, i) => (
                <div key={i} className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-semibold text-white">{job.issue}</div>
                      <div className="text-sm text-slate-400">{job.vehicle}</div>
                    </div>
                    <div className="text-emerald-400 font-bold">${job.earnings.toFixed(2)}</div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(job.completedAt || 0).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Driver Portal
const DriverPortal: React.FC = () => {
  const { activeTicket, assignDriver, activeDriver, updateDriverStatus } = useApp();
  const [rejectedDrivers, setRejectedDrivers] = useState<string[]>([]);
  const [currentDriverId, setDriverId] = useState<string>('d1'); // Default to first driver
  const [isOnline, setIsOnline] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [jobComplete, setJobComplete] = useState(false);

  // Persist driver selection
  useEffect(() => {
    const saved = getCurrentDriverId();
    if (saved) setDriverId(saved);
  }, []);

  const handleDriverSelect = (driverId: string) => {
    setDriverId(driverId);
    setCurrentDriverId(driverId);
  };

  const handleAccept = (driver: Driver) => {
    if (activeTicket) {
      assignDriver(activeTicket, driver);
    }
  };

  const handleReject = (driverId: string) => {
    setRejectedDrivers(prev => [...prev, driverId]);
  };

  const handleComplete = () => {
    // In a real app, this would update the backend
    setJobComplete(true);
    // Save job to history
    if (activeTicket && activeDriver) {
      const earnings = calculateDriverEarnings(calculatePrice(activeTicket.issue, 5).total);
      saveDriverJob({
        id: `job-${Date.now()}`,
        ticketId: activeTicket.id,
        driverId: activeDriver.id,
        customerLocation: activeTicket.pickup,
        destination: activeTicket.destination,
        issue: activeTicket.issue,
        vehicle: activeTicket.vehicle,
        earnings,
        status: 'completed',
        completedAt: Date.now(),
        acceptedAt: activeTicket.assignedAt || Date.now(),
      });
      updateDriverEarnings(activeDriver.id, earnings, 5);
    }
  };

  const toggleOnline = () => {
    setIsOnline(!isOnline);
    updateDriverStatus(currentDriverId, isOnline ? 'offline' : 'available');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Tech Background Grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(51, 65, 85, 0.2) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-slate-400" />
            </Link>
            <div className="flex items-center gap-3">
              <Radio className={`${isOnline ? 'text-emerald-400 animate-pulse' : 'text-slate-600'}`} size={24} />
              <div>
                <h1 className="text-xl font-bold text-white">Dispatch Console</h1>
                <p className="text-xs text-slate-400">
                  {isOnline ? 'Online - Accepting Jobs' : 'Offline'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Driver Selector */}
            <select
              value={currentDriverId}
              onChange={(e) => handleDriverSelect(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-white px-3 py-2 rounded-lg text-sm"
            >
              {MOCK_DRIVERS.map(d => (
                <option key={d.id} value={d.id}>{d.name} - {d.vehicle}</option>
              ))}
            </select>

            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:bg-slate-700 rounded-lg text-sm"
            >
              <History size={18} />
            </button>

            <button
              onClick={toggleOnline}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                isOnline
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                  : 'bg-slate-700 text-slate-400 border border-slate-600'
              }`}
            >
              <Power size={16} />
              {isOnline ? 'Online' : 'Offline'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Job Queue / Active Job */}
          <div>
            {activeDriver && activeTicket && !jobComplete ? (
              <ActiveJob
                ticket={activeTicket}
                driver={activeDriver}
                onComplete={handleComplete}
              />
            ) : jobComplete ? (
              <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-xl p-8 text-center">
                <CheckCircle className="mx-auto text-emerald-400 mb-4" size={48} />
                <h3 className="text-emerald-400 font-bold text-xl mb-2">Job Complete!</h3>
                <p className="text-slate-400 mb-4">Great work! Ready for the next one.</p>
                <button
                  onClick={() => setJobComplete(false)}
                  className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg"
                >
                  Accept New Jobs
                </button>
              </div>
            ) : (
              <JobQueue
                ticket={activeTicket}
                onAccept={handleAccept}
                onReject={handleReject}
                rejectedDrivers={rejectedDrivers}
                currentDriverId={currentDriverId}
              />
            )}
          </div>

          {/* Right: Earnings Dashboard */}
          <div>
            <EarningsDashboard driverId={currentDriverId} />

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <Star className="text-amber-400" size={16} />
                  <span className="text-sm">Rating</span>
                </div>
                <div className="text-2xl font-bold text-white">4.9</div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <BarChart3 className="text-blue-400" size={16} />
                  <span className="text-sm">Total Jobs</span>
                </div>
                <div className="text-2xl font-bold text-white">1,247</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* History Modal */}
      {showHistory && (
        <JobHistoryPanel driverId={currentDriverId} onClose={() => setShowHistory(false)} />
      )}
    </div>
  );
};

export default DriverPortal;
