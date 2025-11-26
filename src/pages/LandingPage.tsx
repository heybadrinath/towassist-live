// Landing Page - Enterprise Premium Design with Rich Atmosphere
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, Mic, Navigation, DollarSign, Users, Clock, Phone,
  Car, MapPin, ChevronRight, Play, CheckCircle, MessageSquare,
  Headphones, ArrowRight, Star, ChevronDown, Mail, Building2,
  Zap, Globe, Lock, Award, TrendingUp, Send, Twitter, Linkedin, Github
} from 'lucide-react';
import {
  DEMO_CONVERSATION, FEATURE_HIGHLIGHTS, LANDING_STATS, TYPING_SPEED,
  HOW_IT_WORKS_STEPS, TRUST_LOGOS, CASE_STUDIES, TESTIMONIALS, FAQ_ITEMS,
  COVERAGE_REGIONS, TRUST_BADGES
} from '../constants/demoConversation';

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

const useScrollReveal = (threshold = 0.1) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
};

const useAnimatedCounter = (target: number, isVisible: boolean, duration = 2000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;

    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start * 10) / 10);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, target, duration]);

  return count;
};

const useTilt = () => {
  const [style, setStyle] = useState({});

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(10px)`,
      transition: 'transform 0.1s ease-out',
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setStyle({
      transform: 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)',
      transition: 'transform 0.3s ease-out',
    });
  }, []);

  return { style, onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

// ============================================================================
// REUSABLE COMPONENTS
// ============================================================================

// Floating particles background
const FloatingParticles: React.FC<{ count?: number; color?: string }> = ({ count = 6, color = 'blue' }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(count)].map((_, i) => (
      <div
        key={i}
        className={`particle particle-${(i % 3) + 1}`}
        style={{
          width: `${60 + Math.random() * 100}px`,
          height: `${60 + Math.random() * 100}px`,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          background: color === 'blue'
            ? `radial-gradient(circle, rgba(59, 130, 246, ${0.08 + Math.random() * 0.08}) 0%, transparent 70%)`
            : `radial-gradient(circle, rgba(99, 102, 241, ${0.08 + Math.random() * 0.08}) 0%, transparent 70%)`,
          animationDelay: `${i * 2}s`,
        }}
      />
    ))}
  </div>
);

// Wave section divider
const WaveDivider: React.FC<{ position: 'top' | 'bottom'; color?: string }> = ({ position, color = '#f8fafc' }) => (
  <div className={`wave-divider wave-divider-${position}`}>
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
      <path
        fill={color}
        d="M0,64 C240,100 480,20 720,64 C960,108 1200,28 1440,64 L1440,120 L0,120 Z"
      />
    </svg>
  </div>
);

// Animated stat component
const AnimatedStat: React.FC<{ value: string; label: string; numericValue: number }> = ({ value, label, numericValue }) => {
  const { ref, isVisible } = useScrollReveal();
  const count = useAnimatedCounter(numericValue, isVisible);

  const displayValue = () => {
    if (value.includes('K+')) return `${Math.floor(count / 1000)}K+`;
    if (value.includes('min')) return `${Math.floor(count)} min`;
    if (value.includes('/')) return value;
    if (numericValue < 10) return count.toFixed(1);
    return Math.floor(count).toString();
  };

  return (
    <div ref={ref} className="text-center lg:text-left">
      <div className="text-3xl lg:text-4xl font-bold text-gradient counter-digit">
        {displayValue()}
      </div>
      <div className="text-sm text-slate-500 mt-1">{label}</div>
    </div>
  );
};

// Waveform visualization
const Waveform: React.FC<{ active?: boolean }> = ({ active = true }) => (
  <div className="flex items-center gap-1 h-8">
    {[...Array(7)].map((_, i) => (
      <div
        key={i}
        className={`w-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full waveform-bar ${!active ? 'opacity-30' : ''}`}
        style={{ height: `${20 + Math.random() * 60}%` }}
      />
    ))}
  </div>
);

// Premium feature card
const FeatureCard: React.FC<{
  icon: string;
  title: string;
  description: string;
  delay: number;
}> = ({ icon, title, description, delay }) => {
  const { ref, isVisible } = useScrollReveal();
  const tilt = useTilt();

  const iconMap: Record<string, any> = { Mic, Navigation, DollarSign, Users, Clock, Shield };
  const Icon = iconMap[icon] || Shield;

  return (
    <div
      ref={ref}
      style={{
        ...tilt.style,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? tilt.style.transform || 'translateY(0)' : 'translateY(30px)',
        transitionDelay: `${delay * 100}ms`,
      }}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="card-premium rounded-2xl p-6 transition-all duration-500 group cursor-pointer"
    >
      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-200/50 group-hover:scale-110 group-hover:shadow-blue-300/60 transition-all duration-300 icon-glow">
        <Icon className="text-white" size={26} />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
        {title}
      </h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
};

// Timeline step component
const TimelineStep: React.FC<{
  step: typeof HOW_IT_WORKS_STEPS[0];
  index: number;
  isActive: boolean;
}> = ({ step, index, isActive }) => {
  const iconMap: Record<string, any> = { Phone, MapPin, Users, Navigation, CheckCircle };
  const Icon = iconMap[step.icon] || Phone;

  return (
    <div className={`flex gap-6 transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-40'}`}>
      <div className="flex flex-col items-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
          isActive
            ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-400/50 scale-110'
            : 'bg-white/20 border border-white/30'
        }`}>
          <Icon className={isActive ? 'text-white icon-glow' : 'text-slate-400'} size={22} />
        </div>
        {index < HOW_IT_WORKS_STEPS.length - 1 && (
          <div className={`w-0.5 h-20 mt-3 transition-all duration-500 ${
            isActive ? 'bg-gradient-to-b from-blue-500 via-indigo-500 to-transparent' : 'bg-white/20'
          }`} />
        )}
      </div>
      <div className="pb-12">
        <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
          Step {index + 1}
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
        <p className="text-slate-400">{step.description}</p>
      </div>
    </div>
  );
};

// Testimonial card
const TestimonialCard: React.FC<{
  testimonial: typeof TESTIMONIALS[0];
  isActive: boolean;
}> = ({ testimonial, isActive }) => (
  <div className={`card-premium rounded-2xl p-6 transition-all duration-500 ${
    isActive ? 'scale-100 opacity-100 glow-subtle' : 'scale-95 opacity-60'
  }`}>
    <div className="flex items-center gap-1 mb-4">
      {[...Array(testimonial.rating)].map((_, i) => (
        <Star key={i} className={`w-4 h-4 text-amber-400 fill-amber-400 ${isActive ? 'star-shimmer' : ''}`} style={{ animationDelay: `${i * 0.1}s` }} />
      ))}
    </div>
    <p className="text-slate-700 italic mb-6 leading-relaxed">"{testimonial.quote}"</p>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
        {testimonial.avatar}
      </div>
      <div>
        <div className="font-semibold text-slate-900">{testimonial.name}</div>
        <div className="text-sm text-slate-500">{testimonial.role}, {testimonial.company}</div>
      </div>
    </div>
  </div>
);

// FAQ accordion item - Enhanced Premium Version
const FAQItem: React.FC<{
  item: typeof FAQ_ITEMS[0];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}> = ({ item, isOpen, onToggle, index }) => (
  <div className={`faq-card-premium rounded-xl overflow-hidden flex ${isOpen ? 'faq-open' : ''}`}>
    {/* Side indicator bar */}
    <div className="faq-indicator flex-shrink-0" />

    <div className="flex-1">
      <button
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-white/30 transition-colors"
        aria-expanded={isOpen}
      >
        {/* Question number */}
        <span className="faq-number w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {index + 1}
        </span>

        <span className={`font-semibold flex-1 pr-2 transition-colors ${isOpen ? 'text-blue-600' : 'text-slate-900'}`}>
          {item.question}
        </span>

        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all flex-shrink-0 ${isOpen ? 'bg-blue-100 rotate-180' : 'bg-slate-100'}`}>
          <ChevronDown className={`w-4 h-4 transition-colors ${isOpen ? 'text-blue-600' : 'text-slate-500'}`} />
        </div>
      </button>

      <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
        <div className="accordion-inner">
          <div className="px-5 pb-4 pl-16 text-slate-600 leading-relaxed">{item.answer}</div>
        </div>
      </div>
    </div>
  </div>
);

