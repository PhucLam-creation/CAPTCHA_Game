// ==================== LMYgames - The CAPTCHA ====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const textInput = document.getElementById('text-input');
const inputOverlay = document.getElementById('input-overlay');

// ==================== GAME STATE ====================
const GS = {
    stage: 1,
    retryCount: 0,
    failCount: 0,
    playTime: 0,
    startTime: Date.now(),
    achievements: {},
    player: { x: 50, y: 500, vy: 0, onGround: true, w: 30, h: 30 },
    platforms: [],
    keys: {},
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    mouseMoved: false,
    keyPressed: false,
    inReplay: false,
    stage34Done: false,
    stage5Clicks: 0,
    stage5Timer: 0,
    stage5Active: false,
    stage6Clicks: 0,
    stage6Pos: { x: 400, y: 300 },
    stage7Timer: 0,
    stage7Failed: false,
    stage8Letters: '',
    stage8Input: '',
    stage9Input: '',
    stage9Failed: false,
    mathA: 0,
    mathB: 0,
    mathOp: '',
    mathAnswer: 0,
    stage12PX: 100,
    stage12Enemies: [],
    stage12Bullets: [],
    stage12Spawned: 0,
    stage18Btns: [],
    stage18Secret: 0,
    exclStart: 0,
    exclSpikes: [],
    smileyStart: 0,
    circlePoints: [],
    circleDone: false,
    stage1999Attempts: 0,
    catSquare: 0,
    stage21Nums: [],
    stage21Answer: '',
    emptyCup: 0,
    geoAnswer: '',
    fireEmojis: [],
    chemQuestion: '',
    chemAnswer: '',
    pyQuestion: '',
    pyAnswer: '',
    uwuClicked: false,
    uwuTimer: 0,
    mazeX: 40,
    mazeY: 40,
    mazeWalls: [],
    maze2Start: 0,
    maze2Beat: false,
    stage30Cards: [],
    stage30Flipped: [],
    stage30Matched: 0,
    stage32Comets: [],
    stage32Timer: 0,
    stage33HoldStart: 0,
    stage33Success: false,
    stage34PlatformY: 550,
    stage35LX: [],
    stage35RedDot: { x: 500, y: 300 },
    stage35Flying: false,
    stageL: false,
    noTextPos: { x: 400, y: 280 },
    yesTextPos: { x: 720, y: 560 },
    stageNoStart: 0,
    stage36BossHP: 100,
    stage36BossY: 200,
    stage36BossBullets: [],
    stage36PlayerHP: 3,
    stage36Invuln: 0,
    swordGrabbed: false,
    stage38Enemies: [],
    stage38Killed: 0,
    stage39Y: 500,
    stage39Blocks: [],
    stage39CamY: 0,
    stage39JumpsLeft: 2,
    stage39JumpReady: true,
    stage40CatX: 400,
    stage40CatY: 300,
    stage40Obs: [],
    stage40InZone: false,
    stage40ZoneTimer: 0,
    stage41Sequence: [],
    stage41PlayerSeq: [],
    stage41Showing: false,
    stage42Word: '',
    stage42Input: '',
    stage43Weight: 0,
    stage43Target: 0,
    stage44Walls: [],
    stage44Timer: 0,
    stage45Color: '',
    stage45Options: [],
    stage46Beats: [],
    stage46PlayerBeats: [],
    stage46StartTime: 0,
    stage47Items: [],
    stage47Odd: 0,
    stage49BossHP: 150,
    stage49BossBullets: [],
    stage49PlayerHP: 5,
    stage49LMYShield: 0,
    stage49Invuln: 0,
    infFloat: 0,
    infCutscene: 0,
    won: false,
    teleportTimer: 0,
    stage4Pos: { x: 400, y: 300 },
    stageFloatOffset: 0,
    inputCallback: null,
    awaitingInput: false,
    doorPos: { x: 700, y: 500 },
};

// ==================== AUDIO CONTEXT FOR STAGE ;P ====================
let audioCtx = null;
function playBeep() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 520;
        osc.type = 'square';
        gain.gain.value = 0.08;
        osc.start();
        osc.stop(audioCtx.currentTime + 5);
    } catch (e) { /* ignore */ }
}

// ==================== SAVE / LOAD ====================
function saveGame(filename) {
    GS.playTime += (Date.now() - GS.startTime) / 1000;
    GS.startTime = Date.now();
    const data = {
        stage: GS.stage,
        retryCount: GS.retryCount,
        failCount: GS.failCount,
        playTime: GS.playTime,
        achievements: GS.achievements,
        timestamp: Date.now(),
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showSaveIndicator();
    unlockAchievement('save_game');
}

function loadGame() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.LMYcaptcha,.LMYcaptchaPlus';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = JSON.parse(ev.target.result);
                GS.stage = data.stage || 1;
                GS.retryCount = data.retryCount || 0;
                GS.failCount = data.failCount || 0;
                GS.playTime = data.playTime || 0;
                GS.achievements = data.achievements || {};
                GS.startTime = Date.now();
                showPopup('📂 Loaded!', 2000);
                initStage();
                renderAchievements();
            } catch { showPopup('❌ Invalid file', 2000); }
        };
        reader.readAsText(file);
    };
    input.click();
}

function showSaveIndicator() {
    const el = document.getElementById('save-indicator');
    el.style.opacity = '1';
    setTimeout(() => el.style.opacity = '0', 2000);
}

function showPopup(text, duration = 1500) {
    const el = document.getElementById('mini-popup');
    el.textContent = text;
    el.style.opacity = '1';
    setTimeout(() => el.style.opacity = '0', duration);
}

// ==================== ACHIEVEMENTS ====================
const ACHIEVEMENTS = [
    { id: 'played', name: 'You played the game!', desc: 'Play the game', icon: '🎮' },
    { id: 'won', name: 'You won', desc: 'Reach stage 50', icon: '🏆' },
    { id: 'waited', name: 'You, waited?', desc: 'Wait 10 minutes at stage NO!', icon: '⏳' },
    { id: 'lammy', name: 'Lammy', desc: 'Won the stage 36 bossfight', icon: '⚔️' },
    { id: 'robot', name: "Seems like you're a robot then", desc: 'Failed 5 times', icon: '🤖' },
    { id: 'save_game', name: 'Save the game! :D', desc: 'Saved the game', icon: '💾' },
    { id: 'true_fan', name: 'True fan', desc: 'Play for 30 mins', icon: '❤️' },
    { id: 'button', name: 'Button?', desc: 'Reach stage 18', icon: '🔘' },
    { id: 'p_face', name: ':P', desc: 'Reach stage ;P', icon: '😛' },
    { id: 'trolled', name: 'Trolled', desc: 'Reach stage 21', icon: '😜' },
    { id: 'pro_geo', name: 'Pro Geography', desc: 'Complete stage 23', icon: '🌍' },
    { id: 'firefighter', name: 'Firefighter', desc: 'Complete stage 24', icon: '🧑‍🚒' },
    { id: 'somewhat_l', name: 'Somewhat L', desc: 'Reach stage L', icon: '🅻' },
    { id: 'error', name: 'Error', desc: 'Reach stage 31', icon: '⚠️' },
    { id: 'good_timer', name: 'Good timer', desc: 'Complete stage 33', icon: '⏱️' },
    { id: 'breaktime', name: 'BREAKTIME!!!', desc: 'Complete stage 34', icon: '☕' },
    { id: 'your_achieve', name: '🌟 LMY\'s Champion', desc: 'Reach stage 41 – the creator\'s personal milestone!', icon: '👑' },
];

function unlockAchievement(id) {
    if (!GS.achievements[id]) {
        GS.achievements[id] = Date.now();
        const ach = ACHIEVEMENTS.find(a => a.id === id);
        if (ach) showPopup(`🏆 ${ach.name}`, 3000);
        renderAchievements();
    }
}

function checkAchievements() {
    const pt = GS.playTime + (Date.now() - GS.startTime) / 1000;
    if (!GS.achievements.played) unlockAchievement('played');
    if (GS.stage >= 50 && !GS.achievements.won) unlockAchievement('won');
    if (GS.failCount >= 5 && !GS.achievements.robot) unlockAchievement('robot');
    if (pt >= 1800 && !GS.achievements.true_fan) unlockAchievement('true_fan');
    if (GS.stage >= 18 && !GS.achievements.button) unlockAchievement('button');
    if (GS.stage === ';P' && !GS.achievements.p_face) unlockAchievement('p_face');
    if (GS.stage >= 21 && !GS.achievements.trolled) unlockAchievement('trolled');
    if (GS.stage >= 24 && !GS.achievements.pro_geo) unlockAchievement('pro_geo');
    if (GS.stage >= 25 && !GS.achievements.firefighter) unlockAchievement('firefighter');
    if (GS.stage === 'L' && !GS.achievements.somewhat_l) unlockAchievement('somewhat_l');
    if (GS.stage >= 31 && !GS.achievements.error) unlockAchievement('error');
    if (GS.stage >= 34 && !GS.achievements.good_timer) unlockAchievement('good_timer');
    if (GS.stage >= 35 && !GS.achievements.breaktime) unlockAchievement('breaktime');
    if (GS.stage >= 41 && !GS.achievements.your_achieve) unlockAchievement('your_achieve');
    if (GS.stage36BossHP <= 0 && !GS.achievements.lammy) unlockAchievement('lammy');
}

function renderAchievements() {
    const list = document.getElementById('achievement-list');
    list.innerHTML = ACHIEVEMENTS.map(a => {
        const unlocked = !!GS.achievements[a.id];
        return `<div class="achievement-item ${unlocked ? 'unlocked' : 'locked'}">
            <span class="achievement-icon">${unlocked ? a.icon : '🔒'}</span>
            <div><strong>${a.name}</strong><br><small>${a.desc}</small></div>
        </div>`;
    }).join('');
}

// ==================== HELPER FUNCTIONS ====================
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max) { return Math.random() * (max - min) + min; }

function advanceStage() {
    if (GS.inReplay && GS.stage === 5) {
        GS.inReplay = false;
        GS.stage = 32;
        initStage();
        return;
    }
    if (typeof GS.stage === 'number') {
        if (GS.stage === 5 && GS.stage5Active) { GS.stage = 6; }
        else if (GS.stage === 29) { GS.stage = 30; }
        else if (GS.stage === 35) { GS.stage = 36; }
        else if (GS.stage === 39) { GS.stage = 40; }
        else if (GS.stage === 47) { GS.stage = 48; }
        else if (GS.stage === 49) { GS.stage = '49.5'; }
        else { GS.stage++; }
    } else if (GS.stage === '!?') { GS.stage = 22; }
    else if (GS.stage === ';P') { GS.stage = 18; }
    else if (GS.stage === '19,99') { GS.stage = 20; }
    else if (GS.stage === '>):(') { GS.stage = 27; }
    else if (GS.stage === 'L') { GS.stage = 36; }
    else if (GS.stage === 'NO!') { GS.stage = 50; }
    else if (GS.stage === '49.5') { GS.stage = "e^π·i"; }
    else if (GS.stage === 'e^π·i') { /* stay */ }
    else if (GS.stage === '-inf') { GS.stage = 50; }
    GS.stage9Failed = false;
    GS.uwuClicked = false;
    initStage();
}

