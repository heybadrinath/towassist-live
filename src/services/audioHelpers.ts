// Audio processing utilities for voice agent

import { Blob } from '@google/genai';

// Encode bytes to base64
export function encodeToBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Create PCM blob for Gemini from Float32Array
export function createPCMBlob(data: Float32Array): Blob {
  const length = data.length;
  const int16 = new Int16Array(length);
  for (let i = 0; i < length; i++) {
    // Clamp and convert to 16-bit PCM
    const sample = Math.max(-1, Math.min(1, data[i]));
    int16[i] = sample * 32767;
  }
  return {
    data: encodeToBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// Decode base64 to bytes
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Decode PCM audio data to AudioBuffer
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Audio context configuration
export const AUDIO_CONFIG = {
  inputSampleRate: 16000,
  outputSampleRate: 24000,
  // Use smaller buffer for lower latency
  bufferSize: 2048, // Reduced from 4096 for faster response
  fftSize: 256,
  numChannels: 1,
};

// Create and configure input audio context
export function createInputContext(): AudioContext {
  return new (window.AudioContext || (window as any).webkitAudioContext)({
    sampleRate: AUDIO_CONFIG.inputSampleRate,
  });
}

// Create and configure output audio context
export function createOutputContext(): AudioContext {
  return new (window.AudioContext || (window as any).webkitAudioContext)({
    sampleRate: AUDIO_CONFIG.outputSampleRate,
  });
}

// Resume audio context if suspended (browser autoplay policy)
export async function resumeContext(ctx: AudioContext): Promise<void> {
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
}

// Create volume analyzer
export function createVolumeAnalyzer(ctx: AudioContext): {
  analyser: AnalyserNode;
  dataArray: Uint8Array;
  getVolume: () => number;
} {
  const analyser = ctx.createAnalyser();
  analyser.fftSize = AUDIO_CONFIG.fftSize;
  const dataArray = new Uint8Array(analyser.frequencyBinCount);

  const getVolume = (): number => {
    analyser.getByteFrequencyData(dataArray);
    const sum = dataArray.reduce((a, b) => a + b, 0);
    return sum / dataArray.length;
  };

  return { analyser, dataArray, getVolume };
}

// Voice activity detection threshold
export const VOICE_ACTIVITY_THRESHOLD = 15;

// Check if user is speaking based on volume
export function isUserSpeaking(volume: number): boolean {
  return volume > VOICE_ACTIVITY_THRESHOLD;
}
