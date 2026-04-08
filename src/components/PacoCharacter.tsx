"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export type PacoState =
  | "thinking"
  | "smug"
  | "annoyed"
  | "judging"
  | "frustrated"
  | "despair";

interface PacoCharacterProps {
  currentState: PacoState;
  roastText?: string;
}

const stateConfig: Record<PacoState, { image: string }> = {
  thinking: { image: "/thinking.png" },
  smug: { image: "/smug.png" },
  annoyed: { image: "/annoyed.png" },
  judging: { image: "/judging.png" },
  frustrated: { image: "/frustrated.png" },
  despair: { image: "/despair.png" },
};

export default function PacoCharacter({
  currentState,
  roastText,
}: PacoCharacterProps) {
  const config = stateConfig[currentState];

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Speech Bubble */}
      <div className="relative min-h-[100px] flex items-end">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentState === "thinking" ? "thinking" : currentState + (roastText || "")}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 p-4 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-700 max-w-sm text-center relative"
          >
            {currentState === "thinking" ? (
              <div className="flex gap-1 items-center justify-center h-6 px-4">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 bg-zinc-400 rounded-full"
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-lg font-medium select-none">{roastText}</p>
            )}
            
            {/* The little tail for the speech bubble */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-zinc-800 border-b border-r border-zinc-200 dark:border-zinc-700 rotate-45" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Character Image */}
      <div className="w-64 h-64 relative flex items-end justify-center">
        <AnimatePresence>
          <motion.img
            key={currentState}
            src={config.image}
            alt={`Paco is ${currentState}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute bottom-0 w-full h-full object-contain object-bottom pointer-events-none select-none"
          />
        </AnimatePresence>
      </div>
    </div>
  );
}
