# JeopardyVerse

A real-time multiplayer Jeopardy-style quiz game built with Next.js, Firebase, and AI-powered answer validation.

## Features

- 🎮 **Real-time Multiplayer**: Live gameplay with instant updates across all devices
- 🎯 **Daily Doubles**: Players can wager on special clues for higher stakes
- ⏱️ **Answer Timer**: 30-second countdown for answering questions
- 🤖 **AI Answer Validation**: Google AI (Gemini) validates player answers intelligently
- 📱 **Mobile Optimized**: Responsive design works great on phones and tablets
- 🏆 **Automatic Game End**: Shows results when all clues are answered
- 👑 **Board Control**: Tracks which player chooses the next clue

## Getting Started

### Prerequisites

- Node.js 20+ 
- Firebase project configured
- Google AI API key (for answer validation)

### Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env`:
   ```
   GOOGLE_GENAI_API_KEY=your_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## How to Play

### As a Host:
1. Click "Create Game" and fill in 5 categories with 5 clues each
2. Mark Daily Doubles where appropriate
3. Share the game code or QR code with players
4. Start the game when players have joined
5. Click clues to reveal them to players
6. Use AI validation or manually judge player answers
7. View final results when all clues are answered

### As a Player:
1. Navigate to the join page or scan the QR code
2. Enter your name
3. Wait for the host to start the game
4. When a clue appears, tap the buzz button to answer
5. Type your answer (remember to phrase it as a question!)
6. Watch your score update based on correct/incorrect answers

## Project Structure

- `/src/app` - Next.js app router pages
- `/src/components/jeopardy` - Game-specific components
- `/src/components/ui` - Reusable UI components
- `/src/firebase` - Firebase configuration and hooks
- `/src/ai` - Genkit AI flows for answer validation
- `/firestore.rules` - Firestore security rules

## Technologies

- **Next.js 15** - React framework
- **Firebase/Firestore** - Real-time database
- **Genkit + Google AI** - AI answer validation
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible UI components
- **Framer Motion** - Animations
- **React Hook Form + Zod** - Form handling and validation

## License

This is a Firebase Studio starter project.
