import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, onValue, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// READMEના Step 3 પછી અહીં Firebase consoleમાંથી મળેલી વિગતો મૂકો.
const firebaseConfig = {
  apiKey: "AIzaSyA1PUibhv2uMqPXsJAHKN4PLCvttMYw268",
  authDomain: "sos-w-152bb.firebaseapp.com",
  databaseURL: "https://sos-w-152bb-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sos-w-152bb",
  storageBucket: "sos-w-152bb.firebasestorage.app",
  messagingSenderId: "948129843006",
  appId: "1:948129843006:web:f8c9d44254738e8b574e6f",
  measurementId: "G-EMC44MKTR5"
};
const hasFirebase = Object.values(firebaseConfig).every(Boolean);
let database, auth, map, marker, accuracyCircle, watchId, sharingId, livePath;
let currentLocation = null;
let contacts = JSON.parse(localStorage.getItem("surakshaContacts") || "[]");
let zones = JSON.parse(localStorage.getItem("surakshaZones") || "[]");

const $ = (id) => document.getElementById(id);
const demoZones = [{ name: "Demo caution zone", lat: 23.0225, lng: 72.5714, radius: 500 }];

function toast(message) { const el = $("toast"); el.textContent = message; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 3500); }
function cleanPhone(phone) { return phone.replace(/[^0-9+]/g, ""); }
function mapLink(loc = currentLocation) { return loc ? `https://www.google.com/maps?q=${loc.lat},${loc.lng}` : "Location મેળવવામાં આવી રહી છે"; }
function distance(a, b) { const r = 6371000, p = Math.PI / 180, dLat = (b.lat-a.lat)*p, dLng = (b.lng-a.lng)*p; const x = Math.sin(dLat/2)**2 + Math.cos(a.lat*p)*Math.cos(b.lat*p)*Math.sin(dLng/2)**2; return 2*r*Math.atan2(Math.sqrt(x),Math.sqrt(1-x)); }

