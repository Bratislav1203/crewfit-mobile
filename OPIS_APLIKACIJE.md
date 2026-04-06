# CrewFit Mobile — Detaljan Opis Aplikacije

## 1. Opšti Opis

**CrewFit** je mobilna fitness aplikacija namenjena grupnom praćenju treninga ("crew" = ekipa/tim). Aplikacija omogućava korisnicima da kreiraju ili se pridruže fitness ekipama (crews), definišu discipline/takmičenja, loguju rezultate treninga, i prate aktivnost svih članova ekipe u realnom vremenu.

### Ključni koncept
- Korisnici se organizuju u **crew-ove** (ekipe)
- Svaki crew ima **discipline** (exercises/takmičenja) sa definisanim mernim jedinicama
- Članovi loguju **setove** (rezultate) za svaku disciplinu
- Postoji **Activity Feed** koji prikazuje sve aktivnosti crew-a po danu sa calendar picker-om
- **Leaderboard** sistem sa dva režima: **Absolute** (ukupni rezultati) i **Medals** (medalje)
- **Streak** sistem prati konzistentnost treninga (globalni streak + weekly goal)
- Sistem automatski određuje **dnevnog pobednika** po disciplini

### Branding
- Naziv aplikacije: **CREWFIT**
- Interni branding: **IRON SQUAD** (prikazano na Home ekranu)
- Slogan: *"Stay consistent. Stay hard."*

---

## 2. Tehnički Stack

| Kategorija | Tehnologija | Verzija |
|---|---|---|
| Framework | **Expo** (React Native) | SDK 54 |
| Routing | **expo-router** | 6.x (file-based routing) |
| UI Framework | **Tamagui** (auth/crew/profile ekrani) + **Pure React Native** (leaderboard) | 1.144.x |
| State Management | **Zustand** | 5.x |
| Language | **TypeScript** | 5.9 |
| React | React 19.1 + React Native 0.81 | |
| Secure Storage | **expo-secure-store** | 15.x |
| Navigacija | **@react-navigation** (bottom-tabs) | 7.x |
| Animacije | **react-native-reanimated** | 4.1 |
| Grafici | **react-native-gifted-charts** | 1.x |
| Haptic Feedback | **expo-haptics** | 15.x |

### Platforme
- **iOS** (podržava tablet)
- **Android** (edge-to-edge enabled)
- **Web** (expo web support)

### Backend
- REST API backend (NestJS na server strani)
- Hostovan na **Render**: `https://crewfit-backend.onrender.com/api`
- Komunikacija preko **fetch API** sa Bearer token autentifikacijom

---

## 3. Arhitektura Projekta

### Struktura Direktorijuma
```
crewfit-mobile/
├── app/                          # Expo Router - ekrani (file-based routing)
│   ├── _layout.tsx               # Root layout (TamaguiProvider, Theme, Auth guard)
│   ├── (auth)/                   # Auth grupa (neautentifikovani korisnici)
│   │   ├── _layout.tsx           # Auth stack layout
│   │   ├── login.tsx             # Login ekran
│   │   └── register.tsx          # Registracija ekran
│   ├── (tabs)/                   # Tab navigacija (autentifikovani korisnici)
│   │   ├── _layout.tsx           # Tab bar konfiguracija
│   │   ├── index.tsx             # Home ekran (dashboard)
│   │   ├── crew.tsx              # Crew ekran (glavni ekran, 1098 linija)
│   │   ├── leaderboard.tsx       # Leaderboard ekran (Absolute + Medals, 981 linija)
│   │   ├── log.tsx               # Log Workout ekran
│   │   ├── stats.tsx             # Stats ekran (placeholder)
│   │   └── profile.tsx           # Profil ekran (streak sistem)
│   ├── add-exercise.tsx          # Modal: dodavanje nove discipline
│   ├── add-member.tsx            # Modal: dodavanje člana u crew
│   ├── log-entry.tsx             # Ekran: brzo logovanje iz crew-a
│   └── modal.tsx                 # Generički modal
├── src/                          # Business logika (feature moduli)
│   ├── auth/                     # Autentifikacija modul
│   │   ├── auth.api.ts           # API pozivi za auth
│   │   ├── auth.store.ts         # Zustand store za auth stanje
│   │   └── auth.types.ts         # TypeScript tipovi
│   ├── crews/                    # Crew modul
│   │   ├── crews.api.ts          # API pozivi za crew operacije
│   │   ├── crews.store.ts        # Zustand store za crew stanje
│   │   └── crews.types.ts        # TypeScript tipovi
│   ├── exercises/                # Exercises modul
│   │   ├── exercises.api.ts      # API pozivi za exercises
│   │   ├── exercises.store.ts    # Zustand store za exercises
│   │   └── exercises.types.ts    # TypeScript tipovi
│   ├── sets/                     # Sets (rezultati) modul
│   │   ├── sets.api.ts           # API pozivi za setove i feed
│   │   ├── sets.store.ts         # Zustand store za setove
│   │   └── sets.types.ts         # TypeScript tipovi (uklj. leaderboard tipove)
│   ├── users/                    # Users modul (streak, stats, preferencije)
│   │   ├── user.api.ts           # API pozivi za streak, stats i weekly target
│   │   └── user.types.ts         # TypeScript tipovi (StreakResponse)
│   ├── config/
│   │   └── api.config.ts         # Centralna API konfiguracija (base URL)
│   └── storage/
│       ├── secure-storage.ts     # Sigurno čuvanje tokena (expo-secure-store)
│       └── device.ts             # Device ID generisanje (UUID)
├── components/                   # Reusable UI komponente
│   ├── streak/                   # Streak komponente
│   │   ├── StreakCard.tsx         # Global + Weekly streak prikaz sa PulsingFire animacijom
│   │   ├── WeeklyProgress.tsx    # Progress bar sa day dots
│   │   └── CalendarGrid.tsx      # Mesečni kalendar sa aktivnim danima
│   ├── ui/
│   │   ├── Card.tsx              # Card komponenta
│   │   ├── MyButton.tsx          # Custom dugme (primary/outline/ghost varijante)
│   │   ├── MyInput.tsx           # Custom input polje
│   │   ├── ScreenLayout.tsx      # Layout wrapper za ekrane (SafeArea)
│   │   ├── icon-symbol.tsx       # Ikone (SF Symbols / MaterialIcons fallback)
│   │   ├── icon-symbol.ios.tsx   # iOS-specifična implementacija ikona
│   │   └── collapsible.tsx       # Sklopiva sekcija
│   ├── haptic-tab.tsx            # Haptic feedback za tab navigaciju
│   ├── themed-text.tsx           # Text sa temom
│   └── themed-view.tsx           # View sa temom
├── constants/                    # Konstante (boje, teme)
├── hooks/                        # Custom React hookovi
│   ├── use-color-scheme.ts       # Native color scheme hook
│   ├── use-color-scheme.web.ts   # Web color scheme hook
│   └── use-theme-color.ts       # Theme color helper
├── tamagui.config.ts             # Tamagui tema konfiguracija
├── app.json                      # Expo konfiguracija
└── package.json                  # Zavisnosti i skripte
```

