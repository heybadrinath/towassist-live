// Chat and conversation types

export type MessageRole = 'user' | 'agent' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  isVoice?: boolean; // From voice vs typed
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  startedAt: number;
  endedAt?: number;
  mode: 'voice' | 'chat';
  ticketId?: string;
}

// Agent connection state
export type ConnectionState =
  | 'idle'        // Not connected
  | 'warming'     // Pre-loading resources
  | 'connecting'  // Establishing connection
  | 'ready'       // Connected, waiting for user
  | 'active'      // Conversation in progress
  | 'processing'  // Waiting for agent response
  | 'error';      // Connection failed

// Create chat message helper
export function createChatMessage(
  role: MessageRole,
  content: string,
  isVoice: boolean = false
): ChatMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    role,
    content,
    timestamp: Date.now(),
    isVoice,
  };
}

// Format timestamp for display
export function formatMessageTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
