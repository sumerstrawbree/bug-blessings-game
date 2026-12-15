
/* BLESS UP GOD GAME */

const GAME_TITLE = "BLESS UP GOD";
const GAME_TIME_LIMIT = 60;
const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "blessUpGodGameHighScore";
const STAR_KEY = "blessUpGodGameTotalStars";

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
let introPhase = "loading";
let introFadeProgress = 0;

const INTRO_LOADING_DURATION = 2400;
const INTRO_FADE_DURATION = 1000;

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

let score = 0;
let lives = STARTING_LIVES;
let highScore = 0;
let remainingTime = GAME_TIME_LIMIT;
let lastTimerUpdate = 0;

/* STAR SYSTEM */

let totalStars = 0;
let earnedStars = 0;

/* NOTE EXPLOSION POWER-UP */

let powerUp = null;
let powerUpInventory = 0;
let nextPowerUpAt = 0;
let explosionEffects = [];

const POWER_UP_SPAWN_MIN = 9000;
const POWER_UP_SPAWN_MAX = 14000;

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
let pausedAt = 0;

const CHARACTER_SELECTION_DURATION = 10000;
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
  loadTotalStars();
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
    gameState === "difficultySelect" ||
    gameState === "instructions"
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
  } else if (gameState === "instructions") {
    drawInstructionsScreen();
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
  const elapsed = millis() - introLoadingStartedAt;

  if (introPhase === "loading") {
    if (
      HomeFadeImage &&
      HomeFadeImage.width > 0
    ) {
      image(
        HomeFadeImage,
        width / 2,
        height / 2,
        width,
        height
      );
    } else {
      background(COLORS.black);
    }

    const progress = constrain(
      elapsed / INTRO_LOADING_DURATION,
      0,
      1
    );

    drawIntroLoadingBar(progress);

    if (progress >= 1) {
      introPhase = "fade";
      introLoadingStartedAt = millis();
    }

    return;
  }

  const fadeElapsed = millis() - introLoadingStartedAt;

  introFadeProgress = constrain(
    fadeElapsed / INTRO_FADE_DURATION,
    0,
    1
  );

  drawStartScreen();

  if (
    HomeFadeImage &&
    HomeFadeImage.width > 0 &&
    introFadeProgress < 1
  ) {
    push();

    tint(
      255,
      255 * (1 - introFadeProgress)
    );

    image(
      HomeFadeImage,
      width / 2,
      height / 2,
      width,
      height
    );

    pop();
  }

  if (introFadeProgress >= 1) {
    gameState = "start";
    introPhase = "loading";
    introFadeProgress = 0;
  }
}

/* INTRO LOADING BAR */

function drawIntroLoadingBar(progress) {
  const barWidth = 240;
  const barHeight = 12;
  const barX = (width - barWidth) / 2;
  const barY = 300;

  noStroke();
  fill(0, 0, 0, 110);
  rect(
    barX - 5,
    barY - 5,
    barWidth + 10,
    barHeight + 10,
    10
  );

  noFill();
  stroke(COLORS.white);
  strokeWeight(2);
  rect(
    barX,
    barY,
    barWidth,
    barHeight,
    8
  );

  noStroke();
  fill(COLORS.red);

  rect(
    barX,
    barY,
    barWidth * progress,
    barHeight,
    8
  );
}

/* CHARACTER VISIBILITY */

function syncCharacterVisibility() {
  let visibleCharacters = [];

  if (
    gameState === "start" ||
    gameState === "characterSelect"
  ) {
    visibleCharacters = [0, 1];
  } else if (
    gameState === "introLoading" &&
    introPhase === "fade"
  ) {
    visibleCharacters = [0, 1];
  } else if (
    gameState === "preparation" ||
    gameState === "playing" ||
    gameState === "paused"
  ) {
    visibleCharacters = [selectedCharacter];
  }

  characterElements.forEach((img, index) => {
    img.style.visibility =
      visibleCharacters.includes(index)
        ? "visible"
        : "hidden";
  });
}

/* HIGH SCORE */

