// AJUSTE DINÁMICO DE ALTURA PARA MÓVILES
function updateRealVH() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--real-vh', `${vh}px`);
}
window.addEventListener('resize', updateRealVH);
updateRealVH();

const cvs = document.getElementById('gameCanvas');
const ctx = cvs.getContext('2d');
// El tamaño lógico se mantiene en 800x400 para consistencia de juego
cvs.width = 800;
cvs.height = 400;

const actx = new (window.AudioContext || window.webkitAudioContext)();
const bgmPlayer = document.getElementById('bgm-player');
let targetVolume = 0.05;
let fadeInterval = null;

const playlist = [
    { name: "Hashwar (Main)", file: "music/b)Hashwar❌ JDR-IA.wav" },
    { name: "Cryptorebels", file: "music/2_Cryptorebels ❌ JDR-IA.wav" },
    { name: "$hash", file: "music/a)$hash❌ JDR-IA.wav" },
    { name: "Hashlords", file: "music/1_Hashlords ❌ JDR-IA.wav" },
    { name: "Fan n1", file: "music/Fan n1 ❌ JDR-IA.wav" },
    { name: "Incoherencia", file: "music/Incoherencia ❌ JDR-IA.wav" },
    { name: "Isabella", file: "music/Isabella ❌ JDR-IA.wav" },
    { name: "Luna de miel", file: "music/Luna de miel ❌ JDR-IA.wav" },
    { name: "Mujer", file: "music/Mujer ❌ JDR-IA.wav" },
    { name: "Ojitos lindos", file: "music/Ojitos lindos ❌ JDR-IA.wav" },
    { name: "Staley", file: "music/Staley ❌ JDR -IA.wav" },
    { name: "Sueños", file: "music/Sueños ❌ JDR-IA.wav" },
    { name: "Verde adicción", file: "music/Verde adicción ❌ JDR-IA.wav" }
];
let currentTrackIdx = 0;

function toggleSettings() {
    const panel = document.getElementById('settings-panel');
    panel.style.display = (panel.style.display === 'flex') ? 'none' : 'flex';
}

function updateMusicVolume(val) {
    targetVolume = parseFloat(val);
    if (bgmPlayer) bgmPlayer.volume = targetVolume;
    if (fadeInterval) { clearInterval(fadeInterval); fadeInterval = null; }
}

function updatePlayerUI() {
    const trackNameDiv = document.getElementById('current-track-name');
    const playPauseBtn = document.getElementById('play-pause-btn');
    if (trackNameDiv) trackNameDiv.innerText = playlist[currentTrackIdx].name;
    if (playPauseBtn) playPauseBtn.innerText = bgmPlayer.paused ? "▶" : "⏸";
}

function playBGM(typeOrIndex) {
    if (actx.state === 'suspended') actx.resume();
    if (fadeInterval) clearInterval(fadeInterval);
    
    if (typeof typeOrIndex === 'string') {
        if (typeOrIndex === 'menu') currentTrackIdx = 0; // Hashwar (Main)
        else if (typeOrIndex === 'game') currentTrackIdx = 1; // Cryptorebels
    } else {
        currentTrackIdx = (typeOrIndex + playlist.length) % playlist.length;
    }

    const track = playlist[currentTrackIdx];
    if (bgmPlayer.src.indexOf(encodeURI(track.file)) === -1) {
        bgmPlayer.src = track.file;
        bgmPlayer.volume = 0;
        bgmPlayer.play().then(() => {
            fadeInterval = setInterval(() => {
                if (bgmPlayer.volume < targetVolume) {
                    bgmPlayer.volume = Math.min(targetVolume, bgmPlayer.volume + 0.02);
                } else {
                    clearInterval(fadeInterval);
                    fadeInterval = null;
                }
            }, 100);
        }).catch(e => console.log("Audio play blocked"));
    } else if (bgmPlayer.paused) {
        bgmPlayer.play();
    }
    updatePlayerUI();
}

function changeTrack(dir) {
    playBGM(currentTrackIdx + dir);
}

function togglePlayPause() {
    if (bgmPlayer.paused) bgmPlayer.play();
    else bgmPlayer.pause();
    updatePlayerUI();
}

// Iniciar música de menú al primer clic/interacción
document.addEventListener('click', () => { if (bgmPlayer.paused && !gameStarted) playBGM('menu'); }, { once: true });

function psnd(t) {
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.connect(g); g.connect(actx.destination);
    if (t === 'jump') { o.type = 'triangle'; o.frequency.setValueAtTime(150, actx.currentTime); o.frequency.exponentialRampToValueAtTime(400, actx.currentTime + 0.1); g.gain.setValueAtTime(0.1, actx.currentTime); o.start(); o.stop(actx.currentTime + 0.1); }
    else if (t === 'shoot') { o.type = 'square'; o.frequency.setValueAtTime(800, actx.currentTime); o.frequency.exponentialRampToValueAtTime(10, actx.currentTime + 0.1); g.gain.setValueAtTime(0.05, actx.currentTime); o.start(); o.stop(actx.currentTime + 0.1); }
    else if (t === 'hit') { o.type = 'sawtooth'; o.frequency.setValueAtTime(100, actx.currentTime); g.gain.setValueAtTime(0.1, actx.currentTime); o.start(); o.stop(actx.currentTime + 0.2); }
    else if (t === 'collect') { o.type = 'sine'; o.frequency.setValueAtTime(500, actx.currentTime); g.gain.setValueAtTime(0.1, actx.currentTime); o.start(); o.stop(actx.currentTime + 0.1); }
    else if (t === 'boom') { o.type = 'sawtooth'; o.frequency.setValueAtTime(60, actx.currentTime); o.frequency.exponentialRampToValueAtTime(1, actx.currentTime + 0.3); g.gain.setValueAtTime(0.2, actx.currentTime); o.start(); o.stop(actx.currentTime + 0.3); }
}

const grav = 0.5;
const psp = 5;
const jf = 12;
const llen = 5000;
let sviv = 0, sgas = 0, bul = 40, totalMoney = 0, timeLeft = 180;
let gover = false, gwin = false, camX = 0, gframe = 0, gameStarted = false, inShop = false;
let selectedChar = 'pm', demoChar = 'pm';
let evoTimer = 0, evoSpecialTimer = 0;
let storyCallback = null, typingInterval = null;
const keys = { ArrowRight: false, ArrowLeft: false, Space: false, KeyX: false, KeyW: false, KeyA: false, KeyD: false, KeyK: false };

window.openLevelSelection = function(type) {
    selectedChar = type;
    document.getElementById('char-selection-screen').classList.add('d-none');
    document.getElementById('level-selection-screen').classList.remove('d-none');
}

window.showPremiumOffer = function() {
    alert("¡ACCESO PREMIUM LIBERADO PARA TI! Disfruta de todos los niveles, incluyendo Santa Cruz.");
}

window.openLargeQR = function() {
    document.getElementById('large-qr-overlay').classList.remove('d-none');
}

window.closeLargeQR = function() {
    document.getElementById('large-qr-overlay').classList.add('d-none');
}

window.finalizeSelection = function(unused, level) {
    document.getElementById('level-selection-screen').classList.add('d-none');
    
    // MOSTRAR HISTORIA DEL NIVEL SELECCIONADO ANTES DE EMPEZAR
    showStory(level || 1, () => {
        document.getElementById('main-hud').classList.remove('d-none');
        document.getElementById('main-hud').classList.add('d-flex');
        const pTitle = document.getElementById('player-title');
        if (selectedChar === 'rodrigo') { pTitle.innerText = "PRESIDENTE DE ESTADO"; pTitle.style.display = "block"; pTitle.style.background = "#1c2e4a"; }
        else if (selectedChar === 'evo_j') { pTitle.innerText = "ELMO GONZALEZ"; pTitle.style.display = "block"; pTitle.style.background = "#000"; }
        else { pTitle.style.display = "none"; }
        gameStarted = true; camX = 0; 
        playBGM('game'); // CAMBIAR A MÚSICA DE PARTIDA
        psnd('collect');
        init(level || 1);
    });
}

const systemStories = {
    1: { loc: "📍 LA PAZ - EL CENTRO DEL PODER", txt: "Año 2026. La Paz está paralizada. Las calles del centro son un laberinto de humo y fuego. Tu misión es clara: atraviesa el bloqueo y llega a la Casa Grande del Pueblo. El destino de la nación pende de un hilo. ¡Avanza!" },
    2: { loc: "📍 CIUDAD DE EL ALTO - LA CUMBRE", txt: "Has llegado a la ciudad más alta del mundo. Aquí, el aire es fino y la resistencia es dura. Miles de ciudadanos han levantado barricadas de ladrillo y piedra. La 'Guerra de las Rocas' ha comenzado. ¡No te detengas!" },
    3: { loc: "📍 COCHABAMBA - EL CORAZÓN VALLE", txt: "El valle se ha convertido en un campo de batalla. Entre montañas y bajo la mirada del Cristo, los bandos se enfrentan por el control de las rutas comerciales. El puente entre oriente y occidente debe ser liberado." },
    4: { loc: "📍 SANTA CRUZ - EL TROPICO ARDIENTE", txt: "La selva y la ciudad de los anillos te esperan. El calor es asfixiante y el rugido del jaguar se mezcla con las sirenas. Esta es la última frontera. Si superas este nivel, Bolivia finalmente conocerá la paz." }
};

window.buyItem = function(type) {
    if (type === 'ammo' && totalMoney >= 50) { totalMoney -= 50; bul += 20; psnd('collect'); }
    else if (type === 'health' && totalMoney >= 30) { totalMoney -= 30; plyr.hp = Math.min(100, plyr.hp + 25); psnd('collect'); }
    else if (type === 'armor' && totalMoney >= 100) { totalMoney -= 100; plyr.defense += 5; psnd('collect'); }
    else if (type === 'damage' && totalMoney >= 150) { totalMoney -= 150; plyr.damageMod += 1; psnd('collect'); }
    updateUI();
    document.getElementById('shop-money').innerText = totalMoney;
}

window.closeShop = function() {
    inShop = false;
    document.getElementById('shop-screen').classList.add('d-none');
    if (currentLevel < 4) {
        showStory(currentLevel + 1, () => {
            init(currentLevel + 1);
        });
    }
    else {
        startFinalCredits();
    }
}

