<div align="center">

# Smriti-NER

**A Cognitive Gaming and Memory Assistance Platform for Elderly People Living with Dementia in North East India**
*(your data is stored locally giving you all privacy :))*

[![Live Demo](https://img.shields.io/badge/LIVE%20DEMO-VISIT%20SITE-2ea44f?style=for-the-badge&logo=github)](https://enaksheexe.github.io/Smriti-NER/)
[![GitHub Stars](https://img.shields.io/github/stars/enaksheexe/Smriti-NER?style=for-the-badge&logo=github&color=eab308)](https://github.com/enaksheexe/Smriti-NER/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/enaksheexe/Smriti-NER?style=for-the-badge&logo=github&color=0284c7)](https://github.com/enaksheexe/Smriti-NER/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/enaksheexe/Smriti-NER?style=for-the-badge&logo=github&color=dc2626)](https://github.com/enaksheexe/Smriti-NER/issues)

</div>

---

## Why I Built This

When I looked at most cognitive therapy and dementia care apps out there, I noticed two big problems for families in **North East India**:
1. Almost all of them stop working the moment your internet gets slow or disconnects.
2. They use words, faces, and places that feel completely foreign to our elders.

So I built **Smriti-NER**! My goal was to create a calm, gentle, and culturally familiar space built around the languages, landmarks, and daily life of North East India (Assam, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Arunachal Pradesh, and Sikkim). Everything runs offline and stores each person's data right on their own device, so families get complete privacy without needing any cloud account :)

---

## Live Deployment

You can try the live app right here: **[https://enaksheexe.github.io/Smriti-NER/](https://enaksheexe.github.io/Smriti-NER/)**

---

## How the App Flows

Here is a simple picture of how everything connects when someone opens Smriti-NER:

```mermaid
flowchart TD
    A["Open Smriti-NER"] --> B{"Signed in?"}
    B -- "No" --> C["Public Home Page & About"]
    C --> D["Sign in or Create Family Account"]
    D --> E["Pick NER Language + Save Locally"]
    B -- "Yes" --> F["Personal Home Page"]
    E --> F

    F --> G["Games: Memory Match, Word Recall, Daily Orientation"]
    F --> H["Daily Routine + AI Voice Alarms + 30-Day Heatmap"]
    F --> I["Memory Album for Reminiscence Therapy"]
    F --> J["Caregiver Insights + 500m Safe Area + Alerts"]
    F --> K["Floating SOS Button"]
```

---

## What I Built Inside (Detailed Breakdown)

### 1. Bilingual Support Across 9 Languages
Elders feel much more comfortable when they see their own mother tongue next to English. Right when you create an account (or anytime in **Profile**), you can pick your preferred language along with English:
- **Assamese** (`অসমীয়া`)
- **Bengali** (`বাংলা`)
- **Manipuri / Meitei** (`মৈতৈলোন্`)
- **Khasi** (`Ka Ktien Khasi`)
- **Mizo** (`Mizo ṭawng`)
- **Nagamese**
- **Nepali** (`नेपाली`)
- **Hindi** (`हिन्दी`)
- **English only**

### 2. Private Per-User Local Database
I did not want random dummy data showing up before someone logs in, and I did not want personal family data sitting on a remote server.
- When you are signed out, the app only shows the public landing page.
- Once you create an account or sign in, all of your routines, memories, game scores, and alerts are saved in your browser's `localStorage` under your own email.
- Signing out clears the active screen, and signing back in brings your exact data right back :)

### 3. Adaptive Cognitive Games
I built three gentle games with no harsh timers or penalties, and they automatically adjust difficulty (`Level 1` to `Level 4`) based on how the last few sessions went:

```mermaid
flowchart LR
    A["Play a Game"] --> B["Calculate Session Accuracy"]
    B --> C["Save to Local History"]
    C --> D{"Average of Last 3 Sessions"}
    D -- "85% or higher" --> E["Suggest Level 4"]
    D -- "65% to 84%" --> F["Suggest Level 3"]
    D -- "45% to 64%" --> G["Suggest Level 2"]
    D -- "Below 45%" --> H["Keep at Level 1"]
```

- **Memory Match**: Flip cards featuring familiar NER icons and bilingual names like Kaziranga, Majuli Island, Kamakhya Temple, Gamosa, Hornbill, Tea Leaves, Bamboo, and Loktak Lake.
- **Word Recall**: Shows a short list of regional words (like Brahmaputra, Lachit Borphukan, Tawang, Jorhat, Sivasagar) for 18 seconds, then lets the patient tick off the words they remember.
- **Daily Orientation**: Gentle everyday grounding questions about the day of the week, time of day, month, and regional landmarks.

### 4. Daily Routine, AI Voice Alarms & 30-Day Heatmap
Keeping a steady routine helps a lot with dementia care:
- You can add daily tasks (Medicine, Walk, Meal, or Other) with a scheduled time.
- When a task is due (or when you tap the bell icon), the app plays a gentle chime and speaks the reminder aloud using the browser's built-in voice (`speechSynthesis`).
- Every day's progress is tracked on a **30-day heatmap**:
  - **Green**: most tasks done
  - **Yellow**: some tasks done
  - **Red**: nothing ticked off
  - **Cream**: no routine set that day
- If there are **two red days in a row**, the app shows a gentle notice so the caregiver knows to check in.

### 5. Personal Memory Album (Reminiscence Therapy)
Families can add photos, names, relations, and short stories about loved ones or special events (like Bihu or a family trip). There is also a **Read aloud** button on every card so the patient can listen to the story calmly whenever they want :)

### 6. Caregiver Insights, 500m Safe Zone & SOS
I wanted caregivers to have a simple, stress-free dashboard without complicated charts:

```mermaid
flowchart TD
    A["Patient Uses App"] --> B["Plays Games"]
    A --> C["Location Checked Against Home Point"]
    A --> D["Taps Floating SOS Button"]

    B --> E["Updates Accuracy Trend Chart & AI Insight"]
    C -- "Beyond Saved Radius" --> F["Speaks Gentle Warning + Logs Wandering Alert"]
    D --> G["Speaks 'I need help. Please come.' + Logs SOS Alert"]

    E --> H["Caregiver Dashboard"]
    F --> H
    G --> H
```

- **Accuracy Trend & AI Insight**: A clean line chart of the last 14 sessions paired with a plain-English summary (for example, suggesting shorter morning sessions if accuracy dips).
- **Per-Game Standing**: Shows total sessions played, average accuracy, and the next suggested level for each game.
- **Wandering Alert**: Caregivers can save a home location and set a safe radius (default `500 m`, adjustable from `100 m` to `2000 m`). If the device moves outside the safe zone, the app speaks a gentle warning and logs an alert with a map link.
- **Floating SOS Button**: Always visible at the bottom-right once signed in. One tap speaks `"I need help. Please come."` aloud and records an SOS alert with coordinates in the Caregiver dashboard.

---

## Mobile-Friendly & Gentle Design

I designed the interface specifically for elderly hands and small screens:
- Warm cream background (`#FDF8F1`), high-contrast dark text, and calm teal/terracotta accents.
- Large tap targets (`44px+`), clean SVG icons (no cluttered visuals), and a collapsible mobile menu so it works smoothly on phones, tablets, and desktops.

---

## Project Structure

```text
smriti-ner/
├── index.html             # App entry point
├── styles.css             # Warm cream theme & mobile-responsive styles
├── server.js              # Lightweight local Node.js static server
├── package.json           # npm start / dev script
├── assets/
│   └── hero-couple.jpg    # Hero illustration
└── src/
    ├── app.js             # Router, navbar, SOS button, alarm checker
    ├── store.js           # Per-user localStorage database & stats
    ├── voice.js           # Gentle chime & Web Speech API voice helper
    ├── icons.js           # Clean inline SVG icons
    ├── data/
    │   ├── languages.js   # 9 NER languages + translations
    │   └── content.js     # Culturally rooted games & orientation data
    └── pages/
        ├── home.js        # Landing hero, feature cards & About page
        ├── auth.js        # Sign in & Create account
        ├── profile.js     # Patient & caregiver profile editor
        ├── games.js       # Games hub, Memory Match, Word Recall, Orientation
        ├── routine.js     # Daily routine list, AI alarms & 30-day heatmap
        ├── album.js       # Memory album & read-aloud cards
        └── caregiver.js   # Analytics chart, geofence & alert log
```

---

## Running It Locally

You don't need any build tools or external packages to run this:

```bash
git clone https://github.com/enaksheexe/Smriti-NER.git
cd Smriti-NER
npm start
```

Then open **`http://127.0.0.1:5173`** in your browser!

---

## Note on Medical Care

Smriti-NER is built to support cognitive wellbeing and daily care at home, **not** to replace medical advice or treatment. Please always consult a qualified clinician for diagnosis and care decisions.
