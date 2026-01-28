# **App Name**: JeopardyVerse

## Core Features:

- Game Creation: Input 5 categories, clue text, correct answers, dollar values, and Daily Double indicators for each clue.
- Game Code Generation: Generate a unique 6-character game code for each created game.
- Firebase Integration: Store game data, player data, and game state in Firebase Realtime Database.
- QR Code Generation: Generate a QR code that players can scan to join the game using qrcode.react.
- Answer Validation (AI): Utilize the Google AI Studio API as a tool to validate player answers against correct answers and assess phrasing as a question; give user feedback about the correctness of their answer, without giving away information.
- Realtime Gameplay: Implement real-time updates for clue selection, buzz-in events, and score tracking using Firebase Realtime Database.
- Mobile-Optimized Interface: Design a responsive UI optimized for mobile devices, ensuring usability across different screen sizes.

## Style Guidelines:

- Primary color: Deep indigo (#4B0082) for a studious and classic feel.
- Background color: Light gray (#F0F0F0) to ensure readability and minimize distraction.
- Accent color: Gold (#FFD700) to emulate the Jeopardy! theme, used for highlights and important information.
- Body font: 'PT Sans', a modern humanist sans-serif suitable for a classic feel.
- Headline font: 'Playfair', a stylish modern sans-serif for headers and category titles. For the body we will use PT Sans
- Use simple, clear icons for game controls and interactive elements. Provide textual labels alongside each icon for clarity.
- Maintain a structured layout with clearly defined sections for game creation, gameplay, and scoreboards. Use grid layouts for the Jeopardy board and responsive layouts for mobile optimization.
- Incorporate subtle transitions and animations to enhance user engagement, such as highlighting selected clues, fading effects on buzz-in events, and animated score updates.