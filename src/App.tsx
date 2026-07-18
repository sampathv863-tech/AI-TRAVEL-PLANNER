/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TripPlan, TripPlanningPrefs 
} from "./types";
import HomeHero from "./components/HomeHero";
import TripForm from "./components/TripForm";
import SuggestedDestinations from "./components/SuggestedDestinations";
import ResultsDashboard from "./components/ResultsDashboard";
import ChatAssistant from "./components/ChatAssistant";
import LoadingScreen from "./components/LoadingScreen";
import { 
  Compass, Eye, EyeOff, Sparkles, Map, Heart, AlertCircle,
  Undo2, RefreshCw, Calendar, Users, Moon, Sun, Accessibility
} from "lucide-react";

export default function App() {
  const [isPlanning, setIsPlanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [lastPrefs, setLastPrefs] = useState<Partial<TripPlanningPrefs> | null>(null);
  const [isSimpleView, setIsSimpleView] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Load planned trip from local storage if available
  useEffect(() => {
    const savedPlan = localStorage.getItem("cozy_trip_plan");
    const savedPrefs = localStorage.getItem("cozy_trip_prefs");
    const savedSimpleView = localStorage.getItem("cozy_simple_view");

    if (savedPlan) {
      try {
        setTripPlan(JSON.parse(savedPlan));
        setIsPlanning(true);
      } catch (e) {
        console.error("Stale travel plan in local storage.");
      }
    }
    if (savedPrefs) {
      try {
        setLastPrefs(JSON.parse(savedPrefs));
      } catch (e) {}
    }
    if (savedSimpleView === "true") {
      setIsSimpleView(true);
    }
  }, []);

  // Save changes to local storage when tripPlan updates
  const handleUpdateTripPlan = (newPlan: TripPlan) => {
    setTripPlan(newPlan);
    localStorage.setItem("cozy_trip_plan", JSON.stringify(newPlan));
  };

  const toggleSimpleView = () => {
    const nextVal = !isSimpleView;
    setIsSimpleView(nextVal);
    localStorage.setItem("cozy_simple_view", String(nextVal));
  };

  const handleStartPlanning = () => {
    setIsPlanning(true);
  };

  // Main generator trigger
  const handleGenerateTrip = async (prefs: TripPlanningPrefs) => {
    setIsLoading(true);
    setErrorText("");
    setLastPrefs(prefs);
    localStorage.setItem("cozy_trip_prefs", JSON.stringify(prefs));

    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });

      if (!response.ok) {
        throw new Error("Unable to plan trip. Please check your Gemini API configuration.");
      }

      const data = await response.json();
      setTripPlan(data);
      localStorage.setItem("cozy_trip_plan", JSON.stringify(data));
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to establish communication with travel assistant.");
    } finally {
      setIsLoading(false);
    }
  };

  // Selecting recommended destination and immediately planning
  const handleSelectSuggestedDestination = async (destName: string) => {
    if (!lastPrefs) return;
    const updatedPrefs = { ...lastPrefs, destination: destName } as TripPlanningPrefs;
    await handleGenerateTrip(updatedPrefs);
  };

  // Reset current trip to plan another
  const handleStartOver = () => {
    setTripPlan(null);
    localStorage.removeItem("cozy_trip_plan");
    setIsPlanning(true);
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between ${isSimpleView ? "simple-view-active" : ""}`}>
      
      {/* HEADER BANNER */}
      <header className="bg-white sticky top-0 z-40 border-b border-[#E8E6E1] px-6 md:px-10 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo Title */}
          <div 
            onClick={() => {
              setIsPlanning(false);
              setTripPlan(null);
            }} 
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-10 h-10 bg-[#FF9A8B] rounded-xl flex items-center justify-center text-white shadow-sm shadow-[#FF9A8B]/25">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#2D2D2D] leading-none flex items-center gap-1.5">
                <span>AI Travel Planner</span>
                <span className="bg-[#FFEDEB] text-[#FF9A8B] text-[9px] font-bold px-2 py-0.5 rounded-full font-mono">3.5 Flash</span>
              </h1>
              <p className="text-[11px] text-[#8E8E8E] font-medium mt-1">Your Journey, Planned Just for You</p>
            </div>
          </div>

          {/* Navigation Links (Responsive) */}
          <nav className="flex items-center gap-6 md:gap-8 my-2 sm:my-0">
            <button 
              onClick={() => {
                setIsPlanning(false);
                setTripPlan(null);
              }}
              className={`text-sm font-bold pb-1 cursor-pointer transition-all ${
                !isPlanning 
                  ? "text-[#FF9A8B] border-b-2 border-[#FF9A8B]" 
                  : "text-[#8E8E8E] hover:text-[#2D2D2D]"
              }`}
            >
              Home
            </button>
            <button 
              onClick={() => {
                if (!isPlanning) setIsPlanning(true);
              }}
              className={`text-sm font-bold pb-1 cursor-pointer transition-all ${
                isPlanning && !tripPlan
                  ? "text-[#FF9A8B] border-b-2 border-[#FF9A8B]" 
                  : "text-[#8E8E8E] hover:text-[#2D2D2D]"
              }`}
            >
              Plan Trip
            </button>
            {tripPlan && (
              <span className="text-xs text-[#E8E6E1]">|</span>
            )}
            {tripPlan && (
              <span className="text-sm font-bold text-[#FF9A8B] bg-[#FFEDEB] px-3 py-1 rounded-full border border-[#FFD9D4] flex items-center gap-1">
                ✨ Live Plan
              </span>
            )}
          </nav>

          {/* Simple View Accessibility Toggle & Mode Indicator */}
          <div className="flex items-center gap-3">
            {/* Creator Mode Badge */}
            {lastPrefs?.isCreatorMode && (
              <div className="hidden md:flex items-center gap-2 bg-[#F5F2ED] px-3 py-1.5 rounded-full border border-[#E8E6E1]">
                <span className="text-[10px] font-bold text-[#6D6D6D] uppercase tracking-wider">📸 Creator Mode</span>
              </div>
            )}
            
            <button
              onClick={toggleSimpleView}
              className={`flex items-center gap-1.5 font-bold py-2 px-3.5 rounded-xl border text-xs transition-all cursor-pointer select-none ${
                isSimpleView
                  ? "bg-[#4A966F] border-[#4A966F] text-white shadow-xs"
                  : "bg-white hover:bg-gray-50 border-[#E8E6E1] text-[#3D3D3D]"
              }`}
            >
              <Accessibility className="w-4 h-4" />
              <span>{isSimpleView ? "Simple View (Active)" : "Elderly Mode"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* LOADING SCREEN */}
      {isLoading && <LoadingScreen isCreatorMode={lastPrefs?.isCreatorMode || false} />}

      {/* MAIN VIEWPORT */}
      <main className="max-w-7xl mx-auto w-full px-6 py-8 flex-1">
        <AnimatePresence mode="wait">
          {!isPlanning ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4 }}
            >
              <HomeHero onStartPlanning={handleStartPlanning} isSimpleView={isSimpleView} />
            </motion.div>
          ) : (
            <motion.div
              key="planning-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {/* Back CTA if no results yet */}
              {!tripPlan && (
                <button
                  onClick={() => setIsPlanning(false)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-sky-600 transition-colors cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Back to Home</span>
                </button>
              )}

              {/* Error messages */}
              {errorText && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-sm flex items-start gap-2.5 max-w-3xl">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Planning Failure</span>
                    <p className="text-xs text-rose-700 mt-1">{errorText}</p>
                    <p className="text-xs text-rose-500 mt-1">Please ensure your Google Gemini API key is configured in Settings &gt; Secrets.</p>
                  </div>
                </div>
              )}

              {/* Phase 1: Planning Prefs Form */}
              {!tripPlan && (
                <div className="max-w-3xl mx-auto">
                  <TripForm 
                    onSubmit={handleGenerateTrip} 
                    isSimpleView={isSimpleView} 
                    initialPrefs={lastPrefs || {}}
                  />
                </div>
              )}

              {/* Phase 2: Suggested Destinations (If destination field was left blank) */}
              {tripPlan && !tripPlan.isDestinationSelected && tripPlan.destinationSuggestions && (
                <SuggestedDestinations
                  suggestions={tripPlan.destinationSuggestions}
                  onSelectDestination={handleSelectSuggestedDestination}
                  isSimpleView={isSimpleView}
                />
              )}

              {/* Phase 3: Main Full-featured Results Dashboard */}
              {tripPlan && tripPlan.isDestinationSelected && (
                <div className="space-y-6">
                  {/* Start over banner */}
                  <div className="flex justify-between items-center gap-4 bg-white/50 p-4 rounded-2xl border border-cozy-beige">
                    <span className="text-xs text-gray-500">Would you like to customize another adventure?</span>
                    <button
                      onClick={handleStartOver}
                      className="bg-cozy-charcoal hover:bg-gray-800 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Plan Another Trip</span>
                    </button>
                  </div>

                  {/* Dashboard side-by-side on desktop */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left results bento grids */}
                    <div className="lg:col-span-8">
                      <ResultsDashboard
                        tripPlan={tripPlan}
                        onEditPrefs={() => setTripPlan(null)}
                        isSimpleView={isSimpleView}
                        onUpdateTripPlan={handleUpdateTripPlan}
                      />
                    </div>

                    {/* Right interactive assistant widget */}
                    <div className="lg:col-span-4 sticky top-24">
                      <ChatAssistant
                        currentTripPlan={tripPlan}
                        onTripPlanModified={handleUpdateTripPlan}
                        isSimpleView={isSimpleView}
                        isCreatorMode={lastPrefs?.isCreatorMode || false}
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-cozy-beige py-8 px-6 text-center text-xs text-gray-400 space-y-2 mt-16">
        <p className="font-semibold text-gray-500">AI Travel Planner &copy; 2026. Your Journey, Planned Just for You.</p>
        <p className="max-w-2xl mx-auto leading-relaxed text-[11px]">
          All travel schedules, hotel availabilities, weather estimates, costs, and drone regulations generated by Google Gemini are approximate, non-binding guidance. Please verify local guidelines and safety protocols before travelling.
        </p>
      </footer>
    </div>
  );
}