### Arhitekturni Pattern
- **Feature-based modular architecture**: Svaki modul (auth, crews, exercises, sets, users) ima svoj `api.ts`, `store.ts`, i `types.ts`
- **Zustand stores**: Globalno stanje bez boilerplate-a
- **File-based routing**: Expo Router automatski kreira rute na osnovu fajl strukture
- **Centralizovana API konfiguracija**: Jedan `api.config.ts` sa `buildUrl()` helper-om
- **Hibridni UI pristup**: Tamagui za većinu ekrana, čist React Native za Leaderboard

---

## 4. Detaljni Opis Funkcionalnosti po Ekranima

---

### 4.1 Autentifikacija (Auth)

#### 4.1.1 Login (`app/(auth)/login.tsx`)
**Stanje: ✅ Potpuno funkcionalan**

- Polja: **Email** i **Password**
- Validacija grešaka: prikazuje grešku ako su kredencijali neispravni (401 → "Invalid email or password")
- Loading stanje: dugme prikazuje "Signing in..." dok se čeka odgovor
- Link ka registraciji ("No account? **Register**")
- Nakon uspešnog logina → automatski redirect na `/(tabs)/crew`

**API poziv:** `POST /auth/login` → vraća `{ accessToken, user }`

#### 4.1.2 Registracija (`app/(auth)/register.tsx`)
**Stanje: ✅ Potpuno funkcionalan**

- Polja: **Username**, **Email**, **Password**
- Branding header: "CREWFIT" + "Join the Crew."
- Validacija grešaka sa prikazom poruka sa backend-a
- Loading stanje: "Creating account..."
- Link ka login-u ("Already have an account? **Login**")
- Nakon uspešne registracije → automatski redirect na `/(tabs)/crew`

**API poziv:** `POST /auth/register` → vraća `{ accessToken, user }`

#### 4.1.3 Auth Store (`src/auth/auth.store.ts`)
**Stanje: ✅ Potpuno funkcionalan**

- `init()` — Proverava token na app startup, validira sesiju pozivom `/auth/me`
- `login()` — Loguje korisnika, čuva token u secure storage
- `register()` — Registruje korisnika, čuva token
- `logout()` — Revoke sesije na backendu (sa deviceId), briše lokalni token. **Uvek uspeva lokalno** — backend error se namerno ignoriše
- `updateUsername()` — Ažurira username preko `PATCH /users/me/username`

#### 4.1.4 Auth Guard (`app/_layout.tsx`)
**Stanje: ✅ Potpuno funkcionalan**

- Root layout koristi **TamaguiProvider** sa dark temom
- Auth stanje se inicijalizuje na app startup (`init()`)
- Automatski redirect:
  - Ako je `authenticated` i na auth stranici → redirect na `/(tabs)/crew`
  - Ako je `unauthenticated` i na tabs stranici → redirect na `/(auth)/login`
- Loading spinner dok se auth stanje učitava

---

### 4.2 Tab Navigacija (`app/(tabs)/_layout.tsx`)

**Stanje: ✅ Funkcionalna**

Konfiguracija bottom tab bara:
| Tab | Ikona | Vidljivost | Opis |
|-----|-------|------------|------|
| Home | `house` / `house.fill` | **Skriven** (`href: null`) | Dashboard ekran |
| Crew | `person.3` | ✅ Vidljiv | Glavni crew ekran |
| Log | `plus` | **Skriven** (`href: null`) | Log workout ekran |
| Stats | `chart.bar` | **Skriven** (`href: null`) | Statistics (placeholder) |
| Ranks | `trophy` / `trophy.fill` | ✅ Vidljiv | Leaderboard ekran |
| Profile | `person` / `person.fill` | ✅ Vidljiv | Profil korisnika |

