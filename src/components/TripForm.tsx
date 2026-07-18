/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Compass, MapPin, Calendar, Users, IndianRupee, Heart, 
  Sparkles, Camera, HelpCircle, ArrowRight, Video, 
  Plane, Train, Car, Shuffle, Activity
} from "lucide-react";
import { TripPlanningPrefs } from "../types";

// List of interests with icons
const INTEREST_OPTIONS = [
  { id: "Nature", label: "🌿 Nature" },
  { id: "Mountains", label: "🏔️ Mountains" },
  { id: "Beaches", label: "🏖️ Beaches" },
  { id: "Adventure", label: "🧗 Adventure" },
  { id: "Religious", label: "🕉️ Religious" },
  { id: "Wildlife", label: "🦁 Wildlife" },
  { id: "Historical", label: "🏰 Historical" },
  { id: "Shopping", label: "🛍️ Shopping" },
  { id: "Food", label: "🍛 Food" },
  { id: "Photography", label: "📸 Photography" },
  { id: "Relaxation", label: "🧘 Relaxation" },
  { id: "Culture", label: "🎭 Culture" }
];

const TRAVELER_TYPES = [
  { value: "Solo", label: "🧍 Solo Explorer" },
  { value: "Couple", label: "💑 Couple" },
  { value: "Family", label: "👪 Family" },
  { value: "Friends", label: "👥 Friends Group" },
  { value: "Senior Citizens", label: "👴 Senior Citizens" }
];

const AGE_GROUPS = [
  { value: "Children", label: "👶 Children" },
  { value: "Teenagers", label: "🎒 Teenagers" },
  { value: "Adults", label: "💼 Adults" },
  { value: "Seniors", label: "👵 Seniors (60+)" },
  { value: "Mixed", label: "🌈 Multi-generation" }
];

const TRANSPORTS = [
  { value: "Flight", label: "✈️ Flight", icon: Plane },
  { value: "Train", label: "🚂 Train", icon: Train },
  { value: "Car/Bus", label: "🚗 Car / Bus", icon: Car },
  { value: "Flexible", label: "🔀 Flexible", icon: Shuffle }
];

const PACES = [
  { value: "Relaxed", label: "🐌 Relaxed", desc: "Easy-going, scenic, low walking" },
  { value: "Moderate", label: "🚶 Moderate", desc: "Balanced blend of sights and rest" },
  { value: "Fast-paced", label: "🏃 Fast-paced", desc: "Maximum sights, energetic days" }
];

const YEARS = ["2026", "2027", "2028"];
const MONTHS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" }
];

interface TripFormProps {
  onSubmit: (prefs: TripPlanningPrefs) => void;
  isSimpleView: boolean;
  initialPrefs?: Partial<TripPlanningPrefs>;
}

