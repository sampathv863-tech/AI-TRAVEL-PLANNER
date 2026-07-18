/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization helper for Gemini AI client to prevent crashing on startup
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper to construct a high-quality travel search keyword or Unsplash URL
function getUnsplashUrl(keyword: string, isCityCover: boolean = false): string {
  const kw = keyword.toLowerCase().trim();
  
  // Calculate a consistent hash signature for the keyword to vary images
  let hash = 0;
  for (let i = 0; i < keyword.length; i++) {
    hash = keyword.charCodeAt(i) + ((hash << 5) - hash);
  }
  const sig = Math.abs(hash) % 20000;

  // High-quality direct Unsplash image database for cities
  const cityMap: { [key: string]: string } = {
    "shimla": "photo-1597075687490-8f673c6c17f6",
    "srinagar": "photo-1566228015668-4c45dbc4e2f6",
    "kashmir": "photo-1566228015668-4c45dbc4e2f6",
    "jaipur": "photo-1477587458883-471a5ed94245",
    "rajasthan": "photo-1477587458883-471a5ed94245",
    "kerala": "photo-1593693397690-362cb9666fc2",
    "goa": "photo-1512100356356-de1b84283e18",
    "manali": "photo-1605649487212-47bdab064df7",
    "agra": "photo-1564507592333-c60657eea523",
    "taj mahal": "photo-1564507592333-c60657eea523",
    "delhi": "photo-1587474260584-136574528ed5",
    "mumbai": "photo-1566552881560-0be862a7c445",
  };

  // If this is specifically requested as a general city cover card, use the handcrafted mapping first
  if (isCityCover) {
    for (const [key, id] of Object.entries(cityMap)) {
      if (kw.includes(key)) {
        return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
      }
    }
  }

  // Fallback high-quality general category matches to ensure great results if needed
  const categoryMap: { [key: string]: string } = {
    "beach": "photo-1507525428034-b723cf961d3e",
    "beaches": "photo-1507525428034-b723cf961d3e",
    "coast": "photo-1519046904884-53103b34b206",
    "mountain": "photo-1464822759023-fed622ff2c3b",
    "mountains": "photo-1464822759023-fed622ff2c3b",
    "snow": "photo-1518241353330-0f7941c2d9b5",
    "forest": "photo-1441974231531-c6227db76b6e",
    "safari": "photo-1534447677768-be436bb09401",
    "spa": "photo-1540555700478-4be289fbecef",
    "yoga": "photo-1506126613408-eca07ce68773",
  };

  for (const [key, id] of Object.entries(categoryMap)) {
    if (kw.includes(key)) {
      return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
    }
  }

  // Otherwise, use Unsplash Featured search with query + unique sig hash.
  // This produces incredibly specific photos matching the actual destination, landmark, or hotel name perfectly!
  const cleanKeyword = keyword
    .replace(/[,\-\(\)]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleanKeyword.length < 3) {
    const fallbackList = [
      "photo-1469854523086-cc02fe5d8800", // roadtrip canyon
      "photo-1488646953014-85cb44e25828", // suitcase map
      "photo-1507525428034-b723cf961d3e", // beach
      "photo-1464822759023-fed622ff2c3b", // mountains
      "photo-1501555088652-021faa106b9b", // adventurer
      "photo-1447752875215-b2761acb3c5d", // nature bridge
      "photo-1566073771259-6a8506099945", // hotel luxury
      "photo-1555396273-367ea4eb4db5", // table food
      "photo-1517248135467-4c7edcad34c4", // cafe
      "photo-1513519245088-0e12902e5a38"  // street market
    ];
    const index = sig % fallbackList.length;
    return `https://images.unsplash.com/${fallbackList[index]}?auto=format&fit=crop&w=800&q=80`;
  }

  // Standard high-quality featured photo API from Unsplash
  return `https://images.unsplash.com/featured/800x600/?${encodeURIComponent(cleanKeyword)}&sig=${sig}`;
}

