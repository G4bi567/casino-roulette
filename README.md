Voici une version entièrement mise à jour de ton `README.md` \! J'ai intégré toutes les nouvelles fonctionnalités massives que nous avons créées (le moteur physique, le mode Virtuel/Réel, le panneau Admin, les selfies pour les avatars, le tapis interactif avec les mises à cheval, les statistiques et le système "Prêt").

Tu peux copier-coller ceci pour remplacer ton ancien `README.md`. Je te l'ai gardé en anglais pour conserver le style d'origine, mais avec toutes les nouveautés \!

-----

# 🎰 Maison de la Roue — Casino Night

Interactive roulette for your casino + Mario Kart night.
PC shows the realistic physics wheel, table, and stats. Players take selfies and place advanced bets on an interactive mat from their phones. The Game Master controls the flow via a secret Admin panel\!

-----

## 🌟 New Features

  - **Real-time Physics Engine:** The ball realistically spins, loses momentum, hits the diamonds ("the kick"), and bounces over the frets before settling.
  - **Virtual vs. Real Mode:** Play with the built-in physics wheel (Virtual) OR use a physical roulette wheel on your table and just use the app as the banker (Real).
  - **Interactive Phone Mat:** Tap on intersections to place Splits, Corners, Streets, and Sixains just like a real casino table.
  - **Player Selfies:** Players tap their avatar on their phone to take a live selfie that appears on the main TV\!
  - **Game Master Admin Panel:** Secret control center to give out chips, kick players, force spins, or manually input physical wheel results.
  - **Jackpot Animations:** Winning over 1,000 chips triggers a massive coin rain on the main display\!

-----

## 🚀 How to run it (5 minutes)

### What you need

  - A PC with **Node.js** installed (any recent version — no npm packages required, this uses only Node's built-ins)
  - Everyone (you + players) on the **same WiFi network**
  - A screen to show the PC display (a TV/monitor is highly recommended\!)

### Step 1 — Install Node.js (if you don't have it)

Download from [https://nodejs.org](https://nodejs.org) (take the LTS version). Install with defaults.

### Step 2 — Start the server

Open a terminal in the `casino-roulette` folder and run:

```bash
node server.js
```

You'll see output like:

```
🎰  Maison de la Roue en ligne
     Écran principal:  http://localhost:3000/display
     Téléphones:
       →  http://192.168.1.42:3000/
     Maitre du Jeu (Admin): http://localhost:3000/admin
```

### Step 3 — Open the display on your PC

In a browser, open the IP address shown in your terminal with `/display` at the end:
**[http://192.168.1.42:3000/display](https://www.google.com/search?q=http://192.168.1.42:3000/display)**
*(Press F11 for fullscreen — looks way better.)*

### Step 4 — Game Master setup (Admin)

On your own phone (or a hidden browser tab), open the Admin panel:
**[http://192.168.1.42:3000/admin](https://www.google.com/search?q=http://192.168.1.42:3000/admin)**
Here you can switch between **Virtual Mode** (45s auto-timer) or **Real Mode** (manual input).

### Step 5 — Everyone joins from their phone

Each player connects their phone to the **same WiFi**, opens a browser, and goes to the main IP address: **[http://192.168.1.42:3000](http://192.168.1.42:3000)**. They type their name, choose their starting chips, and take a selfie\!

> 💡 **Tip**: Make a QR code at qrserver.com pointing to that URL and display it on the TV before starting — way easier than typing.

### 🛟 If phones can't connect

  - Make sure the phones are on the **same WiFi network** as your PC
  - Windows Firewall might block port 3000. Temporarily change your WiFi network profile to **Private**, or turn off the firewall for Private networks during the party.

-----

## 🎮 How to play

### Virtual Mode (Auto-Spin)

  - **Betting phase (45s)**: Pick a chip value, then tap the interactive mat. Tap *exactly* on the lines to place Split or Corner bets\!
  - **Ready System**: Once a player is done, they tap **"Prêt" (Ready)**. If all players are ready, the wheel spins immediately, skipping the rest of the 45s timer\!
  - **Payout**: Wheel stops, the giant table slides up on the TV, highlighting all winning cells. Chips are auto-paid\!

### Real Mode (Physical Roulette Wheel)

  - Select **"Roulette Réelle"** in the Admin Panel. The timer disappears.
  - Players place their bets on their phones.
  - You (the dealer) spin your physical, real-life roulette wheel.
  - When the real ball lands, type the winning number into your Admin Panel. The TV will instantly align, show the winning animations, and pay everyone out\!

### Payouts

  - Straight number: **35 : 1**
  - Split (2 numbers): **17 : 1**
  - Street (3 numbers): **11 : 1**
  - Corner (4 numbers): **8 : 1**
  - Sixain (6 numbers): **5 : 1**
  - Red/Black, Odd/Even, 1–18 / 19–36: **1 : 1**
  - Dozens and Columns: **2 : 1**

-----

## 🪙 Chip distribution — 6 players

If using real physical chips for Poker/Blackjack before playing the Roulette app, here's a clean setup that matches how real casinos value chips:

| Color  | Value | Per player | 6 players total |
| ------ | -----:| ----------:| ---------------:|
| White  |     1 |         20 |             120 |
| Red    |     5 |          8 |              48 |
| Blue   |    10 |          6 |              36 |
| Green  |    25 |          4 |              24 |
| Black  |   100 |          2 |              12 |

**Each player starts with 500 "points"** (20×1 + 8×5 + 6×10 + 4×25 + 2×100 = 500).

When players log into the Roulette app on their phones, they can type `500` as their starting amount to reflect their physical chip stack\!

-----
