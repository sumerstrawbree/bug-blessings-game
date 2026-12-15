/* BLESS UP GOD GAME */

const GAME_TITLE = "BLESS UP GOD";
const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "blessUpGodGameHighScore";
const DIFFICULTY_DURATIONS = { easy: 90, medium: 60, hard: 45 };

const COLORS = {
  white: "#FFFFFF",
  black: "#111111",
  red: "#D62828",
  paleRed: "#FCE8E8",
  gray: "#666666",
  lightGray: "#EDEDED"
};

const characterFiles = [
  "assets/Organ.gif",
  "assets/Tambourine.gif"
];

const characterNames = [
  "PLAYER 1",
  "PLAYER 2"
];

const noteFiles = [
  "assets/16thNote.png",
  "assets/8thNote.png",
  "assets/QuarterNote.png",
  "assets/2QuarterNote.png"
];

const noteNames = [
  "16th Note",
  "8th Note",
  "Quarter Note",
  "Two Quarter Notes"
];

/* INTRO LOADING SCREEN */

let HomeFadeImage;
let introLoadingStartedAt = 0;

const INTRO_LOADING_DURATION = 2400;

/* AUDIO FILES */

const AUDIO_FILES = {
  home: "audio/HomeScreen.mp3",
  character: "audio/ChooseYourCharacter.mp3",
  menu: "audio/Difficulty_DirectionsScreen.mp3",
  gameplay: "audio/GamePlay.mp3",
  effect: "audio/Effect.mp3",
  coin: "audio/Coin.mp3"
};

let backgroundAudio = null;
let effectAudio = null;
let coinAudio = null;

let currentAudioKey = null;
let backgroundAudioPaused = false;
let audioUnlocked = false;
let audioUnlocking = false;

let BUGLogoImage;
let characterElements = [];
let noteImages = [];
let prayHandsImage;
let boulderImage;
let fallingBoulders = [];

let selectedCharacter = 0;
let selectedDifficulty = "easy";
let gameState = "introLoading";
let gameCanvas;

let player = {
  x: 200,
  y: 325,
  width: 100,
  height: 120,
  speed: 5
};

let fallingNotes = [];
let spawnInterval = 1050;
let noteSpeed = 2.5;
let nextSpawnAt = 0;
let nextBoulderAt = 0;

let score = 0;
let lives = STARTING_LIVES;
let highScore = 0;
let remainingTime = DIFFICULTY_DURATIONS.easy;
let lastTimerUpdate = 0;

/* COMBO SYSTEM */

let comboStreak = 0;
let floatingMessages = [];

/* MILESTONE TRACKING */

let milestonesShown = {
  25: false,
  50: false,
  75: false,
  100: false
};

let loadingStartedAt = 0;
let preparationStartedAt = 0;
let characterSelectionStartedAt = 0;
let difficultySelectionStartedAt = 0;
let pausedAt = 0;

const CHARACTER_SELECTION_DURATION = 10000;
const DIFFICULTY_SELECTION_DURATION = 5000;
const GET_READY_DURATION = 1000;
const COUNTDOWN_DURATION = 3000;
const GO_DURATION = 500;

let movingLeft = false;
let movingRight = false;
let touchTargetX = null;

let lastPointerActionTime = 0;
let gameOverReason = "";

/* PRELOAD */

function preload() {
  BUGLogoImage = loadImage("assets/BUGLogo.png");
  HomeFadeImage = loadImage("assets/HomeFade.png");
  prayHandsImage = loadImage("assets/PrayHands.png");
  boulderImage = loadImage("assets/Boulder.png");

  noteFiles.forEach((file) => {
    noteImages.push(loadImage(file));
  });
}

/* INITIALIZE GAME */

function setup() {
  gameCanvas = createCanvas(400, 400);

  gameCanvas.elt.setAttribute("tabindex", "0");

  gameCanvas.elt.addEventListener("pointerdown", () => {
    gameCanvas.elt.focus();
  });

  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  introLoadingStartedAt = millis();

  loadHighScore();
  setupAudio();

  createCharacterImages();

  window.addEventListener(
    "keydown",
    handleKeyboardDown,
    { passive: false }
  );

  window.addEventListener(
    "keyup",
    handleKeyboardUp,
    { passive: false }
  );

  window.addEventListener("resize", positionVisibleCharacters);
  window.addEventListener("scroll", positionVisibleCharacters);
}

/* CREATE CHARACTER GIF ELEMENTS */

function createCharacterImages() {
  characterElements = characterFiles.map((file) => {
    const img = document.createElement("img");

    img.src = file;
    img.alt = "Bless Up God Game character";
    img.draggable = false;
    img.decoding = "async";

    img.style.position = "absolute";
    img.style.pointerEvents = "none";
    img.style.zIndex = "10";
    img.style.objectFit = "contain";
    img.style.display = "block";
    img.style.visibility = "hidden";
    img.style.maxWidth = "none";
    img.style.maxHeight = "none";
    img.style.margin = "0";
    img.style.padding = "0";
    img.style.border = "0";

    document.body.appendChild(img);

    return img;
  });
}

/* AUDIO SETUP */

function setupAudio() {
  backgroundAudio = new Audio();
  backgroundAudio.loop = true;
  backgroundAudio.volume = 0.5;
  backgroundAudio.preload = "auto";
  backgroundAudio.playsInline = true;

  effectAudio = new Audio(AUDIO_FILES.effect);
  effectAudio.loop = false;
  effectAudio.volume = 0.8;
  effectAudio.preload = "auto";
  effectAudio.playsInline = true;

  coinAudio = new Audio(AUDIO_FILES.coin);
  coinAudio.loop = false;
  coinAudio.volume = 0.7;
  coinAudio.preload = "auto";
  coinAudio.playsInline = true;

  backgroundAudio.load();
  effectAudio.load();
  coinAudio.load();
}