window.startFinalCredits = function() {
    gameStarted = false;
    document.getElementById('main-hud').classList.add('d-none');
    const credits = document.getElementById('credits-screen');
    credits.style.display = 'block';
    
    // Generar campo de estrellas
    const starfield = document.getElementById('starfield');
    starfield.innerHTML = '';
    for (let i = 0; i < 150; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = Math.random() * 3 + 'px';
        star.style.width = size; star.style.height = size;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--duration', Math.random() * 3 + 2 + 's');
        starfield.appendChild(star);
    }

    document.getElementById('credits-content').classList.add('animate-crawl');
    playBGM('menu'); 

    setTimeout(() => {
        credits.style.display = 'none';
        document.getElementById('char-selection-screen').classList.remove('d-none');
    }, 55000);
}

function drawStoryScene(lvl) {
    const scvs = document.getElementById('storyCanvas'); if (!scvs) return;
    const sctx = scvs.getContext('2d'); sctx.fillStyle = "#000"; sctx.fillRect(0,0,800,250);
    
    // Marco de monitor
    sctx.strokeStyle = "#0ff"; sctx.lineWidth = 2; sctx.strokeRect(5,5,790,240);

    if (lvl === 1) { 
        sctx.save(); sctx.beginPath(); sctx.rect(10,10,780,230); sctx.clip();
        
        // Cielo dramático (Atardecer de guerra)
        let g = sctx.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#1a1a2e'); g.addColorStop(1, '#ff4d00'); sctx.fillStyle = g; sctx.fillRect(0,0,800,250);
        
        // Montañas (Illimani silueta)
        sctx.fillStyle = '#050510'; sctx.beginPath(); sctx.moveTo(400, 250); sctx.lineTo(550, 100); sctx.lineTo(650, 150); sctx.lineTo(750, 50); sctx.lineTo(850, 250); sctx.fill();
        
        // Edificios en llamas y humo
        for (let i = 0; i < 15; i++) {
            let bx = 10 + i * 55; let bw = 40 + (i%3)*10; let bh = 80 + (i%5)*30;
            sctx.fillStyle = '#0a0a0a'; sctx.fillRect(bx, 240-bh, bw, bh);
            // Ventanas con luces aleatorias
            for(let wy=0; wy<bh-10; wy+=15) {
                for(let wx=5; wx<bw-5; wx+=10) {
                    if(Math.random() > 0.7) { sctx.fillStyle = '#ffee00'; sctx.fillRect(bx+wx, 240-bh+wy, 4, 6); }
                }
            }
            // Humo negro
            if(i%4===0) {
                sctx.fillStyle = 'rgba(0,0,0,0.6)';
                for(let h=0; h<5; h++) { sctx.beginPath(); sctx.arc(bx+bw/2 + Math.sin(h)*10, 240-bh-h*15, 15+h*5, 0, 7); sctx.fill(); }
            }
        }
        
        // Casa Grande del Pueblo (Arquitectura Detallada)
        const cx = 330, cy = 40, cw = 140, ch = 200;
        // Cuerpo principal (Torre)
        sctx.fillStyle = '#0a0a0a'; sctx.fillRect(cx, cy, cw, ch);
        sctx.strokeStyle = '#d4af37'; sctx.lineWidth = 2; sctx.strokeRect(cx, cy, cw, ch);
        
        // Fachada de Vidrio (Efecto Reflejo)
        sctx.fillStyle = 'rgba(0, 200, 255, 0.2)';
        for(let vy = cy + 10; vy < cy + ch - 10; vy += 15) {
            sctx.fillRect(cx + 10, vy, cw - 20, 8);
        }
        
        // Base de piedra (Estilo Tiwanacota moderno)
        sctx.fillStyle = '#1c1c1c'; sctx.fillRect(cx - 10, cy + ch - 40, cw + 20, 40);
        sctx.strokeStyle = '#8d6e63'; sctx.strokeRect(cx - 10, cy + ch - 40, cw + 20, 40);
        
        // Helipuerto en la cima
        sctx.fillStyle = '#222'; sctx.fillRect(cx + 20, cy - 5, cw - 40, 5);
        sctx.strokeStyle = '#fff'; sctx.lineWidth = 1;
        sctx.beginPath(); sctx.arc(cx + cw/2, cy - 2, 8, 0, 7); sctx.stroke();
        sctx.fillStyle = '#fff'; sctx.font = "bold 8px Arial"; sctx.fillText("H", cx + cw/2 - 3, cy - 1);
        
        // Luces de advertencia aérea (Rojas parpadeantes)
        if (Date.now() % 1000 < 500) {
            sctx.fillStyle = '#f00';
            sctx.beginPath(); sctx.arc(cx, cy, 3, 0, 7); sctx.arc(cx + cw, cy, 3, 0, 7); sctx.fill();
        }

        sctx.fillStyle = '#d4af37'; sctx.font = "bold 10px 'Share Tech Mono'";
        sctx.fillText("CASA GRANDE DEL PUEBLO", cx + 5, cy + ch + 15);
        
        // Helicóptero patrullando con luz de búsqueda
        let hx = 50 + (Date.now()%6000)/8;
        sctx.fillStyle = '#000'; sctx.fillRect(hx, 80, 30, 8); // Cuerpo
        sctx.fillRect(hx + 10, 75, 20, 2); // Aspas
        // Luz de búsqueda
        sctx.fillStyle = 'rgba(255, 255, 200, 0.2)';
        sctx.beginPath(); sctx.moveTo(hx + 15, 88); sctx.lineTo(hx - 20, 180); sctx.lineTo(hx + 50, 180); sctx.fill();
        
        sctx.restore();
    }
    else if (lvl === 2) { 
        sctx.save(); sctx.beginPath(); sctx.rect(10,10,780,230); sctx.clip();
        
        // Cielo frío y despejado del altiplano
        let g = sctx.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#4a90e2'); g.addColorStop(1, '#d4a373'); sctx.fillStyle = g; sctx.fillRect(0,0,800,250);
        
        // Silueta de la cordillera lejana
        sctx.fillStyle = 'rgba(255,255,255,0.3)';
        sctx.beginPath(); sctx.moveTo(0, 150); sctx.lineTo(200, 100); sctx.lineTo(400, 130); sctx.lineTo(600, 80); sctx.lineTo(800, 150); sctx.fill();

        // Torres de Alta Tensión (Icónicas de El Alto)
        sctx.strokeStyle = '#222'; sctx.lineWidth = 2;
        for(let i=0; i<3; i++) {
            let tx = 100 + i*300;
            sctx.beginPath(); sctx.moveTo(tx, 250); sctx.lineTo(tx+20, 50); sctx.lineTo(tx+40, 250); sctx.stroke();
            sctx.beginPath(); sctx.moveTo(tx-10, 80); sctx.lineTo(tx+50, 80); sctx.stroke();
        }

        // Teleférico (Línea Azul/Plateada)
        let ty = 60;
        sctx.strokeStyle = '#555'; sctx.lineWidth = 1;
        sctx.beginPath(); sctx.moveTo(0, ty); sctx.lineTo(800, ty); sctx.stroke();
        let cabX = (Date.now()%5000)/5000 * 800;
        sctx.fillStyle = '#00f'; sctx.fillRect(cabX, ty, 15, 10); // Cabina
        sctx.fillStyle = '#fff'; sctx.fillRect(cabX+2, ty+2, 11, 3); // Ventana cabina

        // Ciudad de Ladrillo Visto
        for(let i=0; i<18; i++) {
            let hx = i * 45; let hh = 40 + (i%4)*20;
            sctx.fillStyle = '#b76e4b'; sctx.fillRect(hx, 240-hh, 40, hh);
            sctx.strokeStyle = '#8d4925'; sctx.strokeRect(hx, 240-hh, 40, hh);
            // Detalles de cemento/columnas
            sctx.fillStyle = '#888'; sctx.fillRect(hx, 240-hh, 5, hh);
            sctx.fillRect(hx+35, 240-hh, 5, hh);
        }
        
        // Fogatas de bloqueo activas
        for(let i=0; i<4; i++) {
            let fx = 80 + i*200;
            let flicker = Math.sin(Date.now()*0.01 + i) * 5;
            sctx.fillStyle = '#f40'; sctx.beginPath(); sctx.arc(fx, 235, 15 + flicker, 0, 7); sctx.fill();
            sctx.fillStyle = '#ff0'; sctx.beginPath(); sctx.arc(fx, 235, 8 + flicker/2, 0, 7); sctx.fill();
            // Humo de llanta quemada
            sctx.fillStyle = 'rgba(0,0,0,0.5)';
            sctx.beginPath(); sctx.arc(fx + flicker, 200 - flicker, 20, 0, 7); sctx.fill();
        }

        sctx.fillStyle = '#fff'; sctx.font = "bold 12px 'Share Tech Mono'";
        sctx.fillText("LA CIUDAD REBELDE - 4000 msnm", 280, 30);
        
        sctx.restore();
    }
    else if (lvl === 3) { 
        sctx.save(); sctx.beginPath(); sctx.rect(10,10,780,230); sctx.clip();
        
        // Cielo cálido de valle
        let g = sctx.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#56ccf2'); g.addColorStop(1, '#2f80ed'); sctx.fillStyle = g; sctx.fillRect(0,0,800,250);
        
        // Montañas del Tunari (Fondo)
        sctx.fillStyle = '#3a5a40'; sctx.beginPath(); sctx.moveTo(-100, 250); sctx.lineTo(200, 80); sctx.lineTo(400, 150); sctx.lineTo(600, 50); sctx.lineTo(900, 250); sctx.fill();

        // Cristo de la Concordia (Imponente)
        const cx = 400, cy = 180;
        // Pedestal
        sctx.fillStyle = '#aaa'; sctx.fillRect(cx - 30, cy, 60, 40);
        sctx.strokeStyle = '#888'; sctx.strokeRect(cx - 30, cy, 60, 40);
        // Cuerpo y Túnica
        sctx.fillStyle = '#fff';
        sctx.beginPath(); sctx.moveTo(cx - 15, cy); sctx.lineTo(cx + 15, cy); sctx.lineTo(cx + 10, cy - 80); sctx.lineTo(cx - 10, cy - 80); sctx.fill();
        // Brazos Abiertos
        sctx.fillRect(cx - 60, cy - 70, 120, 12);
        // Cabeza y Aureola
        sctx.beginPath(); sctx.arc(cx, cy - 90, 12, 0, 7); sctx.fill();
        sctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; sctx.lineWidth = 2;
        sctx.beginPath(); sctx.arc(cx, cy - 90, 18, 0, 7); sctx.stroke();

        // Árboles Frutales y Flores
        for(let i=0; i<12; i++) {
            let tx = 40 + i * 70; if(tx > 320 && tx < 480) continue;
            let th = 30 + (i%3)*10;
            sctx.fillStyle = '#5d4037'; sctx.fillRect(tx, 240-th, 8, th);
            sctx.fillStyle = '#1b5e20'; sctx.beginPath(); sctx.arc(tx+4, 240-th, 25, 0, 7); sctx.fill();
            // Frutas
            sctx.fillStyle = '#f00'; sctx.beginPath(); sctx.arc(tx, 240-th-5, 3, 0, 7); sctx.arc(tx+8, 240-th+5, 3, 0, 7); sctx.fill();
        }

        // Parabas (Loros) volando
        let lx = (Date.now()%7000)/7000 * 900 - 100;
        sctx.fillStyle = '#f44336'; // Rojo
        sctx.beginPath(); sctx.moveTo(lx, 60); sctx.lineTo(lx+15, 55); sctx.lineTo(lx+10, 65); sctx.fill();
        sctx.fillStyle = '#2196f3'; // Azul
        sctx.beginPath(); sctx.moveTo(lx+50, 40); sctx.lineTo(lx+65, 35); sctx.lineTo(lx+60, 45); sctx.fill();

        sctx.fillStyle = '#fff'; sctx.font = "bold 12px 'Share Tech Mono'";
        sctx.fillText("CORAZÓN DE BOLIVIA - CIUDAD JARDÍN", 280, 25);
        
        sctx.restore();
    }
    else { 
        sctx.save(); sctx.beginPath(); sctx.rect(10,10,780,230); sctx.clip();
        
        // Cielo tropical húmedo
        let g = sctx.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#00d2ff'); g.addColorStop(1, '#92fe9d'); sctx.fillStyle = g; sctx.fillRect(0,0,800,250);
        
        // Skyline de Equipetrol (Edificios de Cristal)
        for(let i=0; i<8; i++) {
            let bx = 50 + i * 110; let bh = 150 + (i%3)*40;
            sctx.fillStyle = '#1e3c72'; sctx.fillRect(bx, 240-bh, 60, bh);
            sctx.strokeStyle = '#00ffff'; sctx.lineWidth = 1; sctx.strokeRect(bx, 240-bh, 60, bh);
            // Reflejos de cristal
            sctx.fillStyle = 'rgba(255,255,255,0.1)';
            sctx.beginPath(); sctx.moveTo(bx, 240-bh); sctx.lineTo(bx+60, 240-bh+40); sctx.lineTo(bx+60, 240); sctx.lineTo(bx, 240-bh+40); sctx.fill();
        }

        // Palmeras Gigantes
        for(let i=0; i<10; i++) {
            let px = i * 90;
            sctx.fillStyle = '#5d4037'; sctx.fillRect(px + 40, 100, 12, 140);
            sctx.fillStyle = '#1b5e20';
            for(let a=0; a<6; a++) {
                sctx.save(); sctx.translate(px+46, 100); sctx.rotate(a * Math.PI/3);
                sctx.beginPath(); sctx.ellipse(30, 0, 45, 8, 0, 0, 7); sctx.fill(); sctx.restore();
            }
        }

        // El Jaguar (Otorongo) acechando
        let jx = 550;
        sctx.fillStyle = '#000';
        sctx.fillRect(jx, 210, 45, 20); // Cuerpo
        sctx.fillRect(jx+35, 195, 12, 15); // Cuello/Cabeza
        sctx.fillRect(jx, 225, 5, 10); sctx.fillRect(jx+40, 225, 5, 10); // Patas
        // Ojos brillantes
        sctx.fillStyle = '#0f0'; sctx.fillRect(jx+42, 200, 2, 2);

        // Tucán volando
        let tx = (Date.now()%5000)/5000 * 900 - 100;
        sctx.fillStyle = '#000'; sctx.beginPath(); sctx.ellipse(tx, 50, 12, 6, 0, 0, 7); sctx.fill();
        sctx.fillStyle = '#ff9800'; sctx.fillRect(tx+8, 46, 15, 6); // Pico

        sctx.fillStyle = '#fff'; sctx.font = "bold 12px 'Share Tech Mono'";
        sctx.fillText("ÚLTIMA FRONTERA - LA CIUDAD DE LOS ANILLOS", 260, 25);
        
        sctx.restore();
    }
}

