# 🎰 Maison de la Roue — Casino Night

Interactive roulette for your casino + Mario Kart night.
PC shows the wheel and table. Players place bets from their phones on the same WiFi.

---

## 🚀 How to run it (5 minutes)

### What you need
- A PC with **Node.js** installed (any recent version — no npm packages required, this uses only Node's built-ins)
- Everyone (you + players) on the **same WiFi network**
- A screen to show the PC display (a TV/monitor is nice but the laptop screen works too)

### Step 1 — Install Node.js (if you don't have it)
Download from https://nodejs.org — take the LTS version. Install with defaults.

### Step 2 — Start the server
Open a terminal in the `casino-roulette` folder and run:

```bash
node server.js
```

You'll see output like:

```
🎰  Casino Night roulette server running
     PC (display):  http://localhost:3000/display
     Phones on same WiFi:
       →  http://192.168.1.42:3000/
```

### Step 3 — Open the display on your PC
In a browser, open: **http://localhost:3000/display**
(Press F11 for fullscreen — looks way better.)

### Step 4 — Everyone joins from their phone
Each player connects their phone to the **same WiFi** as your PC, opens a browser, and goes to the IP address shown (something like `http://192.168.1.42:3000`). They type their name and they're in.

> 💡 **Tip**: Write the phone URL on a piece of paper or a whiteboard for guests. You could also make a QR code at qrserver.com pointing to that URL — way easier than typing.

### 🛟 If phones can't connect
- Make sure the phones are on the **same WiFi network** as your PC
- Windows Firewall might block port 3000. Either allow Node through the firewall when it prompts, or temporarily turn off the firewall for Private networks
- On macOS, go to System Settings → Network → Firewall → allow incoming connections for Node

---

## 🎮 How to play

- **Betting phase**: Pick a chip value (1 / 5 / 10 / 25 / 100), then tap a bet (red, number, dozen, etc). Repeat to build up a hand of bets. Undo removes the last one.
- **Spin**: Any player can hit **Spin** when they're ready. The wheel spins on the PC. Nobody can bet during the spin.
- **Payout**: Wheel stops, the result shows big on the PC, chips are auto-paid, everyone sees their new balance. Hit **Next round** to clear bets and start again.

Everyone starts with **500 chips** (in the app — see below for how real chips map to this).

### Payouts
- Straight number: **35 : 1** (100 bet wins 3500)
- Red/Black, Odd/Even, 1–18 / 19–36: **1 : 1**
- Dozens (1–12, 13–24, 25–36) and Columns: **2 : 1**

---

## 🪙 Chip distribution — 6 players

You said you have **more whites** than other colors, with the colored chips roughly equal. Here's a clean setup that matches how real casinos value chips:

| Color  | Value | Per player | 6 players total |
| ------ | -----:| ----------:| ---------------:|
| White  |     1 |         20 |             120 |
| Red    |     5 |          8 |              48 |
| Blue   |    10 |          6 |              36 |
| Green  |    25 |          4 |              24 |
| Black  |   100 |          2 |              12 |

**Each player starts with 500 "points"** (20×1 + 8×5 + 6×10 + 4×25 + 2×100 = 500).

This also matches the 500 starting chips in the roulette app, so things stay consistent if you want to move real chips around during poker/blackjack and use the app only for roulette.

### If you have fewer chips than that
Scale down proportionally. Just keep the ratio **whites ≥ reds ≥ blues ≈ greens ≥ blacks**. A smaller version that still works:

| White | Red | Blue | Green | Black | Total value |
|------:|----:|-----:|------:|------:|------------:|
|    10 |   6 |    4 |     2 |     1 |         200 |

Then set starting chips in the app to 200 by editing `STARTING_CHIPS` at the top of `server.js`.

### If you have more chips
Bump everything up proportionally and raise `STARTING_CHIPS` to match — 1000 or even 2000 is fun because spinning feels meatier.

---

## 🌙 Suggested night flow

A 6-player casino + Mario Kart night works well in about **3–4 hours**. Here's a rhythm:

**1. Welcome & chips (15 min)**
Hand out starting stacks. Explain chip values. Everyone opens the roulette site on their phone so tech issues get sorted while they're still on snacks.

**2. Poker — Texas Hold'em (60–75 min)**
Cash game, not tournament, so people can step away. Suggested blinds: small blind = 1 white, big blind = 1 red (5). Rebuys allowed at 100 until minute 45, then it's "play what you've got."

**3. Blackjack (30–40 min)**
One person deals (rotate every 15 min so the dealer gets to play too). House pays 3:2 on blackjack. Minimum bet 5 (1 red), max 50.

**4. Roulette on the app — the main event (30–45 min)**
This is where the interactive site shines — everyone around the TV, phones in hand. Do 8–10 spins. Let someone who isn't winning call "all in on red" for drama.

**5. Mario Kart (60 min)**
Best way: convert remaining chips into **power-ups or handicaps**:
- 50 chips → swap places with leader after lap 1
- 100 chips → start with 3 mushrooms
- 200 chips → ban blue shells for one race
- Whoever has the most chips going into Mario Kart gets last pick of character/kart

Or simpler: chip leader = champion of the night, winner of the Mario Kart GP gets a bonus title.

**6. Wind-down**
Total up chips. Give the leader a silly trophy, loser does the dishes, etc.

---

## 🛠 Tweaks you might want

Open `server.js` and edit these at the top:

```js
const STARTING_CHIPS = 500;  // change to match your chip stack value
```

Edit `public/phone.html` to change the chip denominations on the phone — search for `.d-1`, `.d-5`, `.d-10`, `.d-25`, `.d-100`.

---

## 📁 File structure

```
casino-roulette/
├── server.js          ← Node.js server (run this)
├── public/
│   ├── display.html   ← PC display (wheel + leaderboard)
│   └── phone.html     ← Phone betting interface
└── README.md          ← this file
```

---

Have a great night! 🃏🎲🎮