function loadHighScore() {
  try {
    highScore =
      Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch (error) {
    highScore = 0;
  }
}

function updateHighScore() {
  if (score > highScore) {
    highScore = score;

    try {
      localStorage.setItem(
        HIGH_SCORE_KEY,
        String(highScore)
      );
    } catch (error) {
      /* Local storage is optional. */
    }
  }
}

/* STAR SYSTEM */

function loadTotalStars() {
  try {
    totalStars =
      Number(localStorage.getItem(STAR_KEY)) || 0;
  } catch (error) {
    totalStars = 0;
  }
}

function saveTotalStars() {
  try {
    localStorage.setItem(
      STAR_KEY,
      String(totalStars)
    );
  } catch (error) {
    /* Local storage is optional. */
  }
}

function calculateEarnedStars() {
  if (score >= 100) {
    return 3;
  }

  if (score >= 50) {
    return 2;
  }

  if (score >= 25) {
    return 1;
  }

  return 0;
}

function awardStars() {
  earnedStars = calculateEarnedStars();

  totalStars += earnedStars;

  saveTotalStars();
}

function drawStarRating(starCount, x, y) {
  textStyle(BOLD);
  textSize(27);

  fill(COLORS.red);

  const stars = "★".repeat(starCount);
  const emptyStars = "☆".repeat(3 - starCount);

  text(
    stars + emptyStars,
    x,
    y
  );
}

/* COMBO MESSAGES */

function checkMilestoneMessage() {
  const milestones = [
    { score: 100, message: "Overcomer!" },
    { score: 75, message: "Ultra Blessed!" },
    { score: 50, message: "Super Blessed!" },
    { score: 25, message: "Blessed!" }
  ];

  for (const milestone of milestones) {
    if (
      score >= milestone.score &&
      !milestonesShown[milestone.score]
    ) {
      milestonesShown[milestone.score] = true;

      return milestone.message;
    }
  }

  return null;
}

/* UI ELEMENTS */

function drawPanel(x, y, w, h) {
  noStroke();
  fill(COLORS.white);
  rect(x, y, w, h, 18);

  noFill();
  stroke(COLORS.black);
  strokeWeight(2);
  rect(x, y, w, h, 18);
}

function drawButton(
  label,
  x,
  y,
  w,
  h,
  primary = true
) {
  stroke(COLORS.black);
  strokeWeight(1.5);

  fill(primary ? COLORS.red : COLORS.white);
  rect(x, y, w, h, 12);

  noStroke();
  fill(primary ? COLORS.white : COLORS.black);

  textFont("Arial");
  textStyle(BOLD);
  textSize(16);
  text(label, x + w / 2, y + h / 2);
}

/* ICON BUTTONS */

function drawIconButton(symbol, x, y, size) {
  stroke(COLORS.black);
  strokeWeight(1.5);
  fill(COLORS.black);

  rect(x, y, size, size, 12);

  noStroke();
  fill(COLORS.white);

  textFont("Arial");
  textStyle(BOLD);

  if (symbol === "X") {
    textSize(31);
  } else if (symbol === "RESTART") {
    textSize(34);
  } else {
    textSize(28);
  }

  text(
    symbol === "X"
      ? "×"
      : symbol === "RESTART"
        ? "↻"
        : "▶",
    x + size / 2,
    y + size / 2 - 1
  );
}

/* TOP-RIGHT PAUSE ICON */

function drawPauseIcon() {
  noStroke();
  fill(COLORS.black);
  rect(352, 5, 40, 38, 10);

  fill(COLORS.white);
  rect(364, 15, 5, 18, 2);
  rect(375, 15, 5, 18, 2);
}

/* THREE RED X LIFE INDICATORS */

function drawLifeXs() {
  textFont("Arial");
  textStyle(BOLD);
  textSize(23);
  fill(COLORS.red);
  noStroke();

  for (let i = 0; i < STARTING_LIVES; i++) {
    if (i < lives) {
      text("×", 245 + i * 20, 19);
    } else {
      fill(110);
      text("×", 245 + i * 20, 19);
      fill(COLORS.red);
    }
  }
}

function drawHeader(subtitle) {
  fill(COLORS.black);
  noStroke();
  textFont("Arial");
  textStyle(BOLD);
  textSize(25);

  text(GAME_TITLE, 200, 43);

  if (subtitle) {
    textStyle(NORMAL);
    textSize(12);
    fill(COLORS.gray);
    text(subtitle, 200, 68);
  }

  stroke(COLORS.red);
  strokeWeight(4);
  line(95, 82, 305, 82);
}

/* RED SQUARE BACK BUTTON */

function drawBackButton() {
  noStroke();
  fill(COLORS.red);
  rect(15, 355, 38, 30, 5);

  stroke(COLORS.white);
  strokeWeight(3);
  strokeCap(ROUND);
  strokeJoin(ROUND);

  line(37, 370, 24, 370);
  line(24, 370, 30, 364);
  line(24, 370, 30, 376);

  strokeCap(SQUARE);
  strokeJoin(MITER);
}

/* HOME SCREEN */

function drawStartScreen() {
  background(COLORS.black);

  if (BUGLogoImage && BUGLogoImage.width > 0) {
    const maxWidth = 260;
    const maxHeight = 105;

    const scale = Math.min(
      maxWidth / BUGLogoImage.width,
      maxHeight / BUGLogoImage.height
    );

    image(
      BUGLogoImage,
      200,
      90,
      BUGLogoImage.width * scale,
      BUGLogoImage.height * scale
    );
  }

  drawCharacterImage(0, 145, 225, 130, 150);
  drawCharacterImage(1, 255, 225, 130, 150);

  noStroke();
  fill(COLORS.white);
  textStyle(NORMAL);
  textSize(11);

  text(
    "BEST: " + highScore,
    200,
    316
  );

  text(
    "TOTAL STARS: " + totalStars,
    200,
    334
  );

  drawButton("START", 115, 350, 170, 36);
}

/* ANIMATED CHARACTER GIFS */

function drawCharacterImage(index, x, y, maxW, maxH) {
  const img = characterElements[index];

  if (!img || !gameCanvas) {
    return;
  }

  const canvasRect = gameCanvas.elt.getBoundingClientRect();

  const scaleX = canvasRect.width / width;
  const scaleY = canvasRect.height / height;

  const imageScale = Math.min(
    maxW / 1500,
    maxH / 1500
  );

  const imageWidth = 1500 * imageScale;
  const imageHeight = 1500 * imageScale;

  img.style.width =
    imageWidth * scaleX + "px";

  img.style.height =
    imageHeight * scaleY + "px";

  img.style.left =
    canvasRect.left +
    window.scrollX +
    (x - imageWidth / 2) * scaleX +
    "px";

  img.style.top =
    canvasRect.top +
    window.scrollY +
    (y - imageHeight / 2) * scaleY +
    "px";

  if (
    gameState === "introLoading" &&
    introPhase === "fade"
  ) {
    img.style.opacity = String(introFadeProgress);
  } else {
    img.style.opacity = "1";
  }

  img.style.visibility = "visible";
}

function positionVisibleCharacters() {
  if (!gameCanvas || !characterElements.length) {
    return;
  }

  // Character positions are refreshed by drawCharacterImage()
  // during the normal draw loop.
}

/* CHARACTER SELECTION */

function openCharacterSelect() {
  gameState = "characterSelect";
  characterSelectionStartedAt = millis();
}

function drawCharacterSelectScreen() {
  drawHeader("CHOOSE YOUR PLAYER");
  drawBackButton();

  const elapsed =
    millis() - characterSelectionStartedAt;

  const secondsLeft = max(
    0,
    ceil(
      (CHARACTER_SELECTION_DURATION - elapsed) / 1000
    )
  );

  fill(COLORS.red);
  noStroke();
  textStyle(BOLD);
  textSize(11);

  text(
    "TIME: " + secondsLeft,
    200,
    98
  );

  const cardXs = [45, 215];

  for (let i = 0; i < 2; i++) {
    stroke(
      selectedCharacter === i
        ? COLORS.red
        : COLORS.black
    );

    strokeWeight(
      selectedCharacter === i ? 4 : 1.5
    );

    fill(
      selectedCharacter === i
        ? COLORS.paleRed
        : COLORS.white
    );

    rect(cardXs[i], 112, 140, 190, 14);

    drawCharacterImage(
      i,
      cardXs[i] + 70,
      195,
      100,
      120
    );

    noStroke();
    fill(COLORS.black);
    textStyle(BOLD);
    textSize(11);

    text(
      characterNames[i],
      cardXs[i] + 70,
      270
    );

    if (selectedCharacter === i) {
      fill(COLORS.red);
      textSize(10);

      text(
        "SELECTED",
        cardXs[i] + 70,
        288
      );
    }
  }

  drawButton("NEXT", 115, 330, 170, 38);

  if (elapsed >= CHARACTER_SELECTION_DURATION) {
    gameState = "difficultySelect";
  }
}

/* DIFFICULTY SELECTION */

function drawDifficultyScreen() {
  drawHeader("DIFFICULTY");
  drawBackButton();

  const choices = [
    {
      name: "EASY",
      detail: "Slower notes",
      y: 115
    },
    {
      name: "MEDIUM",
      detail: "Moderate speed",
      y: 190
    },
    {
      name: "HARD",
      detail: "Faster notes",
      y: 265
    }
  ];

  choices.forEach((choice) => {
    const selected =
      selectedDifficulty === choice.name.toLowerCase();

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

    text(
      choice.detail,
      200,
      choice.y + 40
    );
  });

  drawButton("NEXT", 115, 345, 170, 38);
}

/* INSTRUCTIONS */

function drawInstructionsScreen() {
  drawHeader("DIRECTIONS");
  drawBackButton();

  drawPanel(28, 105, 344, 250);

  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(16);

  text(
    "Collect the falling music notes!",
    200,
    135
  );

  textStyle(NORMAL);
  textSize(12);

  text("Each note earns 1 point.", 200, 169);
  text("Miss a note and lose one red X.", 200, 193);
  text("Collect notes in a row to build a combo.", 200, 217);
  text("Catch the power-up to save an explosion.", 200, 241);
  text("Press E or tap EXPLODE to use it.", 200, 265);
  text("Move with ← → or A / D.", 200, 289);

  drawButton("START", 105, 310, 190, 36);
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
  remainingTime = GAME_TIME_LIMIT;
  lastTimerUpdate = millis();
  nextSpawnAt = millis() + 400;
  nextPowerUpAt = millis() + random(POWER_UP_SPAWN_MIN, POWER_UP_SPAWN_MAX);

  fallingNotes = [];
  powerUp = null;
  powerUpInventory = 0;
  explosionEffects = [];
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

/* POWER-UP SPAWNING */

function spawnPowerUp() {
  if (powerUp !== null) {
    return;
  }

  powerUp = {
    x: random(35, width - 35),
    y: -35,
    size: 42,
    speed: noteSpeed * 0.85
  };
}

/* DRAW POWER-UP */

function drawPowerUp() {
  if (!powerUp) {
    return;
  }

  push();

  translate(powerUp.x, powerUp.y);

  noStroke();
  fill(COLORS.red);
  circle(0, 0, powerUp.size);

  stroke(COLORS.white);
  strokeWeight(2);
  noFill();

  circle(0, 0, powerUp.size - 8);

  noStroke();
  fill(COLORS.white);
  textFont("Arial");
  textStyle(BOLD);
  textSize(21);

  text("♪", 0, -2);

  textSize(8);
  text("BOOM", 0, 13);

  pop();
}

/* POWER-UP COLLISION */

function isPowerUpCaught() {
  if (!powerUp) {
    return false;
  }

  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;

  return (
    powerUp.x + powerUp.size / 2 > playerLeft &&
    powerUp.x - powerUp.size / 2 < playerRight &&
    powerUp.y + powerUp.size / 2 > playerTop &&
    powerUp.y - powerUp.size / 2 < playerBottom
  );
}

/* COLLECT POWER-UP */

function collectPowerUp() {
  powerUpInventory += 1;

  floatingMessages.push({
    text: "EXPLOSION STORED!",
    x: powerUp.x,
    y: powerUp.y - 20,
    until: millis() + 1100
  });

  playCoinSound();

  powerUp = null;

  nextPowerUpAt =
    millis() +
    random(POWER_UP_SPAWN_MIN, POWER_UP_SPAWN_MAX);
}

/* DRAW MOBILE POWER-UP BUTTON */

function drawPowerUpButton() {
  const buttonX = 292;
  const buttonY = 350;
  const buttonW = 98;
  const buttonH = 38;

  stroke(COLORS.black);
  strokeWeight(1.5);

  fill(
    powerUpInventory > 0
      ? COLORS.red
      : COLORS.lightGray
  );

  rect(
    buttonX,
    buttonY,
    buttonW,
    buttonH,
    9
  );

  noStroke();

  fill(
    powerUpInventory > 0
      ? COLORS.white
      : COLORS.gray
  );

  textFont("Arial");
  textStyle(BOLD);
  textSize(11);

  text(
    "EXPLODE ×" + powerUpInventory,
    buttonX + buttonW / 2,
    buttonY + buttonH / 2
  );
}

/* ACTIVATE NOTE EXPLOSION */

function activateNoteExplosion() {
  if (
    gameState !== "playing" ||
    powerUpInventory <= 0
  ) {
    return;
  }

  powerUpInventory -= 1;

  let notesExploded = 0;

  for (let i = fallingNotes.length - 1; i >= 0; i--) {
    const note = fallingNotes[i];

    score += 5;
    notesExploded++;

    explosionEffects.push({
      x: note.x,
      y: note.y,
      startedAt: millis(),
      duration: 450
    });

    floatingMessages.push({
      text: "+5",
      x: note.x,
      y: note.y,
      until: millis() + 900
    });

    fallingNotes.splice(i, 1);
  }

  if (notesExploded > 0) {
    floatingMessages.push({
      text: "MUSIC EXPLOSION!",
      x: 200,
      y: 125,
      until: millis() + 1300
    });

    playMilestoneEffect();

    updateHighScore();

    const milestoneMessage = checkMilestoneMessage();

    if (milestoneMessage) {
      floatingMessages.push({
        text: milestoneMessage,
        x: 200,
        y: 155,
        until: millis() + 1400
      });
    }
  } else {
    floatingMessages.push({
      text: "NO NOTES TO EXPLODE!",
      x: 200,
      y: 125,
      until: millis() + 900
    });
  }
}

/* DRAW EXPLOSION EFFECTS */

function drawExplosionEffects() {
  explosionEffects = explosionEffects.filter(
    (effect) =>
      millis() - effect.startedAt < effect.duration
  );

  explosionEffects.forEach((effect) => {
    const progress = constrain(
      (millis() - effect.startedAt) / effect.duration,
      0,
      1
    );

    const radius = 12 + progress * 35;
    const alpha = 255 * (1 - progress);

    push();

    noFill();
    stroke(214, 40, 40, alpha);
    strokeWeight(4 - progress * 2);

    circle(
      effect.x,
      effect.y,
      radius * 2
    );

    stroke(214, 40, 40, alpha * 0.7);
    strokeWeight(2);

    line(
      effect.x - radius,
      effect.y,
      effect.x + radius,
      effect.y
    );

    line(
      effect.x,
      effect.y - radius,
      effect.x,
      effect.y + radius
    );

    pop();
  });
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

  if (
    powerUp === null &&
    millis() >= nextPowerUpAt
  ) {
    spawnPowerUp();
  }

  drawGameplayHUD(true);

  updateAndDrawNotes();
  updateAndDrawPowerUp();

  drawExplosionEffects();
  drawPlayer();
  drawFloatingMessages();
  drawPowerUpButton();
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

  text("SCORE " + score, 65, 18);

  drawLifeXs();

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

/* POWER-UP MOVEMENT AND COLLISION */

function updateAndDrawPowerUp() {
  if (!powerUp) {
    return;
  }

  powerUp.y += powerUp.speed;

  drawPowerUp();

  if (isPowerUpCaught()) {
    collectPowerUp();
    return;
  }

  if (
    powerUp &&
    powerUp.y - powerUp.size / 2 > height
  ) {
    powerUp = null;

    nextPowerUpAt =
      millis() +
      random(POWER_UP_SPAWN_MIN, POWER_UP_SPAWN_MAX);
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
  text("FINAL SCORE: " + score, 200, 170);

  textSize(13);
  text("Best: " + highScore, 200, 195);

  textStyle(BOLD);
  textSize(11);
  fill(COLORS.gray);

  text("STARS EARNED", 200, 220);

  drawStarRating(earnedStars, 200, 245);

  textStyle(NORMAL);
  textSize(11);
  fill(COLORS.gray);

  text(
    "TOTAL STARS: " + totalStars,
    200,
    266
  );

  text(
    gameOverReason === "time"
      ? "You made it to the end!"
      : "You ran out of lives.",
    200,
    282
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
  awardStars();
}

/* START AND RESTART */

function beginGame() {
  score = 0;
  lives = STARTING_LIVES;
  remainingTime = GAME_TIME_LIMIT;
  earnedStars = 0;

  fallingNotes = [];
  floatingMessages = [];
  explosionEffects = [];

  powerUp = null;
  powerUpInventory = 0;
  nextPowerUpAt = 0;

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

  gameState = "loading";
  loadingStartedAt = millis();
}

function restartGame() {
  beginGame();
}

/* EXIT TO HOME SCREEN */

function exitToHome() {
  gameState = "start";

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  fallingNotes = [];
  floatingMessages = [];
  explosionEffects = [];

  powerUp = null;
  powerUpInventory = 0;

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
      "difficultySelect",
      "instructions"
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
    } else {
      gameState = "difficultySelect";
    }

    return;
  }

  /* MOBILE POWER-UP BUTTON */

  if (
    gameState === "playing" &&
    x >= 292 &&
    x <= 390 &&
    y >= 350 &&
    y <= 388
  ) {
    activateNoteExplosion();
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
      gameState = "difficultySelect";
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
      gameState = "instructions";
    }

  } else if (
    gameState === "instructions" &&
    x > 105 && x < 295 &&
    y > 310 && y < 350
  ) {
    beginGame();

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

    if (nextPowerUpAt > 0) {
      nextPowerUpAt += millis() - pausedAt;
    }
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
    key === "e" &&
    gameState === "playing"
  ) {
    event.preventDefault();
    activateNoteExplosion();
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