window.showStory = function(lvl, callback) {
    storyCallback = callback; document.getElementById('story-screen').classList.remove('d-none');
    document.getElementById('story-location').innerText = systemStories[lvl].loc;
    const txtDiv = document.getElementById('story-text'); txtDiv.innerHTML = "";
    let i = 0; const fullTxt = systemStories[lvl].txt;
    if (typingInterval) clearInterval(typingInterval);
    typingInterval = setInterval(() => { 
        if (i < fullTxt.length) { 
            txtDiv.innerHTML += fullTxt[i]; 
            if (i % 2 === 0) psnd('collect'); // Sonido de tecleo sutil
            i++; 
        } else { 
            clearInterval(typingInterval); 
        } 
    }, 40);
    drawStoryScene(lvl);
}

window.skipStory = function() {
    if (typingInterval) clearInterval(typingInterval);
    document.getElementById('story-screen').classList.add('d-none');
    if (storyCallback) { const cb = storyCallback; storyCallback = null; cb(); }
}

window.showPremiumOffer = function() {
    const winScreen = document.getElementById('win-screen');
    winScreen.classList.remove('d-none');
    // Ajustar título para la oferta directa
    winScreen.querySelector('h2').innerText = "💎 OFERTA EXCLUSIVA: PACK PREMIUM";
    winScreen.querySelector('.btn-outline-light').innerText = "VOLVER AL MENÚ";
}

window.openLargeQR = function() {
    document.getElementById('large-qr-overlay').classList.remove('d-none');
}

window.closeLargeQR = function() {
    document.getElementById('large-qr-overlay').classList.add('d-none');
}

function updateUI() {
    if (document.getElementById('ui-money')) document.getElementById('ui-money').innerText = totalMoney;
    if (document.getElementById('ui-balas')) document.getElementById('ui-balas').innerText = bul;
    if (document.getElementById('ui-viveres')) document.getElementById('ui-viveres').innerText = sviv;
    if (document.getElementById('ui-gasolina')) document.getElementById('ui-gasolina').innerText = sgas;
    if (document.getElementById('ui-timer')) document.getElementById('ui-timer').innerText = Math.max(0, timeLeft);
    if (document.getElementById('health-fill')) document.getElementById('health-fill').style.width = Math.max(0, plyr.hp) + '%';
}

const weathers = {
    'noche': { sky: ['#000511', '#001a33'], starOp: 1, ambient: '#051122', sunOp: 0, snow: false },
    'dia': { sky: ['#4fa1ff', '#a6d8ff'], starOp: 0, ambient: '#1a3a5a', sunOp: 1, snow: false },
    'atardecer': { sky: ['#ff4500', '#4b0082'], starOp: 0.2, ambient: '#3a1a3a', sunOp: 0.5, snow: false },
    'amanecer': { sky: ['#ff7e5f', '#feb47b'], starOp: 0.1, ambient: '#3d2b1f', sunOp: 0.3, snow: false },
    'nieve': { sky: ['#808080', '#c0c0c0'], starOp: 0, ambient: '#222', sunOp: 0, snow: true }
};
const weatherKeys = Object.keys(weathers);
let currentWeather = weatherKeys[Math.floor(Math.random() * weatherKeys.length)]; 

function changeWeather() {
    let nextW;
    do { nextW = weatherKeys[Math.floor(Math.random() * weatherKeys.length)]; } while (nextW === currentWeather);
    currentWeather = nextW;
}

function drawPreview(canvasId, type) {
    const c = document.getElementById(canvasId); if (!c) return;
    const x = c.getContext('2d'); x.clearRect(0,0,100,150); x.save(); x.translate(50, 100); x.scale(1.5, 1.5); 
    let b = Math.sin(Date.now() * 0.005) * 2; renderChar(x, type, b); x.restore();
    if (!document.getElementById('char-selection-screen').classList.contains('d-none')) requestAnimationFrame(() => drawPreview(canvasId, type));
}

class Part { constructor(x, y, c) { this.x = x; this.y = y; this.s = Math.random() * 4 + 1; this.vx = Math.random() * 4 - 2; this.vy = Math.random() * -4 - 1; this.c = c; this.l = 1.0; } update() { this.x += this.vx; this.y += this.vy; this.l -= 0.04; } draw() { ctx.save(); ctx.globalAlpha = this.l; ctx.fillStyle = this.c; ctx.fillRect(this.x - camX, this.y, this.s, this.s); ctx.restore(); } }
let parts = [];

class Bird {
    constructor() { this.x = Math.random() * cvs.width; this.y = 30 + Math.random() * 80; this.v = 2 + Math.random() * 2; this.s = 0; }
    update() { this.x -= this.v; this.s += 0.2; if (this.x < -50) { this.x = cvs.width + 50; this.y = 30 + Math.random() * 80; } }
    draw() { ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.beginPath(); let wing = Math.sin(this.s) * 5; ctx.moveTo(this.x, this.y + wing); ctx.lineTo(this.x + 10, this.y); ctx.lineTo(this.x + 20, this.y + wing); ctx.stroke(); }
}

