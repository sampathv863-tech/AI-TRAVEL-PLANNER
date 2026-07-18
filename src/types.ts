/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DestinationSuggestion {
  name: string;
  description: string;
  bestExperiences: string[];
  bestSeason: string;
  approximateCost: number;
  suitability: string;
  imageUrl?: string;
}

export interface CreatorActivityInfo {
  photoSpots: {
    selfie?: string;
    portrait?: string;
    landscape?: string;
    hiddenAngle?: string;
    bestBackground?: string;
  };
  bestLighting: string;
  bestTime: string; // Golden Hour, Sunrise, Sunset, etc.
  videographyAllowed: string; // e.g. "Yes", "No", "With fee"
  proCameraAllowed: string;
  tripodAllowed: string;
  gimbalRecommended: boolean;
  droneInfo: "Drone Allowed" | "Drone Not Allowed" | "Permission Required" | string;
  crowdInfo: string;
  contentDifficulty: "Easy" | "Moderate" | "Professional" | string;
  estimatedContentTime: string;
  viralSpots: string[];
}

export interface ItineraryActivity {
  title: string;
  description: string;
  address: string;
  rating?: number;
  duration: string;
  fee: number; // approx in INR
  washroom: string;
  nearbyFood: string;
  parking: string;
  imageUrl?: string;
  openingHours?: string;
  timeSlot?: string;
  creatorSpecific?: CreatorActivityInfo;
}

export interface CreatorDaySocialTips {
  reelIdeas: string[];
  youtubeVlogIdeas: string[];
  cinematicShots: string[];
  transitionIdeas: string[];
  trendingAngles?: string[];
  storyIdeas?: string[];
  thumbnailSuggestions?: string[];
  creatorNotes: string[];
}

export interface DayItinerary {
  day: number;
  theme: string;
  morning: ItineraryActivity;
  afternoon: ItineraryActivity;
  evening: ItineraryActivity;
  night: ItineraryActivity;
  transportation: string;
  foodSuggestions: string[];
  travelTips: string[];
  estimatedTravelTime: string;
  creatorDaySocialTips?: CreatorDaySocialTips;
}

export interface CreatorHotelFeatures {
  rooftopView?: string;
  scenicBalcony?: string;
  photographyInteriors?: string;
  workspace?: string;
  fastWifi: boolean;
  quietForEditing: boolean;
}

export interface HotelRecommendation {
  name: string;
  area: string;
  distance: string;
  pricePerNight: number; // in INR
  facilities: string[];
  rating?: number;
  whyRecommended: string;
  imageUrl?: string;
  creatorFeatures?: CreatorHotelFeatures;
}

export interface BudgetBreakdown {
  transportation: number;
  localTransport: number;
  accommodation: number;
  food: number;
  sightseeing: number;
  activities: number;
  shopping: number;
  emergencyBuffer: number;
  estimatedTotalTripCost: number;
  estimatedCostPerPerson: number;
  isOverBudget: boolean;
  savingSuggestions: string[];
}

export interface PackingItem {
  id: string;
  category: "Documents" | "Clothes" | "Footwear" | "Toiletries" | "Electronics" | "Essentials" | "Activity-specific" | "Optional" | "Creator Equipment" | string;
  item: string;
  reason: string;
  checked: boolean;
}

export interface TripPlan {
  isDestinationSelected: boolean;
  destinationSuggestions?: DestinationSuggestion[];
  tripSummary?: {
    destination: string;
    dates: string;
    travelersCount: number;
    travelerType: string;
    ageGroup: string;
    budget: number;
    interests: string[];
    preferredTransport: string;
    tripPace: string;
    isCreatorMode: boolean;
    imageUrl?: string;
    duration?: number;
  };
  itinerary?: DayItinerary[];
  hotels?: HotelRecommendation[];
  budgetBreakdown?: BudgetBreakdown;
  packingChecklist?: PackingItem[];
}

export interface TripPlanningPrefs {
  departureCity: string;
  destination: string;
  travelDates: string; // or start & end
  numberOfDays: number;
  numberOfTravelers: number;
  travelerType: string; // Solo, Couple, Family, Friends, Senior Citizens
  ageGroup: string; // Children, Teenagers, Adults, Seniors, Mixed
  budget: number; // in INR
  interests: string[];
  preferredTransport: string; // Flight, Train, Car/Bus, Flexible
  tripPace: string; // Relaxed, Moderate, Fast-paced
  isCreatorMode: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}