function goToStage(s) {
    GS.stage = s;
    GS.stage9Failed = false;
    GS.uwuClicked = false;
    initStage();
}

function incrementFails() {
    GS.failCount++;
    if (GS.stage <= 5) {
        goToStage(1);
    } else if (GS.stage === 9) {
        goToStage(8);
    } else if (GS.stage === 26) {
        goToStage(23);
    }
}

// ==================== STAGE INITIALIZATION ====================
function initStage() {
    GS.player.x = 50;
    GS.player.y = 500;
    GS.player.vy = 0;
    GS.player.onGround = true;
    GS.player.flying = false;
    GS.swordGrabbed = false;
    GS.mouseMoved = false;
    GS.keyPressed = false;
    GS.circlePoints = [];
    GS.circleDone = false;
    GS.stage5Clicks = 0;
    GS.stage5Active = false;
    GS.stage6Clicks = 0;
    GS.stage6Pos = { x: 400, y: 300 };
    GS.stage7Timer = Date.now();
    GS.stage7Failed = false;
    GS.stage12PX = 100;
    GS.stage12Enemies = [];
    GS.stage12Bullets = [];
    GS.stage12Spawned = 0;
    GS.exclSpikes = [];
    GS.exclStart = Date.now();
    GS.smileyStart = Date.now();
    GS.stage1999Attempts = 0;
    GS.fireEmojis = [{ x: 250, y: 320 }, { x: 350, y: 340 }, { x: 450, y: 310 }];
    GS.stage21Answer = '';
    GS.stage8Input = '';
    GS.stage9Input = '';
    GS.uwuClicked = false;
    GS.uwuTimer = 0;
    GS.mazeX = 40;
    GS.mazeY = 40;
    GS.maze2Start = Date.now();
    GS.maze2Beat = false;
    GS.stage32Comets = [];
    GS.stage32Timer = Date.now();
    GS.stage33HoldStart = 0;
    GS.stage33Success = false;
    GS.stage34PlatformY = 550;
    GS.stage34Done = false;
    GS.stage35LX = [];
    GS.stage35RedDot = { x: randInt(100, 700), y: randInt(100, 500) };
    GS.stageL = false;
    GS.noTextPos = { x: 400, y: 280 };
    GS.yesTextPos = { x: 720, y: 560 };
    GS.stageNoStart = Date.now();
    GS.stage36BossHP = 100;
    GS.stage36BossY = 200;
    GS.stage36BossBullets = [];
    GS.stage36PlayerHP = 3;
    GS.stage36Invuln = 0;
    GS.stage38Enemies = [];
    GS.stage38Killed = 0;
    GS.stage39Y = 500;
    GS.stage39Blocks = [];
    GS.stage39CamY = 0;
    GS.stage39JumpsLeft = 2;
    GS.stage39JumpReady = true;
    GS.stage40CatX = 400;
    GS.stage40CatY = 300;
    GS.stage40Obs = [];
    GS.stage40InZone = false;
    GS.stage40ZoneTimer = 0;
    GS.stage44Walls = [];
    GS.stage44Timer = Date.now();
    GS.stage49BossHP = 150;
    GS.stage49BossBullets = [];
    GS.stage49PlayerHP = 5;
    GS.stage49LMYShield = 0;
    GS.stage49Invuln = 0;
    GS.infFloat = 0;
    GS.infCutscene = 0;
    GS.won = false;
    GS.teleportTimer = 0;
    GS.stage4Pos = { x: 400, y: 300 };
    GS.stageFloatOffset = 0;
    GS.platforms = [];
    closeInput();

    const s = GS.stage;
    document.getElementById('stage-display').textContent = typeof s === 'string' ? `Stage ${s}` : `Stage ${s}`;

    if (s === 31) {
        GS.inReplay = true;
        GS.stage = 1;
        initStage();
        return;
    }

    if (s === 3) GS.stageFloatOffset = 0;
    if (s === 4) { GS.stage4Pos = { x: 400, y: 300 }; GS.teleportTimer = Date.now(); }
    if (s === 5) { GS.stage5Clicks = 0; GS.stage5Timer = Date.now(); GS.stage5Active = true; }
    if (s === 8) GS.stage8Letters = generateRandomLetters(5);
    if (s === 10) { GS.mathA = randInt(1, 249); GS.mathB = randInt(1, 249); GS.mathOp = '+'; GS.mathAnswer = GS.mathA + GS.mathB; }
    if (s === 11) { GS.mathA = randInt(-200, 200); GS.mathB = randInt(-200, 200); GS.mathOp = '-'; GS.mathAnswer = GS.mathA - GS.mathB; }
    if (s === 13) setupPlatformer(1);
    if (s === 14) setupPlatformer(2);
    if (s === 15) setupPlatformer(3);
    if (s === 16) setupPlatformer(4);
    if (s === 17) setupPlatformer(5);
    if (s === 18) setupStage18();
    if (s === 20) GS.catSquare = randInt(0, 15);
    if (s === 21) setupStage21();
    if (s === 22) GS.emptyCup = randInt(0, 2);
    if (s === 23) { GS.geoAnswer = 'B'; GS.chemQuestion = ''; }
    if (s === 25) setupChemistry();
    if (s === 26) setupPython();
    if (s === 28) setupMaze();
    if (s === 29) { setupMaze(); GS.maze2Start = Date.now(); GS.maze2Beat = false; }
    if (s === 30) setupStage30();
    if (s === 32) { GS.stage32Comets = []; GS.stage32Timer = Date.now(); }
    if (s === 33) { GS.stage33HoldStart = 0; GS.stage33Success = false; }
    if (s === 35) { setupStage35(); }
    if (s === 36) setupStage36();
    if (s === 37) { GS.swordGrabbed = false; GS.player.x = 400; GS.player.y = 500; }
    if (s === 38) setupStage38();
    if (s === 39) setupStage39();
    if (s === 40) setupStage40();
    if (s === 41) setupStage41();
    if (s === 42) setupStage42();
    if (s === 43) setupStage43();
    if (s === 44) { GS.stage44Walls = []; GS.stage44Timer = Date.now(); }
    if (s === 45) setupStage45();
    if (s === 46) setupStage46();
    if (s === 47) setupStage47();
    if (s === 49) setupStage49();
    if (s === '!?') { GS.exclStart = Date.now(); GS.exclSpikes = []; }
    if (s === ';P') { GS.smileyStart = Date.now(); playBeep(); }
    if (s === 'NO!') { GS.stageNoStart = Date.now(); }
    if (s === '-inf') { GS.infFloat = 0; GS.infCutscene = 0; }
    if (s === 'e^π·i') { /* button stage */ }
    if (s === '>):(') { setTimeout(() => goToStage(27), 3000); }
    if (s === 50) { GS.won = false; }

    if (s === 'L') {
        GS.player.x = 400;
        GS.player.y = 300;
    }

    if (s === '49.5') {
        GS.player.x = 100;
        GS.player.y = 500;
        GS.platforms = [];
    }

    hideInput();
    GS.awaitingInput = false;
    GS.inputCallback = null;
    checkAchievements();
}

// ==================== STAGE SETUP FUNCTIONS ====================
function generateRandomLetters(n) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjklmnpqrstuvwxyz23456789';
    let s = '';
    for (let i = 0; i < n; i++) s += chars[randInt(0, chars.length - 1)];
    return s;
}

function setupPlatformer(level) {
    GS.player.x = 50;
    GS.player.y = 500;
    GS.player.vy = 0;
    GS.player.onGround = true;
    const base = [{ x: 0, y: 550, w: 800, h: 50 }];
    if (level === 1) GS.platforms = [...base, { x: 200, y: 460, w: 120, h: 15 }, { x: 400, y: 380, w: 120, h: 15 }, { x: 580, y: 340, w: 150, h: 15 }];
    if (level === 2) GS.platforms = [...base, { x: 150, y: 470, w: 100, h: 15 }, { x: 350, y: 400, w: 100, h: 15 }, { x: 550, y: 350, w: 100, h: 15 }, { x: 680, y: 330, w: 100, h: 15 }];
    if (level === 3) GS.platforms = [...base, { x: 100, y: 480, w: 80, h: 15 }, { x: 300, y: 420, w: 80, h: 15 }, { x: 500, y: 360, w: 80, h: 15 }, { x: 650, y: 340, w: 120, h: 15 }];
    if (level === 4) GS.platforms = [...base, { x: 180, y: 460, w: 90, h: 15 }, { x: 380, y: 390, w: 90, h: 15 }, { x: 560, y: 330, w: 90, h: 15 }, { x: 700, y: 320, w: 90, h: 15 }];
    if (level === 5) GS.platforms = [...base, { x: 120, y: 490, w: 70, h: 15 }, { x: 280, y: 430, w: 70, h: 15 }, { x: 440, y: 370, w: 70, h: 15 }, { x: 600, y: 310, w: 70, h: 15 }, { x: 700, y: 320, w: 90, h: 15 }];
}

function setupStage18() {
    const opts = ['pass', 'back17', 'secret'];
    GS.stage18Btns = [];
    const shuffled = [...opts].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 3; i++) GS.stage18Btns.push({ x: 200 + i * 200, y: 350, w: 140, h: 60, action: shuffled[i], label: ['Button A', 'Button B', 'Button C'][i] });
}

function setupStage21() {
    const missing = randInt(1, 9);
    GS.stage21Nums = [];
    for (let i = 1; i <= 9; i++) if (i !== missing) GS.stage21Nums.push(i);
    GS.stage21Nums.sort(() => Math.random() - 0.5);
    GS._missingNum = missing;
}

function setupMaze() {
    GS.mazeX = 40;
    GS.mazeY = 40;
    GS.mazeWalls = [
        { x: 100, y: 0, w: 20, h: 200 }, { x: 100, y: 300, w: 20, h: 300 },
        { x: 200, y: 100, w: 20, h: 300 }, { x: 200, y: 0, w: 20, h: 50 },
        { x: 300, y: 200, w: 20, h: 400 }, { x: 400, y: 0, w: 20, h: 200 },
        { x: 400, y: 350, w: 20, h: 250 }, { x: 500, y: 100, w: 20, h: 300 },
        { x: 600, y: 250, w: 20, h: 350 }, { x: 700, y: 0, w: 20, h: 200 },
    ];
}