class Helicopter {
    constructor(x, y) { this.x = x; this.y = y; this.vx = -4; this.a = true; this.atk = 0; }
    update() {
        this.x += this.vx; this.atk++;
        if (this.atk % 40 === 0 && Math.abs(this.x - plyr.x) < 400) { ebuls.push(new EBul(this.x, this.y + 20)); psnd('shoot'); }
        if (this.x < camX - 200) this.a = false;
    }
    draw() {
        ctx.save(); ctx.translate(this.x - camX, this.y); ctx.fillStyle = '#333'; ctx.fillRect(0, 0, 80, 20); ctx.fillRect(60, 0, 40, 8); ctx.fillStyle = '#111'; ctx.fillRect(-10, -5, 100, 3);
        ctx.fillStyle = '#5f5'; ctx.globalAlpha = 0.5; ctx.fillRect(10, 5, 15, 10); ctx.restore(); ctx.globalAlpha = 1;
    }
}

class GasCloud {
    constructor(x) { this.x = x; this.y = cvs.height - 50; this.w = 120; this.tm = 300; this.a = true; }
    update() { this.tm--; if (this.tm <= 0) this.a = false; if (Math.abs(plyr.x - this.x) < this.w/2 && plyr.y > cvs.height - 100) plyr.dmg(1); }
    draw() {
        ctx.save(); ctx.translate(this.x - camX, this.y); ctx.fillStyle = 'rgba(200, 200, 200, 0.4)';
        for(let i=0; i<6; i++) { ctx.beginPath(); ctx.arc(Math.sin(gframe*0.05 + i)*20, 0, 25, 0, 7); ctx.fill(); } ctx.restore();
    }
}

class Llama {
    constructor(x, y) { this.x = x; this.y = y; this.c = ['#fff', '#d2b48c', '#8b4513'][Math.floor(Math.random()*3)]; }
    draw() { ctx.save(); ctx.translate(this.x - camX * 0.8, this.y); ctx.fillStyle = this.c; ctx.fillRect(0, 0, 20, 12); ctx.fillRect(14, -12, 6, 15); ctx.fillRect(14, -15, 8, 5); ctx.fillRect(2, 12, 3, 8); ctx.fillRect(15, 12, 3, 8); ctx.restore(); }
}

class Obstacle {
    constructor(x, y, t) { this.x = x; this.y = y; this.t = t; this.w = 60; this.h = 40; }
    draw() {
        ctx.save(); ctx.translate(this.x - camX, this.y);
        if (this.t === 'barricada') { ctx.fillStyle = '#444'; ctx.fillRect(0, 0, 50, 40); ctx.fillStyle = '#f00'; ctx.fillRect(5, 5, 40, 10); ctx.fillStyle = '#fff'; ctx.font = "bold 8px Arial"; ctx.fillText("BLOQUEO", 5, 25); }
        else if (this.t === 'roca') { ctx.fillStyle = '#666'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(15, 0); ctx.lineTo(35, 5); ctx.lineTo(50, 40); ctx.fill(); }
        else if (this.t === 'tronco') { ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 20, 60, 20); ctx.fillStyle = '#3e2723'; ctx.beginPath(); ctx.arc(0, 30, 10, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(60, 30, 10, 0, 7); ctx.fill(); }
        else if (this.t === 'barril') { 
            ctx.fillStyle = '#fdd835'; ctx.fillRect(0, 0, 40, 40); // Cuerpo barril
            ctx.fillStyle = '#f9a825'; ctx.fillRect(0, 10, 40, 5); ctx.fillRect(0, 25, 40, 5); // Franjas
            ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 40, 40);
        }
        ctx.restore();
    }
}

class Player {
    constructor() { this.w = 30; this.h = 55; this.x = 100; this.y = cvs.height - 100; this.vx = 0; this.vy = 0; this.jmp = false; this.f = 1; this.st = 'idle'; this.hp = 100; this.inv = 0; this.defense = 0; this.damageMod = 0; }
    draw() { ctx.save(); ctx.translate(this.x + this.w / 2 - camX, this.y + this.h / 2); if (this.f === -1) ctx.scale(-1, 1); if (this.inv % 10 > 5) ctx.globalAlpha = 0.5; let b = (this.st === 'walk') ? Math.sin(gframe * 0.2) * 3 : 0; renderChar(ctx, selectedChar, b); ctx.restore(); ctx.globalAlpha = 1.0; }
    update() {
        if (this.inv > 0) this.inv--;
        if (keys.ArrowRight || keys.KeyD) { this.vx = psp; this.f = 1; this.st = this.jmp ? 'jump' : 'walk'; }
        else if (keys.ArrowLeft || keys.KeyA) { this.vx = -psp; this.f = -1; this.st = this.jmp ? 'jump' : 'walk'; }
        else { this.vx = 0; this.st = this.jmp ? 'jump' : 'idle'; }
        if ((keys.Space || keys.KeyW) && !this.jmp) { this.vy = -jf; this.jmp = true; psnd('jump'); }
        this.vy += grav; this.x += this.vx; this.y += this.vy;
        if (this.y + this.h > cvs.height - 30) { this.y = cvs.height - 30 - this.h; this.vy = 0; this.jmp = false; }
        if (this.x < 0) this.x = 0; if (this.x > llen - 200) { if (!gwin) winLevel(); }
    }
    dmg(a) { if (this.inv > 0) return; let finalDmg = Math.max(1, a - this.defense); this.hp -= finalDmg; this.inv = 60; psnd('hit'); for (let i = 0; i < 15; i++) parts.push(new Part(this.x + 15, this.y + 25, '#f00')); updateUI(); if (this.hp <= 0) gover = true; }
}

function winLevel() { inShop = true; document.getElementById('shop-screen').classList.remove('d-none'); document.getElementById('shop-money').innerText = totalMoney; }

