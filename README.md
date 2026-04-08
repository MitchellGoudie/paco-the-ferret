# 🦦 Paco the Ferret: AI Spanish Roaster & Flashcard Generator


**Paco is a cynical, Malasaña-dwelling AI ferret who reads your WhatsApp messages, ruthlessly roasts your bad Spanish, and automatically generates Anki flashcards so you stop embarrassing yourself.**

Built to demonstrate the power of applied AI, Next.js, and local software automation.

## ✨ Features
* **Privacy-First Parsing:** Parses standard WhatsApp `.txt` exports locally in your browser.
* **Smart Filtering:** Automatically ignores system messages, isolates your texts, and samples recent messages.
* **Character-Driven AI:** Uses Few-Shot Prompting to maintain a strict, highly opinionated "Spanglish" persona.
* **Dynamic UI:** Fluid, state-driven character animations powered by Framer Motion.
* **One-Click Anki Sync:** Injects generated flashcards directly into your local Anki Desktop app via the AnkiConnect API.

## 🛠️ The Tech Stack
* **Frontend:** Next.js (App Router), React, Tailwind CSS
* **Animations:** Framer Motion
* **AI Engine:** Google Gemini 2.5 Flash (`@google/generative-ai`)
* **Flashcard Integration:** AnkiConnect (Local REST API)

---

## 🚀 Quickstart (Run Paco Locally)

### 1. Clone the repository
    git clone https://github.com/YourUsername/paco-the-ferret.git
    cd paco-the-ferret

### 2. Install dependencies
    npm install

### 3. Add your API Key
Create a `.env.local` file in the root directory and add your free Google Gemini API key:
    GEMINI_API_KEY=your_api_key_here

### 4. Setup Anki (For Flashcard Syncing)
1. Open your Anki Desktop app.
2. Go to **Tools > Add-ons > Get Add-ons**.
3. Enter code `2055492159` to install **AnkiConnect**, then restart Anki.
4. Leave Anki open in the background.

### 5. Start the Development Server
    npm run dev

Open http://localhost:3000 in your browser. Drag and drop a WhatsApp `.txt` export and let Paco judge you.

---

## 🤝 Contributing
Want to add the Vercel AI SDK to support OpenAI/Anthropic, add new languages, or draw more of Paco's outfits? Pull requests are welcome!
