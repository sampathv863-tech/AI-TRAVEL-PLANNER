/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Compass, Sparkles, Map, ChevronRight, Heart, HeartHandshake } from "lucide-react";

interface HomeHeroProps {
  onStartPlanning: () => void;
  isSimpleView: boolean;
}

export default function HomeHero({ onStartPlanning, isSimpleView }: HomeHeroProps) {
  return (
    <div className="relative overflow-hidden py-16 md:py-24 px-4 bg-cozy-peach/40 rounded-3xl border border-cozy-beige shadow-sm mb-12">
      {/* Decorative background shapes */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sky-200/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-12 w-80 h-80 bg-orange-100/30 rounded-full blur-3xl -z-10" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-orange-100 mb-6 text-orange-600 text-sm font-semibold"
        >
          <Sparkles className="w-4 h-4 text-orange-400" />
          <span>Warm & Personalized AI Travel Planner</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className={`font-serif font-bold text-cozy-charcoal tracking-tight leading-tight mb-6 ${
            isSimpleView ? "text-4xl md:text-5xl lg:text-6xl" : "text-4xl md:text-5xl lg:text-6xl"
          }`}
        >
          Your Journey, <span className="text-sky-600">Planned Just for You</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={`text-gray-600 max-w-2xl mx-auto mb-10 ${
            isSimpleView ? "text-xl md:text-2xl leading-relaxed" : "text-lg md:text-xl leading-relaxed"
          }`}
        >
          Tell us your travel preferences and let AI create the perfect journey including destinations, itinerary, nearby hotels, budget estimation, packing checklist and travel guidance.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={onStartPlanning}
            id="start-planning-btn"
            className={`btn-large flex items-center justify-center gap-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold py-4 px-8 rounded-2xl shadow-md shadow-sky-200 hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer ${
              isSimpleView ? "text-2xl py-5 px-10 rounded-3xl" : "text-lg"
            }`}
          >
            <Compass className="w-5 h-5 animate-spin-slow" />
            <span>Start Planning</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 pt-8 border-t border-cozy-beige max-w-3xl mx-auto"
        >
          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60">
            <div className="bg-sky-100 p-3 rounded-full text-sky-600 mb-2">
              <Map className="w-6 h-6" />
            </div>
            <span className="font-semibold text-cozy-charcoal text-sm">Smart Itineraries</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60">
            <div className="bg-emerald-100 p-3 rounded-full text-emerald-600 mb-2">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <span className="font-semibold text-cozy-charcoal text-sm">Elderly & Family Friendly</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60">
            <div className="bg-orange-100 p-3 rounded-full text-orange-600 mb-2">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="font-semibold text-cozy-charcoal text-sm">INR Budget Estimator</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-white/60">
            <div className="bg-purple-100 p-3 rounded-full text-purple-600 mb-2">
              <Compass className="w-6 h-6" />
            </div>
            <span className="font-semibold text-cozy-charcoal text-sm">Content Creator Mode</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
