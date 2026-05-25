// --- COZY CABIN CLIENT LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
    initMascotDialogue();
    initCabinTabNavigation();
    initAmbientMixer();
    initHotDrinkBrewer();
    initBiscuitPurrEngine();
    initBiscuitTreatStation();
    initWritingDeskLetters();
    initSunbeamWindow();
    updateGreeting();
});

// --- COZY MASCOT DIALOGUE ENGINE ---
const mascotDialogues = [
    "Welcome in, friend. Take off your boots and stay a while. 🪵",
    "Did you drink enough water today? Go take a little sip. ☕",
    "You don't have to carry all your worries alone. Let's rest here.",
    "It is perfectly okay to have a slow day. Be gentle with yourself. 🌱",
    "I'm really glad you decided to stop by the cabin today. 🏡",
    "Take a deep breath with me... Inhale the quiet, exhale the noise. 🧘‍♀️",
    "Your presence is a gift to the world, even if it feels cloudy right now. 🌸",
    "Rest is productive. Your body and mind will thank you for this break. 🛌",
    "A cozy blanket of warmth is surrounding you. You are safe here. 🤍",
    "Whatever you didn't finish today, it can wait. You did enough. 💫"
];

function initMascotDialogue() {
    const mascotText = document.getElementById('mascot-text');
    let idx = 0;
    
    // Cycle every 12 seconds
    setInterval(() => {
        idx = (idx + 1) % mascotDialogues.length;
        mascotText.style.opacity = '0';
        setTimeout(() => {
            mascotText.textContent = `"${mascotDialogues[idx]}"`;
            mascotText.style.opacity = '1';
        }, 500);
    }, 12000);
}

// --- COZY TIMING GREETINGS ---
function updateGreeting() {
    const greetingEl = document.getElementById('greeting');
    const subGreetingEl = document.getElementById('sub-greeting');
    const hour = new Date().getHours();
    
    let greet = "Come rest, friend 🪵";
    let sub = "The fireplace is lit. Let's make you feel comfortable.";

    if (hour < 12) {
        greet = "Good morning, friend 🌅";
        sub = "Welcome to a fresh morning at the cabin. Let's start gently.";
    } else if (hour < 17) {
        greet = "Pull up a chair ☀️";
        sub = "Take a midday pause. Have some tea and clear your mind.";
    } else {
        greet = "Cozy evening, friend 🌙";
        sub = "The night is peaceful outside. Let's unwind by the hearth.";
    }

    greetingEl.textContent = greet;
    subGreetingEl.textContent = sub;
}

// --- TAB TRANSITIONS ---
function initCabinTabNavigation() {
    const buttons = document.querySelectorAll('.shelf-btn');
    const panels = document.querySelectorAll('.cabin-panel');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetTab = btn.getAttribute('data-tab');
            panels.forEach(panel => {
                if (panel.id === `panel-${targetTab}`) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });
        });
    });
}

// Glow slider removed

// --- WEB AUDIO ATMOSPHERE CONTROLLER ---
let audioCtx = null;
let isGlobalMuted = false;

// Synth Sound Elements
let rainSource = null;
let rainGain = null;
let fireSource = null;
let fireGain = null;
let chimesInterval = null;
let pianoInterval = null; // Lofi piano chord interval

// Individual Sound states
const soundStates = {
    rain: { playing: false, volume: 0.4 },
    fire: { playing: false, volume: 0.5 },
    chimes: { playing: false, volume: 0.3 },
    piano: { playing: false, volume: 0.45 }
};

// Shareable Coffee & Pet Rug States
let brewedDrinkType = 'cocoa';
let brewedDrinkVolume = 0; // 0 = empty, 80 = full

function updateBiscuitReaction() {
    const catThoughts = document.getElementById('cat-thoughts');
    const catInstruction = document.getElementById('pet-instruction');
    if (!catThoughts || !catInstruction) return;

    if (brewedDrinkVolume > 0) {
        if (brewedDrinkType === 'cocoa') {
            catThoughts.textContent = '🍫 warm chocolate...';
            catInstruction.textContent = 'Biscuit smells the warm chocolate cocoa and curls up closer to stay cozy. Pet them!';
        } else if (brewedDrinkType === 'chamomile') {
            catThoughts.textContent = '🌼 chamomile relaxing...';
            catInstruction.textContent = 'Biscuit is relaxed by the warm chamomile aroma. Pet them!';
        } else if (brewedDrinkType === 'matcha') {
            catThoughts.textContent = '🍵 sweet matcha?';
            catInstruction.textContent = 'Biscuit sniffs the sweet green matcha tea curiously. Pet them!';
        } else if (brewedDrinkType === 'coldcoffee') {
            catThoughts.textContent = '🧊 ice clinking?';
            catInstruction.textContent = 'Biscuit hears the ice cubes in your cold coffee and opens one eye. Pet them!';
        }
    } else {
        catThoughts.textContent = '💤';
        catInstruction.textContent = 'Biscuit is sleeping peacefully on a warm wool rug. Click and hold to pet them...';
    }
}