function setupChemistry() {
    const questions = [
        { q: 'What is H₂O?', a: 'water' },
        { q: 'What element has atomic number 6?', a: 'carbon' },
        { q: 'What gas do plants absorb?', a: 'co2' },
        { q: 'What is the pH of pure water?', a: '7' },
        { q: 'What metal is liquid at room temp?', a: 'mercury' },
    ];
    const q = questions[randInt(0, questions.length - 1)];
    GS.chemQuestion = q.q;
    GS.chemAnswer = q.a;
}

function setupPython() {
    const questions = [
        { q: 'What does `lambda x: x*2` return for x=5?', a: '10' },
        { q: 'What is `[i for i in range(3)]`?', a: '[0,1,2]' },
        { q: 'What does `__init__` define?', a: 'constructor' },
        { q: 'What is the GIL in CPython?', a: 'global interpreter lock' },
        { q: 'What does `*args` do?', a: 'variable arguments' },
    ];
    const q = questions[randInt(0, questions.length - 1)];
    GS.pyQuestion = q.q;
    GS.pyAnswer = q.a;
}

function setupStage30() {
    const emojis = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🍑', '🥝'];
    const selected = emojis.slice(0, 4);
    const pairs = [...selected, ...selected];
    GS.stage30Cards = pairs.sort(() => Math.random() - 0.5).map((emoji, i) => ({
        x: 150 + (i % 4) * 130,
        y: 120 + Math.floor(i / 4) * 150,
        emoji,
        flipped: false,
        matched: false,
        id: i,
    }));
    GS.stage30Flipped = [];
    GS.stage30Matched = 0;
}

function setupStage35() {
    GS.stage35LX = [];
    for (let i = 0; i < 15; i++) {
        GS.stage35LX.push({ x: randInt(50, 750), y: randInt(50, 550), w: 30, h: 30 });
    }
    let valid = false;
    while (!valid) {
        GS.stage35RedDot = { x: randInt(100, 700), y: randInt(100, 500) };
        valid = true;
        for (const l of GS.stage35LX) {
            if (Math.hypot(GS.stage35RedDot.x - l.x, GS.stage35RedDot.y - l.y) < 80) valid = false;
        }
    }
}

function setupStage36() {
    GS.stage36BossHP = 100;
    GS.stage36BossY = 200;
    GS.stage36BossBullets = [];
    GS.stage36PlayerHP = 3;
    GS.stage36Invuln = 0;
    GS.player.x = 400;
    GS.player.y = 500;
}

function setupStage38() {
    GS.stage38Enemies = [];
    GS.stage38Killed = 0;
    for (let i = 0; i < 20; i++) {
        GS.stage38Enemies.push({ x: 100 + i * 35, y: 480, alive: true, w: 30, h: 30 });
    }
    GS.player.x = 50;
    GS.player.y = 500;
    GS.swordGrabbed = true;
}

function setupStage39() {
    GS.stage39Y = 500;
    GS.stage39JumpsLeft = 2;
    GS.stage39JumpReady = true;
    GS.stage39Blocks = [];
    GS.stage39Blocks.push({ x: 0, y: 550, w: 800, h: 20 });
    for (let i = 0; i < 15; i++) {
        GS.stage39Blocks.push({ x: randInt(100, 700), y: 500 - i * 60, w: randInt(60, 120), h: 15 });
    }
    GS.stage39CamY = 0;
}

function setupStage40() {
    GS.stage40CatX = 400;
    GS.stage40CatY = 300;
    GS.stage40Obs = [
        { x: 200, y: 200, w: 50, h: 50 },
        { x: 400, y: 150, w: 50, h: 50 },
        { x: 550, y: 350, w: 50, h: 50 },
        { x: 300, y: 400, w: 50, h: 50 },
        { x: 500, y: 250, w: 50, h: 50 },
    ];
    GS.stage40InZone = false;
    GS.stage40ZoneTimer = 0;
}

function setupStage41() {
    const colors = ['🔴', '🔵', '🟢', '🟡'];
    GS.stage41Sequence = [];
    for (let i = 0; i < 4; i++) GS.stage41Sequence.push(colors[randInt(0, 3)]);
    GS.stage41PlayerSeq = [];
    GS.stage41Showing = true;
    if (GS._stage41Timeout) clearTimeout(GS._stage41Timeout);
    GS._stage41Timeout = setTimeout(() => { GS.stage41Showing = false; }, 3000);
}

function setupStage42() {
    const words = ['CAPTCHA', 'ROBOT', 'VERIFY', 'HUMAN', 'CLICK'];
    GS.stage42Word = words[randInt(0, words.length - 1)];
    GS.stage42Input = '';
}

function setupStage43() {
    GS.stage43Target = randInt(50, 200);
    GS.stage43Weight = 0;
}

function setupStage45() {
    const colors = [
        { name: 'Red', hex: '#ff0000' },
        { name: 'Blue', hex: '#0000ff' },
        { name: 'Green', hex: '#00ff00' },
        { name: 'Yellow', hex: '#ffff00' },
    ];
    GS.stage45Color = colors[randInt(0, 3)];
    GS.stage45Options = colors.sort(() => Math.random() - 0.5);
}

function setupStage46() {
    GS.stage46PlayerBeats = [];
    GS.stage46StartTime = Date.now();
    GS.stage46Beats = [];
    let time = GS.stage46StartTime + 1000;
    for (let i = 0; i < 4; i++) {
        GS.stage46Beats.push(time);
        time += randInt(800, 1500);
    }
}

function setupStage47() {
    const items = ['🍎', '🍎', '🍎', '🍎', '🍎', '🍎', '🍎', '🍎', '🍊'];
    GS.stage47Items = items.sort(() => Math.random() - 0.5).map((item, i) => ({
        x: 120 + (i % 3) * 200,
        y: 150 + Math.floor(i / 3) * 150,
        item,
        id: i,
    }));
    GS.stage47Odd = GS.stage47Items.findIndex(it => it.item === '🍊');
}

function setupStage49() {
    GS.stage49BossHP = 150;
    GS.stage49BossBullets = [];
    GS.stage49PlayerHP = 5;
    GS.stage49LMYShield = 0;
    GS.stage49Invuln = 0;
    GS.player.x = 400;
    GS.player.y = 500;
}

// ==================== INPUT HANDLING ====================
function showInput(callback) {
    inputOverlay.style.display = 'block';
    textInput.value = '';
    textInput.focus();
    GS.awaitingInput = true;
    GS.inputCallback = callback;
}

function closeInput() {
    inputOverlay.style.display = 'none';
    GS.awaitingInput = false;
    GS.inputCallback = null;
    textInput.blur();
}

function hideInput() {
    inputOverlay.style.display = 'none';
    GS.awaitingInput = false;
    GS.inputCallback = null;
}

textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && GS.awaitingInput && GS.inputCallback) {
        const val = textInput.value.trim();
        GS.inputCallback(val);
        closeInput();
    }
});

// Mouse events
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    GS.mouseX = e.clientX - rect.left;
    GS.mouseY = e.clientY - rect.top;
    GS.mouseMoved = true;
    if (GS.stage === 7) {
        GS.stage7Timer = Date.now();
        showPopup('Moved! Restarting...', 800);
    }
});

canvas.addEventListener('mousedown', (e) => {
    GS.mouseDown = true;
    GS.mouseMoved = false;
    const rect = canvas.getBoundingClientRect();
    GS.mouseX = e.clientX - rect.left;
    GS.mouseY = e.clientY - rect.top;

    if (GS.stage === 33) {
        GS.stage33HoldStart = Date.now();
    }
    if (GS.stage === 19 && !GS.circleDone) {
        GS.circlePoints = [{ x: GS.mouseX, y: GS.mouseY }];
    }
});

canvas.addEventListener('mouseup', (e) => {
    GS.mouseDown = false;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    handleClick(mx, my);

    if (GS.stage === 33 && GS.stage33HoldStart > 0) {
        const holdDuration = (Date.now() - GS.stage33HoldStart) / 1000;
        if (holdDuration >= 1.13 && holdDuration <= 1.53) {
            GS.stage33Success = true;
            showPopup('✅ Perfect!', 1500);
            setTimeout(() => advanceStage(), 800);
        } else {
            showPopup(`❌ ${holdDuration.toFixed(2)}s (need 1.33s ±0.2s)`, 2000);
            GS.stage33HoldStart = 0;
        }
    }
    if (GS.stage === 19 && GS.circlePoints.length > 5 && !GS.circleDone) {
        checkCircle();
    }
});

window.addEventListener('keydown', (e) => {
    GS.keyPressed = true;
    GS.keys[e.key] = true;

    if (GS.stage === 39 && (e.key === ' ' || e.key === 'Space')) {
        if (GS.stage39JumpReady && GS.stage39JumpsLeft > 0) {
            GS.player.vy = -12.5;
            GS.stage39JumpsLeft--;
            GS.player.onGround = false;
            GS.stage39JumpReady = false;
        }
        e.preventDefault();
    }

    if (GS.stage === 7) {
        GS.stage7Timer = Date.now();
        showPopup('Typed! Restarting...', 800);
    }
    if (GS.stage === 8 && !GS.awaitingInput) {
        if (e.key.length === 1) {
            GS.stage8Input += e.key;
            if (GS.stage8Input.length >= GS.stage8Letters.length) {
                if (GS.stage8Input === GS.stage8Letters) advanceStage();
                else { GS.stage8Input = ''; showPopup('❌ Wrong!', 1000); }
            }
        } else if (e.key === 'Backspace') {
            GS.stage8Input = GS.stage8Input.slice(0, -1);
        }
    }
    if (GS.stage === 9 && !GS.awaitingInput) {
        if (e.key.length === 1) {
            GS.stage9Input += e.key;
        } else if (e.key === 'Backspace') {
            GS.stage9Input = GS.stage9Input.slice(0, -1);
        } else if (e.key === 'Enter') {
            if (GS.stage9Input === "I'm not a ROBOt, r3aly, trust me") {
                advanceStage();
            } else {
                GS.stage9Failed = true;
                showPopup('❌ WRONG! Back to stage 8...', 2000);
                setTimeout(() => goToStage(8), 1500);
            }
        }
    }
    if (GS.stage === 21 && !GS.awaitingInput) {
        if (e.key >= '1' && e.key <= '9') {
            GS.stage21Answer = e.key;
            if (parseInt(GS.stage21Answer) === GS._missingNum) advanceStage();
            else { showPopup('❌ Wrong!', 1000); GS.stage21Answer = ''; }
        }
    }
    if ((GS.stage === 10 || GS.stage === 11 || GS.stage === 25 || GS.stage === 26 || GS.stage === 42 || GS.stage === 43) && !GS.awaitingInput && e.key === 'Enter') {
        showInput(handleTextAnswer);
    }
});

