/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { DestinationSuggestion } from "../types";
import { Compass, Calendar, IndianRupee, Heart, AlertCircle, CheckCircle } from "lucide-react";

interface SuggestedDestinationsProps {
  suggestions: DestinationSuggestion[];
  onSelectDestination: (destName: string) => void;
  isSimpleView: boolean;
}

export default function SuggestedDestinations({ suggestions, onSelectDestination, isSimpleView }: SuggestedDestinationsProps) {
  return (
    <div className="space-y-8 my-12">
      <div className="text-center max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-700 px-3 py-1 rounded-full text-xs font-semibold mb-3 border border-sky-100"
        >
          <Compass className="w-3.5 h-3.5 animate-spin-slow" />
          <span>Tailored For Your Travel Style</span>
        </motion.div>
        
        <h2 className={`font-serif font-bold text-cozy-charcoal ${isSimpleView ? "text-3xl" : "text-2xl md:text-3xl"}`}>
          Our Recommended Destinations
        </h2>
        <p className="text-gray-500 mt-2 text-sm md:text-base">
          Gemini AI evaluated your interests, duration, budget, and age-group requirements to find these 3 ideal getaways. Choose one to plan a complete day-wise itinerary.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {suggestions.map((dest, idx) => (
          <motion.div
            key={dest.name}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="bg-white rounded-3xl overflow-hidden border border-cozy-beige shadow-xs hover:shadow-md transition-all flex flex-col group h-full"
          >
            {/* Beautiful Scenery Image with proper referrer policy */}
            <div className="relative h-48 overflow-hidden bg-gray-100">
              <img
                src={dest.imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"}
                alt={dest.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="bg-sky-500/90 text-white px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                  Recommendation #{idx + 1}
                </span>
                <h3 className="text-white text-lg font-bold font-serif leading-tight mt-1">
                  {dest.name}
                </h3>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                {/* Why Selected */}
                <p className="text-xs text-gray-600 leading-relaxed italic bg-cozy-cream p-3 rounded-xl border border-gray-100">
                  ⭐ "{dest.description}"
                </p>

                {/* Best Experiences */}
                <div>
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Best Experiences
                  </h4>
                  <ul className="space-y-1">
                    {dest.bestExperiences.map((exp, i) => (
                      <li key={i} className="text-xs text-gray-700 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{exp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Info Pills */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashed border-gray-100">
                  <div>
                    <span className="text-[10px] font-semibold text-gray-400 block uppercase">
                      Best Season
                    </span>
                    <span className="text-xs font-semibold text-sky-700 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span>{dest.bestSeason}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-gray-400 block uppercase">
                      Approx. Cost
                    </span>
                    <span className="text-xs font-semibold text-orange-600 flex items-center gap-0.5 mt-0.5">
                      <IndianRupee className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span>
                        {new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(dest.approximateCost)}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Suitability */}
                <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/60 text-[11px] text-emerald-800 flex items-start gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{dest.suitability}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectDestination(dest.name)}
                className="w-full mt-4 bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-xs hover:shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Select & Plan Full Trip</span>
                <Compass className="w-3.5 h-3.5 animate-spin-slow" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
