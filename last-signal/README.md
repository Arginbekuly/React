# LAST SIGNAL — 180 Seconds to Survive

LAST SIGNAL is an original single-player browser game about taking emergency command of the USV Kestrel, a damaged spaceship in orbit around Kepler-186f. You have three minutes to keep the ship operational and save its twelve crew members.

## Gameplay

Choose Cadet, Commander, or Nightmare. Click the compartments in the live schematic to bring up controls for life support, the reactor, propulsion, shields, and communications. Spend reserve energy on repairs, allocate grid power to slow system degradation, and choose a response when emergencies arise. AURORA offers hints based on the simulation. Press **P** outside an input to pause, or use the on-screen Pause button.

Survive the full countdown, send a distress call with at least 65% communications, or use the escape pods while the hull can still support evacuation. There are six possible endings. The briefing can also start a practice mission with a chosen first emergency.

## Features and technology

- React and Vite with JavaScript and custom CSS
- Canvas starfield and hand-authored SVG planet, ship, and interactive damage schematic
- Cinematic transitions with Framer Motion and controls with Lucide icons
- Live telemetry and final performance radar with Recharts
- Optional synthesized effects with Web Audio and AURORA voice with browser speech synthesis
- Keyboard-accessible command terminal with history, settings, achievements, and local top-ten scores
- Downloadable mission report and a shareable text summary

The simulation uses fictional arcade rules. The reducer advances time and applies actions to bounded system stats. A seeded random generator controls emergency selection and timing. Pause stops time, events, and cooldowns. All assets ship with the app, and there are no external API calls. LocalStorage keeps scores, achievements, and settings on the current browser and device.

This project was generated using AI for a university creativity assignment.

## Local development

Use Node.js 20 or later.

```sh
npm install
npm run dev
```

Vite prints the local URL. Automated tests use Node’s built-in test runner:

```sh
npm test
npm run build
npm run preview
```

The tests exercise the countdown, pause and restart, every emergency, allocation invariants, command effects and cooldowns, mission endings, and local record persistence.

## Deploy to Vercel

Import the Git repository and select **last-signal** as the root directory if this project is still inside the coursework repository. Choose the Vite framework preset, use **npm run build** as the build command, and publish **dist**. Vercel can use its default npm install command. The project requires no environment variables, database, or server.

## Project structure

| Path | Contents |
| --- | --- |
| `src/App.jsx` | Menus, introduction, settings, flight records, and endings |
| `src/components/Dashboard.jsx` | Schematic, power controls, emergency responses, charts, and terminal |
| `src/components/Space.jsx` | Original SVG scene and Canvas starfield |
| `src/game/data.js` | Difficulty profiles, systems, events, actions, and achievements |
| `src/game/engine.js` | Deterministic reducer, scoring, and mission records |
| `src/game/browser.js` | Local persistence, audio, speech, and downloads |
| `src/game/engine.test.js` | Automated simulation and persistence tests |
| `src/styles.css`, `src/layout.css` | Visual system and responsive layouts |

## Original AI Generation Prompt


You are a senior React developer, professional game developer, UI/UX designer, and software testing engineer.

Build a complete, original, visually impressive, fully functional React web application from scratch.

# PROJECT NAME

LAST SIGNAL — 180 Seconds to Survive

# PROJECT OBJECTIVE

Create an immersive cinematic sci-fi survival game where the player becomes the commander of a damaged spaceship and has only 180 seconds to save the crew.

This is a university AI-only bonus project. The application must be exceptionally creative, interactive, visually appealing, responsive, and ready for deployment. It should feel like a professional indie browser game rather than a basic student React project.

The goal is to impress the professor within the first 10 seconds of opening the website.

# 1. TECHNOLOGY STACK

Use:

- React
- Vite
- JavaScript
- Tailwind CSS or custom CSS
- Framer Motion for animations
- Lucide React for icons
- Recharts for real-time telemetry charts
- SVG and Canvas for spaceship visualization
- Web Audio API for sound effects
- Speech Synthesis API for optional AI voice announcements
- LocalStorage for achievements, settings, and high scores

Do not require a backend, authentication, external API keys, paid services, or a database.

Everything must work directly in the browser.