**Dizajn tab bara:**
- Pozadina: tamno plava `#141E30`
- Aktivna boja: narandžasta `#F97316`
- Neaktivna boja: plavo-siva `#7E8798`
- Haptic feedback na svaki tap
- Visina: 60px (iOS) / 56px (Android)

---

### 4.3 Home Screen (`app/(tabs)/index.tsx`)

**Stanje: ⚠️ Statički (hardkodirani podaci)**

**Komponente na ekranu:**

1. **Header sekcija:**
   - "Welcome back to" + "IRON SQUAD" (narandžasti akcenat)
   - Slogan: "Stay consistent. Stay hard."

2. **Stat kartice (vertikalni stek):**
   - **Workout Status kartica:** Prikazuje "3/5" – "Workouts completed this week"
     - Ikona: `figure.run` (zelena)
   - **Streak kartica:** Prikazuje "7 Day" – "Active Streak"
     - Ikona: `flame.fill` (žuta)
   - ⚠️ **Podaci su hardkodirani**, nisu povezani sa stvarnim podacima

3. **Activity Feed sekcija:**
   - Header: "Today in the crew" + "View all" link
   - **Hardkodirani items:**
     - "**Marko** finished Upper Body" – 2h ago
     - "**Nikola** hit a PR on Bench" – 4h ago
   - ⚠️ **Podaci su hardkodirani**, nisu dinamički

> **Napomena:** Home ekran je trenutno skriven iz navigacije (`href: null`) i služi kao koncept/wireframe za budući razvoj.

---

### 4.4 Crew Screen (`app/(tabs)/crew.tsx`) — GLAVNI EKRAN

**Stanje: ✅ Potpuno funkcionalan — najkompleksniji ekran u aplikaciji (1098 linija koda)**

#### 4.4.1 Stanja Ekrana:

1. **Loading stanje** — Prikazuje "Loading crews..." dok se podaci učitavaju
2. **Error stanje** — Prikazuje grešku sa ikonom upozorenja i "Retry" dugmetom
3. **No Crews (Onboarding)** — Prikazuje poruku "You are not in a crew" sa CTA dugmetom "Create a new Crew" + "Refresh" dugme
4. **Creating Crew** — Form za unos imena novog crew-a sa "Create" i "Cancel" dugmadima
5. **Main Dashboard** — Glavni prikaz sa crew selectorom i tabovima

#### 4.4.2 Crew Selector (Dropdown)
**Stanje: ✅ Funkcionalan**

- Klik na ime crew-a otvara overlay dropdown sa poluprovidnom pozadinom
- Lista svih korisnikovih crew-ova (ScrollView, maxHeight: 300)
- Trenutno selektovani crew je naglašen (bold + indikator ikonica)
- Opcija "Create new crew" na dnu liste
- Tapnuti van dropdown-a za zatvaranje

#### 4.4.3 Tabovi unutar Crew ekrana

##### Tab 1: Competitions (Exercises)
**Stanje: ✅ Funkcionalan**
- Prikazuje listu svih **disciplina** (exercises) za selektovani crew
- Svaka disciplina prikazuje: **ime**, **mernu jedinicu** (badge)
- Tap na disciplinu → navigacija na `log-entry` ekran za brzo logovanje
- Admin-only: **"+ Add"** dugme za dodavanje nove discipline → otvara `add-exercise` modal
- Empty state: "No exercises found. Add one to start!"

**API poziv:** `GET /crews/:crewId/exercises`

##### Tab 2: Activity Feed
**Stanje: ✅ Funkcionalan — najkompleksnija komponenta**

- **Date Navigator sa Calendar Picker:**
  - Strelice levo/desno za menjanje datuma
  - Prikaz datuma u formatu "Wed, Feb 19" sa "ACTIVITY FOR" labelom
  - Blokirano kretanje u budućnost
  - **Calendar ikona** — otvara inline Calendar Picker (mesečni kalendar)
  - **"Back to Today"** dugme — prikazuje se kad korisnik nije na današnjem danu
  - Calendar Picker je absolute overlay sa navigacijom po mesecima, blokiranim budućim datumima
  - Automatski šalje novi API poziv pri promeni datuma

- **Discipline Filter (Dropdown):**
  - "All Disciplines" opcija (podrazumevano)
  - Overlay dropdown sa listom svih disciplina (svaka sa unit badge-om)
  - Aktivni filter naglašen narandžastom bojom i border-om

- **Daily Winner Highlight:**
  - Prikazuje se samo kad je selektovana jedna disciplina I postoji pobednik
  - Zlatni okvir sa trofej ikonom
  - Prikazuje: "DAILY WINNER" + username + ukupan rezultat sa mernom jedinicom

- **Feed Lista (TimelineCard):**
  - Svaki set prikazuje:
    - **Avatar** (inicijal username-a)
    - **"[Username] logged [Exercise Name]"** (exercise u akcentnoj boji)
    - **Glavni rezultat** — pametno prikazivanje:
      - Ako ima weight + reps: "80 kg × 10"
      - Ako je bodyweight (weight=0): "15 reps"
      - Ako ima value: "5000 meters"
      - Fallback: "amount unit"
    - **Beleška** (italic, ako postoji)
    - **Vreme** (HH:MM format)
    - **Dnevni total** po user+exercise kombinaciji