/* MOBILE AUDIO UNLOCKING */

function unlockAudio() {
  if (audioUnlocked || audioUnlocking) {
    return;
  }

  audioUnlocking = true;

  const sounds = [effectAudio, coinAudio];

  Promise.all(
    sounds.map((audio) => unlockSoundEffect(audio))
  )
    .then((results) => {
      audioUnlocked = results.every(
        (result) => result === true
      );

      audioUnlocking = false;
    })
    .catch(() => {
      audioUnlocking = false;
    });
}

function unlockSoundEffect(audio) {
  return new Promise((resolve) => {
    if (!audio) {
      resolve(false);
      return;
    }

    const originalMuted = audio.muted;

    audio.muted = true;

    try {
      audio.currentTime = 0;
    } catch (error) {
      // The audio may not have loaded yet.
    }

    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          audio.pause();

          try {
            audio.currentTime = 0;
          } catch (error) {
            // The audio may not have loaded yet.
          }

          audio.muted = originalMuted;

          resolve(true);
        })
        .catch(() => {
          audio.muted = originalMuted;
          resolve(false);
        });
    } else {
      audio.pause();
      audio.muted = originalMuted;
      resolve(true);
    }
  });
}

/* BACKGROUND AUDIO CONTROL */

function getAudioForGameState() {
  if (gameState === "start") {
    return {
      key: "home",
      file: AUDIO_FILES.home
    };
  }

  if (gameState === "characterSelect") {
    return {
      key: "character",
      file: AUDIO_FILES.character
    };
  }

  if (
    gameState === "difficultySelect"
  ) {
    return {
      key: "menu",
      file: AUDIO_FILES.menu
    };
  }

  if (
    gameState === "playing" ||
    gameState === "paused"
  ) {
    return {
      key: "gameplay",
      file: AUDIO_FILES.gameplay
    };
  }

  return null;
}

function syncBackgroundAudio() {
  if (!backgroundAudio) {
    return;
  }

  if (gameState === "paused") {
    if (!backgroundAudio.paused) {
      backgroundAudio.pause();
      backgroundAudioPaused = true;
    }

    return;
  }

  const desiredAudio = getAudioForGameState();

  if (!desiredAudio) {
    if (currentAudioKey !== null) {
      backgroundAudio.pause();

      try {
        backgroundAudio.currentTime = 0;
      } catch (error) {
        // Audio may not have loaded yet.
      }

      currentAudioKey = null;
      backgroundAudioPaused = false;
    }

    return;
  }

  if (currentAudioKey !== desiredAudio.key) {
    backgroundAudio.pause();

    backgroundAudio.src = desiredAudio.file;
    backgroundAudio.loop = true;

    try {
      backgroundAudio.currentTime = 0;
    } catch (error) {
      // Audio may not have loaded yet.
    }

    currentAudioKey = desiredAudio.key;
    backgroundAudioPaused = false;
  }

  if (
    backgroundAudio.paused ||
    backgroundAudioPaused
  ) {
    const playPromise = backgroundAudio.play();

    backgroundAudioPaused = false;

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.log(
          "Background audio is waiting for user interaction.",
          error
        );
      });
    }
  }
}

/* SOUND EFFECTS */

function playMilestoneEffect() {
  if (!effectAudio) {
    return;
  }

  effectAudio.pause();

  try {
    effectAudio.currentTime = 0;
  } catch (error) {
    // Audio may not have loaded yet.
  }

  const playPromise = effectAudio.play();

  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log("Milestone sound could not play.", error);
    });
  }
}

function playCoinSound() {
  if (!coinAudio) {
    return;
  }

  coinAudio.pause();

  try {
    coinAudio.currentTime = 0;
  } catch (error) {
    // Audio may not have loaded yet.
  }

  const playPromise = coinAudio.play();

  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log("Coin sound could not play.", error);
    });
  }
}

/* MAIN DRAW LOOP */

function draw() {
  syncCharacterVisibility();
  positionVisibleCharacters();

  syncBackgroundAudio();

  background(
    gameState === "start" || gameState === "introLoading"
      ? COLORS.black
      : COLORS.white
  );

  if (gameState === "introLoading") {
    drawIntroLoadingScreen();
  } else if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "characterSelect") {
    drawCharacterSelectScreen();
  } else if (gameState === "difficultySelect") {
    drawDifficultyScreen();
  } else if (gameState === "loading") {
    drawLoadingScreen();
  } else if (gameState === "preparation") {
    drawPreparationScreen();
  } else if (gameState === "playing") {
    playGame();
  } else if (gameState === "paused") {
    drawPauseScreen();
  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}

/* INTRO LOADING SCREEN */

function drawIntroLoadingScreen() {
    text(
    "CHOOSE IN " + secondsLeft + " SECONDS",
    200,
    105
  );

  const options = [
    { key: "easy", label: "EASY", duration: "1:30" },
    { key: "medium", label: "MEDIUM", duration: "1:00" },
    { key: "hard", label: "HARD", duration: "0:45" }
  ];

  const cardY = 135;
  const cardW = 100;
  const cardH = 105;
  const gap = 12;
  const totalW = cardW * 3 + gap * 2;
  const startX = (width - totalW) / 2;

  options.forEach((option, index) => {
    const x = startX + index * (cardW + gap);

    stroke(
      selectedDifficulty === option.key
        ? COLORS.red
        : COLORS.black
    );

    strokeWeight(
      selectedDifficulty === option.key ? 4 : 1.5
    );

    fill(
      selectedDifficulty === option.key
        ? COLORS.paleRed
        : COLORS.white
    );

    rect(x, cardY, cardW, cardH, 12);

    noStroke();
    fill(COLORS.black);
    textStyle(BOLD);
    textSize(13);
    text(option.label, x + cardW / 2, cardY + 32);

    textStyle(NORMAL);
    textSize(12);
    text(option.duration, x + cardW / 2, cardY + 59);

    if (selectedDifficulty === option.key) {
      fill(COLORS.red);
      textStyle(BOLD);
      textSize(9);
      text("SELECTED", x + cardW / 2, cardY + 84);
    }
  });

  drawButton("START GAME", 105, 280, 190, 42);

  if (elapsed >= DIFFICULTY_SELECTION_DURATION) {
    beginLoading();
  }
}

