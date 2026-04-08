"use client";

import { useDropzone } from "react-dropzone";
import { useCallback, useState } from "react";

interface FileUploadProps {
  onParsedMessages: (messages: string[]) => void;
}

export default function FileUpload({ onParsedMessages }: FileUploadProps) {
  const [userName, setUserName] = useState<string>("");

  const parseWhatsAppChat = async (file: File, nameToMatch: string) => {
    const text = await file.text();
    const lines = text.split('\n');
    lines.reverse(); // Newest messages first
    const validMessages: string[] = [];

    const normalizedTargetName = nameToMatch.toLowerCase().trim();

    for (const rawLine of lines) {
      if (!rawLine.trim()) continue;
      
      // WhatsApp inserts hidden LTR/RTL formatting marks (\u200E, \u200F, \u202A, \u202C). 
      // We must strip them to let regex line matching work correctly!
      const line = rawLine.replace(/[\u200E\u200F\u202A\u202C]/g, '').trim();
      
      if (line.includes('<Media omitted>')) continue;
      if (line.includes('end-to-end encrypted')) continue;
      
      // Relaxed regex: starts with bracket, ignores whatever crazy date locale format is inside, grabs name, grabs text
      const iosMatch = line.match(/^\[.*?\] (.*?):\s*(.*)$/);
      
      // Relaxed Android: starts with digits (date), ignores what comes before the hyphen, grabs name, grabs text
      const androidMatch = line.match(/^\d{1,2}[^\-]*? - (.*?):\s*(.*)$/);
      
      const match = iosMatch || androidMatch;
      if (match) {
        const senderName = match[1];
        const message = match[2];
        
        // Loose case-insensitive match ignores weird whitespace
        if (senderName.toLowerCase().trim() === normalizedTargetName) {
          validMessages.push(message.trim());
          if (validMessages.length >= 50) {
            break;
          }
        }
      }
    }
    
    let finalMessages = validMessages;
    if (finalMessages.length > 20) {
      finalMessages = finalMessages.sort(() => 0.5 - Math.random()).slice(0, 20);
    }
    
    onParsedMessages(finalMessages);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (userName.trim() === '') {
      return;
    }
    if (acceptedFiles.length > 0) {
      parseWhatsAppChat(acceptedFiles[0], userName);
    }
  }, [userName, onParsedMessages]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'text/plain': ['.txt'] },
    disabled: userName.trim() === ''
  });

  return (
    <div className="w-full max-w-md flex flex-col gap-4">
      <div className="flex flex-col gap-2 w-full">
         <label htmlFor="whatsappName" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 ml-1">
           What is your exact WhatsApp display name?
         </label>
         <input
           id="whatsappName"
           type="text"
           value={userName}
           onChange={(e) => setUserName(e.target.value)}
           placeholder="e.g. Mitchell Goudie"
           className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-shadow"
         />
      </div>

      <div
        {...getRootProps()}
        className={`w-full p-10 border-2 border-dashed rounded-2xl text-center transition-colors duration-200 ${
          userName.trim() === '' 
            ? "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 cursor-not-allowed opacity-50" 
            : isDragActive
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 cursor-pointer"
              : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer"
        }`}
      >
        <input {...getInputProps()} accept=".txt" disabled={userName.trim() === ''} />
        <p className="text-zinc-600 dark:text-zinc-400 font-medium select-none">
          {userName.trim() === ''
            ? "Enter your name first to unlock dropzone"
            : isDragActive
            ? "Drop it right here!"
            : "Drop your WhatsApp .txt here. Let Paco judge you."}
        </p>
      </div>
    </div>
  );
}