window.addEventListener('keyup', (e) => {
    GS.keys[e.key] = false;
    if (GS.stage === 39 && (e.key === ' ' || e.key === 'Space')) {
        GS.stage39JumpReady = true;
    }
});

// ==================== CLICK HANDLING ====================
function handleClick(mx, my) {
    const s = GS.stage;
    if (s === 1 || s === 2) {
        if (isInRect(mx, my, 400, 300, 220, 60)) advanceStage();
    }
    if (s === 3) {
        const fy = GS.stageFloatOffset || 300;
        if (isInRect(mx, my, 400, fy, 220, 60)) advanceStage();
    }
    if (s === 4) {
        if (isInRect(mx, my, GS.stage4Pos.x, GS.stage4Pos.y, 220, 60)) advanceStage();
    }
    if (s === 5) {
        if (isInRect(mx, my, 400, 300, 220, 60)) {
            const elapsed = (Date.now() - GS.stage5Timer) / 1000;
            if (elapsed <= 1.2) {
                GS.stage5Clicks++;
                if (GS.stage5Clicks >= 5) advanceStage();
            } else {
                GS.stage5Clicks = 0;
                GS.stage5Timer = Date.now();
                showPopup('⏰ Too slow! Restarting...', 1500);
                goToStage(1);
            }
        }
    }
    if (s === 6) {
        if (isInRect(mx, my, GS.stage6Pos.x, GS.stage6Pos.y, 180, 55)) {
            GS.stage6Clicks++;
            if (GS.stage6Clicks >= 3) advanceStage();
            else GS.stage6Pos = { x: randInt(50, 700), y: randInt(50, 500) };
        }
    }
    if (s === 12) {
        GS.stage12Bullets.push({ x: GS.stage12PX + 55, y: 465 });
    }
    if (s === 18) {
        for (const btn of GS.stage18Btns) {
            if (isInRect(mx, my, btn.x, btn.y, btn.w, btn.h)) {
                if (btn.action === 'pass') advanceStage();
                else if (btn.action === 'back17') goToStage(17);
                else goToStage('!?');
            }
        }
    }
    if (s === 20) {
        const gridSize = 100;
        for (let i = 0; i < 16; i++) {
            const gx = 200 + (i % 4) * gridSize;
            const gy = 100 + Math.floor(i / 4) * gridSize;
            if (mx > gx && mx < gx + gridSize && my > gy && my < gy + gridSize) {
                if (i === GS.catSquare) advanceStage();
                else showPopup('❌ No cat there!', 1000);
            }
        }
    }
    if (s === 22) {
        for (let i = 0; i < 3; i++) {
            const cx = 200 + i * 200;
            if (mx > cx && mx < cx + 100 && my > 250 && my < 370) {
                if (i === GS.emptyCup) advanceStage();
                else showPopup('❌ That cup has tea!', 1000);
            }
        }
    }
    if (s === 23) {
        const opts = [
            { x: 200, y: 330, w: 80, h: 30, val: 'A' },
            { x: 340, y: 330, w: 80, h: 30, val: 'B' },
            { x: 480, y: 330, w: 80, h: 30, val: 'C' },
            { x: 620, y: 330, w: 80, h: 30, val: 'D' },
        ];
        for (const o of opts) {
            if (isInRect(mx, my, o.x, o.y, o.w, o.h)) {
                if (o.val === GS.geoAnswer) advanceStage();
                else showPopup('❌ Wrong!', 1000);
            }
        }
    }
    if (s === 24) {
        for (let i = GS.fireEmojis.length - 1; i >= 0; i--) {
            const f = GS.fireEmojis[i];
            if (Math.abs(mx - f.x) < 30 && Math.abs(my - f.y) < 30) {
                GS.fireEmojis.splice(i, 1);
                if (GS.fireEmojis.length === 0) advanceStage();
            }
        }
    }
    if (s === 27 && !GS.uwuClicked) {
        if (Math.abs(mx - 400) < 80 && Math.abs(my - 300) < 40) {
            GS.uwuClicked = true;
            showPopup('>_<', 1000);
            setTimeout(() => goToStage('>):('), 1500);
        }
    }
    if (s === 27 && !GS.uwuClicked && !GS._stage27Start) {
        GS._stage27Start = Date.now();
    }
    if (s === 30) {
        for (const card of GS.stage30Cards) {
            if (!card.matched && !card.flipped && isInRect(mx, my, card.x, card.y, 100, 100)) {
                card.flipped = true;
                GS.stage30Flipped.push(card);
                if (GS.stage30Flipped.length === 2) {
                    const [c1, c2] = GS.stage30Flipped;
                    if (c1.emoji === c2.emoji) {
                        c1.matched = true;
                        c2.matched = true;
                        GS.stage30Matched++;
                        if (GS.stage30Matched >= 4) advanceStage();
                    } else {
                        setTimeout(() => { c1.flipped = false; c2.flipped = false; }, 600);
                    }
                    GS.stage30Flipped = [];
                }
            }
        }
    }
    if (s === 35) {
        if (Math.abs(mx - GS.stage35RedDot.x) < 20 && Math.abs(my - GS.stage35RedDot.y) < 20) {
            advanceStage();
        }
        for (const l of GS.stage35LX) {
            if (Math.abs(mx - l.x) < 20 && Math.abs(my - l.y) < 20) {
                goToStage('L');
            }
        }
    }
    if (s === 'L') {
        if (Math.abs(mx - GS.yesTextPos.x) < 30 && Math.abs(my - GS.yesTextPos.y) < 15) {
            goToStage(36);
        }
        if (Math.abs(mx - GS.noTextPos.x) < 100 && Math.abs(my - GS.noTextPos.y) < 50) {
            goToStage('NO!');
        }
    }
    if (s === 36 && GS.stage36BossHP > 0) {
        GS.stage36BossHP -= 5;
        if (GS.stage36BossHP <= 0) {
            showPopup('⚔️ NotLMY defeated!', 2000);
            setTimeout(() => advanceStage(), 1500);
        }
    }
    if (s === 37 && !GS.swordGrabbed) {
        if (Math.abs(mx - 400) < 40 && Math.abs(my - 520) < 40) {
            GS.swordGrabbed = true;
            showPopup('🗡️ Sword grabbed!', 1500);
            setTimeout(() => advanceStage(), 1000);
        }
    }
    if (s === 38 && GS.swordGrabbed) {
        for (const enemy of GS.stage38Enemies) {
            if (enemy.alive && Math.abs(mx - enemy.x) < 35 && Math.abs(my - enemy.y) < 35) {
                enemy.alive = false;
                GS.stage38Killed++;
                if (GS.stage38Killed >= 20) advanceStage();
            }
        }
    }
    // ---- Stage 39 skip button (tiny, top-right corner) ----
    if (s === 39) {
        // Skip button: small rect at top-right
        if (mx > 740 && mx < 790 && my > 8 && my < 28) {
            showPopup('😏 Skipped!', 1000);
            advanceStage(); // go to stage 40
            return;
        }
    }
    if (s === 41) {
        if (isInRect(mx, my, 400, 530, 140, 50)) {
            setupStage41();
            showPopup('🔄 Retrying...', 1000);
            return;
        }
        if (!GS.stage41Showing) {
            const btnW = 80;
            const colors = ['🔴', '🔵', '🟢', '🟡'];
            for (let i = 0; i < 4; i++) {
                if (isInRect(mx, my, 200 + i * 130, 400, btnW, btnW)) {
                    GS.stage41PlayerSeq.push(colors[i]);
                    if (GS.stage41PlayerSeq.length === GS.stage41Sequence.length) {
                        if (GS.stage41PlayerSeq.join(',') === GS.stage41Sequence.join(',')) advanceStage();
                        else {
                            GS.stage41PlayerSeq = [];
                            showPopup('❌ Wrong sequence! Try again.', 1000);
                        }
                    }
                }
            }
        }
    }
    if (s === 45) {
        for (let i = 0; i < 4; i++) {
            if (isInRect(mx, my, 200 + i * 130, 350, 100, 60)) {
                if (GS.stage45Options[i].name === GS.stage45Color.name) advanceStage();
                else showPopup('❌ Wrong color!', 1000);
            }
        }
    }
    if (s === 46) {
        if (isInRect(mx, my, 400, 500, 140, 50)) {
            setupStage46();
            showPopup('🔄 Retrying rhythm...', 1000);
            return;
        }
        GS.stage46PlayerBeats.push(Date.now());
        if (GS.stage46PlayerBeats.length >= 4) {
            let good = true;
            for (let i = 0; i < 4; i++) {
                const diff = Math.abs(GS.stage46PlayerBeats[i] - GS.stage46Beats[i]);
                if (diff > 300) {
                    good = false;
                    break;
                }
            }
            if (good) advanceStage();
            else {
                GS.stage46PlayerBeats = [];
                showPopup('❌ Off beat! Try again.', 1000);
            }
        }
    }
    if (s === 47) {
        for (const item of GS.stage47Items) {
            if (isInRect(mx, my, item.x, item.y, 80, 80)) {
                if (item.id === GS.stage47Odd) advanceStage();
                else showPopup('❌ Not the odd one!', 1000);
            }
        }
    }
    if (s === 49 && GS.stage49BossHP > 0) {
        GS.stage49BossHP -= 3;
        if (GS.stage49BossHP <= 0) {
            showPopup('⚔️ Boss defeated! LMY helped!', 2000);
            setTimeout(() => advanceStage(), 1500);
        }
    }
    if (s === 'e^π·i') {
        if (isInRect(mx, my, GS.infButtonPos.x, GS.infButtonPos.y, 100, 50)) {
            goToStage('-inf');
        }
    }
    if (s === 50 && !GS.won) {
        if (isInRect(mx, my, 300, 400, 150, 60)) {
            GS.retryCount++;
            goToStage(1);
        }
        if (isInRect(mx, my, 500, 400, 150, 60)) {
            GS.won = true;
            showPopup('🎉 YOU WIN! 🎉', 5000);
        }
    }
}

function handleTextAnswer(val) {
    const s = GS.stage;
    if (s === 10 || s === 11) {
        if (parseInt(val) === GS.mathAnswer) advanceStage();
        else { showPopup('❌ Wrong!', 1000); incrementFails(); }
    }
    if (s === 25) {
        if (val.toLowerCase() === GS.chemAnswer.toLowerCase()) advanceStage();
        else { showPopup('❌ Wrong!', 1000); incrementFails(); }
    }
    if (s === 26) {
        if (val.toLowerCase() === GS.pyAnswer.toLowerCase()) advanceStage();
        else { showPopup('❌ Wrong! Back to stage 23...', 1500); goToStage(23); }
    }
    if (s === 42) {
        if (val === GS.stage42Word.split('').reverse().join('')) advanceStage();
        else { showPopup('❌ Wrong! Type it BACKWARDS!', 1500); }
    }
    if (s === 43) {
        const w = parseInt(val);
        if (w === GS.stage43Target) advanceStage();
        else { showPopup(`❌ Need exactly ${GS.stage43Target}g!`, 1500); }
    }
}