/* START GAME LOADING */

function beginLoading() {
  gameState = "loading";
  loadingStartedAt = millis();
}

/* LOADING SCREEN */

function drawLoadingScreen() {
  drawHeader("GETTING READY");

  const elapsed = millis() - loadingStartedAt;
  const progress = constrain(elapsed / 1800, 0, 1);

  const barWidth = 240;
  const barHeight = 14;
  const barX = (width - barWidth) / 2;
  const barY = 210;

  noStroke();
  fill(COLORS.lightGray);
  rect(barX, barY, barWidth, barHeight, 8);

  fill(COLORS.red);
  rect(
    barX,
    barY,
    barWidth * progress,
    barHeight,
    8
  );

  fill(COLORS.black);
  textStyle(BOLD);
  textSize(13);
  text("LOADING...", 200, 245);

  if (progress >= 1) {
    startPreparation();
  }
}

/* PREPARATION SCREEN */

function startPreparation() {
  gameState = "preparation";
  preparationStartedAt = millis();

  player.x = width / 2;
  player.y = 325;

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  score = 0;
  lives = STARTING_LIVES;
  comboStreak = 0;

  milestonesShown = {
    25: false,
    50: false,
    75: false,
    100: false
  };

  remainingTime = DIFFICULTY_DURATIONS[selectedDifficulty];
  lastTimerUpdate = millis();

  spawnInterval = 1050;
  noteSpeed = 2.5;

  nextSpawnAt = millis() + 800;
  nextBoulderAt = millis() + 7000;
}

function drawPreparationScreen() {
  drawHeader("GET READY!");

  const elapsed = millis() - preparationStartedAt;

  drawCharacterImage(
    selectedCharacter,
    200,
    205,
    130,
    145
  );

  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(17);

  if (elapsed < GET_READY_DURATION) {
    text("GET READY", 200, 300);
  } else if (
    elapsed < GET_READY_DURATION + COUNTDOWN_DURATION
  ) {
    const countdown = 3 - floor(
      (elapsed - GET_READY_DURATION) / 1000
    );

    textSize(42);
    text(countdown, 200, 300);
  } else if (
    elapsed < GET_READY_DURATION + COUNTDOWN_DURATION + GO_DURATION
  ) {
    fill(COLORS.red);
    textSize(36);
    text("GO!", 200, 300);
  } else {
    gameState = "playing";
    lastTimerUpdate = millis();
  }
}

/* GAMEPLAY */

function playGame() {
  background(COLORS.white);

  updateGameTimer();
  updatePlayerMovement();
  updateFallingNotes();
  updateFallingBoulders();
  updateFloatingMessages();

  drawGameBackground();
  drawFallingNotes();
  drawFallingBoulders();
  drawPlayer();
  drawFloatingMessages();
  drawGameHUD();

  checkGameOver();
}

/* GAME BACKGROUND */

function drawGameBackground() {
  noStroke();
  fill(COLORS.lightGray);
  rect(0, 390, width, 10);

  stroke(COLORS.black);
  strokeWeight(1);
  line(0, 390, width, 390);
}

/* GAME TIMER */

function updateGameTimer() {
  const now = millis();
  const elapsed = now - lastTimerUpdate;

  if (elapsed >= 1000) {
    const secondsPassed = floor(elapsed / 1000);

    remainingTime = max(
      0,
      remainingTime - secondsPassed
    );

    lastTimerUpdate += secondsPassed * 1000;
  }

  if (remainingTime <= 0) {
    gameOverReason = "TIME'S UP!";
    endGame();
  }
}

/* PLAYER MOVEMENT */

function updatePlayerMovement() {
  if (movingLeft) {
    player.x -= player.speed;
  }

  if (movingRight) {
    player.x += player.speed;
  }

  if (touchTargetX !== null) {
    const difference = touchTargetX - player.x;

    if (abs(difference) > 4) {
      player.x += constrain(
        difference,
        -player.speed,
        player.speed
      );
    } else {
      touchTargetX = null;
    }
  }

  player.x = constrain(
    player.x,
    player.width / 2,
    width - player.width / 2
  );
}

/* NOTE SPAWNING */

function spawnNote() {
  const index = floor(random(noteImages.length));

  fallingNotes.push({
    x: random(25, width - 25),
    y: -30,
    size: random(24, 34),
    speed: noteSpeed + random(-0.4, 0.8),
    image: noteImages[index],
    name: noteNames[index]
  });
}

/* UPDATE FALLING NOTES */

function updateFallingNotes() {
  if (millis() >= nextSpawnAt) {
    spawnNote();
    nextSpawnAt = millis() + spawnInterval;
  }

  for (let i = fallingNotes.length - 1; i >= 0; i--) {
    const note = fallingNotes[i];

    note.y += note.speed;

    if (checkPlayerCollision(note)) {
      collectNote(note);
      fallingNotes.splice(i, 1);
      continue;
    }

    if (note.y > height + 30) {
      fallingNotes.splice(i, 1);
    }
  }
}

/* DRAW FALLING NOTES */

function drawFallingNotes() {
  fallingNotes.forEach((note) => {
    if (note.image && note.image.width > 0) {
      image(
        note.image,
        note.x,
        note.y,
        note.size,
        note.size
      );
    }
  });
}

