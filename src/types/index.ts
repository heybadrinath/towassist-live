// Main types barrel export
export * from './ticket';
export * from './driver';
export * from './chat';

// Re-export Gemini schemas
import { Type } from "@google/genai";

export const TowTicketSchema = {
  name: 'submitTowTicket',
  parameters: {
    type: Type.OBJECT,
    description: 'Submit a towing ticket with collected details.',
    properties: {
      pickup: { type: Type.STRING, description: 'Pickup location address or landmark' },
      issue: { type: Type.STRING, description: 'The issue with the vehicle (flat tire, accident, etc)' },
      vehicle: { type: Type.STRING, description: 'Vehicle make and model' },
      safe: { type: Type.BOOLEAN, description: 'Is the driver in a safe location?' },
      destination: { type: Type.STRING, description: 'Where to tow the vehicle' },
      billing: { type: Type.STRING, description: 'Payment method (Personal, Insurance, Motor Club)' },
    },
    required: ['pickup', 'issue', 'vehicle', 'safe', 'destination', 'billing'],
  },
};

export const AddressValidationSchema = {
  name: 'validateAddress',
  parameters: {
    type: Type.OBJECT,
    description: 'Validate a pickup or destination address to ensure it is a real, valid location.',
    properties: {
      address: {
        type: Type.STRING,
        description: 'The complete address as spoken by the user, including street, city, and state if provided'
      },
      fieldType: {
        type: Type.STRING,
        description: 'Which field is being validated: "pickup" or "destination"',
      }
    },
    required: ['address', 'fieldType'],
  },
};