function isInRect(mx, my, x, y, w, h) {
    return mx > x - w / 2 && mx < x + w / 2 && my > y - h / 2 && my < y + h / 2;
}

function checkCircle() {
    if (GS.circlePoints.length < 8) return;
    let cx = 0, cy = 0;
    for (const p of GS.circlePoints) { cx += p.x; cy += p.y; }
    cx /= GS.circlePoints.length;
    cy /= GS.circlePoints.length;
    let avgR = 0;
    const dists = [];
    for (const p of GS.circlePoints) {
        const d = Math.hypot(p.x - cx, p.y - cy);
        dists.push(d);
        avgR += d;
    }
    avgR /= GS.circlePoints.length;
    if (avgR < 15) { showPopup('❌ Too small!', 1000); GS.circlePoints = []; return; }
    let dev = 0;
    for (const d of dists) dev += Math.abs(d - avgR);
    dev /= GS.circlePoints.length;
    const perfection = Math.max(0, 100 - (dev / avgR) * 100);
    GS.circleDone = true;
    if (perfection > 50 && perfection < 95) {
        showPopup(`⭕ ${perfection.toFixed(0)}% - Pass!`, 1500);
        if (Math.random() < 1 / 3) goToStage('19,99');
        else advanceStage();
    } else if (perfection >= 95) {
        showPopup(`😮 ${perfection.toFixed(0)}% - Too perfect! Suspicious!`, 2000);
        GS.circlePoints = [];
        GS.circleDone = false;
    } else {
        showPopup(`❌ ${perfection.toFixed(0)}% - Not good enough!`, 1500);
        GS.circlePoints = [];
        GS.circleDone = false;
    }
}

// ==================== RENDER LOOP ====================
function render() {
    ctx.clearRect(0, 0, 800, 600);
    const s = GS.stage;

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 800, 600);

    if (s >= 1 && s <= 5) renderStage1_5();
    else if (s === 6) renderStage6();
    else if (s === 7) renderStage7();
    else if (s === 8) renderStage8();
    else if (s === 9) renderStage9();
    else if (s === 10 || s === 11) renderStage10_11();
    else if (s === 12) renderStage12();
    else if (s >= 13 && s <= 17) renderPlatformer();
    else if (s === 18) renderStage18();
    else if (s === '!?') renderStageExcl();
    else if (s === ';P') renderStageSmiley();
    else if (s === 19) renderStage19();
    else if (s === '19,99') renderStage19_99();
    else if (s === 20) renderStage20();
    else if (s === 21) renderStage21();
    else if (s === 22) renderStage22();
    else if (s === 23) renderStage23();
    else if (s === 24) renderStage24();
    else if (s === 25) renderStage25();
    else if (s === 26) renderStage26();
    else if (s === 27) renderStage27();
    else if (s === '>):(') renderStageAngry();
    else if (s === 28) renderMaze();
    else if (s === 29) renderMaze2();
    else if (s === 30) renderStage30();
    else if (s === 31) renderStage1_5();
    else if (s === 32) renderStage32();
    else if (s === 33) renderStage33();
    else if (s === 34) renderStage34();
    else if (s === 35) renderStage35();
    else if (s === 'L') renderStageL();
    else if (s === 'NO!') renderStageNO();
    else if (s === 36) renderStage36();
    else if (s === 37) renderStage37();
    else if (s === 38) renderStage38();
    else if (s === 39) renderStage39();
    else if (s === 40) renderStage40();
    else if (s === 41) renderStage41();
    else if (s === 42) renderStage42();
    else if (s === 43) renderStage43();
    else if (s === 44) renderStage44();
    else if (s === 45) renderStage45();
    else if (s === 46) renderStage46();
    else if (s === 47) renderStage47();
    else if (s === 48) renderStage48();
    else if (s === 49) renderStage49();
    else if (s === '49.5') renderStage49_5();
    else if (s === "e^π·i") renderStageEpi();
    else if (s === '-inf') renderStageNegInf();
    else if (s === 50) renderStage50();
}

function renderStage1_5() {
    const s = GS.stage;
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    const label = GS.inReplay ? `Stage ${s}` : (s === 31 ? 'Stage 31 (Wait...)' : `Stage ${s}: I'm not a robot`);
    ctx.fillText(label, 400, 120);
    ctx.font = '14px "Segoe UI"';
    ctx.fillText('Click the checkbox', 400, 160);
    ctx.textAlign = 'start';

    let bx = 400, by = 300;
    if (s === 3) {
        GS.stageFloatOffset = 300 + Math.sin(Date.now() / 500) * 40;
        by = GS.stageFloatOffset;
    }
    if (s === 4) {
        if (Date.now() - GS.teleportTimer > 700) {
            GS.stage4Pos = { x: randInt(80, 720), y: randInt(80, 520) };
            GS.teleportTimer = Date.now();
        }
        bx = GS.stage4Pos.x;
        by = GS.stage4Pos.y;
    }
    drawButton(bx, by, 220, 60, s === 5 ? `Click 5x: ${GS.stage5Clicks}/5` : '✅ I\'m not a robot');
    if (s === 5) {
        ctx.fillStyle = '#ff0';
        ctx.textAlign = 'center';
        const rem = Math.max(0, 1.2 - (Date.now() - GS.stage5Timer) / 1000);
        ctx.fillText(`Time: ${rem.toFixed(1)}s`, 400, 380);
        ctx.textAlign = 'start';
    }
}

function renderStage6() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 6: Click 3 times', 400, 80);
    ctx.fillText(`Clicks: ${GS.stage6Clicks}/3`, 400, 120);
    ctx.textAlign = 'start';
    drawButton(GS.stage6Pos.x, GS.stage6Pos.y, 180, 55, 'Click me', '#ff6b6b');
}

function renderStage7() {
    const rem = 5 - (Date.now() - GS.stage7Timer) / 1000;
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 7: DO NOT MOVE!', 400, 150);
    ctx.fillText(`Remaining: ${Math.max(0, rem).toFixed(1)}s`, 400, 220);
    ctx.textAlign = 'start';
    if (rem <= 0) advanceStage();
}

function renderStage8() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 8: Type the letters', 400, 60);
    ctx.textAlign = 'start';
    for (let i = 0; i < GS.stage8Letters.length; i++) {
        ctx.save();
        ctx.translate(280 + i * 55, 220 + Math.sin(Date.now() / 300 + i) * 8);
        ctx.rotate(Math.sin(Date.now() / 400 + i) * 0.15);
        ctx.font = 'bold 38px "Comic Sans MS"';
        ctx.fillStyle = `hsl(${i * 50}, 80%, 60%)`;
        ctx.fillText(GS.stage8Letters[i], 0, 0);
        ctx.restore();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(`Input: ${GS.stage8Input}`, 400, 350);
    ctx.textAlign = 'start';
}

function renderStage9() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 9: Write EXACTLY:', 400, 80);
    ctx.font = '18px monospace';
    ctx.fillText("I'm not a ROBOt, r3aly, trust me", 400, 180);
    ctx.fillStyle = '#ff0';
    ctx.fillText(`Your input: ${GS.stage9Input || ''}`, 400, 280);
    if (GS.stage9Failed) {
        ctx.fillStyle = '#f00';
        ctx.fillText('WRONG! Going back to stage 8...', 400, 360);
    }
    ctx.fillStyle = '#aaa';
    ctx.font = '14px "Segoe UI"';
    ctx.fillText('(Press Enter to submit)', 400, 420);
    ctx.textAlign = 'start';
}

function renderStage10_11() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(`Stage ${GS.stage}: Math`, 400, 100);
    ctx.font = '36px monospace';
    ctx.fillText(`${GS.mathA} ${GS.mathOp} ${GS.mathB} = ?`, 400, 250);
    ctx.font = '16px "Segoe UI"';
    ctx.fillText('Press Enter to type answer', 400, 350);
    ctx.textAlign = 'start';
}

function renderStage12() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.stage12PX, 450, 40, 40);
    ctx.fillStyle = '#666';
    ctx.fillRect(GS.stage12PX + 35, 460, 25, 10);
    GS.stage12Enemies.forEach(e => {
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(e.x, 450, 35, 35);
        e.x -= 1.5;
    });
    GS.stage12Bullets.forEach(b => {
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
        ctx.fill();
        b.x += 8;
    });
    GS.stage12Bullets = GS.stage12Bullets.filter(b => b.x < 850);
    for (let b = GS.stage12Bullets.length - 1; b >= 0; b--) {
        for (let e = GS.stage12Enemies.length - 1; e >= 0; e--) {
            if (Math.abs(GS.stage12Bullets[b].x - GS.stage12Enemies[e].x) < 25 && GS.stage12Bullets[b].y > 450) {
                GS.stage12Enemies.splice(e, 1);
                GS.stage12Bullets.splice(b, 1);
                break;
            }
        }
    }
    GS.stage12Enemies = GS.stage12Enemies.filter(e => e.x > -50);
    if (GS.stage12Enemies.length === 0 && GS.stage12Spawned < 5) {
        GS.stage12Enemies.push({ x: 800, y: 450 });
        GS.stage12Spawned++;
    }
    if (GS.stage12Enemies.length === 0 && GS.stage12Spawned >= 5) advanceStage();
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Click to shoot!', 400, 50);
    ctx.textAlign = 'start';
}

function renderPlatformer() {
    const s = GS.stage;
    GS.platforms.forEach(p => {
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(p.x, p.y, p.w, p.h);
    });
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    ctx.fillStyle = '#2ed573';
    ctx.fillRect(730, 300, 50, 80);
    ctx.fillStyle = '#fff';
    ctx.font = '30px Arial';
    ctx.fillText('🚪', 738, 355);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(`Stage ${s}: Reach the door! (Arrow keys / WASD, Space to jump)`, 400, 80);
    ctx.textAlign = 'start';
    if (GS.player.x + 30 > 730 && GS.player.x < 780 &&
        GS.player.y + 30 > 300 && GS.player.y < 380) {
        advanceStage();
    }
}

function renderStage18() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 18: Choose wisely...', 400, 80);
    ctx.textAlign = 'start';
    const colors = ['#2ed573', '#ff4757', '#ffa502'];
    for (let i = 0; i < 3; i++) {
        drawButton(GS.stage18Btns[i].x, GS.stage18Btns[i].y, 140, 60, GS.stage18Btns[i].label, colors[i]);
    }
}

