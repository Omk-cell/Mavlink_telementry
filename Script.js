// FILE 3: js/script.js
let telemetry = {
    roll: 0, pitch: 0, heading: 42,
    altitude: 142.8, vspeed: 1.2, gspeed: 8.4,
    battery: 87, armed: true, mode: "AUTO",
    lat: 18.5204, lon: 73.8567, sats: 14
};

let timerSeconds = 0;
let isRunning = false;
let altHistory = [142, 143, 144, 145, 147, 149, 150, 149, 148, 147];
let chartCtx;

// Tailwind script already loaded in HTML
function updateHorizon() {
    const group = document.getElementById('horizon-group');
    const roll = telemetry.roll;
    const pitchShift = telemetry.pitch * -3.5;
    group.setAttribute('transform', `rotate(${roll} 210 210) translate(0 ${pitchShift})`);
}

function updateCompass() {
    document.getElementById('compass-svg').style.transform = `rotate(${telemetry.heading}deg)`;
    document.getElementById('big-heading').textContent = String(Math.round(telemetry.heading)).padStart(3, '0') + '°';
}

function updateUI() {
    document.getElementById('roll-value').textContent = telemetry.roll.toFixed(1) + '°';
    document.getElementById('pitch-value').textContent = telemetry.pitch.toFixed(1) + '°';
    document.getElementById('alt-value').textContent = telemetry.altitude.toFixed(1);
    document.getElementById('vspeed-value').textContent = (telemetry.vspeed >= 0 ? '+' : '') + telemetry.vspeed.toFixed(1);
    document.getElementById('gspeed-value').textContent = telemetry.gspeed.toFixed(1);
    document.getElementById('heading-value').textContent = String(Math.round(telemetry.heading)).padStart(3, '0') + '°';
    document.getElementById('lat-value').textContent = telemetry.lat.toFixed(4) + '° N';
    document.getElementById('lon-value').textContent = telemetry.lon.toFixed(4) + '° E';
    document.getElementById('sats-value').textContent = telemetry.sats + ' • 3D FIX';

    const batBar = document.getElementById('battery-bar');
    batBar.style.width = telemetry.battery + '%';
    document.getElementById('battery-text').textContent = Math.floor(telemetry.battery) + '%';

    const armedDot = document.getElementById('armed-dot');
    const armedText = document.getElementById('armed-text');
    if (telemetry.armed) {
        armedDot.className = 'w-3 h-3 bg-green-500 rounded-full animate-pulse';
        armedText.textContent = 'ARMED • ' + telemetry.mode;
        armedText.className = 'text-sm font-medium text-green-400';
    } else {
        armedDot.className = 'w-3 h-3 bg-red-500 rounded-full';
        armedText.textContent = 'DISARMED';
        armedText.className = 'text-sm font-medium text-red-400';
    }

    updateHorizon();
    updateCompass();
}

function updateAltChart() {
    if (!chartCtx) return;
    chartCtx.clearRect(0, 0, 240, 80);
    chartCtx.strokeStyle = '#27272a';
    chartCtx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
        chartCtx.beginPath();
        chartCtx.moveTo(0, 20 * i);
        chartCtx.lineTo(240, 20 * i);
        chartCtx.stroke();
    }
    chartCtx.strokeStyle = '#67e8f9';
    chartCtx.lineWidth = 3;
    chartCtx.shadowBlur = 10;
    chartCtx.shadowColor = '#67e8f9';
    chartCtx.beginPath();
    const maxAlt = Math.max(...altHistory);
    const minAlt = Math.min(...altHistory);
    const range = maxAlt - minAlt || 10;
    altHistory.forEach((alt, i) => {
        const x = (i / (altHistory.length - 1)) * 240;
        const y = 80 - ((alt - minAlt) / range) * 70;
        i === 0 ? chartCtx.moveTo(x, y) : chartCtx.lineTo(x, y);
    });
    chartCtx.stroke();
    chartCtx.shadowBlur = 0;
}

function simulateTelemetry() {
    if (!isRunning) return;
    telemetry.roll = Math.sin(Date.now() / 800) * 12 + (Math.random() * 2 - 1);
    telemetry.pitch = Math.cos(Date.now() / 1200) * 8 + (Math.random() * 1.5 - 0.75);
    telemetry.heading = (telemetry.heading + 0.4) % 360;
    telemetry.altitude += (Math.random() * 0.6 - 0.2);
    telemetry.vspeed = Math.sin(Date.now() / 600) * 2.5;
    telemetry.gspeed = 7.5 + Math.sin(Date.now() / 900) * 3;
    if (Math.random() > 0.95) telemetry.battery -= 0.12;
    if (telemetry.battery < 10) telemetry.battery = 10;
    telemetry.lat += (Math.random() - 0.5) * 0.00002;
    telemetry.lon += (Math.random() - 0.5) * 0.00002;

    altHistory.shift();
    altHistory.push(telemetry.altitude);

    timerSeconds++;
    const min = Math.floor(timerSeconds / 60);
    const sec = timerSeconds % 60;
    document.getElementById('flight-timer').textContent = `${min.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;

    updateUI();
    updateAltChart();
}

function startSimulation() {
    if (isRunning) return;
    isRunning = true;
    const btn = document.getElementById('connect-btn-text');
    btn.textContent = '● LIVE TELEMETRY';
    btn.parentElement.classList.add('!bg-emerald-500', '!text-white');
    setInterval(simulateTelemetry, 120);
    updateUI();
    updateAltChart();
}

function toggleArmed() {
    telemetry.armed = !telemetry.armed;
    updateUI();
}

function fakeCommand(cmd) {
    const msg = document.getElementById('last-msg');
    msg.innerHTML = `COMMAND_ACK → ${cmd} <span class="text-emerald-400">(accepted)</span>`;
    setTimeout(updateUI, 1400);
}

function initializeDashboard() {
    const canvas = document.getElementById('alt-chart');
    chartCtx = canvas.getContext('2d');
    updateUI();
    updateAltChart();

    setInterval(() => {
        const now = new Date();
        document.getElementById('current-time').textContent = 
            now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }, 1000);

    console.log('%c✅ MAVLink Dashboard Ready in VS Code!\nClick START SIMULATION or press /', 'color:#22c55e; font-family:monospace');
}

window.onload = initializeDashboard;