- **Error/Loading/Empty stanja:**
  - Greška: Warning ikona + "Failed to load activity" + Retry dugme
  - Loading: "Loading activity..."
  - Prazno: ikona + "No activity recorded for this day."

**API poziv:** `GET /sets/feed?crewId=X&date=YYYY-MM-DD&exerciseIds=X&userIds=X`

##### Tab 3: Members
**Stanje: ✅ Funkcionalan**

- **Header:** "Team Members" + "Add" dugme (navigacija na `add-member` modal)
- **Lista članova:**
  - Avatar sa inicijalom
  - **Prikaz imena:** Username (prioritet) ili email (fallback)
  - **Admin badge:** Narandžasti "ADMIN" badge za administratore
  - **Email prikaz:** Prikazuje email u drugom redu samo ako postoji username
  
- **Admin funkcionalnost — Remove Member:**
  - Adminu se prikazuje "X" dugme za svakog člana (osim za sebe)
  - Dvostepena potvrda:
    1. Prvi klik → prikazuje "Remove this member from the crew?"
    2. Drugi klik (checkmark) → uklanja člana
    3. Cancel (xmark) → otkazuje

- **Footer akcije:**
  - **"Leave Crew"** dugme (crveni okvir) — sa Alert potvrdom
  - **"Delete Crew (Admin)"** dugme — vidljivo samo za admine, sa Alert potvrdom

**API pozivi:**
- `GET /crews/:crewId/members`
- `DELETE /crews/:crewId/members/:memberId` (remove)
- `DELETE /crews/:crewId/leave` (leave)
- `DELETE /crews/:crewId` (delete crew)

---

### 4.5 Leaderboard Screen (`app/(tabs)/leaderboard.tsx`)

**Stanje: ✅ Potpuno funkcionalan — Pure React Native (bez Tamagui), 981 linija koda**

Leaderboard ekran sa dva taba i kompaktnim filter sistemom. Prikazan u tab baru kao **"Ranks"** sa trophy ikonom.