function renderStageExcl() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(200, GS.player.y, 35, 35);
    GS.exclSpikes.forEach(s => {
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - 15, s.y + 30);
        ctx.lineTo(s.x + 15, s.y + 30);
        ctx.fill();
        s.x -= 4;
    });
    if (Math.random() < 0.03) GS.exclSpikes.push({ x: 800, y: 480 + Math.random() * 80 });
    GS.exclSpikes = GS.exclSpikes.filter(s => s.x > -30);
    const elapsed = (Date.now() - GS.exclStart) / 1000;
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(`Survive: ${Math.max(0, 10 - elapsed).toFixed(1)}s (Space to jump)`, 400, 550);
    ctx.textAlign = 'start';
    if (elapsed >= 10) advanceStage();
    for (const s of GS.exclSpikes) {
        if (Math.abs(s.x - 215) < 25 && Math.abs(GS.player.y - 490) < 40) goToStage(';P');
    }
}

function renderStageSmiley() {
    ctx.fillStyle = '#fff';
    ctx.font = '50px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(';P 🔊', 400, 300);
    ctx.textAlign = 'start';
    if (Date.now() - GS.smileyStart > 5000) goToStage(18);
}

function renderStage19() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 19: Draw a circle (click & drag)', 400, 40);
    ctx.textAlign = 'start';
    if (GS.circlePoints.length > 1) {
        ctx.strokeStyle = '#4a9eff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(GS.circlePoints[0].x, GS.circlePoints[0].y);
        for (let i = 1; i < GS.circlePoints.length; i++) ctx.lineTo(GS.circlePoints[i].x, GS.circlePoints[i].y);
        ctx.stroke();
    }
}

function renderStage19_99() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 19,99: 1/10 chance each try', 400, 200);
    ctx.fillText(`Attempts: ${GS.stage1999Attempts}`, 400, 260);
    ctx.textAlign = 'start';
    if (GS.stage1999Attempts > 0 && Math.random() < 0.1) advanceStage();
}

function renderStage20() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 20: Click the square with the cat', 400, 35);
    ctx.textAlign = 'start';
    const gs = 100;
    for (let i = 0; i < 16; i++) {
        const gx = 200 + (i % 4) * gs;
        const gy = 100 + Math.floor(i / 4) * gs;
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(gx, gy, gs, gs);
        if (i === GS.catSquare) {
            ctx.fillStyle = '#ffa502';
            ctx.fillRect(gx + 5, gy + 5, 90, 90);
            ctx.fillStyle = '#000';
            ctx.font = '45px Arial';
            ctx.fillText('🐱', gx + 20, gy + 65);
        }
    }
}

function renderStage21() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 21: See which number is', 400, 70);
    ctx.font = '7px "Segoe UI"';
    ctx.fillText('missing', 400, 82);
    ctx.font = '44px "Segoe UI"';
    ctx.fillText('(there)', 400, 145);
    ctx.font = '28px monospace';
    ctx.fillText(GS.stage21Nums.join(' '), 400, 250);
    ctx.font = '16px "Segoe UI"';
    ctx.fillText(`Your answer: ${GS.stage21Answer || '?'}`, 400, 340);
    ctx.textAlign = 'start';
}

function renderStage22() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 22: Which cup is empty?', 400, 100);
    ctx.textAlign = 'start';
    for (let i = 0; i < 3; i++) {
        const cx = 200 + i * 200;
        ctx.fillStyle = '#fff';
        ctx.font = '60px Arial';
        ctx.fillText(i === GS.emptyCup ? '🍵' : '☕', cx + 20, 350);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(cx, 240, 100, 130);
    }
}

function renderStage23() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 23: Where is this?', 400, 50);
    ctx.font = '80px Arial';
    ctx.fillText('🗽', 400, 180);
    ctx.font = '16px "Segoe UI"';
    const opts = ['A) Paris', 'B) New York', 'C) Tokyo', 'D) London'];
    for (let i = 0; i < 4; i++) {
        drawButton(200 + i * 140, 340, 100, 30, opts[i], '#0f3460');
    }
    ctx.textAlign = 'start';
}

function renderStage24() {
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(200, 280, 400, 220);
    ctx.fillStyle = '#654321';
    ctx.fillRect(350, 350, 60, 150);
    GS.fireEmojis.forEach(f => {
        ctx.font = '45px Arial';
        ctx.fillText('🔥', f.x - 20, f.y + 15);
    });
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 24: Click the fires!', 400, 40);
    ctx.textAlign = 'start';
}

function renderStage25() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 25: Chemistry', 400, 80);
    ctx.fillText(GS.chemQuestion, 400, 220);
    ctx.font = '16px "Segoe UI"';
    ctx.fillText('Press Enter to answer', 400, 320);
    ctx.textAlign = 'start';
}

function renderStage26() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 26: Python (HARD)', 400, 80);
    ctx.fillText(GS.pyQuestion, 400, 220);
    ctx.font = '16px "Segoe UI"';
    ctx.fillText('Press Enter to answer (fail→stage 23)', 400, 320);
    ctx.textAlign = 'start';
}

function renderStage27() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 27: ...', 400, 60);
    if (!GS.uwuClicked) {
        ctx.font = '50px "Segoe UI"';
        ctx.fillText('UwU', 400, 280);
        ctx.font = '14px "Segoe UI"';
        ctx.fillText('(Don\'t click it... just wait)', 400, 360);
    } else {
        ctx.fillStyle = '#f00';
        ctx.font = '50px "Segoe UI"';
        ctx.fillText('>_<', 400, 280);
    }
    ctx.textAlign = 'start';
    if (!GS.uwuClicked) {
        if (!GS._stage27Start) GS._stage27Start = Date.now();
        if (Date.now() - GS._stage27Start > 3000) advanceStage();
    }
}

function renderStageAngry() {
    ctx.fillStyle = '#f00';
    ctx.font = '50px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('>:(', 400, 300);
    ctx.fillText('Wait 3s...', 400, 380);
    ctx.textAlign = 'start';
}

function renderMaze() {
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 28: Reach the green square (Arrow keys)', 400, 20);
    ctx.textAlign = 'start';
    ctx.fillStyle = '#fff';
    ctx.fillRect(780, 530, 20, 20);
    ctx.fillStyle = '#2ed573';
    ctx.fillRect(760, 550, 40, 40);
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.mazeX, GS.mazeY, 20, 20);
    GS.mazeWalls.forEach(w => {
        ctx.fillStyle = '#e94560';
        ctx.fillRect(w.x, w.y, w.w, w.h);
    });
    if (GS.mazeX > 750 && GS.mazeY > 540) advanceStage();
}

function renderMaze2() {
    renderMaze();
    const elapsed = (Date.now() - GS.maze2Start) / 1000;
    if (elapsed >= 10) advanceStage();
    if (GS.mazeX > 750 && GS.mazeY > 540 && elapsed < 10) {
        GS.maze2Beat = true;
        showPopup('😈 Too fast! Restarting maze...', 1500);
        goToStage(28);
    }
}

function renderStage30() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 30: Memory - Match the pairs!', 400, 40);
    ctx.textAlign = 'start';
    GS.stage30Cards.forEach(card => {
        if (card.matched) {
            ctx.fillStyle = '#2ed573';
            ctx.fillRect(card.x - 50, card.y - 50, 100, 100);
            ctx.fillStyle = '#000';
            ctx.font = '40px Arial';
            ctx.fillText(card.emoji, card.x - 20, card.y + 15);
        } else if (card.flipped) {
            ctx.fillStyle = '#ffa502';
            ctx.fillRect(card.x - 50, card.y - 50, 100, 100);
            ctx.fillStyle = '#000';
            ctx.font = '40px Arial';
            ctx.fillText(card.emoji, card.x - 20, card.y + 15);
        } else {
            ctx.fillStyle = '#0f3460';
            ctx.fillRect(card.x - 50, card.y - 50, 100, 100);
            ctx.fillStyle = '#fff';
            ctx.font = '30px Arial';
            ctx.fillText('?', card.x - 10, card.y + 10);
        }
    });
}

function renderStage32() {
    const elapsed = (Date.now() - GS.stage32Timer) / 1000;
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 32: Dodge the comets! (Arrow keys)', 400, 30);
    ctx.fillText(`Survive: ${Math.max(0, 12 - elapsed).toFixed(1)}s`, 400, 60);
    ctx.textAlign = 'start';
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 35, 35);
    if (Math.random() < 0.05) GS.stage32Comets.push({ x: randInt(0, 780), y: -30, vy: randFloat(2, 5) });
    GS.stage32Comets.forEach(c => {
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 15, 0, Math.PI * 2);
        ctx.fill();
        c.y += c.vy;
        if (Math.abs(c.x - GS.player.x) < 30 && Math.abs(c.y - GS.player.y) < 30) {
            GS.stage32Comets = [];
            showPopup('💥 Hit! Restarting...', 1000);
        }
    });
    GS.stage32Comets = GS.stage32Comets.filter(c => c.y < 650);
    if (elapsed >= 12) advanceStage();
}

function renderStage33() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 33: Hold mouse button for exactly 1.33s', 400, 150);
    ctx.fillText('(±0.2s allowed)', 400, 190);
    if (GS.stage33HoldStart > 0 && GS.mouseDown) {
        const held = (Date.now() - GS.stage33HoldStart) / 1000;
        ctx.fillText(`Holding: ${held.toFixed(2)}s`, 400, 280);
    }
    ctx.textAlign = 'start';
}

function renderStage34() {
    if (!GS.stage34Done) {
        GS.stage34PlatformY -= 0.4;
        if (GS.stage34PlatformY <= 50) {
            GS.stage34PlatformY = 50;
            GS.stage34Done = true;
            setTimeout(() => advanceStage(), 1000);
        }
    }
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(300, GS.stage34PlatformY, 200, 20);
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(380, GS.stage34PlatformY - 30, 40, 30);
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 34: Break ☕', 400, 30);
    ctx.textAlign = 'start';
}

function renderStage35() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    ctx.fillStyle = '#f00';
    ctx.beginPath();
    ctx.arc(GS.stage35RedDot.x, GS.stage35RedDot.y, 15, 0, Math.PI * 2);
    ctx.fill();
    GS.stage35LX.forEach(l => {
        ctx.fillStyle = '#ff0';
        ctx.font = '24px Arial';
        ctx.fillText('L', l.x, l.y);
    });
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 35: Touch the RED dot (Fly with WASD, avoid L)', 400, 25);
    ctx.textAlign = 'start';
}

