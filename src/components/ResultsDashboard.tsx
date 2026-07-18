/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TripPlan, DayItinerary, HotelRecommendation, PackingItem, BudgetBreakdown 
} from "../types";
import { 
  Compass, Calendar, Users, IndianRupee, MapPin, 
  Sparkles, Camera, Video, Hotel, Shield, AlertTriangle, 
  CheckSquare, Square, Check, RefreshCw, Eye, EyeOff,
  Plane, Sliders, Map, Clock, ArrowRight, BookOpen,
  Wifi, Star, Laptop, Info, Heart
} from "lucide-react";

interface ResultsDashboardProps {
  tripPlan: TripPlan;
  onEditPrefs: () => void;
  isSimpleView: boolean;
  onUpdateTripPlan: (updatedPlan: TripPlan) => void;
}

export default function ResultsDashboard({ 
  tripPlan, onEditPrefs, isSimpleView, onUpdateTripPlan 
}: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "itinerary" | "hotels" | "budget" | "packing" | "photos">("overview");
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [localChecklist, setLocalChecklist] = useState<PackingItem[]>([]);

  const summary = tripPlan.tripSummary;
  const itinerary = tripPlan.itinerary || [];
  const hotels = tripPlan.hotels || [];
  const budget = tripPlan.budgetBreakdown;
  const isCreatorMode = summary?.isCreatorMode || false;

  // Initialize packing checklist local state when tripPlan changes
  useEffect(() => {
    if (tripPlan.packingChecklist) {
      setLocalChecklist(tripPlan.packingChecklist);
    }
  }, [tripPlan.packingChecklist]);

  // Handle checking items
  const togglePackingItem = (id: string) => {
    const updated = localChecklist.map((item) => {
      if (item.id === id) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    setLocalChecklist(updated);
    onUpdateTripPlan({
      ...tripPlan,
      packingChecklist: updated,
    });
  };

  // Handle adding custom packing item
  const [customItemText, setCustomItemText] = useState("");
  const [customItemCategory, setCustomItemCategory] = useState("Essentials");

  const addCustomPackingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemText.trim()) return;

    const newItem: PackingItem = {
      id: `custom_${Date.now()}`,
      category: customItemCategory,
      item: customItemText.trim(),
      reason: "User added item",
      checked: false,
    };

    const updated = [...localChecklist, newItem];
    setLocalChecklist(updated);
    setCustomItemText("");
    onUpdateTripPlan({
      ...tripPlan,
      packingChecklist: updated,
    });
  };

  // Format currencies beautifully in Indian format (₹)
  const formatINR = (num: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  if (!summary) return null;

  return (
    <div className="space-y-8 my-8 relative">
      {/* Travel Summary Top Banner Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl overflow-hidden border shadow-sm flex flex-col md:flex-row bg-white ${
          isCreatorMode ? "border-amber-200" : "border-cozy-beige"
        }`}
      >
        {/* Banner Image left side */}
        <div className="relative w-full md:w-1/3 min-h-48 bg-gray-100">
          <img
            src={summary.imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"}
            alt={summary.destination}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
          <div className="absolute bottom-6 left-6 text-white space-y-1">
            <span className="bg-sky-500/95 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {summary.tripPace} Pace
            </span>
            <h1 className="text-2xl md:text-3xl font-serif font-bold leading-tight drop-shadow-xs">
              {summary.destination}
            </h1>
            <p className="text-xs text-sky-100 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{summary.dates} ({summary.duration} Days)</span>
            </p>
          </div>
        </div>

        {/* Quick parameters grid right side */}
        <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 bg-cozy-peach rounded-2xl border border-orange-100/30">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Travelers</span>
              <span className="font-semibold text-cozy-charcoal text-sm flex items-center gap-1.5 mt-1">
                <Users className="w-4 h-4 text-sky-500" />
                <span>{summary.travelersCount} ({summary.travelerType})</span>
              </span>
            </div>

            <div className="p-3 bg-cozy-sky rounded-2xl border border-sky-100/30">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Age Profile</span>
              <span className="font-semibold text-cozy-charcoal text-sm flex items-center gap-1.5 mt-1">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-100" />
                <span>{summary.ageGroup}</span>
              </span>
            </div>

            <div className="p-3 bg-cozy-sage rounded-2xl border border-emerald-100/30">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Preferred Transport</span>
              <span className="font-semibold text-cozy-charcoal text-sm flex items-center gap-1.5 mt-1">
                <Plane className="w-4 h-4 text-emerald-600" />
                <span>{summary.preferredTransport}</span>
              </span>
            </div>

            <div className={`p-3 rounded-2xl border ${isCreatorMode ? "bg-amber-100/40 border-amber-200" : "bg-cozy-lavender border-purple-100/30"}`}>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Creator Mode</span>
              <span className={`font-semibold text-sm flex items-center gap-1.5 mt-1 ${isCreatorMode ? "text-orange-600" : "text-purple-600"}`}>
                <Camera className="w-4 h-4 animate-pulse" />
                <span>{isCreatorMode ? "ON 📸" : "OFF"}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2.5 rounded-full text-orange-600">
                <IndianRupee className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Your Spending Budget Limit</span>
                <span className="text-base font-bold text-cozy-charcoal block">
                  {formatINR(summary.budget)}
                </span>
              </div>
            </div>

            <button
              onClick={onEditPrefs}
              className="flex items-center gap-2 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold py-2.5 px-4 rounded-xl border border-sky-100 transition-colors cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Modify Trip Preferences</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto pb-2 gap-2 border-b border-gray-200/60 no-scrollbar">
        {[
          { id: "overview", label: "✨ Overview", color: "sky" },
          { id: "itinerary", label: "🗺️ Day Itinerary", color: "sky" },
          { id: "hotels", label: "🏨 Cozy Hotels", color: "sky" },
          { id: "budget", label: "💰 Budget Estimator", color: "orange" },
          { id: "packing", label: "🎒 Packing List", color: "emerald" },
          { id: "photos", label: "🖼️ Photos Gallery", color: "purple" }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`whitespace-nowrap px-5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-cozy-charcoal text-white shadow-sm scale-102"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-cozy-beige"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panels with Animations */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="min-h-96"
        >
          {/* TABS 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Left description column */}
              <div className="md:col-span-2 space-y-6">
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-cozy-beige shadow-xs space-y-4">
                  <h3 className="font-serif font-bold text-xl text-cozy-charcoal flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                    <span>Travel Summary & Recommendations</span>
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                    Welcome to your personalized travel portal for <span className="font-semibold text-sky-700">{summary.destination}</span>! We have structured this journey around a <span className="font-semibold text-cozy-charcoal">{summary.tripPace}</span> pace. This pacing was designed explicitly based on your traveler type (<span className="font-semibold">{summary.travelerType}</span>) to ensure smooth operations and maximum comfort for all ages.
                  </p>
                  
                  <div className="bg-cozy-peach/50 p-4 rounded-2xl border border-orange-100 text-xs text-orange-800 space-y-1.5">
                    <span className="font-bold uppercase tracking-wider block">🎯 Your Selected Core Interests:</span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {summary.interests.map((it) => (
                        <span key={it} className="bg-white text-orange-700 px-3 py-1 rounded-full border border-orange-200 font-semibold">
                          {it}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Important age group tip box */}
                <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 text-emerald-900 space-y-3">
                  <h4 className="font-bold flex items-center gap-2 text-sm text-emerald-800">
                    <Shield className="w-5 h-5 text-emerald-600" />
                    <span>Elderly, Family, & Kids Suitability Insights</span>
                  </h4>
                  <p className="text-xs leading-relaxed text-emerald-700">
                    Our AI has thoroughly audited this plan for comfort and safety. It lists entry fees, washroom availabilities, nearby food suggestions, and wheelchair or stairs access flags where appropriate. Ensure children and elderly members carry sufficient hydration.
                  </p>
                </div>
              </div>

              {/* Right side: quick stats cards */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-cozy-beige shadow-xs text-center space-y-4">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Estimated Cost Summary</span>
                  <div className="space-y-1">
                    <span className="text-3xl font-bold text-sky-700 block">
                      {budget ? formatINR(budget.estimatedTotalTripCost) : "₹--"}
                    </span>
                    <span className="text-xs text-gray-500">Estimated Total Cost</span>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex justify-between text-xs text-gray-600">
                    <span>Cost Per Person:</span>
                    <span className="font-bold text-sky-800">
                      {budget ? formatINR(budget.estimatedCostPerPerson) : "₹--"}
                    </span>
                  </div>
                  {budget?.isOverBudget && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-[11px] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Heads up! This estimation is slightly over your ₹{formatINR(summary.budget)} budget. See budget tab for saving tips.</span>
                    </div>
                  )}
                </div>

                <div className="bg-sky-500 text-white p-6 rounded-3xl relative overflow-hidden shadow-xs space-y-2">
                  <div className="absolute -right-6 -bottom-6 text-white/10">
                    <Compass className="w-24 h-24" />
                  </div>
                  <h4 className="font-bold text-sm">Need any adjustments?</h4>
                  <p className="text-xs leading-relaxed text-sky-100">
                    Ask our AI Assistant in the chat box on the right! You can ask things like "Make Day 2 less busy", "Reduce budget", or "Suggest budget hotels".
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TABS 2: ITINERARY */}
          {activeTab === "itinerary" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Day selector sidebar */}
              <div className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
                {itinerary.map((day, idx) => (
                  <button
                    key={day.day}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`w-full text-left p-4 rounded-2xl border font-semibold transition-all flex items-center justify-between shrink-0 cursor-pointer ${
                      activeDayIndex === idx
                        ? "bg-sky-600 border-sky-600 text-white shadow-sm translate-x-1"
                        : "bg-white border-cozy-beige text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-wider opacity-80">Day {day.day}</span>
                      <span className="text-sm font-bold truncate max-w-[150px] lg:max-w-full">{day.theme}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 hidden lg:block" />
                  </button>
                ))}
              </div>

              {/* Day details content pane */}
              <div className="lg:col-span-9 space-y-8">
                {itinerary[activeDayIndex] && (() => {
                  const day = itinerary[activeDayIndex];
                  return (
                    <div className="space-y-6">
                      {/* Day Header */}
                      <div className="bg-white p-6 rounded-3xl border border-cozy-beige shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <span className="text-xs font-bold text-sky-600 uppercase tracking-wider block">Day {day.day} Theme</span>
                          <h3 className="text-xl font-serif font-bold text-cozy-charcoal">{day.theme}</h3>
                        </div>
                        <div className="text-xs font-mono bg-cozy-sky px-4 py-2 rounded-full border border-sky-100 text-sky-800">
                          ⏱️ Total Transit: {day.estimatedTravelTime}
                        </div>
                      </div>

                      {/* Activities sequence (Morning, Afternoon, Evening, Night) */}
                      <div className="space-y-6">
                        {(["morning", "afternoon", "evening", "night"] as const).map((timeOfDay) => {
                          const act = day[timeOfDay];
                          if (!act || !act.title) return null;

                          return (
                            <div 
                              key={timeOfDay} 
                              className={`bg-white rounded-3xl border border-cozy-beige overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row`}
                            >
                              {/* Activity Image */}
                              <div className="relative w-full sm:w-1/3 h-48 sm:h-auto min-h-[160px] bg-gray-100 shrink-0">
                                <img
                                  src={act.imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80"}
                                  alt={act.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                  {timeOfDay}
                                </div>
                              </div>

                              {/* Activity Info */}
                              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                  <div className="flex justify-between items-start gap-2">
                                    <h4 className="text-base font-bold text-cozy-charcoal font-serif">{act.title}</h4>
                                    {act.rating && (
                                      <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg shrink-0">
                                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                        <span>{act.rating}</span>
                                      </span>
                                    )}
                                  </div>
                                  
                                  <p className="text-xs text-gray-600 leading-relaxed">{act.description}</p>
                                  
                                  <p className="text-xs text-gray-500 flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                    <span>{act.address}</span>
                                  </p>
                                </div>

                                {/* Standard parameters bento grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-gray-100 text-[10px] text-gray-500 font-medium">
                                  <div>
                                    <span className="text-gray-400 block font-semibold">Suggested Stay</span>
                                    <span className="text-cozy-charcoal font-bold flex items-center gap-1 mt-0.5 break-words">
                                      <Clock className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                      {act.duration}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-semibold">Approx. Fee</span>
                                    <span className="text-cozy-charcoal font-bold flex items-center mt-0.5 break-words">
                                      {act.fee === 0 ? "Free Entry" : `₹${act.fee}`}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-semibold">🚻 Washrooms</span>
                                    <span className="text-cozy-charcoal font-bold mt-0.5 block break-words">{act.washroom}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-semibold">🚗 Parking</span>
                                    <span className="text-cozy-charcoal font-bold mt-0.5 block break-words">{act.parking}</span>
                                  </div>
                                </div>

                                {/* Custom Time Plan and Open/Close Hours Green Banner */}
                                {(act.timeSlot || act.openingHours) && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-emerald-50 border border-emerald-100/55 rounded-2xl text-[11px] text-emerald-800">
                                    {act.timeSlot && (
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold">⏰ Scheduled:</span>
                                        <span className="font-semibold bg-white/70 px-2 py-0.5 rounded-lg text-emerald-900 border border-emerald-100">{act.timeSlot}</span>
                                      </div>
                                    )}
                                    {act.openingHours && (
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold">🚪 Open/Close:</span>
                                        <span className="font-semibold bg-white/70 px-2 py-0.5 rounded-lg text-emerald-900 border border-emerald-100">{act.openingHours}</span>
                                      </div>
                                    )}
                                  </div>
                                )}

                                <div className="text-[11px] bg-cozy-cream p-3 rounded-xl border border-gray-100 flex flex-wrap items-center gap-1.5 text-gray-600">
                                  <span className="font-bold text-[9px] uppercase text-sky-600 shrink-0">🍛 Nearby Food:</span>
                                  <span className="break-words whitespace-normal flex-1">{act.nearbyFood}</span>
                                </div>

                                {/* IF CREATOR MODE: Creator Insights Box */}
                                {isCreatorMode && act.creatorSpecific && (
                                  <div className="bg-amber-50/60 border border-amber-200/80 p-4 rounded-2xl text-xs space-y-3 mt-4 relative">
                                    <div className="flex items-center justify-between text-orange-800 font-bold border-b border-amber-200/50 pb-1.5">
                                      <span className="flex items-center gap-1">
                                        <Camera className="w-4 h-4" />
                                        <span>Content Creator Blueprint</span>
                                      </span>
                                      <span className="text-[10px] bg-orange-100 px-2 py-0.5 rounded-full uppercase">
                                        {act.creatorSpecific.contentDifficulty} Difficulty
                                      </span>
                                    </div>

                                    {/* Photography details */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700">
                                      <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-amber-800 uppercase block">📸 Top Angles</span>
                                        <ul className="space-y-0.5 pl-1 list-disc list-inside">
                                          {act.creatorSpecific.photoSpots.selfie && (
                                            <li><span className="font-semibold">Selfie:</span> {act.creatorSpecific.photoSpots.selfie}</li>
                                          )}
                                          {act.creatorSpecific.photoSpots.landscape && (
                                            <li><span className="font-semibold">Landscape:</span> {act.creatorSpecific.photoSpots.landscape}</li>
                                          )}
                                          {act.creatorSpecific.photoSpots.hiddenAngle && (
                                            <li><span className="font-semibold">Hidden perspective:</span> {act.creatorSpecific.photoSpots.hiddenAngle}</li>
                                          )}
                                        </ul>
                                      </div>

                                      <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-amber-800 uppercase block">💡 Best Lighting & Hour</span>
                                        <div className="bg-white/80 p-1.5 rounded-lg border border-amber-100">
                                          <span className="font-semibold">{act.creatorSpecific.bestLighting}</span> ({act.creatorSpecific.bestTime})
                                        </div>
                                      </div>
                                    </div>

                                    {/* Camera & Drone Permits */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-dashed border-amber-200 text-[10px] font-medium text-gray-600">
                                      <div>
                                        <span className="text-gray-400 block font-semibold">Video allowed?</span>
                                        <span className="font-bold text-amber-900">{act.creatorSpecific.videographyAllowed}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-400 block font-semibold">Pro Cam allowed?</span>
                                        <span className="font-bold text-amber-900">{act.creatorSpecific.proCameraAllowed}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-400 block font-semibold">Tripod allowed?</span>
                                        <span className="font-bold text-amber-900">{act.creatorSpecific.tripodAllowed}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-400 block font-semibold">🚁 Drone zone</span>
                                        <span className="font-bold text-amber-900 flex items-center gap-0.5">
                                          <span>{act.creatorSpecific.droneInfo}</span>
                                        </span>
                                      </div>
                                    </div>

                                    {/* Viral spots & time */}
                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">🔥 Viral Points:</span>
                                      {act.creatorSpecific.viralSpots.map((spot, i) => (
                                        <span key={i} className="bg-orange-100/50 text-orange-800 px-2 py-0.5 rounded-full border border-orange-200/50 font-semibold text-[10px]">
                                          📍 {spot}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Day summary footer tips */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Food suggestions and transport footer card */}
                        <div className="bg-white p-5 rounded-3xl border border-cozy-beige shadow-xs space-y-3">
                          <h4 className="font-bold text-sm text-cozy-charcoal border-b border-gray-100 pb-2 flex items-center gap-1.5">
                            🍛 Culinary Dish Recommendations
                          </h4>
                          <ul className="space-y-1.5">
                            {day.foodSuggestions.map((dish, i) => (
                              <li key={i} className="text-xs text-gray-600 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                                <span>{dish}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Travel tips card */}
                        <div className="bg-white p-5 rounded-3xl border border-cozy-beige shadow-xs space-y-3">
                          <h4 className="font-bold text-sm text-cozy-charcoal border-b border-gray-100 pb-2 flex items-center gap-1.5">
                            💡 Essential Travel Tips
                          </h4>
                          <ul className="space-y-1.5">
                            {day.travelTips.map((tip, i) => (
                              <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* IF CREATOR MODE: Social Media Tips */}
                      {isCreatorMode && day.creatorDaySocialTips && (
                        <div className="bg-gradient-to-r from-amber-50 to-orange-50/70 p-6 rounded-3xl border border-amber-200 shadow-xs space-y-4">
                          <h4 className="font-bold font-serif text-base text-orange-900 flex items-center gap-2 border-b border-amber-200/60 pb-2">
                            <Video className="w-5 h-5 text-orange-600 animate-pulse" />
                            <span>Day {day.day} Social Media & Storyboard Strategy</span>
                          </h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] font-bold text-orange-800 uppercase block tracking-wider mb-1">🎬 Reels / Shorts Concepts</span>
                                <ul className="space-y-1.5 pl-1 text-xs text-gray-700">
                                  {day.creatorDaySocialTips.reelIdeas.map((idea, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="text-orange-500">🎥</span>
                                      <span>{idea}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div>
                                <span className="text-[10px] font-bold text-orange-800 uppercase block tracking-wider mb-1">📹 YouTube Vlog Segments</span>
                                <ul className="space-y-1.5 pl-1 text-xs text-gray-700">
                                  {day.creatorDaySocialTips.youtubeVlogIdeas.map((idea, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="text-amber-600">📺</span>
                                      <span>{idea}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] font-bold text-orange-800 uppercase block tracking-wider mb-1">📽️ Cinematic B-Roll & Transitions</span>
                                <ul className="space-y-1.5 pl-1 text-xs text-gray-700">
                                  {day.creatorDaySocialTips.cinematicShots.map((shot, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="text-orange-500">✨</span>
                                      <span>{shot}</span>
                                    </li>
                                  ))}
                                  {day.creatorDaySocialTips.transitionIdeas.map((tran, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="text-purple-500">➡️</span>
                                      <span><span className="font-semibold">Transition:</span> {tran}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div>
                                <span className="text-[10px] font-bold text-orange-800 uppercase block tracking-wider mb-1">🛠️ Critical Equipment Warnings</span>
                                <ul className="space-y-1.5 pl-1 text-xs text-gray-600">
                                  {day.creatorDaySocialTips.creatorNotes.map((note, i) => (
                                    <li key={i} className="flex items-start gap-1.5 bg-white/70 p-2 rounded-xl border border-amber-200/50">
                                      <span className="text-amber-500">⚠️</span>
                                      <span>{note}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TABS 3: HOTELS */}
          {activeTab === "hotels" && (
            <div className="space-y-6">
              <div className="text-center max-w-xl mx-auto mb-6">
                <span className="text-xs font-bold text-sky-600 uppercase tracking-wider block">Nearby Recommendations</span>
                <h3 className="text-xl font-serif font-bold text-cozy-charcoal">Curated Accommodations</h3>
                <p className="text-gray-500 text-xs mt-1">Recommended stays vetted for proximity, security, and elderly or child convenience.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {hotels.map((hotel) => (
                  <div 
                    key={hotel.name}
                    className="bg-white rounded-3xl overflow-hidden border border-cozy-beige shadow-xs hover:shadow-md transition-all flex flex-col justify-between group h-full"
                  >
                    <div>
                      {/* Hotel Image with Referrer Policy */}
                      <div className="relative h-44 overflow-hidden bg-gray-100">
                        <img
                          src={hotel.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80"}
                          alt={hotel.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        />
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-xl text-xs font-bold text-sky-700 shadow-sm border border-sky-100">
                          {formatINR(hotel.pricePerNight)}/night
                        </div>
                      </div>

                      {/* Info details */}
                      <div className="p-5 space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h4 className="font-serif font-bold text-base text-cozy-charcoal">{hotel.name}</h4>
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{hotel.area} ({hotel.distance})</span>
                          </div>
                          {hotel.rating && (
                            <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-lg">
                              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              <span>{hotel.rating}</span>
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-600 leading-relaxed italic">
                          " {hotel.whyRecommended} "
                        </p>

                        <div className="pt-2 border-t border-gray-100">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Hotel Amenities:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {hotel.facilities.map((fac) => (
                              <span key={fac} className="bg-cozy-peach text-gray-700 text-[10px] font-medium px-2 py-0.5 rounded-lg border border-gray-200/50">
                                {fac}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* IF CREATOR MODE: Hotel Workspaces & Views */}
                    {isCreatorMode && hotel.creatorFeatures && (
                      <div className="bg-amber-50/50 border-t border-amber-200 p-4 rounded-b-3xl text-xs space-y-2">
                        <span className="text-[10px] font-bold text-orange-800 uppercase block tracking-wider">🎬 Creator Comforts & Framing</span>
                        <ul className="space-y-1 text-[11px] text-gray-700">
                          {hotel.creatorFeatures.rooftopView && (
                            <li>🌅 <span className="font-semibold">Rooftop View:</span> {hotel.creatorFeatures.rooftopView}</li>
                          )}
                          {hotel.creatorFeatures.scenicBalcony && (
                            <li>🏞️ <span className="font-semibold">Scenic Balcony:</span> {hotel.creatorFeatures.scenicBalcony}</li>
                          )}
                          {hotel.creatorFeatures.photographyInteriors && (
                            <li>📸 <span className="font-semibold">Interiors Style:</span> {hotel.creatorFeatures.photographyInteriors}</li>
                          )}
                          {hotel.creatorFeatures.workspace && (
                            <li>💻 <span className="font-semibold">Editing Desk:</span> {hotel.creatorFeatures.workspace}</li>
                          )}
                        </ul>
                        <div className="flex items-center gap-3 pt-1 border-t border-amber-200/40 text-[10px] text-orange-900 font-bold">
                          <span className="flex items-center gap-1">
                            <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{hotel.creatorFeatures.fastWifi ? "Fast Wi-Fi" : "Standard Wi-Fi"}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Laptop className="w-3.5 h-3.5 text-orange-600" />
                            <span>{hotel.creatorFeatures.quietForEditing ? "Editing Quiet Zone" : "Standard Noise"}</span>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TABS 4: BUDGET ESTIMATOR */}
          {activeTab === "budget" && budget && (
            <div className="space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-cozy-beige shadow-xs">
                <h3 className="font-serif font-bold text-xl text-cozy-charcoal flex items-center gap-2 mb-4">
                  <IndianRupee className="w-5 h-5 text-orange-500" />
                  <span>Comprehensive Trip Budget (Indian Rupees ₹)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* cost breakdown lists */}
                  <div className="md:col-span-2 space-y-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Itemized Estimates</span>
                    
                    <div className="space-y-3.5">
                      {[
                        { label: "🚂 Long-Distance Transportation", val: budget.transportation, color: "bg-sky-500" },
                        { label: "🚗 Local Transport / Cabs / Metros", val: budget.localTransport, color: "bg-blue-400" },
                        { label: "🏨 Hotel Accommodations", val: budget.accommodation, color: "bg-emerald-500" },
                        { label: "🍛 local Food & Dining", val: budget.food, color: "bg-orange-500" },
                        { label: "🎟 Entry Fees & Monument Tickets", val: budget.sightseeing, color: "bg-purple-500" },
                        { label: "🧗 Activities / Boat Rides / safaris", val: budget.activities, color: "bg-amber-500" },
                        { label: "🛍 Shopping & Souvenirs", val: budget.shopping, color: "bg-rose-400" },
                        { label: "🩹 Emergency Health / Backup Buffer", val: budget.emergencyBuffer, color: "bg-gray-400" }
                      ].map((item) => {
                        const pct = Math.min(100, (item.val / budget.estimatedTotalTripCost) * 100);
                        return (
                          <div key={item.label} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-gray-700">
                              <span>{item.label}</span>
                              <span className="font-mono font-bold text-cozy-charcoal">{formatINR(item.val)}</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                              <div className={`${item.color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* total cost comparing card */}
                  <div className="bg-cozy-cream p-6 rounded-2xl border border-gray-100 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Financial Summary</span>
                      
                      <div className="space-y-1">
                        <span className="text-xs text-gray-500 block">Total Estimated Cost:</span>
                        <span className="text-3xl font-bold text-sky-700 block">{formatINR(budget.estimatedTotalTripCost)}</span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-xs text-gray-500 block">Cost Per Person ({summary.travelersCount} pax):</span>
                        <span className="text-xl font-bold text-sky-900 block">{formatINR(budget.estimatedCostPerPerson)}</span>
                      </div>

                      <div className="border-t border-gray-200/60 pt-3">
                        <span className="text-xs text-gray-500 block">Your Budget Ceiling:</span>
                        <span className="text-base font-bold text-cozy-charcoal block">{formatINR(summary.budget)}</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-4">
                      {budget.isOverBudget ? (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs space-y-1.5">
                          <span className="font-bold flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                            <span>Over Budget Limit!</span>
                          </span>
                          <p className="leading-relaxed">This estimation exceeds your budget ceiling by {formatINR(budget.estimatedTotalTripCost - summary.budget)}.</p>
                        </div>
                      ) : (
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs space-y-1.5">
                          <span className="font-bold flex items-center gap-1">
                            <CheckSquare className="w-4 h-4 text-emerald-600" />
                            <span>Under Budget Limit!</span>
                          </span>
                          <p className="leading-relaxed">Awesome! This leaves an estimated buffer of {formatINR(summary.budget - budget.estimatedTotalTripCost)} in savings.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Cost Saving Alternatives */}
                {budget.savingSuggestions.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-dashed border-gray-200">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">AI Budget-Saving Suggestions</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {budget.savingSuggestions.map((sug, i) => (
                        <div key={i} className="bg-sky-50/50 p-3 rounded-xl border border-sky-100 text-xs text-sky-800 flex items-start gap-2">
                          <span className="bg-sky-200 text-sky-800 text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold shrink-0 mt-0.5">{i+1}</span>
                          <p className="leading-relaxed">{sug}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TABS 5: PACKING CHECKLIST */}
          {activeTab === "packing" && (
            <div className="space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-cozy-beige shadow-xs">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-cozy-charcoal flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                      <span>Smart Packing Checklist</span>
                    </h3>
                    <p className="text-gray-500 text-xs mt-1">Check off items as you pack your bags. Items are organized by category.</p>
                  </div>

                  {/* Checklist summary meter */}
                  <div className="bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100 text-emerald-800 text-xs font-bold font-mono">
                    🎒 Packed: {localChecklist.filter(item => item.checked).length} / {localChecklist.length} Items
                  </div>
                </div>

                {/* Category groupings */}
                {(() => {
                  const grouped: { [key: string]: PackingItem[] } = {};
                  localChecklist.forEach((item) => {
                    const cat = item.category || "Essentials";
                    if (!grouped[cat]) grouped[cat] = [];
                    grouped[cat].push(item);
                  });

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {Object.keys(grouped).map((categoryName) => (
                        <div key={categoryName} className="space-y-3 bg-cozy-cream p-5 rounded-2xl border border-gray-100">
                          <h4 className="text-xs font-bold text-sky-700 uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center justify-between">
                            <span>📦 {categoryName}</span>
                            <span className="text-[10px] bg-white px-2 py-0.5 rounded-lg border border-gray-200 font-mono text-gray-500 font-bold">
                              {grouped[categoryName].filter(item => item.checked).length} / {grouped[categoryName].length} packed
                            </span>
                          </h4>

                          <div className="space-y-2">
                            {grouped[categoryName].map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => togglePackingItem(item.id)}
                                className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer bg-white ${
                                  item.checked
                                    ? "border-emerald-200 bg-emerald-50/10 text-gray-400"
                                    : "border-gray-200 hover:border-sky-300 text-cozy-charcoal"
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {item.checked ? (
                                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                                  ) : (
                                    <Square className="w-4 h-4 text-gray-300" />
                                  )}
                                </span>
                                <div className="space-y-0.5">
                                  <span className={`text-xs font-bold block ${item.checked ? "line-through text-gray-400" : ""}`}>
                                    {item.item}
                                  </span>
                                  <span className="text-[10px] text-gray-400 block font-medium">
                                    Why: {item.reason}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}

                      {/* Add Custom Packing Item Box */}
                      <div className="bg-cozy-peach/40 p-5 rounded-2xl border border-orange-100 space-y-3">
                        <h4 className="text-xs font-bold text-orange-800 uppercase tracking-wider flex items-center gap-1">
                          <span>➕ Add Custom Item</span>
                        </h4>
                        <form onSubmit={addCustomPackingItem} className="space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="e.g. Extra mosquito coil, warm socks"
                              value={customItemText}
                              onChange={(e) => setCustomItemText(e.target.value)}
                              className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:outline-hidden focus:border-orange-400"
                            />
                            <select
                              value={customItemCategory}
                              onChange={(e) => setCustomItemCategory(e.target.value)}
                              className="px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white text-cozy-charcoal"
                            >
                              <option value="Essentials">Essentials</option>
                              <option value="Documents">Documents</option>
                              <option value="Clothes">Clothes</option>
                              <option value="Footwear">Footwear</option>
                              <option value="Toiletries">Toiletries</option>
                              <option value="Electronics">Electronics</option>
                              <option value="Creator Equipment">Creator Equipment</option>
                              <option value="Optional">Optional</option>
                            </select>
                          </div>
                          <button
                            type="submit"
                            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                          >
                            Add To My Checklist
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TABS 6: PHOTOS GALLERY */}
          {activeTab === "photos" && (
            <div className="space-y-6">
              <div className="text-center max-w-xl mx-auto mb-6">
                <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">Visual Inspirations</span>
                <h3 className="text-xl font-serif font-bold text-cozy-charcoal">Travel Magazine Gallery</h3>
                <p className="text-gray-500 text-xs mt-1">Scenic views from your selected destination and major attractions to get you inspired.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {/* Collect all images from summary, itinerary, and hotels */}
                {(() => {
                  const galleryImages: { src: string, title: string }[] = [];
                  if (summary.imageUrl) {
                    galleryImages.push({ src: summary.imageUrl, title: summary.destination });
                  }
                  itinerary.forEach((day) => {
                    ["morning", "afternoon", "evening", "night"].forEach((timeOfDay) => {
                      const act = (day as any)[timeOfDay];
                      if (act && act.imageUrl) {
                        galleryImages.push({ src: act.imageUrl, title: act.title });
                      }
                    });
                  });
                  hotels.forEach((hotel) => {
                    if (hotel.imageUrl) {
                      galleryImages.push({ src: hotel.imageUrl, title: hotel.name });
                    }
                  });

                  // Unique images by src
                  const seen = new Set();
                  const uniques = galleryImages.filter((img) => {
                    const dup = seen.has(img.src);
                    seen.add(img.src);
                    return !dup;
                  });

                  return uniques.map((img, i) => (
                    <div 
                      key={i} 
                      className="group relative rounded-2xl overflow-hidden aspect-video bg-gray-100 border border-cozy-beige shadow-xs hover:shadow-md transition-all h-40"
                    >
                      <img
                        src={img.src}
                        alt={img.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3" />
                      <div className="absolute bottom-2 left-2 right-2 text-white text-[10px] font-semibold drop-shadow-xs truncate opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {img.title}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