function ensureAudioCtx() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function initAmbientMixer() {
    const globalMuteBtn = document.getElementById('global-mute-btn');
    const audioStatusIcon = document.getElementById('audio-status-icon');

    const btnFire = document.getElementById('btn-fire');
    const btnRain = document.getElementById('btn-rain');
    const btnChimes = document.getElementById('btn-chimes');
    const btnPiano = document.getElementById('btn-piano');

    // Global Mute Toggle
    globalMuteBtn.addEventListener('click', () => {
        ensureAudioCtx();
        isGlobalMuted = !isGlobalMuted;
        if (isGlobalMuted) {
            globalMuteBtn.classList.add('muted');
            audioStatusIcon.textContent = '🔇';
            if (audioCtx) audioCtx.suspend();
        } else {
            globalMuteBtn.classList.remove('muted');
            audioStatusIcon.textContent = '🔊';
            if (audioCtx) audioCtx.resume();
        }
    });

    // Generate Pink/Brown Cozy Noise
    function generateCozyNoiseBuffer() {
        const bufferSize = 2.5 * audioCtx.sampleRate;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Soft lowpass filter in mathematics
            data[i] = (lastOut * 0.92 + white * 0.08);
            lastOut = data[i];
        }
        return buffer;
    }

    // --- Fire Crackle Synthesis ---
    function toggleFire() {
        ensureAudioCtx();
        const warmthOverlay = document.getElementById('warmth-overlay');
        if (soundStates.fire.playing) {
            if (fireSource) {
                fireSource.stop();
                fireSource.disconnect();
                fireSource = null;
            }
            btnFire.textContent = 'Play';
            btnFire.classList.remove('playing');
            soundStates.fire.playing = false;

            if (warmthOverlay) {
                warmthOverlay.style.backgroundColor = 'rgba(231, 138, 83, 0.08)';
            }
        } else {
            const buf = generateCozyNoiseBuffer();
            fireSource = audioCtx.createBufferSource();
            fireSource.buffer = buf;
            fireSource.loop = true;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 120; // Deep flame rumble

            fireGain = audioCtx.createGain();
            fireGain.gain.value = soundStates.fire.volume * 0.6;

            fireSource.connect(filter);
            filter.connect(fireGain);
            fireGain.connect(audioCtx.destination);
            fireSource.start(0);

            btnFire.textContent = 'Pause';
            btnFire.classList.add('playing');
            soundStates.fire.playing = true;

            // Trigger crackles
            runFireCrackler();

            if (warmthOverlay) {
                warmthOverlay.style.backgroundColor = 'rgba(231, 138, 83, 0.25)';
            }
        }
    }

    let crackleTimer = null;
    function runFireCrackler() {
        if (!soundStates.fire.playing) {
            if (crackleTimer) clearTimeout(crackleTimer);
            return;
        }
        
        if (!isGlobalMuted) {
            playSingleCrackle();
        }
        
        // Random intervals between crackles
        const nextTime = 120 + Math.random() * 450;
        crackleTimer = setTimeout(runFireCrackler, nextTime);
    }

    function playSingleCrackle() {
        if (!audioCtx || isGlobalMuted) return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        // High crackling sparks sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600 + Math.random() * 1500, audioCtx.currentTime);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200, audioCtx.currentTime);
        filter.Q.value = 6;

        const vol = soundStates.fire.volume * (0.04 + Math.random() * 0.12);
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.001);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.008 + Math.random() * 0.015);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
    }

    btnFire.addEventListener('click', toggleFire);

    // --- Forest Rain Synthesis ---
    function toggleRain() {
        ensureAudioCtx();
        if (soundStates.rain.playing) {
            if (rainSource) {
                rainSource.stop();
                rainSource.disconnect();
                rainSource = null;
            }
            btnRain.textContent = 'Play';
            btnRain.classList.remove('playing');
            soundStates.rain.playing = false;
        } else {
            const buf = generateCozyNoiseBuffer();
            rainSource = audioCtx.createBufferSource();
            rainSource.buffer = buf;
            rainSource.loop = true;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 850;
            filter.Q.value = 1.0;

            rainGain = audioCtx.createGain();
            rainGain.gain.value = soundStates.rain.volume * 0.8;

            rainSource.connect(filter);
            filter.connect(rainGain);
            rainGain.connect(audioCtx.destination);
            rainSource.start(0);

            btnRain.textContent = 'Pause';
            btnRain.classList.add('playing');
            soundStates.rain.playing = true;
        }
    }

    btnRain.addEventListener('click', toggleRain);

    // --- Wind Chime Synthesis ---
    const chimePentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

    function toggleChimes() {
        ensureAudioCtx();
        if (soundStates.chimes.playing) {
            if (chimesInterval) {
                clearInterval(chimesInterval);
                chimesInterval = null;
            }
            btnChimes.textContent = 'Play';
            btnChimes.classList.remove('playing');
            soundStates.chimes.playing = false;
        } else {
            playChimeSingle();
            chimesInterval = setInterval(() => {
                if (Math.random() < 0.5 && !isGlobalMuted) {
                    playChimeSingle();
                }
            }, 3500);

            btnChimes.textContent = 'Pause';
            btnChimes.classList.add('playing');
            soundStates.chimes.playing = true;
        }
    }

    function playChimeSingle() {
        if (!audioCtx || isGlobalMuted) return;

        const baseFreq = chimePentatonic[Math.floor(Math.random() * chimePentatonic.length)];
        const freq = baseFreq * (Math.random() > 0.7 ? 2 : 1);

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, audioCtx.currentTime);
        filter.Q.value = 20; // super resonance

        const chimeVol = soundStates.chimes.volume * 0.12;
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(chimeVol, audioCtx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0);

        osc.start();
        osc.stop(audioCtx.currentTime + 4.0);
    }

    btnChimes.addEventListener('click', toggleChimes);

    // --- Lofi Piano Chord Loop Synthesis ---
    let chordIndex = 0;
    const chordsList = [
        // C Maj 9 (C3, G3, B3, D4, E4)
        [130.81, 196.00, 246.94, 293.66, 329.63],
        // A min 9 (A2, E3, G3, C4, B4)
        [110.00, 164.81, 196.00, 261.63, 493.88],
        // D min 9 (D3, A3, C4, F4, E4)
        [146.83, 220.00, 261.63, 349.23, 329.63],
        // G Dom 13 (G2, F3, B3, E4, A4)
        [98.00, 174.61, 246.94, 329.63, 440.00]
    ];

    function togglePiano() {
        ensureAudioCtx();
        if (soundStates.piano.playing) {
            if (pianoInterval) {
                clearInterval(pianoInterval);
                pianoInterval = null;
            }
            btnPiano.textContent = 'Play';
            btnPiano.classList.remove('playing');
            soundStates.piano.playing = false;
        } else {
            playPianoChordSequence();
            pianoInterval = setInterval(() => {
                if (!isGlobalMuted) {
                    playPianoChordSequence();
                }
            }, 5500);

            btnPiano.textContent = 'Pause';
            btnPiano.classList.add('playing');
            soundStates.piano.playing = true;
        }
    }

    function playPianoChordSequence() {
        if (!audioCtx || isGlobalMuted) return;

        const currentChord = chordsList[chordIndex];
        chordIndex = (chordIndex + 1) % chordsList.length;

        const now = audioCtx.currentTime;
        const chordVol = soundStates.piano.volume * 0.12;

        currentChord.forEach((freq, idx) => {
            const delay = idx * 0.05; // slight arpeggio strum

            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + delay);

            // Add warm pitch vibrato
            const vibrato = audioCtx.createOscillator();
            const vibratoGain = audioCtx.createGain();
            vibrato.frequency.value = 4.2;
            vibratoGain.gain.value = 1.2;
            vibrato.connect(vibratoGain);
            vibratoGain.connect(osc.frequency);
            vibrato.start();

            // Lowpass warmth filter
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(420, now + delay);

            gainNode.gain.setValueAtTime(0, now + delay);
            gainNode.gain.linearRampToValueAtTime(chordVol, now + delay + 0.18);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 4.5);

            osc.start(now + delay);
            osc.stop(now + delay + 4.9);
            vibrato.stop(now + delay + 4.9);
        });
    }

    btnPiano.addEventListener('click', togglePiano);
}

