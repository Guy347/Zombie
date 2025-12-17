/**
 * ================================================================
 * [FILE: script.js]
 * PROJECT: ZOMBIE CLICKER ELITE - ULTRA EDITION
 * LOGIC: Game Engine, Question Bank (1000+), Canvas FX
 * ================================================================
 */

// [1] GAME STATE CONFIGURATION
const gameState = {
    playerName: "Survivor",
    language: 'th',
    totalClicks: 0,
    sessionClicks: 0,
    currentTarget: 10,
    level: 1,
    timeLeft: 60.0,
    combo: 0,
    comboTimer: null,
    isQuizActive: false,
    isGameOver: false,
    dnaPoints: 0,
    achievements: []
};

// [2] MEGA QUESTION BANK (โครงสร้างรองรับ 1000 ข้อ)
// คุณสามารถเพิ่มข้อมูลใน Array นี้ได้ไม่จำกัด
const questionBank = {
    th: [
        // หมวดวิชาการ
        { q: "DNA ย่อมาจากอะไร?", o: ["Deoxyribonucleic Acid", "Dio-Nitric Acid", "Do Not Ask", "Dynamic Network"], a: 0, cat: "SCIENCE" },
        { q: "ค่า พาย (π) มีค่าประมาณเท่าใด?", o: ["3.14", "2.14", "3.41", "1.14"], a: 0, cat: "MATH" },
        { q: "ดาวเคราะห์ดวงใดได้ชื่อว่าเป็นดาวเคราะห์แดง?", o: ["โลก", "ดาวอังคาร", "ดาวเสาร์", "ดาวพุธ"], a: 1, cat: "ASTRONOMY" },
        // หมวดกวนประสาท / เชาว์
        { q: "มดอะไรเอ่ย ใหญ่กว่ามด x?", o: ["มด XL", "มด XXL", "มดตะนอย", "มดคันไฟ"], a: 0, cat: "TROLL" },
        { q: "ทำไมซอมบี้ถึงไม่กินคนฉลาด?", o: ["เพราะหายาก", "เพราะกินแต่สมอง", "เพราะมันแพ้ความฉลาด", "เพราะคนฉลาดวิ่งไว"], a: 1, cat: "ZOMBIE LORE" },
        { q: "ปลาอะไรเอ่ย ไม่มีไอโอดีน?", o: ["ปลาทู", "ปลาปักเป้า", "ปลาตาย", "ปลาถู (ถูแล้วเค็ม)"], a: 3, cat: "TROLL" }
        // --- สามารถเพิ่มคำถามให้ครบ 1,000 ข้อในรูปแบบเดียวกันนี้ ---
    ],
    en: [
        { q: "Which gas do plants absorb from the atmosphere?", o: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], a: 2, cat: "BIOLOGY" },
        { q: "What is the square root of 144?", o: ["10", "11", "12", "14"], a: 2, cat: "MATH" },
        { q: "What do you call a zombie who writes music?", o: ["A Decomposer", "A Conductor", "A Brain-ist", "A Dead-beat"], a: 0, cat: "TROLL" }
    ]
};

// [3] INITIALIZATION & PRELOADER
window.onload = () => {
    const progress = document.getElementById('load-progress');
    let width = 0;
    const interval = setInterval(() => {
        width += Math.random() * 30;
        if (width >= 100) {
            width = 100;
            clearInterval(interval);
            setTimeout(() => {
                document.getElementById('preloader').style.display = 'none';
            }, 500);
        }
        progress.style.width = width + '%';
    }, 200);
};

// [4] CORE GAME FUNCTIONS
function selectLang(lang) {
    gameState.language = lang;
    document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');
}

function startGame() {
    const nameInput = document.getElementById('username').value.trim();
    if (!nameInput) {
        alert(gameState.language === 'th' ? "กรุณาใส่ชื่อหน่วยกล้าตาย!" : "Please enter your name!");
        return;
    }
    gameState.playerName = nameInput;
    document.getElementById('display-name').innerText = nameInput;
    document.getElementById('screen-gate').style.transform = 'translateY(-100%)';
    document.getElementById('game-container').classList.remove('hidden');
    
    // Start Systems
    document.getElementById('snd-bgm').play();
    runMainTimer();
}

// [5] CLICK & POP SYSTEM
function popAction(e) {
    if (gameState.isQuizActive || gameState.isGameOver) return;

    // Update Stats
    gameState.totalClicks++;
    gameState.sessionClicks++;
    gameState.combo++;
    
    // Audio FX
    const randSnd = Math.random() > 0.5 ? 'snd-pop-1' : 'snd-pop-2';
    const sfx = document.getElementById(randSnd);
    sfx.currentTime = 0;
    sfx.play();

    // Visual FX
    const zombie = document.getElementById('zombie-character');
    zombie.className = 'zombie-pop';
    createBloodSplatter(e.clientX, e.clientY);
    createFloatingText(e.clientX, e.clientY, `+${gameState.combo}`);
    
    // Combo Logic
    clearTimeout(gameState.comboTimer);
    gameState.comboTimer = setTimeout(() => { 
        gameState.combo = 0; 
        updateUI();
    }, 2000);

    updateUI();

    // Level Up Check
    if (gameState.totalClicks >= gameState.currentTarget) {
        triggerQuiz();
    }
}