/* NOTE COLLISION */

function checkPlayerCollision(object) {
  const playerLeft = player.x - player.width / 2;
  const playerRight = player.x + player.width / 2;
  const playerTop = player.y - player.height / 2;
  const playerBottom = player.y + player.height / 2;

  const objectLeft = object.x - object.size / 2;
  const objectRight = object.x + object.size / 2;
  const objectTop = object.y - object.size / 2;
  const objectBottom = object.y + object.size / 2;

  return (
    playerRight > objectLeft &&
    playerLeft < objectRight &&
    playerBottom > objectTop &&
    playerTop < objectBottom
  );
}

/* COLLECT NOTE */

function collectNote(note) {
  score += 1;
  comboStreak += 1;

  playCoinSound();

  floatingMessages.push({
    x: note.x,
    y: note.y,
    message: "+1",
    createdAt: millis(),
    color: COLORS.red
  });

  const milestone = checkMilestoneMessage();

  if (milestone) {
    floatingMessages.push({
      x: 200,
      y: 160,
      message: milestone,
      createdAt: millis(),
      color: COLORS.red,
      large: true
    });

    playMilestoneEffect();
  }

  updateHighScore();

  if (score % 5 === 0) {
    score += 5;

    floatingMessages.push({
      x: 200,
      y: 125,
      message: "COMBO +5",
      createdAt: millis(),
      color: COLORS.red,
      large: true
    });

    updateHighScore();
  }
}

/* BOULDER SPAWNING */

function spawnBoulder() {
  fallingBoulders.push({
    x: random(25, width - 25),
    y: -30,
    size: 38,
    speed: random(2.2, 3.4)
  });
}

/* UPDATE FALLING BOULDERS */

function updateFallingBoulders() {
  if (millis() >= nextBoulderAt) {
    spawnBoulder();
    nextBoulderAt = millis() + random(6500, 9500);
  }

  for (let i = fallingBoulders.length - 1; i >= 0; i--) {
    const boulder = fallingBoulders[i];

    boulder.y += boulder.speed;

    if (checkPlayerCollision(boulder)) {
      hitByBoulder();
      fallingBoulders.splice(i, 1);
      continue;
    }

    if (boulder.y > height + 30) {
      fallingBoulders.splice(i, 1);
    }
  }
}

/* DRAW FALLING BOULDERS */

function drawFallingBoulders() {
  fallingBoulders.forEach((boulder) => {
    if (boulderImage && boulderImage.width > 0) {
      image(
        boulderImage,
        boulder.x,
        boulder.y,
        boulder.size,
        boulder.size
      );
    } else {
      noStroke();
      fill(COLORS.gray);
      ellipse(
        boulder.x,
        boulder.y,
        boulder.size,
        boulder.size
      );
    }
  });
}

/* BOULDER COLLISION */

function hitByBoulder() {
  lives -= 1;
  comboStreak = 0;

  floatingMessages.push({
    x: player.x,
    y: player.y - 55,
    message: "-1 LIFE",
    createdAt: millis(),
    color: COLORS.red,
    large: true
  });

  if (lives <= 0) {
    gameOverReason = "OUT OF LIVES!";
    endGame();
  }
}

/* DRAW PLAYER */

function drawPlayer() {
  drawCharacterImage(
    selectedCharacter,
    player.x,
    player.y,
    player.width,
    player.height
  );
}

/* FLOATING MESSAGES */

function updateFloatingMessages() {
  for (let i = floatingMessages.length - 1; i >= 0; i--) {
    const message = floatingMessages[i];

    message.y -= 0.6;

    if (millis() - message.createdAt > 1000) {
      floatingMessages.splice(i, 1);
    }
  }
}

function drawFloatingMessages() {
  floatingMessages.forEach((message) => {
    const elapsed = millis() - message.createdAt;
    const alpha = map(elapsed, 0, 1000, 255, 0);

    push();
    noStroke();
    fill(
      red(color(message.color)),
      green(color(message.color)),
      blue(color(message.color)),
      alpha
    );

    textStyle(BOLD);
    textSize(message.large ? 20 : 14);
    text(message.message, message.x, message.y);
    pop();
  });
}

/* GAME HUD */

function drawGameHUD() {
  noStroke();
  fill(COLORS.black);
  textStyle(BOLD);
  textSize(13);

  text(
    "blessings won: " + score,
    105,
    20
  );

  text(
    formatTime(remainingTime),
    200,
    20
  );

  drawLives();
  drawPauseIcon();
}

/* FORMAT TIMER */

function formatTime(seconds) {
  const minutes = floor(seconds / 60);
  const remainder = seconds % 60;

  return (
    minutes +
    ":" +
    String(remainder).padStart(2, "0")
  );
}

/* PAUSE SCREEN */

function drawPauseScreen() {
  background(COLORS.white);

  drawHeader("GAME PAUSED");
  drawLives();

  drawButton("RESUME", 110, 190, 180, 42);
  drawButton("RESTART", 110, 245, 180, 42);
  drawButton("EXIT", 110, 300, 180, 42);
}

/* GAME OVER */

function endGame(reason) {
  if (gameState === "gameover") {
    return;
  }

  gameState = "gameover";
  gameOverReason = reason;

  updateHighScore();

  fallingNotes = [];
  fallingBoulders = [];
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
}

function drawGameOverScreen() {
  background(COLORS.white);

  drawHeader("GAME OVER");

  fill(COLORS.red);
  noStroke();
  textStyle(BOLD);
  textSize(22);

  text(
    gameOverReason === "time"
      ? "TIME'S UP!"
      : "OUT OF LIVES!",
    200,
    125
  );

  fill(COLORS.black);
  textSize(16);
  text(
    "BLESSINGS WON: " + score,
    200,
    175
  );

  textSize(12);
  text(
    "BEST: " + highScore,
    200,
    205
  );

  drawButton("PLAY AGAIN", 105, 255, 190, 40);
  drawButton("HOME", 105, 310, 190, 40);
}