// --- COCOA & TEA BREWER ENGINE ---
function initHotDrinkBrewer() {
    const drinkButtons = document.querySelectorAll('[data-drink]');
    const checkboxMarsh = document.getElementById('top-marshmallow');
    const checkboxCin = document.getElementById('top-cinnamon');
    const checkboxWhip = document.getElementById('top-whipped');
    const brewBtn = document.getElementById('brew-btn');
    const sipBtn = document.getElementById('sip-btn');
    const steamContainer = document.getElementById('steam-container');
    const mugLiquid = document.getElementById('mug-liquid');
    const mugGraphic = document.getElementById('mug-graphic');
    const instructionText = document.getElementById('mug-instruction-text');
    const mugCat = document.getElementById('mug-cat');
    const mugCatThoughts = document.getElementById('mug-cat-thoughts');

    const toppingMarsh = document.getElementById('graphic-marshmallows');
    const toppingWhip = document.getElementById('graphic-whipped');
    const toppingCin = document.getElementById('graphic-cinnamon');
    const toppingIce = document.getElementById('graphic-ice');
    const toppingStraw = document.getElementById('graphic-straw');

    // Initial setup: align mug ingredients with checkbox inputs on load
    toppingMarsh.classList.toggle('show', checkboxMarsh.checked);
    toppingCin.classList.toggle('show', checkboxCin.checked);
    toppingWhip.classList.toggle('show', checkboxWhip.checked);
    
    // Checkbox state change listeners (Instant preview)
    checkboxMarsh.addEventListener('change', () => {
        if (brewedDrinkVolume > 0 || brewedDrinkVolume === 0) {
            toppingMarsh.classList.toggle('show', checkboxMarsh.checked);
        }
    });

    checkboxCin.addEventListener('change', () => {
        if (brewedDrinkVolume > 0 || brewedDrinkVolume === 0) {
            toppingCin.classList.toggle('show', checkboxCin.checked);
        }
    });

    checkboxWhip.addEventListener('change', () => {
        if (brewedDrinkVolume > 0 || brewedDrinkVolume === 0) {
            toppingWhip.classList.toggle('show', checkboxWhip.checked);
        }
    });

    // Drink type selectors
    drinkButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            drinkButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            brewedDrinkType = btn.getAttribute('data-drink');
            
            // Preview color change in display
            mugLiquid.className = `mug-liquid ${brewedDrinkType}`;
            
            // Instantly toggle cold-drink-only visual decorations
            const isIce = (brewedDrinkType === 'coldcoffee');
            toppingIce.classList.toggle('show', isIce);
            toppingStraw.classList.toggle('show', isIce);

            updateBiscuitReaction();
        });
    });

    // Create steam animation bubbles
    function triggerSteamAnimation() {
        steamContainer.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                const steam = document.createElement('div');
                steam.classList.add('steam-particle');
                steam.style.left = `${20 + Math.random() * 60}px`;
                steam.style.animationDelay = `${Math.random() * 0.5}s`;
                steamContainer.appendChild(steam);
            }, i * 600);
        }
    }

    // --- Synthesized Brewing Sounds (Percolating Bubbles) ---
    let brewSoundTimer = null;
    function startBrewSoundLoop() {
        if (isGlobalMuted) return;
        playSinglePercolate();
        const delay = 75 + Math.random() * 110;
        brewSoundTimer = setTimeout(startBrewSoundLoop, delay);
    }

    function stopBrewSoundLoop() {
        if (brewSoundTimer) {
            clearTimeout(brewSoundTimer);
            brewSoundTimer = null;
        }
    }

    function playSinglePercolate() {
        if (!audioCtx || isGlobalMuted) return;
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);

            osc.type = 'sine';
            const baseFreq = 95 + Math.random() * 90;
            osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.1);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(220, audioCtx.currentTime);

            const vol = 0.04 + Math.random() * 0.07;
            gain.gain.setValueAtTime(0, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);

            osc.start();
            osc.stop(audioCtx.currentTime + 0.15);
        } catch(e) {}
    }

    function playBellSound() {
        if (!audioCtx || isGlobalMuted) return;
        try {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.connect(g);
            g.connect(audioCtx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.1);
            
            g.gain.setValueAtTime(0.1, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.9);
        } catch(e) {}
    }

    // --- Synthesized Sip Slurp & Gulp Gurgle ---
    function playSippingSound() {
        if (!audioCtx || isGlobalMuted) return;
        try {
            const now = audioCtx.currentTime;
            
            // 1. Noise-based liquid slurp drawing noise
            const bufferSize = audioCtx.sampleRate * 0.65;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const source = audioCtx.createBufferSource();
            source.buffer = buffer;

            const bandpass = audioCtx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.setValueAtTime(750, now);
            bandpass.frequency.exponentialRampToValueAtTime(1150, now + 0.55);
            bandpass.Q.value = 2.0;

            const gainNode = audioCtx.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.05, now + 0.12);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

            source.connect(bandpass);
            bandpass.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            source.start(now);

            // 2. Swallow Gulp thud
            const gulpOsc = audioCtx.createOscillator();
            const gulpFilter = audioCtx.createBiquadFilter();
            const gulpGain = audioCtx.createGain();

            gulpOsc.connect(gulpFilter);
            gulpFilter.connect(gulpGain);
            gulpGain.connect(audioCtx.destination);

            gulpOsc.type = 'triangle';
            gulpOsc.frequency.setValueAtTime(120, now + 0.42);
            gulpOsc.frequency.exponentialRampToValueAtTime(60, now + 0.58);

            gulpFilter.type = 'lowpass';
            gulpFilter.frequency.setValueAtTime(180, now + 0.42);

            gulpGain.gain.setValueAtTime(0, now + 0.42);
            gulpGain.gain.linearRampToValueAtTime(0.18, now + 0.44);
            gulpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

            gulpOsc.start(now + 0.42);
            gulpOsc.stop(now + 0.62);
        } catch(e) {}
    }

    function takeSip() {
        if (brewedDrinkVolume <= 0) return;

        ensureAudioCtx();
        playSippingSound();

        // Trigger cup tilting visual
        mugGraphic.classList.add('mug-sipping');
        mugGraphic.addEventListener('animationend', () => {
            mugGraphic.classList.remove('mug-sipping');
        }, { once: true });

        // Decrease liquid level
        brewedDrinkVolume -= 20; 
        if (brewedDrinkVolume < 0) brewedDrinkVolume = 0;
        
        mugLiquid.style.height = `${brewedDrinkVolume}%`;

        if (brewedDrinkVolume === 0) {
            sipBtn.style.display = 'none';
            // Reset toppings
            toppingMarsh.classList.remove('show');
            toppingWhip.classList.remove('show');
            toppingCin.classList.remove('show');
            toppingIce.classList.remove('show');
            toppingStraw.classList.remove('show');
            
            instructionText.textContent = "The mug is empty! Warmth consumed. Customize another and click Brew!";
            
            const mascotText = document.getElementById('mascot-text');
            mascotText.textContent = `"A clean cup! I hope that brought you a bit of rest and a warm feeling."`;

            // Make visiting cat slide out
            if (mugCat) {
                if (mugCatThoughts) {
                    mugCatThoughts.style.opacity = '0';
                }
                setTimeout(() => {
                    if (brewedDrinkVolume === 0) {
                        mugCat.classList.remove('show-cat');
                    }
                }, 500);
            }
        } else {
            instructionText.textContent = `Mmm, refreshing... (${brewedDrinkVolume / 20} sips remaining)`;

            // Random funny thought reaction from visiting cat
            if (mugCatThoughts && mugCat && mugCat.classList.contains('show-cat')) {
                const reactions = [
                    "Hey, did you just drink without sharing? 😾",
                    "My turn next! (Just kidding, cats can't drink coffee) 😹",
                    "Hey, leave some marshmallows for me! ☁️",
                    "Slurpppp! That sounded satisfying. 🐾",
                    "Is that local ginger flavor I smell? 😼",
                    "A sip of sanity! 🌸",
                    "That gulp was heard across the cabin! 🌲",
                    "Ah, watch the whiskers! 🙀"
                ];
                mugCatThoughts.textContent = reactions[Math.floor(Math.random() * reactions.length)];
                mugCatThoughts.style.opacity = '1';
            }
        }

        updateBiscuitReaction();
    }

    // Connect Sip Buttons
    sipBtn.addEventListener('click', takeSip);
    mugGraphic.addEventListener('click', takeSip);

    // Brew Drink button click
    brewBtn.addEventListener('click', () => {
        ensureAudioCtx();
        brewBtn.disabled = true;
        brewBtn.style.opacity = '0.5';
        brewBtn.textContent = 'Brewing drink... ☕';
        instructionText.textContent = "Steeping ingredients...";
        sipBtn.style.display = 'none';

        // Reset visiting cat position
        if (mugCat) {
            mugCat.classList.remove('show-cat');
        }
        if (mugCatThoughts) {
            mugCatThoughts.style.opacity = '0';
        }

        // Reset liquid height
        mugLiquid.style.height = '0%';
        
        // Hide toppings/straw/ice temporarily during brew fill-up
        toppingMarsh.classList.remove('show');
        toppingWhip.classList.remove('show');
        toppingCin.classList.remove('show');
        toppingIce.classList.remove('show');
        toppingStraw.classList.remove('show');

        // Play percolating/gurgling sounds
        startBrewSoundLoop();

        // Animate fill-up
        setTimeout(() => {
            mugLiquid.style.height = '80%';
            brewedDrinkVolume = 80;
            if (brewedDrinkType !== 'coldcoffee') {
                triggerSteamAnimation();
            }
        }, 400);

        // Brew completed
        setTimeout(() => {
            stopBrewSoundLoop();
            
            brewBtn.disabled = false;
            brewBtn.style.opacity = '1';
            brewBtn.textContent = 'Brew Another ☕';
            playBellSound();
            
            // Show Sip button
            sipBtn.style.display = 'inline-block';

            // Show ingredients instantly matching checkboxes
            if (brewedDrinkType === 'coldcoffee') {
                toppingIce.classList.add('show');
                toppingStraw.classList.add('show');
                instructionText.textContent = "Cold coffee brewed! Click the mug or 'Take a Sip' to drink.";
            } else {
                instructionText.textContent = "Brew complete! Click the mug or 'Take a Sip' to drink.";
                if (checkboxMarsh.checked) toppingMarsh.classList.add('show');
                if (checkboxWhip.checked) toppingWhip.classList.add('show');
                if (checkboxCin.checked) toppingCin.classList.add('show');
            }

            // Biscuit visiting cat walks in
            if (mugCat) {
                mugCat.classList.add('show-cat');
                if (mugCatThoughts) {
                    let text = "🐾 Mmm...";
                    if (brewedDrinkType === 'cocoa') text = "🍫 Warm cocoa!";
                    else if (brewedDrinkType === 'chamomile') text = "🌼 So relaxing...";
                    else if (brewedDrinkType === 'matcha') text = "🍵 Matcha time!";
                    else if (brewedDrinkType === 'coldcoffee') text = "🧊 Clink clink!";
                    
                    mugCatThoughts.textContent = text;
                    setTimeout(() => {
                        if (mugCat.classList.contains('show-cat')) {
                            mugCatThoughts.style.opacity = '1';
                        }
                    }, 1200);
                }
            }

            updateBiscuitReaction();
        }, 2200);
    });
}