function renderStageL() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    ctx.fillStyle = '#f00';
    ctx.font = '60px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('NO!', GS.noTextPos.x, GS.noTextPos.y);
    ctx.fillStyle = '#0f0';
    ctx.font = '12px Arial';
    ctx.fillText('YES.', GS.yesTextPos.x, GS.yesTextPos.y);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage L: Fly with WASD / Arrow Keys', 400, 25);
    ctx.fillText('Touch the tiny "YES." (bottom right) to continue', 400, 50);
    ctx.textAlign = 'start';
}

function renderStageNO() {
    const waited = (Date.now() - GS.stageNoStart) / 1000;
    ctx.fillStyle = '#fff';
    ctx.font = '24px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage NO!: Wait 10 minutes...', 400, 200);
    ctx.fillText(`Time elapsed: ${Math.floor(waited)}s / 600s`, 400, 260);
    ctx.font = '14px "Segoe UI"';
    ctx.fillText('(Yes, really. Or reload the page...)', 400, 320);
    ctx.textAlign = 'start';
    if (waited >= 600) {
        unlockAchievement('waited');
        goToStage(50);
    }
}

function renderStage36() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x - 15, GS.player.y - 15, 30, 30);
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(350, GS.stage36BossY - 30, 100, 60);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('NotLMY', 400, GS.stage36BossY - 50);
    ctx.fillText(`HP: ${GS.stage36BossHP}`, 400, GS.stage36BossY + 50);
    ctx.fillText('Click to attack! Dodge the bullets (Arrow keys)', 400, 550);
    ctx.textAlign = 'start';
    if (Math.random() < 0.02) {
        GS.stage36BossBullets.push({ x: 400, y: GS.stage36BossY + 30, vx: randFloat(-3, 3), vy: 3 });
    }
    GS.stage36BossBullets.forEach(b => {
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
        ctx.fill();
        b.x += b.vx;
        b.y += b.vy;
        if (GS.stage36Invuln <= 0 && Math.abs(b.x - GS.player.x) < 25 && Math.abs(b.y - GS.player.y) < 25) {
            GS.stage36PlayerHP--;
            GS.stage36Invuln = 60;
            if (GS.stage36PlayerHP <= 0) {
                showPopup('💀 Defeated! Retrying...', 2000);
                setupStage36();
            }
        }
    });
    GS.stage36BossBullets = GS.stage36BossBullets.filter(b => b.y < 650 && b.y > -50 && b.x > -50 && b.x < 850);
    if (GS.stage36Invuln > 0) GS.stage36Invuln--;
    ctx.fillStyle = '#fff';
    ctx.fillText(`HP: ${'❤️'.repeat(GS.stage36PlayerHP)}`, 10, 580);
}

function renderStage37() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x - 15, GS.player.y - 15, 30, 30);
    if (!GS.swordGrabbed) {
        ctx.fillStyle = '#ccc';
        ctx.fillRect(380, 510, 40, 8);
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(395, 495, 10, 20);
        ctx.fillStyle = '#fff';
        ctx.font = '18px "Segoe UI"';
        ctx.textAlign = 'center';
        ctx.fillText('Stage 37: Grab the sword! (Click it)', 400, 40);
        ctx.textAlign = 'start';
    } else {
        ctx.fillStyle = '#fff';
        ctx.font = '18px "Segoe UI"';
        ctx.textAlign = 'center';
        ctx.fillText('🗡️ Sword grabbed!', 400, 300);
        ctx.textAlign = 'start';
    }
}

function renderStage38() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    GS.stage38Enemies.forEach(e => {
        if (e.alive) {
            ctx.fillStyle = '#ff4757';
            ctx.fillRect(e.x, e.y, 30, 30);
        }
    });
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 38: Click all 20 enemies! (Cannot jump)', 400, 30);
    ctx.fillText(`Killed: ${GS.stage38Killed}/20`, 400, 560);
    ctx.textAlign = 'start';
}

function renderStage39() {
    // Render blocks with camera offset
    GS.stage39Blocks.forEach(b => {
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(b.x, b.y - GS.stage39CamY, b.w, b.h);
    });
    // Player at world y position
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.stage39Y - GS.stage39CamY, 30, 30);
    // Goal indicator
    ctx.fillStyle = '#2ed573';
    ctx.fillRect(350, -200 - GS.stage39CamY, 100, 30);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 39: Climb the tower! (Double Jump with Space)', 400, 560);
    ctx.textAlign = 'start';
    // Tiny skip button (troll)
    ctx.fillStyle = '#333';
    ctx.fillRect(740, 8, 50, 20);
    ctx.fillStyle = '#aaa';
    ctx.font = '10px Arial';
    ctx.fillText('skip?', 745, 23);
    // Win condition: player world y reaches the top
    if (GS.stage39Y < -180) advanceStage();
}

function renderStage40() {
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 40: Guide the cat to the red zone (Mouse)', 400, 25);
    ctx.textAlign = 'start';
    ctx.fillStyle = 'rgba(255,0,0,0.3)';
    ctx.fillRect(600, 380, 150, 150);
    ctx.fillStyle = '#f00';
    ctx.font = '14px Arial';
    ctx.fillText('🎯 ZONE', 630, 470);
    GS.stage40Obs.forEach(o => {
        ctx.fillStyle = '#666';
        ctx.fillRect(o.x, o.y, o.w, o.h);
    });
    const dx = GS.mouseX - GS.stage40CatX;
    const dy = GS.mouseY - GS.stage40CatY;
    const dist = Math.hypot(dx, dy);
    if (dist > 5) {
        GS.stage40CatX += (dx / dist) * 3;
        GS.stage40CatY += (dy / dist) * 3;
    }
    GS.stage40Obs.forEach(o => {
        if (GS.stage40CatX > o.x - 20 && GS.stage40CatX < o.x + o.w + 20 &&
            GS.stage40CatY > o.y - 20 && GS.stage40CatY < o.y + o.h + 20) {
            GS.stage40CatX = 400;
            GS.stage40CatY = 300;
        }
    });
    ctx.fillStyle = '#ffa502';
    ctx.beginPath();
    ctx.arc(GS.stage40CatX, GS.stage40CatY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.font = '20px Arial';
    ctx.fillText('🐱', GS.stage40CatX - 15, GS.stage40CatY + 8);
    if (GS.stage40CatX > 600 && GS.stage40CatX < 750 && GS.stage40CatY > 380 && GS.stage40CatY < 530) {
        GS.stage40ZoneTimer += 1 / 60;
        if (GS.stage40ZoneTimer > 1.5) advanceStage();
    } else {
        GS.stage40ZoneTimer = 0;
    }
}

function renderStage41() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 41: Simon Says - Repeat the sequence!', 400, 30);
    ctx.textAlign = 'start';
    const colors = ['🔴', '🔵', '🟢', '🟡'];
    if (GS.stage41Showing) {
        ctx.fillText('Watch: ' + GS.stage41Sequence.join(' '), 400, 150);
    } else {
        ctx.fillText('Your turn! Click:', 400, 150);
        ctx.fillText(GS.stage41PlayerSeq.join(' ') + ' _'.repeat(GS.stage41Sequence.length - GS.stage41PlayerSeq.length), 400, 200);
    }
    for (let i = 0; i < 4; i++) {
        drawButton(200 + i * 130, 380, 80, 80, colors[i], '#0f3460');
    }
    drawButton(400, 530, 140, 50, '🔄 Retry', '#ffa502');
}

function renderStage42() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 42: Type this word BACKWARDS:', 400, 80);
    ctx.fillText(GS.stage42Word, 400, 180);
    ctx.fillText(`Your input: ${GS.stage42Input || ''}`, 400, 280);
    ctx.font = '14px "Segoe UI"';
    ctx.fillText('Press Enter to submit', 400, 350);
    ctx.textAlign = 'start';
}

function renderStage43() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 43: Balance the scale', 400, 80);
    ctx.fillText(`Target: ${GS.stage43Target}g`, 400, 180);
    ctx.fillText('Press Enter to type your answer', 400, 280);
    ctx.textAlign = 'start';
}

function renderStage44() {
    const elapsed = (Date.now() - GS.stage44Timer) / 1000;
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 44: Avoid the moving walls! (Arrow keys)', 400, 25);
    ctx.fillText(`Survive: ${Math.max(0, 10 - elapsed).toFixed(1)}s`, 400, 55);
    ctx.textAlign = 'start';
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    if (Math.random() < 0.03) {
        const side = Math.random() < 0.5;
        GS.stage44Walls.push({
            x: side ? 0 : 800,
            y: randInt(50, 500),
            vx: side ? 3 : -3,
            w: 25,
            h: 80,
        });
    }
    GS.stage44Walls.forEach(w => {
        ctx.fillStyle = '#e94560';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        w.x += w.vx;
        if (Math.abs(w.x - GS.player.x) < 30 && Math.abs(w.y - GS.player.y) < 60) {
            GS.stage44Walls = [];
            GS.stage44Timer = Date.now();
            showPopup('💥 Hit! Restarting...', 1000);
        }
    });
    GS.stage44Walls = GS.stage44Walls.filter(w => w.x > -50 && w.x < 850);
    if (elapsed >= 10) advanceStage();
}

function renderStage45() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 45: Click the correct color name', 400, 60);
    ctx.fillText(`Find: ${GS.stage45Color.name}`, 400, 150);
    ctx.textAlign = 'start';
    for (let i = 0; i < 4; i++) {
        drawButton(200 + i * 130, 370, 100, 50, GS.stage45Options[i].name, '#0f3460');
    }
}

function renderStage46() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 46: Tap to the rhythm! (4 taps)', 400, 40);
    ctx.fillText(`Taps: ${GS.stage46PlayerBeats.length}/4`, 400, 80);
    ctx.textAlign = 'start';

    const now = Date.now();
    for (let i = 0; i < 4; i++) {
        const timeLeft = GS.stage46Beats[i] - now;
        if (timeLeft > -500 && i >= GS.stage46PlayerBeats.length) {
            ctx.fillText(`Beat ${i+1}: ${timeLeft > 0 ? (timeLeft/1000).toFixed(1)+'s' : 'NOW!'}`, 400, 140 + i * 40);
        }
    }

    drawButton(400, 500, 140, 50, '🔄 Retry', '#ffa502');
}

function renderStage47() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 47: Find the odd one out!', 400, 40);
    ctx.textAlign = 'start';
    GS.stage47Items.forEach(item => {
        ctx.fillStyle = '#0f3460';
        ctx.fillRect(item.x - 35, item.y - 35, 70, 70);
        ctx.fillStyle = '#fff';
        ctx.font = '30px Arial';
        ctx.fillText(item.item, item.x - 15, item.y + 10);
    });
}