// ============================================================================
// MAIN LANDING PAGE
// ============================================================================

const LandingPage: React.FC = () => {
  const [demoStep, setDemoStep] = useState(0);
  const [demoTicket, setDemoTicket] = useState<any>({});
  const [isTyping, setIsTyping] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const [activeTimelineStep, setActiveTimelineStep] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const currentStep = DEMO_CONVERSATION[demoStep];

  // Typing animation
  useEffect(() => {
    if (!showDemo || !currentStep) return;
    setIsTyping(true);
    setDisplayedText('');
    let index = 0;
    const text = currentStep.agentMessage;
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, TYPING_SPEED);
    return () => clearInterval(timer);
  }, [demoStep, showDemo, currentStep]);

  // Timeline auto-progress
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTimelineStep((prev) => (prev + 1) % HOW_IT_WORKS_STEPS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Testimonials auto-rotate
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleUserResponse = (response: string) => {
    if (currentStep?.ticketUpdate) {
      setDemoTicket((prev: any) => ({ ...prev, ...currentStep.ticketUpdate }));
    }
    if (demoStep < DEMO_CONVERSATION.length - 1) {
      setDemoStep((prev) => prev + 1);
    }
  };

  const resetDemo = () => {
    setDemoStep(0);
    setDemoTicket({});
    setShowDemo(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 3000);
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ================================================================== */}
      {/* NAVIGATION */}
      {/* ================================================================== */}
      <nav className="glass-panel sticky top-0 z-50 shadow-glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200/50">
                <Shield className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold text-slate-800">TowAssist</span>
              <span className="text-[10px] bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-2 py-0.5 rounded-full font-semibold tracking-wider">
                ENTERPRISE
              </span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <Link to="/customer" className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors">Customer</Link>
              <Link to="/driver" className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors">Driver</Link>
              <Link to="/admin" className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors">Admin</Link>
              <Link to="/customer" className="btn-sweep bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all shadow-lg shadow-blue-200/50">
                Get Help Now
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ================================================================== */}
      {/* HERO SECTION */}
      {/* ================================================================== */}
      <section className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 px-4 overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl animate-float-slow" />
          {/* Light streaks */}
          <div className="light-streak w-96 h-1 top-1/4 left-0" style={{ animationDelay: '0s' }} />
          <div className="light-streak w-64 h-0.5 top-2/3 right-0" style={{ animationDelay: '4s' }} />
        </div>
        <FloatingParticles count={8} />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Hero Content */}
            <div className="animate-fade-rise">
              <div className="inline-flex items-center gap-2 card-premium px-4 py-2 rounded-full mb-8">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-slate-700">Available 24/7</span>
                <span className="w-px h-4 bg-slate-300" />
                <span className="text-sm text-slate-500">Enterprise Ready</span>
              </div>

              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] mb-6">
                <span className="text-gradient">AI-Powered</span>
                <br />
                <span className="text-slate-900">Roadside</span>
                <br />
                <span className="text-slate-900">Assistance</span>
              </h1>

              <p className="text-xl text-slate-600 mb-8 leading-relaxed max-w-lg animate-fade-rise-delayed opacity-0">
                Just speak naturally and our AI dispatcher handles everything.
                Get a tow truck to your location in minutes, not hours.
              </p>

              <div className="flex flex-wrap gap-4 mb-12">
                <Link to="/customer" className="btn-sweep inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-blue-300/40">
                  <Phone size={22} />
                  Request a Tow
                </Link>
                <button onClick={resetDemo} className="inline-flex items-center gap-2 card-premium hover:bg-white/80 text-slate-700 px-8 py-4 rounded-xl font-bold text-lg transition-all">
                  <Play size={22} className="text-blue-600" />
                  Try Demo
                </button>
              </div>

              <div className="grid grid-cols-4 gap-6 pt-8 border-t border-slate-200/60">
                {LANDING_STATS.map((stat, i) => (
                  <AnimatedStat key={i} {...stat} />
                ))}
              </div>
            </div>

            {/* Right: Demo Card */}
            <div className="relative lg:pl-8">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-500/20 rounded-3xl blur-3xl animate-glow-pulse" />

              <div className="relative glass-panel-dark rounded-3xl shadow-2xl overflow-hidden glow-ambient">
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 flex items-center justify-between border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                      <Headphones size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">TowAssist AI</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                        {showDemo ? 'Active call' : 'Ready to help'}
                      </div>
                    </div>
                  </div>
                  {showDemo && <Waveform active={isTyping} />}
                </div>

                <div className="h-96 p-6 overflow-y-auto bg-gradient-to-b from-slate-900 to-slate-950">
                  {!showDemo ? (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-full flex items-center justify-center mb-4 ring-1 ring-blue-500/30">
                        <Mic className="text-blue-400 icon-glow" size={32} />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">See How It Works</h3>
                      <p className="text-slate-400 text-sm mb-4 max-w-xs">
                        Click "Try Demo" to experience a simulated conversation with our AI dispatcher
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                          <Headphones size={14} className="text-white" />
                        </div>
                        <div className="card-premium rounded-2xl rounded-tl-md px-4 py-3 max-w-[80%]">
                          <p className="text-slate-700">
                            {displayedText}
                            {isTyping && <span className="text-blue-500 animate-pulse">|</span>}
                          </p>
                        </div>
                      </div>

                      {!isTyping && currentStep && !currentStep.isComplete && (
                        <div className="flex flex-col gap-2 ml-11">
                          {currentStep.userOptions.map((option, i) => (
                            <button key={i} onClick={() => handleUserResponse(option)} className="text-left bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3 rounded-2xl rounded-tr-md text-sm transition-all flex items-center justify-between group shadow-lg">
                              <span>{option}</span>
                              <ChevronRight size={16} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                            </button>
                          ))}
                        </div>
                      )}

                      {currentStep?.isComplete && (
                        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4 mt-4">
                          <div className="flex items-center gap-2 text-green-400 font-semibold mb-2">
                            <CheckCircle size={18} />
                            Driver Dispatched!
                          </div>
                          <p className="text-sm text-green-300/80">Phil Martinez is on the way in a Flatbed truck. ETA: 8 minutes</p>
                          <button onClick={resetDemo} className="mt-3 text-sm text-green-400 font-medium hover:underline">Restart demo</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {showDemo && Object.keys(demoTicket).length > 0 && (
                  <div className="border-t border-white/10 bg-slate-900/50 px-6 py-4">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-medium">Ticket Building...</div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {demoTicket.pickup && <div className="flex items-center gap-2 text-slate-300"><MapPin size={14} className="text-blue-400" /><span className="truncate">{demoTicket.pickup}</span></div>}
                      {demoTicket.issue && <div className="flex items-center gap-2 text-slate-300"><Car size={14} className="text-amber-400" /><span>{demoTicket.issue}</span></div>}
                      {demoTicket.vehicle && <div className="flex items-center gap-2 text-slate-300"><Car size={14} className="text-slate-400" /><span>{demoTicket.vehicle}</span></div>}
                      {demoTicket.destination && <div className="flex items-center gap-2 text-slate-300"><Navigation size={14} className="text-green-400" /><span className="truncate">{demoTicket.destination}</span></div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <WaveDivider position="bottom" color="#f8fafc" />
      </section>

      {/* ================================================================== */}
      {/* ROLE SELECTOR */}
      {/* ================================================================== */}
      <section className="py-24 px-4 relative atmosphere-gradient">
        <FloatingParticles count={4} color="indigo" />

        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Choose Your Portal</h2>
            <p className="text-lg text-slate-600">Tailored experiences for every user</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { to: '/customer', icon: Phone, title: 'I Need a Tow', subtitle: 'Request assistance', gradient: 'from-blue-500 to-blue-600' },
              { to: '/driver', icon: Car, title: "I'm a Driver", subtitle: 'Accept jobs', gradient: 'from-indigo-500 to-indigo-600' },
              { to: '/admin', icon: Users, title: 'Business Admin', subtitle: 'Manage operations', gradient: 'from-purple-500 to-purple-600' },
            ].map((portal, i) => {
              const tilt = useTilt();
              const { ref, isVisible } = useScrollReveal();
              return (
                <Link
                  key={i}
                  ref={ref}
                  to={portal.to}
                  style={{ ...tilt.style, opacity: isVisible ? 1 : 0, transitionDelay: `${i * 100}ms` }}
                  onMouseMove={tilt.onMouseMove}
                  onMouseLeave={tilt.onMouseLeave}
                  className="card-premium rounded-2xl p-8 text-center group transition-all duration-500"
                >
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br ${portal.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-300`}>
                    <portal.icon className="text-white icon-glow" size={28} />
                  </div>
                  <div className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">{portal.title}</div>
                  <div className="text-sm text-slate-500 mb-4">{portal.subtitle}</div>
                  <ArrowRight className="mx-auto text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" size={20} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FEATURES SECTION - Mixed Media Layout */}
      {/* ================================================================== */}
      <section className="py-24 lg:py-32 px-4 relative overflow-hidden">
        {/* Ambient gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40" />

        {/* Animated wave shapes */}
        <svg className="wave-shape wave-shape-1 absolute top-20 -left-20 w-[400px] h-[400px]" viewBox="0 0 400 400" fill="none">
          <path d="M50,200 Q150,100 200,200 T350,200" stroke="url(#waveGrad1)" strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M50,220 Q150,120 200,220 T350,220" stroke="url(#waveGrad1)" strokeWidth="1" fill="none" opacity="0.2" />
          <defs>
            <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <svg className="wave-shape wave-shape-2 absolute bottom-10 -right-20 w-[500px] h-[300px]" viewBox="0 0 500 300" fill="none">
          <ellipse cx="250" cy="150" rx="200" ry="100" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="1" fill="none" className="dotted-arc" />
          <ellipse cx="250" cy="150" rx="150" ry="75" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" fill="none" className="dotted-arc" style={{ animationDirection: 'reverse', animationDuration: '40s' }} />
        </svg>

        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl animate-float pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-200/25 rounded-full blur-3xl animate-float-delayed pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-100/20 rounded-full blur-3xl pointer-events-none" />

        {/* Dotted grid pattern */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(59, 130, 246, 0.12) 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }} />

        <div className="max-w-7xl mx-auto relative">
          {/* Header */}
          <div className="text-center mb-16 lg:mb-20">
            <div className="inline-flex items-center gap-2 card-premium px-4 py-2 rounded-full mb-6">
              <Zap className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-slate-600">AI-Powered Platform</span>
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">Why Choose TowAssist?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Modern roadside assistance powered by AI technology
            </p>
          </div>

          {/* Mixed Media Layout Container */}
          <div className="relative">
            {/* Center Illustration */}
            <div className="hidden lg:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] illustration-container z-0">
              <div className="illustration-glow" />

              {/* AI Dispatcher Hologram Illustration */}
              <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id="illustGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                  <linearGradient id="illustGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
                  </linearGradient>
                  <filter id="illustGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Outer rotating ring */}
                <circle cx="200" cy="200" r="180" stroke="url(#illustGrad2)" strokeWidth="1" fill="none" className="illust-rotate" style={{ animationDuration: '60s' }} />
                <circle cx="200" cy="200" r="160" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="1" fill="none" strokeDasharray="4 8" className="illust-rotate" style={{ animationDirection: 'reverse', animationDuration: '45s' }} />

                {/* Central hexagon platform */}
                <polygon
                  points="200,100 268,134 268,200 200,234 132,200 132,134"
                  fill="url(#illustGrad2)"
                  stroke="rgba(59, 130, 246, 0.3)"
                  strokeWidth="1.5"
                  className="illust-float"
                />

                {/* Inner detail lines */}
                <line x1="200" y1="100" x2="200" y2="234" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" />
                <line x1="132" y1="167" x2="268" y2="167" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" />

                {/* Tow truck silhouette */}
                <g className="illust-float" style={{ animationDelay: '0.5s' }}>
                  {/* Truck body */}
                  <rect x="155" y="155" width="60" height="35" rx="4" fill="url(#illustGrad1)" filter="url(#illustGlow)" />
                  <rect x="215" y="165" width="30" height="25" rx="2" fill="url(#illustGrad1)" />
                  {/* Cab window */}
                  <rect x="220" y="168" width="20" height="12" rx="1" fill="rgba(255,255,255,0.3)" />
                  {/* Tow arm */}
                  <path d="M155,160 L135,140 L130,145" stroke="url(#illustGrad1)" strokeWidth="4" strokeLinecap="round" fill="none" />
                  {/* Hook */}
                  <circle cx="130" cy="148" r="5" stroke="url(#illustGrad1)" strokeWidth="2" fill="none" />
                  {/* Wheels */}
                  <circle cx="175" cy="195" r="10" fill="#1e3a5f" stroke="url(#illustGrad1)" strokeWidth="2" />
                  <circle cx="230" cy="195" r="10" fill="#1e3a5f" stroke="url(#illustGrad1)" strokeWidth="2" />
                </g>

                {/* Signal waves from truck */}
                <g className="illust-pulse">
                  <path d="M180,145 Q200,130 220,145" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="1.5" fill="none" />
                  <path d="M170,135 Q200,115 230,135" stroke="rgba(59, 130, 246, 0.25)" strokeWidth="1" fill="none" />
                  <path d="M160,125 Q200,100 240,125" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" fill="none" />
                </g>

                {/* Orbiting data points */}
                <g className="illust-rotate" style={{ animationDuration: '15s' }}>
                  <circle cx="200" cy="60" r="6" fill="url(#illustGrad1)" filter="url(#illustGlow)" />
                  <circle cx="200" cy="60" r="10" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" fill="none" className="illust-pulse" />
                </g>
                <g className="illust-rotate" style={{ animationDuration: '20s', animationDirection: 'reverse' }}>
                  <circle cx="320" cy="200" r="5" fill="#6366f1" filter="url(#illustGlow)" />
                </g>
                <g className="illust-rotate" style={{ animationDuration: '25s' }}>
                  <circle cx="80" cy="200" r="4" fill="#3b82f6" filter="url(#illustGlow)" />
                </g>

                {/* Connection lines */}
                <line x1="200" y1="70" x2="200" y2="100" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" className="illust-dash" />
                <line x1="268" y1="167" x2="310" y2="200" stroke="rgba(99, 102, 241, 0.2)" strokeWidth="1" className="illust-dash" />
                <line x1="132" y1="167" x2="90" y2="200" stroke="rgba(59, 130, 246, 0.2)" strokeWidth="1" className="illust-dash" />

                {/* GPS pin markers */}
                <g className="illust-float" style={{ animationDelay: '1s' }}>
                  <path d="M320,280 L320,300 M315,285 L320,280 L325,285" stroke="rgba(16, 185, 129, 0.6)" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <circle cx="320" cy="275" r="8" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.5)" strokeWidth="1.5" />
                </g>
                <g className="illust-float" style={{ animationDelay: '1.5s' }}>
                  <path d="M80,280 L80,300 M75,285 L80,280 L85,285" stroke="rgba(59, 130, 246, 0.6)" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <circle cx="80" cy="275" r="8" fill="rgba(59, 130, 246, 0.2)" stroke="rgba(59, 130, 246, 0.5)" strokeWidth="1.5" />
                </g>
              </svg>
            </div>

            {/* Orbital Card Layout - Cards arranged in a circle around the center */}
            {/* Mobile: Stack cards normally */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
              {FEATURE_HIGHLIGHTS.map((feature, idx) => {
                const iconMap: Record<string, any> = { Mic, Navigation, DollarSign, Users, Clock, Shield };
                const Icon = iconMap[feature.icon] || Shield;
                const gradients = [
                  'from-blue-500 to-indigo-600',
                  'from-indigo-500 to-purple-600',
                  'from-blue-600 to-indigo-700',
                  'from-purple-500 to-pink-600',
                  'from-cyan-500 to-blue-600',
                  'from-indigo-600 to-blue-700'
                ];
                return (
                  <div
                    key={idx}
                    className={`feature-float-card rounded-2xl p-6 float-delay-${idx + 1} gradient-edge`}
                  >
                    <div className={`feature-icon-glow w-12 h-12 rounded-xl bg-gradient-to-br ${gradients[idx]} flex items-center justify-center mb-4 shadow-lg shadow-blue-500/25`}>
                      <Icon className="text-white" size={22} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">{feature.description}</p>
                  </div>
                );
              })}
            </div>

            {/* Desktop: Orbital circular layout */}
            <div className="hidden lg:block relative z-10" style={{ height: '700px' }}>
              {/* Orbital ring decoration */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full border border-blue-200/30 pointer-events-none" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full border border-indigo-200/20 pointer-events-none orbital-ring" />

              {/* Cards positioned in orbital pattern */}
              {FEATURE_HIGHLIGHTS.map((feature, idx) => {
                const iconMap: Record<string, any> = { Mic, Navigation, DollarSign, Users, Clock, Shield };
                const Icon = iconMap[feature.icon] || Shield;
                const gradients = [
                  'from-blue-500 to-indigo-600',
                  'from-indigo-500 to-purple-600',
                  'from-blue-600 to-indigo-700',
                  'from-purple-500 to-pink-600',
                  'from-cyan-500 to-blue-600',
                  'from-indigo-600 to-blue-700'
                ];
                // Position cards in circular pattern - 6 positions around the center
                // Angles: 300°, 0°, 60°, 240°, 180°, 120° (starting from top-left, going clockwise)
                const positions = [
                  { top: '5%', left: '5%' },      // Top-left (Voice-First)
                  { top: '5%', right: '5%' },     // Top-right (24/7)
                  { top: '35%', right: '-2%' },   // Right (Insured)
                  { bottom: '5%', right: '10%' }, // Bottom-right (Verified)
                  { bottom: '5%', left: '10%' },  // Bottom-left (Pricing)
                  { top: '35%', left: '-2%' },    // Left (Tracking)
                ];
                // Reorder features for better visual flow
                const orderMap = [0, 4, 5, 3, 2, 1]; // Maps visual position to feature index
                const featureIdx = orderMap[idx];
                const pos = positions[idx];
                const actualFeature = FEATURE_HIGHLIGHTS[featureIdx];
                const ActualIcon = iconMap[actualFeature.icon] || Shield;

                return (
                  <div
                    key={idx}
                    className={`absolute feature-float-card rounded-2xl p-5 gradient-edge orbital-card orbital-card-${idx + 1}`}
                    style={{
                      ...pos,
                      width: '260px',
                      animationDelay: `${idx * 0.5}s`
                    }}
                  >
                    <div className={`feature-icon-glow w-11 h-11 rounded-xl bg-gradient-to-br ${gradients[featureIdx]} flex items-center justify-center mb-3 shadow-lg shadow-blue-500/25`}>
                      <ActualIcon className="text-white" size={20} />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-1.5">{actualFeature.title}</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">{actualFeature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <WaveDivider position="bottom" color="#f8fafc" />
      </section>

      {/* ================================================================== */}
      {/* HOW IT WORKS - Premium Redesign */}
      {/* ================================================================== */}
      <section className="py-24 lg:py-32 px-4 relative overflow-hidden atmosphere-rich">
        {/* Soft gradient orbs for depth */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="hiw-orb absolute top-20 left-[10%] w-96 h-96 bg-blue-200/40" />
          <div className="hiw-orb absolute bottom-20 right-[10%] w-80 h-80 bg-indigo-200/30" style={{ animationDelay: '2s' }} />
          <div className="hiw-orb absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-100/20" style={{ animationDelay: '4s' }} />
        </div>

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(59, 130, 246, 0.15) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        <FloatingParticles count={5} />

        <div className="max-w-7xl mx-auto relative">
          {/* Header */}
          <div className="text-center mb-16 lg:mb-20">
            <div className="inline-flex items-center gap-2 card-premium px-4 py-2 rounded-full mb-6">
              <Navigation className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-slate-600">Simple 5-Step Process</span>
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              From request to rescue in minutes — our AI-powered system makes getting help effortless
            </p>
          </div>

          {/* Journey Visualization - Center Piece */}
          <div className="relative mb-16 lg:mb-20">
            <div className="max-w-4xl mx-auto">
              <div className="hiw-journey-card rounded-3xl p-6 lg:p-10 relative overflow-hidden">
                {/* Decorative corner accents */}
                <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-blue-200/50 rounded-tl-lg" />
                <div className="absolute bottom-4 right-4 w-12 h-12 border-r-2 border-b-2 border-indigo-200/50 rounded-br-lg" />

                {/* Inner content */}
                <div className="relative aspect-[16/9] lg:aspect-[21/9] rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 overflow-hidden border border-slate-100">
                  {/* Soft grid background */}
                  <div className="absolute inset-0 opacity-40" style={{
                    backgroundImage: `
                      linear-gradient(rgba(59, 130, 246, 0.05) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(59, 130, 246, 0.05) 1px, transparent 1px)
                    `,
                    backgroundSize: '30px 30px'
                  }} />

                  {/* Animated Journey SVG */}
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <linearGradient id="routeGradientNew" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="50%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                      <filter id="softGlow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                          <feMergeNode in="coloredBlur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Route path background */}
                    <path
                      d="M 40,140 C 100,140 120,60 180,60 S 280,120 360,50"
                      fill="none"
                      stroke="rgba(59, 130, 246, 0.15)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />

                    {/* Animated route path */}
                    <path
                      d="M 40,140 C 100,140 120,60 180,60 S 280,120 360,50"
                      fill="none"
                      stroke="url(#routeGradientNew)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="hiw-route-path"
                      filter="url(#softGlow)"
                    />

                    {/* Start point - Your Location */}
                    <g>
                      <circle cx="40" cy="140" r="20" fill="rgba(59, 130, 246, 0.1)" className="hiw-pulse-ring" />
                      <circle cx="40" cy="140" r="10" fill="white" stroke="#3b82f6" strokeWidth="3" />
                      <circle cx="40" cy="140" r="4" fill="#3b82f6" />
                    </g>

                    {/* End point - Destination */}
                    <g>
                      <circle cx="360" cy="50" r="20" fill="rgba(16, 185, 129, 0.1)" className="hiw-pulse-ring" style={{ animationDelay: '1s' }} />
                      <circle cx="360" cy="50" r="10" fill="white" stroke="#10b981" strokeWidth="3" />
                      <circle cx="360" cy="50" r="4" fill="#10b981" />
                    </g>

                    {/* Waypoints */}
                    {[
                      { x: 110, y: 100, delay: 0 },
                      { x: 180, y: 60, delay: 0.5 },
                      { x: 260, y: 90, delay: 1 },
                    ].map((point, i) => (
                      <circle
                        key={i}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill="white"
                        stroke="rgba(99, 102, 241, 0.5)"
                        strokeWidth="2"
                        style={{ opacity: i <= activeTimelineStep ? 1 : 0.3 }}
                      />
                    ))}
                  </svg>

                  {/* Animated vehicle */}
                  <div
                    className="absolute w-10 h-10 transition-all duration-1000 ease-out"
                    style={{
                      left: `${8 + activeTimelineStep * 18}%`,
                      top: `${70 - Math.sin(activeTimelineStep * 0.8) * 35}%`,
                    }}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 hiw-float-soft">
                      <Car className="text-white" size={18} />
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="absolute bottom-4 left-6 lg:left-8">
                    <div className="hiw-status-badge px-3 py-1.5 rounded-full text-xs font-medium text-blue-600">
                      Your Location
                    </div>
                  </div>
                  <div className="absolute top-4 right-6 lg:right-8">
                    <div className="hiw-status-badge px-3 py-1.5 rounded-full text-xs font-medium text-green-600">
                      Destination
                    </div>
                  </div>
                </div>

                {/* Status bar */}
                <div className="mt-6 flex items-center justify-between px-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                      <Car className="text-white" size={18} />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide">Current Step</div>
                      <div className="font-semibold text-slate-900">{HOW_IT_WORKS_STEPS[activeTimelineStep].title}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 uppercase tracking-wide">Est. Time</div>
                    <div className="font-bold text-2xl text-gradient">{Math.max(1, 8 - activeTimelineStep * 2)} min</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Step Cards */}
          <div className="relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-16 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-transparent via-blue-200 to-transparent" />
            <div
              className="hidden lg:block absolute top-16 left-[10%] h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700 ease-out"
              style={{ width: `${activeTimelineStep * 20}%` }}
            />

            {/* Step Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
              {HOW_IT_WORKS_STEPS.map((step, i) => {
                const iconMap: Record<string, any> = { Phone, MapPin, Users, Navigation, CheckCircle };
                const Icon = iconMap[step.icon] || Phone;
                const isActive = i <= activeTimelineStep;
                const isCurrent = i === activeTimelineStep;

                return (
                  <div
                    key={step.id}
                    className={`hiw-step-card rounded-2xl p-5 lg:p-6 text-center relative ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTimelineStep(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Step number */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 hiw-step-number w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {i + 1}
                    </div>

                    {/* Icon */}
                    <div className="hiw-icon-wrap w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center">
                      <Icon className={`w-5 h-5 transition-colors duration-300 ${isActive ? 'text-white' : 'text-blue-500'}`} />
                    </div>

                    {/* Content */}
                    <h3 className={`font-semibold mb-2 transition-colors ${isCurrent ? 'text-blue-600' : 'text-slate-800'}`}>
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      {step.description}
                    </p>

                    {/* Active indicator */}
                    {isCurrent && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 animate-pulse" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* TRUST & CASE STUDIES */}
      {/* ================================================================== */}
      <section className="py-24 px-4 relative overflow-hidden atmosphere-gradient">
        <FloatingParticles count={5} />
        <div className="absolute inset-0 gradient-shift opacity-50" />

        <div className="max-w-7xl mx-auto relative">
          {/* Logo Carousel */}
          <div className="text-center mb-8">
            <p className="text-sm text-slate-500 uppercase tracking-wider font-medium">Trusted by industry leaders</p>
          </div>
          <div className="marquee-container card-premium rounded-xl p-6 mb-16 overflow-hidden glow-subtle">
            <div className="marquee-content flex gap-12 animate-marquee">
              {[...TRUST_LOGOS, ...TRUST_LOGOS].map((logo, i) => (
                <div key={i} className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0 group">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center font-bold text-slate-600 group-hover:from-blue-100 group-hover:to-blue-200 group-hover:text-blue-600 transition-all">
                    {logo.initial}
                  </div>
                  <span className="text-slate-600 font-medium whitespace-nowrap">{logo.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {[
              { icon: TrendingUp, value: '50K+', label: 'Tows Completed' },
              { icon: Star, value: '4.9', label: 'Average Rating' },
              { icon: Zap, value: '8 min', label: 'Avg Response' },
              { icon: Globe, value: '99.9%', label: 'Uptime' },
            ].map((stat, i) => {
              const { ref, isVisible } = useScrollReveal();
              return (
                <div key={i} ref={ref} className={`card-premium rounded-xl p-6 text-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: `${i * 150}ms` }}>
                  <div className="relative inline-block">
                    <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl" />
                    <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-500 relative icon-glow" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                  <div className="text-sm text-slate-500">{stat.label}</div>
                </div>
              );
            })}
          </div>

          {/* Case Studies */}
          <div className="grid md:grid-cols-3 gap-6">
            {CASE_STUDIES.map((study, i) => {
              const tilt = useTilt();
              const { ref, isVisible } = useScrollReveal();
              return (
                <div key={study.id} ref={ref} style={{ ...tilt.style, opacity: isVisible ? 1 : 0, transitionDelay: `${i * 100}ms` }} onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.onMouseLeave} className="card-premium rounded-2xl p-6 transition-all duration-500 group cursor-pointer">
                  <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">{study.industry}</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">{study.company}</h3>
                  <div className="inline-flex items-center gap-1 text-green-600 font-semibold text-lg mb-4">
                    <TrendingUp size={18} className="icon-glow" />
                    {study.result}
                  </div>
                  <p className="text-slate-600 text-sm mb-4">{study.summary}</p>
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-slate-500 text-sm italic">"{study.quote}"</p>
                    <div className="mt-2 text-sm">
                      <span className="font-medium text-slate-700">{study.author}</span>
                      <span className="text-slate-400"> · {study.role}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* COVERAGE MAP */}
      {/* ================================================================== */}
      <section className="py-24 px-4 relative overflow-hidden atmosphere-rich">
        <div className="absolute inset-0 contour-bg opacity-50" />
        <FloatingParticles count={4} color="indigo" />

        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Nationwide Coverage</h2>
            <p className="text-lg text-slate-600">30,000+ drivers across all major metros</p>
          </div>

          <div className="relative">
            {/* Glow behind */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-3xl blur-2xl" />

            <div className="relative card-premium rounded-3xl p-8 lg:p-12 glow-subtle">
              <div className="grid lg:grid-cols-5 gap-4">
                {COVERAGE_REGIONS.map((region, i) => {
                  const { ref, isVisible } = useScrollReveal();
                  return (
                    <div key={region.id} ref={ref} className={`card-premium rounded-xl p-4 transition-all duration-500 cursor-pointer group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: `${i * 100}ms` }}>
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1">{region.name}</div>
                      <div className="text-xs text-slate-500 mb-3">{region.states}</div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{region.drivers.toLocaleString()} drivers</span>
                        <span className="text-green-600 font-medium">{region.avgTime}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* TESTIMONIALS */}
      {/* ================================================================== */}
      <section className="py-24 px-4 relative overflow-hidden atmosphere-gradient">
        <FloatingParticles count={5} />
        {/* Colored panel behind */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/50 to-transparent" />

        {/* Star glow behind header */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-32 bg-amber-200/20 rounded-full blur-3xl animate-glow-pulse" />

        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">What Our Users Say</h2>
            <p className="text-lg text-slate-600">Join thousands of satisfied customers</p>
          </div>

          <div className="relative">
            <div className="flex gap-6 overflow-hidden">
              {TESTIMONIALS.map((testimonial, i) => (
                <div key={testimonial.id} className="min-w-[350px] transition-all duration-500" style={{ transform: `translateX(${-activeTestimonial * 370}px)` }}>
                  <TestimonialCard testimonial={testimonial} isActive={i === activeTestimonial} />
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-2 mt-8">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)} className={`h-2 rounded-full transition-all ${i === activeTestimonial ? 'bg-blue-600 w-8' : 'bg-slate-300 hover:bg-slate-400 w-2'}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FAQ SECTION - Premium Split Layout */}
      {/* ================================================================== */}
      <section className="py-24 lg:py-32 px-4 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40" />

        {/* Animated background elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Gradient orbs */}
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-indigo-200/15 rounded-full blur-3xl animate-float-delayed" />

          {/* Concentric rings - left side */}
          <svg className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-[600px] h-[600px] opacity-30" viewBox="0 0 400 400" fill="none">
            <circle cx="200" cy="200" r="180" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" fill="none" className="faq-ring" />
            <circle cx="200" cy="200" r="140" stroke="rgba(99, 102, 241, 0.12)" strokeWidth="1" fill="none" className="faq-ring" style={{ animationDelay: '1s' }} />
            <circle cx="200" cy="200" r="100" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="1" fill="none" className="faq-ring" style={{ animationDelay: '2s' }} />
            <circle cx="200" cy="200" r="60" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1" fill="none" className="faq-ring" style={{ animationDelay: '3s' }} />
          </svg>

          {/* Dotted grid pattern */}
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(59, 130, 246, 0.15) 1px, transparent 0)',
            backgroundSize: '32px 32px'
          }} />
        </div>

        <FloatingParticles count={4} color="indigo" />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* Left Side - Header & Decorative Panel */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="faq-side-panel rounded-2xl p-6 lg:p-8 relative overflow-hidden">
                {/* Decorative background shapes */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <svg className="absolute -right-10 -top-10 w-40 h-40 opacity-20" viewBox="0 0 100 100" fill="none">
                    <rect x="20" y="20" width="60" height="60" rx="8" stroke="rgba(59, 130, 246, 0.5)" strokeWidth="1" fill="none" />
                    <rect x="30" y="30" width="40" height="40" rx="4" stroke="rgba(99, 102, 241, 0.4)" strokeWidth="1" fill="none" />
                  </svg>
                  <svg className="absolute -left-5 -bottom-5 w-32 h-32 opacity-15" viewBox="0 0 100 100" fill="none">
                    <circle cx="50" cy="50" r="40" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="1" fill="none" />
                    <circle cx="50" cy="50" r="25" stroke="rgba(99, 102, 241, 0.3)" strokeWidth="1" fill="none" />
                  </svg>
                </div>

                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-blue-100/80 backdrop-blur-sm px-3 py-1.5 rounded-full mb-6">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">Help Center</span>
                </div>

                {/* Title */}
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-3">
                  Frequently Asked Questions
                </h2>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  Everything you need to know about TowAssist and our services
                </p>

                {/* Floating icons decoration */}
                <div className="relative h-32 lg:h-40">
                  <div className="absolute left-4 top-0 faq-icon-float faq-icon-1">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                      <Phone className="text-white" size={20} />
                    </div>
                  </div>
                  <div className="absolute right-8 top-4 faq-icon-float faq-icon-2">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                      <Clock className="text-white" size={18} />
                    </div>
                  </div>
                  <div className="absolute left-12 bottom-4 faq-icon-float faq-icon-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
                      <Shield className="text-white" size={18} />
                    </div>
                  </div>
                  <div className="absolute right-4 bottom-0 faq-icon-float faq-icon-4">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                      <DollarSign className="text-white" size={16} />
                    </div>
                  </div>

                  {/* Connection lines */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 200 160" fill="none">
                    <path d="M50,20 Q100,60 150,30" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="1" fill="none" strokeDasharray="4 4" />
                    <path d="M40,80 Q100,100 160,120" stroke="rgba(99, 102, 241, 0.12)" strokeWidth="1" fill="none" strokeDasharray="4 4" />
                  </svg>
                </div>

                {/* Quick stats */}
                <div className="flex items-center gap-4 pt-6 border-t border-slate-200/60">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gradient">{FAQ_ITEMS.length}</div>
                    <div className="text-xs text-slate-500">Questions</div>
                  </div>
                  <div className="w-px h-10 bg-slate-200" />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gradient">24/7</div>
                    <div className="text-xs text-slate-500">Support</div>
                  </div>
                  <div className="w-px h-10 bg-slate-200" />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gradient">&lt;1m</div>
                    <div className="text-xs text-slate-500">Response</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - FAQ Items */}
            <div className="lg:col-span-8">
              <div className="space-y-3">
                {FAQ_ITEMS.map((item, i) => {
                  const { ref, isVisible } = useScrollReveal();
                  return (
                    <div
                      key={item.id}
                      ref={ref}
                      className={`transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                      style={{ transitionDelay: `${i * 60}ms` }}
                    >
                      <FAQItem
                        item={item}
                        isOpen={openFAQ === item.id}
                        onToggle={() => setOpenFAQ(openFAQ === item.id ? null : item.id)}
                        index={i}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Bottom CTA */}
              <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/50">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25 flex-shrink-0">
                    <Headphones className="text-white" size={22} />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <div className="font-semibold text-slate-900">Still have questions?</div>
                    <div className="text-sm text-slate-600">Our support team is here to help 24/7</div>
                  </div>
                  <Link
                    to="/customer"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all shadow-lg shadow-blue-500/25"
                  >
                    Contact Support
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* CONTACT / DEMO REQUEST */}
      {/* ================================================================== */}
      <section className="py-24 px-4 relative overflow-hidden atmosphere-gradient">
        <FloatingParticles count={4} />

        <div className="max-w-6xl mx-auto relative">
          {/* Gradient halo behind */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-3xl blur-3xl" />

          <div className="relative card-premium rounded-3xl p-8 lg:p-12 bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden glow-ambient">
            {/* Premium Abstract Geometric Art - Left Side */}
            <div className="enterprise-geo-container">
              {/* Soft radial glow behind shapes */}
              <div className="enterprise-geo-glow" />

              {/* Geometric shapes cluster */}
              <div className="enterprise-geo-shapes">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 500" preserveAspectRatio="xMinYMid slice" fill="none">
                  <defs>
                    <linearGradient id="geoGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="white" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="white" stopOpacity="0.05" />
                    </linearGradient>
                    <linearGradient id="geoGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="white" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="white" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="geoLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="white" stopOpacity="0" />
                      <stop offset="50%" stopColor="white" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Large translucent rectangle panel - back layer */}
                  <g className="geo-float-1">
                    <rect x="40" y="80" width="160" height="100" rx="8" fill="url(#geoGrad2)" className="geo-pulse" style={{ animationDelay: '0s' }} />
                    <rect x="40" y="80" width="160" height="100" rx="8" stroke="white" strokeOpacity="0.08" strokeWidth="1" fill="none" />
                  </g>

                  {/* Medium rectangle - overlapping */}
                  <g className="geo-float-2">
                    <rect x="100" y="140" width="120" height="80" rx="6" fill="url(#geoGrad1)" className="geo-pulse" style={{ animationDelay: '2s' }} />
                    <rect x="100" y="140" width="120" height="80" rx="6" stroke="white" strokeOpacity="0.12" strokeWidth="1" fill="none" />
                  </g>

                  {/* Small square accent */}
                  <g className="geo-float-3">
                    <rect x="180" y="60" width="50" height="50" rx="4" stroke="white" strokeOpacity="0.15" strokeWidth="1" fill="none" className="geo-shimmer" />
                    <rect x="190" y="70" width="30" height="30" rx="2" fill="url(#geoGrad1)" />
                  </g>

                  {/* Diagonal thin lines cluster */}
                  <g className="geo-float-4">
                    <line x1="30" y1="200" x2="150" y2="280" stroke="white" strokeOpacity="0.1" strokeWidth="1" className="geo-shimmer" />
                    <line x1="40" y1="210" x2="160" y2="290" stroke="white" strokeOpacity="0.06" strokeWidth="1" className="geo-shimmer" style={{ animationDelay: '1s' }} />
                    <line x1="50" y1="220" x2="170" y2="300" stroke="white" strokeOpacity="0.04" strokeWidth="1" className="geo-shimmer" style={{ animationDelay: '2s' }} />
                  </g>

                  {/* Angled box outline */}
                  <g className="geo-float-5" style={{ transform: 'rotate(-12deg)', transformOrigin: '80px 320px' }}>
                    <rect x="20" y="280" width="100" height="70" rx="4" stroke="white" strokeOpacity="0.1" strokeWidth="1" fill="none" className="geo-shimmer" />
                  </g>

                  {/* Circuit-style connector lines */}
                  <g className="geo-float-2">
                    <path d="M60,180 L60,240 L120,240" stroke="white" strokeOpacity="0.08" strokeWidth="1" fill="none" className="geo-dash-flow" />
                    <circle cx="60" cy="180" r="2" fill="white" fillOpacity="0.2" className="geo-node-pulse" />
                    <circle cx="120" cy="240" r="2" fill="white" fillOpacity="0.2" className="geo-node-pulse" style={{ animationDelay: '1s' }} />
                  </g>

                  {/* Horizontal line with nodes */}
                  <g className="geo-float-3">
                    <line x1="20" y1="380" x2="200" y2="380" stroke="url(#geoLineGrad)" strokeWidth="1" />
                    <circle cx="50" cy="380" r="2" fill="white" fillOpacity="0.25" className="geo-node-pulse" />
                    <circle cx="110" cy="380" r="2" fill="white" fillOpacity="0.25" className="geo-node-pulse" style={{ animationDelay: '0.5s' }} />
                    <circle cx="170" cy="380" r="2" fill="white" fillOpacity="0.25" className="geo-node-pulse" style={{ animationDelay: '1s' }} />
                  </g>

                  {/* Layered angular shapes */}
                  <g className="geo-float-1">
                    <polygon points="140,320 200,300 220,340 160,360" fill="url(#geoGrad2)" className="geo-pulse" style={{ animationDelay: '3s' }} />
                    <polygon points="140,320 200,300 220,340 160,360" stroke="white" strokeOpacity="0.08" strokeWidth="1" fill="none" />
                  </g>

                  {/* Small decorative squares cluster */}
                  <g className="geo-float-4">
                    <rect x="220" y="180" width="20" height="20" rx="2" stroke="white" strokeOpacity="0.12" strokeWidth="1" fill="none" />
                    <rect x="245" y="190" width="15" height="15" rx="2" fill="url(#geoGrad1)" />
                    <rect x="230" y="205" width="12" height="12" rx="1" stroke="white" strokeOpacity="0.08" strokeWidth="1" fill="none" />
                  </g>

                  {/* Tech angle accent */}
                  <g className="geo-float-5">
                    <path d="M30,420 L30,450 L80,450" stroke="white" strokeOpacity="0.1" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M35,425 L35,445 L70,445" stroke="white" strokeOpacity="0.06" strokeWidth="1" fill="none" strokeLinecap="round" />
                  </g>

                  {/* Concentric rectangle outlines */}
                  <g className="geo-float-3" style={{ transform: 'rotate(8deg)', transformOrigin: '280px 120px' }}>
                    <rect x="240" y="90" width="80" height="60" rx="4" stroke="white" strokeOpacity="0.06" strokeWidth="1" fill="none" />
                    <rect x="250" y="100" width="60" height="40" rx="3" stroke="white" strokeOpacity="0.1" strokeWidth="1" fill="none" className="geo-shimmer" />
                    <rect x="260" y="110" width="40" height="20" rx="2" fill="url(#geoGrad1)" />
                  </g>

                  {/* Floating lattice segment */}
                  <g className="geo-float-2">
                    <line x1="260" y1="260" x2="320" y2="260" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                    <line x1="260" y1="280" x2="320" y2="280" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                    <line x1="270" y1="250" x2="270" y2="290" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                    <line x1="290" y1="250" x2="290" y2="290" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                    <line x1="310" y1="250" x2="310" y2="290" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                  </g>

                  {/* Subtle arc accent */}
                  <g className="geo-float-4">
                    <path d="M180,400 Q220,370 260,400" stroke="white" strokeOpacity="0.08" strokeWidth="1" fill="none" className="geo-shimmer" />
                    <path d="M190,410 Q220,385 250,410" stroke="white" strokeOpacity="0.05" strokeWidth="1" fill="none" className="geo-shimmer" style={{ animationDelay: '1.5s' }} />
                  </g>
                </svg>
              </div>
            </div>

            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl animate-float-delayed" />

            <div className="relative grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready for Enterprise?</h2>
                <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                  Get a personalized demo and see how TowAssist can transform your fleet operations.
                </p>

                <div className="flex flex-wrap gap-4">
                  {TRUST_BADGES.map((badge, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/20">
                      <Lock size={16} className="text-blue-200" />
                      <div>
                        <div className="text-sm font-semibold">{badge.name}</div>
                        <div className="text-xs text-blue-200">{badge.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                {/* Form glow */}
                <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl" />

                <div className="relative card-premium rounded-2xl p-6 bg-white/95 text-slate-900">
                  {formSubmitted ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="text-green-600" size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">Thank You!</h3>
                      <p className="text-slate-600">We'll be in touch within 24 hours.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                          <input type="text" required className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/80" placeholder="John Smith" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                          <input type="text" required className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/80" placeholder="Acme Corp" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input type="email" required className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/80" placeholder="john@company.com" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Fleet Size</label>
                        <select className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/80">
                          <option>1-50 vehicles</option>
                          <option>51-200 vehicles</option>
                          <option>201-500 vehicles</option>
                          <option>500+ vehicles</option>
                        </select>
                      </div>
                      <button type="submit" className="btn-sweep w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-lg font-semibold transition-all shadow-lg flex items-center justify-center gap-2">
                        <Send size={18} />
                        Request Demo
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FOOTER */}
      {/* ================================================================== */}
      <footer className="relative py-16 px-4 overflow-hidden">
        <div className="absolute inset-0 glass-panel-dark" />
        <div className="absolute inset-0 grid-pattern opacity-5" />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Shield className="text-white" size={20} />
                </div>
                <span className="text-xl font-bold text-white">TowAssist</span>
              </div>
              <p className="text-slate-400 text-sm mb-4">AI-powered roadside assistance for the modern world.</p>
              <div className="flex gap-3">
                {[Twitter, Linkedin, Github].map((Icon, i) => (
                  <a key={i} href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all hover:scale-110">
                    <Icon size={16} className="text-slate-400" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                {['Features', 'Pricing', 'Enterprise', 'API'].map((item) => (
                  <li key={item}><a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                {['About', 'Careers', 'Blog', 'Contact'].map((item) => (
                  <li key={item}><a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Stay Updated</h4>
              <p className="text-slate-400 text-sm mb-3">Get the latest news and updates.</p>
              <div className="flex gap-2">
                <input type="email" placeholder="Email" className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
                <button className="btn-sweep px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                  <Mail size={18} className="text-white" />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-slate-500 text-sm">© 2024 TowAssist. All rights reserved.</div>
            <div className="flex gap-6 text-sm">
              {['Privacy', 'Terms', 'Cookies'].map((item) => (
                <a key={item} href="#" className="text-slate-400 hover:text-white transition-colors">{item}</a>
              ))}
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <span>Powered by Google Gemini</span>
              <Star className="text-amber-400 fill-amber-400 star-shimmer" size={14} />
              <span>4.9 Rating</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