// --- PET BISCUIT THE CAT (PURRING OSCILLATOR ENGINE) ---
let purrOsc1 = null;
let purrOsc2 = null;
let purrLfo = null;
let purrGain = null;

function initBiscuitPurrEngine() {
    const cat = document.getElementById('sleeping-cat');
    const instruction = document.getElementById('pet-instruction');
    const levelText = document.getElementById('purr-level');

    function startPurringSynth() {
        ensureAudioCtx();
        if (isGlobalMuted) return;

        stopPurringSynth();

        // Biscuit's purring synthesizer:
        // A deep base vibration (28Hz) modulated by a rhythmic LFO (4.5Hz)
        purrGain = audioCtx.createGain();
        purrGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        purrGain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.2);

        // 1. Deep rumble oscillator
        purrOsc1 = audioCtx.createOscillator();
        purrOsc1.type = 'sine';
        purrOsc1.frequency.value = 29; 

        // 2. Subtle raspy vibration (low sawtooth filter)
        purrOsc2 = audioCtx.createOscillator();
        purrOsc2.type = 'sawtooth';
        purrOsc2.frequency.value = 58; // octave above
        
        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 75; // cut off all high buzz

        // 3. Rhythmic LFO (to make the cat sound like it is breathing/purring)
        purrLfo = audioCtx.createOscillator();
        purrLfo.type = 'sine';
        purrLfo.frequency.value = 4.8; // 4.8 cycles per second
        
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 0.6; // depth of modulation

        // Connect modules
        purrLfo.connect(lfoGain);
        lfoGain.connect(purrGain.gain); // Modulate total volume

        purrOsc1.connect(purrGain);
        purrOsc2.connect(lowpass);
        lowpass.connect(purrGain);

        purrGain.connect(audioCtx.destination);

        // Start synth
        purrLfo.start();
        purrOsc1.start();
        purrOsc2.start();
    }

    function stopPurringSynth() {
        const now = audioCtx ? audioCtx.currentTime : 0;
        if (purrGain && audioCtx) {
            try {
                purrGain.gain.cancelScheduledValues(now);
                purrGain.gain.setValueAtTime(purrGain.gain.value, now);
                purrGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
            } catch(e) {}
        }
        setTimeout(() => {
            if (purrOsc1) { try { purrOsc1.stop(); purrOsc1.disconnect(); } catch(e){} purrOsc1 = null; }
            if (purrOsc2) { try { purrOsc2.stop(); purrOsc2.disconnect(); } catch(e){} purrOsc2 = null; }
            if (purrLfo) { try { purrLfo.stop(); purrLfo.disconnect(); } catch(e){} purrLfo = null; }
            if (purrGain) { try { purrGain.disconnect(); } catch(e){} purrGain = null; }
        }, 200);
    }

    // Event listeners for Pet action (supports mice and fingers)
    function handlePetStart(e) {
        e.preventDefault();
        cat.classList.add('purring');
        instruction.textContent = "Biscuit is purring... hear the soft vibration. 💤";
        levelText.textContent = "Purr Level: Rumbling Contentment";
        
        startPurringSynth();
    }

    function handlePetEnd() {
        cat.classList.remove('purring');
        levelText.textContent = "Purr Level: Sleeping Quietly";
        stopPurringSynth();
        updateBiscuitReaction();
    }

    cat.addEventListener('mousedown', handlePetStart);
    window.addEventListener('mouseup', handlePetEnd);

    cat.addEventListener('touchstart', handlePetStart, {passive: false});
    window.addEventListener('touchend', handlePetEnd);
}

