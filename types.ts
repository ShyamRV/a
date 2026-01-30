
export type UserRole = 'organizer' | 'attendee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skills?: string[];
  interests?: string[];
}

// Fixed: Added missing Attendee interface required by App.tsx
export interface Attendee {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string[];
  interests: string[];
  experienceLevel: string;
  status: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number;
  cost: number;
  amenities: string[];
  rating: number;
  image: string;
  contactEmail: string;
}

export interface Speaker {
  id: string;
  name: string;
  expertise: string[];
  bio: string;
  rating: number;
  avatar: string;
  email: string;
  socials: string;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  venueId?: string;
  speakerIds: string[];
  attendeeIds: string[];
  status: 'Planning' | 'Confirmed' | 'Active' | 'Completed';
  targetCapacity: number;
}

export interface AgentLog {
  id: string;
  agent: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface MatchResult {
  attendeeAId: string;
  attendeeBId: string;
  score: number;
  reasoning: string;
}

export interface AgentStatus {
  id: string;
  name: string;
  isRunning: boolean;
  metrics: {
    actions: number;
    successRate: number;
  };
}
