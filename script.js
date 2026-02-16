let prayerData = null;
let isAlarmOn = false;
let adhanPlayed = false;

// ১. আযান অন/অফ বাটন
function toggleAlarm() {
    isAlarmOn = !isAlarmOn;
    const btn = document.getElementById('alarm-btn');
    btn.innerText = isAlarmOn ? "🔕 আযান বন্ধ করুন" : "🔔 আযান চালু করুন";
    btn.classList.toggle('active');
}

// ২. ঘড়ি আপডেট
function updateClock() {
    const now = new Date();
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    document.getElementById('live-time').innerText = now.toLocaleTimeString('bn-BD', timeOptions);
    document.getElementById('live-date').innerText = now.toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (prayerData) calculateCountdown(now);
}

function convertTo12Hour(timeStr) {
    if (!timeStr) return "--:--";
    let [hours, minutes] = timeStr.split(':');
    hours = parseInt(hours);
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, '0')}:${minutes}`;
}

// ৩. লোকেশন ও ডেটা আনা
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&method=2`);
            const json = await res.json();
            prayerData = json.data.timings;
            const dateData = json.data.date.hijri;

            document.getElementById('ramadan-date').innerText = `${dateData.day} ${dateData.month.en === "Ramaḍān" ? "রমজান" : dateData.month.en}, ${dateData.year} হিজরি`;
            
            // কার্ড আপডেট
            document.getElementById('fajr').innerText = convertTo12Hour(prayerData.Fajr);
            document.getElementById('dhuhr').innerText = convertTo12Hour(prayerData.Dhuhr);
            document.getElementById('asr').innerText = convertTo12Hour(prayerData.Asr);
            document.getElementById('maghrib').innerText = convertTo12Hour(prayerData.Maghrib);
            document.getElementById('isha').innerText = convertTo12Hour(prayerData.Isha);
            
            // লোকেশন নাম আনা
            const geo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
            const gData = await geo.json();
            document.querySelector('.location-tag').innerText = `📍 ${gData.address.city || gData.address.district}, বাংলাদেশ`;
        });
    }
}

// ৪. কাউন্টডাউন ও প্রগ্রেস বার লজিক
function calculateCountdown(now) {
    const maghribTime = new Date(now.toDateString() + ' ' + prayerData.Maghrib);
    const fajrTime = new Date(now.toDateString() + ' ' + prayerData.Fajr);
    let target, label, totalMin = 360; // ৬ ঘণ্টার প্রগ্রেস পিরিয়ড ধরলাম

    if (now < maghribTime) {
        target = maghribTime;
        label = "イ ইফতারের বাকি";
    } else {
        target = new Date(fajrTime.getTime() + 24 * 60 * 60 * 1000);
        label = "সেহরির বাকি";
    }

    const diff = target - now;
    
    // আযান বাজানোর সিস্টেম
    if (diff <= 0 && isAlarmOn && !adhanPlayed) {
        document.getElementById('adhan-audio').play();
        adhanPlayed = true;
    }
    if (diff > 10000) adhanPlayed = false;

    // বার আপডেট
    let progress = Math.max(0, Math.min(100, (1 - (diff / (totalMin * 60000))) * 100));
    document.getElementById('timer-progress-bar').style.width = `${progress}%`;

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById('timer-label').innerText = label;
    document.getElementById('main-timer').innerText = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

setInterval(updateClock, 1000);
getUserLocation();



let count = 0;
function incrementTasbih() {
    count++;
    document.getElementById('tasbih-count').innerText = count;
    // মোবাইলে ভাইব্রেশন (যদি সাপোর্ট করে)
    if (navigator.vibrate) navigator.vibrate(50);
}

function resetTasbih() {
    count = 0;
    document.getElementById('tasbih-count').innerText = count;
}