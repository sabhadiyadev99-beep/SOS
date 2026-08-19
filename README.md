# Suraksha — Women Safety App

આ free, mobile-friendly web app છે. તેમાં SOS WhatsApp message, **internet વગર કામ કરતો તૈયાર SMS**, 112 call, map, caution-zone alert, trusted contacts, fake call અને optional cross-phone live location છે.

## Internet વગર SOS કેવી રીતે ચાલે છે

SOS sectionમાં **SMS મોકલો** દબાવવાથી ફોનની પોતાની Messages app ખુલશે, જેમાં trusted contacts અને GPS locationવાળો તૈયાર message હશે. પછી userએ માત્ર **Send** દબાવવાનું રહે છે. આ માટે data/Wi-Fi જરૂરી નથી; પરંતુ ફોનમાં સામાન્ય mobile network signal અને SMS plan/balance હોવો જરૂરી છે.

સુરક્ષા કારણોસર કોઈ web app userની મંજૂરી વિના SMS આપમેળે મોકલી શકતી નથી. આ app message તૈયાર કરે છે અને Messages app ખોલે છે—એ browserની સુરક્ષા મર્યાદા મુજબનો સાચો અને સુરક્ષિત રસ્તો છે.

## 1. Project ચલાવીને ચકાસવું

`index.html` પર double-click કરવાથી UI ખુલશે, પણ location અને live sharing માટે **HTTPS** જરૂરી છે. તેથી સીધું Vercel પર deploy કરીને ફોનમાંથી ચકાસવું વધુ સારું.

## 2. Vercel પર free hosting

1. [github.com](https://github.com) પર મફત account બનાવો અથવા login કરો.
2. `women-safety-app` folderને નવી GitHub repositoryમાં upload કરો. સરળ રીત: GitHubમાં **New repository** → નામ `suraksha-safety-app` → **Create repository** → **uploading an existing file** → આ folderની બધી files પસંદ કરો → **Commit changes**.
3. [vercel.com](https://vercel.com) ખોલો અને GitHubથી login કરો.
4. **Add New → Project** પસંદ કરો.
5. તમારી `suraksha-safety-app` repository સામે **Import** દબાવો.
6. Framework Preset માટે **Other** રાખો. Build command અને Output directory ખાલી રાખો.
7. **Deploy** દબાવો. લગભગ એક મિનિટમાં URL મળશે, જેમ કે `https://suraksha-safety-app.vercel.app`.
8. URL તમારા ફોનમાં ખોલો અને browser location permission **Allow** કરો.

દર વખત નવી file GitHubમાં commit/push કરશો, Vercel આપમેળે નવી version publish કરશે.

## 3. સાચી cross-phone Live Location (Firebase free plan)

Firebase વગર SOS, map, contacts અને caution-zone alert કામ કરશે. પરંતુ એક ફોનનું live location બીજા ફોનમાં જોવા માટે નીચેનો એક વખતનો free setup જરૂરી છે.

1. [Firebase Console](https://console.firebase.google.com) → **Create a project** → કોઈ નામ, જેમ કે `suraksha-college-project` → Analytics off રાખી શકો → Create.
2. Project overviewમાં **Web** ચિહ્ન `</>` દબાવો → app nickname આપો → Register app. ત્યાં દેખાતો `firebaseConfig` copy કરો.
3. Firebaseમાં **Build → Authentication → Get started → Sign-in method → Anonymous → Enable** કરો.
4. **Build → Realtime Database → Create Database** → location પસંદ કરો → શરૂઆત માટે **Start in locked mode** પસંદ કરો.
5. Realtime Database → **Rules**માં આ rules paste કરીને Publish કરો:

```json
{
  "rules": {
    "shares": {
      "$shareId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```

6. `app.js` ખોલો. સૌથી ઉપર `firebaseConfig` objectમાં Firebase consoleમાંથી મળેલી values મૂકો. `databaseURL` જરૂરથી મૂકો. Example:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "suraksha-college-project.firebaseapp.com",
  databaseURL: "https://suraksha-college-project-default-rtdb.firebaseio.com",
  projectId: "suraksha-college-project",
  appId: "1:123:web:abc"
};
```

7. આ બદલાયેલ `app.js` GitHubમાં ફરી upload/commit કરો. Vercel આપમેળે redeploy કરશે.
8. Vercel URL ખોલી **Live share શરૂ કરો** → link copy કરો → trusted personના અન્ય ફોનમાં link ખોલો. હવે location update થતું દેખાશે.

## 4. ફોનમાં app જેવી રીતે install કરવી

### Android (Chrome)

1. Vercel URL Chromeમાં ખોલો.
2. ઉપર જમણી બાજુ ત્રણ dots `⋮` દબાવો.
3. **Install app** અથવા **Add to Home screen** પસંદ કરો.
4. **Install/Add** દબાવો. હવે home screen પર સુરક્ષા appનું icon દેખાશે.

### iPhone (Safari)

1. Vercel URL Safariમાં ખોલો.
2. નીચેનું Share icon દબાવો.
3. **Add to Home Screen** → **Add** પસંદ કરો.

## 5. College demo માટે

1. બે trusted contacts ઉમેરો.
2. તમારું location Allow કરો.
3. `હાલનું સ્થાન zone તરીકે ઉમેરો` કરીને demo caution zone બનાવો.
4. SOS દબાવી WhatsAppમાં તૈયાર location message બતાવો.
5. બીજા ફોનમાં private live-sharing link ખોલીને realtime tracking બતાવો.

## મહત્વની સલામતી નોંધ

આ college demonstration app છે, emergency serviceનો વિકલ્પ નથી. વાસ્તવિક જોખમમાં તરત સ્થાનિક emergency number **112** પર call કરો. Live-link માત્ર વિશ્વાસપાત્ર વ્યક્તિને જ મોકલો અને કામ પૂરું થાય ત્યારે **બંધ કરો** દબાવો.
