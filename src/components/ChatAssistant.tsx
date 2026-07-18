/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, TripPlan } from "../types";
import { 
  Send, Sparkles, AlertCircle, Compass, Users, Clock, 
  HelpCircle, MessageCircle, ArrowDown, ChevronUp, ChevronDown,
  Camera, Sliders, PlayCircle
} from "lucide-react";

interface ChatAssistantProps {
  currentTripPlan: TripPlan | null;
  onTripPlanModified: (newPlan: TripPlan) => void;
  isSimpleView: boolean;
  isCreatorMode: boolean;
}

const DEFAULT_SUGGESTION_CHIPS_NORMAL = [
  "Cheaper hotels please 🏨",
  "Make Day 2 less busy 🚶",
  "Reduce total budget 💰",
  "Suggest local specialty foods 🍛",
  "Elderly-friendly accessibility tips 👴",
  "What extra items should I pack? 🎒"
];

const DEFAULT_SUGGESTION_CHIPS_CREATOR = [
  "Write an Instagram caption & hashtags 📸",
  "Draft a YouTube Vlog storyboard 🎬",
  "Suggest cinematic transition shots 📽️",
  "Give me 5 Reel ideas for this trip 📱",
  "Give SEO-friendly YouTube tags & titles 🔑",
  "Provide a short pre-filming gear list 🎥"
];

export default function ChatAssistant({ 
  currentTripPlan, onTripPlanModified, isSimpleView, isCreatorMode 
}: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [errorText, setErrorText] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Load welcome message
  useEffect(() => {
    const welcomeMsg: ChatMessage = {
      id: "welcome",
      role: "model",
      content: isCreatorMode
        ? "🎬 Hello! I am Wednesday, your personal AI Travel Director and Storyboard Director. Ask me to write captions, suggest Reel shots, create YouTube storyboards, or alter your itinerary to hit the best golden-hour lighting!"
        : "🗺️ Hello! I am Wednesday, your personal AI Travel Planner. How can I help you refine your trip? You can ask me to change hotels, make days less busy, suggest local street food, or adapt the plan for senior citizens.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([welcomeMsg]);
  }, [isCreatorMode]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);
    setErrorText("");

    try {
      const response = await fetch("/api/chat-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatHistory: messages.map(m => ({ role: m.role, content: m.content })),
          currentTripPlan,
          userInput: textToSend,
          isCreatorMode
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with AI travel assistant.");
      }

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        role: "model",
        content: data.response || "I could not generate an answer right now.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);

      // If the model actually edited our travel plan, update it live in the parent app!
      if (data.updatedTripPlan) {
        onTripPlanModified(data.updatedTripPlan);
        // Add a small notification message from system
        const notifyMsg: ChatMessage = {
          id: `sys_${Date.now()}`,
          role: "model",
          content: "✨ *I have automatically modified and updated your Travel Dashboard below to reflect these requested changes!* 🗺️",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, notifyMsg]);
      }

    } catch (err: any) {
      console.error(err);
      setErrorText("Could not reach Gemini assistant. Please check your secrets/connection.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleChipClick = (chipText: string) => {
    handleSendMessage(chipText);
  };

  const suggestionChips = isCreatorMode ? DEFAULT_SUGGESTION_CHIPS_CREATOR : DEFAULT_SUGGESTION_CHIPS_NORMAL;

  return (
    <div className={`flex flex-col bg-white border rounded-3xl overflow-hidden shadow-md transition-all duration-300 ${
      isOpen ? "h-[500px]" : "h-14"
    } ${isCreatorMode ? "border-amber-200" : "border-cozy-beige"}`}>
      
      {/* Header bar */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`px-5 py-3.5 flex justify-between items-center cursor-pointer select-none ${
          isCreatorMode 
            ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white" 
            : "bg-sky-600 text-white"
        }`}
      >
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 animate-pulse" />
          <span className="font-serif font-bold text-sm md:text-base">
            {isCreatorMode ? "🎬 Wednesday – Storyboard Director" : "🗺️ Wednesday – AI Travel Planner"}
          </span>
        </div>
        <button className="text-white hover:opacity-80">
          {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        </button>
      </div>

      {/* Body when open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex-1 flex flex-col justify-between overflow-hidden"
          >
            {/* Scrollable messages container */}
            <div 
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-cozy-cream/40"
            >
              {messages.map((msg) => {
                const isAI = msg.role === "model";
                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${
                      isAI ? "self-start items-start" : "self-end items-end ml-auto"
                    }`}
                  >
                    <div className={`p-3.5 rounded-2xl text-xs md:text-sm shadow-xs ${
                      isAI 
                        ? "bg-white text-cozy-charcoal rounded-tl-none border border-cozy-beige" 
                        : "bg-sky-500 text-white rounded-tr-none"
                    }`}>
                      <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 font-mono">{msg.timestamp}</span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex flex-col max-w-[85%] self-start items-start">
                  <div className="p-3 bg-white text-gray-500 rounded-2xl rounded-tl-none border border-cozy-beige text-xs flex items-center gap-1.5 shadow-xs">
                    <span className="w-2 h-2 bg-sky-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-sky-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-sky-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-[10px] ml-1">Travel specialist typing...</span>
                  </div>
                </div>
              )}

              {errorText && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}
            </div>

            {/* suggestion chips bar */}
            {currentTripPlan && (
              <div className="p-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap shrink-0">
                {suggestionChips.map((chipText) => (
                  <button
                    key={chipText}
                    onClick={() => handleChipClick(chipText)}
                    className="bg-gray-50 hover:bg-gray-100 text-[10px] md:text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 transition-colors cursor-pointer shrink-0"
                  >
                    {chipText}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form Footer */}
            <div className="p-3 bg-cozy-cream border-t border-gray-200/60 flex gap-2 items-center">
              <input
                type="text"
                placeholder={isCreatorMode ? "Ask for hashtags, Reel ideas, or adjust days..." : "Type travel questions or adjustments here..."}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs md:text-sm focus:outline-hidden focus:border-sky-500"
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                className="bg-sky-600 hover:bg-sky-700 text-white p-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
