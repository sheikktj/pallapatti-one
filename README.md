# 🕌 Pallapatti One — பள்ளப்பட்டி ஒன்

> **நம்ம ஊர் நம்ம ஆப்** • *v1.10.1 PRO • 3D Clay User-Only PWA Edition (`clay-v15-u18`)*

[![Live App](https://img.shields.io/badge/Live%20PWA-sheikktj.github.io%2Fpallapatti--one-0f766e?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)
[![Edition](https://img.shields.io/badge/Edition-User--Only%203D%20Clay-4f7df3?style=for-the-badge)]()
[![Offline](https://img.shields.io/badge/Offline%20Ready-Service%20Worker%20PWA-10b981?style=for-the-badge)]()

**Pallapatti One (பள்ளப்பட்டி ஒன்)** என்பது பள்ளப்பட்டி (கரூர் மாவட்டம், தமிழ்நாடு) ஊர் மக்களுக்காக உருவாக்கப்பட்ட முழுமையான, ஆஃப்லைனில் இயங்கும் **3D Clay Progressive Web App (PWA)** ஆகும்.

பேருந்து நேரங்கள் (**382 பேருந்துகள்**), அவசர எண்கள் (Emergency SOS), ஊர் சேவைகள் (**15 சேவைகள்**), இஸ்லாமிய தகவல்கள் (ஹிஜ்ரி காலண்டர், ஜகாத், துஆக்கள்), நேரடி அறிவிப்புப் பலகை மற்றும் பேருந்து புறப்படும் முன்பு ஒலிக்கும் ஸ்மார்ட் அலர்ட் அமைப்பு அனைத்தும் ஒரே இடத்தில் இணைக்கப்பட்டுள்ளன.

---

## 🌐 நேரடி செயலி (Live URL)

- **User PWA:** https://sheikktj.github.io/pallapatti-one/

---

## ✨ முக்கிய சிறப்பம்சங்கள் (Key Features)

### 1. 🎨 3D Clay UI & Soft Aurora Glow (`u18`)
- மென்மையான **3D Claymorphism** கார்டுகள், பச்சை-தங்க 3D `logo.png` சின்னம் மற்றும் **தமிழ் / English** இருமொழி ஆதரவு.
- பின்னணியில் மென்மையாக நிறம் மாறும் **Soft Pastel Aurora Glow** (Mint, Aqua, Lavender, Rose-Peach) — Settings-இல் `ON / OFF` செய்துகொள்ளலாம்.
- **Light / Dark Mode** மற்றும் **எழுத்து அளவு (`A+`)** மாற்றும் வசதி.

### 2. 🚌 382 பேருந்து நேரங்கள் & ஸ்மார்ட் அலர்ட் (`sound.js` + `user-only-patch.js`)
- முழுமையான **382 பேருந்து** அட்டவணை (`buses.json`) ஆஃப்லைனிலும் வேகமாக இயங்கும்.
- பேருந்து புறப்படுவதற்கு **5 / 10 / 15 நிமிடங்களுக்கு முன்பு** தானாக ஒலிக்கும் **Loud Alert Siren** + முழுத்திரை அலர்ட் பெட்டி + `🔇 Stop Alert` பொத்தான்.
- ஒவ்வொரு பொத்தானுக்கும் **Soft Click Sound** மற்றும் அலர்ட் **Vibration** (Settings-இல் கட்டுப்படுத்தலாம்).
- பேருந்து அலர்ட் செயலில் இருக்கும்போது திரை அணைந்து timer நிற்காமல் இருக்க **Screen Wake Lock** பாதுகாப்பு.
- Browser Notification அனுமதி நிலை மற்றும் `Blocked` நிலையில் இருக்கும்போது 2-படி வழிகாட்டி.

### 3. 🚨 அவசர உதவி (Emergency SOS) & இன்ஸ்டால் ஆப் பட்டை
- முகப்பில் உள்ள **Emergency SOS** பட்டைக்கு நேர் கீழே 3D Clay வடிவமைப்பில் **`📲 இன்ஸ்டால் ஆப்` (`Install App`)** பட்டை.
- ஒரே தட்டில் PWA நிறுவல் (`beforeinstallprompt`) அல்லது 3-படி Chrome நிறுவல் வழிகாட்டி.

### 4. 📢 சிகப்பு Blink Notice Board & Admin Live Sync
- முகப்பு அறிவிப்புப் பலகை (Notice Board) கவனத்தை ஈர்க்கும் சிகப்பு நிறத்தில் Blink ஆகும்.
- **Google Apps Script Web App URL (`LIVE_API_URL`)** இணைக்கப்பட்டதும், தனி Admin App-இலிருந்து பதிவிடும் அறிவிப்புகள் `🔴 LIVE` எனத் தானாகப் புதுப்பிக்கப்படும் (3 நிமிட இடைவெளியில்).

### 5. ⚙️ முழுமையான இருமொழி Settings பக்கம் & Android Back பாதுகாப்பு
- கீழ் பட்டியில் 5 தாவல்கள்: **முகப்பு (Home)** · **பேருந்து (Buses)** · **பட்டியல் (Directory)** · **ஊர் (Town)** · **அமைப்புகள் (Settings)**.
- **Settings 5 பிரிவுகள்:**
  1. ஒலி & அலர்ட் அமைப்புகள் (Soft Click, Vibration, Notification, Siren Test / Stop)
  2. என் பேருந்து அலர்ட்கள் (5 / 10 / 15 நிமிடம் தேர்வு, Wake Lock நிலை, அலர்ட் பட்டியல்)
  3. தோற்றம் & மொழி (Soft Aurora ON/OFF, தமிழ்/English, A+, Light/Dark)
  4. செயலி & தரவு புதுப்பிப்பு (Refresh Data, Clear Cache & Update, Install App)
  5. உதவி & தகவல் (Report Correction — Google Sheet / WhatsApp / Copy, Share App, About)
- **All-Tab Android Back Guard & Double-Back Exit:** Settings / மற்ற தாவல்களில் Back அழுத்தினால் முகப்புக்குத் திரும்பும்; முகப்பில் 2 வினாடிகளுக்குள் இருமுறை Back அழுத்தினால் மட்டுமே வெளியேறும்.

### 6. 🔒 சுத்தமான User-Only பாதுகாப்பு & ஆஃப்லைன் PWA
- Admin பொத்தான்கள், `#admin` இணைப்புகள் மற்றும் `+ Add` பொத்தான்கள் User பதிப்பில் முழுமையாகத் தடுக்கப்பட்டுள்ளன.
- `sw.js` (Service Worker `pallapatti-one-clay-v15-u18`) அனைத்து 11 முக்கியக் கோப்புகளையும் ஆஃப்லைன் பயன்பாட்டிற்காகச் சேமிக்கிறது.
- துல்லியக் குறைபாடு காரணமாக கிப்லா திசைகாட்டி மட்டும் சுத்தமாக நீக்கப்பட்டு, ஹிஜ்ரி காலண்டர் உள்ளிட்ட மற்ற இஸ்லாமிய கருவிகள் தக்கவைக்கப்பட்டுள்ளன.

---

## 📁 கோப்பு அமைப்பு (Project Structure)

```text
pallapatti-one/
├── index.html              # முக்கிய PWA முகப்புப் பக்கம் (3D Clay v15)
├── styles.css              # அசல் 3D Clay வடிவமைப்பு CSS
├── app.js                  # முக்கிய செயலி தர்க்கம் (Buses, Directory, Town, i18n)
├── buses.json              # 382 பள்ளப்பட்டி பேருந்து நேரத் தரவுகள்
├── sound.js                # Web Audio API Soft Clicks & Loud Siren Alert engine
├── user-only-patch.css     # User-Only மறைப்பு, Notice Blink, Settings, Install Bar & Soft Aurora CSS
├── user-only-patch.js      # Settings பக்கம், Bus Alerts, Wake Lock, Back Guard, Live Sync & Aurora JS
├── sw.js                   # Offline Service Worker (Cache: pallapatti-one-clay-v15-u18)
├── manifest.webmanifest    # PWA Manifest (Installable Home Screen App)
├── logo.png                # பச்சை-தங்க 3D Pallapatti One சின்னம்
├── logo-192.png            # PWA Icon (192x192)
└── README.md               # இந்த ஆவணம்
```

---

## 🔗 Admin App & Google Sheet நேரடி இணைப்பு (Optional Live Sync)

இந்த User App-ஐ தனி **Admin App + Google Sheet (Google Apps Script)** உடன் இணைக்க `user-only-patch.js` கோப்பின் முதல் 4 வரிகளில் கீழே உள்ள மதிப்புகளை அமைக்கவும்:

```javascript
const REPORT_WHATSAPP = '91XXXXXXXXXX'; // தவறு திருத்தம் (Report) பெறும் WhatsApp எண்
const LIVE_API_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec'; // Apps Script Web App URL
```

### எதிர்பார்க்கப்படும் Apps Script API வடிவம்

- **GET (`?action=all`)** — Notice Board & Settings புதுப்பிப்பு:
  ```json
  {
    "ok": true,
    "notices": [
      { "titleTa": "அறிவிப்பு", "titleEn": "Notice", "message": "", "info": "Time" }
    ],
    "settings": { "report_whatsapp": "91XXXXXXXXXX" },
    "buses": []
  }
  ```
- **POST (`action: "report"`)** — பயனர் தவறு திருத்தப் புகார்:
  ```json
  {
    "action": "report",
    "catLabel": "User Settings Report",
    "itemLabel": "Bus / Shop Name",
    "reasonLabel": "Correction details",
    "reporter": "User App"
  }
  ```

---

## 🛠️ Termux (Android) வழியாக சோதனை & GitHub Pages பதிவேற்றம்

### 1. Local Server-இல் சோதிக்க
```bash
cd ~/pallapatti-one
python3 -m http.server 8080
```
Chrome உலாவியில் `http://127.0.0.1:8080` திறந்து சோதிக்கலாம்.

### 2. JavaScript Syntax பிழைச் சோதனை
```bash
cd ~/pallapatti-one
for f in app.js sound.js user-only-patch.js sw.js; do
  node --check "$f" && echo "OK : $f"
done
```

### 3. GitHub Pages-இல் புதுப்பித்து வெளியிட
```bash
cd ~/pallapatti-one
git add -A
git commit -m "Update Pallapatti One"
git push -u origin HEAD
```
Push முடிந்த 1–2 நிமிடங்களில் செயலியில் **Settings → 🧹 Clear Cache & Update** தட்டினால் புதிய பதிப்பு உடனே ஏறும்.

---

## 📜 பதிப்பு வரலாறு (Changelog Highlights)

| பதிப்பு | முக்கிய மாற்றங்கள் |
| :--- | :--- |
| **`clay-v15-u5 / u6`** | 3D Clay v15 User-Only மீட்டெடுப்பு, `logo.png`, 5-பிரிவு Settings பக்கம், MutationObserver loop திருத்தம் |
| **`clay-v15-u7`** | முழு இருமொழி (தமிழ்/English) Settings மற்றும் Back பட்டன் திருத்தம் |
| **`clay-v15-u8`** | 11 கோப்புகளுக்கு முழு Offline Cache (`sw.js`), Double-Back Exit, Screen Wake Lock, Live Notice & Sheet Report Sync |
| **`clay-v15-u15`** | **`நம்ம ஊர் நம்ம ஆப்`** முகப்பு வாசகம், Emergency SOS கீழே 3D Clay **`இன்ஸ்டால் ஆப்`** பட்டை |
| **`clay-v15-u17`** | கிப்லா திசைகாட்டி சுத்தமாக நீக்கம்; ஹிஜ்ரி காலண்டர் உள்ளிட்ட இஸ்லாமிய கருவிகள் தக்கவைப்பு |
| **`clay-v15-u18`** | **Soft Pastel Aurora Glow** பின்னணி (Light + Dark Mode) மற்றும் Settings ON/OFF கட்டுப்பாடு |

---

## 📲 நிறுவுவது எப்படி? (Install on Mobile)

1. Android Chrome-இல் https://sheikktj.github.io/pallapatti-one/ திறக்கவும்.
2. முகப்பில் உள்ள **`📲 இன்ஸ்டால் ஆப்`** பட்டையை (அல்லது Chrome மெனு `⋮` → **Install app / Add to Home screen**) தட்டவும்.
3. முகப்புத் திரையில் (Home Screen) **Pallapatti One** ஐகான் சேரும் — அதன்பிறகு இணையம் இல்லாமலும் வேகமாகப் பயன்படுத்தலாம்.