/* RESTART GAME */

function beginGame() {
  gameState = "loading";
  loadingStartedAt = millis();

  setDifficulty();

  player.x = width / 2;
  player.y = 325;

  score = 0;
  lives = STARTING_LIVES;
  remainingTime = DIFFICULTY_DURATIONS[selectedDifficulty];
  comboStreak = 0;

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  milestonesShown = {
    25: false,
    50: false,
    75: false,
    100: false
  };

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
}

/* RETURN TO HOME */

function returnToHome() {
  gameState = "start";

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  score = 0;
  lives = STARTING_LIVES;
  comboStreak = 0;
}

/* INPUT HANDLING */

function handleKeyboardDown(event) {
  const key = event.key.toLowerCase();

  if (
    [
      "arrowleft",
      "arrowright",
      " ",
      "a",
      "d",
      "p",
      "escape",
      "enter"
    ].includes(key)
  ) {
    event.preventDefault();
  }

  if (
    key === "arrowleft" ||
    key === "a"
  ) {
    movingLeft = true;
  }

  if (
    key === "arrowright" ||
    key === "d"
  ) {
    movingRight = true;
  }

  if (
    key === "p" ||
    key === "escape"
  ) {
    if (gameState === "playing") {
      gameState = "paused";
      pausedAt = millis();
    } else if (gameState === "paused") {
      gameState = "playing";
      lastTimerUpdate = millis();
    }
  }

  if (key === "enter") {
    handleEnterKey();
  }
}

function handleKeyboardUp(event) {
  const key = event.key.toLowerCase();

  if (
    key === "arrowleft" ||
    key === "a"
  ) {
    movingLeft = false;
  }

  if (
    key === "arrowright" ||
    key === "d"
  ) {
    movingRight = false;
  }
}

function handleEnterKey() {
  if (gameState === "start") {
    unlockAudio();
    openCharacterSelect();
    return;
  }

  if (gameState === "characterSelect") {
    openDifficultySelect();
    return;
  }

  if (gameState === "difficultySelect") {
    beginGame();
    return;
  }

  if (gameState === "gameover") {
    beginGame();
  }
}

/* MOUSE AND TOUCH INPUT */

function mousePressed() {
  unlockAudio();

  const x = mouseX;
  const y = mouseY;

  if (
    millis() - lastPointerActionTime < 250
  ) {
    return false;
  }

  lastPointerActionTime = millis();

  if (gameState === "start") {
    if (insideRect(x, y, 115, 350, 170, 36)) {
      openCharacterSelect();
    }

    return false;
  }

  if (gameState === "characterSelect") {
    if (insideRect(x, y, 15, 355, 38, 30)) {
      returnToHome();
      return false;
    }

    if (insideRect(x, y, 45, 112, 140, 190)) {
      selectedCharacter = 0;
      return false;
    }

    if (insideRect(x, y, 215, 112, 140, 190)) {
      selectedCharacter = 1;
      return false;
    }

    if (insideRect(x, y, 115, 330, 170, 38)) {
      openDifficultySelect();
      return false;
    }

    return false;
  }

  if (gameState === "difficultySelect") {
    if (insideRect(x, y, 15, 355, 38, 30)) {
      openCharacterSelect();
      return false;
    }

    if (insideRect(x, y, 65, 115, 270, 58)) {
      selectedDifficulty = "easy";
      return false;
    }

    if (insideRect(x, y, 65, 190, 270, 58)) {
      selectedDifficulty = "medium";
      return false;
    }

    if (insideRect(x, y, 65, 265, 270, 58)) {
      selectedDifficulty = "hard";
      return false;
    }

    if (insideRect(x, y, 115, 345, 170, 38)) {
      beginGame();
      return false;
    }

    return false;
  }

  if (gameState === "paused") {
    if (insideRect(x, y, 115, 205, 170, 38)) {
      gameState = "playing";
      lastTimerUpdate = millis();
      return false;
    }

    if (insideRect(x, y, 115, 255, 170, 38)) {
      beginGame();
      return false;
    }

    if (insideRect(x, y, 115, 305, 170, 38)) {
      returnToHome();
      return false;
    }

    return false;
  }

  if (gameState === "playing") {
    if (insideRect(x, y, 352, 5, 40, 38)) {
      gameState = "paused";
      return false;
    }

    if (x < width / 2) {
      movingLeft = true;
      movingRight = false;
    } else {
      movingRight = true;
      movingLeft = false;
    }

    return false;
  }

  if (gameState === "gameover") {
    if (insideRect(x, y, 105, 255, 190, 40)) {
      beginGame();
      return false;
    }

    if (insideRect(x, y, 105, 310, 190, 40)) {
      returnToHome();
      return false;
    }
  }

  return false;
}

function mouseReleased() {
  movingLeft = false;
  movingRight = false;
  return false;
}

function touchStarted() {
  unlockAudio();

  if (gameState === "playing") {
    if (mouseX < width / 2) {
      movingLeft = true;
      movingRight = false;
    } else {
      movingRight = true;
      movingLeft = false;
    }
  }

  return false;
}

function touchMoved() {
  if (gameState === "playing") {
    touchTargetX = constrain(
      mouseX,
      player.width / 2,
      width - player.width / 2
    );
  }

  return false;
}

function touchEnded() {
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  return false;
}

/* RECTANGLE HIT TEST */

function insideRect(x, y, rx, ry, rw, rh) {
  return (
    x >= rx &&
    x <= rx + rw &&
    y >= ry &&
    y <= ry + rh
  );
}

/* CANVAS RESIZE */