window.saveGameScore = function() {
    const name = document.getElementById('player-name-input').value;
    if (!name) return alert("Ingresa tu alias!");
    const data = { nombre: name, dinero: totalMoney, tiempo: timeLeft, unidad: selectedChar };
    fetch('api_leaderboard.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    .then(() => { document.getElementById('save-score-section').classList.add('d-none'); loadLeaderboard(); });
}

function loadLeaderboard() {
    fetch('api_leaderboard.php').then(r => r.json()).then(data => {
        const sect = document.getElementById('leaderboard-section'); const table = document.getElementById('leaderboard-table');
        sect.classList.remove('d-none');
        table.innerHTML = data.map((r, i) => `<div class="d-flex justify-content-between border-bottom border-secondary py-1"><span>${i+1}. ${r.nombre}</span><span class="text-warning">$${r.dinero}</span><span class="text-info">${r.tiempo_restante}s</span></div>`).join('');
    });
}

function drawSantaCruzBuilding(x, y) {
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(x, y - 180, 60, 180); // Torre Duo simplified
    ctx.fillStyle = '#34495e'; ctx.fillRect(x + 10, y - 200, 40, 20); 
    ctx.fillStyle = '#1abc9c'; ctx.globalAlpha = 0.6;
    for(let i=0; i<15; i++) ctx.fillRect(x + 5, y - 170 + i*12, 50, 5); // Cristales
    ctx.restore(); ctx.globalAlpha = 1;
}

class Enmy {
    constructor(x, y, t, dir = -1) { 
        this.x = x; this.y = y; this.w = 30; this.h = 55; this.t = t; this.dir = dir;
        if (t === 'evo' || t === 'rodrigo_e' || t === 'evo_j') this.hp = 18; else if (t === 'cob' || t === 'pm_e' || t === 'policia_bol_e' || t === 'cob_j') this.hp = 3; else this.hp = 1; 
        this.sp = (t === 'evo' || t === 'rodrigo_e' || t === 'evo_j') ? 0.8 : (1.5 + Math.random()); 
        this.atkM = 0; this.atkD = 0; this.atkS = 0; this.active = (t === 'evo' || t === 'rodrigo_e' || t === 'evo_j'); 
    }
    draw() { ctx.save(); ctx.translate(this.x - camX + this.w / 2, this.y + this.h / 2); if(this.dir === 1) ctx.scale(-1, 1); let v = Math.sin(gframe * 0.1) * 2; renderChar(ctx, this.t, v); ctx.restore(); }
    update() { 
        if (Math.abs(this.x - plyr.x) < 450) this.active = true; if (!this.active) return; 
        
        // IA DE PERSECUCIÓN ACTIVA
        if (this.x > plyr.x + 20) { this.dir = -1; }
        else if (this.x < plyr.x - 20) { this.dir = 1; }
        else { this.dir = 0; } // Frenar si está muy cerca

        this.x += this.sp * this.dir; 
        
        if (Math.abs(this.x - plyr.x) < 600) { 
            this.atkM++; if (this.atkM > 180 && ((this.dir === -1 && this.x > plyr.x) || (this.dir === 1 && this.x < plyr.x))) { mlts.push(new Molo(this.x, this.y + 20, this.dir)); this.atkM = 0; } 
            if (this.t === 'poncho' || this.t === 'pm_e' || this.t === 'policia_bol_e' || this.t === 'rodrigo_e') { this.atkS++; if (this.atkS > 120) { ebuls.push(new EBul(this.x + (this.dir*20), this.y + 25, this.dir)); this.atkS = 0; psnd('shoot'); } } 
            if (this.t === 'cob' || this.t === 'rebelde_e' || this.t === 'evo' || this.t === 'rodrigo_e') { this.atkD++; if (this.atkD > 220) { dynas.push(new Dyna(this.x, this.y + 20, this.dir)); this.atkD = 0; } } 
        } 
    }
}

class Item { constructor(x, y, t) { this.x = x; this.y = y; this.t = t; this.a = true; } draw() { if (!this.a) return; let v = Math.sin(gframe * 0.1) * 5; ctx.save(); ctx.translate(this.x - camX, this.y + v); if (this.t === 'comida') { ctx.fillStyle = '#d4a373'; ctx.beginPath(); ctx.arc(15, 15, 15, 0, 7); ctx.fill(); } else if (this.t === 'gasolina') { ctx.fillStyle = '#e63946'; ctx.fillRect(0, 0, 30, 30); } else { ctx.fillStyle = '#ffd700'; ctx.fillRect(0, 0, 20, 20); } ctx.restore(); } }
class Bull { constructor(x, y, d) { this.x = x; this.y = y; this.d = d; this.a = true; } update() { this.x += this.d * 12; if (Math.abs(this.x - plyr.x) > 1000) this.a = false; } draw() { ctx.fillStyle = '#ffee00'; ctx.fillRect(this.x - camX, this.y, 15, 5); } }
class EBul { constructor(x, y, d) { this.x = x; this.y = y; this.d = d; this.a = true; } update() { this.x += this.d * 8; if (Math.abs(this.x - plyr.x) > 1000) this.a = false; } draw() { ctx.fillStyle = '#ff0'; ctx.fillRect(this.x - camX, this.y, 10, 3); } }
class Molo { constructor(x, y, d) { this.x = x; this.y = y; this.vx = d * (5 + Math.random() * 2); this.vy = -12 - Math.random() * 3; this.a = true; this.r = 0; } update() { this.vy += grav; this.x += this.vx; this.y += this.vy; this.r += 0.2; if (this.y > cvs.height - 35) { this.a = false; fires.push(new Fire(this.x)); psnd('hit'); } } draw() { ctx.save(); ctx.translate(this.x - camX, this.y); ctx.rotate(this.r); ctx.fillStyle = '#654321'; ctx.fillRect(-5, -10, 10, 20); ctx.fillStyle = (gframe % 4 === 0) ? '#ff0' : '#f40'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(-8, -25); ctx.lineTo(8, -25); ctx.fill(); ctx.restore(); parts.push(new Part(this.x, this.y, '#f40')); } }
class Fire { constructor(x) { this.x = x; this.y = cvs.height - 30; this.w = 80; this.tm = 108; this.a = true; } update() { this.tm--; if (this.tm <= 0) this.a = false; if (gframe % 2 === 0) parts.push(new Part(this.x + Math.random() * this.w - this.w / 2, this.y, '#f40')); } draw() { ctx.save(); ctx.translate(this.x - camX, this.y); let g = ctx.createLinearGradient(0, 0, 0, -50); g.addColorStop(0, 'rgba(255,69,0,0.9)'); g.addColorStop(1, 'rgba(255,165,0,0)'); ctx.fillStyle = g; ctx.fillRect(-this.w / 2, 0, this.w, -35 - Math.sin(gframe * 0.5) * 15); ctx.restore(); } }
class Dyna { constructor(x, y, d) { this.x = x; this.y = y; this.vx = d * (4 + Math.random() * 2); this.vy = -10; this.a = true; this.r = 0; } update() { this.vy += grav; this.x += this.vx; this.y += this.vy; this.r += 0.2; if (this.y > cvs.height - 35) { this.a = false; fires.push(new Fire(this.x)); psnd('boom'); } } draw() { ctx.save(); ctx.translate(this.x - camX, this.y); ctx.rotate(this.r); ctx.fillStyle = '#f00'; ctx.fillRect(-4, -10, 8, 20); ctx.fillStyle = '#fff'; ctx.fillRect(-1, -15, 2, 5); ctx.restore(); } }
class Snow { constructor() { this.reset(); } reset() { this.x = Math.random() * cvs.width; this.y = Math.random() * -cvs.height; this.v = 1 + Math.random() * 2; this.s = 1 + Math.random() * 3; this.sw = Math.random() * 2; } update() { this.y += this.v; this.x += Math.sin(gframe * 0.05 + this.sw) * 0.5; if (this.y > cvs.height) this.reset(); } draw() { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(this.x, this.y, this.s, 0, 7); ctx.fill(); } }

let snowflakes = Array.from({length: 100}, () => new Snow());
let enms = [], itms = [], mlts = [], fires = [], abuls = [], ebuls = [], dynas = [], birds = [], llamas = [], obss = [], helis = [], gases = [];
const plyr = new Player();
let currentLevel = 1;

function renderChar(x, type, b) {
    // SOMBRA DINÁMICA BAJO PIES
    x.fillStyle = 'rgba(0,0,0,0.4)';
    x.beginPath(); x.ellipse(0, 38+b, 18, 6, 0, 0, 7); x.fill();

    // LÓGICA DE MOVIMIENTO DE BRAZOS
    const armSwing = Math.sin(gframe * 0.15) * 8;
    const drawArm = (posX, posY, col, isFront) => {
        x.save();
        x.translate(posX, posY + b);
        x.rotate((isFront ? -armSwing : armSwing) * Math.PI / 180);
        x.fillStyle = col;
        x.fillRect(-3, 0, 7, 20); // Brazo
        x.fillStyle = '#e8be94'; // Mano
        x.fillRect(-3, 18, 7, 5);
        x.restore();
    };

    if (type.includes('pm')) {
        drawArm(8, -5, '#000033', false); // Brazo atrás
        x.fillStyle = '#000033'; x.fillRect(-12, 15+b, 10, 22); x.fillRect(2, 15+b, 10, 22); // Piernas
        x.fillStyle = '#000'; x.fillRect(-13, 34+b, 12, 6); x.fillRect(1, 34+b, 12, 6); // Botas
        x.fillStyle = '#000044'; x.fillRect(-16, -12+b, 32, 30); // Chaleco
        x.fillStyle = '#111'; x.fillRect(-17, -10+b, 34, 6); x.fillRect(-14, -4+b, 28, 6); // Hombreras y placas
        x.fillStyle = '#000033'; x.fillRect(-12, -34+b, 24, 24); // Casco
        
        // VISERA PRO CON PULSO NEÓN
        let glow = Math.abs(Math.sin(gframe * 0.05)) * 0.4 + 0.6;
        x.fillStyle = `rgba(0, 255, 255, ${glow})`; 
        x.fillRect(-10, -28+b, 20, 10);
        x.strokeStyle = '#fff'; x.lineWidth = 0.5; x.strokeRect(-10, -28+b, 20, 10);
        
        x.fillStyle = '#fff'; x.font = "bold 7px Arial"; x.fillText("PM", -12, -2+b);
        drawArm(-8, -5, '#000033', true); // Brazo adelante
    } else if (type.includes('policia')) {
        drawArm(8, -5, '#2d3e1a', false);
        x.fillStyle = '#2d3e1a'; x.fillRect(-12, 15+b, 10, 22); x.fillRect(2, 15+b, 10, 22);
        x.fillStyle = '#3a4a2a'; x.fillRect(-16, -12+b, 32, 30);
        x.fillStyle = '#111'; x.fillRect(-17, 10+b, 34, 5); // Cinturón
        
        // ESCUDO DORADO BRILLANTE
        x.fillStyle = '#ffd700'; x.beginPath(); x.arc(0, -5+b, 5, 0, 7); x.fill();
        x.strokeStyle = '#fff'; x.lineWidth = 1; x.stroke();
        
        x.fillStyle = '#2d3e1a'; x.fillRect(-10, -34+b, 20, 22); // Gorra
        x.fillStyle = '#111'; x.fillRect(-14, -34+b, 28, 5); // Visera gorra
        x.fillStyle = '#fff'; x.font = "bold 5px Arial"; x.fillText("POLICIA", -13, 2+b);
        drawArm(-8, -5, '#2d3e1a', true);
    } else if (type.includes('rebelde')) {
        x.fillStyle = '#444'; x.fillRect(8, -10+b, 10, 25); // Mochila
        x.fillStyle = '#1c2e4a'; x.fillRect(-14, 15+b, 10, 22); x.fillRect(4, 15+b, 10, 22);
        x.fillStyle = '#E31E24'; x.fillRect(-16, -15+b, 32, 32); 
        
        // CAMUFLAJE DIGITAL MEJORADO
        for(let i=0; i<8; i++) {
            x.fillStyle = i % 2 === 0 ? '#600' : '#000';
            x.fillRect(-12 + (i*7)%25, -12+b + (i*9)%25, 5, 5);
        }
        
        x.fillStyle = '#111'; x.fillRect(-10, -36+b, 20, 21); // Pasamontañas
        x.fillStyle = '#e8be94'; x.fillRect(-7, -30+b, 14, 7); // Ojos
        x.fillStyle = '#000'; x.fillRect(-3, -28+b, 2, 2); x.fillRect(1, -28+b, 2, 2);
        drawArm(-10, -8, '#E31E24', true);
    } else if (type.includes('poncho')) {
        x.fillStyle = '#7a0000'; x.fillRect(-20, -10+b, 40, 42); // Poncho ancho
        x.strokeStyle = '#f00'; x.lineWidth = 1;
        for(let i=0; i<6; i++) { x.beginPath(); x.moveTo(-20 + i*8, -10+b); x.lineTo(-20 + i*8, 32+b); x.stroke(); }
        x.fillStyle = '#cd7f32'; x.fillRect(10, 5+b, 12, 15); // Chuspa
        x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(-18, -10+b); x.lineTo(12, 10+b); x.stroke();
        x.fillStyle = '#e8be94'; x.fillRect(-9, -25+b, 18, 16);
        x.fillStyle = '#f00'; x.beginPath(); x.moveTo(-12, -25+b); x.lineTo(0, -42+b); x.lineTo(12, -25+b); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -42+b, 5, 0, 7); x.fill(); // Borla chullo
        drawArm(-12, 0, '#e8be94', true);
    } else if (type.includes('cob')) {
        x.fillStyle = '#333'; x.fillRect(-14, -10+b, 28, 48); // Overol minero
        x.fillStyle = '#ffff00'; x.fillRect(-14, 8+b, 28, 2); x.fillRect(-14, 25+b, 28, 2); // Cintas reflectivas
        x.fillStyle = '#e8be94'; x.fillRect(-8, -25+b, 16, 15);
        x.fillStyle = '#ffd700'; x.beginPath(); x.arc(0, -28+b, 14, 3.14, 0); x.fill(); // Casco
        x.fillStyle = '#fff'; x.shadowBlur = 15; x.shadowColor = '#fff'; x.fillRect(-3, -33+b, 6, 6); x.shadowBlur = 0; // Lámpara
        drawArm(-10, -5, '#333', true);
    } else if (type.includes('evo')) {
        x.fillStyle = '#000'; x.fillRect(-18, -15+b, 36, 48); // Saco formal
        x.fillStyle = '#fff'; x.fillRect(-4, -15+b, 8, 25); // Camisa
        x.fillStyle = '#000'; x.fillRect(-1, -15+b, 2, 20); // Corbata
        x.fillStyle = '#e8be94'; x.fillRect(-10, -32+b, 20, 18);
        x.fillStyle = '#111'; x.beginPath(); x.moveTo(-14, -38+b); x.lineTo(14, -38+b); x.lineTo(10, -20+b); x.lineTo(-10, -20+b); x.fill(); // Pelo icónico
        drawArm(-14, -8, '#000', true);
    } else if (type.includes('cholita')) {
        // POLLERA CON GRADIENTE VIBRANTE
        let grad = x.createLinearGradient(0, 15+b, 0, 45+b);
        grad.addColorStop(0, '#cc00cc'); grad.addColorStop(1, '#660066');
        x.fillStyle = grad;
        x.beginPath(); x.moveTo(-24, 15+b); x.lineTo(24, 15+b); x.lineTo(30, 40+b); x.lineTo(-30, 40+b); x.fill(); // Pollera
        x.strokeStyle = '#ffd700'; x.lineWidth = 1.5; x.stroke(); // Borde dorado
        x.fillStyle = '#000'; x.fillRect(-18, -15+b, 4, 35); x.fillRect(14, -15+b, 4, 35); // Trenzas
        x.fillStyle = '#e8be94'; x.fillRect(-10, -25+b, 20, 18);
        x.fillStyle = '#442200'; x.fillRect(-10, -38+b, 20, 15); // Sombrero de copa
        x.fillStyle = '#ffd700'; x.beginPath(); x.arc(0, 0+b, 4, 0, 7); x.fill(); // Topo (Broche)
    } else if (type.includes('rodrigo')) {
        // AURA PRESIDENCIAL SUTIL
        x.save();
        x.globalAlpha = 0.2;
        x.fillStyle = '#fff';
        x.beginPath(); x.arc(0, -10+b, 45, 0, 7); x.fill();
        x.restore();

        x.fillStyle = '#1c2e4a'; x.fillRect(-18, -15+b, 36, 48); // Traje azul
        x.fillStyle = '#007a33'; x.fillRect(-18, -5+b, 36, 4); // Banda Tricolor
        x.fillStyle = '#f1d302'; x.fillRect(-18, -1+b, 36, 2);
        x.fillStyle = '#ce1126'; x.fillRect(-18, 1+b, 36, 4);
        x.fillStyle = '#e8be94'; x.fillRect(-10, -32+b, 20, 18);
        x.fillStyle = '#666'; x.fillRect(-12, -38+b, 24, 10); // Canas
        x.strokeStyle = '#000'; x.lineWidth = 1; x.strokeRect(-7, -26+b, 5, 4); x.strokeRect(2, -26+b, 5, 4); // Lentes
        drawArm(-14, -8, '#1c2e4a', true);
    }
}