function setupMap() { const box=$("map"); if (!window.L) { box.innerHTML='<p class="muted">Offline હોવાથી map નથી દેખાતો. SOS અને SMS હજી કામ કરશે.</p>'; return; } map = L.map("map", { zoomControl: false }).setView([23.0225,72.5714], 12); L.control.zoom({ position: "bottomright" }).addTo(map); L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map); renderZones(); }
function renderZones() { if (!map || !window.L) return; (window.zoneLayers || []).forEach(x => map.removeLayer(x)); window.zoneLayers = [...demoZones, ...zones].map(z => L.circle([z.lat,z.lng], { radius:z.radius, color:"#dc2626", fillColor:"#ef4444", fillOpacity:.18 }).addTo(map).bindPopup(`<b>${z.name}</b><br>સાવચેતીથી આગળ વધો.`)); }
function updateLocation(position) { currentLocation = { lat: position.coords.latitude, lng: position.coords.longitude, accuracy: Math.round(position.coords.accuracy) }; const status=$("locationStatus"); if (status) status.textContent = `તમારું સ્થાન મળી ગયું છે (±${currentLocation.accuracy}m).`; if (map && window.L) { if (!marker) { marker=L.marker([currentLocation.lat,currentLocation.lng]).addTo(map).bindPopup("તમે અહીં છો"); accuracyCircle=L.circle([currentLocation.lat,currentLocation.lng], {radius:currentLocation.accuracy,color:"#2563eb",fillOpacity:.08}).addTo(map); } else { marker.setLatLng([currentLocation.lat,currentLocation.lng]); accuracyCircle.setLatLng([currentLocation.lat,currentLocation.lng]).setRadius(currentLocation.accuracy); } map.setView([currentLocation.lat,currentLocation.lng],16); } checkZones(); if (livePath) publishLocation(); }
function checkZones() { const close = [...demoZones,...zones].filter(z => distance(currentLocation,z) <= z.radius); const badge=$("zoneBadge"); if (badge) badge.textContent = close.length ? "⚠️ Caution zone નજીક" : "✓ હાલમાં safe"; if (close.length) toast(`⚠️ ${close[0].name} નજીક છો. સાવચેતી રાખો અને trusted contactને location મોકલો.`); }
function locate() { if (!navigator.geolocation) return toast("આ browser location support કરતું નથી."); $("locationStatus").textContent="Location મેળવાઈ રહ્યું છે… કૃપા કરીને Allow કરો."; navigator.geolocation.getCurrentPosition(updateLocation, e => { $("locationStatus").textContent="Location મળ્યું નથી. ફોનનું GPS અને permission ચકાસો."; toast(e.message); }, { enableHighAccuracy:true, timeout:12000 }); }
function renderContacts() { const box=$("contactsList"); box.innerHTML=""; if (!contacts.length) box.innerHTML='<p class="muted">હજુ કોઈ contact ઉમેર્યો નથી.</p>'; contacts.forEach((c,i)=>{ const item=document.createElement("div"); item.className="contact"; item.innerHTML=`<span><b>${c.name}</b><br><small>${c.phone}</small></span><a href="tel:${c.phone}">Call</a><button aria-label="Remove ${c.name}">✕</button>`; item.querySelector("button").onclick=()=>{contacts.splice(i,1);localStorage.setItem("surakshaContacts",JSON.stringify(contacts));renderContacts()}; box.append(item); }); }
function emergencyMessage() { return `🚨 Emergency! મને મદદ જોઈએ છે. સ્થાન: ${currentLocation.lat.toFixed(6)}, ${currentLocation.lng.toFixed(6)}. Map: ${mapLink()}. કૃપા કરીને મને call કરો.`; }
function sendSOS() { if (!currentLocation) { locate(); return toast("પહેલા location Allow કરો, પછી SOS દબાવો."); } const contact=contacts[0]; const target=contact ? cleanPhone(contact.phone).replace(/^\+/,"") : ""; window.open(`https://wa.me/${target}?text=${encodeURIComponent(emergencyMessage())}`,"_blank"); toast("WhatsApp emergency message તૈયાર છે."); }
function sendSMS() { if (!currentLocation) { locate(); return toast("પહેલા location Allow કરો, પછી SMS દબાવો."); } if (!contacts.length) return toast("પહેલા ઓછામાં ઓછો એક trusted contact ઉમેરો."); const recipients=contacts.map(c=>cleanPhone(c.phone)).join(","); location.href=`sms:${recipients}?body=${encodeURIComponent(emergencyMessage())}`; }
async function initFirebase() { if (!hasFirebase) return; try { const app=initializeApp(firebaseConfig); auth=getAuth(app); database=getDatabase(app); await signInAnonymously(auth); $("firebaseNote").textContent="Firebase connected — linkથી live tracking કામ કરશે."; } catch (e) { $("firebaseNote").textContent="Firebase connect થઈ શક્યું નથી. README setup ફરી તપાસો."; console.error(e); } }
async function publishLocation() { if (!database || !currentLocation || !livePath) return; await set(ref(database,livePath), { ...currentLocation, updatedAt: Date.now() }); }
function randomId() { return crypto.getRandomValues(new Uint32Array(2)).join(""); }
async function startLive() { if (!currentLocation) locate(); if (!database) return toast("Cross-phone live sharing માટે Firebase setup જરૂરી છે — README જુઓ."); sharingId=randomId(); livePath=`shares/${sharingId}`; watchId=navigator.geolocation.watchPosition(updateLocation, e=>toast(e.message), {enableHighAccuracy:true,maximumAge:5000}); await publishLocation(); const link=`${location.origin}${location.pathname}?track=${sharingId}`; $("shareLink").value=link; $("shareBox").classList.remove("hidden"); $("liveBadge").textContent="● LIVE"; $("startLiveBtn").disabled=true; $("stopLiveBtn").disabled=false; toast("Live sharing શરૂ થયું."); }
async function stopLive() { if (watchId) navigator.geolocation.clearWatch(watchId); if (database && livePath) await remove(ref(database,livePath)); livePath=null; $("liveBadge").textContent="બંધ"; $("startLiveBtn").disabled=false; $("stopLiveBtn").disabled=true; $("shareBox").classList.add("hidden"); toast("Live sharing બંધ થયું અને link inactive છે."); }
function openTracker(id) { document.querySelector(".app-shell").innerHTML=`<header><div><p class="eyebrow">PRIVATE LIVE TRACKING</p><h1>સુરક્ષા</h1></div></header><section class="section-card"><h2>Live location</h2><p id="trackerStatus" class="muted">Location load થઈ રહ્યું છે…</p><div id="map"></div><p class="warning-note">આ link private રાખો. Location sharing બંધ થતાં આ page update થવાનું બંધ કરશે.</p></section>`; setupMap(); if(!database) { $("trackerStatus").textContent="Firebase setup ન હોવાથી tracker ઉપલબ્ધ નથી."; return; } onValue(ref(database,`shares/${id}`), snap=>{ const d=snap.val(); if(!d) return $("trackerStatus").textContent="આ sharing session બંધ થઈ ગયો છે અથવા મળ્યો નથી."; $("trackerStatus").textContent=`છેલ્લું update: ${new Date(d.updatedAt).toLocaleTimeString()}`; updateLocation({coords:{latitude:d.lat,longitude:d.lng,accuracy:d.accuracy||0}}); }); }

setupMap(); renderContacts(); initFirebase().then(()=>{ const id=new URLSearchParams(location.search).get("track"); if(id) openTracker(id); });
$("locateBtn").onclick=locate; $("sosBtn").onclick=sendSMS; $("whatsappBtn").onclick=sendSOS; $("fakeCallBtn").onclick=()=>$("fakeCallDialog").showModal(); $("closeCallBtn").onclick=()=>$("fakeCallDialog").close();
$("contactForm").onsubmit=e=>{e.preventDefault();contacts.push({name:$("contactName").value.trim(),phone:cleanPhone($("contactPhone").value)});localStorage.setItem("surakshaContacts",JSON.stringify(contacts));e.target.reset();renderContacts();toast("Trusted contact ઉમેરાયો.");};
$("zoneForm").onsubmit=e=>{e.preventDefault();if(!currentLocation)return toast("પહેલા તમારું location મેળવો.");zones.push({name:$("zoneName").value.trim(),radius:Number($("zoneRadius").value),lat:currentLocation.lat,lng:currentLocation.lng});localStorage.setItem("surakshaZones",JSON.stringify(zones));e.target.reset();renderZones();checkZones();toast("Caution zone ઉમેરાયો.");};
$("startLiveBtn").onclick=startLive; $("stopLiveBtn").onclick=stopLive; $("copyLinkBtn").onclick=async()=>{await navigator.clipboard.writeText($("shareLink").value);toast("Link copy થયો.");};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