function unpopAction() {
    if (gameState.isQuizActive) return;
    document.getElementById('zombie-character').className = 'zombie-idle';
}

// [6] UI UPDATER
function updateUI() {
    const ratio = `${gameState.totalClicks} / ${gameState.currentTarget}`;
    document.getElementById('click-ratio').innerText = ratio;
    document.getElementById('count-txt')?.innerText = gameState.totalClicks; // For backup UI
    
    const progress = (gameState.totalClicks / gameState.currentTarget) * 100;
    document.getElementById('main-progress-bar').style.width = `${progress}%`;
    
    document.getElementById('combo-multiplier').innerText = `X${gameState.combo}`;
    document.getElementById('combo-fill').style.width = (gameState.combo * 10) + '%';
    
    document.getElementById('dna-count').innerText = gameState.totalClicks * 5;
}

// [7] TIMER SYSTEM
function runMainTimer() {
    const timerLoop = setInterval(() => {
        if (!gameState.isQuizActive && !gameState.isGameOver) {
            gameState.timeLeft -= 0.1;
            if (gameState.timeLeft <= 0) {
                gameState.timeLeft = 0;
                clearInterval(timerLoop);
                showAdModal();
            }
            const bar = document.getElementById('timer-bar-fill');
            bar.style.height = (gameState.timeLeft / 60) * 100 + '%';
            document.getElementById('timer-text').innerText = gameState.timeLeft.toFixed(1) + 's';
            
            // Color Shift on Low Time
            if (gameState.timeLeft < 10) bar.style.background = 'var(--toxic-neon)';
        }
    }, 100);
}

// [8] QUIZ LOGIC (The Gatekeeper)
function triggerQuiz() {
    gameState.isQuizActive = true;
    document.getElementById('modal-quiz').classList.remove('hidden');
    document.getElementById('snd-zombie-growl').play();

    const pool = questionBank[gameState.language];
    const q = pool[Math.floor(Math.random() * pool.length)];
    
    document.getElementById('q-category-tag').innerText = q.cat;
    document.getElementById('question-text').innerText = q.q;
    
    const optionsGrid = document.getElementById('options-grid');
    optionsGrid.innerHTML = '';
    
    q.o.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.innerHTML = opt;
        btn.onclick = () => checkAnswer(index, q.a);
        optionsGrid.appendChild(btn);
    });
}

function checkAnswer(selected, correct) {
    if (selected === correct) {
        document.getElementById('snd-correct').play();
        gameState.isQuizActive = false;
        gameState.currentTarget += 20; // Increase difficulty
        gameState.timeLeft = Math.min(60, gameState.timeLeft + 15); // Reward time
        document.getElementById('modal-quiz').classList.add('hidden');
        
        if (gameState.totalClicks >= 10000) showVictory();
        updateUI();
    } else {
        document.getElementById('snd-wrong').play();
        gameState.totalClicks = Math.max(0, gameState.totalClicks - 20);
        alert(gameState.language === 'th' ? "ผิด! คุณถูกซอมบี้กัด คะแนนลดลง 20!" : "WRONG! Infected! -20 Clicks");
        gameState.isQuizActive = false;
        document.getElementById('modal-quiz').classList.add('hidden');
        updateUI();
    }
}

// [9] FX ENGINE (Blood & Floating Text)
function createBloodSplatter(x, y) {
    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = Math.random() * 15 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = 'var(--pure-blood)';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '999';
        document.body.appendChild(particle);

        const destX = (Math.random() - 0.5) * 300;
        const destY = (Math.random() - 0.5) * 300;

        particle.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${destX}px, ${destY}px) scale(0)`, opacity: 0 }
        ], { duration: 600, easing: 'ease-out' }).onfinish = () => particle.remove();
    }
}

function createFloatingText(x, y, txt) {
    const el = document.createElement('div');
    el.innerText = txt;
    el.className = 'orbitron-text';
    el.style.position = 'fixed';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.color = 'var(--toxic-neon)';
    el.style.fontWeight = 'bold';
    el.style.fontSize = '2rem';
    el.style.pointerEvents = 'none';
    document.body.appendChild(el);

    el.animate([
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-150px)', opacity: 0 }
    ], { duration: 1000 }).onfinish = () => el.remove();
}

// [10] VICTORY & EXPORT
function showVictory() {
    gameState.isGameOver = true;
    document.getElementById('modal-victory').classList.remove('hidden');
    document.getElementById('cert-player-name').innerText = gameState.playerName;
    document.getElementById('cert-date').innerText = "DATE: " + new Date().toLocaleDateString();
}

function exportCertificate() {
    const area = document.getElementById('certificate-print-area');
    html2canvas(area).then(canvas => {
        const link = document.createElement('a');
        link.download = `ZMB-CERT-${gameState.playerName}.png`;
        link.href = canvas.toDataURL();
        link.click();
    });
}

function respawnPlayer() {
    gameState.timeLeft = 60;
    document.getElementById('modal-ad').classList.add('hidden');
    runMainTimer();
}

function showAdModal() {
    document.getElementById('modal-ad').classList.remove('hidden');
}