# 2. CINEMATIC START SCREEN

Create an impressive animated landing screen containing:

- Animated starfield with parallax effects
- A large glowing planet in the background
- A detailed futuristic spaceship silhouette
- Cinematic typography
- Animated scanning lines
- Floating particles
- Glitch animation on the LAST SIGNAL title
- Subtitle: "180 seconds. 12 lives. One chance."
- Start Mission button
- How to Play button
- High Scores button
- Settings button
- Three difficulty modes: Cadet, Commander, and Nightmare

Display a short cinematic emergency sequence after starting the mission:

"WARNING: Critical system failure detected."

"Main reactor unstable."

"Oxygen supply compromised."

"Emergency command authority transferred to you."

Allow the player to skip the introduction.

# 3. MAIN GAMEPLAY

The player has 180 seconds to stabilize a fictional damaged spaceship and save its 12 crew members.

Implement a real-time simulation with the following parameters:

- Oxygen: 0–100%
- Energy: 0–100%
- Hull integrity: 0–100%
- Reactor stability: 0–100%
- Shield strength: 0–100%
- Engine condition: 0–100%
- Communication signal: 0–100%
- Crew morale: 0–100%

All parameters must dynamically change depending on player decisions, difficulty, system interactions, and random events.

Use fictional arcade-style simulation mechanics, not realistic engineering models.

The simulation must be consistent and balanced. Winning must be possible through smart decisions, but the game should also provide a meaningful challenge.

# 4. INTERACTIVE COMMAND CENTER

Build a futuristic spaceship command dashboard.

Top section:

- Mission countdown timer
- Current mission status
- Crew survival count
- Overall ship condition
- Pause button
- Sound toggle

Left section:

- Life support status
- Oxygen level
- Reactor stability
- Energy reserves
- Crew morale

Center section:

- Large interactive SVG spaceship schematic
- Animated energy connections
- Individual spaceship compartments
- Reactor core visualization
- Life support module
- Engine module
- Shield generator
- Communication antenna
- Visible damage indicators
- Animated warning zones

Clicking a spaceship compartment must open its control interface with relevant actions and status information.

Right section:

- Energy distribution controls
- Repair actions
- Emergency actions
- System diagnostics

Bottom section:

- Real-time telemetry charts
- Emergency event log
- Interactive command terminal

The interface should resemble a cinematic spaceship command center, with a strong visual hierarchy and readable information.

# 5. ENERGY MANAGEMENT SYSTEM

Create an interactive energy allocation system.

The player can distribute limited power between:

- Life support
- Engines
- Shields
- Communications
- Repair systems

The total allocation cannot exceed 100%.

Changing power allocation must immediately affect the corresponding game systems.

Provide clear feedback showing the consequences of each decision.

Include:

- Interactive sliders
- Energy allocation percentages
- Power consumption indicators
- Low-power warnings
- Automatic balancing button

# 6. RANDOM EMERGENCY EVENTS

Generate meaningful emergency events throughout the mission.

Examples:

- Meteor impact
- Oxygen leakage
- Solar storm
- Communication failure
- Engine malfunction
- Reactor instability
- Electrical overload
- Shield collapse
- Crew panic
- Navigation system failure
- Repair drone malfunction
- Unknown external signal

Each event must have actual gameplay consequences.

Display emergency notifications with multiple response options where appropriate.

Different decisions should have different costs and outcomes.

Introduce randomized event timing to make each game session unique.

# 7. INTERACTIVE ACTIONS

Implement fully functional gameplay actions:

- Seal oxygen leak
- Deploy repair drones
- Stabilize reactor
- Restore communication
- Recharge shields
- Repair engines
- Send distress signal
- Boost life support
- Reassure crew
- Emergency power redistribution
- Emergency shutdown
- Activate escape pods

Every action must have meaningful effects, resource costs, cooldowns, or trade-offs.

Display cooldown progress visually.

Prevent players from exploiting actions through rapid repeated clicking.

# 8. COMMAND TERMINAL

Create a functional retro-futuristic terminal inside the dashboard.

Support commands:

help
status
scan
repair
distress
crew
oxygen
power
shield
clear
diagnostics
override

Commands must interact with the actual game state where appropriate.

