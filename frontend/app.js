// ═══════════════════════════════════════════════════════
//  AquaYield - Frontend Application Logic
//  Handles prediction requests & Firebase Firestore sync
// ═══════════════════════════════════════════════════════

// --- Firebase SDK Imports (v9+ modular) ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    query,
    orderBy,
    limit,
    getDocs,
    serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// --- Firebase Configuration ---
// ⚠️ Replace with your actual Firebase project credentials
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID",
};

// Initialize Firebase & Firestore
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// --- DOM References ---
const form = document.getElementById("prediction-form");
const predictBtn = document.getElementById("predict-btn");
const btnText = predictBtn.querySelector(".btn-text");
const btnLoader = predictBtn.querySelector(".btn-loader");
const resultSection = document.getElementById("result-section");
const resultLiters = document.getElementById("result-liters");
const resultDetails = document.getElementById("result-details");
const errorSection = document.getElementById("error-section");
const errorMessage = document.getElementById("error-message");
const historyList = document.getElementById("history-list");
const locationBtn = document.getElementById("location-btn");
const locBtnText = document.getElementById("loc-btn-text");
const locBtnLoader = document.getElementById("loc-btn-loader");

// --- API Configuration ---
const API_URL = "http://localhost:8000/api/predict";

// --- i18n Translation Dictionary ---
const i18nMap = {
    en: {
        system_online: "System Online",
        env_parameters: "🌿 Environmental Parameters",
        enter_conditions: "Enter current field conditions for AI analysis",
        use_my_location: "Use My Location",
        crop_sugarcane: "Sugarcane",
        crop_cotton: "Cotton",
        crop_soybean: "Soybean (Baseline)",
        crop_jowar: "Jowar",
        loc_synced: "Location Synced!",
        select_crop: "Select Crop",
        temp_label: "Temperature (°C)",
        range_temp: "Range: 0 – 60°C",
        humidity_label: "Humidity (%)",
        range_humidity: "Range: 0 – 100%",
        soil_moisture_label: "Soil Moisture (%)",
        range_moi: "Range: 0 – 100%",
        run_prediction: "Run AI Prediction",
        analyzing: "Analyzing...",
        ai_result: "📊 AI Prediction Result",
        ai_recommendation: "Irrigation recommendation based on your inputs",
        liters_recommended: "Liters Recommended (per Acre)",
        recent_predictions: "📜 Recent Predictions",
        latest_predictions: "Latest 3 predictions from Firestore",
        no_predictions_yet: "No predictions recorded yet."
    },
    hi: {
        system_online: "सिस्टम ऑनलाइन",
        env_parameters: "🌿 पर्यावरण संबंधी पैरामीटर",
        enter_conditions: "एआई विश्लेषण के लिए वर्तमान फील्ड स्थितियां दर्ज करें",
        use_my_location: "मेरा स्थान उपयोग करें",
        crop_sugarcane: "गन्ना",
        crop_cotton: "कपास",
        crop_soybean: "सोयाबीन (आधार रेखा)",
        crop_jowar: "ज्वार",
        loc_synced: "स्थान सिंक हो गया!",
        select_crop: "फसल चुनें",
        temp_label: "तापमान (°C)",
        range_temp: "सीमा: 0 – 60°C",
        humidity_label: "नमी (%)",
        range_humidity: "सीमा: 0 – 100%",
        soil_moisture_label: "मिट्टी की नमी (%)",
        range_moi: "सीमा: 0 – 100%",
        run_prediction: "एआई भविष्यवाणी चलाएं",
        analyzing: "विश्लेषण कर रहा है...",
        ai_result: "📊 एआई भविष्यवाणी परिणाम",
        ai_recommendation: "आपके इनपुट के आधार पर सिंचाई अनुशंसा",
        liters_recommended: "अनुशंसित लीटर (प्रति एकड़)",
        recent_predictions: "📜 हालिया भविष्यवाणियां",
        latest_predictions: "फायरस्टोर से नवीनतम 3 भविष्यवाणियां",
        no_predictions_yet: "अभी तक कोई भविष्यवाणी दर्ज नहीं की गई है।"
    },
    mr: {
        system_online: "सिस्टम ऑनलाइन",
        env_parameters: "🌿 पर्यावरणीय मापदंड",
        enter_conditions: "AI विश्लेषणासाठी सध्याची शेताची स्थिती प्रविष्ट करा",
        use_my_location: "माझे स्थान वापरा",
        crop_sugarcane: "ऊस",
        crop_cotton: "कापूस",
        crop_soybean: "सोयाबीन (आधारभूत)",
        crop_jowar: "ज्वारी",
        loc_synced: "स्थान समक्रमित झाले!",
        select_crop: "पीक निवडा",
        temp_label: "तापमान (°C)",
        range_temp: "श्रेणी: 0 – 60°C",
        humidity_label: "आर्द्रता (%)",
        range_humidity: "श्रेणी: 0 – 100%",
        soil_moisture_label: "मातीतील ओलावा (%)",
        range_moi: "श्रेणी: 0 – 100%",
        run_prediction: "AI अंदाज चालवा",
        analyzing: "विश्लेषण करत आहे...",
        ai_result: "📊 AI अंदाज परिणाम",
        ai_recommendation: "तुमच्या इनपुटवर आधारित सिंचन शिफारस",
        liters_recommended: "शिफारस केलेले लिटर (प्रति एकर)",
        recent_predictions: "📜 अलीकडचे अंदाज",
        latest_predictions: "फायरस्टोरमधील नवीनतम 3 अंदाज",
        no_predictions_yet: "अजून कोणताही अंदाज नोंदवला गेला नाही."
    },
    te: {
        system_online: "సిస్టమ్ ఆన్‌లైన్",
        env_parameters: "🌿 పర్యావరణ పారామితులు",
        enter_conditions: "AI విశ్లేషణ కోసం ప్రస్తుత క్షేత్ర పరిస్థితులను నమోదు చేయండి",
        use_my_location: "నా స్థానాన్ని ఉపయోగించండి",
        crop_sugarcane: "చెరకు",
        crop_cotton: "పత్తి",
        crop_soybean: "సోయాబీన్ (బేస్‌లైన్)",
        crop_jowar: "జొన్న",
        loc_synced: "స్థానం సమకాలీకరించబడింది!",
        select_crop: "పంటను ఎంచుకోండి",
        temp_label: "ఉష్ణోగ్రత (°C)",
        range_temp: "పరిధి: 0 – 60°C",
        humidity_label: "తేమ (%)",
        range_humidity: "పరిధి: 0 – 100%",
        soil_moisture_label: "నేల తేమ (%)",
        range_moi: "పరిధి: 0 – 100%",
        run_prediction: "AI అంచనాను రన్ చేయండి",
        analyzing: "విశ్లేషిస్తోంది...",
        ai_result: "📊 AI అంచనా ఫలితం",
        ai_recommendation: "మీ ఇన్‌పుట్‌ల ఆధారంగా నీటిపారుదల సిఫార్సు",
        liters_recommended: "సిఫార్సు చేయబడిన లీటర్లు (ఎకరానికి)",
        recent_predictions: "📜 ఇటీవలి అంచనాలు",
        latest_predictions: "ఫైర్‌స్టోర్ నుండి తాజా 3 అంచనాలు",
        no_predictions_yet: "ఇంకా ఎలాంటి అంచనాలు రికార్డ్ చేయబడలేదు."
    },
    ta: {
        system_online: "சிஸ்டம் ஆன்லைன்",
        env_parameters: "🌿 சுற்றுச்சூழல் அளவுருக்கள்",
        enter_conditions: "AI பகுப்பாய்விற்கான தற்போதைய நிலவரத்தை பதிவு செய்யவும்",
        use_my_location: "எனது இருப்பிடத்தைப் பயன்படுத்து",
        crop_sugarcane: "கரும்பு",
        crop_cotton: "பருத்தி",
        crop_soybean: "சோயாபீன் (அடிப்படை)",
        crop_jowar: "சோளம்",
        loc_synced: "இருப்பிடம் ஒத்திசைக்கப்பட்டது!",
        select_crop: "பயிர் தேர்ந்தெடு",
        temp_label: "வெப்பநிலை (°C)",
        range_temp: "வரம்பு: 0 – 60°C",
        humidity_label: "ஈரப்பதம் (%)",
        range_humidity: "வரம்பு: 0 – 100%",
        soil_moisture_label: "மண் ஈரப்பதம் (%)",
        range_moi: "வரம்பு: 0 – 100%",
        run_prediction: "AI கணிப்பை இயக்கு",
        analyzing: "பகுப்பாய்வு செய்கிறது...",
        ai_result: "📊 AI கணிப்பு முடிவு",
        ai_recommendation: "உங்கள் உள்ளீடுகளின் அடிப்படையில் நீர்ப்பாசன பரிந்துரை",
        liters_recommended: "பரிந்துரைக்கப்படும் லிட்டர்கள் (ஏக்கருக்கு)",
        recent_predictions: "📜 சமீபத்திய கணிப்புகள்",
        latest_predictions: "பயர்ஸ்டோரிலிருந்து சமீபத்திய 3 கணிப்புகள்",
        no_predictions_yet: "இன்னும் எந்த கணிப்பும் பதிவு செய்யப்படவில்லை."
    }
};

