# 🕌 Pallapatti One — பள்ளப்பட்டி ஒன்

[![Status](https://img.shields.io/badge/Status-Live%20%26%20Free-10b981?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)
[![Build](https://img.shields.io/badge/Build-clay--v15--u43-4f7df3?style=for-the-badge)](https://github.com/sheikktj/pallapatti-one/releases)
[![UI](https://img.shields.io/badge/UI-3D%20Clay%20%26%20Aurora-8b5cf6?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)
[![Bilingual](https://img.shields.io/badge/Language-Tamil%20%26%20English-f59e0b?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)
[![Push](https://img.shields.io/badge/Push-OneSignal%20v16-ef4444?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)

**பள்ளப்பட்டி (கரூர் மாவட்டம்) நகரத்திற்கான 100% இலவச இருமொழி (தமிழ் & English) 3D Clay UI டிஜிட்டல் வழிகாட்டி, பேருந்து நேரங்கள் & ஊர் சேவைகள் செயலி.**  
GitHub Pages, Google Sheets + Apps Script (`Code.gs`, `OneSignalPush.gs`), OneSignal Web Push மற்றும் Android Native Background Notifications ஆகியவற்றுடன் வடிவமைக்கப்பட்டுள்ளது.

---

## 🌐 நேரடிச் செயலி & பதிவிறக்கம் | Live App & Direct Downloads

| தளம் / Platform | நேரடி இணைப்பு / Direct Link | பயன்பாட்டுக் குறிப்பு |
| :--- | :--- | :--- |
| 🌐 **Live Web App (PWA)** | **[https://sheikktj.github.io/pallapatti-one/](https://sheikktj.github.io/pallapatti-one/)** | Chrome / Safari-இல் உடனடியாகத் திறக்கலாம் |
| 🤖 **Android Direct APK** | **[⬇️ Download PallapattiOne-User.apk (v43)](https://github.com/sheikktj/pallapatti-one/releases/latest/download/PallapattiOne-User.apk)** | நேரடி APK பதிவிறக்கம் ([Releases](https://github.com/sheikktj/pallapatti-one/releases) / [Actions](https://github.com/sheikktj/pallapatti-one/actions)) |
| 🍎 **iPhone Direct Install** | **[📲 Install on iPhone (Safari PWA)](https://sheikktj.github.io/pallapatti-one/)** | Safari → **Share (⬆️)** → **Add to Home Screen** (100% Free) |

---

## ✨ முக்கிய சிறப்புகள் | Key Features

### 1. 🎨 3D Clay UI & Soft Aurora Glow
* மென்மையான 3D Clay கார்டுகள், உயர்ந்த பொத்தான்கள், Light / Dark தீம் ஆதரவு.
* தமிழ் மற்றும் ஆங்கிலம் (TA / EN) உடனடி மொழி மாற்றம்.

### 2. 🚌 382+ பேருந்து நேரங்கள் & துல்லியத் தேடல்
* பள்ளப்பட்டி வழியாகச் செல்லும் பேருந்துகளின் புறப்படும் நேரங்கள் மற்றும் வழித்தடத் தேடல்.
* `Er` போன்ற சுருக்கத் தேடல்களிலும் தவறான பொருத்தங்கள் இல்லாத துல்லியமான Filter (`u42`).
* 5 / 10 / 15 நிமிடங்களுக்கு முன்பான Bus Alert நினைவூட்டல்கள்.

### 3. 🏪 ஊர் சேவைகள் & Admin கோரிக்கை (u41)
* மருத்துவம், ஆட்டோ, எலக்ட்ரீஷியன், பிளம்பர், மண்டபம், கல்வி, அரசு சேவைகள் உள்ளிட்ட 21+ பிரிவுகள்.
* User App-இல் நேரடியாகத் தரவு மாற்றாமல், அனைத்துப் புதிய கோரிக்கைகளையும் **P1 Admin** புகார்கள் பிரிவுக்கு அனுப்பும் பாதுகாப்பு அமைப்பு.

### 4. 🔴 Live Notice Board & OneSignal Push (u43)
* `Notices` Google Sheet வழியாக நேரடி அறிவிப்புப் பலகை ஒத்திசைவு.
* **Chrome & iPhone (Safari Home Screen):** OneSignal SDK v16 Web Push (`OneSignalSDKWorker.js` & `OneSignalSDKUpdaterWorker.js`).
* **Android APK:** `UpdatePollJobService` & `BootReceiver` மூலம் ஆப் மூடியிருந்தாலும் பின்னணி அறிவிப்புகள்.
* **Apps Script Auto-Push:** `OneSignalPush.gs` + 5-நிமிட Trigger (`ONESIGNAL_REST_API_KEY` Script Properties-இல் பாதுகாப்பாக உள்ளது).

### 5. 🆘 Emergency SOS & Offline PWA
* அவசரத் தொடர்பு எண்கள், WhatsApp புகார்/பகிர்வு வசதி, மற்றும் Offline Auto-Retry Queue.
* `sw.js` Cache + `version.json` Auto-Update சரிபார்ப்பு.

---

## 🗂️ கோப்புக் கட்டமைப்பு | Project Structure

```text
pallapatti-one/
├── index.html                        # User App entry + OneSignal v16 SDK
├── app.js                            # Core bus search, directory & UI logic
├── user-only-patch.js                # Live sync, Admin bridge, Push & Settings
├── user-only-patch.css               # 3D Clay UI, Aurora & iOS safe-area styles
├── sw.js                             # Offline PWA cache & network fallback
├── OneSignalSDKWorker.js             # OneSignal main service worker
├── OneSignalSDKUpdaterWorker.js      # OneSignal updater service worker
├── version.json                      # Live build version & release notes
├── buses.json                        # 382+ Pallapatti bus schedules
├── extra-services.json               # Local directory datasets
├── android-app/                      # Native Android User APK (v43)
│   └── app/src/main/java/com/pallapattione/user/
│       ├── MainActivity.java
│       ├── UpdatePollJobService.java
│       └── BootReceiver.java
└── .github/workflows/
    └── build-user-apk.yml            # GitHub Actions APK build workflow
git checkout -- README.md 2>/dev/null || rm -f README.md
cd
cat << 'EOF' > README.md
# Pallapatti One — பள்ளப்பட்டி ஒன்

[![Status](https://img.shields.io/badge/Status-Live%20%26%20Free-10b981?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)
[![Build](https://img.shields.io/badge/Build-clay--v15--u43-4f7df3?style=for-the-badge)](https://github.com/sheikktj/pallapatti-one/releases)
[![Push](https://img.shields.io/badge/Push-OneSignal%20v16-ef4444?style=for-the-badge)](https://sheikktj.github.io/pallapatti-one/)

பள்ளப்பட்டி (கரூர் மாவட்டம்) நகரத்திற்கான 100% இலவச இருமொழி (தமிழ் & English) 3D Clay UI செயலி.

## Direct Download & Install

| Platform | Direct Link | Note |
| :--- | :--- | :--- |
| Android APK | [Download PallapattiOne-User.apk](https://github.com/sheikktj/pallapatti-one/releases/latest/download/PallapattiOne-User.apk) | v43 APK ([Releases](https://github.com/sheikktj/pallapatti-one/releases) / [Actions](https://github.com/sheikktj/pallapatti-one/actions)) |
| iPhone PWA | [Install on iPhone (Safari)](https://sheikktj.github.io/pallapatti-one/) | Share -> Add to Home Screen |
| Web App | [Open Live App](https://sheikktj.github.io/pallapatti-one/) | Chrome / Safari |

## Key Features

- 382+ Bus Schedules & accurate route search (`u42`)
- 21+ Local Services & P1 Admin request bridge (`u41`)
- Live Notice Board + OneSignal Web/iPhone Push + Apps Script 5-min trigger (`u43`)
- Android APK (`v43`) background `JobScheduler` & `BootReceiver` alerts
- Offline PWA cache (`sw.js`) & `version.json` auto-update

## Project Structure

- `index.html`, `app.js`, `user-only-patch.js`, `user-only-patch.css`
- `sw.js`, `OneSignalSDKWorker.js`, `OneSignalSDKUpdaterWorker.js`, `version.json`
- `buses.json`, `extra-services.json`
- `android-app/` & `.github/workflows/build-user-apk.yml`

## Changelog

- `clay-v15-u43`: OneSignal Push + `OneSignalPush.gs` + Android APK v43 background alerts
- `clay-v15-u42`: Bus route search accuracy fix
- `clay-v15-u41`: Admin request routing
- `clay-v15-u40`: Android APK & iPhone PWA safe-area support