export default function TripForm({ onSubmit, isSimpleView, initialPrefs }: TripFormProps) {
  // Form states
  const [departureCity, setDepartureCity] = useState(initialPrefs?.departureCity || "");
  const [destination, setDestination] = useState(initialPrefs?.destination || "");
  const [travelDates, setTravelDates] = useState(initialPrefs?.travelDates || "");
  const [numberOfDays, setNumberOfDays] = useState(initialPrefs?.numberOfDays || 3);
  const [numberOfTravelers, setNumberOfTravelers] = useState(initialPrefs?.numberOfTravelers || 1);
  const [travelerType, setTravelerType] = useState(initialPrefs?.travelerType || "Solo");
  const [ageGroup, setAgeGroup] = useState(initialPrefs?.ageGroup || "Adults");
  const [budget, setBudget] = useState(initialPrefs?.budget || 50000);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(initialPrefs?.interests || []);
  const [preferredTransport, setPreferredTransport] = useState(initialPrefs?.preferredTransport || "Flexible");
  const [tripPace, setTripPace] = useState(initialPrefs?.tripPace || "Moderate");
  const [isCreatorMode, setIsCreatorMode] = useState(initialPrefs?.isCreatorMode || false);

  const [fromYear, setFromYear] = useState("2026");
  const [fromMonth, setFromMonth] = useState("10"); // October
  const [fromDay, setFromDay] = useState("15");
  const [toYear, setToYear] = useState("2026");
  const [toMonth, setToMonth] = useState("10"); // October
  const [toDay, setToDay] = useState("20");
  const [showCalendar, setShowCalendar] = useState(false);

  // Synchronize calendar date parts to travelDates string and numberOfDays automatically
  useEffect(() => {
    const fromDateStr = `${fromYear}-${fromMonth}-${fromDay.padStart(2, "0")}`;
    const toDateStr = `${toYear}-${toMonth}-${toDay.padStart(2, "0")}`;
    const fromDate = new Date(fromDateStr);
    const toDate = new Date(toDateStr);

    if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime())) {
      // If To Date is before From Date, automatically push To Date forward to maintain positive days
      if (toDate < fromDate) {
        const newTo = new Date(fromDate);
        newTo.setDate(fromDate.getDate() + 3);
        setToYear(String(newTo.getFullYear()));
        setToMonth(String(newTo.getMonth() + 1).padStart(2, "0"));
        setToDay(String(newTo.getDate()).padStart(2, "0"));
        return;
      }

      const diffTime = toDate.getTime() - fromDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setNumberOfDays(Math.min(30, Math.max(1, diffDays)));

      // Format a clean, scannable date range string for travelDates
      const fromMonthLabel = MONTHS.find(m => m.value === fromMonth)?.label.substring(0, 3) || "";
      const toMonthLabel = MONTHS.find(m => m.value === toMonth)?.label.substring(0, 3) || "";
      
      const formattedStr = `${fromMonthLabel} ${fromDay}, ${fromYear} - ${toMonthLabel} ${toDay}, ${toYear}`;
      setTravelDates(formattedStr);
    }
  }, [fromYear, fromMonth, fromDay, toYear, toMonth, toDay]);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const toggleInterest = (id: string) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(selectedInterests.filter((item) => item !== id));
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!departureCity.trim()) {
      newErrors.departureCity = "Please enter your departure city.";
    }
    if (!travelDates.trim()) {
      newErrors.travelDates = "Please choose travel dates or a season (e.g., Nov 2026).";
    }
    if (numberOfDays <= 0 || numberOfDays > 30) {
      newErrors.numberOfDays = "Number of days must be between 1 and 30.";
    }
    if (numberOfTravelers <= 0) {
      newErrors.numberOfTravelers = "Please specify at least 1 traveler.";
    }
    if (selectedInterests.length === 0) {
      newErrors.interests = "Please select at least 1 interest.";
    }
    if (budget < 1000) {
      newErrors.budget = "Please set a realistic budget (minimum ₹1,000).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        departureCity,
        destination,
        travelDates,
        numberOfDays,
        numberOfTravelers,
        travelerType,
        ageGroup,
        budget,
        interests: selectedInterests,
        preferredTransport,
        tripPace,
        isCreatorMode
      });
    } else {
      // Scroll to first error
      const firstErrorKey = Object.keys(errors)[0];
      const element = document.getElementById(`form-${firstErrorKey}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  return (
    <motion.div
      layout
      transition={{ duration: 0.5, type: "spring" }}
      className={`relative rounded-3xl p-6 md:p-8 border shadow-sm transition-all duration-500 overflow-hidden ${
        isCreatorMode
          ? "bg-amber-50/70 border-amber-200/80 shadow-md shadow-amber-100/40"
          : "bg-white border-cozy-beige shadow-sm"
      }`}
    >
      {/* Dynamic Themed Accents for Creator Mode */}
      {isCreatorMode && (
        <>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500" />
          <div className="absolute top-4 left-4 text-amber-600/10 pointer-events-none select-none">
            <Camera className="w-24 h-24 transform -rotate-12" />
          </div>
          <div className="absolute bottom-4 right-4 text-orange-600/10 pointer-events-none select-none">
            <Compass className="w-24 h-24 transform rotate-45" />
          </div>
        </>
      )}

      {/* Creator Toggle Switch */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 mb-6 border-b border-dashed border-gray-200">
        <div>
          <h2 className={`font-serif font-bold text-cozy-charcoal ${isSimpleView ? "text-2xl" : "text-xl"}`}>
            Configure Your Trip Preferences
          </h2>
          <p className="text-xs text-gray-500">Customize options below to plan your ideal travel itinerary.</p>
        </div>

        {/* SUBTLE CREATOR TOGGLE */}
        <div 
          id="creator-mode-toggle"
          className="flex items-center gap-3 bg-white/90 border border-gray-200 p-2 rounded-2xl shadow-xs self-end sm:self-auto hover:border-orange-300 transition-colors"
        >
          <span className={`font-medium select-none ${isSimpleView ? "text-base" : "text-sm"} ${isCreatorMode ? "text-orange-600" : "text-gray-500"}`}>
            📸 Are you a Content Creator?
          </span>
          <button
            type="button"
            onClick={() => setIsCreatorMode(!isCreatorMode)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              isCreatorMode ? "bg-orange-500" : "bg-gray-200"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                isCreatorMode ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Row 1: Departure & Optional Destination */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div id="form-departureCity" className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <MapPin className="w-4 h-4 text-sky-500" />
              <span>Where are you leaving from? <span className="text-rose-500">*</span></span>
            </label>
            <input
              type="text"
              placeholder="e.g. Mumbai, India"
              value={departureCity}
              onChange={(e) => setDepartureCity(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-200 bg-white shadow-xs text-cozy-charcoal transition-all ${
                errors.departureCity ? "border-rose-300 focus:ring-rose-100" : "focus:border-sky-400"
              }`}
            />
            {errors.departureCity && <span className="text-rose-500 text-xs mt-1">{errors.departureCity}</span>}
          </div>

          <div className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <Compass className="w-4 h-4 text-orange-500 animate-spin-slow" />
              <span>Where are you going? <span className="text-gray-400 font-normal">(Optional)</span></span>
            </label>
            <input
              type="text"
              placeholder="e.g. Shimla / Srinagar (Leave blank for AI Suggestions)"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-200 focus:border-sky-400 bg-white shadow-xs text-cozy-charcoal transition-all"
            />
            <span className="text-xs text-gray-400 mt-1">If blank, Gemini AI will recommend 3 spectacular locations.</span>
          </div>
        </div>

        {/* Row 2: Dates, Days, Travelers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div id="form-travelDates" className="flex flex-col relative">
            <label className={`font-semibold text-cozy-charcoal mb-2 flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span>Travel Dates / Season <span className="text-rose-500">*</span></span>
            </label>
            <button
              type="button"
              onClick={() => setShowCalendar(!showCalendar)}
              className={`w-full text-left px-4 py-3 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-200 bg-white shadow-xs text-cozy-charcoal transition-all flex items-center justify-between cursor-pointer ${
                errors.travelDates ? "border-rose-300 ring-rose-100" : "hover:border-sky-400"
              }`}
            >
              <span>{travelDates || "Select Travel Dates..."}</span>
              <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
            </button>
            {errors.travelDates && <span className="text-rose-500 text-xs mt-1">{errors.travelDates}</span>}

            {/* Premium Interactive Calendar Dropdown Card */}
            {showCalendar && (
              <div className="absolute top-[76px] left-0 right-0 sm:w-[350px] bg-white border border-cozy-beige rounded-2xl p-4 shadow-lg z-50 space-y-4 animate-in fade-in-50 slide-in-from-top-3 duration-200">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <span className="text-xs font-bold text-sky-700">📅 Choose Date Range</span>
                  <button 
                    type="button"
                    onClick={() => setShowCalendar(false)} 
                    className="text-[10px] bg-sky-50 text-sky-700 px-2 py-1 rounded-md hover:bg-sky-100 font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>

                <div className="space-y-3">
                  {/* From Date Selectors */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block uppercase mb-1">From Date</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <select
                        value={fromMonth}
                        onChange={(e) => setFromMonth(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {MONTHS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      <select
                        value={fromDay}
                        onChange={(e) => setFromDay(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <select
                        value={fromYear}
                        onChange={(e) => setFromYear(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {YEARS.map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* To Date Selectors */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block uppercase mb-1">To Date</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <select
                        value={toMonth}
                        onChange={(e) => setToMonth(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {MONTHS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      <select
                        value={toDay}
                        onChange={(e) => setToDay(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <select
                        value={toYear}
                        onChange={(e) => setToYear(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1.5 focus:outline-hidden focus:border-sky-400 font-semibold text-gray-700"
                      >
                        {YEARS.map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded-xl border border-emerald-100 text-[10px] flex items-center justify-between">
                  <span>Selected Duration:</span>
                  <span className="font-bold">{numberOfDays} Days Trip</span>
                </div>
              </div>
            )}
          </div>

          <div id="form-numberOfDays" className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <Calendar className="w-4 h-4 text-purple-500" />
              <span>Number of Days <span className="text-rose-500">*</span></span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNumberOfDays(Math.max(1, numberOfDays - 1))}
                className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="30"
                value={numberOfDays}
                onChange={(e) => setNumberOfDays(parseInt(e.target.value) || 1)}
                className={`w-16 text-center py-2.5 rounded-xl border border-gray-200 focus:outline-hidden font-semibold ${
                  errors.numberOfDays ? "border-rose-300" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setNumberOfDays(Math.min(30, numberOfDays + 1))}
                className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
            {errors.numberOfDays && <span className="text-rose-500 text-xs mt-1">{errors.numberOfDays}</span>}
          </div>

          <div id="form-numberOfTravelers" className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <Users className="w-4 h-4 text-blue-500" />
              <span>Total Travelers <span className="text-rose-500">*</span></span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNumberOfTravelers(Math.max(1, numberOfTravelers - 1))}
                className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={numberOfTravelers}
                onChange={(e) => setNumberOfTravelers(parseInt(e.target.value) || 1)}
                className={`w-16 text-center py-2.5 rounded-xl border border-gray-200 focus:outline-hidden font-semibold ${
                  errors.numberOfTravelers ? "border-rose-300" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setNumberOfTravelers(numberOfTravelers + 1)}
                className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
            {errors.numberOfTravelers && <span className="text-rose-500 text-xs mt-1">{errors.numberOfTravelers}</span>}
          </div>
        </div>

        {/* Row 3: Traveler Type & Age Group */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              Traveler Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TRAVELER_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setTravelerType(type.value)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                    travelerType === type.value
                      ? "bg-sky-500 border-sky-500 text-white shadow-sm"
                      : "bg-white border-gray-200 text-gray-600 hover:border-sky-200"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              Primary Age Group
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AGE_GROUPS.map((grp) => (
                <button
                  key={grp.value}
                  type="button"
                  onClick={() => setAgeGroup(grp.value)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                    ageGroup === grp.value
                      ? "bg-sky-500 border-sky-500 text-white shadow-sm"
                      : "bg-white border-gray-200 text-gray-600 hover:border-sky-200"
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 4: Budget Input Slider */}
        <div id="form-budget" className="flex flex-col p-5 bg-cozy-cream rounded-2xl border border-cozy-beige">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
            <label className={`font-semibold text-cozy-charcoal flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <IndianRupee className="w-4 h-4 text-orange-500" />
              <span>Trip Budget limit (Indian Rupees ₹) <span className="text-rose-500">*</span></span>
            </label>
            
            {/* Numeric input box for typing manual budget precisely */}
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-sky-700 font-bold text-sm">₹</span>
              <input
                type="number"
                min="5000"
                max="1000000"
                step="5000"
                value={budget}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val)) setBudget(val);
                }}
                className="pl-7 pr-4 py-2 text-sm sm:text-base font-bold text-sky-700 bg-white rounded-xl border border-gray-250 shadow-xs focus:ring-2 focus:ring-sky-200 focus:outline-hidden w-full sm:w-44 text-right"
              />
            </div>
          </div>
          
          <input
            type="range"
            min="5000"
            max="500000"
            step="5000"
            value={budget > 500000 ? 500000 : budget}
            onChange={(e) => setBudget(parseInt(e.target.value))}
            className="w-full accent-sky-600 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          
          <div className="flex justify-between text-[10px] sm:text-xs text-gray-500 mt-2 font-mono">
            <span>₹5,000 (Budget)</span>
            <span>₹1,50,000 (Mid-range)</span>
            <span>₹5,00,000 (Premium Luxury)</span>
          </div>
          {errors.budget && <span className="text-rose-500 text-xs mt-1">{errors.budget}</span>}
        </div>

        {/* Row 5: Interests Chips */}
        <div id="form-interests" className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label className={`font-semibold text-cozy-charcoal flex items-center gap-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Select Your Interests <span className="text-rose-500">*</span></span>
            </label>
            <span className="text-xs text-gray-500">Pick as many as you like</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {INTEREST_OPTIONS.map((interest) => {
              const isSelected = selectedInterests.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all transform hover:scale-102 cursor-pointer ${
                    isSelected
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                      : "bg-white border-gray-200 text-gray-700 hover:border-emerald-300"
                  }`}
                >
                  <span>{interest.label}</span>
                </button>
              );
            })}
          </div>
          {errors.interests && <span className="text-rose-500 text-xs mt-2">{errors.interests}</span>}
        </div>

        {/* Row 6: Transport & Pace */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              Preferred Transportation
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TRANSPORTS.map((t) => {
                const IconComp = t.icon;
                const isSelected = preferredTransport === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setPreferredTransport(t.value)}
                    className={`px-3 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-sky-500 border-sky-500 text-white shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:border-sky-200"
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col">
            <label className={`font-semibold text-cozy-charcoal mb-2 ${isSimpleView ? "text-lg" : "text-sm"}`}>
              Trip Pace
            </label>
            <div className="space-y-2">
              {PACES.map((pace) => {
                const isSelected = tripPace === pace.value;
                return (
                  <button
                    key={pace.value}
                    type="button"
                    onClick={() => setTripPace(pace.value)}
                    className={`w-full px-4 py-2.5 rounded-xl border text-left flex justify-between items-center transition-all cursor-pointer ${
                      isSelected
                        ? "bg-purple-500 border-purple-500 text-white shadow-sm"
                        : "bg-white border-gray-200 text-gray-700 hover:border-purple-200"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{pace.label}</span>
                      <span className={`text-[10px] ${isSelected ? "text-purple-100" : "text-gray-400"}`}>
                        {pace.desc}
                      </span>
                    </div>
                    {isSelected && <Activity className="w-4 h-4 text-white animate-pulse" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-md transition-all cursor-pointer text-white ${
              isCreatorMode
                ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-amber-200"
                : "bg-sky-600 hover:bg-sky-700 shadow-sky-100"
            } ${isSimpleView ? "text-2xl py-5 rounded-3xl" : "text-lg"}`}
          >
            {isCreatorMode ? (
              <>
                <Video className="w-5 h-5 animate-pulse" />
                <span>Plan Master Storyboard & Trip 📸</span>
              </>
            ) : (
              <>
                <Compass className="w-5 h-5 animate-spin-slow" />
                <span>Plan My Ideal Journey ✨</span>
              </>
            )}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