const languageSelect = document.getElementById("language_choice");
languageSelect.addEventListener("change", (e) => {
    const lang = e.target.value;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (i18nMap[lang] && i18nMap[lang][key]) {
            el.textContent = i18nMap[lang][key];
        }
    });
});

// ─────────────────────────────────────────────
//  Prediction Form Handler
// ─────────────────────────────────────────────
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Harvest input values
    const crop = document.getElementById("crop_type").value;
    const language_choice = document.getElementById("language_choice").value;
    const temp = parseFloat(document.getElementById("temperature").value);
    const humidity = parseFloat(document.getElementById("humidity").value);
    const MOI = parseFloat(document.getElementById("soil_moisture").value);

    // Validate
    if (isNaN(temp) || isNaN(humidity) || isNaN(MOI)) {
        showError("Please fill in all fields with valid numbers.");
        return;
    }

    // Set loading state
    setLoading(true);
    hideError();
    hideResult();

    try {
        // Call FastAPI backend
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ temp, humidity, MOI, crop, language: language_choice }),
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (data.status === "success") {
            // Display result
            showResult(data.result, data.label, data.recommendation, { temp, humidity, MOI, crop });

            // Check if the backend triggered the emergency WhatsApp
            if (data.sms_status === "WhatsApp Alert Sent!") {
                if (data.result === 2) {
                    alert("⚠️ CRITICAL ALERT: Drought conditions detected. An emergency WhatsApp message has been dispatched to the registered farmer's mobile.");
                } else {
                    alert("📱 STATUS UPDATE: A WhatsApp report has been successfully dispatched to the farmer's mobile.");
                }
            }

            // Reset button immediately (before async Firestore calls)
            setLoading(false);

            // Save to Firestore (non-blocking)
            saveToFirestore(temp, humidity, MOI, data.result, data.label, data.recommendation);

            // Refresh history (non-blocking)
            loadHistory();
        } else {
            setLoading(false);
            showError("Unexpected response from the server.");
        }
    } catch (err) {
        setLoading(false);
        console.error("[AquaYield] Prediction error:", err);

        if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
            showError(
                "Cannot connect to the AI backend. Please ensure the FastAPI server is running on http://localhost:8000"
            );
        } else {
            showError(err.message || "An unexpected error occurred.");
        }
    }
});

