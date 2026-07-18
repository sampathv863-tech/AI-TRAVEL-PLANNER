/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plane, Compass, MapPin, Sparkles, Heart } from "lucide-react";

const LOADER_QUOTES = [
  "Packing your virtual suitcases with care...",
  "Consulting with local elders and travel guides...",
  "Sourcing the coziest, highest-rated hotels...",
  "Arranging scenic sunset viewpoints just for you...",
  "Calculating entry fees and finding the best street food spots...",
  "Double-checking senior-friendly access and washrooms...",
  "Drafting photography spots for capturing those warm smiles...",
  "Mapping out smooth, stress-free transportation loops...",
  "Aligning the stars for your perfect journey...",
  "Brewing a hot cup of tea while your plan compiles..."
];

export default function LoadingScreen({ isCreatorMode }: { isCreatorMode: boolean }) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % LOADER_QUOTES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-cozy-cream flex flex-col items-center justify-center z-50 p-6 text-center">
      <div className="relative mb-8">
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            repeat: Infinity,
            duration: 12,
            ease: "linear",
          }}
          className="w-32 h-32 rounded-full border-4 border-dashed border-sky-300 flex items-center justify-center"
        >
          <Compass className="w-16 h-16 text-sky-500" />
        </motion.div>
        
        <motion.div
          animate={{
            y: [0, -10, 0],
            x: [0, 5, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: "easeInOut",
          }}
          className="absolute -top-2 -right-2 bg-peach-100 p-2 rounded-full shadow-md text-sunset bg-orange-100"
        >
          <Plane className="w-8 h-8 text-orange-500 transform -rotate-45" />
        </motion.div>

        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut",
          }}
          className="absolute -bottom-2 -left-2 bg-emerald-100 p-2 rounded-full shadow-md text-emerald-600"
        >
          <Sparkles className="w-6 h-6" />
        </motion.div>
      </div>

      <motion.h2 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl md:text-3xl font-serif font-semibold text-cozy-charcoal mb-4"
      >
        {isCreatorMode ? "🎬 Crafting Your Creator Storyboard..." : "🗺️ Creating Your Ideal Journey..."}
      </motion.h2>

      <div className="h-12 flex items-center justify-center max-w-lg">
        <AnimatePresence mode="wait">
          <motion.p
            key={quoteIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="text-gray-600 text-lg md:text-xl font-medium"
          >
            {LOADER_QUOTES[quoteIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {isCreatorMode && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          className="mt-8 text-xs font-mono text-orange-600 bg-orange-50 px-4 py-2 rounded-full border border-orange-200"
        >
          ✨ Adding golden-hour photography tips, drone guidelines, and reel blueprints...
        </motion.div>
      )}

      <div className="mt-16 flex items-center gap-2 text-gray-400 text-sm">
        <Heart className="w-4 h-4 fill-rose-400 stroke-rose-400" />
        <span>Designed with care for all ages</span>
      </div>
    </div>
  );
}