function drawCamaraDiputados(x, y, ambient) { ctx.fillStyle = ambient; ctx.fillRect(x, y - 220, 120, 220); ctx.fillStyle = '#111'; ctx.fillRect(x + 20, y - 180, 80, 100); ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(x, y - 220, 120, 220); }
function drawPoliceCommand(x, y) { ctx.fillStyle = '#1c2e4a'; ctx.fillRect(x, y - 150, 180, 150); ctx.fillStyle = '#2d3e1a'; ctx.fillRect(x + 10, y - 160, 40, 10); ctx.fillStyle = '#fff'; ctx.font = "bold 14px Arial"; ctx.fillText("COMANDO POLICIAL PM", x + 15, y - 130); ctx.strokeStyle = '#555'; ctx.beginPath(); ctx.moveTo(x + 150, y - 150); ctx.lineTo(x + 150, y - 200); ctx.stroke(); drawWindows(x, y, 180, 150, 'rgba(0, 255, 255, 0.3)'); }
function drawRebelHouse(x, y) { ctx.fillStyle = '#3a1a1a'; ctx.fillRect(x, y - 130, 160, 130); ctx.fillStyle = '#000'; ctx.fillRect(x - 5, y - 135, 170, 10); ctx.fillStyle = '#ff0000'; ctx.font = "bold 14px Arial"; ctx.fillText("CASA DE LA REBELIÓN", x + 10, y - 110); ctx.fillStyle = '#f00'; ctx.fillRect(x + 140, y - 160, 20, 30); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + 140, y - 130); ctx.lineTo(x + 140, y - 160); ctx.stroke(); drawWindows(x, y, 160, 130, 'rgba(255, 255, 0, 0.1)'); }
function drawCasaDelPueblo(x, y) { const h = 280; ctx.fillStyle = '#0a0a0a'; ctx.fillRect(x, y - h, 160, h); ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.strokeRect(x, y - h, 160, h); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x, y - h, 160, 30); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1; ctx.strokeRect(x + 5, y - h + 5, 150, 20); ctx.fillStyle = '#d4af37'; ctx.font = "bold 11px 'Courier New'"; ctx.textAlign = "center"; ctx.fillText("CASA GRANDE DEL PUEBLO", x + 80, y - h + 19); ctx.textAlign = "start"; ctx.fillStyle = '#111'; ctx.fillRect(x - 5, y - h - 5, 170, 5); ctx.fillStyle = '#d4af37'; ctx.fillRect(x + 78, y - h + 30, 4, h - 50); drawWindows(x, y, 160, h, 'rgba(100, 200, 255, 0.25)'); }
function drawWindows(x, y, w, h, col) { let rs = Math.floor(h / 20), cs = Math.floor(w / 15); for (let r = 1; r < rs - 1; r++) { for (let c = 1; r % 2 === 0 && c < cs - 1; c++) { ctx.fillStyle = col; ctx.fillRect(x + c * 15, y - h + r * 20, 8, 10); } } }
function drawCactus(x, y) { ctx.fillStyle = '#2d5a27'; ctx.fillRect(x, y - 40, 10, 40); ctx.fillRect(x - 8, y - 30, 8, 5); ctx.fillRect(x - 8, y - 35, 3, 10); ctx.fillRect(x + 10, y - 25, 8, 5); ctx.fillRect(x + 15, y - 30, 3, 10); }
function drawStone(x, y) { ctx.fillStyle = '#777'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x+15, y-10); ctx.lineTo(x+30, y); ctx.fill(); }

function drawElAltoHouse(x, y) {
    ctx.fillStyle = '#b76e4b'; ctx.fillRect(x, y - 40, 35, 40); // Ladrillo
    ctx.fillStyle = '#8d4925'; ctx.fillRect(x, y - 40, 35, 5); // Techo plano
    ctx.fillStyle = '#111'; ctx.fillRect(x + 5, y - 15, 10, 15); // Puerta
    ctx.fillStyle = '#add8e6'; ctx.fillRect(x + 20, y - 30, 8, 8); // Ventana
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1; ctx.strokeRect(x, y - 40, 35, 40);
}

function drawCristo(x, y) {
    ctx.fillStyle = '#eee'; ctx.fillRect(x - 5, y - 50, 10, 40); // Cuerpo
    ctx.fillRect(x - 20, y - 45, 40, 6); // Brazos
    ctx.beginPath(); ctx.arc(x, y - 55, 6, 0, 7); ctx.fill(); // Cabeza
}

function drawParrot(x, y) {
    let b = Math.sin(gframe * 0.2) * 5;
    ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.ellipse(x, y, 10, 6, b*0.1, 0, 7); ctx.fill(); // Cuerpo
    ctx.fillStyle = '#f44336'; ctx.beginPath(); ctx.arc(x + 8, y - 2, 4, 0, 7); ctx.fill(); // Cabeza
    ctx.fillStyle = '#ffeb3b'; ctx.fillRect(x - 5, y, 5, 12); // Cola
}

function drawJaguar(x, y) {
    ctx.fillStyle = '#ffb300'; ctx.fillRect(x, y - 20, 40, 15); // Cuerpo
    ctx.fillRect(x + 30, y - 30, 10, 15); // Cuello
    ctx.fillRect(x + 35, y - 35, 12, 8); // Cabeza
    ctx.fillStyle = '#000'; ctx.fillRect(x + 5, y - 5, 4, 10); ctx.fillRect(x + 30, y - 5, 4, 10); // Patas
    for(let i=0; i<5; i++) ctx.fillRect(x + 5 + i*7, y - 15, 3, 3); // Manchas
}

function drawFruitTree(x, y) { ctx.fillStyle = '#5d4037'; ctx.fillRect(x, y - 50, 8, 50); ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.arc(x+4, y-55, 25, 0, 7); ctx.fill(); ctx.fillStyle = '#f44336'; for(let i=0; i<5; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i)*15 + 4, y - 55 + Math.cos(i)*10, 3, 0, 7); ctx.fill(); } }
function drawGiantPalm(x, y) { ctx.fillStyle = '#795548'; ctx.fillRect(x, y - 120, 12, 120); ctx.fillStyle = '#1b5e20'; for(let i=0; i<8; i++) { ctx.save(); ctx.translate(x+6, y-120); ctx.rotate(i * (Math.PI/4)); ctx.beginPath(); ctx.ellipse(30, 0, 40, 10, 0, 0, 7); ctx.fill(); ctx.restore(); } }
function drawBush(x, y) { ctx.fillStyle = '#1b5e20'; ctx.beginPath(); ctx.arc(x, y-10, 15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x+15, y-15, 20, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x+30, y-10, 15, 0, 7); ctx.fill(); }