Include:

- Command history
- Keyboard support
- Animated terminal output
- Green or cyan monospace text
- Blinking cursor
- Invalid command handling

Add a secret command called "lastsignal" that unlocks a special Easter egg or hidden achievement.

# 9. SHIP AI ASSISTANT

Create a fictional onboard AI named AURORA.

AURORA should:

- Monitor game conditions
- Provide contextual recommendations
- Warn the player about critical situations
- React to player decisions
- Announce major emergencies
- Occasionally display humorous or emotional messages

Example messages:

"Commander, oxygen levels are becoming uncomfortable."

"Your confidence is impressive. Your energy allocation is not."

"Against all statistical expectations, we are still alive."

"Commander, the crew is counting on you."

Use predefined contextual logic. Do not use external AI APIs or pretend that a real language model is connected.

Optionally announce important messages using Speech Synthesis API.

Include a mute and voice toggle.

# 10. VISUAL AND AUDIO EFFECTS

Add professional cinematic effects:

- Animated starfield
- Subtle parallax movement
- Glowing spaceship components
- Animated oxygen circulation
- Energy flow animations
- Pulsating warning indicators
- Screen shake during major impacts
- Red emergency lighting during critical conditions
- CRT scanning effects
- Glitch animations
- Smooth transitions
- Particle effects
- Animated progress bars
- Countdown urgency animations
- Button hover effects

Generate optional sound effects using Web Audio API:

- Warning alarm
- Button click
- Emergency notification
- Meteor impact
- System recovery
- Mission success
- Mission failure

Audio must only begin after user interaction and must respect mute settings.

Respect prefers-reduced-motion accessibility settings.

# 11. MULTIPLE ENDINGS

Create different cinematic mission endings based on player decisions and final ship conditions.

Possible endings:

1. HERO OF THE STARS — All crew members survive and the ship is stabilized.
2. AGAINST ALL ODDS — The crew survives but the ship suffers serious damage.
3. THE LAST TRANSMISSION — A successful distress signal leads to rescue.
4. ABANDON SHIP — The crew escapes using emergency pods.
5. LOST IN SPACE — Mission failure.
6. THE UNKNOWN SIGNAL — Secret ending unlocked by special actions.

Each ending must include:

- Unique cinematic presentation
- Mission summary
- Final score
- Crew survival statistics
- Systems condition
- Number of emergencies resolved
- Performance rating
- Restart Mission button
- Return to Main Menu button

# 12. ACHIEVEMENT SYSTEM

Create unlockable achievements:

- First Contact
- Master Engineer
- Oxygen Guardian
- No One Left Behind
- Against All Odds
- Perfect Commander
- Power Master
- Speed Repair
- The Last Signal
- Nightmare Survivor

Display achievement notifications when unlocked.

Persist achievements in LocalStorage.

Create a dedicated achievement collection screen.

# 13. HIGH SCORES AND STATISTICS

Implement a local high-score system.

Store:

- Player name
- Final score
- Difficulty
- Crew survival count
- Mission ending
- Date

Display the top 10 scores.

Also display:

- Total missions played
- Missions completed
- Best score
- Survival percentage
- Achievements unlocked

Use LocalStorage and make it clear that scores are stored locally on the current device.

# 14. DESIGN REQUIREMENTS

The application must look professional, premium, cinematic, and futuristic.

Use the following visual direction:

- Deep space black: #050811
- Dark navy: #0B1220
- Electric cyan: #00E5FF
- Neon blue: #388BFF
- Emergency red: #FF304F
- Amber warning: #FFB020
- Success green: #2DFF9A

Use:

- Futuristic typography
- Monospace labels for telemetry
- Subtle glass effects
- Technical borders
- Glowing indicators
- Detailed SVG illustrations
- Consistent spacing
- Responsive layouts
- Smooth micro-interactions

Avoid:

- Generic Bootstrap-style dashboards
- Excessive gradients
- Basic student-project layouts
- Emoji as primary icons
- Large amounts of empty space
- Placeholder images
- Nonfunctional buttons
- Excessive animations that reduce performance

The spaceship visualization must be a central visual element, not just a simple rectangular dashboard.

Make the interface feel like a real video game.

