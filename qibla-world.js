(() => {
  const KAABA_LAT = 21.422487;
  const KAABA_LON = 39.826206;
  const LOC_KEY = 'p1_qibla_loc_v2';

  const PRESETS = [
    { id: 'pallapatti', ta: 'பள்ளப்பட்டி (கரூர்)', en: 'Pallapatti (Karur)', lat: 10.7220, lon: 77.8950 },
    { id: 'karur', ta: 'கரூர்', en: 'Karur', lat: 10.9601, lon: 78.0766 },
    { id: 'coimbatore', ta: 'கோயம்புத்தூர்', en: 'Coimbatore', lat: 11.0168, lon: 76.9558 },
    { id: 'chennai', ta: 'சென்னை', en: 'Chennai', lat: 13.0827, lon: 80.2707 },
    { id: 'trichy', ta: 'திருச்சி', en: 'Trichy', lat: 10.7905, lon: 78.7047 },
    { id: 'madurai', ta: 'மதுரை', en: 'Madurai', lat: 9.9252, lon: 78.1198 },
    { id: 'erode', ta: 'ஈரோடு', en: 'Erode', lat: 11.3410, lon: 77.7172 },
    { id: 'bengaluru', ta: 'பெங்களூரு', en: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
    { id: 'mumbai', ta: 'மும்பை', en: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { id: 'dubai', ta: 'துபாய் (UAE)', en: 'Dubai (UAE)', lat: 25.2048, lon: 55.2708 },
    { id: 'riyadh', ta: 'ரியாத் (Saudi)', en: 'Riyadh (Saudi)', lat: 24.7136, lon: 46.6753 },
    { id: 'singapore', ta: 'சிங்கப்பூர்', en: 'Singapore', lat: 1.3521, lon: 103.8198 },
    { id: 'kualalumpur', ta: 'கோலாலம்பூர்', en: 'Kuala Lumpur', lat: 3.1390, lon: 101.6869 },
    { id: 'london', ta: 'லண்டன் (UK)', en: 'London (UK)', lat: 51.5074, lon: -0.1278 },
    { id: 'newyork', ta: 'நியூயார்க் (USA)', en: 'New York (USA)', lat: 40.7128, lon: -74.0060 }
  ];

  let state = {
    lat: 10.7220,
    lon: 77.8950,
    source: 'default',
    presetId: 'pallapatti',
    labelTa: 'பள்ளப்பட்டி (கரூர்)',
    labelEn: 'Pallapatti (Karur)',
    qiblaDeg: 291.2,
    distKm: 4225,
    compassOn: false,
    hasTrueNorth: false,
    sensorKind: 'none', // 'abs_quat' | 'abs_evt' | 'webkit' | 'rel' | 'none'
    sensorDetail: '',
    rawHeading: null,
    smoothHeading: 0,
    hasHeading: false,
    alignedNow: false,
    lastAlignChimeAt: 0,
    gpsBusy: false,
    gpsError: ''
  };

  let absSensor = null;
  let absHandler = null;
  let relHandler = null;
  let fallbackTimer = null;
  let noSensorTimer = null;

  function toRad(d) { return d * Math.PI / 180; }
  function toDeg(r) { return r * 180 / Math.PI; }

  function calcQibla(lat, lon) {
    const phi1 = toRad(lat);
    const phi2 = toRad(KAABA_LAT);
    const dLam = toRad(KAABA_LON - lon);
    const y = Math.sin(dLam) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
    const deg = (toDeg(Math.atan2(y, x)) + 360) % 360;

    const dPhi = phi2 - phi1;
    const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
    const dist = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
    return { deg: Math.round(deg * 10) / 10, distKm: Math.round(dist) };
  }

  function compassDir(deg, ta) {
    const dirsEn = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const dirsTa = ['வடக்கு', 'வட-வடகிழக்கு', 'வடகிழக்கு', 'கிழ-வடகிழக்கு', 'கிழக்கு', 'கிழ-தென்கிழக்கு', 'தென்கிழக்கு', 'தென்-தென்கிழக்கு', 'தெற்கு', 'தென்-தென்மேற்கு', 'தென்மேற்கு', 'மேற்-தென்மேற்கு', 'மேற்கு', 'மேற்-வடமேற்கு', 'வடமேற்கு', 'வட-வடமேற்கு'];
    const idx = Math.round(((deg % 360) / 22.5)) % 16;
    return ta ? `${dirsTa[idx]} (${dirsEn[idx]})` : dirsEn[idx];
  }

  function isTamil() {
    const btns = Array.from(document.querySelectorAll('header button, [class*="header" i] button, button'));
    const lb = btns.find(b => {
      if (b.closest('#p1WorldQiblaBox') || b.closest('#p1SettingsView')) return false;
      const t = (b.textContent || '').trim().toLowerCase();
      return t === 'தமிழ்' || t === 'en' || t === 'english';
    });
    if (lb) {
      const t = (lb.textContent || '').trim().toLowerCase();
      if (t === 'en' || t === 'english') return true;
      if (t === 'தமிழ்') return false;
    }
    return /[அ-ஹ]/.test((document.getElementById('qiblaTitle') || {}).textContent || '');
  }

  function saveLocation() {
    try {
      localStorage.setItem(LOC_KEY, JSON.stringify({
        lat: state.lat,
        lon: state.lon,
        source: state.source,
        presetId: state.presetId,
        labelTa: state.labelTa,
        labelEn: state.labelEn
      }));
    } catch (e) {}
  }

  function loadSavedLocation() {
    try {
      const raw = localStorage.getItem(LOC_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.lat === 'number' && typeof d.lon === 'number') {
        state.lat = d.lat;
        state.lon = d.lon;
        state.source = d.source || 'gps';
        state.presetId = d.presetId || '';
        state.labelTa = d.labelTa || `${d.lat.toFixed(3)}°, ${d.lon.toFixed(3)}°`;
        state.labelEn = d.labelEn || `${d.lat.toFixed(3)}°, ${d.lon.toFixed(3)}°`;
      }
    } catch (e) {}
    const r = calcQibla(state.lat, state.lon);
    state.qiblaDeg = r.deg;
    state.distKm = r.distKm;
  }

  function setLocation(lat, lon, source, labelTa, labelEn, presetId = '') {
    state.lat = lat;
    state.lon = lon;
    state.source = source;
    state.presetId = presetId;
    state.labelTa = labelTa;
    state.labelEn = labelEn;
    state.gpsError = '';
    const r = calcQibla(lat, lon);
    state.qiblaDeg = r.deg;
    state.distKm = r.distKm;
    saveLocation();
    updateUI();
  }

  function requestGPS(userInitiated = false) {
    if (!('geolocation' in navigator)) {
      state.gpsError = isTamil() ? 'இந்த சாதனத்தில் GPS ஆதரவு இல்லை' : 'GPS not supported on this device';
      updateUI();
      return;
    }
    state.gpsBusy = true;
    state.gpsError = '';
    updateUI();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.gpsBusy = false;
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const coordText = `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
        setLocation(lat, lon, 'gps', `உங்கள் GPS இடம் (${coordText})`, `Your GPS Location (${coordText})`, '');
        if (userInitiated && window.P1Sound) window.P1Sound.playNotification();
      },
      (err) => {
        state.gpsBusy = false;
        const ta = isTamil();
        if (err && err.code === 1) {
          state.gpsError = ta
            ? 'GPS அனுமதி தடுக்கப்பட்டுள்ளது — Chrome Site Settings → Location → Allow செய்யவும், அல்லது கீழே ஊரைத் தேர்ந்தெடுக்கவும்.'
            : 'Location permission denied — Allow Location in Chrome Site Settings, or pick your city below.';
        } else {
          state.gpsError = ta
            ? 'GPS சிக்னல் கிடைக்கவில்லை — திறந்த வெளியில் முயற்சிக்கவும் அல்லது கீழே ஊரைத் தேர்ந்தெடுக்கவும்.'
            : 'Unable to get GPS fix — try outdoors or pick your city below.';
        }
        updateUI();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  function getScreenAngle() {
    if (screen.orientation && typeof screen.orientation.angle === 'number') {
      return screen.orientation.angle;
    }
    if (typeof window.orientation === 'number') return window.orientation;
    return 0;
  }

  // Exact tilt-compensated heading from W3C AbsoluteOrientationSensor quaternion [x, y, z, w]
  // Earth ENU: X=East, Y=North, Z=Up; Device screen frame: +Y=top edge, -Z=back of phone
  function headingFromQuaternion(q) {
    if (!q || q.length < 4) return null;
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const r01 = 2 * (x * y - z * w);         // East component of +Y_dev
    const r11 = 1 - 2 * (x * x + z * z);     // North component of +Y_dev
    if (Math.hypot(r01, r11) >= 0.18) {
      return (toDeg(Math.atan2(r01, r11)) + 360) % 360;
    }
    // Phone held almost straight vertical: use back-of-phone (-Z_dev)
    const r02 = 2 * (x * z + y * w);
    const r12 = 2 * (y * z - x * w);
    return (toDeg(Math.atan2(-r02, -r12)) + 360) % 360;
  }

  // Exact tilt-compensated heading from W3C Z-X'-Y'' Euler angles (alpha, beta, gamma)
  function headingFromEuler(alpha, beta, gamma) {
    const a = toRad(alpha || 0);
    const b = toRad(beta || 0);
    const g = toRad(gamma || 0);
    const ca = Math.cos(a), sa = Math.sin(a);
    const cb = Math.cos(b), sb = Math.sin(b);
    const cg = Math.cos(g), sg = Math.sin(g);

    // +Y_dev horizontal projection: East = -sa*cb, North = ca*cb
    const yEast = -sa * cb;
    const yNorth = ca * cb;
    let h;
    if (Math.hypot(yEast, yNorth) >= 0.18) {
      h = (toDeg(Math.atan2(yEast, yNorth)) + 360) % 360;
    } else {
      // -Z_dev horizontal projection when phone is held near vertical
      const bEast = -(ca * sg + sa * sb * cg);
      const bNorth = -(sa * sg - ca * sb * cg);
      h = (toDeg(Math.atan2(bEast, bNorth)) + 360) % 360;
    }
    return (h + getScreenAngle() + 360) % 360;
  }

  function handleHeading(rawDeg, kind, detail = '') {
    if (typeof rawDeg !== 'number' || Number.isNaN(rawDeg)) return;
    const norm = ((rawDeg % 360) + 360) % 360;

    // If relative-only, do NOT spin the compass dial with fake North!
    if (kind === 'rel') {
      if (state.hasTrueNorth) return;
      state.sensorKind = 'rel';
      state.sensorDetail = detail || 'Relative gyro only (abs=false)';
      state.hasHeading = false;
      updateUI();
      return;
    }

    state.hasTrueNorth = true;
    state.sensorKind = kind;
    state.sensorDetail = detail;
    state.rawHeading = norm;

    if (!state.hasHeading) {
      state.smoothHeading = norm;
      state.hasHeading = true;
    } else {
      const curMod = ((state.smoothHeading % 360) + 360) % 360;
      const diff = ((norm - curMod + 540) % 360) - 180;
      state.smoothHeading += diff * 0.25;
    }

    const displayH = ((state.smoothHeading % 360) + 360) % 360;
    const delta = ((state.qiblaDeg - displayH + 540) % 360) - 180;
    const aligned = Math.abs(delta) <= 5;

    if (aligned && !state.alignedNow) {
      const now = Date.now();
      if (now - state.lastAlignChimeAt > 4000) {
        state.lastAlignChimeAt = now;
        if (window.P1Sound) window.P1Sound.playNotification();
      }
    }
    state.alignedNow = aligned;
    updateDialOnly(displayH, delta, aligned);
  }

  function stopCompass() {
    if (absSensor) {
      try { absSensor.stop(); } catch (e) {}
      absSensor = null;
    }
    if (absHandler) { window.removeEventListener('deviceorientationabsolute', absHandler, true); absHandler = null; }
    if (relHandler) { window.removeEventListener('deviceorientation', relHandler, true); relHandler = null; }
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
    if (noSensorTimer) { clearTimeout(noSensorTimer); noSensorTimer = null; }
    state.compassOn = false;
    state.alignedNow = false;
    updateUI();
  }

  function attachEventFallback() {
    if (absHandler || relHandler) return;

    absHandler = (ev) => {
      if (state.sensorKind === 'abs_quat') return;
      // STRICT CHECK: only treat as True North when ev.absolute === true!
      if (ev.absolute === true && typeof ev.alpha === 'number') {
        const h = headingFromEuler(ev.alpha, ev.beta, ev.gamma);
        handleHeading(h, 'abs_evt', `AbsEvent (α:${Math.round(ev.alpha)}°)`);
      } else if (typeof ev.alpha === 'number' && !state.hasTrueNorth) {
        handleHeading(ev.alpha, 'rel', `No magnetometer (abs:${String(ev.absolute)})`);
      }
    };

    relHandler = (ev) => {
      if (state.sensorKind === 'abs_quat') return;
      if (typeof ev.webkitCompassHeading === 'number' && !Number.isNaN(ev.webkitCompassHeading)) {
        handleHeading(ev.webkitCompassHeading, 'webkit', 'iOS Compass');
        return;
      }
      if (ev.absolute === true && typeof ev.alpha === 'number') {
        const h = headingFromEuler(ev.alpha, ev.beta, ev.gamma);
        handleHeading(h, 'abs_evt', `AbsEvent (α:${Math.round(ev.alpha)}°)`);
      } else if (typeof ev.alpha === 'number' && !state.hasTrueNorth) {
        handleHeading(ev.alpha, 'rel', 'Relative only (no North)');
      }
    };

    window.addEventListener('deviceorientationabsolute', absHandler, true);
    window.addEventListener('deviceorientation', relHandler, true);
  }

  async function startCompass() {
    stopCompass();
    state.compassOn = true;
    state.hasTrueNorth = false;
    state.hasHeading = false;
    state.sensorKind = 'none';
    state.sensorDetail = '';
    updateUI();

    // iOS 13+ explicit permission request
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== 'granted') {
          state.compassOn = false;
          state.gpsError = isTamil() ? 'Motion Sensor அனுமதி வழங்கப்படவில்லை.' : 'Motion sensor permission denied.';
          updateUI();
          return;
        }
      } catch (e) {}
    }

    // Priority 1: Android Chrome Hardware-Fused AbsoluteOrientationSensor (same sensor as Google Maps!)
    let startedQuat = false;
    if ('AbsoluteOrientationSensor' in window) {
      try {
        absSensor = new AbsoluteOrientationSensor({ frequency: 30, referenceFrame: 'screen' });
        absSensor.addEventListener('reading', () => {
          const h = headingFromQuaternion(absSensor.quaternion);
          if (h !== null) {
            handleHeading(h, 'abs_quat', '3D Magnetic Fusion (Google Maps Sensor)');
          }
        });
        absSensor.addEventListener('error', (ev) => {
          const errName = (ev && ev.error && ev.error.name) ? ev.error.name : 'SensorError';
          state.sensorDetail = `AbsSensor ${errName}`;
          try { absSensor.stop(); } catch (e) {}
          absSensor = null;
          attachEventFallback();
          updateUI();
        });
        absSensor.start();
        startedQuat = true;
      } catch (e) {
        absSensor = null;
      }
    }

    // If AbsoluteOrientationSensor isn't available or doesn't emit within 1.2s, attach event fallback
    if (!startedQuat) {
      attachEventFallback();
    } else {
      fallbackTimer = setTimeout(() => {
        if (state.compassOn && !state.hasTrueNorth) {
          attachEventFallback();
        }
      }, 1200);
    }

    noSensorTimer = setTimeout(() => {
      if (state.compassOn && !state.hasTrueNorth) {
        updateUI();
      }
    }, 2600);
  }

  function ensureStyles() {
    if (document.getElementById('p1WorldQiblaStyles')) return;
    const st = document.createElement('style');
    st.id = 'p1WorldQiblaStyles';
    st.textContent = `
      #p1WorldQiblaBox {
        background: linear-gradient(180deg, #ffffff 0%, #f0fdfa 100%);
        border-radius: 26px;
        padding: 18px 14px;
        margin: 8px 0 16px;
        text-align: center;
        border: 1px solid rgba(255,255,255,0.92);
        box-shadow: 0 12px 26px rgba(15, 118, 110, 0.14), inset 0 -4px 8px rgba(15, 23, 42, 0.05), inset 0 3px 6px rgba(255,255,255,0.95);
        font-family: system-ui, -apple-system, 'Noto Sans Tamil', sans-serif;
        color: #0f172a;
      }
      .p1q-title { font-size: 17px; font-weight: 800; color: #065f46; margin-bottom: 4px; }
      .p1q-loc { font-size: 12.5px; font-weight: 700; color: #475569; margin-bottom: 8px; line-height: 1.35; }
      .p1q-sensor-pill {
        display: inline-block; font-size: 11px; font-weight: 800; padding: 4px 10px;
        border-radius: 999px; margin-bottom: 10px;
        background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;
      }
      .p1q-sensor-pill.ok { background: #dcfce7; color: #166534; border-color: #86efac; }
      .p1q-sensor-pill.warn { background: #fef3c7; color: #92400e; border-color: #fcd34d; }

      .p1q-stats {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px;
      }
      .p1q-stat {
        background: #ffffff; border-radius: 16px; padding: 8px 6px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 10px rgba(15,23,42,0.06), inset 0 2px 3px rgba(255,255,255,0.9);
      }
      .p1q-stat-lbl { font-size: 10.5px; font-weight: 700; color: #64748b; }
      .p1q-stat-val { font-size: 14px; font-weight: 900; color: #0f766e; margin-top: 2px; }

      .p1q-stage {
        position: relative; width: 248px; height: 248px; margin: 4px auto 14px;
        display: flex; align-items: center; justify-content: center;
      }
      .p1q-top-marker {
        position: absolute; top: -6px; left: 50%; transform: translateX(-50%);
        width: 0; height: 0; z-index: 10;
        border-left: 9px solid transparent; border-right: 9px solid transparent;
        border-top: 14px solid #dc2626;
        filter: drop-shadow(0 2px 4px rgba(220,38,38,0.45));
      }
      .p1q-ring {
        position: relative; width: 236px; height: 236px; border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #ffffff 0%, #e6f7f4 68%, #ccfbf1 100%);
        border: 5px solid #0f766e;
        box-shadow: 0 12px 28px rgba(15, 118, 110, 0.24), inset 0 5px 12px rgba(255,255,255,0.9), inset 0 -6px 12px rgba(15,118,110,0.16);
        transition: border-color 0.25s, box-shadow 0.25s;
      }
      .p1q-ring.aligned {
        border-color: #16a34a;
        box-shadow: 0 0 0 6px rgba(22, 163, 74, 0.25), 0 12px 28px rgba(22, 163, 74, 0.45), inset 0 4px 10px rgba(255,255,255,0.9);
      }
      .p1q-dial {
        position: absolute; inset: 0; border-radius: 50%;
        will-change: transform;
      }
      .p1q-cardinal {
        position: absolute; font-size: 14px; font-weight: 900; color: #334155;
        user-select: none;
      }
      .p1q-n { top: 8px; left: 50%; transform: translateX(-50%); color: #dc2626; font-size: 16px; }
      .p1q-s { bottom: 8px; left: 50%; transform: translateX(-50%); }
      .p1q-e { right: 10px; top: 50%; transform: translateY(-50%); }
      .p1q-w { left: 10px; top: 50%; transform: translateY(-50%); }

      .p1q-kaaba-arm {
        position: absolute; inset: 0; pointer-events: none;
      }
      .p1q-kaaba-arrow {
        position: absolute; left: 50%; top: 18px; transform: translateX(-50%);
        display: flex; flex-direction: column; align-items: center;
      }
      .p1q-kaaba-badge {
        width: 40px; height: 40px; border-radius: 50%;
        background: linear-gradient(135deg, #065f46 0%, #0f766e 100%);
        border: 2.5px solid #f59e0b;
        display: flex; align-items: center; justify-content: center;
        font-size: 20px; box-shadow: 0 5px 12px rgba(6, 95, 70, 0.38);
      }
      .p1q-kaaba-stem {
        width: 5px; height: 64px; margin-top: -2px;
        background: linear-gradient(180deg, #f59e0b 0%, #0f766e 100%);
        border-radius: 999px;
      }
      .p1q-center-dot {
        position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
        width: 18px; height: 18px; border-radius: 50%;
        background: radial-gradient(circle, #fbbf24 0%, #d97706 100%);
        border: 3px solid #ffffff;
        box-shadow: 0 3px 8px rgba(0,0,0,0.28);
        z-index: 6;
      }

      .p1q-guide {
        font-size: 13.5px; font-weight: 800; padding: 9px 12px; border-radius: 14px;
        background: #f1f5f9; color: #1e293b; margin-bottom: 12px; line-height: 1.4;
      }
      .p1q-guide.ok { background: #dcfce7; color: #166534; border: 1.5px solid #22c55e; }
      .p1q-guide.warn { background: #fef3c7; color: #92400e; border: 1.5px solid #f59e0b; }

      .p1q-btn-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
      .p1q-btn {
        flex: 1 1 130px; border: none; border-radius: 16px; padding: 11px 12px;
        font-size: 13px; font-weight: 800; color: #fff; cursor: pointer;
        background: linear-gradient(135deg, #14b8a6 0%, #0f766e 100%);
        box-shadow: 0 6px 14px rgba(15,118,110,0.26), inset 0 2px 4px rgba(255,255,255,0.35);
      }
      .p1q-btn.blue {
        background: linear-gradient(135deg, #4f7df3 0%, #2563eb 100%);
        box-shadow: 0 6px 14px rgba(37,99,235,0.25), inset 0 2px 4px rgba(255,255,255,0.35);
      }
      .p1q-btn.stop {
        background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
      }
      .p1q-btn.amber {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      }

      .p1q-cal-box {
        display: none; background: #fffbeb; border: 1.5px solid #f59e0b; border-radius: 16px;
        padding: 11px 12px; margin-bottom: 10px; text-align: left; font-size: 12px;
        line-height: 1.5; color: #78350f; font-weight: 700;
      }
      .p1q-cal-box.open { display: block; }

      .p1q-picker-wrap {
        background: #ffffff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 10px 12px;
        text-align: left;
      }
      .p1q-picker-lbl { font-size: 11.5px; font-weight: 800; color: #475569; margin-bottom: 6px; }
      .p1q-select {
        width: 100%; padding: 9px 10px; border-radius: 12px; border: 1px solid #cbd5e1;
        background: #f8fafc; font-size: 13px; font-weight: 700; color: #0f172a; outline: none;
      }
      .p1q-tip { font-size: 11px; color: #64748b; margin-top: 8px; line-height: 1.4; text-align: center; }

      body.dark #p1WorldQiblaBox, html.dark #p1WorldQiblaBox,
      body[data-theme="dark"] #p1WorldQiblaBox, html[data-theme="dark"] #p1WorldQiblaBox {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
        color: #f8fafc; border-color: #334155;
      }
      body.dark .p1q-title, html.dark .p1q-title,
      body[data-theme="dark"] .p1q-title, html[data-theme="dark"] .p1q-title { color: #5eead4; }
      body.dark .p1q-stat, html.dark .p1q-stat, body.dark .p1q-picker-wrap, html.dark .p1q-picker-wrap,
      body[data-theme="dark"] .p1q-stat, body[data-theme="dark"] .p1q-picker-wrap {
        background: #0f172a; border-color: #334155; color: #e2e8f0;
      }
      body.dark .p1q-select, html.dark .p1q-select,
      body[data-theme="dark"] .p1q-select { background: #1e293b; color: #f8fafc; border-color: #475569; }
      body.dark .p1q-guide, html.dark .p1q-guide,
      body[data-theme="dark"] .p1q-guide { background: #1e293b; color: #e2e8f0; }
    `;
    document.head.appendChild(st);
  }

  function updateSensorPill() {
    const pill = document.getElementById('p1qSensorPill');
    if (!pill) return;
    const ta = isTamil();
    pill.classList.remove('ok', 'warn');

    if (!state.compassOn) {
      pill.textContent = ta ? '⚪ திசைகாட்டி நிறுத்தப்பட்டுள்ளது' : '⚪ Compass Idle';
      return;
    }
    if (state.sensorKind === 'abs_quat') {
      pill.classList.add('ok');
      pill.textContent = ta ? '🟢 3D காந்த சென்சார் (Absolute Fusion)' : '🟢 3D Magnetic Compass (Absolute Fusion)';
    } else if (state.sensorKind === 'webkit') {
      pill.classList.add('ok');
      pill.textContent = ta ? '🟢 iOS காந்த சென்சார்' : '🟢 iOS Magnetic Compass';
    } else if (state.sensorKind === 'abs_evt') {
      pill.classList.add('ok');
      pill.textContent = ta ? '🟢 Absolute சென்சார் இயக்கத்தில்' : '🟢 Absolute Compass Active';
    } else if (state.sensorKind === 'rel') {
      pill.classList.add('warn');
      pill.textContent = ta ? '⚠️ காந்த சென்சார் இல்லை (Relative Only)' : '⚠️ No Magnetic Sensor (Relative Only)';
    } else {
      pill.classList.add('warn');
      pill.textContent = ta ? '⏳ காந்த சென்சார் தேடுகிறது...' : '⏳ Connecting Magnetic Sensor...';
    }
  }

  function updateDialOnly(heading, delta, aligned) {
    const dial = document.getElementById('p1qDial');
    const arm = document.getElementById('p1qKaabaArm');
    const badge = document.getElementById('p1qKaabaBadge');
    const ring = document.getElementById('p1qRing');
    const hVal = document.getElementById('p1qHeadingVal');
    const guide = document.getElementById('p1qGuide');
    const ta = isTamil();

    updateSensorPill();

    if (dial) dial.style.transform = `rotate(${(-state.smoothHeading).toFixed(1)}deg)`;
    if (arm) arm.style.transform = `rotate(${state.qiblaDeg.toFixed(1)}deg)`;
    if (badge) badge.style.transform = `rotate(${(state.smoothHeading - state.qiblaDeg).toFixed(1)}deg)`;
    if (ring) ring.classList.toggle('aligned', aligned);
    if (hVal) hVal.textContent = `${Math.round(heading)}°`;

    if (guide) {
      guide.classList.remove('ok', 'warn');
      if (aligned) {
        guide.classList.add('ok');
        guide.textContent = ta
          ? `✅ கிப்லா திசை சரியாக உள்ளது! (${state.qiblaDeg}°)`
          : `✅ Aligned to Qibla! (${state.qiblaDeg}°)`;
      } else if (delta > 0) {
        guide.textContent = ta
          ? `➡️ வலதுபுறம் ${Math.round(delta)}° திருப்பவும்`
          : `➡️ Turn Right ${Math.round(delta)}°`;
      } else {
        guide.textContent = ta
          ? `⬅️ இடதுபுறம் ${Math.round(Math.abs(delta))}° திருப்பவும்`
          : `⬅️ Turn Left ${Math.round(Math.abs(delta))}°`;
      }
    }
  }

  function updateUI() {
    const box = document.getElementById('p1WorldQiblaBox');
    if (!box) return;
    const ta = isTamil();

    const title = document.getElementById('p1qTitle');
    const loc = document.getElementById('p1qLoc');
    const degLbl = document.getElementById('p1qDegLbl');
    const degVal = document.getElementById('p1qDegVal');
    const headLbl = document.getElementById('p1qHeadLbl');
    const headVal = document.getElementById('p1qHeadingVal');
    const distLbl = document.getElementById('p1qDistLbl');
    const distVal = document.getElementById('p1qDistVal');
    const arm = document.getElementById('p1qKaabaArm');
    const guide = document.getElementById('p1qGuide');
    const gpsBtn = document.getElementById('p1qGpsBtn');
    const cmpBtn = document.getElementById('p1qCmpBtn');
    const calBtn = document.getElementById('p1qCalBtn');
    const calBox = document.getElementById('p1qCalBox');
    const pickLbl = document.getElementById('p1qPickerLbl');
    const sel = document.getElementById('p1qCitySelect');
    const tip = document.getElementById('p1qTip');

    updateSensorPill();

    if (title) title.textContent = ta ? '🧭 உலகளாவிய கிப்லா திசைகாட்டி' : '🧭 Worldwide Live Qibla Compass';
    if (loc) {
      const badge = state.source === 'gps' ? '📍 GPS • ' : '🏙️ ';
      loc.textContent = badge + (ta ? state.labelTa : state.labelEn) + ' • ' + compassDir(state.qiblaDeg, ta);
    }
    if (degLbl) degLbl.textContent = ta ? 'கிப்லா கோணம்' : 'Qibla Angle';
    if (degVal) degVal.textContent = `${state.qiblaDeg}°`;
    if (headLbl) headLbl.textContent = ta ? 'தற்போதைய திசை' : 'Heading';
    if (headVal && !state.hasHeading) headVal.textContent = '—';
    if (distLbl) distLbl.textContent = ta ? 'கஅபா தூரம்' : 'To Kaaba';
    if (distVal) distVal.textContent = `${state.distKm.toLocaleString()} km`;

    if (arm) arm.style.transform = `rotate(${state.qiblaDeg.toFixed(1)}deg)`;
    if (!state.hasHeading) {
      const dial = document.getElementById('p1qDial');
      const badge = document.getElementById('p1qKaabaBadge');
      if (dial) dial.style.transform = 'rotate(0deg)';
      if (badge) badge.style.transform = `rotate(${(-state.qiblaDeg).toFixed(1)}deg)`;
    }

    if (gpsBtn) {
      gpsBtn.textContent = state.gpsBusy
        ? (ta ? '⏳ GPS தேடுகிறது...' : '⏳ Getting GPS...')
        : (ta ? '📍 என் ஊர் (GPS)' : '📍 My Location (GPS)');
    }
    if (cmpBtn) {
      cmpBtn.classList.toggle('stop', state.compassOn);
      cmpBtn.textContent = state.compassOn
        ? (ta ? '⏹️ திசைகாட்டி நிறுத்து' : '⏹️ Stop Compass')
        : (ta ? '🧭 நேரடி திசைகாட்டி இயக்கு' : '🧭 Start Live Compass');
    }
    if (calBtn) {
      calBtn.textContent = ta ? '🔄 தவறாகக் காட்டினால் (Calibrate)' : '🔄 Wrong Direction? Calibrate';
    }
    if (calBox) {
      calBox.innerHTML = ta
        ? `1. போனில் <strong>காந்த உறை (Magnetic cover)</strong> இருந்தால் அகற்றவும்.<br>2. மின்விசிறி, ஸ்பீக்கர், இரும்புப் பொருட்களிலிருந்து விலகி, போனைக் காற்றில் <strong>'8' வடிவத்தில் (Figure-8)</strong> 4 முறை சுழற்றவும்.<br>3. மேலே உள்ள <strong>N (வடக்கு)</strong> உங்கள் ஊரின் உண்மையான வடக்கைக் காட்டுகிறதா எனப் பாருங்கள் (அல்லது Google Maps நீலப் புள்ளியுடன் ஒப்பிடுங்கள்).`
        : `1. Remove any <strong>magnetic case/mount</strong> from your phone.<br>2. Step away from metal/speakers and wave your phone in a <strong>Figure-8 (∞)</strong> motion 4 times.<br>3. Check if the red <strong>N (North)</strong> on the dial points to real North (you can compare with Google Maps blue cone).`;
    }

    if (guide) {
      guide.classList.remove('ok', 'warn');
      if (state.gpsError) {
        guide.classList.add('warn');
        guide.textContent = '⚠️ ' + state.gpsError;
      } else if (state.compassOn && state.sensorKind === 'rel') {
        guide.classList.add('warn');
        guide.textContent = ta
          ? `⚠️ இந்த மொபைலில் காந்த சென்சார் (Magnetometer) இல்லை / தடுக்கப்பட்டுள்ளது. உண்மையான வடக்கை (N) நோக்கி நின்று ${state.qiblaDeg}° (${compassDir(state.qiblaDeg, true)}) திசையைப் பார்க்கவும்.`
          : `⚠️ No magnetic compass sensor available on this browser/device. Face true North (N) and turn to ${state.qiblaDeg}° (${compassDir(state.qiblaDeg, false)}).`;
      } else if (state.compassOn && !state.hasHeading) {
        guide.classList.add('warn');
        guide.textContent = ta
          ? 'காந்த சென்சார் இணைகிறது... போனைத் தரைக்குச் சமமாகப் பிடித்து 8 வடிவத்தில் சுழற்றவும்.'
          : 'Connecting magnetic compass... Hold phone flat & wave in a figure-8.';
      } else if (!state.compassOn) {
        guide.textContent = ta
          ? `எந்த ஊரில் இருந்தாலும் 'என் ஊர் (GPS)' + 'நேரடி திசைகாட்டி' அழுத்தி துல்லியமாகப் பார்க்கவும்.`
          : `Tap 'My Location (GPS)' + 'Start Live Compass' for exact Qibla from anywhere on Earth.`;
      }
    }

    if (pickLbl) pickLbl.textContent = ta ? 'GPS இல்லையென்றால் ஊரைத் தேர்ந்தெடுக்கவும்:' : 'Or select a city manually (offline):';
    if (sel) {
      const curVal = state.presetId || '';
      const opts = `<option value="">${ta ? '— GPS / தானியங்கி —' : '— GPS / Auto —'}</option>` +
        PRESETS.map(p => `<option value="${p.id}" ${p.id === curVal ? 'selected' : ''}>${ta ? p.ta : p.en}</option>`).join('');
      if (sel.dataset.lang !== (ta ? 'ta' : 'en') || sel.value !== curVal) {
        sel.innerHTML = opts;
        sel.dataset.lang = ta ? 'ta' : 'en';
      }
    }
    if (tip) {
      tip.textContent = ta
        ? 'குறிப்பு: N (சிகப்பு) உண்மையான வடக்கைக் காட்டினால் மட்டுமே கிப்லா 100% துல்லியமாக இருக்கும்.'
        : 'Tip: Qibla is 100% accurate only when the red N on the dial points to true North.';
    }
  }

  function findLCA(els) {
    const valid = els.filter(Boolean);
    if (!valid.length) return null;
    if (valid.length === 1) return valid[0].parentElement;
    let p = valid[0].parentElement;
    while (p && p !== document.body) {
      if (valid.every(el => p.contains(el))) return p;
      p = p.parentElement;
    }
    return valid[0].parentElement;
  }

  function mountWorldQibla() {
    if (document.getElementById('p1WorldQiblaBox')) {
      updateUI();
      return;
    }
    const qIds = ['qiblaTitle', 'qiblaInfo', 'compassBtn', 'qiblaDial', 'qiblaKaabaIcon', 'qiblaRing'];
    const qEls = qIds.map(id => document.getElementById(id)).filter(Boolean);
    if (!qEls.length) return;

    const container = findLCA(qEls);
    if (!container) return;

    ensureStyles();

    let firstHidden = null;
    Array.from(container.children).forEach(ch => {
      if (ch.id === 'p1WorldQiblaBox') return;
      const isQiblaPart = qEls.some(el => ch === el || ch.contains(el));
      if (isQiblaPart) {
        if (!firstHidden) firstHidden = ch;
        ch.style.setProperty('display', 'none', 'important');
      }
    });

    const box = document.createElement('div');
    box.id = 'p1WorldQiblaBox';
    box.innerHTML = `
      <div id="p1qTitle" class="p1q-title">🧭 உலகளாவிய கிப்லா திசைகாட்டி</div>
      <div id="p1qLoc" class="p1q-loc"></div>
      <div id="p1qSensorPill" class="p1q-sensor-pill">⚪ Compass Idle</div>

      <div class="p1q-stats">
        <div class="p1q-stat">
          <div id="p1qDegLbl" class="p1q-stat-lbl">Qibla</div>
          <div id="p1qDegVal" class="p1q-stat-val">291.2°</div>
        </div>
        <div class="p1q-stat">
          <div id="p1qHeadLbl" class="p1q-stat-lbl">Heading</div>
          <div id="p1qHeadingVal" class="p1q-stat-val">—</div>
        </div>
        <div class="p1q-stat">
          <div id="p1qDistLbl" class="p1q-stat-lbl">Kaaba</div>
          <div id="p1qDistVal" class="p1q-stat-val">4,225 km</div>
        </div>
      </div>

      <div class="p1q-stage">
        <div class="p1q-top-marker" aria-hidden="true"></div>
        <div id="p1qRing" class="p1q-ring">
          <div id="p1qDial" class="p1q-dial">
            <span class="p1q-cardinal p1q-n">N</span>
            <span class="p1q-cardinal p1q-e">E</span>
            <span class="p1q-cardinal p1q-s">S</span>
            <span class="p1q-cardinal p1q-w">W</span>
            <div id="p1qKaabaArm" class="p1q-kaaba-arm">
              <div class="p1q-kaaba-arrow">
                <div id="p1qKaabaBadge" class="p1q-kaaba-badge">🕋</div>
                <div class="p1q-kaaba-stem"></div>
              </div>
            </div>
          </div>
          <div class="p1q-center-dot"></div>
        </div>
      </div>

      <div id="p1qGuide" class="p1q-guide"></div>

      <div class="p1q-btn-row">
        <button type="button" id="p1qGpsBtn" class="p1q-btn blue">📍 என் ஊர் (GPS)</button>
        <button type="button" id="p1qCmpBtn" class="p1q-btn">🧭 நேரடி திசைகாட்டி இயக்கு</button>
      </div>
      <div class="p1q-btn-row">
        <button type="button" id="p1qCalBtn" class="p1q-btn amber">🔄 Calibrate</button>
      </div>
      <div id="p1qCalBox" class="p1q-cal-box"></div>

      <div class="p1q-picker-wrap">
        <div id="p1qPickerLbl" class="p1q-picker-lbl"></div>
        <select id="p1qCitySelect" class="p1q-select"></select>
      </div>
      <div id="p1qTip" class="p1q-tip"></div>
    `;
    if (firstHidden) container.insertBefore(box, firstHidden); else container.appendChild(box);

    document.getElementById('p1qGpsBtn').addEventListener('click', () => requestGPS(true));
    document.getElementById('p1qCmpBtn').addEventListener('click', () => {
      if (state.compassOn) stopCompass();
      else {
        if (state.source === 'default') requestGPS(false);
        startCompass();
      }
    });
    document.getElementById('p1qCalBtn').addEventListener('click', () => {
      const cb = document.getElementById('p1qCalBox');
      if (cb) cb.classList.toggle('open');
    });
    document.getElementById('p1qCitySelect').addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id) {
        requestGPS(true);
        return;
      }
      const p = PRESETS.find(x => x.id === id);
      if (p) setLocation(p.lat, p.lon, 'preset', p.ta, p.en, p.id);
    });

    updateUI();
  }

  window.startCompassListener = function() {
    mountWorldQibla();
    startCompass();
  };

  loadSavedLocation();

  let qTimer = null;
  const qObs = new MutationObserver(() => {
    if (qTimer) return;
    qTimer = setTimeout(() => {
      qTimer = null;
      runQiblaSafe();
    }, 200);
  });

  function runQiblaSafe() {
    qObs.disconnect();
    try { mountWorldQibla(); } finally {
      if (document.body) qObs.observe(document.body, { childList: true, subtree: true });
    }
  }

  function boot() {
    runQiblaSafe();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
  window.addEventListener('load', boot, { once: true });
})();