// ─────────────────────────────────────────────
//  Geolocation & Live Weather (Open-Meteo)
// ─────────────────────────────────────────────
if (locationBtn) {
    locationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
            showError("Geolocation is not supported by your browser.");
            return;
        }

        // Set loading state for button
        locationBtn.disabled = true;
        locBtnText.hidden = true;
        locBtnLoader.hidden = false;

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    
                    // Fetch from Open-Meteo (No API Key Required)
                    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`;
                    
                    const response = await fetch(weatherUrl);
                    if (!response.ok) throw new Error("Failed to fetch weather data");
                    
                    const data = await response.json();
                    
                    if (data && data.current) {
                        const currentTemp = data.current.temperature_2m;
                        const currentHumidity = data.current.relative_humidity_2m;
                        
                        // Populate the input fields
                        document.getElementById("temperature").value = currentTemp;
                        document.getElementById("humidity").value = currentHumidity;
                        
                        // Briefly show success text
                        const currentLang = document.getElementById("language_choice").value;
                        locBtnText.textContent = i18nMap[currentLang]["loc_synced"];
                        setTimeout(() => {
                            locBtnText.textContent = i18nMap[currentLang]["use_my_location"];
                        }, 3000);
                    }
                } catch (err) {
                    console.error("[AquaYield] Weather Fetch Error:", err);
                    showError("Could not retrieve live weather data.");
                } finally {
                    // Reset loading state
                    locationBtn.disabled = false;
                    locBtnText.hidden = false;
                    locBtnLoader.hidden = true;
                }
            },
            (error) => {
                locationBtn.disabled = false;
                locBtnText.hidden = false;
                locBtnLoader.hidden = true;
                showError("Location access denied or unavailable. Please allow location permissions in your browser.");
            }
        );
    });
}

// ─────────────────────────────────────────────
//  UI State Management
// ─────────────────────────────────────────────
function setLoading(isLoading) {
    predictBtn.disabled = isLoading;
    btnText.hidden = isLoading;
    btnLoader.hidden = !isLoading;
}

function showResult(result, label, recommendation, inputs) {
    resultLiters.textContent = result.toLocaleString();

    resultDetails.innerHTML = `
        <div class="detail-chip" style="grid-column: 1 / -1;">
            <span class="label">Recommendation</span>
            <span class="value">${recommendation}</span>
        </div>
        <div class="detail-chip">
            <span class="label">Crop</span>
            <span class="value">${inputs.crop}</span>
        </div>
        <div class="detail-chip">
            <span class="label">Temperature</span>
            <span class="value">${inputs.temp}°C</span>
        </div>
        <div class="detail-chip">
            <span class="label">Humidity</span>
            <span class="value">${inputs.humidity}%</span>
        </div>
        <div class="detail-chip">
            <span class="label">Soil Moisture</span>
            <span class="value">${inputs.MOI}%</span>
        </div>
    `;

    resultSection.hidden = false;
    resultSection.style.animation = "none";
    // Trigger reflow for re-animation
    void resultSection.offsetHeight;
    resultSection.style.animation = "fadeInUp 0.5s ease both";
}

function hideResult() {
    resultSection.hidden = true;
}

function showError(msg) {
    errorMessage.textContent = msg;
    errorSection.hidden = false;
    errorSection.style.animation = "none";
    void errorSection.offsetHeight;
    errorSection.style.animation = "fadeInUp 0.4s ease both";
}

function hideError() {
    errorSection.hidden = true;
}

// ─────────────────────────────────────────────
//  Firestore Integration
// ─────────────────────────────────────────────
async function saveToFirestore(temp, humidity, MOI, result, label, recommendation) {
    try {
        await addDoc(collection(db, "predictions_history"), {
            temp,
            humidity,
            MOI,
            result,
            label,
            recommendation,
            timestamp: serverTimestamp(),
        });
        console.log("[AquaYield] Prediction saved to Firestore.");
    } catch (err) {
        console.warn("[AquaYield] Firestore write failed (credentials may not be configured):", err.message);
    }
}

async function loadHistory() {
    try {
        const q = query(
            collection(db, "predictions_history"),
            orderBy("timestamp", "desc"),
            limit(3)
        );
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            historyList.innerHTML = `<li class="history-empty">No predictions recorded yet.</li>`;
            return;
        }

        historyList.innerHTML = "";
        snapshot.forEach((doc) => {
            const d = doc.data();
            const time = d.timestamp
                ? new Date(d.timestamp.seconds * 1000).toLocaleString()
                : "Just now";

            const li = document.createElement("li");
            li.innerHTML = `
                <div class="history-params">
                    <span>🌡️ ${d.temp}°C</span>
                    <span>💧 ${d.humidity}%</span>
                    <span>🌱 ${d.MOI}%</span>
                </div>
                <div class="history-result">${d.result > 2 ? d.result.toLocaleString() + " L" : d.label}</div>
                <div class="history-time">${time}</div>
            `;
            historyList.appendChild(li);
        });
    } catch (err) {
        console.warn("[AquaYield] Firestore read failed:", err.message);
    }
}

// ─────────────────────────────────────────────
//  Initialize: Load history on page load
// ─────────────────────────────────────────────
loadHistory();
