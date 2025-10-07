# PWA Multiplayer Ludo Game - Design Guidelines

## Design Approach: Casual Gaming Reference
Drawing inspiration from successful casual mobile games like Ludo King and modern board game apps, creating a vibrant, engaging gaming experience optimized for touch interactions.

---

## Core Design Principles
1. **Touch-First Interface**: Large, tappable elements (minimum 44px) with generous spacing
2. **Vibrant Gaming Aesthetics**: Playful colors and engaging visuals that evoke traditional board games
3. **Clear Game State**: Always-visible indicators for turn order, player status, and game progress
4. **Seamless Real-time Updates**: Smooth transitions and animations for multiplayer actions

---

## Color Palette

### Light Mode (Primary)
- **Primary Colors**: 
  - Board Green: 140 45% 35% (traditional Ludo board color)
  - Accent Blue: 210 85% 55%
- **Player Colors** (vibrant, high contrast):
  - Player 1 Red: 0 75% 50%
  - Player 2 Green: 145 70% 45%
  - Player 3 Yellow: 45 90% 55%
  - Player 4 Blue: 215 80% 50%
- **UI Background**: 0 0% 98% (soft white)
- **Surface**: 0 0% 100% (pure white cards)
- **Text**: 220 15% 20% (dark slate)

### Dark Mode
- **Primary**: 140 35% 45% (lighter board green)
- **UI Background**: 220 15% 12%
- **Surface**: 220 15% 18%
- **Text**: 0 0% 95%

---

## Typography
- **Primary Font**: 'Poppins' (playful, modern, excellent for gaming)
- **Secondary Font**: 'Inter' (for UI text, room codes)

**Type Scale**:
- Hero/Game Title: text-4xl font-bold (36px)
- Room Codes: text-3xl font-mono font-semibold (30px, monospace for clarity)
- Player Names: text-lg font-semibold (18px)
- Game Status: text-base font-medium (16px)
- Buttons: text-lg font-semibold (18px)
- Secondary Info: text-sm (14px)

---

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 for consistent rhythm
- Tight spacing: p-2, gap-2 (8px)
- Standard spacing: p-4, gap-4 (16px)
- Comfortable spacing: p-6, gap-6 (24px)
- Generous spacing: p-8, gap-8 (32px)

**Game Board Container**: 
- Center-positioned with max-w-2xl
- Aspect ratio 1:1 for square board
- Responsive scaling: w-full on mobile, fixed dimensions on tablet+

---

## Component Library

### 1. Game Screens

**Home Screen**:
- Large centered game logo/title
- Two prominent action cards:
  - "Create Room" (primary button with icon)
  - "Join Room" (secondary button with icon)
- Subtle background pattern (dice/game pieces)
- Footer with settings icon (tap 7 times for cheat mode)

**Room Lobby**:
- Large room code display (center, copyable)
- Player slots grid (2x2 or horizontal layout)
  - Each slot shows: avatar circle, player name, ready status
  - Empty slots show "Waiting..." with pulsing animation
- "Start Game" button (host only, disabled until 2+ players)
- "Leave Room" option

**Game Board**:
- Traditional Ludo board (cross-shaped path)
- Four home bases (colored corners)
- Dice display area (centered, large tap target)
- Current player indicator (glowing border around active player)
- Turn timer (subtle progress ring)
- Floating action button for game menu

### 2. Interactive Elements

**Dice Component**:
- Large 3D-style dice (100px square minimum)
- Rolling animation (smooth rotation)
- Tap to roll (with haptic feedback on device)
- Disabled state when not player's turn
- Special state for cheat mode (subtle indicator only visible to cheater)

**Game Pieces**:
- Colored tokens (16px radius circles)
- Smooth slide animations along path
- Stacking animation when multiple pieces on same spot
- Tap to select, highlights valid moves
- Bounce animation on successful move

**Buttons**:
- Rounded-full for primary actions
- Large touch targets (min h-12)
- Bold shadows for depth (shadow-lg)
- Active/pressed states with scale transform
- Icon + text combinations

### 3. Room Management

**Room Code Input**:
- Large segmented input (6-character code)
- Auto-advance between segments
- Error state with shake animation
- Success state with checkmark

**Create Room Modal**:
- Room settings (game mode, timer options)
- Share options (copy code, share link)
- QR code generation for easy joining

### 4. Cheat Mode Interface

**Secret Access** (tap settings icon 7 times rapidly):
- Slide-in authentication panel from bottom
- Passcode input (numeric keypad)
- Success: unlocks dice control
- Failure: shake animation, closes after 3 attempts

**Cheat Dice Controller** (visible only to cheater):
- Miniature number selector (1-6) overlaid on dice
- Tap number → dice shows that result
- Completely hidden from other players' views
- Subtle visual cue (tiny dot on dice corner)

### 5. UI Overlays

**Game Menu** (slide from right):
- Resume game
- Game rules
- Sound settings
- Leave game (with confirmation)

**Winner Celebration**:
- Full-screen confetti animation
- Winner announcement with crown icon
- Player rankings
- "Play Again" and "Exit" options

---

## Animations & Interactions

Use **sparingly** - only where they enhance gameplay:
- Dice roll: 0.5s rotation animation
- Piece movement: 0.3s slide along path
- Turn transition: 0.2s fade between players
- Winner reveal: 1s confetti burst

**NO** continuous background animations or distracting effects

---

## Accessibility & PWA Features

**Touch Optimization**:
- All interactive elements ≥ 44px
- Clear visual feedback on tap
- No hover states (mobile-first)

**PWA Essentials**:
- Install prompt on first visit
- Offline mode with cached game assets
- Splash screen with game logo
- Theme color matching primary green

**Status Indicators**:
- Connection status (WebSocket connected/disconnected)
- Turn timer with visual countdown
- Player online/offline badges

---

## Images

**Game Board Background**: 
- Traditional Ludo board texture (cross-shaped layout)
- Colored paths (red, green, yellow, blue quadrants)
- Center safe zone (star pattern)
- Can use SVG or high-res PNG with consistent design

**Player Avatars**:
- Default colored circles with initials
- Optional: simple animal/emoji icons

**Settings Icon Location** (for cheat access):
- Top-right corner of home screen
- Small, unobtrusive gear icon

No large hero images needed - this is a game interface, not a marketing page. Visual focus remains on the game board and interactive elements.