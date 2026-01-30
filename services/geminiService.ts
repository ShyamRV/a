
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini API client correctly using process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const orchestratorAI = {
  /**
   * VenueAgent Assist: Analyzes user-provided database against requirements
   */
  rankVenues: async (venues: any[], requirements: any) => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the VenueAgent Consultant. Review the organizer's venue database: ${JSON.stringify(venues)}. 
      The event "${requirements.name}" needs a capacity of ${requirements.capacity}.
      Rank the top 3 venues. Provide a match score (0-100) and specific pros/cons for each.
      Return as a JSON array.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              score: { type: Type.NUMBER },
              pros: { type: Type.STRING },
              cons: { type: Type.STRING }
            },
            required: ["id", "score", "pros", "cons"]
          }
        }
      }
    });
    // response.text is a getter, used as a property
    return JSON.parse(response.text || '[]');
  },

  /**
   * SpeakerAgent Assist: Matches database speakers to event topic
   */
  matchSpeakers: async (speakers: any[], eventDetails: any) => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the SpeakerAgent Consultant. The event topic is: "${eventDetails.name} - ${eventDetails.description}". 
      Available Speakers in Database: ${JSON.stringify(speakers)}.
      Suggest the best matches. Return a JSON array of speaker IDs with match percentage and custom draft outreach reasoning.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              matchScore: { type: Type.NUMBER },
              reason: { type: Type.STRING },
              draftEmail: { type: Type.STRING }
            },
            required: ["id", "matchScore", "reason", "draftEmail"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  },

  /**
   * MatchingAgent: Pairs attendees for networking
   */
  generateNetworkingMatches: async (attendees: any[]) => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Review these meetup attendees: ${JSON.stringify(attendees)}. 
      Pair them based on complimentary skills (e.g., Founder matches with AI Engineer).
      Return JSON array of match objects.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              attendeeAId: { type: Type.STRING },
              attendeeBId: { type: Type.STRING },
              score: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            },
            required: ["attendeeAId", "attendeeBId", "score", "reasoning"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  }
};
