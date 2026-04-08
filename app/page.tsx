"use client";

import { useState } from "react";
import PacoCharacter, { PacoState } from "../src/components/PacoCharacter";
import FileUpload from "../src/components/FileUpload";
import MistakeFeed, { MistakeData } from "../src/components/MistakeFeed";

export default function Home() {
  const [currentState, setCurrentState] = useState<PacoState>("smug");
  const [currentRoast, setCurrentRoast] = useState<string>("Waiting for you to mess up.");
  const [mistakes, setMistakes] = useState<MistakeData[]>([]);
  const [language, setLanguage] = useState<'es' | 'en'>('es');
  const [rawMessages, setRawMessages] = useState<string[]>([]); // cache the parsed string array

  const fetchMistakes = async (messagesToParse: string[], targetLang: 'es' | 'en') => {
    setCurrentState("thinking");
    setCurrentRoast("Analyzing your terrible Spanish...");
    setMistakes([]);

    if (messagesToParse.length === 0) {
      setCurrentState("smug");
      setCurrentRoast("Didn't find any recent messages from you. Check your display name, or start texting!");
      return;
    }

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesToParse, language: targetLang }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze messages');
      }

      // the API returns an array directly
      const newMistakes: MistakeData[] = Array.isArray(data) ? data : data.data || [];

      if (newMistakes.length > 0) {
        setMistakes(newMistakes);
        setCurrentState(newMistakes[0].severity);
        setCurrentRoast(newMistakes[0].roast);
      } else {
        setCurrentState("smug");
        setCurrentRoast("No mistakes found! ...Are you sure you wrote this?");
      }
    } catch (err: any) {
      console.error(err);
      setCurrentState("frustrated");
      setCurrentRoast("Joder, the API broke. Try again or fix your internet.");
      alert(`Error: ${err.message}`);
    }
  };

  const handleParsedMessages = async (parsedMessages: string[]) => {
    setRawMessages(parsedMessages);
    await fetchMistakes(parsedMessages, language);
  };

  const handleMistakeClick = (severity: PacoState, roast: string) => {
    setCurrentState(severity);
    setCurrentRoast(roast);
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-zinc-950 p-8 pb-32">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 pt-8">
        
        {/* Left Column (Sticky) */}
        <div className="md:sticky top-8 h-fit flex flex-col items-center gap-8">
          <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 text-center">
            Paco the Ferret
          </h1>
          
          <PacoCharacter
            currentState={currentState}
            roastText={currentRoast}
          />

          <div className="flex items-center gap-4 bg-white dark:bg-zinc-900 p-2 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <span className="font-semibold text-zinc-600 dark:text-zinc-400 pl-2">Paco's Language:</span>
            <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
              <button
                onClick={() => {
                  if (language !== 'es') {
                    setLanguage('es');
                    if (rawMessages.length > 0) {
                       fetchMistakes(rawMessages, 'es');
                    } else {
                       setCurrentState('smug');
                       setCurrentRoast("Por fin haces algo bien, tronco. Volvemos a la civilización.");
                    }
                  }
                }}
                className={`px-4 py-1.5 rounded-lg font-bold transition-all ${language === 'es' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                ES
              </button>
              <button
                onClick={() => {
                  if (language !== 'en') {
                    setLanguage('en');
                    if (rawMessages.length > 0) {
                       fetchMistakes(rawMessages, 'en');
                    } else {
                       setCurrentState('despair');
                       setCurrentRoast("You need me in English? Madre mía. Go straight to jail, guiri.");
                    }
                  }
                }}
                className={`px-4 py-1.5 rounded-lg font-bold transition-all ${language === 'en' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                EN
              </button>
            </div>
          </div>
          
          <FileUpload onParsedMessages={handleParsedMessages} />
        </div>
        
        {/* Right Column (Scrollable) */}
        <div className="w-full flex flex-col gap-4">
          <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200 ml-2">
            Recent Transgressions
          </h2>
          <MistakeFeed mistakes={mistakes} onMistakeClick={handleMistakeClick} />
        </div>
        
      </div>
    </div>
  );
}