function windowResized() {
  positionVisibleCharacters();
}

  text("CHOOSE IN: " + secondsLeft, 200, 98);

  const choices = [
    { name: "EASY", detail: "90 seconds", y: 115 },
    { name: "MEDIUM", detail: "60 seconds", y: 190 },
    { name: "HARD", detail: "45 seconds", y: 265 }
  ];

  choices.forEach((choice) => {
    const selected = selectedDifficulty === choice.name.toLowerCase();
    stroke(selected ? COLORS.red : COLORS.black);
    strokeWeight(selected ? 3 : 1);
    fill(selected ? COLORS.paleRed : COLORS.white);
    rect(65, choice.y, 270, 58, 12);

    noStroke();
    fill(COLORS.black);
    textStyle(BOLD);
    textSize(17);
    text(choice.name, 200, choice.y + 19);
    textStyle(NORMAL);
    textSize(11);
    text(choice.detail, 200, choice.y + 40);
  });

  drawButton("START", 115, 345, 170, 38);

  if (elapsed >= DIFFICULTY_SELECTION_DURATION) {
    beginGame();
  }

/* LOADING SCREEN */

function drawLoadingScreen() {
  drawHeader("GET READY");

  fill(COLORS.black);
  noStroke();
  textSize(15);

  text("Loading...", 200, 185);

  const progress = constrain(
    (millis() - loadingStartedAt) / 1800,
    0,
    1
  );

  noFill();
  stroke(COLORS.black);
  strokeWeight(2);

  rect(75, 225, 250, 16, 8);

  noStroke();
  fill(COLORS.red);

  rect(
    75,
    225,
    250 * progress,
    16,
    8
  );

  if (progress >= 1) {
    gameState = "preparation";
    preparationStartedAt = millis();
  }
}

/* PREPARATION COUNTDOWN */

function drawPreparationScreen() {
  drawGameplayHUD(false);
  drawPlayer();

  const elapsed =
    millis() - preparationStartedAt;

  if (elapsed < GET_READY_DURATION) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(27);

    text("GET READY...", 200, 175);

    return;
  }

  const countdownElapsed =
    elapsed - GET_READY_DURATION;

  if (countdownElapsed < COUNTDOWN_DURATION) {
    const countdown =
      3 - floor(countdownElapsed / 1000);

    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);

    text(countdown, 200, 175);

    return;
  }

  if (
    countdownElapsed <
    COUNTDOWN_DURATION + GO_DURATION
  ) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);

    text("GO!", 200, 175);

    return;
  }

  gameState = "playing";
  remainingTime = DIFFICULTY_DURATIONS[selectedDifficulty];
  lastTimerUpdate = millis();
  nextSpawnAt = millis() + 400;
  nextBoulderAt = millis() + random(5000, 8000);
  fallingNotes = [];
  fallingBoulders = [];
  comboStreak = 0;
}

/* DIFFICULTY SETTINGS */

function setDifficulty() {
  if (selectedDifficulty === "easy") {
    noteSpeed = 2.4;
    spawnInterval = 1150;
    player.speed = 5;
  } else if (selectedDifficulty === "medium") {
    noteSpeed = 3.3;
    spawnInterval = 900;
    player.speed = 5.5;
  } else {
    noteSpeed = 4.2;
    spawnInterval = 720;
    player.speed = 6;
  }
}

/* PLAYER */

function drawPlayer() {
  drawCharacterImage(
    selectedCharacter,
    player.x,
    player.y,
    player.width,
    player.height
  );
}

function movePlayer() {
  if (movingLeft) {
    player.x -= player.speed;
  }

  if (movingRight) {
    player.x += player.speed;
  }

  if (touchTargetX !== null) {
    player.x = lerp(
      player.x,
      touchTargetX,
      0.35
    );
  }

  player.x = constrain(
    player.x,
    player.width / 2 + 5,
    width - player.width / 2 - 5
  );
}

/* NOTE SPAWNING */

function spawnNote() {
  const activeTypes = fallingNotes.map(
    (note) => note.type
  );

  const availableTypes = [0, 1, 2, 3].filter(
    (type) => !activeTypes.includes(type)
  );

  if (availableTypes.length === 0) {
    return;
  }

  const type = random(availableTypes);
  const size = type === 3 ? 43 : 38;

  fallingNotes.push({
    type,
    x: random(28, width - 28),
    y: -size,
    size,
    speed: noteSpeed * random(0.88, 1.12)
  });
}

/* BOULDER HAZARDS */

function spawnBoulder() {
  fallingBoulders.push({
    x: random(28, width - 28),
    y: -38,
    size: 38,
    speed: noteSpeed * random(0.9, 1.2)
  });
}

function updateAndDrawBoulders() {
  for (let i = fallingBoulders.length - 1; i >= 0; i--) {
    const boulder = fallingBoulders[i];
    boulder.y += boulder.speed;

    if (boulderImage && boulderImage.width > 0) {
      image(boulderImage, boulder.x, boulder.y, boulder.size, boulder.size);
    } else {
      noStroke();
      fill(90);
      circle(boulder.x, boulder.y, boulder.size);
    }

    if (isBoulderCaught(boulder)) {
      fallingBoulders.splice(i, 1);
      lives -= 1;
      comboStreak = 0;
      floatingMessages.push({ text: "AVOID THE BOULDER!", x: 200, y: 285, until: millis() + 900 });
      if (lives <= 0) {
        endGame("lives");
        return;
      }
    } else if (boulder.y - boulder.size / 2 > height) {
      fallingBoulders.splice(i, 1);
    }
  }
}

function isBoulderCaught(boulder) {
  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;
  return (
    boulder.x + boulder.size / 2 > playerLeft &&
    boulder.x - boulder.size / 2 < playerRight &&
    boulder.y + boulder.size / 2 > playerTop &&
    boulder.y - boulder.size / 2 < playerBottom
  );
}

