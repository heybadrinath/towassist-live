// Customer Portal - Voice Agent Interface
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield, Phone, PhoneCall, Mic, MicOff, MessageSquare, Activity,
  MapPin, Car, AlertTriangle, Navigation, CreditCard, CheckCircle,
  Clock, Loader2, AlertCircle, History, DollarSign, ArrowLeft, X
} from 'lucide-react';
import { useVoiceAgent, VoiceAgentProvider } from '../context/VoiceAgentContext';
import { useApp } from '../context/AppContext';
import { TowTicket } from '../types/ticket';
import { calculatePrice, quickEstimate } from '../services/pricing';
import { getTicketHistory, saveTicketToHistory, StoredTicket } from '../services/storage';

// GlowOrb Component
const GlowOrb: React.FC = () => {
  const { isLive, isConnecting, volume } = useVoiceAgent();
  const scale = isLive ? 1 + (volume / 100) : 1;

  return (
    <div className="relative flex items-center justify-center h-48 w-48 mx-auto">
      <div
        className={`absolute inset-0 rounded-full blur-3xl transition-all duration-300 ${isLive ? 'bg-blue-400/30' : 'bg-gray-300/10'}`}
        style={{ transform: `scale(${scale * 1.2})` }}
      />
      <div
        className={`relative z-10 w-24 h-24 rounded-full bg-gradient-to-tr from-blue-400 to-purple-500 shadow-lg flex items-center justify-center transition-all duration-200 ${isLive ? '' : 'grayscale'}`}
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-20 h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            {isConnecting ? (
              <Loader2 className="text-blue-500 w-8 h-8 animate-spin" />
            ) : isLive ? (
              <Activity className="text-blue-500 w-8 h-8 animate-bounce" />
            ) : (
              <MicOff className="text-gray-400 w-8 h-8" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Detail Card Component
const DetailCard: React.FC<{
  label: string;
  value: string | undefined;
  icon: any;
}> = ({ label, value, icon: Icon }) => (
  <div className={`p-4 rounded-xl border transition-all duration-300 ${value ? 'bg-white border-blue-200 shadow-sm' : 'bg-slate-50/50 border-slate-100'}`}>
    <div className="flex items-center gap-3 mb-1">
      <div className={`p-1.5 rounded-lg ${value ? 'bg-blue-50 text-blue-500' : 'bg-slate-100 text-slate-400'}`}>
        <Icon size={16} />
      </div>
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
    <div className={`font-semibold text-lg ${value ? 'text-slate-800' : 'text-slate-300 italic'}`}>
      {value || "Pending..."}
    </div>
  </div>
);

// Price Estimator Component
const PriceEstimator: React.FC<{ issue: string | undefined; distance?: number }> = ({ issue, distance }) => {
  if (!issue) return null;

  const estimate = distance
    ? calculatePrice(issue, distance)
    : null;
  const range = quickEstimate(issue || 'other');

  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <DollarSign className="text-green-600" size={18} />
        <span className="font-semibold text-green-800">Estimated Cost</span>
      </div>
      {estimate ? (
        <div>
          <div className="text-2xl font-bold text-green-700">${estimate.total.toFixed(2)}</div>
          <div className="text-xs text-green-600 mt-1">
            Base: ${estimate.basePrice} + Distance: ${estimate.distanceCharge.toFixed(2)}
          </div>
        </div>
      ) : (
        <div>
          <div className="text-2xl font-bold text-green-700">${range.min} - ${range.max}</div>
          <div className="text-xs text-green-600 mt-1">Final price depends on distance</div>
        </div>
      )}
      <div className="text-xs text-green-500 mt-2">* Estimate only. Final price may vary.</div>
    </div>
  );
};

// Ticket History Component
const TicketHistoryPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [history, setHistory] = useState<StoredTicket[]>([]);

  useEffect(() => {
    setHistory(getTicketHistory());
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <History className="text-blue-600" size={20} />
            <h2 className="font-bold text-lg">Your History</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {history.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <History className="mx-auto mb-2 opacity-50" size={40} />
              <p>No previous requests</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((ticket, i) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-semibold text-slate-800">{ticket.issue}</div>
                      <div className="text-sm text-slate-500">{ticket.vehicle}</div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      ticket.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {ticket.status}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {ticket.pickup.substring(0, 30)}...
                    </span>
                    {ticket.price && (
                      <span className="font-medium text-green-600">${ticket.price}</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {new Date(ticket.createdAt).toLocaleDateString()}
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

// Driver Status Card
const DriverStatusCard: React.FC<{ ticket: TowTicket }> = ({ ticket }) => {
  const { activeDriver } = useApp();

  if (!activeDriver || !ticket) return null;

  return (
    <div className="col-span-2 bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-5 text-white shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Car size={120} />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1">Driver En Route</div>
            <div className="text-2xl font-bold">{activeDriver.name}</div>
            <div className="text-sm text-slate-300">{activeDriver.vehicle}</div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end text-emerald-400 font-bold mb-1">
              <Clock className="animate-pulse" size={18} />
              <span className="text-xl">{ticket.eta} MIN</span>
            </div>
            <div className="text-xs text-slate-400">ESTIMATED ARRIVAL</div>
          </div>
        </div>
        <div className="flex items-center gap-4 pt-4 border-t border-slate-700/50">
          <div className="flex items-center gap-2 text-sm font-mono bg-white/10 px-3 py-1.5 rounded-lg">
            <Phone size={14} />
            {activeDriver.phone}
          </div>
          <div className="flex items-center gap-1 text-amber-400 text-sm font-bold">
            <span className="text-xs text-slate-400 font-normal mr-1">RATING</span>
            {activeDriver.rating}
          </div>
        </div>
      </div>
    </div>
  );
};

// Chat Interface Component
const ChatInterface: React.FC = () => {
  const { transcripts, sendChatMessage, isSendingChat, error } = useVoiceAgent();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  const handleSend = async () => {
    if (!input.trim() || isSendingChat) return;
    const message = input;
    setInput('');
    await sendChatMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[300px] max-h-[400px]">
        {transcripts.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <MessageSquare className="mx-auto mb-2 opacity-50" size={40} />
            <p>Start a conversation with Alex</p>
            <p className="text-sm mt-1">Type "Hi" or describe your situation</p>
          </div>
        ) : (
          transcripts.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-md'
                  : 'bg-slate-100 text-slate-800 rounded-bl-md'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        {isSendingChat && (
          <div className="flex justify-start">
            <div className="bg-slate-100 text-slate-500 px-4 py-2 rounded-2xl rounded-bl-md">
              <div className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-sm">Alex is typing...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 p-4 bg-white">
        {error && (
          <div className="text-red-500 text-sm mb-2 flex items-center gap-1">
            <AlertCircle size={14} />
            {error}
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isSendingChat}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isSendingChat}
            className="px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {isSendingChat ? <Loader2 size={20} className="animate-spin" /> : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Customer Portal Content
const CustomerPortalContent: React.FC = () => {
  const navigate = useNavigate();
  const { isLive, isConnecting, error, startSession, endSession, submittedTicket, setOnTicketSubmitted, transcripts, mode, setMode, clearTranscripts, liveUserTranscript, liveAgentTranscript } = useVoiceAgent();
  const { addTicket, assignDriver, drivers, activeTicket, activeDriver } = useApp();
  const [showHistory, setShowHistory] = useState(false);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll transcripts
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts, liveUserTranscript, liveAgentTranscript]);

  // Handle ticket submission from voice agent
  useEffect(() => {
    setOnTicketSubmitted((ticket: TowTicket) => {
      addTicket(ticket);
      // Save to history
      saveTicketToHistory({
        id: ticket.id,
        pickup: ticket.pickup,
        destination: ticket.destination,
        issue: ticket.issue,
        vehicle: ticket.vehicle,
        billing: ticket.billing,
        status: ticket.status,
        createdAt: ticket.timestamp,
      });
    });
  }, [setOnTicketSubmitted, addTicket]);

  // Auto-assign driver after a delay (demo simulation)
  useEffect(() => {
    if (activeTicket?.status === 'submitted' && !activeDriver) {
      const timer = setTimeout(() => {
        const availableDriver = drivers.find(d => d.status === 'available');
        if (availableDriver && activeTicket) {
          assignDriver(activeTicket, availableDriver);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [activeTicket, activeDriver, drivers, assignDriver]);

  const ticket = submittedTicket || activeTicket;

  const handleToggleCall = () => {
    if (isLive) {
      endSession();
    } else {
      startSession();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-slate-600" />
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="text-blue-500 fill-blue-500/20" size={24} />
              <span className="text-xl font-bold text-slate-800">TowAssist</span>
              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Customer</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
            >
              <History size={18} />
              History
            </button>
            <button
              onClick={() => {
                if (isLive) endSession();
                clearTranscripts();
                setMode(mode === 'voice' ? 'chat' : 'voice');
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'chat'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {mode === 'voice' ? <MessageSquare size={18} /> : <Mic size={18} />}
              {mode === 'voice' ? 'Chat' : 'Voice'}
            </button>
            {mode === 'voice' && (
              <button
                onClick={handleToggleCall}
                disabled={isConnecting}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-all shadow-lg ${
                  isLive
                    ? 'bg-red-50 text-red-500 hover:bg-red-100 border border-red-100 shadow-red-100'
                    : isConnecting
                    ? 'bg-blue-400 text-white cursor-wait shadow-blue-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                }`}
              >
                {isConnecting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" /> Connecting...
                  </>
                ) : isLive ? (
                  <>
                    <PhoneCall size={20} /> End Call
                  </>
                ) : (
                  <>
                    <Phone size={20} /> Start Call
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        {error && (
          <div className="bg-red-50 border-b border-red-100 px-4 py-2">
            <div className="max-w-6xl mx-auto flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left: Voice Agent or Chat */}
          <div className="lg:col-span-5">
            {mode === 'voice' ? (
              <div className="flex flex-col items-center justify-center py-8">
                <GlowOrb />
                <div className="text-center mt-6">
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">
                    {isLive ? 'Voice Agent Active' : 'AI Dispatcher Ready'}
                  </h2>
                  <p className="text-slate-500 max-w-sm">
                    {isLive
                      ? 'Speak naturally to describe your situation. The agent will collect all details.'
                      : 'Click "Start Call" to speak with our AI dispatcher and request roadside assistance.'}
                  </p>
                </div>

                {/* Transcript Preview - Shows live and completed transcripts */}
                {(transcripts.length > 0 || liveUserTranscript || liveAgentTranscript) && (
                  <div className="mt-6 w-full max-w-sm bg-white rounded-xl shadow-sm border border-slate-200 p-4 max-h-64 overflow-y-auto">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Conversation</div>
                    <div className="space-y-2">
                      {/* Completed transcripts */}
                      {transcripts.slice(-6).map((msg, i) => (
                        <div key={i} className={`text-sm ${msg.role === 'user' ? 'text-slate-600' : 'text-blue-600'}`}>
                          <span className="font-medium">{msg.role === 'user' ? 'You: ' : 'Alex: '}</span>
                          {msg.content}
                        </div>
                      ))}
                      {/* Live user transcript (currently speaking) */}
                      {liveUserTranscript && (
                        <div className="text-sm text-slate-600 animate-pulse">
                          <span className="font-medium">You: </span>
                          {liveUserTranscript}
                          <span className="inline-block w-1 h-4 bg-slate-400 ml-1 animate-pulse" />
                        </div>
                      )}
                      {/* Live agent transcript (currently speaking) */}
                      {liveAgentTranscript && (
                        <div className="text-sm text-blue-600 animate-pulse">
                          <span className="font-medium">Alex: </span>
                          {liveAgentTranscript}
                          <span className="inline-block w-1 h-4 bg-blue-400 ml-1 animate-pulse" />
                        </div>
                      )}
                      <div ref={transcriptEndRef} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3">
                  <div className="flex items-center gap-2 text-white">
                    <MessageSquare size={20} />
                    <span className="font-semibold">Chat with Alex</span>
                  </div>
                  <p className="text-blue-100 text-sm mt-1">AI Roadside Assistance</p>
                </div>
                <ChatInterface />
              </div>
            )}
          </div>

          {/* Right: Ticket Details */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4 content-start">
            {activeDriver && ticket?.status === 'en_route' && <DriverStatusCard ticket={ticket} />}

            <DetailCard label="Pickup" value={ticket?.pickup} icon={MapPin} />
            <DetailCard label="Issue" value={ticket?.issue} icon={AlertTriangle} />
            <DetailCard label="Vehicle" value={ticket?.vehicle} icon={Car} />
            <div className={`p-4 rounded-xl border transition-all duration-300 ${ticket?.safe !== undefined ? 'bg-white border-green-200 shadow-sm' : 'bg-slate-50/50 border-slate-100'}`}>
              <div className="flex items-center gap-3 mb-1">
                <div className={`p-1.5 rounded-lg ${ticket?.safe !== undefined ? 'bg-green-50 text-green-500' : 'bg-slate-100 text-slate-400'}`}>
                  <CheckCircle size={16} />
                </div>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Safety</span>
              </div>
              <div className={`font-semibold text-lg ${ticket ? (ticket.safe ? 'text-green-600' : 'text-red-500') : 'text-slate-300 italic'}`}>
                {ticket ? (ticket.safe ? 'Safe Location' : 'Needs Attention') : 'Pending...'}
              </div>
            </div>
            <DetailCard label="Destination" value={ticket?.destination} icon={Navigation} />
            <DetailCard label="Billing" value={ticket?.billing} icon={CreditCard} />

            {/* Price Estimator */}
            <div className="col-span-2">
              <PriceEstimator issue={ticket?.issue} distance={ticket?.distanceMiles} />
            </div>
          </div>
        </div>
      </main>

      {/* History Modal */}
      {showHistory && <TicketHistoryPanel onClose={() => setShowHistory(false)} />}
    </div>
  );
};

// Wrapped with Provider
const CustomerPortal: React.FC = () => (
  <VoiceAgentProvider>
    <CustomerPortalContent />
  </VoiceAgentProvider>
);

export default CustomerPortal;
