# Yassine Melliti — Portfolio (Angular 17 + Three.js)

A production-grade Angular 17 portfolio using AppModule architecture with immersive Three.js 3D elements throughout.

## ✨ Features

| Section        | 3D Element |
|----------------|------------|
| Background     | Particle field + floating nodes + connection graph + torus knot |
| Intro           | Wireframe icosphere with orbital rings + dot cloud |
| About          | Rotating DNA double-helix |
| Skills         | Floating polyhedron orbs strip |
| Education      | Dodecahedron + icosahedron composite |
| Certifications | AWS-inspired torus rings with orbiting cubes |
| Contact        | Envelope + @ torus with orbiting signal dots |

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm v9+

### Install
```bash
npm install -g @angular/cli@17
npm install
ng serve
```
Open [http://localhost:4200](http://localhost:4200)

### Build for production
```bash
ng build --configuration production
```

### Run tests
```bash
ng test
```

## 📁 Project Structure

```
src/
├── app/
│   ├── app.module.ts               # NgModule declarations & imports
│   ├── app.component.{ts,html,scss,spec.ts}
│   └── components/
│       ├── three-bg/               # Global Three.js canvas background
│       ├── nav/                    # Sticky navbar with scroll detection
│       ├── intro/                   # Intro + orbital sphere Three.js
│       ├── about/                  # About + DNA helix Three.js
│       ├── experience/             # Interactive tabbed timeline
│       ├── skills/                 # Skills grid + orb strip Three.js
│       ├── education/              # Education cards + polyhedron Three.js
│       ├── certifications/         # AWS cert cards + torus ring Three.js
│       └── contact/                # Contact links + terminal + envelope Three.js
├── styles/
│   └── global.scss                 # CSS variables, global resets, utilities
├── index.html
└── main.ts                         # platformBrowserDynamic AppModule bootstrap
```

## 🎨 Design System

- **Fonts**: Syne (display/headings) + DM Mono (code/labels) + DM Sans (body)
- **Colors**: Deep navy `#060610` bg · Sky blue `#63b3ed` · Mint `#76e4b0` · Amber `#f6ad55` · Violet `#b794f4`
- **Three.js**: Each section has its own WebGL renderer running outside NgZone for performance

## ⚙️ Architecture Notes

- **AppModule** (not standalone) — all components declared in `app.module.ts`
- **Three.js** runs outside Angular's NgZone via `this.ngZone.runOutsideAngular()`
- Each Three.js component properly destroys its renderer and cancels animation frames in `ngOnDestroy`
- Mouse parallax on the global background follows cursor smoothly
- All components follow the 4-file pattern: `.ts`, `.html`, `.scss`, `.spec.ts`

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@angular/core` | ^17.0.0 | Framework |
| `three` | ^0.160.0 | 3D WebGL rendering |
| `@types/three` | ^0.160.0 | TypeScript types |
