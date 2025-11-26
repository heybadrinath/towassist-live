// Voice Agent Context - Manages Gemini Live connection and audio
import React, { createContext, useContext, useState, useRef, useCallback, ReactNode, useEffect } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { ChatMessage, ConnectionState, createChatMessage } from '../types/chat';
import { TowTicket, createTicketFromSubmission } from '../types/ticket';
import { TowTicketSchema } from '../types';
import { SYSTEM_INSTRUCTION, CHAT_SYSTEM_INSTRUCTION, GEMINI_CONFIG } from '../constants/systemPrompts';
import { geocodeAddress, ValidationResult } from '../services/geoapify';
import {
  createPCMBlob,
  decodeBase64,
  decodeAudioData,
  createInputContext,
  createOutputContext,
  resumeContext,
  createVolumeAnalyzer,
  AUDIO_CONFIG,
} from '../services/audioHelpers';

interface VoiceAgentState {
  // Connection state
  connectionState: ConnectionState;
  isLive: boolean;
  isConnecting: boolean;
  error: string | null;

  // Audio state
  volume: number;
  isMuted: boolean;
  setMuted: (muted: boolean) => void;

  // Transcripts
  transcripts: ChatMessage[];
  addTranscript: (message: ChatMessage) => void;
  clearTranscripts: () => void;

  // Live transcript (currently being spoken)
  liveUserTranscript: string;
  liveAgentTranscript: string;

  // Session management
  startSession: () => Promise<void>;
  endSession: () => void;

  // Chat mode
  mode: 'voice' | 'chat';
  setMode: (mode: 'voice' | 'chat') => void;
  sendChatMessage: (message: string) => Promise<void>;
  isSendingChat: boolean;

  // Ticket from conversation
  submittedTicket: TowTicket | null;
  onTicketSubmitted?: (ticket: TowTicket) => void;
  setOnTicketSubmitted: (callback: (ticket: TowTicket) => void) => void;
}

const VoiceAgentContext = createContext<VoiceAgentState | null>(null);

// Background validation storage
interface ValidationCache {
  [key: string]: {
    result: ValidationResult | null;
    pending: boolean;
  };
}