/* MAIN GAMEPLAY */

function playGame() {
  updateTimer();
  movePlayer();

  if (gameState !== "playing") {
    return;
  }

  if (millis() >= nextSpawnAt) {
    spawnNote();

    nextSpawnAt =
      millis() +
      spawnInterval * random(0.8, 1.2);
  }


  drawGameplayHUD(true);

  updateAndDrawNotes();

  if (millis() >= nextBoulderAt) {
    spawnBoulder();
    nextBoulderAt = millis() + random(6500, 9500);
  }

  updateAndDrawBoulders();
  drawPlayer();
  drawFloatingMessages();
}

/* TIMER */

function updateTimer() {
  const now = millis();

  remainingTime = max(
    0,
    remainingTime -
      (now - lastTimerUpdate) / 1000
  );

  lastTimerUpdate = now;

  if (remainingTime <= 0) {
    remainingTime = 0;
    endGame("time");
  }
}

/* GAMEPLAY HUD */

function drawGameplayHUD(showPause) {
  noStroke();
  fill(COLORS.black);
  rect(0, 0, width, 48);

  fill(COLORS.white);
  textStyle(BOLD);
  textSize(14);

  text("blessings won: " + score, 91, 18);

  drawLives();

  const secs = ceil(remainingTime);

  fill(
    secs <= 15
      ? "#FF7777"
      : COLORS.white
  );

  text(
    floor(secs / 60) +
      ":" +
      String(secs % 60).padStart(2, "0"),
    325,
    18
  );

  if (showPause) {
    drawPauseIcon();
  }
}

/* NOTE MOVEMENT AND COLLISION */

function updateAndDrawNotes() {
  for (
    let i = fallingNotes.length - 1;
    i >= 0;
    i--
  ) {
    const note = fallingNotes[i];

    note.y += note.speed;

    const img = noteImages[note.type];

    if (img && img.width > 0) {
      image(
        img,
        note.x,
        note.y,
        note.size,
        note.size
      );
    } else {
      fill(COLORS.black);
      noStroke();
      textSize(28);
      text("♪", note.x, note.y);
    }

    if (isNoteCaught(note)) {
      playCoinSound();

      score += 1;
      comboStreak += 1;

      floatingMessages.push({
        text: "+1",
        x: note.x,
        y: note.y,
        until: millis() + 650
      });

      let earnedComboBonus = false;

      if (comboStreak % 5 === 0) {
        score += 5;
        earnedComboBonus = true;
      }

      const milestoneMessage = checkMilestoneMessage();

      if (milestoneMessage) {
        floatingMessages.push({
          text: milestoneMessage,
          x: note.x,
          y: note.y - 24,
          until: millis() + 1200
        });

        playMilestoneEffect();

      } else if (earnedComboBonus) {
        floatingMessages.push({
          text: "COMBO +5",
          x: note.x,
          y: note.y - 24,
          until: millis() + 1200
        });
      }

      updateHighScore();
      fallingNotes.splice(i, 1);

    } else if (
      note.y - note.size / 2 > height
    ) {
      fallingNotes.splice(i, 1);

      lives -= 1;
      comboStreak = 0;

      floatingMessages.push({
        text: "MISSED!",
        x: constrain(note.x, 45, 355),
        y: 345,
        until: millis() + 750
      });

      if (lives <= 0) {
        endGame("lives");
        return;
      }
    }
  }
}

/* COLLISION DETECTION */

function isNoteCaught(note) {
  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;

  return (
    note.x + note.size / 2 > playerLeft &&
    note.x - note.size / 2 < playerRight &&
    note.y + note.size / 2 > playerTop &&
    note.y - note.size / 2 < playerBottom
  );
}

/* FLOATING SCORE MESSAGES */

function drawFloatingMessages() {
  floatingMessages = floatingMessages.filter(
    (message) => message.until > millis()
  );

  floatingMessages.forEach((message) => {
    const alpha = map(
      message.until - millis(),
      0,
      1200,
      0,
      255,
      true
    );

    fill(214, 40, 40, alpha);
    noStroke();
    textStyle(BOLD);
    textSize(15);

    text(
      message.text,
      message.x,
      message.y -
        (1200 - (message.until - millis())) * 0.025
    );
  });
}

/* PAUSE SCREEN */

function drawPauseScreen() {
    drawGameplayHUD(false);
  drawPlayer();

  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  drawPanel(55, 115, 290, 190);

  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(27);

  text("PAUSED", 200, 155);

  drawIconButton("X", 88, 215, 52);
  drawIconButton("RESTART", 174, 215, 52);
  drawIconButton("PLAY", 260, 215, 52);
}

/* GAME OVER / WELL DONE SCREEN */

function drawGameOverScreen() {
  drawHeader("ROUND COMPLETE");

  drawPanel(35, 105, 330, 250);

  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(gameOverReason === "time" ? 25 : 26);

  text(
    gameOverReason === "time"
      ? "WELL DONE!"
      : "GAME OVER",
    200,
    135
  );

  textSize(17);
  text("blessings won: " + score, 200, 175);

  textSize(13);
  text("Best: " + highScore, 200, 202);

  textStyle(NORMAL);
  textSize(11);
  fill(COLORS.gray);

  text(
    gameOverReason === "time"
      ? "You made it to the end!"
      : "You ran out of lives.",
    200,
    235
  );

  drawButton("RESTART", 105, 295, 190, 30);

  drawButton(
    "CHANGE PLAYER",
    85,
    328,
    230,
    25,
    false
  );
}

/* END GAME */

function endGame(reason) {
  if (gameState !== "playing") {
    return;
  }

  gameOverReason = reason;
  gameState = "gameover";

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  updateHighScore();
}

/* START AND RESTART */

