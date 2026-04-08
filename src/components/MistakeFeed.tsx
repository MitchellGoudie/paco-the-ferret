"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PacoState } from "./PacoCharacter";

export interface MistakeData {
  bad: string;
  good: string;
  roast: string;
  explanation?: string;
  severity: PacoState;
}

interface MistakeFeedProps {
  mistakes: MistakeData[];
  onMistakeClick: (severity: PacoState, roast: string) => void;
}

export default function MistakeFeed({ mistakes, onMistakeClick }: MistakeFeedProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");

  const syncToAnki = async () => {
    setSyncStatus("syncing");
    
    try {
      // 1. Create Deck
      await fetch("http://127.0.0.1:8765", {
        method: "POST",
        body: JSON.stringify({
          action: "createDeck",
          version: 6,
          params: { deck: "Paco's Roasts" }
        })
      });

      // 2. Add Notes
      const notes = mistakes.map((mistake) => ({
        deckName: "Paco's Roasts",
        modelName: "Basic",
        fields: {
          Front: `<b>Incorrect:</b> <br> <strike>${mistake.bad}</strike> <br><br> <i>Paco says: ${mistake.roast}</i>`,
          Back: `<b>Correction:</b> <br> <span style='color:green;'>${mistake.good}</span> <br><br> <b>Why:</b> <br> ${mistake.explanation || ""}`
        },
        options: {
          allowDuplicate: false
        },
        tags: ["paco_roast"]
      }));

      const res = await fetch("http://127.0.0.1:8765", {
        method: "POST",
        body: JSON.stringify({
          action: "addNotes",
          version: 6,
          params: { notes }
        })
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setSyncStatus("synced");
      setTimeout(() => setSyncStatus("idle"), 3000);
    } catch (err: any) {
      console.error(err);
      setSyncStatus("error");
      alert(`Anki sync failed: ${err.message}. Is Anki running with AnkiConnect installed?`);
      setTimeout(() => setSyncStatus("idle"), 5000);
    }
  };

  if (!mistakes || mistakes.length === 0) {
    return <p className="text-zinc-500 dark:text-zinc-400 text-sm ml-2">No mistakes found yet.</p>;
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {mistakes.map((mistake, index) => (
        <motion.div
          layout
          key={index}
          onClick={() => {
            onMistakeClick(mistake.severity, mistake.roast);
            setExpandedId(expandedId === index ? null : index);
          }}
          className="bg-white dark:bg-zinc-900 px-6 py-5 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-shadow text-left group overflow-hidden"
        >
          <div className="flex flex-col gap-1.5">
            <p className="text-red-500 line-through text-lg font-medium opacity-80 group-hover:opacity-100 transition-opacity">
              {mistake.bad}
            </p>
            <p className="text-green-600 dark:text-green-500 font-medium text-lg">
              {mistake.good}
            </p>
          </div>
          
          <AnimatePresence>
            {expandedId === index && mistake.explanation && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                  {mistake.explanation}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}


      {mistakes.length > 0 && (
        <button
          onClick={syncToAnki}
          disabled={syncStatus === "syncing" || syncStatus === "synced"}
          className={`mt-4 w-full py-4 rounded-xl font-bold text-lg transition-all shadow-sm ${
            syncStatus === "synced"
              ? "bg-green-500 text-white cursor-default"
              : syncStatus === "error"
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md"
          }`}
        >
          {syncStatus === "syncing" && "Syncing..."}
          {syncStatus === "synced" && "Synced!"}
          {syncStatus === "error" && "Sync Failed - Try Again"}
          {syncStatus === "idle" && "Sync to Anki"}
        </button>
      )}
    </div>
  );
}