export function VoiceAgentProvider({ children }: { children: ReactNode }) {
  // Connection state
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0);
  const [isMuted, setMuted] = useState(false);
  const [mode, setMode] = useState<'voice' | 'chat'>('voice');
  const [transcripts, setTranscripts] = useState<ChatMessage[]>([]);
  const [submittedTicket, setSubmittedTicket] = useState<TowTicket | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Live transcripts (real-time updates)
  const [liveUserTranscript, setLiveUserTranscript] = useState('');
  const [liveAgentTranscript, setLiveAgentTranscript] = useState('');

  // Chat refs
  const chatSessionRef = useRef<any>(null);
  const chatHistoryRef = useRef<Array<{ role: string; parts: Array<{ text: string }> }>>([]);

  // Background validation cache
  const validationCacheRef = useRef<ValidationCache>({});

  // Refs for audio
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const isMutedRef = useRef(isMuted);

  // Transcription buffers
  const inputTranscriptRef = useRef('');
  const outputTranscriptRef = useRef('');

  // Callback ref
  const onTicketSubmittedRef = useRef<((ticket: TowTicket) => void) | undefined>();

  const isLive = connectionState === 'active' || connectionState === 'processing';
  const isConnecting = connectionState === 'connecting' || connectionState === 'warming';

  // Keep muted ref in sync
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const addTranscript = useCallback((message: ChatMessage) => {
    setTranscripts(prev => [...prev, message]);
  }, []);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
    chatHistoryRef.current = [];
    setLiveUserTranscript('');
    setLiveAgentTranscript('');
  }, []);

  // Background address validation - returns promise for awaiting
  const validateAddressBackground = useCallback((address: string): Promise<ValidationResult> => {
    const cacheKey = address.toLowerCase().trim();

    // Return cached result if available
    if (validationCacheRef.current[cacheKey]?.result) {
      console.log('[Address Validation] Returning cached result for:', address);
      return Promise.resolve(validationCacheRef.current[cacheKey].result!);
    }

    // Mark as pending
    validationCacheRef.current[cacheKey] = { result: null, pending: true };
    console.log('[Address Validation] Starting validation for:', address);

    // Run validation and return promise
    return geocodeAddress(address)
      .then(result => {
        validationCacheRef.current[cacheKey] = { result, pending: false };
        console.log('[Address Validation] SUCCESS:', {
          input: address,
          formatted: result.formattedAddress,
          isValid: result.isValid,
          confidence: result.confidence,
          coordinates: result.coordinates
        });
        return result;
      })
      .catch(err => {
        console.log('[Address Validation] FAILED:', address, err.message);
        const fallbackResult: ValidationResult = { isValid: true, formattedAddress: address, confidence: 'low' };
        validationCacheRef.current[cacheKey] = { result: fallbackResult, pending: false };
        return fallbackResult;
      });
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }
    if (inputContextRef.current) {
      inputContextRef.current.close();
      inputContextRef.current = null;
    }
    if (outputContextRef.current) {
      outputContextRef.current.close();
      outputContextRef.current = null;
    }
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) { /* ignore */ }
    });
    sourcesRef.current.clear();
    sessionRef.current = null;
    sessionPromiseRef.current = null;
    setVolume(0);
    setLiveUserTranscript('');
    setLiveAgentTranscript('');
  }, []);

  const endSession = useCallback(() => {
    cleanup();
    setConnectionState('idle');
    setError(null);
  }, [cleanup]);

  const startSession = useCallback(async () => {
    if (isLive || isConnecting) return;

    setError(null);
    setConnectionState('warming');

    try {
      // Create audio contexts
      const inputCtx = createInputContext();
      const outputCtx = createOutputContext();

      await resumeContext(inputCtx);
      await resumeContext(outputCtx);

      inputContextRef.current = inputCtx;
      outputContextRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      setConnectionState('connecting');

      // Request microphone
      let stream: MediaStream;
      try {
        // Check if mediaDevices is available (requires HTTPS)
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Your browser does not support microphone access. Please use Chrome, Firefox, or Edge on HTTPS.');
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err: any) {
        console.error('Microphone error:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          throw new Error('Microphone access was denied. Please click the lock icon in your address bar, allow microphone access, and refresh the page.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          throw new Error('No microphone found. Please connect a microphone and try again.');
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          throw new Error('Microphone is in use by another application. Please close other apps using the mic and try again.');
        } else if (err.name === 'OverconstrainedError') {
          throw new Error('Microphone constraints could not be satisfied. Please try a different microphone.');
        } else if (err.name === 'SecurityError') {
          throw new Error('Microphone access blocked due to security settings. Please ensure you are on HTTPS.');
        }
        throw new Error(err.message || 'Failed to access microphone. Please check your browser settings.');
      }

      // Initialize Gemini
      const apiKey = (process as any).env?.API_KEY;
      if (!apiKey) {
        throw new Error('API key not configured');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Set up volume analyzer
      const { analyser, getVolume } = createVolumeAnalyzer(inputCtx);

      const updateVolume = () => {
        if (!inputContextRef.current) return;
        setVolume(getVolume());
        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      animationFrameRef.current = requestAnimationFrame(updateVolume);

      // Connect to Gemini Live - NO address validation tool (handled in background)
      const sessionPromise = ai.live.connect({
        model: GEMINI_CONFIG.model,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: [TowTicketSchema] }],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_CONFIG.voiceName } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: async () => {
            console.log('Gemini session opened');
            setConnectionState('active');

            // Set up audio input with AudioWorkletNode
            const source = inputCtx.createMediaStreamSource(stream);
            source.connect(analyser);

            try {
              // Load the audio worklet processor
              await inputCtx.audioWorklet.addModule('/audio-processor.js');

              const workletNode = new AudioWorkletNode(inputCtx, 'audio-processor');
              workletNodeRef.current = workletNode;

              // Handle audio data from worklet
              workletNode.port.onmessage = (event) => {
                if (event.data.type === 'audio' && !isMutedRef.current) {
                  const pcmBlob = createPCMBlob(event.data.buffer);
                  sessionPromiseRef.current?.then(session => {
                    session.sendRealtimeInput({ media: pcmBlob });
                  }).catch(console.error);
                }
              };

              source.connect(workletNode);
              workletNode.connect(inputCtx.destination);
            } catch (workletError) {
              // Fallback to ScriptProcessorNode if AudioWorklet fails
              console.warn('AudioWorklet not supported, falling back to ScriptProcessor:', workletError);
              const scriptProcessor = inputCtx.createScriptProcessor(AUDIO_CONFIG.bufferSize, 1, 1);
              scriptProcessor.onaudioprocess = (e) => {
                if (!inputContextRef.current || isMutedRef.current) return;
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = createPCMBlob(inputData);
                sessionPromiseRef.current?.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
                }).catch(console.error);
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputCtx.destination);
            }
          },

          onmessage: async (message: LiveServerMessage) => {
            // Handle audio output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputContextRef.current) {
              const ctx = outputContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);

              const audioBuffer = await decodeAudioData(
                decodeBase64(base64Audio),
                ctx,
                AUDIO_CONFIG.outputSampleRate,
                AUDIO_CONFIG.numChannels
              );

              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;

              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            // Handle transcription - UPDATE LIVE
            if (message.serverContent?.outputTranscription?.text) {
              const text = message.serverContent.outputTranscription.text;
              outputTranscriptRef.current += text;
              // Update live transcript immediately
              setLiveAgentTranscript(outputTranscriptRef.current);
            }

            if (message.serverContent?.inputTranscription?.text) {
              const text = message.serverContent.inputTranscription.text;
              inputTranscriptRef.current += text;
              // Update live transcript immediately
              setLiveUserTranscript(inputTranscriptRef.current);

              // Try to extract and validate addresses in background
              // Only extract when user explicitly mentions location context
              const locationPatterns = [
                // "I'm at/near [location]" or "located at [location]"
                /(?:i'?m\s+(?:at|near|by)|located\s+(?:at|near)|stuck\s+(?:at|near|on))\s+(.{10,60}?)(?:\.|,|$)/i,
                // "tow it to [destination]" or "take it to [destination]"
                /(?:tow\s+(?:it\s+)?to|take\s+(?:it\s+)?to|going\s+to|headed?\s+to)\s+(.{5,60}?)(?:\.|,|$)/i,
                // Full street addresses with numbers (e.g., "123 Main Street")
                /(\d+\s+[A-Za-z\s]{3,}\s+(?:street|st|avenue|ave|road|rd|drive|dr|boulevard|blvd|lane|ln|nagar|colony))/i,
                // Landmark with "station", "airport", etc as full phrase
                /\b((?:railway|bus|train)\s+station|airport|mall|hospital)\b/i,
              ];

              for (const pattern of locationPatterns) {
                const match = text.match(pattern);
                if (match && match[1]) {
                  const extracted = match[1].trim();
                  // Filter out non-address words
                  const nonAddressWords = ['tire', 'flat', 'battery', 'dead', 'stuck', 'car', 'vehicle', 'model', 'honda', 'toyota', 'innova', 'civic', 'safe', 'yes', 'no', 'okay', 'insurance', 'personal', 'card'];
                  const isNotAddress = nonAddressWords.some(word => extracted.toLowerCase() === word || extracted.toLowerCase().includes('model'));

                  if (!isNotAddress && extracted.length >= 8) {
                    console.log('[Address Detection] Extracted address from speech:', extracted);
                    validateAddressBackground(extracted);
                  }
                }
              }
            }

            // Turn complete - save transcripts to history
            if (message.serverContent?.turnComplete) {
              if (inputTranscriptRef.current) {
                addTranscript(createChatMessage('user', inputTranscriptRef.current, true));
                inputTranscriptRef.current = '';
                setLiveUserTranscript('');
              }
              if (outputTranscriptRef.current) {
                addTranscript(createChatMessage('agent', outputTranscriptRef.current, true));
                outputTranscriptRef.current = '';
                setLiveAgentTranscript('');
              }
            }

            // Handle tool calls - only submitTowTicket now
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'submitTowTicket') {
                  const args = fc.args as any;
                  console.log('[Ticket Submission] Raw args from AI:', args);

                  // Validate addresses before submission (await both in parallel)
                  const validationPromises: Promise<ValidationResult | null>[] = [];

                  if (args.pickup) {
                    console.log('[Ticket Submission] Validating pickup:', args.pickup);
                    validationPromises.push(validateAddressBackground(args.pickup));
                  } else {
                    validationPromises.push(Promise.resolve(null));
                  }

                  if (args.destination) {
                    console.log('[Ticket Submission] Validating destination:', args.destination);
                    validationPromises.push(validateAddressBackground(args.destination));
                  } else {
                    validationPromises.push(Promise.resolve(null));
                  }

                  // Wait for both validations to complete
                  Promise.all(validationPromises).then(([pickupResult, destResult]) => {
                    console.log('[Ticket Submission] Pickup validation result:', pickupResult);
                    console.log('[Ticket Submission] Destination validation result:', destResult);

                    // Use validated addresses if available and valid
                    const finalArgs = {
                      ...args,
                      pickup: (pickupResult?.isValid && pickupResult?.formattedAddress) ? pickupResult.formattedAddress : args.pickup,
                      destination: (destResult?.isValid && destResult?.formattedAddress) ? destResult.formattedAddress : args.destination,
                    };
                    console.log('[Ticket Submission] Final args with validated addresses:', finalArgs);

                    const ticket = createTicketFromSubmission(finalArgs);

                    setSubmittedTicket(ticket);
                    onTicketSubmittedRef.current?.(ticket);

                    sessionPromiseRef.current?.then(session => {
                      session.sendToolResponse({
                        functionResponses: {
                          id: fc.id,
                          name: fc.name,
                          response: { result: 'Ticket submitted successfully', ticketId: ticket.id },
                        },
                      });
                    });
                  });
                }
              }
            }
          },

          onclose: () => {
            console.log('Gemini session closed');
            cleanup();
            setConnectionState('idle');
          },

          onerror: (err) => {
            console.error('Gemini error:', err);
            cleanup();
            setConnectionState('error');
            setError('Connection lost. Please try again.');
          },
        },
      });

      sessionPromiseRef.current = sessionPromise;
      sessionRef.current = await sessionPromise;

    } catch (err: any) {
      console.error('Start session error:', err);
      cleanup();
      setConnectionState('error');
      setError(err.message || 'Failed to start voice session');
    }
  }, [isLive, isConnecting, cleanup, addTranscript, validateAddressBackground]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const setOnTicketSubmitted = useCallback((callback: (ticket: TowTicket) => void) => {
    onTicketSubmittedRef.current = callback;
  }, []);

  // Send chat message (text-based) - non-blocking, no address validation tool
  const sendChatMessage = useCallback(async (message: string) => {
    if (!message.trim() || isSendingChat) return;

    setIsSendingChat(true);
    setError(null);

    // Add user message to transcripts
    addTranscript(createChatMessage('user', message, true));

    // Add to history
    chatHistoryRef.current.push({ role: 'user', parts: [{ text: message }] });

    // Run background address validation on any potential addresses
    const words = message.split(/\s+/);
    if (words.length >= 2) {
      validateAddressBackground(message);
    }

    try {
      const apiKey = (process as any).env?.API_KEY;
      if (!apiKey) {
        throw new Error('API key not configured');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build contents with system instruction and history
      const contents = [
        { role: 'user', parts: [{ text: CHAT_SYSTEM_INSTRUCTION + '\n\nNow begin the conversation. The user says: ' + message }] },
      ];

      // Add history if we have previous messages
      if (chatHistoryRef.current.length > 1) {
        contents[0] = { role: 'user', parts: [{ text: CHAT_SYSTEM_INSTRUCTION }] };
        contents.push({ role: 'model', parts: [{ text: 'Understood. I am Alex from TowAssist. I will help users with roadside assistance in a natural, conversational way. I only speak English.' }] });
        // Add conversation history
        chatHistoryRef.current.forEach(msg => {
          contents.push(msg as any);
        });
      }

      // Generate response - NO address validation tool, only submitTowTicket
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: contents,
        config: {
          tools: [{ functionDeclarations: [TowTicketSchema] }],
        },
      });

      // Handle function calls
      const functionCalls = response.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        for (const fc of functionCalls) {
          if (fc.name === 'submitTowTicket') {
            const args = fc.args as any;

            // Get validated addresses from cache if available
            const pickupKey = args.pickup?.toLowerCase().trim();
            const destKey = args.destination?.toLowerCase().trim();

            const pickupValidation = pickupKey ? validationCacheRef.current[pickupKey] : null;
            const destValidation = destKey ? validationCacheRef.current[destKey] : null;

            // Use validated addresses if available
            const finalArgs = {
              ...args,
              pickup: pickupValidation?.result?.formattedAddress || args.pickup,
              destination: destValidation?.result?.formattedAddress || args.destination,
            };

            const ticket = createTicketFromSubmission(finalArgs);
            setSubmittedTicket(ticket);
            onTicketSubmittedRef.current?.(ticket);
          }
        }
      }

      // Get text response
      const text = response.text;
      if (text) {
        addTranscript(createChatMessage('agent', text, true));
        chatHistoryRef.current.push({ role: 'model', parts: [{ text }] });
      } else if (functionCalls && functionCalls.length > 0) {
        // If function was called, add confirmation
        addTranscript(createChatMessage('agent', "You're all set! A driver is on the way.", true));
        chatHistoryRef.current.push({ role: 'model', parts: [{ text: "You're all set! A driver is on the way." }] });
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setError(err.message || 'Failed to send message');
      addTranscript(createChatMessage('agent', 'Sorry, I had trouble processing that. Could you try again?', true));
    } finally {
      setIsSendingChat(false);
    }
  }, [isSendingChat, addTranscript, validateAddressBackground]);

  const value: VoiceAgentState = {
    connectionState,
    isLive,
    isConnecting,
    error,
    volume,
    isMuted,
    setMuted,
    transcripts,
    addTranscript,
    clearTranscripts,
    liveUserTranscript,
    liveAgentTranscript,
    startSession,
    endSession,
    mode,
    setMode,
    sendChatMessage,
    isSendingChat,
    submittedTicket,
    setOnTicketSubmitted,
  };

  return (
    <VoiceAgentContext.Provider value={value}>
      {children}
    </VoiceAgentContext.Provider>
  );
}

export function useVoiceAgent() {
  const context = useContext(VoiceAgentContext);
  if (!context) {
    throw new Error('useVoiceAgent must be used within VoiceAgentProvider');
  }
  return context;
}

export { VoiceAgentContext };