// 1. POST /api/generate-trip
app.post("/api/generate-trip", async (req, res) => {
  try {
    const prefs = req.body;
    const ai = getGeminiClient();

    const isDestinationSelected = !!prefs.destination && prefs.destination.trim().length > 0;

    let systemInstruction = "";
    let prompt = "";

    if (!isDestinationSelected) {
      // Prompt to recommend 3 destinations
      systemInstruction = `You are an elite, warm, and thoughtful travel planner. Since the user has not specified a destination, your goal is to suggest exactly 3 destinations that best match their preferences.
Respond ONLY in valid, clean JSON matching the specified structure. Do not wrap in markdown code blocks like \`\`\`json. Return a raw JSON string.`;

      prompt = `Based on these preferences:
- Departure City: ${prefs.departureCity}
- Travel Dates/Season: ${prefs.travelDates}
- Duration: ${prefs.numberOfDays} days
- Travelers: ${prefs.numberOfTravelers} (${prefs.travelerType}, Age group: ${prefs.ageGroup})
- Budget Limit: ₹${prefs.budget}
- Interests: ${prefs.interests.join(", ")}
- Preferred Transport: ${prefs.preferredTransport}
- Trip Pace: ${prefs.tripPace}
- Content Creator Mode: ${prefs.isCreatorMode ? "ENABLED" : "DISABLED"}

Suggest exactly 3 destinations. For each suggested destination, provide:
1. name: Destination city and country (e.g. "Srinagar, Kashmir, India")
2. description: Beautiful and customized explanation of why this fits their exact interests, budget, and travel style. Speak directly and warmly.
3. bestExperiences: Array of 3 key experiences or sights there.
4. bestSeason: Ideal months to visit.
5. approximateCost: Overall approximate trip budget in Indian Rupees (₹) for the duration.
6. suitability: Brief note on who this is perfect for (e.g., "Highly suitable for family and senior citizens who prefer a relaxed pace").

Return JSON of the form:
{
  "isDestinationSelected": false,
  "destinationSuggestions": [
    {
      "name": "...",
      "description": "...",
      "bestExperiences": ["...", "...", "..."],
      "bestSeason": "...",
      "approximateCost": 125000,
      "suitability": "..."
    }
  ]
}`;
    } else {
      // Prompt to generate a full travel plan for the selected destination
      systemInstruction = `You are an expert travel planner specializing in high-quality, customized, realistic itineraries.
You design plans suitable for all ages (including elderly-friendly tips, child-friendly spaces, and accessible options).
When Content Creator Mode is enabled, you MUST expand the itinerary and hotel suggestions with extensive, highly valuable creator insights (photography lighting, best drone zones, B-roll angles, viral spots, social tips, and creative prompts).
Ensure all budget estimates are in Indian Rupees (₹) and conform to realistic estimations.
Respond ONLY with a valid, clean JSON matching the specified structure. Do not include markdown code blocks.`;

      prompt = `Please generate a highly personalized, complete travel plan for:
- Departure City: ${prefs.departureCity}
- Destination: ${prefs.destination}
- Dates: ${prefs.travelDates}
- Days: ${prefs.numberOfDays}
- Number of Travelers: ${prefs.numberOfTravelers} (${prefs.travelerType}, Age group: ${prefs.ageGroup})
- Budget: ₹${prefs.budget}
- Interests: ${prefs.interests.join(", ")}
- Preferred Transport: ${prefs.preferredTransport}
- Trip Pace: ${prefs.tripPace}
- Content Creator Mode: ${prefs.isCreatorMode ? "ENABLED" : "DISABLED"}

Your output JSON must contain:
1. isDestinationSelected: true
2. tripSummary: An object summarizing the destination, dates, travelersCount, travelerType, ageGroup, budget, interests, preferredTransport, tripPace, and isCreatorMode.
3. itinerary: An array of ${prefs.numberOfDays} items, one for each day.
   Each day itinerary must contain:
   - day: number
   - theme: a beautiful name for the day (e.g. "Royal Heritage Walk")
   - morning, afternoon, evening, night: Each is an activity object with:
     * title: String (name of place/attraction)
     * description: String (clear, engaging travel info. For senior citizens or kids, mention access or comfort tips).
     * address: String (approx location/address)
     * rating: Number (approximate rating out of 5, e.g. 4.7)
     * duration: String (e.g. "2 hours")
     * openingHours: String (exact standard opening and closing hours, e.g. "09:00 AM - 06:00 PM" or "Open 24 Hours")
     * timeSlot: String (the precise recommended time range, e.g. "09:00 AM - 11:00 AM", "01:30 PM - 03:30 PM", "05:00 PM - 07:00 PM", or "08:30 PM - 10:00 PM")
     * fee: Number (approx. entry fee in INR, 0 if free)
     * washroom: String (Is there a washroom? e.g. "Available", "Limited", "Yes, in nearby cafe")
     * nearbyFood: String (Recommended local eateries close by)
     * parking: String (Parking availability, e.g. "Available", "Difficult")
     * creatorSpecific: If content creator mode is ${prefs.isCreatorMode}, provide this object. Otherwise omit it. It must contain:
       - photoSpots: { selfie: string, portrait: string, landscape: string, hiddenAngle: string, bestBackground: string }
       - bestLighting: string (e.g. "Golden Hour", "Midday soft light", "Sunset")
       - bestTime: string (Time of day for best shots)
       - videographyAllowed: string ("Yes" / "No" / "Paid")
       - proCameraAllowed: string ("Yes" / "No" / "Permit Required")
       - tripodAllowed: string ("Yes" / "No" / "With permit")
       - gimbalRecommended: boolean
       - droneInfo: "Drone Allowed" | "Drone Not Allowed" | "Permission Required" (Provide context like near airports or monuments)
       - crowdInfo: string (Best hours to avoid crowd)
       - contentDifficulty: "Easy" | "Moderate" | "Professional"
       - estimatedContentTime: string (Time needed to film)
       - viralSpots: string[] (1-3 key viral spots)
   - transportation: string describing how to move around today (e.g. "Pre-booked cab recommended")
   - foodSuggestions: array of 2-3 local dishes or restaurants to try today.
   - travelTips: array of 2-3 helpful suggestions (especially elderly safety, hydration, etc.)
   - estimatedTravelTime: string (e.g. "1.5 hours total transit")
   - creatorDaySocialTips: If content creator mode is ${prefs.isCreatorMode}, provide this object with arrays:
     * reelIdeas: string[] (e.g. "A transit hyperlapse from hotel to monument")
     * youtubeVlogIdeas: string[]
     * cinematicShots: string[]
     * transitionIdeas: string[]
     * creatorNotes: string[]
4. hotels: Array of 3 to 5 nearby hotels. Each hotel must have:
   - name: String
   - area: String
   - distance: String (from city center or main attraction)
   - pricePerNight: Number (in INR, e.g. 4500)
   - facilities: Array of strings (e.g. ["Free Wi-Fi", "Wheelchair Accessible", "Breakfast included"])
   - rating: Number
   - whyRecommended: String (Warm custom reason)
   - creatorFeatures: If content creator mode is ${prefs.isCreatorMode}, include details such as "scenicBalcony", "rooftopView", "photographyInteriors", "workspace", "fastWifi": boolean, "quietForEditing": boolean.
5. budgetBreakdown: Cost breakdown in INR:
   - transportation: number
   - localTransport: number
   - accommodation: number
   - food: number
   - sightseeing: number
   - activities: number
   - shopping: number
   - emergencyBuffer: number
   - estimatedTotalTripCost: number
   - estimatedCostPerPerson: number
   - isOverBudget: boolean
   - savingSuggestions: string[] (Cost-saving tips if they want to reduce expenses)
6. packingChecklist: Personalized packing list items. Each has:
   - id: unique slug or string (e.g. "pack_1")
   - category: e.g. "Documents", "Clothes", "Footwear", "Toiletries", "Electronics", "Essentials", "Activity-specific", "Optional", "Creator Equipment"
   - item: String
   - reason: String explanation
   - checked: false

Format your response strictly as a JSON object of this structure:
{
  "isDestinationSelected": true,
  "tripSummary": { ... },
  "itinerary": [ ... ],
  "hotels": [ ... ],
  "budgetBreakdown": { ... },
  "packingChecklist": [ ... ]
}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const rawText = response.text || "{}";
    let parsedData;
    try {
      parsedData = JSON.parse(rawText.trim());
    } catch (e) {
      console.error("Failed to parse Gemini response as JSON:", rawText);
      throw new Error("Invalid output format returned by AI. Please try again.");
    }

    // Inject beautiful high-quality Unsplash image URLs to make it feel like travel-magazine quality
    if (!parsedData.isDestinationSelected && parsedData.destinationSuggestions) {
      parsedData.destinationSuggestions = parsedData.destinationSuggestions.map((dest: any) => ({
        ...dest,
        imageUrl: getUnsplashUrl(dest.name, true),
      }));
    } else if (parsedData.isDestinationSelected) {
      // Add images for the main destination
      if (parsedData.tripSummary) {
        parsedData.tripSummary.imageUrl = getUnsplashUrl(parsedData.tripSummary.destination, true);
      }
      // Add images for itinerary attractions
      if (parsedData.itinerary) {
        parsedData.itinerary = parsedData.itinerary.map((day: any) => {
          const updateActivity = (act: any) => {
            if (act && act.title) {
              return {
                ...act,
                imageUrl: getUnsplashUrl(`${parsedData.tripSummary?.destination || ""} ${act.title}`),
              };
            }
            return act;
          };
          return {
            ...day,
            morning: updateActivity(day.morning),
            afternoon: updateActivity(day.afternoon),
            evening: updateActivity(day.evening),
            night: updateActivity(day.night),
          };
        });
      }
      // Add images for hotels
      if (parsedData.hotels) {
        parsedData.hotels = parsedData.hotels.map((hotel: any) => ({
          ...hotel,
          imageUrl: getUnsplashUrl(`hotel room lobby luxury ${hotel.name}`),
        }));
      }
    }

    res.json(parsedData);
  } catch (err: any) {
    console.error("Error generating trip:", err);
    res.status(500).json({ error: err.message || "Something went wrong while generating the trip." });
  }
});

// 2. POST /api/chat-assistant
app.post("/api/chat-assistant", async (req, res) => {
  try {
    const { chatHistory, currentTripPlan, userInput, isCreatorMode } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are a warm, helpful, and highly experienced personal AI Travel Assistant named "Wednesday".
You are chatting with a user who is planning their trip. You have access to their current active trip plan.
Your tone should be patient, friendly, clear, and elderly-accessible (simple wording, respectful, concise). Always identify yourself as "Wednesday" when asked for your name.
If Content Creator Mode is enabled, support creative questions such as Instagram Reel ideas, caption writing, YouTube titles, SEO keywords, hashtags, B-roll recommendations, and storyboards.

If the user asks you to modify their itinerary, change hotels, adjust the budget, add/remove items from packing checklist, or customize any detail of the trip:
1. Formulate a friendly and helpful conversational answer.
2. Generate an UPDATED full TripPlan object.
Otherwise, just provide a conversational answer and omit the updated trip plan.

Respond strictly in JSON format with two fields:
{
  "response": "Your friendly, chatty conversational reply here in markdown format.",
  "updatedTripPlan": <The modified full TripPlan JSON object or null if no modification was requested>
}
Ensure the updatedTripPlan matches the exact structure of the current plan. Return raw JSON without markdown blocks.`;

    const chatContext = `Current Active Trip Plan:
${JSON.stringify(currentTripPlan, null, 2)}

User request: "${userInput}"
Content Creator Mode is currently: ${isCreatorMode ? "ENABLED" : "DISABLED"}.`;

    const formattedContents = [
      ...chatHistory.map((msg: any) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
      {
        role: "user",
        parts: [{ text: chatContext }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const rawText = response.text || "{}";
    let parsedData;
    try {
      parsedData = JSON.parse(rawText.trim());
    } catch (e) {
      console.error("Failed to parse Gemini Chat assistant response:", rawText);
      throw new Error("Invalid output format from chat assistant.");
    }

    // If an updated trip plan is returned, make sure its attractions/hotels have beautiful images injected if missing
    if (parsedData.updatedTripPlan && parsedData.updatedTripPlan.isDestinationSelected) {
      const plan = parsedData.updatedTripPlan;
      if (plan.tripSummary && !plan.tripSummary.imageUrl) {
        plan.tripSummary.imageUrl = getUnsplashUrl(plan.tripSummary.destination, true);
      }
      if (plan.itinerary) {
        plan.itinerary = plan.itinerary.map((day: any) => {
          const updateActivity = (act: any) => {
            if (act && act.title && !act.imageUrl) {
              return {
                ...act,
                imageUrl: getUnsplashUrl(`${plan.tripSummary?.destination || ""} ${act.title}`),
              };
            }
            return act;
          };
          return {
            ...day,
            morning: updateActivity(day.morning),
            afternoon: updateActivity(day.afternoon),
            evening: updateActivity(day.evening),
            night: updateActivity(day.night),
          };
        });
      }
      if (plan.hotels) {
        plan.hotels = plan.hotels.map((hotel: any) => {
          if (!hotel.imageUrl) {
            hotel.imageUrl = getUnsplashUrl(`hotel room lobby luxury ${hotel.name}`);
          }
          return hotel;
        });
      }
    }

    res.json(parsedData);
  } catch (err: any) {
    console.error("Error in chat assistant:", err);
    res.status(500).json({ error: err.message || "Error communicating with Gemini travel assistant." });
  }
});

// Vite / static file serving integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Travel Planner server booted and running on http://localhost:${PORT}`);
  });
}

startServer();