// --- WRITING DESK WRITTEN LETTER PLANE SENDER ---
function initWritingDeskLetters() {
    const input = document.getElementById('worry-letter-input');
    const inkCount = document.getElementById('ink-count');
    const flyBtn = document.getElementById('letter-fly-btn');
    const letterPad = document.getElementById('letter-pad');
    const flightWindow = document.getElementById('flight-window');
    const plane = document.getElementById('paper-plane');
    const statusText = document.getElementById('window-status');

    // Limit letter length and simulate ink drying
    input.addEventListener('input', () => {
        const left = 350 - input.value.length;
        const percent = Math.max(0, Math.floor((left / 350) * 100));
        inkCount.textContent = `${percent}%`;

        if (left < 0) {
            input.value = input.value.substring(0, 350);
            inkCount.textContent = '0% (Out of Ink)';
        }
    });

    function playSwooshSound() {
        if (!audioCtx || isGlobalMuted) return;
        try {
            const osc = audioCtx.createOscillator();
            const filter = audioCtx.createBiquadFilter();
            const gain = audioCtx.createGain();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, audioCtx.currentTime);
            // Swoosh upward then down
            osc.frequency.exponentialRampToValueAtTime(700, audioCtx.currentTime + 1.0);
            osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 3.0);

            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(500, audioCtx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(1800, audioCtx.currentTime + 1.5);
            filter.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 3.0);

            gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.8);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.2);

            osc.start();
            osc.stop(audioCtx.currentTime + 3.5);
        } catch(e) {}
    }

    flyBtn.addEventListener('click', () => {
        const text = input.value.trim();
        if (!text) return;

        ensureAudioCtx();
        flyBtn.disabled = true;
        
        // Phase 1: Fold Letter
        letterPad.style.display = 'none';
        flightWindow.style.display = 'flex';
        statusText.textContent = "Folding your worries into a plane...";
        
        setTimeout(() => {
            // Phase 2: Takeoff
            statusText.textContent = "Throwing it out into the wind...";
            flightWindow.classList.add('flying');
            playSwooshSound();
        }, 1200);

        setTimeout(() => {
            // Phase 3: Flight fading
            statusText.textContent = "Drifting away in the sunset...";
        }, 2200);

        // Complete cycle
        setTimeout(() => {
            flightWindow.classList.remove('flying');
            flightWindow.style.display = 'none';
            letterPad.style.display = 'flex';
            
            // Clean slate
            input.value = '';
            inkCount.textContent = '100%';
            flyBtn.disabled = false;
            
            // Update mascot text with warm release greeting
            const mascotText = document.getElementById('mascot-text');
            mascotText.textContent = `"I watched it fly away. Your worries belong to the wind now. Take a deep breath."`;
        }, 4500);
    });
}

