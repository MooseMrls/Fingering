# FingerWrite ✦

A professional, frontend-only finger-tracking drawing app built with React and MediaPipe Hands.

## Features

- **Real-time hand tracking** via MediaPipe Hands (runs fully in-browser, no server)
- **Pinch-to-draw** — index + thumb gesture to draw, open hand to lift pen
- **12 colors**, adjustable brush size & opacity
- **Undo / Clear** with snapshot history
- **Export PNG or SVG** of your drawing
- **Live stats** — FPS, tracking confidence, stroke counter
- Mini camera preview with hand skeleton overlay

## Getting Started

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000)

## How to Draw

1. Click **Start Camera** and allow browser camera access
2. Hold your hand up in front of the camera (30–50 cm away)
3. **Pinch** your index finger and thumb together → draws on canvas
4. **Open** your hand → lifts the pen
5. Use the left sidebar to change color, brush size, and opacity

## Tech Stack

- **React 18** — UI framework
- **MediaPipe Hands** — ML-based hand landmark detection
- **Canvas API** — drawing engine
- **CSS Custom Properties** — theming

## Project Structure

```
src/
  App.jsx                    # Root orchestrator
  components/
    Navbar.jsx               # Top bar with status pill
    LeftSidebar.jsx          # Camera, color, brush, tools
    DrawingCanvas.jsx        # Main canvas area
    RightSidebar.jsx         # Gestures, stats, export
  hooks/
    useHandTracking.js       # MediaPipe init + camera
    useDrawingCanvas.js      # Canvas draw / undo / export
```

## Browser Support

Works in Chrome, Edge, and Firefox (with WebAssembly + getUserMedia support).
# Fingering