function init(lvl = 1) { 
    currentLevel = lvl; enms = []; itms = []; mlts = []; fires = []; abuls = []; ebuls = []; dynas = []; helis = []; gases = []; camX = 0; plyr.x = 100; gwin = false; gover = false; evoTimer = 0; evoSpecialTimer = 0;
    birds = Array.from({length: 3}, () => new Bird()); llamas = []; obss = [];
    if (lvl === 1) { plyr.hp = 100; plyr.defense = 0; plyr.damageMod = 0; timeLeft = 180; }
    
    // GESTIÓN DE MÚSICA POR NIVEL (Integrado con el nuevo reproductor)
    if (gameStarted) {
        if (lvl === 1 || lvl === 3) { playBGM(1); } // Cryptorebels
        else if (lvl === 2) { playBGM(2); } // $hash (Tenso)
        else { playBGM(3); } // Hashlords (Acción final)
    }

    updateUI();
    if (window.weatherInterval) clearInterval(window.weatherInterval); window.weatherInterval = setInterval(changeWeather, 45000);
    const isVillainBando = ['poncho_j', 'cob_j', 'evo_j', 'cholita'].includes(selectedChar);
    const getEnemyType = (base) => { if (isVillainBando) { if (base === 'evo') return 'rodrigo_e'; if (base === 'cob') return (Math.random() > 0.5 ? 'pm_e' : 'policia_bol_e'); return 'rebelde_e'; } return base; };
    if (lvl === 1) { 
        for (let i = 0; i < 5; i++) enms.push(new Enmy(800 + i * 40, cvs.height - 85, getEnemyType('poncho')));
        for (let i = 0; i < 8; i++) enms.push(new Enmy(2200 + i * 35, cvs.height - 85, getEnemyType(i % 2 === 0 ? 'cob' : 'poncho')));
        for (let i = 0; i < 4; i++) enms.push(new Enmy(3500 + i * 50, cvs.height - 85, getEnemyType('poncho')));
        for (let i = 0; i < 5; i++) obss.push(new Obstacle(1200 + i * 800, cvs.height - 70, 'barricada'));
        enms.push(new Enmy(4600, cvs.height - 85, getEnemyType('evo'))); 
    }
    else if (lvl === 2) { 
        for (let g = 0; g < 3; g++) { for (let i = 0; i < 6; i++) enms.push(new Enmy(1000 + g * 1200 + i * 40, cvs.height - 85, getEnemyType('poncho'))); }
        for (let i = 0; i < 6; i++) llamas.push(new Llama(500 + i * 700, cvs.height - 50));
        for (let i = 0; i < 8; i++) obss.push(new Obstacle(1000 + i * 500, cvs.height - 70, 'roca'));
        enms.push(new Enmy(4700, cvs.height - 85, getEnemyType('evo'))); 
    }
    else if (lvl === 3) { 
        for (let g = 0; g < 4; g++) { for (let i = 0; i < 6; i++) enms.push(new Enmy(800 + g * 1000 + i * 30, cvs.height - 85, getEnemyType(i % 3 === 0 ? 'cob' : 'poncho'))); }
        for (let i = 0; i < 8; i++) obss.push(new Obstacle(800 + i * 600, cvs.height - 70, 'tronco'));
        enms.push(new Enmy(4800, cvs.height - 85, getEnemyType('evo'))); 
    }
    else { 
        for (let i = 0; i < 40; i++) enms.push(new Enmy(600 + i * 100, cvs.height - 85, getEnemyType(i % 2 === 0 ? 'cob' : 'poncho'))); 
        for (let i = 0; i < 10; i++) obss.push(new Obstacle(800 + i * 450, cvs.height - 70, 'barril'));
        enms.push(new Enmy(4900, cvs.height - 85, getEnemyType('evo'))); 
    }
    for (let i = 0; i < 15; i++) itms.push(new Item(700 + i * 380, cvs.height - 90, i % 3 === 0 ? 'balas' : (i % 2 === 0 ? 'gasolina' : 'comida')));
}

function drawToucan(x, y) {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, 8, 5, 0, 0, 7); ctx.fill(); // Cuerpo
    ctx.fillStyle = '#ff9800'; ctx.fillRect(x + 5, y - 4, 12, 6); // Pico gigante
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 4, y - 2, 2, 0, 7); ctx.fill(); // Ojo
}