function renderStage48() {
    const elapsed = (Date.now() - (GS._stage48Start || Date.now())) / 1000;
    if (!GS._stage48Start) GS._stage48Start = Date.now();
    ctx.fillStyle = '#fff';
    ctx.font = '30px "Segoe UI"';
    ctx.textAlign = 'center';
    if (elapsed < 0.8) {
        ctx.fillText('Heaven?', 400, 300);
    }
    ctx.textAlign = 'start';
    if (elapsed > 1) goToStage(49);
}

function renderStage49() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x - 15, GS.player.y - 15, 30, 30);
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(350, 100, 100, 60);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Final Boss', 400, 60);
    ctx.fillText(`HP: ${GS.stage49BossHP}`, 400, 180);
    ctx.fillText('LMY is helping! Click to attack', 400, 550);
    ctx.textAlign = 'start';
    if (Math.random() < 0.015) {
        GS.stage49BossBullets.push({ x: 400, y: 160, vx: randFloat(-2, 2), vy: 3 });
    }
    if (Math.random() < 0.01) GS.stage49LMYShield = 90;
    GS.stage49BossBullets.forEach(b => {
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
        ctx.fill();
        b.x += b.vx;
        b.y += b.vy;
        if (GS.stage49LMYShield > 0) {
            if (Math.abs(b.x - GS.player.x) < 60 && Math.abs(b.y - GS.player.y) < 60) {
                b.y = -50;
            }
        } else if (GS.stage49Invuln <= 0 && Math.abs(b.x - GS.player.x) < 25 && Math.abs(b.y - GS.player.y) < 25) {
            GS.stage49PlayerHP--;
            GS.stage49Invuln = 45;
            if (GS.stage49PlayerHP <= 0) {
                showPopup('💀 LMY revives you!', 1500);
                GS.stage49PlayerHP = 3;
            }
        }
    });
    GS.stage49BossBullets = GS.stage49BossBullets.filter(b => b.y < 650 && b.y > -50);
    if (GS.stage49Invuln > 0) GS.stage49Invuln--;
    if (GS.stage49LMYShield > 0) {
        GS.stage49LMYShield--;
        ctx.strokeStyle = '#f5c518';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(GS.player.x, GS.player.y, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f5c518';
        ctx.font = '14px "Segoe UI"';
        ctx.fillText('🛡️ LMY', GS.player.x + 45, GS.player.y);
    }
    ctx.fillStyle = '#fff';
    ctx.fillText(`HP: ${'❤️'.repeat(GS.stage49PlayerHP)}`, 10, 580);
}

function renderStage49_5() {
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(GS.player.x, GS.player.y, 30, 30);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(GS.doorPos.x, GS.doorPos.y - 60, 40, 80);
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(GS.doorPos.x + 5, GS.doorPos.y - 55, 10, 5);
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage 49.5: Enter the door (Arrow keys)', 400, 30);
    ctx.textAlign = 'start';
    if (GS.player.x > GS.doorPos.x - 20 && GS.player.y > GS.doorPos.y - 60) goToStage("e^π·i");
}

function renderStageEpi() {
    ctx.fillStyle = '#fff';
    ctx.font = '22px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Stage e^π·i', 400, 150);
    ctx.fillText('e^(π·i) = -1', 400, 220);
    ctx.textAlign = 'start';
    GS.infButtonPos = { x: 350, y: 320 };
    drawButton(GS.infButtonPos.x, GS.infButtonPos.y, 120, 50, '-inf', '#e94560');
}

function renderStageNegInf() {
    GS.infFloat += 0.5;
    GS.infCutscene += 1 / 60;
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(380, 500 - GS.infFloat, 40, 40);
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('Floating to -inf...', 400, 200);
    ctx.textAlign = 'start';
    if (GS.infCutscene > 5) goToStage(50);
}

function renderStage50() {
    ctx.fillStyle = '#fff';
    ctx.font = '28px "Segoe UI"';
    ctx.textAlign = 'center';
    if (GS.won) {
        ctx.fillText('🎉 YOU WIN! 🎉', 400, 200);
        ctx.fillText(`Total Retries: ${GS.retryCount}`, 400, 300);
        ctx.fillText(`Total Fails: ${GS.failCount}`, 400, 350);
    } else {
        ctx.fillText('Stage 50: The End', 400, 150);
        ctx.fillText('What will you do?', 400, 250);
        drawButton(300, 420, 150, 60, '🔄 Retry', '#ff4757');
        drawButton(500, 420, 150, 60, '🏆 Win', '#2ed573');
    }
    ctx.textAlign = 'start';
}

function drawButton(x, y, w, h, text, color = '#e94560') {
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
    ctx.textAlign = 'start';
}

// ==================== PHYSICS UPDATE ====================
function updatePhysics() {
    const s = GS.stage;
    const isPlatformer = (s >= 13 && s <= 17) || s === 28 || s === 29 || s === 39 || s === 49 || s === '49.5' || s === 35 || s === 'L';
    const isFlying = s === 35 || s === 'L';

    if (isPlatformer || s === 32 || s === 44) {
        if (!isFlying) {
            GS.player.vy += 0.6;
            GS.player.y += GS.player.vy;
        }
        const speed = (s === 39) ? 5 : (isFlying ? 5 : 4);
        if (GS.keys['ArrowLeft'] || GS.keys['a'] || GS.keys['A']) GS.player.x -= speed;
        if (GS.keys['ArrowRight'] || GS.keys['d'] || GS.keys['D']) GS.player.x += speed;
        if (isFlying) {
            if (GS.keys['ArrowUp'] || GS.keys['w'] || GS.keys['W']) GS.player.y -= speed;
            if (GS.keys['ArrowDown'] || GS.keys['s'] || GS.keys['S']) GS.player.y += speed;
            GS.player.x = Math.max(10, Math.min(770, GS.player.x));
            GS.player.y = Math.max(10, Math.min(570, GS.player.y));
        }
        if (!isFlying && (GS.keys[' '] || GS.keys['Space'] || GS.keys['ArrowUp'] || GS.keys['w'] || GS.keys['W'])) {
            if (GS.player.onGround && s !== 38 && s !== 39) {
                GS.player.vy = -10;
                GS.player.onGround = false;
            }
        }
        if (!isFlying && GS.platforms && GS.platforms.length > 0) {
            GS.player.onGround = false;
            for (const p of GS.platforms) {
                if (GS.player.x + 30 > p.x && GS.player.x < p.x + p.w &&
                    GS.player.y + 30 > p.y && GS.player.y + 30 < p.y + p.h + 10 && GS.player.vy >= 0) {
                    GS.player.y = p.y - 30;
                    GS.player.vy = 0;
                    GS.player.onGround = true;
                }
            }
        }
        if (s === 39) {
            GS.player.onGround = false;
            for (const b of GS.stage39Blocks) {
                if (GS.player.x + 30 > b.x && GS.player.x < b.x + b.w &&
                    GS.stage39Y + 30 > b.y && GS.stage39Y + 30 < b.y + b.h + 10 && GS.player.vy >= 0) {
                    GS.stage39Y = b.y - 30;
                    GS.player.vy = 0;
                    GS.player.onGround = true;
                    GS.stage39JumpsLeft = 2;
                }
            }
            if (GS.stage39Y > 570) {
                GS.stage39Y = 500;
                GS.player.vy = 0;
                GS.player.onGround = true;
                GS.stage39JumpsLeft = 2;
            }
        }
        if (!isFlying && GS.player.y > 570) {
            GS.player.y = 500;
            GS.player.vy = 0;
            GS.player.onGround = true;
        }
        GS.player.x = Math.max(0, Math.min(770, GS.player.x));
    }
    if (s === 12) {
        if (GS.keys['ArrowLeft'] || GS.keys['a']) GS.stage12PX = Math.max(0, GS.stage12PX - 4);
        if (GS.keys['ArrowRight'] || GS.keys['d']) GS.stage12PX = Math.min(750, GS.stage12PX + 4);
    }
    if (s === 19 && GS.mouseDown && !GS.circleDone) {
        const last = GS.circlePoints[GS.circlePoints.length - 1];
        if (!last || Math.hypot(GS.mouseX - last.x, GS.mouseY - last.y) > 8) {
            GS.circlePoints.push({ x: GS.mouseX, y: GS.mouseY });
        }
    }
    if (s === '19,99' && GS.stage1999Attempts < 10) {
        GS.stage1999Attempts++;
        if (Math.random() < 0.1) advanceStage();
    }
    if (s === 28 || s === 29) {
        const ms = 3;
        let nx = GS.mazeX, ny = GS.mazeY;
        if (GS.keys['ArrowLeft'] || GS.keys['a']) nx -= ms;
        if (GS.keys['ArrowRight'] || GS.keys['d']) nx += ms;
        if (GS.keys['ArrowUp'] || GS.keys['w']) ny -= ms;
        if (GS.keys['ArrowDown'] || GS.keys['s']) ny += ms;
        let blocked = false;
        for (const w of GS.mazeWalls) {
            if (nx + 20 > w.x && nx < w.x + w.w && ny + 20 > w.y && ny < w.y + w.h) blocked = true;
        }
        if (!blocked && nx >= 0 && nx <= 780 && ny >= 0 && ny <= 580) {
            GS.mazeX = nx;
            GS.mazeY = ny;
        }
    }
    if (s === 39) {
        GS.stage39Y += GS.player.vy;
        GS.player.vy += 0.6;
        GS.stage39CamY = Math.max(0, 500 - GS.stage39Y);
    }
}

// ==================== GAME LOOP ====================
function gameLoop() {
    updatePhysics();
    render();
    checkAchievements();
    requestAnimationFrame(gameLoop);
}

// ==================== UI EVENT LISTENERS ====================
document.getElementById('btn-achievements').addEventListener('click', () => {
    const panel = document.getElementById('achievement-panel');
    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    if (panel.style.display === 'block') renderAchievements();
});

document.getElementById('btn-close-achievements').addEventListener('click', () => {
    document.getElementById('achievement-panel').style.display = 'none';
});

document.getElementById('btn-playtime').addEventListener('click', () => {
    const pt = GS.playTime + (Date.now() - GS.startTime) / 1000;
    const mins = Math.floor(pt / 60);
    const secs = Math.floor(pt % 60);
    showPopup(`⏱️ Playtime: ${mins}m ${secs}s (${Math.floor(pt)}s total)`, 3000);
});

document.getElementById('btn-save').addEventListener('click', () => saveGame('.LMYcaptcha'));
document.getElementById('btn-save-plus').addEventListener('click', () => saveGame('.LMYcaptchaPlus'));
document.getElementById('btn-load').addEventListener('click', loadGame);

// ==================== INIT ====================
GS._stage27Start = null;
GS._stage48Start = null;
initStage();
renderAchievements();
gameLoop();

console.log('LMYgames - The CAPTCHA ready!');
console.log('50 stages of CAPTCHA madness await...');