Create original visual assets using CSS, SVG, and Canvas wherever possible. Do not depend on external image URLs.

# 15. RESPONSIVE DESIGN

Ensure the application works on:

- Desktop computers
- Laptops
- Tablets
- Mobile phones

On smaller screens, reorganize the command center into tabs or stacked sections.

All buttons, sliders, menus, dialogs, and gameplay controls must remain accessible.

Prevent horizontal overflow.

# 16. EXTRA WOW FEATURES

Add the following features if the core game is fully functional:

- Cinematic mission briefing
- Animated spaceship damage map
- Fullscreen mode
- Replayable emergency scenarios
- Keyboard shortcuts
- Mission performance radar chart
- Dynamic screen atmosphere based on ship condition
- Secret Easter eggs
- Downloadable mission report
- A shareable text summary of the final mission result
- An original animated loading screen
- Custom favicon matching the project identity

Prioritize functionality and visual quality over the number of features.

# 17. CODE QUALITY

Organize the project into reusable components, hooks, utilities, and styles.

Suggested structure:

src/
  components/
  screens/
  hooks/
  game/
  utils/
  assets/
  styles/
  App.jsx
  main.jsx

Implement a centralized and deterministic game-state transition system where appropriate.

Ensure that:

- Timers are cleaned up correctly
- Restart resets the mission state
- Pause stops simulation updates and cooldowns
- Game values remain within valid ranges
- Energy allocation never exceeds 100%
- Mission endings trigger exactly once
- Random events do not create impossible game states
- LocalStorage failures are handled gracefully
- There are no broken imports
- There are no unnecessary dependencies
- There are no console errors
- Every visible button has a functional purpose

# 18. TESTING

After implementing the application:

1. Install all dependencies.
2. Run the development server.
3. Run the production build.
4. Run lint checks if configured.
5. Create automated tests for essential game-state transitions using Vitest or another lightweight testing solution.
6. Verify countdown behavior.
7. Verify pause and restart.
8. Verify emergency events.
9. Verify energy management.
10. Verify terminal commands.
11. Verify winning and losing conditions.
12. Verify achievements and high-score persistence.
13. Check mobile and desktop layouts using browser tools if available.
14. Fix any discovered errors.

Do not claim tests passed unless they were actually executed successfully.

# 19. README FILE

Create a professional README.md containing:

- Project title
- Project description
- Original project idea
- Gameplay explanation
- Main features
- Technology stack
- Installation instructions
- Local development instructions
- Production build instructions
- Deployment instructions for Vercel
- Project structure
- Explanation of the fictional simulation
- Statement that the project was generated using AI
- Testing information

IMPORTANT:

The university assignment explicitly requires the exact original AI prompt.

Include this entire prompt verbatim in the README.md under the heading:

"Original AI Generation Prompt"

Do not summarize, shorten, or rewrite the prompt.

# 20. DEPLOYMENT

Prepare the project for successful deployment on Vercel.

Ensure:

- npm install works
- npm run dev works
- npm run build works
- Production output is generated in dist/
- All asset paths work in production
- No environment variables are required
- No server is required
- All game features work in the production build

Create .gitignore and any necessary deployment configuration.

Do not include node_modules in the Git repository.

# 21. EXECUTION INSTRUCTIONS

Work autonomously.

Do not simply describe the implementation or provide example snippets.

Actually create all project files in the current workspace, install dependencies, implement the complete application, run the required checks, and fix errors.

Do not stop after creating the landing page.

Do not leave placeholder functionality, TODO comments for essential features, unfinished buttons, or incomplete gameplay.

Use your own judgment for implementation details without asking unnecessary questions.

Prioritize development in this order:

1. Fully functional game simulation.
2. Cinematic landing screen.
3. Professional spaceship command center.
4. Emergency events and player decisions.
5. Mission endings.
6. Responsive design.
7. Audio and visual effects.
8. Achievements and high scores.
9. Testing and bug fixes.
10. README and deployment readiness.

If time or implementation complexity becomes an issue, prioritize a polished, complete core game over unfinished extra features.

The final result must be a memorable, original, fully playable browser game that is impressive enough to compete for an additional university creativity bonus point.

Start implementing the project now.