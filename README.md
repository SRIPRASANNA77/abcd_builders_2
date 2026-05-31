# ABCD Builders - Premium Luxury Real Estate Showcase

A state-of-the-art, interactive 3D luxury real estate showcase website designed for **ABCD Builders**. This web application features breathtaking modern aesthetics, immersive interactive 3D visuals, fluid animations, and a fully device-responsive mobile-first design.

---

## ✨ Features

- **Premium Luxury Design**: High-end styling utilizing a curated dark-gold color scheme, elegant typography, modern glassmorphism, and premium visual components.
- **Interactive 3D Walkthrough**: Real-time rendering of luxury apartments using **Three.js** with interactive camera controls (orbital panning, rotating, zoom) and responsive day/night sky dome transitions.
- **Micro-Animations & Transitions**: Immersive scroll-triggered animations powered by **GSAP (GreenSock)** and **ScrollTrigger** for stunning section reveals.
- **Fully Responsive & Cross-Device Optimized**:
  - Custom fluid grid layout that perfectly scales across mobiles, tablets, and large screens.
  - Seamless and animated **Mobile Navigation Drawer** featuring a smooth overlay and toggling hamburger button.
  - Optimized touch controls (`@media (hover: none)`) to guarantee a premium experience on smartphones and tablets.
- **Interactive Floor & Plan Viewers**: Interactive floor plans allowing potential buyers to swap between *Premium*, *Deluxe*, and *Grand Residence* suites.
- **Modern Contact & Booking System**: A high-end appointment scheduling form featuring custom validation (restricting dates to future only) and a styled success toast notification (replacing generic browser alerts).

---

## 🛠️ Technology Stack

- **Core**: HTML5, Vanilla CSS3 (Custom styling with HSL color tokens), Vanilla JavaScript (ES6 Modules/IIFEs)
- **3D Graphics**: [Three.js (r128)](https://threejs.org/) via CDN
- **Animations**: [GSAP 3.12.2](https://greensock.com/gsap/) & [ScrollTrigger](https://greensock.com/scrolltrigger/) via CDN
- **Typography & Icons**: [Font Awesome 6.5.0 Free](https://fontawesome.com/) & Google Fonts (Inter, Outfit, Playfair Display)

---

## 🚀 Getting Started

### Running Locally
Since all libraries (Three.js, GSAP, Font Awesome) are loaded via high-performance CDNs, the website can be run directly using a local static file server.

#### Method 1: VS Code Live Server (Recommended)
1. Install the **Live Server** extension in VS Code.
2. Open `index.html`.
3. Click **"Go Live"** in the bottom right corner of VS Code.

#### Method 2: Python HTTP Server
Open your terminal inside the project directory and run:
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your web browser.

#### Method 3: PowerShell Script
Run the pre-configured startup script on Windows:
```powershell
./start_server.ps1
```

---

## 🌐 Deploying to GitHub Pages

This project is fully static and ready for direct hosting on GitHub Pages with zero build steps required.

1. **Push files to a new GitHub Repository**.
2. Go to your repository on **GitHub.com**.
3. Navigate to **Settings** > **Pages** (in the left sidebar).
4. Under **Build and deployment** > **Source**, select **Deploy from a branch**.
5. Choose your main branch (e.g., `main` or `master`) and select `/ (root)` folder.
6. Click **Save**.
7. Your luxury website will be live in minutes at: `https://<YOUR_GITHUB_USERNAME>.github.io/<YOUR_REPO_NAME>/`

---

## 📂 File Structure

```
abcd_builders_website/
├── index.html        # Main structure & Mobile-ready navigation
├── app.js            # Three.js 3D controls, day/night system, scheduling logic
├── style.css         # Styling, premium dark-gold design system, mobile drawer
├── README.md         # Project documentation
├── .gitignore        # Version control ignore lists
├── *.png             # High-quality local luxury property image assets
└── start_server.ps1  # Local server execution script
```
