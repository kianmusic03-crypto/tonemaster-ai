
import { GoogleGenAI, Type } from "@google/genai";
import { GearProfile, SongTarget, ToneAnalysis, Language } from "../types";

export const getToneAnalysis = async (gear: GearProfile, target: SongTarget, lang: Language): Promise<ToneAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const ampDisplay = (gear.amp === 'Diğer' || gear.amp === 'Other') ? gear.otherAmp : gear.amp;
  
  const prompt = `
    You are a world-class Guitar Tech and Tone Engineer with encyclopedic knowledge of rock and metal history. 
    Provide 100% accurate, gear-specific advice in ${lang === 'TR' ? 'TURKISH' : 'ENGLISH'}.
    
    Target Artist: "${target.artist}"
    Target Song: "${target.songName}" (${target.section})
    
    User's Gear:
    - Guitar: ${gear.guitar} (${gear.pickups})
    - Amp: ${ampDisplay}
    - Owned/Selected Pedals: ${gear.pedals.join(", ") || "None"}
    
    CRITICAL ACCURACY INSTRUCTIONS:
    1. DEEP TONE RESEARCH: You must accurately identify the signature sound of the song. 
       - If the song famously uses a specific effect (e.g., Delay in "Bir Derdim Var", Wah in "Enter Sandman", Chorus in "Come As You Are"), you MUST reflect this. 
    2. SHOW ALL SELECTED PEDALS: In the "pedalChain" array, include every pedal the user currently has selected: [${gear.pedals.join(", ")}]. 
    3. BYPASS LOGIC: Determine if each selected pedal should be "ACTIVE" or "BYPASS" for the requested section.
    4. CRITICAL MISSING EFFECT: IMPORTANT! Only return a value for "criticalMissingEffect" if a signature effect is ABSOLUTELY ESSENTIAL for the song's identity AND is NOT in the User's Owned Pedals list.
       - If the user has the essential pedals, return NULL or an empty string for "criticalMissingEffect". 
       - Do NOT give warnings for minor effects. 
       - For example, if a song needs Delay and the user HAS a Delay pedal selected, do NOT put "Delay" in criticalMissingEffect.
    5. KNOB PRECISION: Provide specific knob settings (0-10) that make sense for the artist's actual gear settings.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          artistName: { type: Type.STRING },
          artistBio: { type: Type.STRING },
          roadmap: { type: Type.STRING },
          criticalMissingEffect: { type: Type.STRING, nullable: true, description: "Only the single most important missing effect type if not in user gear" },
          ampSettings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER }
              },
              required: ['label', 'value']
            }
          },
          pedalChain: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pedalName: { type: Type.STRING },
                status: { type: Type.STRING, enum: ["ACTIVE", "BYPASS", "AKTİF", "DEVRE DIŞI"] },
                action: { type: Type.STRING },
                uiType: { type: Type.STRING, enum: ["WAH", "EQ", "STOMP", "BOUTIQUE"] },
                knobs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      value: { type: Type.NUMBER }
                    },
                    required: ['label', 'value']
                  }
                }
              },
              required: ['pedalName', 'status', 'action', 'uiType', 'knobs']
            }
          },
          guitarSettings: { type: Type.STRING }
        },
        required: ['artistName', 'artistBio', 'roadmap', 'ampSettings', 'pedalChain', 'guitarSettings']
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No analysis received.");
  }
  return JSON.parse(text.trim()) as ToneAnalysis;
};