// --- SUNBEAM WINDOW PANES (COMPLIMENTS DICTIONARY) ---
function initSunbeamWindow() {
    const panes = document.querySelectorAll('.window-glass-pane');
    const noteCard = document.getElementById('sunbeam-note');
    const messageText = document.getElementById('note-message');
    const pinboard = document.getElementById('pinboard-list');

    const warmThoughts = [
        "You carry a beautiful light inside your soul. Never forget it. 🌟",
        "It is okay if all you did today was survive. That is enough. 🌱",
        "You are so much stronger and more resilient than you tell yourself. 💪",
        "Sending a giant warm hug through the window! 🫂 You are safe.",
        "Your mistakes are just stepping stones. You are growing. 🌿",
        "Be gentle with your thoughts. You deserve kindness from yourself too. 💖",
        "This storm will run out of rain, just like all the others. Hang in there. 🌈",
        "You are worthy of space, love, and quiet peace of mind. 🌸",
        "Take a slow breath. In... Out... You are doing just fine. 💨",
        "I hope something makes you smile today, even just a tiny flower. 🌼"
    ];

    function playNotePinSound() {
        if (!audioCtx || isGlobalMuted) return;
        try {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.connect(g);
            g.connect(audioCtx.destination);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.15);
            
            g.gain.setValueAtTime(0.08, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.25);
        } catch(e) {}
    }

    panes.forEach(pane => {
        pane.addEventListener('click', () => {
            ensureAudioCtx();
            
            // Add bounce/flash class
            pane.classList.add('clicked');
            setTimeout(() => pane.classList.remove('clicked'), 600);

            // Fetch a random message
            const thought = warmThoughts[Math.floor(Math.random() * warmThoughts.length)];
            
            // Update note paper
            messageText.style.opacity = '0';
            setTimeout(() => {
                messageText.textContent = thought;
                messageText.style.opacity = '1';
                playNotePinSound();
                
                // Add to pinboard list below
                pinToBoard(thought);
            }, 300);
        });
    });

    function pinToBoard(thought) {
        // Clear empty placeholder if exists
        const items = pinboard.querySelectorAll('.pinboard-item');
        
        const pin = document.createElement('div');
        pin.classList.add('pinboard-item');
        
        // Random tilt angle
        const rotate = -5 + Math.random() * 10;
        pin.style.transform = `rotate(${rotate}deg)`;
        
        // Extract icon or text
        pin.textContent = thought.substring(0, 45) + (thought.length > 45 ? "..." : "");

        // Put at front
        pinboard.insertBefore(pin, pinboard.firstChild);

        // Keep pinboard clean (max 4 pins)
        if (pinboard.children.length > 4) {
            pinboard.removeChild(pinboard.lastChild);
        }
    }
}