function dScene() {
    let w = weathers[currentWeather]; let g = ctx.createLinearGradient(0, 0, 0, cvs.height); g.addColorStop(0, w.sky[0]); g.addColorStop(1, w.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, cvs.width, cvs.height);
    if (w.sunOp > 0) { ctx.save(); ctx.globalAlpha = w.sunOp; ctx.fillStyle = '#fff9d6'; ctx.shadowBlur = 40; ctx.shadowColor = '#fff9d6'; ctx.beginPath(); ctx.arc(cvs.width * 0.8, 80, 40, 0, 7); ctx.fill(); ctx.restore(); }
    if (w.starOp > 0) { for(let s=0; s<100; s++) { let sx = (s * 213) % cvs.width, sy = (s * 157) % (cvs.height * 0.6); let op = (0.1 + Math.abs(Math.sin(gframe * 0.02 + s)) * 0.9) * w.starOp; ctx.fillStyle = `rgba(255, 255, 255, ${op})`; ctx.fillRect(sx, sy, 1.5, 1.5); } }
    ctx.save(); ctx.translate(-camX * 0.1, 0); 
    for(let m=0; m<15; m++) {
        let mx = m * 800 - 200;
        if (currentLevel === 1) { ctx.fillStyle = w.ambient; ctx.beginPath(); ctx.moveTo(mx+300, 400); ctx.lineTo(mx+480, 180); ctx.lineTo(mx+550, 250); ctx.lineTo(mx+650, 80); ctx.lineTo(mx+700, 400); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(mx+445, 225); ctx.lineTo(mx+480, 180); ctx.lineTo(mx+550, 250); ctx.lineTo(mx+650, 80); ctx.lineTo(mx+760, 160); ctx.lineTo(mx+840, 110); ctx.lineTo(mx+910, 230); ctx.lineTo(mx+1040, 160); ctx.lineTo(mx+1080, 210); ctx.lineTo(mx+1000, 250); ctx.lineTo(mx+840, 180); ctx.lineTo(mx+700, 240); ctx.lineTo(mx+650, 210); ctx.lineTo(mx+580, 280); ctx.lineTo(mx+445, 225); ctx.fill(); }
        else if (currentLevel === 2) { ctx.fillStyle = '#1a3a5a'; ctx.beginPath(); ctx.moveTo(mx, 400); ctx.lineTo(mx+400, 250); ctx.lineTo(mx+800, 400); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(mx+350, 268); ctx.lineTo(mx+400, 250); ctx.lineTo(mx+450, 268); ctx.fill(); }
        else if (currentLevel === 3) { ctx.fillStyle = '#4e342e'; ctx.beginPath(); ctx.moveTo(mx, 400); ctx.quadraticCurveTo(mx+400, 150, mx+800, 400); ctx.fill(); }
        else { ctx.fillStyle = '#0a3d00'; ctx.beginPath(); ctx.arc(mx+200, 400, 300, 0, 7); ctx.arc(mx+600, 400, 250, 0, 7); ctx.fill(); }
    }
    ctx.restore();
    if (currentLevel === 1) {
        ctx.save(); ctx.translate(-camX * 0.3, 0); for (let i = 0; i < 80; i++) { let bx = i * 140 + Math.sin(i) * 40; if (i % 12 === 0 && i > 0) { drawCamaraDiputados(bx, cvs.height - 30, w.ambient); } else { let bw = 70 + (i % 3) * 25, bh = 120 + Math.abs(Math.cos(i)) * 180; ctx.fillStyle = w.ambient; ctx.fillRect(bx, cvs.height - bh - 30, bw, bh); let winOp = (currentWeather === 'dia') ? 0.2 : (0.3 + Math.abs(Math.sin(gframe * 0.02 + i*10)) * 0.7); drawWindows(bx, cvs.height - 30, bw, bh, `rgba(255, 220, 50, ${winOp})`); } } ctx.restore();
        ctx.save(); ctx.translate(-camX, 0); if (camX < 1000) { if (['pm', 'policia_bol', 'rodrigo', 'cholita', 'rebelde'].includes(selectedChar)) drawPoliceCommand(50, cvs.height - 30); else drawRebelHouse(50, cvs.height - 30); } if (camX > llen - 1200) drawCasaDelPueblo(llen - 500, cvs.height - 30); ctx.restore();
    }
    ctx.save(); ctx.translate(-camX * 0.7, 0);
    for (let i = 0; i < 50; i++) {
        let ux = i * 200 + Math.sin(i * 50) * 100;
        if (currentLevel === 1) { let type = i % 3; if (type === 0) { ctx.fillStyle = '#3d2b1f'; ctx.fillRect(ux, cvs.height - 100, 10, 70); ctx.fillStyle = (currentWeather === 'nieve') ? '#2d4d2d' : '#084d00'; ctx.beginPath(); ctx.arc(ux + 5, cvs.height - 105, 25, 0, 7); ctx.fill(); ctx.fillStyle = (currentWeather === 'nieve') ? '#1e3d1e' : '#0a5d00'; ctx.beginPath(); ctx.arc(ux + 5, cvs.height - 120, 18, 0, 7); ctx.fill(); } else if (type === 1) { ctx.fillStyle = '#333'; ctx.fillRect(ux, cvs.height - 120, 4, 90); ctx.fillStyle = '#444'; ctx.fillRect(ux - 12, cvs.height - 125, 16, 8); if (currentWeather !== 'dia') { let op = 0.4 + Math.abs(Math.sin(gframe * 0.03 + i)) * 0.4; let gr = ctx.createRadialGradient(ux-4, cvs.height-121, 2, ux-4, cvs.height-121, 20); gr.addColorStop(0, `rgba(255, 255, 180, ${op})`); gr.addColorStop(1, 'rgba(255, 255, 150, 0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ux-4, cvs.height-121, 20, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffaa'; ctx.fillRect(ux-6, cvs.height-122, 4, 3); } } else if (type === 2) { ctx.fillStyle = '#222'; ctx.fillRect(ux, cvs.height - 55, 12, 25); ctx.fillStyle = '#333'; ctx.fillRect(ux - 2, cvs.height - 58, 16, 4); } } else if (currentLevel === 2) { if (i % 2 === 0) drawCactus(ux, cvs.height - 30); else drawStone(ux, cvs.height - 30); } else if (currentLevel === 3) { if (i % 2 === 0) drawFruitTree(ux, cvs.height - 30); else drawBush(ux, cvs.height - 30); } else { drawGiantPalm(ux, cvs.height - 30); if (i % 3 === 0) drawBush(ux + 50, cvs.height - 30); }
    }
    ctx.restore();
    ctx.save(); ctx.translate(-camX, 0); let scol = '#111'; if(currentLevel === 2) scol = '#d4a373'; else if(currentLevel === 3) scol = '#8bc34a'; else if(currentLevel === 4) scol = '#1b5e20'; ctx.fillStyle = scol; ctx.fillRect(0, cvs.height - 30, llen, 30); 
    if (currentLevel === 1) { ctx.fillStyle = '#ffd700'; for (let i = 0; i < llen / 100; i++) ctx.fillRect(i * 100, cvs.height - 17, 40, 4); } 
    ctx.fillStyle = '#fff'; ctx.font = "bold 20px Courier New"; 
    const lnames = ["", "LA PAZ - CIUDAD MARAVILLA", "CIUDAD DE EL ALTO", "COCHABAMBA - CIUDAD JARDÍN", "SANTA CRUZ - CIUDAD DE LOS ANILLOS"]; 
    ctx.fillText(lnames[currentLevel], llen - 450, cvs.height - 70); ctx.restore();

    // RENDERIZADO REGIONAL ADICIONAL (Parallax 0.5)
    ctx.save(); ctx.translate(-camX * 0.5, 0);
    if (currentLevel === 2) { 
        for(let i=0; i<40; i++) { 
            let hx = i*250 + Math.sin(i)*50;
            // Densidad al inicio y final
            if (hx < 1200 || hx > 3800) drawElAltoHouse(hx, cvs.height - 30);
            else if (i % 3 === 0) drawElAltoHouse(hx, cvs.height - 30); 
        } 
    }
    if (currentLevel === 3) { drawCristo(2500, 200); for(let i=0; i<5; i++) drawParrot(1000 + i*800, 100 + Math.sin(gframe*0.05 + i)*20); }
    if (currentLevel === 4) { 
        drawSantaCruzBuilding(500, cvs.height - 30); drawSantaCruzBuilding(4000, cvs.height - 30);
        drawJaguar(1500, cvs.height - 30); drawJaguar(3500, cvs.height - 30); 
        for(let i=0; i<4; i++) drawToucan(800 + i*1200, 80 + Math.cos(gframe*0.03 + i)*15);
    }
    ctx.restore();

    if (w.snow) snowflakes.forEach(s => { s.update(); s.draw(); });
    birds.forEach(b => b.draw()); helis.forEach(h => h.draw()); gases.forEach(g => g.draw()); llamas.forEach(l => l.draw()); obss.forEach(o => o.draw()); itms.forEach(i => i.draw()); enms.forEach(e => e.draw()); mlts.forEach(m => m.draw()); fires.forEach(f => f.draw()); parts.forEach(p => p.draw()); abuls.forEach(b => b.draw()); ebuls.forEach(b => b.draw()); dynas.forEach(d => d.draw());
    if (!gameStarted) { ctx.save(); ctx.translate(100 - camX + plyr.w / 2, plyr.y + plyr.h / 2); renderChar(ctx, demoChar, Math.sin(gframe * 0.15) * 3); ctx.restore(); } else plyr.draw();
}

function upd() {
    if (inShop || !document.getElementById('story-screen').classList.contains('d-none')) return;
    if (gover) { document.getElementById('main-hud').classList.add('d-none'); document.getElementById('death-screen').classList.remove('d-none'); document.getElementById('final-money-death').innerText = totalMoney; return; }
    if (gwin) { document.getElementById('main-hud').classList.add('d-none'); document.getElementById('win-screen').classList.remove('d-none'); document.getElementById('final-money-win').innerText = totalMoney; return; }
    gframe++; if (gframe % 60 === 0) { timeLeft--; if (timeLeft <= 0) { timeLeft = 0; gover = true; } updateUI(); }
    plyr.update(); birds.forEach(b => b.update());
    obss.forEach(o => { if (plyr.x + plyr.w > o.x && plyr.x < o.x + o.w && plyr.y + plyr.h > o.y && plyr.y < o.y + o.h) { if (keys.ArrowRight) plyr.x = o.x - plyr.w; if (keys.ArrowLeft) plyr.x = o.x + o.w; } });
    camX = plyr.x - 250; if (camX < 0) camX = 0; if (camX > llen - cvs.width) camX = llen - cvs.width;
    itms.forEach(i => { 
        if (i.a && Math.abs(plyr.x - i.x) < 50 && Math.abs(plyr.y - i.y) < 80) { 
            i.a = false; psnd('collect'); 
            if (i.t === 'comida') { sviv++; plyr.hp = Math.min(100, plyr.hp + 10); } 
            else if (i.t === 'botiquin') { plyr.hp = Math.min(100, plyr.hp + 40); }
            else if (i.t === 'gasolina') sgas++; 
            else bul += 15; 
            updateUI(); 
        } 
    });
    const isVillainBando = ['poncho_j', 'cob_j', 'evo_j', 'cholita'].includes(selectedChar);
    const getEnemyType = (base) => { if (isVillainBando) { if (base === 'evo') return 'rodrigo_e'; if (base === 'cob') return (Math.random() > 0.5 ? 'pm_e' : 'policia_bol_e'); return 'rebelde_e'; } return base; };
    enms.forEach(e => { 
        e.update(); if (Math.abs(plyr.x - e.x) < 35 && Math.abs(plyr.y - e.y) < 50) plyr.dmg(30);
        if ((e.t === 'evo' || e.t === 'rodrigo_e') && e.active) {
            evoTimer++; evoSpecialTimer++;
            if (evoTimer > 900) { 
                if (e.t === 'evo') { for (let i = 0; i < 3; i++) enms.push(new Enmy(e.x + 200 + i * 50, cvs.height - 85, getEnemyType('poncho'))); }
                else { 
                    // ATAQUES ESPECIALES DEL PRESIDENTE
                    let rnd = Math.random(); 
                    if (rnd < 0.4) helis.push(new Helicopter(e.x + 600, 50)); 
                    else if (rnd < 0.8) gases.push(new GasCloud(plyr.x)); 
                    
                    // AHORA 3 REFUERZOS MIRANDO AL JUGADOR
                    for (let i = 0; i < 3; i++) {
                        let unit = (i % 2 === 0 ? 'pm_e' : 'policia_bol_e');
                        let spawnX = e.x + 150 + i * 50;
                        let direction = (spawnX > plyr.x) ? -1 : 1;
                        enms.push(new Enmy(spawnX, cvs.height - 85, unit, direction)); 
                    }
                }
                evoTimer = 0; psnd('shoot');
            }
            if (e.t === 'evo' && evoSpecialTimer > 1500) {
                psnd('boom'); 
                for (let i = 0; i < 3; i++) {
                    enms.push(new Enmy(camX + cvs.width + 100 + i*40, cvs.height - 85, 'poncho', -1)); 
                    enms.push(new Enmy(camX - 100 - i*40, cvs.height - 85, 'cob', 1)); 
                }
                evoSpecialTimer = 0;
                for(let j=0; j<20; j++) parts.push(new Part(plyr.x, plyr.y - 50, '#f00'));
            }
        }
    });
    helis.forEach(h => h.update()); helis = helis.filter(h => h.a); gases.forEach(g => g.update()); gases = gases.filter(g => g.a);
    mlts.forEach(m => m.update()); mlts = mlts.filter(m => m.a);
    fires.forEach(f => { f.update(); if (Math.abs(plyr.x - f.x) < 45 && plyr.y > cvs.height - 95) plyr.dmg(10); }); fires = fires.filter(f => f.a);
    parts.forEach(p => p.update()); parts = parts.filter(p => p.l > 0);
    abuls.forEach(b => { b.update(); enms.forEach(e => { if (b.a && Math.abs(b.x - e.x) < 40 && Math.abs(b.y - e.y) < 60) { b.a = false; e.hp -= (1 + plyr.damageMod); psnd('hit'); if (e.hp <= 0) { totalMoney += (e.t.includes('evo') ? 30 : (e.t.includes('cob') ? 10 : 5)); e.x = -2000; updateUI(); } } }); }); abuls = abuls.filter(b => b.a);
    ebuls.forEach(b => { b.update(); if (Math.abs(b.x - plyr.x) < 20 && Math.abs(b.y - (plyr.y + 25)) < 30) { b.a = false; plyr.dmg(15); } }); ebuls = ebuls.filter(b => b.a);
    dynas.forEach(d => d.update()); dynas = dynas.filter(d => d.a);
}

function loop() { ctx.clearRect(0, 0, cvs.width, cvs.height); if (!gameStarted) { gframe++; camX += 0.5; if (camX > llen - cvs.width) camX = 0; dScene(); } else { upd(); dScene(); } requestAnimationFrame(loop); }
window.addEventListener('keydown', e => { 
    if (keys.hasOwnProperty(e.code)) keys[e.code] = true; 
    
    // SALTAR HISTORIA
    if ((e.code === 'KeyX' || e.code === 'KeyK') && !document.getElementById('story-screen').classList.contains('d-none')) { 
        skipStory(); 
        return; 
    }

    if (e.code === 'KeyX' && bul > 0 && !gover && !gwin && gameStarted) { 
        psnd('shoot'); 
        abuls.push(new Bull(plyr.x + (plyr.f === 1 ? 35 : -5), plyr.y + 25, plyr.f)); 
        bul--; 
        updateUI(); 
    } 
});
window.addEventListener('keyup', e => { if (keys.hasOwnProperty(e.code)) keys[e.code] = false; });
document.getElementById('start-btn').addEventListener('click', () => { 
    document.getElementById('start-screen').classList.add('d-none'); 
    document.getElementById('char-selection-screen').classList.remove('d-none'); 
    
    // MOSTRAR TUERQUITA Y ACTIVAR MÚSICA AUTOMÁTICAMENTE (TUERQUITA REMOVIDA)
    // if (document.getElementById('settings-trigger')) document.getElementById('settings-trigger').style.display = 'flex';
    playBGM('menu');
    
    drawPreview('preview-pm', 'pm'); 
    drawPreview('preview-policia_bol', 'policia_bol'); 
    drawPreview('preview-rebelde', 'rebelde'); 
    drawPreview('preview-cholita', 'cholita'); 
    drawPreview('preview-poncho_j', 'poncho_j'); 
    drawPreview('preview-cob_j', 'cob_j'); 
    drawPreview('preview-evo_j', 'evo_j'); 
    drawPreview('preview-rodrigo', 'rodrigo'); 
});
init(1); loop();