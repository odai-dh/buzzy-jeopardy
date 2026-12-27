# 🎯 BuzzyJeopardy

A fun, real-time multiplayer trivia game inspired by Jeopardy! Perfect for parties, classrooms, team building, or game nights with friends.

![Game Preview](https://img.shields.io/badge/Next.js-15-black?logo=next.js) ![Firebase](https://img.shields.io/badge/Firebase-Realtime-orange?logo=firebase) ![AI Powered](https://img.shields.io/badge/AI-Gemini-blue?logo=google)

---

## 📑 Table of Contents

- [Quick Start](#-quick-start-play-in-5-minutes)
- [Playing on Multiple Devices](#-playing-on-multiple-devices-same-wifi)
- [How to Play](#-how-to-play)
- [Features](#-features)
- [Setup Guide](#️-setup-guide)
- [Gemini API Key (Free Tier Guide)](#-gemini-api-key-free-tier-guide)
- [Project Structure](#-project-structure)
- [Customization](#-customization)
- [Troubleshooting](#-troubleshooting)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Credits](#-credits)

---

## 🎮 Quick Start (Play in 5 Minutes!)

### Step 1: Install & Run

```bash
# Clone the repo
git clone https://github.com/odai-dh/buzzy-jeopardy
cd buzzy-jeopardy

# Install dependencies
npm install

# Start the game
npm run dev
```

### Step 2: Open the Game

Go to **http://localhost:3000** in your browser

### Step 3: Create a Game

1. Click **"Create Game"**
2. Either:
   - **Use AI** 🤖 - Enter a topic and let AI generate questions for you!
   - **Manual** ✍️ - Create your own categories and clues
3. Click **"Create Game"** when done

### Step 4: Invite Players

- Share the **6-digit game code** with players
- Or let them scan the **QR code** on screen
- Players join at: `http://YOUR-IP:3000/join`

### Step 5: Play!

- Host clicks clues to reveal them
- Players buzz in and answer
- First correct answer wins the points!

---

## 📱 Playing on Multiple Devices (Same WiFi)

To play with friends on their phones/tablets:

1. Find your computer's IP address:
   ```bash
   # Mac
   ipconfig getifaddr en0
   
   # Windows
   ipconfig
   ```

2. Create a `.env` file with:
   ```
   NEXT_PUBLIC_APP_URL=http://YOUR-IP-ADDRESS:3000
   ```
   Example: `NEXT_PUBLIC_APP_URL=http://192.168.0.29:3000`

3. Restart the server: `npm run dev`

4. Players can now join using the QR code or by going to:
   `http://YOUR-IP-ADDRESS:3000/join`

---

## 🎲 How to Play

### 👑 Host (Game Master)

| Action | How |
|--------|-----|
| Start game | Click a clue on the board |
| Reveal answer | Click "Reveal Answer" button |
| Judge answers | Click ✅ Correct or ❌ Incorrect |
| Use AI judge | Click "Ask AI" for automatic judging |
| Skip question | Click "Mark as No Answer" |
| End early | Click "End Game" |

### 🎯 Players

| Action | How |
|--------|-----|
| Join game | Enter code or scan QR |
| Buzz in | Tap the big **BUZZ** button |
| Answer | Type your answer and submit |
| Win | Get the most points! |

### 💡 Tips

- **Daily Doubles**: Special clues where you can wager your points!
- **Phrase as a question**: "What is..." or "Who is..." (like real Jeopardy!)
- **Speed matters**: First to buzz gets to answer

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎮 **Real-time Play** | Instant updates - no refreshing needed |
| 🤖 **AI Questions** | Generate entire games from a topic |
| 🧠 **AI Judging** | Smart answer validation (typos OK!) |
| ⭐ **Daily Doubles** | Wager points on special clues |
| ⏱️ **Timer** | 30-second countdown to answer |
| 📱 **Mobile Ready** | Works great on phones |
| 🎨 **Dark Theme** | Easy on the eyes |
| 📊 **Scoreboard** | Live score tracking |
| 🏆 **Winner Screen** | Celebration at the end |

---

## 🛠️ Setup Guide

### Prerequisites

- **Node.js 20+** - [Download here](https://nodejs.org/)
- **Google AI API Key** - [Get one free](https://makersuite.google.com/app/apikey)

### Environment Variables

Create a `.env` file in the root folder:

```env
# Required - For AI features
GOOGLE_GENAI_API_KEY=your_google_ai_api_key

# Optional - For multiplayer on local network
NEXT_PUBLIC_APP_URL=http://YOUR-LOCAL-IP:3000
```

### Firebase Setup (Already Configured!)

This project comes with Firebase pre-configured. If you want to use your own Firebase:

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable Firestore Database
3. Update `src/firebase/config.ts` with your credentials

---

## 🔑 Gemini API Key (Free Tier Guide)

### Getting Your Free API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key and add it to your `.env` file:
   ```env
   GOOGLE_GENAI_API_KEY=your_api_key_here
   ```

### Free Tier Limits

| Limit | Amount |
|-------|--------|
| Requests per minute (RPM) | 5 |
| Requests per day (RPD) | 20 |

### API Usage Per Game

| Feature | API Calls |
|---------|-----------|
| Generate AI game (5 categories) | 1 call |
| Validate player answer | 1 call per answer |

### Maximizing Your Free Tier

**Estimated games per day:**

| Play Style | Games/Day |
|------------|-----------|
| Create games only (no AI judging) | ~20 |
| Full game with AI judging (~15 answers) | ~1 |
| Mix: Create + some AI judging | ~2-3 |

**Tips to stretch your API usage:**

1. **Use manual judging** - Host can click ✅/❌ instead of "Ask AI"
2. **Use AI judging only when unsure** - Save API calls for tricky answers
3. **Create multiple games at once** - Plan ahead before hitting daily limit
4. **Use custom games** - Manual entry doesn't use any API calls

### Upgrading (Optional)

For higher limits, consider [Google AI pricing](https://ai.google.dev/pricing). The pay-as-you-go tier offers much higher rate limits.

---

## 📁 Project Structure

```
src/
├── app/                    # Pages
│   ├── page.tsx           # Home page
│   ├── create/            # Create game page
│   ├── join/              # Join game page
│   ├── host/[gameCode]/   # Host view
│   └── play/[gameCode]/   # Player view
├── components/
│   ├── jeopardy/          # Game components
│   │   ├── game-board.tsx
│   │   ├── player-view.tsx
│   │   ├── judgement-modal.tsx
│   │   └── ...
│   └── ui/                # UI components
├── firebase/              # Firebase hooks & config
├── ai/                    # AI answer validation
└── lib/                   # Utilities & types
```

---

## 🎨 Customization

### Change Colors

Edit the CSS variables at the top of `src/app/globals.css`:

```css
:root {
  --stage: 45 100% 54%;    /* Yellow studio backdrop */
  --ink: 232 40% 8%;       /* Board frame and text */
  --tile: 229 80% 46%;     /* Blue board squares */
  --value: 47 100% 60%;    /* Dollar values on the squares */
  --buzzer: 4 82% 48%;     /* The red buzzer */
}
```

### Change Game Settings

In `src/app/host/[gameCode]/page.tsx`:
- Timer duration: Look for `timerDuration || 30`
- Number of clues per category: Currently 5

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Players can't join | Make sure they're on same WiFi and using your IP address |
| QR code doesn't work | Set `NEXT_PUBLIC_APP_URL` in `.env` |
| AI not working | Check your `GOOGLE_GENAI_API_KEY` is valid |
| Game stuck | Refresh the page or create a new game |
| Styling broken | Run `npm run dev` again |

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Connect repo to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Deploy to Firebase Hosting

```bash
npm run build
firebase deploy
```

---

## 🤝 Contributing

Feel free to submit issues and pull requests!

---

## 📜 License

MIT License - Use it however you want!

---

## 🙏 Credits

Built with:
- [Next.js](https://nextjs.org/) - React framework
- [Firebase](https://firebase.google.com/) - Real-time database
- [Google Gemini](https://ai.google.dev/) - AI features
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Framer Motion](https://www.framer.com/motion/) - Animations

---

**Made with ❤️ for game nights everywhere!**