// --- BREAD-CRUNCHING AND MEOWING WEB AUDIO SYNTHESIZERS ---
function playMeowSound() {
    if (!audioCtx || isGlobalMuted) return;
    try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        // Meow sound: starts low, sweeps high, then down
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.32);
        
        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.linearRampToValueAtTime(0.08, now + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.4);
    } catch(e) {}
}

function playCrunchSound() {
    if (!audioCtx || isGlobalMuted) return;
    try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        // Randomized frequency for crunch variety
        osc.frequency.setValueAtTime(140 + Math.random() * 200, now);
        
        gainNode.gain.setValueAtTime(0.06, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.05);
    } catch(e) {}
}

// Spaced-out double/triple crunches to simulate chewing
function playChewSequence() {
    playCrunchSound();
    setTimeout(playCrunchSound, 120);
    setTimeout(playCrunchSound, 240);
}

function initBiscuitTreatStation() {
    const feedBtn = document.getElementById('feed-biscuit-btn');
    const treat = document.getElementById('cat-treat');
    const cat = document.getElementById('sleeping-cat');
    const catThoughts = document.getElementById('cat-thoughts');
    const instruction = document.getElementById('pet-instruction');

    if (!feedBtn || !treat || !cat) return;

    feedBtn.addEventListener('click', () => {
        ensureAudioCtx();
        feedBtn.disabled = true;
        feedBtn.style.opacity = '0.5';

        // Drop the treat
        treat.style.display = 'block';
        setTimeout(() => {
            treat.classList.add('dropped');
        }, 50);

        // Wake up cat and meow!
        playMeowSound();
        cat.classList.add('awake');
        catThoughts.textContent = '👀 !';
        instruction.textContent = "Biscuit woke up! She smells something delicious.";

        // Waddle to the treat and start sniffing
        setTimeout(() => {
            cat.classList.add('eating');
            catThoughts.textContent = '👃 Sniff...';
        }, 700);

        // Start eating / crunching
        setTimeout(() => {
            catThoughts.textContent = '🐟 Nom nom...';
            playChewSequence();
        }, 1500);

        // Chew second bite
        setTimeout(() => {
            playChewSequence();
        }, 2200);

        // Finish eating, treat disappears, happy cat
        setTimeout(() => {
            treat.classList.remove('dropped');
            setTimeout(() => {
                treat.style.display = 'none';
            }, 300);
            catThoughts.textContent = '😻 Yummy!';
            instruction.textContent = "Biscuit loved the treat! She is licking her paws.";
        }, 3000);

        // Waddles back and falls back to sleep
        setTimeout(() => {
            cat.classList.remove('eating');
            cat.classList.remove('awake');
            catThoughts.textContent = '💤';
            instruction.textContent = "Biscuit is sleeping peacefully on a warm wool rug. Click and hold to pet Biscuit—you will hear Biscuit purr, vibrating with relaxation.";
            
            feedBtn.disabled = false;
            feedBtn.style.opacity = '1';
        }, 4600);
    });
}
