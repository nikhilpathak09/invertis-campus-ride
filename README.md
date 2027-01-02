<<<<<<< HEAD
# Invertis Campus Ride

A browser-based 3D free-roam campus prototype built with JavaScript and Three.js. Walk or switch between a bike, car and auto-rickshaw.

The campus is a stylized recreation inspired by [Invertis University photos](https://www.invertisuniversity.ac.in/Uploads/image/4931imguf_InvertisFinalBrochure%281%29.pdf). Roads and building positions are approximate.

## Run locally

Install Node.js 20 or newer, then open this folder in VS Code. In the VS Code terminal run

```bash
npm install
npm run dev
```

Open http://localhost:3000 in Chrome or another WebGL-capable browser. Stop the server with Ctrl+C. Restart the server after changing server.mjs. Refresh the browser after changing game files.

## Controls 

- 1 / 2 / 3 / 4 — walk / bike / car / auto
- W / S or arrow up / down — forward / reverse
- A / D or arrow left / right — turn
- Shift — run or boost
- C — switch camera
- Drag the mouse — look around
- R — reset position
- H — toggle help
- Escape — return to title screen

## Project files

- `src/main.js` — campus geometry, vehicles, controls, collisions and camera
- `src/style.css` — interface styling
- `index.html` — game page and interface
- `server.mjs` — local development server
- `package.json` — dependencies and commands

## Publish to GitHub

Create an empty repository on GitHub. From this project folder, run the commands below, replacing the remote URL with your repository URL.

```bash
git init
git add .
git commit -m "Add Invertis Campus Ride prototype"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

The dependency folder is ignored. Other users can install dependencies with `npm install`.
=======
# invertis-campus-ride
>>>>>>> 26aff49b8ff666ad9d8d6127b8e101b647e5f10e