function beginGame() {
  score = 0;
  lives = STARTING_LIVES;
  remainingTime = DIFFICULTY_DURATIONS[selectedDifficulty];

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];
  nextBoulderAt = 0;

  comboStreak = 0;

  milestonesShown = {
    25: false,
    50: false,
    75: false,
    100: false
  };

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  setDifficulty();

  player.x = width / 2;
  player.y = height - 72;

  remainingTime = DIFFICULTY_DURATIONS[selectedDifficulty];
  gameState = "loading";
  loadingStartedAt = millis();
}

function restartGame() {
  beginGame();
}

/* EXIT TO HOME SCREEN */

function exitToHome() {
  gameState = "start";

  movingLeft = false;movingRight = false;
  touchTargetX = null;

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  comboStreak = 0;

  syncBackgroundAudio();
}

/* MOUSE AND TOUCH CONTROLS */

function handlePointerPress(x, y) {
  if (
    millis() - lastPointerActionTime < 180
  ) {
    return;
  }

  lastPointerActionTime = millis();

  /* BOTTOM-LEFT BACK BUTTON */

  if (
    [
      "characterSelect",
      "difficultySelect"
    ].includes(gameState) &&
    x >= 15 &&
    x <= 53 &&
    y >= 355 &&
    y <= 385
  ) {
    if (gameState === "characterSelect") {
      gameState = "start";
    } else if (gameState === "difficultySelect") {
      openCharacterSelect();
    }

    return;
  }

  if (
    gameState === "start" &&
    x > 115 && x < 285 &&
    y > 350 && y < 386
  ) {
    openCharacterSelect();

  } else if (gameState === "characterSelect") {
    if (y > 112 && y < 302) {
      if (x > 45 && x < 185) {
        selectedCharacter = 0;
      }

      if (x > 215 && x < 355) {
        selectedCharacter = 1;
      }
    }

    if (
      x > 115 && x < 285 &&
      y > 330 && y < 370
    ) {
      openDifficultySelect();
    }

  } else if (gameState === "difficultySelect") {
    if (x > 65 && x < 335) {
      if (y > 115 && y < 173) {
        selectedDifficulty = "easy";
      } else if (y > 190 && y < 248) {
        selectedDifficulty = "medium";
      } else if (y > 265 && y < 323) {
        selectedDifficulty = "hard";
      }
    }

    if (
      x > 115 && x < 285 &&
      y > 345 && y < 390
    ) {
      beginGame();
    }


  } else if (
    gameState === "playing" &&
    x >= 352 && x <= 392 &&
    y >= 5 && y <= 43
  ) {
    pauseGame();

  } else if (gameState === "paused") {

    if (
      x >= 88 && x <= 140 &&
      y >= 215 && y <= 267
    ) {
      exitToHome();

    } else if (
      x >= 174 && x <= 226 &&
      y >= 215 && y <= 267
    ) {
      restartGame();

    } else if (
      x >= 260 && x <= 312 &&
      y >= 215 && y <= 267
    ) {
      resumeGame();
    }

  } else if (gameState === "gameover") {
    if (
      x > 105 && x < 295 &&
      y > 295 && y < 325
    ) {
      restartGame();
    } else if (
      x > 85 && x < 315 &&
      y > 328 && y < 353
    ) {
      openCharacterSelect();
    }
  }
}

/* PAUSE AND RESUME */

function pauseGame() {
  if (gameState === "playing") {
    gameState = "paused";
    pausedAt = millis();

    movingLeft = false;
    movingRight = false;
    touchTargetX = null;
  }
}

function resumeGame() {
  if (gameState === "paused") {
    gameState = "playing";
    lastTimerUpdate = millis();

    nextSpawnAt += millis() - pausedAt;

  }
}

/* MOUSE INPUT */

function mousePressed() {
  unlockAudio();

  if (gameCanvas) {
    gameCanvas.elt.focus();
  }

  handlePointerPress(mouseX, mouseY);
  syncBackgroundAudio();

  return false;
}

/* TOUCH INPUT */

function touchStarted() {
  unlockAudio();

  if (gameCanvas) {
    gameCanvas.elt.focus();
  }

  if (touches.length) {
    handlePointerPress(
      touches[0].x,
      touches[0].y
    );

    if (
      gameState === "playing" ||
      gameState === "preparation"
    ) {
      touchTargetX = touches[0].x;
    }
  }

  syncBackgroundAudio();

  return false;
}

function touchMoved() {
  if (
    touchTargetX !== null &&
    touches.length
  ) {
    touchTargetX = touches[0].x;
    return false;
  }
}

function touchEnded() {
  if (!touches.length) {
    touchTargetX = null;
  }
}

/* KEYBOARD CONTROLS */

function handleKeyboardDown(event) {
  const key = (event.key || "").toLowerCase();

  if (
    event.code === "ArrowLeft" ||
    key === "a"
  ) {
    event.preventDefault();
    movingLeft = true;
  }

  if (
    event.code === "ArrowRight" ||
    key === "d"
  ) {
    event.preventDefault();
    movingRight = true;
  }

  if (
    (key === "p" ||
      event.key === "Escape") &&
    gameState === "playing"
  ) {
    pauseGame();

  } else if (
    (key === "p" ||
      event.key === "Escape") &&
    gameState === "paused"
  ) {
    resumeGame();
  }
}

function handleKeyboardUp(event) {
  const key = (event.key || "").toLowerCase();

  if (
    event.code === "ArrowLeft" ||
    key === "a"
  ) {
    movingLeft = false;
  }

  if (
    event.code === "ArrowRight" ||
    key === "d"
  ) {
    movingRight = false;
  }
}

/* RESET MOVEMENT WHEN WINDOW LOSES FOCUS */

window.addEventListener("blur", () => {
  movingLeft = false;
  movingRight = false;
});
