## Swasthya – Digital Health Platform

Swasthya is a front‑end demo of a digital health platform for India.  
It is built with plain **HTML, CSS and JavaScript**, and runs fully in the browser (no backend).

The goal is to show how one app can:
- connect **patients and doctors**
- give **AI‑style health guidance**
- help in **emergency situations**
- store **basic health records** safely on the user’s device

---

### 1. Main Features

- **Home page**
  - Hero section explaining the platform
  - Quick stats (doctors, patients, rating)
  - Buttons to sign up as patient or doctor

- **Doctors directory**
  - List of sample doctors with name, speciality, experience, fee and rating
  - Filters by speciality (Cardiology, Dermatology, Pediatrics, etc.)
  - “Online only” toggle
  - Search by name or speciality
  - Demo buttons: Book, Save, Chat (front‑end only)

- **AI Health Bot**
  - Simple rule‑based chatbot for symptoms like fever, chest pain, cough, stomach ache, back pain and skin rash
  - Gives **home care tips** and basic warnings
  - Saves last messages in `localStorage` so some history is restored
  - Clear message that it is **not real medical advice**

- **Emergency page**
  - Big emergency banner with fast ambulance message
  - Buttons to call **108** or **102**
  - Form to “Book Ambulance” (front‑end only)
  - Optional location detect using browser geolocation API

- **Health Records**
  - Upload PDFs and images (reports, prescriptions, scans)
  - Shows file name, type icon and size
  - Delete button on each record
  - Records are **not uploaded to any server** – they stay in browser `localStorage`

- **Patient Dashboard**
  - Overview panel with welcome message and stats
  - Profile page (name, age, blood group, city, emergency contact, conditions)
  - Appointments list (sample/demo data plus local saved items)
  - Health records panel (same records as Records page)
  - Saved doctors and chat history sections

- **Doctor Dashboard**
  - Overview with today’s patients and doctor status (online / busy / offline)
  - Doctor profile form (speciality, experience, hospital, fee, languages, bio)
  - Patient queue with sample patients and quick actions
  - Appointments, notifications and past consultation logs

- **Facilities page**
  - Cards showing live and “coming soon” features
  - Simple star‑based rating and feedback form (saved in `localStorage`)

- **Contact & About pages**
  - Story, mission, vision and stats
  - Contact information: phone, email, address and social links
  - Message form (front‑end only, shows a toast on submit)

- **Top navigation and layout**
  - Fixed navbar with multiple sections and icons
  - Mobile hamburger menu
  - **Light / dark theme toggle**
  - **High‑contrast mode** toggle
  - Hindi / English language toggle button (demo to show the idea)

---

### 2. Technology Used

- **HTML (`index.html`)**
  - Single‑page layout with multiple sections (`page-home`, `page-doctors`, `page-chatbot`, etc.)
  - Modals, dashboards, cards and forms

- **CSS (`style.css`)**
  - Modern, clean UI with gradients and shadows
  - CSS variables for colors, spacing and typography
  - Dark mode and high‑contrast mode through data attributes
  - Responsive design (mobile and tablet breakpoints)

- **JavaScript (`script.js`)**
  - Page navigation and state management
  - Toast notifications
  - Theme / language / high‑contrast toggles
  - Doctors list rendering and filtering
  - Chatbot logic and message saving
  - Auth modal with simple OTP demo flow (front‑end only)
  - Patient and doctor dashboards (profiles saved in `localStorage`)
  - Health records and feedback stored in `localStorage`

There is **no backend server**. All data in this demo is fake (mock data) and stored only in the browser.

---

### 3. How to Run the Project

1. **Download or copy** the project folder `Swasthya` to your computer.
2. Make sure these files are in the same folder:
   - `index.html`
   - `style.css`
   - `script.js`
3. Open `index.html` in any modern browser (Chrome, Edge, Firefox, etc.).
   - On Windows, you can right‑click `index.html` → **Open with** → choose your browser.

You do **not** need Node.js, npm, or any server. It is a pure front‑end project.

---

### 4. How Login and Data Work (Demo)

- When you “login” or register, the app:
  - Generates a demo OTP in the browser console (for testing)
  - Creates a fake session object and saves it in `localStorage`
  - Updates the avatar and allows access to dashboards
- Patient / doctor profiles, health records, feedback, chat history and doctor status are all saved in `localStorage`.
- **If you clear browser data or use incognito mode, all saved data will be lost.**

This is only a **UI/UX demo**, not a real production health system.

---

### 5. Accessibility and UX Notes

- Keyboard‑focus outlines for important elements
- High‑contrast mode for better readability
- Mobile‑friendly layout for smaller screens
- Clear warnings wherever medical risk is mentioned

---

### 6. Possible Future Improvements

- Real backend with secure user accounts and JWT/session auth  
- Real doctor and appointment data from a database  
- Video consultation and e‑prescription features  
- Multi‑language content (full Hindi / English support)  
- Stronger accessibility and real security hardening

---

### 7. Disclaimer

Swasthya is a **demo project for learning and showcasing UI/UX**.  
It is **not** approved medical software and should **not** be used for real medical decisions.