#### 4.5.1 Zajedničke komponente:
- **Header:** "LEADERBOARD" naslov sa crew selector dropdown-om
- **Tab bar:** "Absolute" | "Medals" toggle
- **Prikaz liste:** FlatList sa rank karticama
- **Top 3 highlighting:** Zlatni (#FFD700), srebrni (#C0C0C0), bronzani (#CD7F32) borderi
- **Loading/Error/Empty stanja:** ActivityIndicator, error poruka, prazna lista

#### 4.5.2 Absolute Tab
- Prikazuje ukupne rezultate po disciplini
- **Filteri:**
  - **Discipline dropdown** (obavezan, full-width sa ScrollView maxHeight: 250)
  - **Period pills:** Day, Week, Month, Year, All Time
  - **Date navigator** (strelice levo/desno) sa smart prikazom:
    - Day: "Feb 13, 2026"
    - Week: "Feb 10 – Feb 16"
    - Month: "February 2026"
    - Year: "2026"
    - All Time: skriva date navigator
- **Kartica prikazuje:** Rank, username, ukupan rezultat (`total`) sa mernom jedinicom

**API poziv:** `GET /sets/leaderboard/absolute?crewId=&period=&date=&disciplineId=`

#### 4.5.3 Medals Tab
- Prikazuje medalje (gold/silver/bronze) po bucket periodima
- **Filteri — 3 kompaktna dropdown-a u jednom redu:**
  - **Discipline dropdown:** "All" (default) ili pojedinačna disciplina
  - **Scope dropdown:** Month, Year, All Time
  - **Bucket dropdown:** By Week, By Month
  - Svaki dropdown otvara svoj meni, a zatvara ostale
- **Date navigator:** Prikazuje se kad scope nije "alltime", sa smart formatiranjem
- **Kartica prikazuje:** Rank, username, gold/silver/bronze count sa emoji ikonama (🥇🥈🥉), poeni (`points`)

**API poziv:** `GET /sets/leaderboard/medals?crewId=&scope=&bucket=&date=&disciplineId=`

#### 4.5.4 Tehnički detalji:
- **Čist React Native:** Svi UI elementi koriste `View`, `Text`, `TouchableOpacity`, `FlatList`, `ScrollView`, `StyleSheet.create`
- **Lokalni state:** `useState` hookovi, bez Zustand store-a za leaderboard podatke
- **Inline fetch:** `fetchAbsolute()` i `fetchMedals()` funkcije direktno u komponenti
- **Dark mode dizajn:** `#0F0F1A` pozadina, `#1A1A2E` kartice, `#F97316` akcenat

---

### 4.6 Log Workout Screen (`app/(tabs)/log.tsx`)

**Stanje: ✅ Funkcionalan**

Kompletan ekran za logovanje treninga sa više sekcija:

1. **Header:** "Log Workout" (bold, large font)

2. **Crew Selector:**
   - Horizontalni scroll sa crew dugmadima
   - Selektovani crew naglašen narandžastom

3. **Exercise Selector:**
   - Wrap layout sa exercise dugmadima
   - Loading: "Loading exercises..."
   - Empty: "No exercises found."
   - Selektovana vežba ima border akcenat

4. **Metrics Panel** (prikazuje se nakon selekcije vežbe):
   - Card sa imenom vežbe
   - Tri polja u redu:
     - **Value** (sa imenom jedinice)
     - **Weight** (kg)
     - **Reps**
   - Sva su numerička polja

5. **Notes sekcija:**
   - Multiline text input
   - Placeholder: "How did it go?"

6. **Share with Other Crews:**
   - Lista ostalih crew-ova sa checkbox-ima
   - Mogućnost da se trening podeli sa više crew-ova
   - Ako korisnik ima samo 1 crew: "Join more crews to share your workouts!"

7. **"LOG WORKOUT" dugme:**
   - Veliki narandžasti CTA (h=56)
   - Disabled ako nije selektovana vežba ili se šalje
   - Loading text: "LOGGING..."
   - Nakon uspešnog slanja: Alert "Success" + navigacija na crew tab

**API poziv:** `POST /sets`

---

### 4.7 Log Entry Screen (`app/log-entry.tsx`)

**Stanje: ✅ Funkcionalan**

Brzi ekran za logovanje iz Crew → Exercises taba:

- Prima parametre iz navigacije: `categoryName`, `unit`, `crewName`, `crewExerciseId`
- Header sa back strelicama i "Log [CategoryName]"
- Polja:
  - **Amount** (numerički) sa prikazom unit-a ispod
  - **Note** (opcioni tekst)
- "Save Entry" dugme
- Validacija: provera da je amount validan broj
- Nakon uspešnog čuvanja → `router.back()`

**API poziv:** `POST /sets`

---

### 4.8 Add Exercise Screen (`app/add-exercise.tsx`)

**Stanje: ✅ Funkcionalan — Modal prezentacija**

Ekran za kreiranje nove discipline/takmičenja:

1. **Header:** "Add Exercise" + "Create a new challenge for your crew" + Close (X) dugme

2. **Exercise Name polje:** (obavezno, sa crvenom zvezdicom)

3. **Unit Selector:**
   - Predefinisane opcije: `reps`, `seconds`, `minutes`, `meters`, `kilograms`
   - **"Custom +"** dugme za custom unit unos
   - Selektovani unit naglašen narandžastom

4. **Advanced Settings:**
   - **"Higher is better"** Switch
     - Opis: "True for weight/reps, False for race times"
     - Default: ON (true)

5. **Footer:**
   - Error prikaz (narandžasti alert box) ako vežba već postoji
   - "Create Exercise" dugme
   - Disabled ako forma nije validna

**API poziv:** `POST /crews/:crewId/exercises`

---

### 4.9 Add Member Screen (`app/add-member.tsx`)

**Stanje: ✅ Funkcionalan — Modal prezentacija**

Ekran za dodavanje novog člana u crew:

1. **Header:** "Add Member" + Close (X) dugme
2. **Username polje:** Auto-focus, case-insensitive
3. **Error prikaz:** Inline error sa warning ikonom
4. **"Add to Crew"** dugme sa spinner-om tokom loading-a
5. **"Cancel"** dugme
6. Tok: username → API lookup (`/users/by-username/:username`) → dobije userId → `POST /crews/:crewId/members` sa userId

**API pozivi:**
- `GET /users/by-username/:username`
- `POST /crews/:crewId/members`

---

### 4.10 Profile Screen (`app/(tabs)/profile.tsx`)

**Stanje: ✅ Potpuno funkcionalan — Streak sistem + Stats po disciplini**

1. **Header:** "PROFILE" + "Manage your account"

2. **Username sekcija:**
   - Prikaz trenutnog username-a
   - **Edit dugme** (olovka ikona)
   - Edit mode:
     - Input polje za novi username
     - "Cancel" i "Save" dugmad
     - Info tekst: "This will be visible to your crew members."
     - Loading stanje: "Saving..."

3. **Streak sekcija** (podatke dobija iz `GET /users/:userId/streak`):
   - Loading: "Loading streak data..."
   - Error: Warning ikona + poruka + Retry dugme
   - Kad se učitaju podaci:

   #### StreakCard (`components/streak/StreakCard.tsx`):
   - **Global Streak:**
     - PulsingFire animacija (🔥) kad je streak aktivan (native only)
     - 🔥 Current Streak (narandžasta boja)
     - 🏆 Longest Streak (zlatna boja)
   - **Weekly Goal:**
     - 📅 Header sa "Week Complete 🎉" badge kad je cilj ispunjen
     - 🎯 Target (X days/week)
     - 📊 This Week (X / target) — zeleno kad je ispunjeno, narandžasto kad nije
     - 🔥 Weekly Streak (koliko nedelja zaredom)
     - 🏆 Longest Weekly (rekord)

   #### WeeklyProgress (`components/streak/WeeklyProgress.tsx`):
   - Progress bar sa procentualnim napretkom
   - Day dots (numerisane tačke 1-N, popunjene za završene dane)
   - Zelena boja kad je cilj ispunjen, crvena kad nije

   #### Change Weekly Target (Dropdown):
   - Dropdown sa opcijama 1-7 dana/sedmično
   - Selektovana opcija naglašena narandžastom + checkmark
   - Loading stanje: "Updating..."
   - Poziva `PATCH /users/me/preferences` sa novim targetom, pa refetchuje streak

   #### CalendarGrid (`components/streak/CalendarGrid.tsx`):
   - Mesečni kalendar (Mon-Sun raspored)
   - Navigacija po mesecima (strelice levo/desno)
   - Aktivni dani označeni narandžastom pozadinom + tačkom (UTC format)
   - Današnji dan ima narandžasti border
   - Legenda: "Active day" + "Today"

4. **Stats sekcija** (podatke dobija iz `GET /users/:userId/stats?exerciseId=UUID&month=YYYY-MM`):

   #### Exercise Dropdown:
   - Overlay dropdown za biranje discipline (exerciseId)
   - Prikazuje ime discipline + unit u badge-u
   - Auto-selektuje prvu disciplinu pri učitavanju

   #### Month Selector:
   - Navigacija po mesecima (chevron strelice levo/desno)
   - Prikaz u formatu "February 2026"
   - Svaka promena triggeruje novi API poziv

   #### LineChart (`react-native-gifted-charts`):
   - Koristi `monthlyChart.labels` i `monthlyChart.values` iz API response-a
   - Labels prikazuju samo dan (DD) iz YYYY-MM-DD ili ISO formata
   - Narandžasta linija (#F97316) sa area fill-om
   - Curved linija, data points, Y-axis i X-axis labels
   - Kontejner ima `overflow: hidden` da spreči izlazak linije iz okvira

   #### 📅 This Month sekcija:
   - **Best Day:** `personalBests.monthly.bestDay.value` + datum (`bestDay.date` formatiran kao "Jan 10, 2026")
   - **Total Volume:** `monthSummary.totalVolume`
   - **Active Days:** `monthSummary.activeDays`

   #### 🏆 All Time sekcija:
   - **Best Day:** `personalBests.ever.bestDay.value` + datum
   - **Total Reps Ever:** `allTimeSummary.totalVolume`
   - **Active Days Ever:** `allTimeSummary.activeDays`

   #### 💪 Personal Best (Ever) sekcija:
   - **Single Set:** `personalBests.ever.singleSet` (MAX jednog unosa ikada)
   - **Best Day:** `personalBests.ever.bestDay.value` (MAX dnevnog totala ikada)

   #### Error handling:
   - Loading: ActivityIndicator
   - Error: "Stats error: [poruka]"
   - Prazno: "No stats data yet."
   - Console logovi: `[Stats] Fetching: userId=..., exerciseId=..., month=...`

5. **"Log Out" dugme** (crveni stil)
   - Poziva `logout()` iz auth store-a
   - Redirect na login stranicu

**API pozivi:**
- `GET /users/:userId/streak` — streak podaci
- `GET /users/:userId/stats?exerciseId=UUID&month=YYYY-MM` — stats po disciplini
- `PATCH /users/me/preferences` — weekly target
- `PATCH /users/me/username` — username

---

### 4.11 Stats Screen (`app/(tabs)/stats.tsx`)

**Stanje: ⚠️ Placeholder — nije aktivno korišćen**

- Sadrži samo osnovni scaffold (367 bajtova)
- Skriven iz tab navigacije (`href: null`)
- Stats funkcionalnost je implementirana na **Profile** ekranu (sekcija 4.10)

---

## 5. API Endpointi (Kompletna Lista)

### Auth
| Metoda | Endpoint | Opis |
|--------|----------|------|
| POST | `/auth/login` | Login sa email + password |
| POST | `/auth/register` | Registracija (email, password, username) |
| GET | `/auth/me` | Dohvati trenutnog korisnika (Bearer token) |
| POST | `/auth/logout` | Logout (deviceId za revoke sesije) |

### Users
| Metoda | Endpoint | Opis |
|--------|----------|------|
| PATCH | `/users/me/username` | Promeni username |
| PATCH | `/users/me/preferences` | Update weekly target |
| GET | `/users/me/crews` | Dohvati sve crew-ove korisnika |
| GET | `/users/:userId/streak` | Dohvati streak podatke korisnika |
| GET | `/users/:userId/stats?exerciseId=UUID&month=YYYY-MM` | Stats po disciplini (chart, PB, summary) |
| GET | `/users/by-username/:username` | Pronađi korisnika po username-u |

### Crews
| Metoda | Endpoint | Opis |
|--------|----------|------|
| POST | `/crews` | Kreiraj novi crew |
| DELETE | `/crews/:id` | Obriši crew (admin only) |
| GET | `/crews/:id/members` | Lista članova crew-a |
| POST | `/crews/:id/members` | Dodaj člana (userId) |
| PATCH | `/crews/:id/members/:memberId/role` | Promeni rolu člana |
| DELETE | `/crews/:id/members/:memberId` | Ukloni člana |
| DELETE | `/crews/:id/leave` | Napusti crew |

### Exercises (Discipline)
| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/crews/:crewId/exercises` | Lista disciplina za crew |
| POST | `/crews/:crewId/exercises` | Kreiraj novu disciplinu |

### Sets (Rezultati)
| Metoda | Endpoint | Opis |
|--------|----------|------|
| POST | `/sets` | Kreiraj novi set (log workout) |
| GET | `/crews/:crewId/sets` | Dohvati sve setove za crew |
| GET | `/sets/feed` | Activity feed (crewId, date, exerciseIds, userIds) |

### Leaderboard
| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/sets/leaderboard/absolute` | Absolute leaderboard (crewId, period, date, disciplineId) |
| GET | `/sets/leaderboard/medals` | Medal leaderboard (crewId, scope, bucket, date, disciplineId?) |

---

## 6. Dizajn i UI/UX

### Tema
- **Dark tema** (hardkodirana u root layout-u: `<Theme name="dark">`)
- Color palette:
  - Pozadina: Tamno plava/crna
  - Kartice: `$surface` (svetlija pozadina)
  - Borderi: Suptilni beli borderi (`rgba(255,255,255,0.06)`)
  - Akcenat: **Narandžasta** (`#F97316`)
  - Tekst: Beli (primarni), sivi (sekundarni)
  - Error: Crvena
  - Success: Zelena (`#22C55E`)
  - Zlatna: `#FFD700` (streak, leaderboard)
- **Leaderboard specifično:**
  - Pozadina: `#0F0F1A`
  - Kartice: `#1A1A2E`
  - Top 3 borderi: Gold, Silver, Bronze

### UI Komponente (Custom):
- **MyButton** — Varijante: `primary` (narandžasta), `outline`, `ghost`
- **MyInput** — Dark‐themed input sa `$surface` pozadinom
- **Card** — Elevated card sa borderom
- **ScreenLayout** — SafeAreaView wrapper
- **IconSymbol** — SF Symbols za iOS, MaterialIcons fallback za Android/Web
- **StreakCard** — Global + Weekly streak sa animacijom
- **WeeklyProgress** — Progress bar + day dots
- **CalendarGrid** — Mesečni kalendar sa aktivnim danima
- **DisciplineFilterDropdown** — Dropdown za filtriranje po disciplini (Activity Feed)
- **CalendarPicker** — Inline calendar za biranje datuma (Activity Feed)

### UX Paterni:
- **Haptic feedback** na tab navigaciju
- **PulsingFire animacija** za streak (native only, skip na web)
- **Alert.alert()** za potvrde destruktivnih akcija (leave crew, delete crew)
- **Dvostepena potvrda** za uklanjanje članova (X → confirm/cancel)
- **Inline error** prikaz (ne samo Alert)
- **Calendar Picker** za lako biranje datuma u Activity Feed-u
- **"Back to Today"** quick-jump dugme u Activity Feed-u
- **Smart date formatting** u Leaderboard-u (Day/Week/Month/Year formati)
- **Auto-close dropdowns** — medalov dropdown zatvara ostale kad se otvori

---

## 7. Bezbednost

- **JWT Bearer Token** autentifikacija
- Token se čuva u **expo-secure-store** (encrypted storage)
- Auth guard u root layout-u sprečava neautorizovani pristup
- **Device ID** (UUID v4) za identifikaciju uređaja pri logout-u
- Backend sesija revoke na logout
- API konfiguracija forsira production URL ako detektuje localhost

---

## 8. State Management (Zustand Stores)

### Auth Store (`auth.store.ts`)
```typescript
{
  status: 'loading' | 'authenticated' | 'unauthenticated',
  user: User | null,
  accessToken: string | null,
  // Actions: init(), login(), register(), logout(), updateUsername()
}
```

### Crew Store (`crews.store.ts`)
```typescript
{
  userCrews: UserCrew[],        // Svi crew-ovi korisnika
  selectedCrewId: string | null, // Trenutno selektovani crew
  members: CrewMember[],         // Članovi selektovanog crew-a
  loading: boolean,
  error: string | null,
  // Actions: fetchUserCrews(), selectCrew(), createCrew(),
  //          addMember(), removeMember(), leaveCrew(),
  //          deleteCrew(), updateRole()
}
```

### Exercise Store (`exercises.store.ts`)
```typescript
{
  exercises: Exercise[],
  loading: boolean,
  error: string | null,
  // Actions: fetchExercises(), createExercise()
}
```

### Set Store (`sets.store.ts`)
```typescript
{
  sets: Set[],
  feed: FeedResponse | null,    // Activity feed data
  loading: boolean,
  error: string | null,
  // Actions: createSet(), fetchCrewSets(), fetchFeed()
  // Napomena: Leaderboard podaci se NE čuvaju u store-u,
  // koristi se lokalni useState u leaderboard.tsx
}
```

> **Napomena:** Streak podaci se ne čuvaju u Zustand store-u — koristi se lokalni `useState` u `profile.tsx` sa direktnim pozivima iz `user.api.ts`.

---

## 9. Data Modeli (TypeScript Tipovi)

### User (`auth.types.ts`)
```typescript
{ id, email, username?, crewId? }
```

### UserCrew (`crews.types.ts`)
```typescript
{ crewId, name, description?, role: 'admin' | 'member' }
```

### CrewMember (`crews.types.ts`)
```typescript
{ id, role: 'admin' | 'member', joinedAt?,
  user: { id, email, username?, firstName?, lastName? } }
```

### Exercise (`exercises.types.ts`)
```typescript
{ id, name, unit, isCumulative, isHigherBetter, crewId }
```

### CreateExerciseRequest (`exercises.types.ts`)
```typescript
{ name, unit, isCumulative, isHigherBetter }
```

### Set (`sets.types.ts`)
```typescript
{ id, crewExerciseId, amount, date, notes?, userId,
  user?: { id, username, email },
  crewExercise?: { name, unit }, createdAt }
```

### FeedItem (`sets.types.ts`)
```typescript
{ id, value: number | null, weight: number | null,
  reps: number | null, amount?, date, notes?,
  user: { id, username, email? },
  crewExercise: { id, name, unit } }
```

### FeedResponse (`sets.types.ts`)
```typescript
{ date, items: FeedItem[], winner: { userId, totalAmount } | null }
```

### AbsoluteLeaderboardItem (`sets.types.ts`)
```typescript
{ rank, userId, username, total }
```

### AbsoluteLeaderboardResponse (`sets.types.ts`)
```typescript
{ mode: 'absolute', disciplineId, period,
  from: string | null, to: string | null,
  items: AbsoluteLeaderboardItem[] }
```

### MedalLeaderboardItem (`sets.types.ts`)
```typescript
{ rank, userId, username, gold, silver, bronze, points }
```

### MedalLeaderboardResponse (`sets.types.ts`)
```typescript
{ mode: 'medal', scope, bucket,
  disciplineId: string | null,
  items: MedalLeaderboardItem[] }
```

### StreakResponse (`user.types.ts`)
```typescript
{
  global: { current, longest },
  weekly: { target, current, longest, thisWeekCount, thisWeekSuccess },
  activeDays: string[]  // YYYY-MM-DD format (UTC), top-level
}
```

### StatsResponse (`user.api.ts` — `GET /users/:userId/stats`)
```typescript
{
  monthlyChart: {
    labels: string[],  // "YYYY-MM-DD" ili ISO string
    values: number[]   // SUM po danu za disciplinu
  },
  personalBests: {
    ever: {
      singleSet: number,       // MAX jednog unosa ikada
      singleSetDate: string,   // ISO date
      bestDay: {
        value: number,         // MAX dnevnog totala ikada
        date: string           // "YYYY-MM-DD"
      }
    },
    monthly: {
      singleSet: number,
      singleSetDate: string,
      bestDay: { value: number, date: string }
    }
  },
  monthSummary: {
    totalVolume: number,  // suma svih reps u mesecu
    activeDays: number    // broj aktivnih dana u mesecu
  },
  allTimeSummary: {
    totalVolume: number,  // suma svih reps ikada za disciplinu
    activeDays: number    // broj aktivnih dana ikada za disciplinu
  }
}
```

---

## 10. Sumirana Tabela Funkcionalnosti

| Funkcionalnost | Status | Opis |
|---|---|---|
| Registracija | ✅ Radi | Email + password + username |
| Login | ✅ Radi | Email + password sa error handling-om |
| Logout | ✅ Radi | Backend revoke + lokalni cleanup |
| Auth Guard | ✅ Radi | Automatski redirect na osnovu stanja |
| Kreiranje Crew-a | ✅ Radi | Unos imena, automatski postaje admin |
| Prebacivanje između Crew-ova | ✅ Radi | Dropdown selector sa overlay-em |
| Prikaz članova | ✅ Radi | Avatar, username, role badge |
| Dodavanje člana (po username-u) | ✅ Radi | Lookup → add modal |
| Uklanjanje člana (admin) | ✅ Radi | Dvostepena potvrda |
| Napuštanje Crew-a | ✅ Radi | Alert potvrda |
| Brisanje Crew-a (admin) | ✅ Radi | Alert potvrda |
| Prikaz disciplina | ✅ Radi | Lista sa unit badge-om |
| Kreiranje discipline (admin) | ✅ Radi | Name, unit, settings |
| Logovanje treninga (Log tab) | ✅ Radi | Crew → Exercise → Value/Weight/Reps → Notes |
| Brzo logovanje (iz Crew taba) | ✅ Radi | Amount + Note |
| Deljenje seta sa više crew-ova | ✅ Radi | Checkbox-i za ostale crew-ove |
| Activity Feed | ✅ Radi | Dnevni prikaz sa TimelineCard-ovima |
| Feed date navigacija | ✅ Radi | Strelice + Calendar Picker + "Back to Today" |
| Feed discipline filter | ✅ Radi | Dropdown filter za discipline |
| Daily Winner highlight | ✅ Radi | Zlatni trofej prikaz |
| Leaderboard — Absolute tab | ✅ Radi | Ukupni rezultati po disciplini sa period/date filterima |
| Leaderboard — Medals tab | ✅ Radi | Medalje sa 3 inline dropdown-a (discipline, scope, bucket) |
| Leaderboard — Top 3 highlight | ✅ Radi | Zlatni/srebrni/bronzani borderi za prvih 3 |
| Streak — Global | ✅ Radi | Current + Longest streak sa PulsingFire animacijom |
| Streak — Weekly Goal | ✅ Radi | Target, progress bar, day dots, "Week Complete" badge |
| Streak — Calendar | ✅ Radi | Mesečni kalendar aktivnih dana |
| Weekly Target Selector | ✅ Radi | Dropdown 1-7 dana, PATCH API poziv |
| Promena username-a | ✅ Radi | Edit mode na Profile ekranu |
| Home dashboard | ⚠️ Statički | Hardkodirani podaci |
| Stats po disciplini (Profile) | ✅ Radi | Chart, This Month, All Time, PB Ever sa exercise dropdown i month selector |
| Stats ekran (tabs/stats) | ⚠️ Placeholder | Skriven, stats su na Profile ekranu |
| Promena uloge člana | ⚠️ API postoji | UI nije implementiran |
| Date/Time picker za logovanje | ⚠️ Delimično | Default = now, nema picker UI |
| Feed member filter | ⚠️ State postoji | UI nije implementiran |
| Notifikacije | ❌ Nema | Nije implementirano |
| Profilna slika | ❌ Nema | Samo inicijal avatara |
| Forgot password | ❌ Nema | Nije implementirano |

---

## 11. Pokretanje Aplikacije

```bash
# Instalacija dependencies
npm install

# Development (web)
npx expo start --web --port 8081

# Development (native)
npx expo start

# iOS
npx expo start --ios

# Android
npx expo start --android
```

### Environment Varijable (.env)
```
EXPO_PUBLIC_API_URL=https://crewfit-backend.onrender.com/api
```

---

*Dokument ažuriran: 22. februar 2026.*
