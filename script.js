const GAME_TITLE = "BLESS UP GOD";
const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "blessUpGodGameHighScore";

const DISCOUNT_SCORE = 150;
const DISCOUNT_CODE = "IWON";
let discountEarned = false;

const COLORS = {
  white: "#ffffff",
  black: "#000000",
  red: "#ff0000",
  paleRed: "#FCE8E8",
  gray: "#666666",
  lightGray: "#EDEDED"
};

const characterFiles = [
  "assets/Organ.webp",
  "assets/Tambourine.webp"
];

const characterNames = [
  "PLAYER 1",
  "PLAYER 2"
];

const noteFiles = [
  "assets/Coin1.webp"
];

//assets

let HomeFadeImage;
let BUGLogoImage;
let AngelImage;
let LostAngelImage;
let BoulderImage;
let MoneyBagImage;
let HolyGhostImage;
let GameplayBackgroundImage;
let ChoirBGImage;
let discountTicketImage;

let characterElements = [];
let noteImages = [];

let homeMusicNotes = [];
let nextHomeNoteAt = 0;
let nextHomeNoteCharacter = 0;

const HOME_NOTE_SYMBOLS = ["♪", "♫", "♬"];

let cardMusicNotes = [[], []];
let nextCardNoteAt = [0, 0];

//intro loading

let introLoadingStartedAt = 0;
const INTRO_LOADING_DURATION = 2400;
let introReady = false;

//audio

const AUDIO_FILES = {
  home: "audio/OfficialBUGIntro.mp3",
  gameplay: "audio/OfficialBUGGameplay.mp3",
  coin: "audio/Coin.mp3",
  rock: "audio/Rock.mp3",

  choosePlayer: "audio/CHOOSEPLAYER.mp3",
  chooseDifficulty: "audio/CHOOSEDIFFICULTY.mp3",
  gameOver: "audio/GAMEOVER.mp3",
  hallelujah: "audio/HALEJUEA.mp3",
  holyGhost: "audio/HOLYGHOST.mp3",
  shoutTrack: "audio/ShoutTrack.mp3",

  blessed: "audio/BLESSED.mp3",
  superBlessed: "audio/SUPERBLESSED.mp3",
  ultraBlessed: "audio/ULTRABLESSED.mp3",
  //overcomer: "audio/OVERCOMER.wav"
};

let audioContext;
let audioGainNodes = new Map();

function setupAudioAmplification() {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

//browsers keep audio suspended until the player taps, clicks or presses a key

function isAudioBlocked() {
  return Boolean(audioContext) && audioContext.state !== "running";
}

function resumeAudioContext() {
  if (isAudioBlocked()) {
    audioContext.resume().catch((error) => {
      console.log("Audio could not resume.", error);
    });
  }
}

function handleAudioGesture() {
  resumeAudioContext();
  syncBackgroundAudio();

  //play the sound the browser blocked at the start of this tap
  if (blockedSound) {
    const audio = blockedSound;
    blockedSound = null;
    playOneShot(audio);
  }

  unlockAudio();
}

function amplifyAudio(audio, volume = 1.5) {
  if (!audio || !audioContext) return;

  let gainNode = audioGainNodes.get(audio);

  if (!gainNode) {
    const source = audioContext.createMediaElementSource(audio);
    gainNode = audioContext.createGain();

    source.connect(gainNode);
    gainNode.connect(audioContext.destination);

    audioGainNodes.set(audio, gainNode);
  }

  gainNode.gain.value = volume;
  audio.volume = 1;
}

let backgroundAudio = null;
let effectAudio = null;
let coinAudio = null;
let rockAudio = null;

let choosePlayerAudio = null;
let chooseDifficultyAudio = null;
let gameOverAudio = null;
let hallelujahAudio = null;
let holyGhostAudio = null;
let shoutTrackAudio = null;
let shoutTrackActive = false;

let blessedAudio = null;
let superBlessedAudio = null;
let ultraBlessedAudio = null;
//let overcomerAudio = null;

let currentAudioKey = null;
let backgroundAudioPaused = false;
let audioUnlocked = false;
let audioUnlocking = false;
let blockedSound = null;
const unlockedSounds = new Set();
const soundsBeingUnlocked = new Set();

//game state

let selectedCharacter = 0;
let selectedDifficulty = "easy";
let selectedLevel = 1;

let gameState = "introLoading";
let gameCanvas;

let player = {
  x: 200,
  y: 325,
  width: 100,
  height: 120,
  speed: 5
};

//gameplay variables

let totalCoinsToSpawn = 50;
let coinsSpawned = 0;

let fallingNotes = [];
let fallingBoulders = [];

let nextMoneyBagSpawnTime = 0;
let moneyBagSpawned = false;

let moneyBag = null;

const SPECIAL_ITEM_SPAWN_GAP = 7000;

let holyGhostPickups = [];
let nextHolyGhostSpawnTime = 0;
let holyGhostSpawnedThisRound = false;

let spawnInterval = 1050;
let noteSpeed = 2.5;
let boulderSpawnInterval = 4500;
let nextSpawnAt = 0;
let nextBoulderSpawnAt = 0;

let score = 0;
let lives = STARTING_LIVES;
let highScore = 0;

let remainingTime = 90;
let lastTimerUpdate = 0;

let floatingMessages = [];

//milestone tracking

let milestonesShown = {
  25: false,
  50: false,
  75: false,
  100: false
};

//screen timers

let loadingStartedAt = 0;
let preparationStartedAt = 0;
let characterSelectionStartedAt = 0;
let levelSelectionStartedAt = 0;
let difficultySelectionStartedAt = 0;
let pausedAt = 0;

const CHARACTER_SELECTION_DURATION = 10000;
const LEVEL_SELECTION_DURATION = 5000;
const DIFFICULTY_SELECTION_DURATION = 5000;

const GET_READY_DURATION = 1000;
const COUNTDOWN_DURATION = 3000;
const GO_DURATION = 500;

const HOLY_GHOST_FLASH_SPEED = 70;
const SHOUT_TRACK_SECONDS = 7;
const HOLY_GHOST_DURATION = SHOUT_TRACK_SECONDS * 1000;

let holyGhostActive = false;
let holyGhostEndTime = 0;

let pausedFromPreparation = false;

let movingLeft = false;
let movingRight = false;
let touchTargetX = null;

let lastPointerActionTime = 0;
let lastTouchTime = -Infinity;

const PRESS_DELAY = 300;
const GHOST_CLICK_DELAY = 1000;
let gameOverReason = "";
let gameOverStartedAt = 0;

//pictures

const pictures = [];

function loadPicture(file) {
  const img = new Image();
  img.src = file;
  pictures.push(img);

  return img;
}

function picturesLoaded() {
  return pictures.every((img) => img.complete);
}

//p5 images are kept in memory copies that iPhones can wipe,
//so draw straight from the image file instead

function drawPicture(img, x, y, w, h) {
  drawingContext.drawImage(img, x - w / 2, y - h / 2, w, h);
}

//load pictures

function loadPictures() {
  BUGLogoImage = loadPicture("assets/BUGLogo.webp");
  HomeFadeImage = loadPicture("assets/HomeFade.webp");
  AngelImage = loadPicture("assets/Angel.webp");
  LostAngelImage = loadPicture("assets/AngelLost.webp");
  BoulderImage = loadPicture("assets/BlackShadowSpirit.webp");
  MoneyBagImage = loadPicture("assets/MoneyBag1.webp");
  HolyGhostImage = loadPicture("assets/HolyGhost.webp");
  ChoirBGImage = loadPicture("assets/Choir2.webp");
  GameplayBackgroundImage = loadPicture("assets/GodBG1.webp");
  //discountTicketImage = loadPicture("assets/DiscountTicket.webp");

  noteFiles.forEach((file) => {
    noteImages.push(loadPicture(file));
  });
}

//initialize game

function setup() {
  gameCanvas = createCanvas(400, 400);

  gameCanvas.elt.setAttribute("tabindex", "0");

  gameCanvas.elt.addEventListener("pointerdown", () => {
    gameCanvas.elt.focus();
  });

  textAlign(CENTER, CENTER);

  loadPictures();

  introLoadingStartedAt = millis();

  loadHighScore();
  setupAudio();
  setupAudioAmplification();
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

  ["pointerup", "touchend", "click", "keydown"].forEach((type) => {
    window.addEventListener(type, handleAudioGesture);
  });

  window.addEventListener("resize", positionVisibleCharacters);
  window.addEventListener("scroll", positionVisibleCharacters);

  amplifyAudio(backgroundAudio, 0.5);
  amplifyAudio(holyGhostAudio, 4);
  amplifyAudio(shoutTrackAudio, 0.7);
  amplifyAudio(hallelujahAudio, 1);
  amplifyAudio(blessedAudio, 1);
  amplifyAudio(superBlessedAudio, 1);
  amplifyAudio(ultraBlessedAudio, 1);
}

//create character gif elements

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

//audio setup

function setupAudio() {
  backgroundAudio = new Audio();
  backgroundAudio.loop = true;
  backgroundAudio.volume = 1;
  backgroundAudio.preload = "auto";
  backgroundAudio.playsInline = true;

  coinAudio = new Audio(AUDIO_FILES.coin);
  coinAudio.loop = false;
  coinAudio.volume = 0.7;

  rockAudio = new Audio(AUDIO_FILES.rock);
  rockAudio.loop = false;
  rockAudio.volume = 0.8;

  choosePlayerAudio = new Audio(AUDIO_FILES.choosePlayer);
  choosePlayerAudio.loop = false;
  choosePlayerAudio.volume = 0.8;

  chooseDifficultyAudio = new Audio(AUDIO_FILES.chooseDifficulty);
  chooseDifficultyAudio.loop = false;
  chooseDifficultyAudio.volume = 0.8;

  gameOverAudio = new Audio(AUDIO_FILES.gameOver);
  gameOverAudio.loop = false;
  gameOverAudio.volume = 0.8;

  hallelujahAudio = new Audio(AUDIO_FILES.hallelujah);
  hallelujahAudio.loop = false;
  hallelujahAudio.volume = 1;

  holyGhostAudio = new Audio(AUDIO_FILES.holyGhost);
  holyGhostAudio.loop = false;
  holyGhostAudio.volume = 1;

  shoutTrackAudio = new Audio(AUDIO_FILES.shoutTrack);
  shoutTrackAudio.loop = false;
  shoutTrackAudio.volume = 1;

  blessedAudio = new Audio(AUDIO_FILES.blessed);
  blessedAudio.loop = false;
  blessedAudio.volume = 1;

  superBlessedAudio = new Audio(AUDIO_FILES.superBlessed);
  superBlessedAudio.loop = false;
  superBlessedAudio.volume = 1;

  ultraBlessedAudio = new Audio(AUDIO_FILES.ultraBlessed);
  ultraBlessedAudio.loop = false;
  ultraBlessedAudio.volume = 1;

  effectAudio = new Audio(AUDIO_FILES.hallelujah);
  effectAudio.loop = false;
  effectAudio.volume = 0.8;

  //overcomerAudio = new Audio(AUDIO_FILES.overcomer);
  //overcomerAudio.loop = false;
  //overcomerAudio.volume = 1;

  const allSounds = [
    backgroundAudio,
    effectAudio,
    coinAudio,
    rockAudio,
    choosePlayerAudio,
    chooseDifficultyAudio,
    gameOverAudio,
    hallelujahAudio,
    holyGhostAudio,
    shoutTrackAudio,
    blessedAudio,
    superBlessedAudio,
    ultraBlessedAudio,
    //overcomerAudio
  ];

  allSounds.forEach((audio) => {
    if (!audio) {
      return;
    }

    audio.preload = "auto";
    audio.playsInline = true;

    try {
      audio.load();
    } catch (error) {
      console.log("Audio could not preload.", error);
    }
  });
}

/* MOBILE AUDIO UNLOCKING */

function unlockAudio() {
  if (audioUnlocked || audioUnlocking) {
    return;
  }

  audioUnlocking = true;

  const sounds = [
    effectAudio,
    coinAudio,
    rockAudio,
    choosePlayerAudio,
    chooseDifficultyAudio,
    gameOverAudio,
    hallelujahAudio,
    holyGhostAudio,
    shoutTrackAudio,
    blessedAudio,
    superBlessedAudio,
    ultraBlessedAudio,
    //overcomerAudio
  ];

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
    //never interrupt a sound that is ready or already playing
    if (!audio || unlockedSounds.has(audio) || !audio.paused) {
      resolve(true);
      return;
    }

    soundsBeingUnlocked.add(audio);

    const originalMuted = audio.muted;
    audio.muted = true;

    try {
      audio.currentTime = 0;
    } catch (error) {
      // Audio may not have loaded yet.
    }

    let playPromise;

    try {
      playPromise = audio.play();
    } catch (error) {
      soundsBeingUnlocked.delete(audio);
      audio.muted = originalMuted;
      resolve(false);
      return;
    }

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          unlockedSounds.add(audio);

          //the game started this sound for real, so let it play
          if (!soundsBeingUnlocked.delete(audio)) {
            resolve(true);
            return;
          }

          audio.pause();

          try {
            audio.currentTime = 0;
          } catch (error) {
            // Audio may not have loaded yet.
          }

          audio.muted = originalMuted;
          resolve(true);
        })
        .catch(() => {
          soundsBeingUnlocked.delete(audio);
          audio.muted = originalMuted;
          resolve(false);
        });
    } else {
      soundsBeingUnlocked.delete(audio);
      unlockedSounds.add(audio);
      audio.pause();
      audio.muted = originalMuted;
      resolve(true);
    }
  });
}

//background audio control

//the intro music plays from the home screen through choose difficulty

const INTRO_MUSIC_SCREENS = [
  "start",
  "characterSelect",
  "closet",
  "levelSelect",
  "difficultySelect"
];

function getAudioForGameState() {
  if (INTRO_MUSIC_SCREENS.includes(gameState)) {
    return {
      key: "home",
      file: AUDIO_FILES.home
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
    shoutTrackAudio.pause();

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
    }

    currentAudioKey = desiredAudio.key;
    backgroundAudioPaused = false;
  }

  if (updateShoutTrack()) {
    return;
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

function playOneShot(audio, volume = null) {
  if (!audio) {
    return;
  }

  if (soundsBeingUnlocked.delete(audio)) {
    audio.muted = false;
  }

  audio.pause();

  try {
    audio.currentTime = 0;
  } catch (error) {
  }

  if (volume !== null) {
    audio.volume = volume;
  }

  try {
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        if (error.name === "NotAllowedError") {
          blockedSound = audio;
        }

        console.log("Sound could not play.", error);
      });
    }
  } catch (error) {
    console.log("Sound could not play.", error);
  }
}

//shout track: replaces the gameplay music after a Holy Ghost catch

function startShoutTrack() {
  stopShoutTrack();
  shoutTrackActive = true;
  syncBackgroundAudio();
}

function stopShoutTrack() {
  shoutTrackActive = false;
  shoutTrackAudio.pause();

  try {
    shoutTrackAudio.currentTime = 0;
  } catch (error) {
  }
}

//returns true while the shout track is playing instead of the gameplay music

function updateShoutTrack() {
  if (!shoutTrackActive) {
    return false;
  }

  if (
    shoutTrackAudio.ended ||
    shoutTrackAudio.currentTime >= SHOUT_TRACK_SECONDS
  ) {
    stopShoutTrack();
    return false;
  }

  backgroundAudio.pause();

  if (shoutTrackAudio.paused) {
    const playPromise = shoutTrackAudio.play();

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        //pausing the game interrupts play(), which is not a failure
        if (error.name !== "AbortError") {
          console.log("Shout Track could not play.", error);
          stopShoutTrack();
        }
      });
    }
  }

  return true;
}

//sound effects

function playMilestoneEffect() {
  playOneShot(effectAudio);
}

function playCoinSound() {
  playOneShot(coinAudio);
}

//boulder hit sound

function playRockSound() {
  playOneShot(rockAudio);
}

//hand pointer over buttons
//each button adds its area when it is drawn

let clickAreas = [];

function addClickArea(x, y, w, h) {
  clickAreas.push({ x, y, w, h });
}

//p5 measures from outside the game's border, so take the border off
function borderOffset() {
  const canvas = gameCanvas.elt;
  return canvas.clientLeft * width / canvas.clientWidth;
}

function updatePointer() {
  const x = mouseX - borderOffset();
  const y = mouseY - borderOffset();

  const overButton = clickAreas.some(
    (area) =>
      x >= area.x && x <= area.x + area.w &&
      y >= area.y && y <= area.y + area.h
  );

  gameCanvas.elt.style.cursor = overButton ? "pointer" : "default";
  clickAreas = [];
}

//main draw loop

function draw() {
  updatePointer();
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
  } else if (gameState === "levelSelect") {
    drawLevelSelectScreen();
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

//intro loading screen

function drawIntroLoadingScreen() {
  const elapsed = millis() - introLoadingStartedAt;

  if (
    HomeFadeImage &&
    HomeFadeImage.width > 0
  ) {
    drawPicture(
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
    picturesLoaded() ? 1 : 0.99
  );

  //the browser only allows sound after a tap, so PLAY starts the music
  if (progress >= 1) {
    introReady = true;
    drawButton("PLAY", 135, 285, 130, 38);
  } else {
    drawIntroLoadingBar(progress);
  }
}

//intro loading bar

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
  fill(COLORS.white);

  rect(
    barX,
    barY,
    barWidth * progress,
    barHeight,
    8
  );

  push();

  textFont("Arial");
  textStyle(BOLD);
  textSize(16);
  stroke(COLORS.black);
  strokeWeight(3);
  fill(COLORS.white);

  text("Loading...", width / 2, barY - 20);
  text(floor(progress * 100) + "%", width / 2, barY + 32);

  pop();
}

//character visibility

function syncCharacterVisibility() {
  let visibleCharacters = [];

  if (
    gameState === "start" ||
    gameState === "characterSelect"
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

    img.style.opacity = "1";
  });
}

//high score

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
      // Local storage is optional.
    }
  }
}

//milestone messages

function checkMilestoneMessage() {
  const milestones = [
    {
      //score: 100,
      //message: "Overcomer!",
      //audio: overcomerAudio
    },
    {
      score: 100,
      message: "Ultra Blessed!",
      audio: ultraBlessedAudio
    },
    {
      score: 50,
      message: "Super Blessed!",
      audio: superBlessedAudio
    },
    {
      score: 25,
      message: "Blessed!",
      audio: blessedAudio
    }
  ];

  for (const milestone of milestones) {
    if (
      milestone.score !== undefined &&
      score >= milestone.score &&
      !milestonesShown[milestone.score]
    ) {
      milestonesShown[milestone.score] = true;

      playOneShot(milestone.audio);

      return milestone.message;
    }
  }

  return null;
}

//ui elements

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
  addClickArea(x, y, w, h);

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

//icon buttons

function drawIconButton(symbol, x, y, size) {
  addClickArea(x, y, size, size);

  stroke(COLORS.black);
  strokeWeight(1.5);
  fill(COLORS.black);

  rect(x, y, size, size, 12);

  noStroke();
  fill(COLORS.white);

  if (symbol === "X") {
    textFont("Arial");
    textStyle(BOLD);
    textSize(31);
    text("×", x + size / 2, y + size / 2 - 1);

  } else if (symbol === "TRY AGAIN") {
    textFont("Arial");
    textStyle(BOLD);
    textSize(34);
    text("↻", x + size / 2, y + size / 2 - 1);

  } else {
    noStroke();
    fill(COLORS.white);

    triangle(
      x + size * 0.38,
      y + size * 0.27,
      x + size * 0.38,
      y + size * 0.73,
      x + size * 0.72,
      y + size * 0.50
    );
  }
}

//top-right pause icon

function drawPauseIcon() {
  addClickArea(352, 5, 40, 38);

  noStroke();
  fill(COLORS.black);
  rect(352, 5, 40, 38, 10);

  fill(COLORS.white);
  rect(364, 15, 5, 18, 2);
  rect(375, 15, 5, 18, 2);
}

//life indicators

function drawLifeIcons() {
  for (let i = 0; i < STARTING_LIVES; i++) {
    const x = 298 + i * 38;
    const y = 68;

    const angel = i < lives ? AngelImage : LostAngelImage;

    if (angel && angel.width > 0) {
      drawPicture(angel, x, y, 34, 34);
    } else {
      noStroke();
      fill(i < lives ? COLORS.red : 110);
      textSize(25);
      text("♥", x, y);
    }
  }
}

//game header

function drawHeader(subtitle) {
  fill(COLORS.black);
  noStroke();
  textFont("Arial");
  textStyle(BOLD);
  textSize(25);

  text(GAME_TITLE, 200, subtitle ? 35 : 55);

  if (subtitle) {
    textStyle(NORMAL);
    textSize(12);
    fill(COLORS.gray);
    text(subtitle, 200, 62);
  }
}

//back button

function drawBackButton() {
  addClickArea(15, 355, 38, 30);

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

//floating home screen music notes

function getNextHomeNoteCharacterX() {
  const characterX =
    nextHomeNoteCharacter === 0 ? 70 : 340;

  nextHomeNoteCharacter = 1 - nextHomeNoteCharacter;

  return characterX;
}

function spawnHomeMusicNote() {
  homeMusicNotes.push({
    x: getNextHomeNoteCharacterX() + random(-18, 18),
    y: random(250, 270),
    symbol: random(HOME_NOTE_SYMBOLS),
    size: random(19, 29),
    speed: random(0.8, 1.5),
    drift: random(-0.35, 0.35),
    alpha: 255
  });
}

function drawHomeMusicNotes() {
  if (millis() >= nextHomeNoteAt) {
    spawnHomeMusicNote();
    nextHomeNoteAt = millis() + 800;
  }

  for (let i = homeMusicNotes.length - 1; i >= 0; i--) {
    const note = homeMusicNotes[i];

    note.y -= note.speed;
    note.x += note.drift;
    note.alpha -= 0.7;

    push();

    textFont("Arial");
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    textSize(note.size);

    stroke(255, note.alpha);
    strokeWeight(1.5);
    fill(0, 0, 0, note.alpha);

    text(note.symbol, note.x, note.y);

    pop();

    if (note.y < -25 || note.alpha <= 0) {
      homeMusicNotes.splice(i, 1);
    }
  }
}

//home screen

function drawStartScreen() {
  background(COLORS.black);

  if (ChoirBGImage && ChoirBGImage.width > 0) {
    drawPicture(ChoirBGImage, width / 2, height / 2, width, height);
  }

  if (BUGLogoImage && BUGLogoImage.width > 0) {
    const scale = Math.min(
      280 / BUGLogoImage.width,
      115 / BUGLogoImage.height
    );

    drawPicture(
      BUGLogoImage,
      200,
      80,
      BUGLogoImage.width * scale,
      BUGLogoImage.height * scale
    );
  }

  drawHomeMusicNotes();

  drawCharacterImage(0, 74, 313, 145, 165);
  drawCharacterImage(1, 330, 300, 145, 165);

  noStroke();
  fill(0, 0, 0, 180);
  rect(160, 298, 80, 22, 11);

  fill(COLORS.white);
  textFont("Arial");
  textStyle(BOLD);
  textSize(12);
  text("BEST: " + highScore, 200, 309);

  drawButton("ENTER", 135, 330, 130, 38);
}

//holy ghost character flashing

function shouldFlashHolyGhostCharacter() {
  if (!holyGhostActive) {
    return false;
  }

  return (
    millis() < holyGhostEndTime &&
    floor(millis() / HOLY_GHOST_FLASH_SPEED) % 2 === 0
  );
}

//animated character gifs

function drawCharacterImage(index, x, y, maxW, maxH) {
  const img = characterElements[index];

  if (!img || !gameCanvas) {
    return;
  }

  const canvasRect = gameCanvas.elt.getBoundingClientRect();

  const scaleX = canvasRect.width / width;
  const scaleY = canvasRect.height / height;

  const imageScale = Math.min(maxW / 1500, maxH / 1500);

  const imageWidth = 1500 * imageScale;
  const imageHeight = 1500 * imageScale;

  img.style.width = imageWidth * scaleX + "px";
  img.style.height = imageHeight * scaleY + "px";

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

  img.style.opacity = "1";
  img.style.visibility = "visible";

  if (
    index === selectedCharacter &&
    gameState === "playing" &&
    shouldFlashHolyGhostCharacter()
  ) {
    img.style.filter = "brightness(0) invert(1)";
  } else {
    img.style.filter = "none";
  }
}

function positionVisibleCharacters() {
  if (!gameCanvas || !characterElements.length) {
    return;
  }
}

//character selection

//change clothes button

function openCharacterSelect() {
  gameState = "characterSelect";
  characterSelectionStartedAt = millis();

  playOneShot(choosePlayerAudio);
}

function drawCharacterSelectScreen() {
  drawHeader();
  drawBackButton();

  const elapsed = millis() - characterSelectionStartedAt;

  const secondsLeft = max(
    0,
    ceil((CHARACTER_SELECTION_DURATION - elapsed) / 1000)
  );

  const cardXs = [25, 235];

  for (let i = 0; i < 2; i++) {
    const selected = selectedCharacter === i;

    stroke(selected ? COLORS.red : COLORS.lightGray);
    strokeWeight(selected ? 4 : 2);
    fill(selected ? COLORS.paleRed : COLORS.white);
    rect(cardXs[i], 95, 140, 165, 18);
    addClickArea(cardXs[i], 95, 140, 165);

    drawCardMusicNotes(i, cardXs[i]);

    drawCharacterImage(i, cardXs[i] + 70, 165, 130, 130);

    noStroke();
    fill(selected ? COLORS.red : COLORS.lightGray);
    rect(cardXs[i] + 25, 228, 90, 22, 11);

    fill(selected ? COLORS.white : COLORS.black);
    textStyle(BOLD);
    textSize(11);
    text(characterNames[i], cardXs[i] + 70, 239);
  }

  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(18);

  text("CHOOSE PLAYER", 200, 290);

  fill(COLORS.black);
  textSize(23);

  text(secondsLeft, 200, 313);

  drawButton("NEXT", 115, 330, 170, 38);
  
  if (elapsed >= CHARACTER_SELECTION_DURATION) {
    openLevelSelect();
  }
}

function drawCardMusicNotes(index, cardX) {
  if (millis() >= nextCardNoteAt[index]) {
    cardMusicNotes[index].push({
      x: cardX + 70 + random(-45, 45),
      y: random(160, 185),
      symbol: random(HOME_NOTE_SYMBOLS),
      size: random(18, 25),
      alpha: 255
    });

    nextCardNoteAt[index] = millis() + 600;
  }

  push();
  drawingContext.save();

  drawingContext.beginPath();
  drawingContext.rect(cardX + 3, 98, 134, 159);
  drawingContext.clip();

  textSize(20);
  stroke(255);
  strokeWeight(1.5);

  for (let i = cardMusicNotes[index].length - 1; i >= 0; i--) {
    const note = cardMusicNotes[index][i];

    note.y -= 0.7;
    note.alpha -= 2.5;

    fill(0, 0, 0, note.alpha);
    stroke(255, note.alpha);
    textSize(note.size);
    text(note.symbol, note.x, note.y);

    if (note.alpha <= 0) {
      cardMusicNotes[index].splice(i, 1);
    }
  }

  drawingContext.restore();
  pop();
}

//level selection

function openLevelSelect() {
  gameState = "levelSelect";
  selectedLevel = 1;
  levelSelectionStartedAt = millis();
}

//draw level selection screen

function drawLevelSelectScreen() {
  drawHeader();
  drawBackButton();

  const elapsed = millis() - levelSelectionStartedAt;

  const secondsLeft = max(
    0,
    ceil((LEVEL_SELECTION_DURATION - elapsed) / 1000)
  );

  const levels = [
    {
      number: "LEVEL 1",
      status: "",
      key: 1,
      y: 92,
      available: true
    },
    {
      number: "LEVEL 2",
      status: "COMING SOON",
      key: 2,
      y: 152,
      available: false
    },
    {
      number: "LEVEL 3",
      status: "COMING SOON",
      key: 3,
      y: 212,
      available: false
    }
  ];

  levels.forEach((level) => {
    const selected =
      selectedLevel === level.key && level.available;

    stroke(COLORS.black);
    strokeWeight(1);

    fill(
      selected
        ? COLORS.red
        : COLORS.white
    );

    rect(75, level.y, 250, 48, 24);

    if (level.available) {
      addClickArea(75, level.y, 250, 48);
    }

    noStroke();

    fill(
      selected
        ? COLORS.white
        : level.available
          ? COLORS.black
          : COLORS.gray
    );

    textFont("Arial");
    textStyle(BOLD);

    if (level.available) {
      textSize(16);
      text(level.number, 200, level.y + 24);
    } else {
      textSize(14);
      text(level.number, 200, level.y + 16);

      textSize(10);
      text("COMING SOON", 200, level.y + 32);
    }
  });

  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(18);

  text("CHOOSE LEVEL", 200, 290);

  fill(COLORS.black);
  textSize(23);

  text(secondsLeft, 200, 313);

  drawButton("NEXT", 115, 330, 170, 38);

  if (elapsed >= LEVEL_SELECTION_DURATION) {
    openDifficultySelect();
  }
}

//difficulty selection

function openDifficultySelect() {
  gameState = "difficultySelect";
  difficultySelectionStartedAt = millis();

  playOneShot(chooseDifficultyAudio);
}

function drawDifficultyScreen() {
  drawHeader();
  drawBackButton();

  const elapsed = millis() - difficultySelectionStartedAt;

  const secondsLeft = max(
    0,
    ceil((DIFFICULTY_SELECTION_DURATION - elapsed) / 1000)
  );

  const choices = [
    { name: "EASY", key: "easy", y: 92 },
    { name: "MEDIUM", key: "medium", y: 152 },
    { name: "DIFFICULT", key: "hard", y: 212 }
  ];

  choices.forEach((choice) => {
    const selected = selectedDifficulty === choice.key;

    stroke(COLORS.black);
    strokeWeight(1);
    fill(selected ? COLORS.red : COLORS.white);
    rect(75, choice.y, 250, 48, 24);
    addClickArea(75, choice.y, 250, 48);

    noStroke();
    fill(selected ? COLORS.white : COLORS.black);
    textStyle(BOLD);
    textSize(16);
    text(choice.name, 200, choice.y + 24);
  });

  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(18);

  text("CHOOSE DIFFICULTY", 200, 290);

  fill(COLORS.black);
  textSize(23);

  text(secondsLeft, 200, 313);

  drawButton("START", 115, 330, 170, 38);

  if (elapsed >= DIFFICULTY_SELECTION_DURATION) {
    beginGame();
  }
}

//loading screen

function drawLoadingScreen() {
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

  rect(75, 225, 250 * progress, 16, 8);

  if (progress >= 1) {
    gameState = "preparation";
    preparationStartedAt = millis();
  }
}

//preparation countdown

function drawPreparationScreen() {
  drawGameplayBackground();

  drawGameplayHUD(true);
  drawPlayer();

  const elapsed = millis() - preparationStartedAt;

  if (elapsed < GET_READY_DURATION) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(27);

    text("GET READY...", 200, 185);
    return;
  }

  const countdownElapsed = elapsed - GET_READY_DURATION;

  if (countdownElapsed < COUNTDOWN_DURATION) {
    const countdown = 3 - floor(countdownElapsed / 1000);

    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);

    text(countdown, 200, 185);
    return;
  }

  if (countdownElapsed < COUNTDOWN_DURATION + GO_DURATION) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);

    text("GO!", 200, 185);
    return;
  }

  gameState = "playing";
  pausedFromPreparation = false;
  lastTimerUpdate = millis();

  nextSpawnAt = millis() + 400;
  nextBoulderSpawnAt = millis() + 2500;

  fallingNotes = [];
  fallingBoulders = [];
  moneyBag = null;
  moneyBagSpawned = false;
  holyGhostPickups = [];

  scheduleNextMoneyBag();
  scheduleNextHolyGhost();
}

//difficulty settings

function setDifficulty() {
  if (selectedDifficulty === "easy") {
    remainingTime = 90;
    totalCoinsToSpawn = 130;
    noteSpeed = 2;
    spawnInterval = (90 * 1000) / totalCoinsToSpawn;
    boulderSpawnInterval = 5000;
    player.speed = 5;

  } else if (selectedDifficulty === "medium") {
    remainingTime = 60;
    totalCoinsToSpawn = 160;
    noteSpeed = 3;
    spawnInterval = (60 * 1000) / totalCoinsToSpawn;
    boulderSpawnInterval = 4500;
    player.speed = 5.5;

  } else {
    remainingTime = 55;
    totalCoinsToSpawn = 190;
    noteSpeed = 3.5;
    spawnInterval = (55 * 1000) / totalCoinsToSpawn;
    boulderSpawnInterval = 3000;
    player.speed = 6;
  }

  coinsSpawned = 0;
}

//player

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
    player.x = lerp(player.x, touchTargetX, 0.35);
  }

  player.x = constrain(
    player.x,
    player.width / 2 + 5,
    width - player.width / 2 - 5
  );
}

//coin spawning

function spawnNote() {
  const type = 0;
  const size = 45;
  let x = random(28, width - 28);

  for (let attempt = 0; attempt < 20; attempt++) {
    const blocked = fallingBoulders.some(
      (boulder) => boulder.y < 30 && abs(boulder.x - x) < 65
    );

    if (!blocked) {
      break;
    }

    x = random(28, width - 28);
  }

  fallingNotes.push({
    type,
    x,
    y: -size,
    size,
    speed: noteSpeed
  });
}

//boulder spawning

function spawnBoulder() {
  fallingBoulders.push({
    x: random(40, width - 40),
    y: -75,
    size: 50,
    speed: noteSpeed * random(0.9, 1.2)
  });
}

//draw boulders

function drawBoulder(boulder) {
  if (BoulderImage && BoulderImage.width > 0) {
    drawPicture(BoulderImage, boulder.x, boulder.y, boulder.size, boulder.size);
  } else {
    fill(COLORS.gray);
    noStroke();
    circle(boulder.x, boulder.y, boulder.size);
  }
}

//update and draw boulders

function updateAndDrawBoulders() {
  for (let i = fallingBoulders.length - 1; i >= 0; i--) {
    const boulder = fallingBoulders[i];

    boulder.y += boulder.speed;

    drawBoulder(boulder);

    if (isBoulderCaught(boulder)) {
      fallingBoulders.splice(i, 1);

      if (holyGhostActive) {
        continue;
      }

      playRockSound();

      lives--;

      if (lives <= 0) {
        lives = 0;
        endGame("lives");
        return;
      }

    } else if (boulder.y - boulder.size / 2 > height) {
      fallingBoulders.splice(i, 1);
    }
  }
}

//boulder collision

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

//money bag special reward

function scheduleNextMoneyBag() {
  // Random appearance every 8–18 seconds.
  nextMoneyBagSpawnTime = millis() + random(8000, 18000);

  if (!holyGhostSpawnedThisRound) {
    nextHolyGhostSpawnTime = max(
      nextHolyGhostSpawnTime,
      nextMoneyBagSpawnTime + SPECIAL_ITEM_SPAWN_GAP
    );
  }
}

function updateAndDrawMoneyBag() {

  // Spawn the money bag once, when its random timer expires.
  if (
    moneyBag === null &&
    !moneyBagSpawned &&
    millis() >= nextMoneyBagSpawnTime
  ) {
    moneyBagSpawned = true;

    moneyBag = {
      x: random(35, width - 35),
      y: -60,
      size: 60,
      speed: noteSpeed * 0.5
    };
  }

  // Nothing to update if no money bag exists.
  if (!moneyBag) {
    return;
  }

  // Move the money bag downward.
  moneyBag.y += moneyBag.speed;

  // Draw the money bag.
  if (MoneyBagImage && MoneyBagImage.width > 0) {
    drawPicture(
      MoneyBagImage,
      moneyBag.x,
      moneyBag.y,
      moneyBag.size,
      moneyBag.size
    );
  }

  // Player catches the money bag.
  if (isNoteCaught(moneyBag)) {

    playCoinSound();
    playOneShot(hallelujahAudio);

    score += 5;

    floatingMessages.push({
      text: checkMilestoneMessage() || "MONEY BAG +5",
      x: constrain(moneyBag.x, 70, 330),
      y: moneyBag.y - 24,
      until: millis() + 1200
    });

    updateHighScore();

    moneyBag = null;

  } else if (
    moneyBag.y - moneyBag.size / 2 > height
  ) {

    // Remove the money bag if it misses the player.
    moneyBag = null;
  }
}

//holy ghost spawning

function scheduleNextHolyGhost() {
  const randomDelay = random(10000, 18000);

  nextHolyGhostSpawnTime = max(
    millis() + randomDelay,
    nextMoneyBagSpawnTime + SPECIAL_ITEM_SPAWN_GAP
  );
}

function spawnHolyGhost() {
  if (holyGhostSpawnedThisRound) {
    return;
  }

  if (!HolyGhostImage || HolyGhostImage.width <= 0) {
    return;
  }

  holyGhostSpawnedThisRound = true;

  holyGhostPickups.push({
    x: random(40, width - 40),
    y: -60,
    size: 55,
    speed: noteSpeed * 0.5,
    image: HolyGhostImage
  });
}

//holy ghost power

function activateHolyGhost(duration = 7000) {
  holyGhostActive = true;
  holyGhostEndTime = millis() + duration;

  const shoutFile = selectedCharacter === 0
    ? "assets/MaleShout.webp"
    : "assets/FemaleShout.webp";

  if (characterElements[selectedCharacter]) {
    characterElements[selectedCharacter].src = shoutFile;
  }
}

function deactivateHolyGhost() {
  holyGhostActive = false;
  holyGhostEndTime = 0;

  //switch the shout animation back to the equipped outfit
  wearEquippedOutfits();
}

function updateHolyGhostPower() {
  if (holyGhostActive && millis() >= holyGhostEndTime) {
    deactivateHolyGhost();
  }
}

//holy ghost pickup collision and movement

function updateAndDrawHolyGhostPickups() {
  if (
    holyGhostPickups.length === 0 &&
    millis() >= nextHolyGhostSpawnTime
  ) {
    spawnHolyGhost();
  }

  for (let i = holyGhostPickups.length - 1; i >= 0; i--) {
    const holyGhost = holyGhostPickups[i];

    // Move the Holy Ghost pickup downward.
    holyGhost.y += holyGhost.speed;

    // Draw the Holy Ghost pickup.
    if (holyGhost.image && holyGhost.image.width > 0) {
      drawPicture(
        holyGhost.image,
        holyGhost.x,
        holyGhost.y,
        holyGhost.size,
        holyGhost.size
      );
    }

    // Check whether the player catches the Holy Ghost.
    if (isHolyGhostCaught(holyGhost)) {
      activateHolyGhost(HOLY_GHOST_DURATION);

      playOneShot(holyGhostAudio);
      startShoutTrack();

      floatingMessages.push({
        text: "HOLY GHOST!",
        x: holyGhost.x,
        y: holyGhost.y - 25,
        until: millis() + 1200
      });

      holyGhostPickups.splice(i, 1);

    } else if (holyGhost.y - holyGhost.size / 2 > height) {
      // Remove it if it falls off the screen.
      holyGhostPickups.splice(i, 1);
    }
  }
}

//holy ghost collision detection

function isHolyGhostCaught(holyGhost) {
  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;

  return (
    holyGhost.x + holyGhost.size / 2 > playerLeft &&
    holyGhost.x - holyGhost.size / 2 < playerRight &&
    holyGhost.y + holyGhost.size / 2 > playerTop &&
    holyGhost.y - holyGhost.size / 2 < playerBottom
  );
}

//discount code badge
function drawDiscountTicket(x, y, w, h) {
  push();

  //ticket background
  stroke(COLORS.red);
  strokeWeight(2);
  fill(COLORS.white);
  rect(x - w / 2, y - h / 2, w, h, 8);

  //ticket perforation
  drawingContext.setLineDash([3, 3]);
  stroke(COLORS.red);
  strokeWeight(1);
  line(x - 12, y - h / 2 + 5, x - 12, y + h / 2 - 5);
  drawingContext.setLineDash([]);

  //discount text
  noStroke();
  fill(COLORS.red);
  textFont("Arial");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(11);
  text("20% OFF", x + 17, y - 7);

  fill(COLORS.black);
  textSize(13);
  text(DISCOUNT_CODE, x + 17, y + 8);

  pop();
}

//automatically award discount at 150 blessings
//function updateAndDrawDiscount() {
  //if (!discountEarned && score >= DISCOUNT_SCORE) {
    //discountEarned = true;
  //}

  //if (discountEarned) {
    //if (discountTicketImage && discountTicketImage.width > 0) {
      //drawPicture(discountTicketImage, 340, 115, 100, 100);
    //}
  //}
//}

//main gameplay

function playGame() {
  if (
    GameplayBackgroundImage &&
    GameplayBackgroundImage.width > 0
  ) {
    drawPicture(GameplayBackgroundImage, width / 2, height / 2, width, height);
  } else {
    background(COLORS.white);
  }
  
  updateTimer();
  updateHolyGhostPower();
  movePlayer();

  if (gameState !== "playing") {
    return;
  }

  if (
    millis() >= nextSpawnAt &&
    coinsSpawned < totalCoinsToSpawn
  ) {
    spawnNote();
    coinsSpawned++;

    nextSpawnAt = millis() + spawnInterval;
  }

  if (millis() >= nextBoulderSpawnAt) {
    spawnBoulder();

    nextBoulderSpawnAt =
      millis() + boulderSpawnInterval * random(0.8, 1.2);
  }

  updateAndDrawNotes();

  if (gameState !== "playing") {
    return;
  }

  updateAndDrawBoulders();

  if (gameState !== "playing") {
    return;
  }

  updateAndDrawMoneyBag();

  if (gameState !== "playing") {
    return;
  }

  updateAndDrawHolyGhostPickups();

  drawPlayer();
  drawFloatingMessages();

  drawGameplayHUD(true);
  //updateAndDrawDiscount();
}

//gameplay background

function drawGameplayBackground() {
  if (
    GameplayBackgroundImage &&
    GameplayBackgroundImage.width > 0
  ) {
    drawPicture(GameplayBackgroundImage, width / 2, height / 2, width, height);
  } else {
    background(COLORS.white);
  }
}

//timer

function updateTimer() {
  const now = millis();

  remainingTime = max(
    0,
    remainingTime - (now - lastTimerUpdate) / 1000
  );

  lastTimerUpdate = now;

  if (remainingTime <= 0) {
    remainingTime = 0;
    endGame("time");
  }
}

//gameplay HUD

function drawGameplayHUD(showPause) {
  noStroke();
  fill(COLORS.black);
  rect(0, 0, width, 48);

  const secs = ceil(remainingTime);

  fill(secs <= 15 ? "#FF7777" : COLORS.white);

  textFont("Arial");
  textStyle(BOLD);
  textSize(25);

  text(
    floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0"),
    200,
    24
  );

  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(14);

  text("BLESSINGS", 53, 58);
  text("RECEIVED:", 53, 72);

  textSize(34);

  text(score, 122, 67);

  drawLifeIcons();

  if (showPause) {
    drawPauseIcon();
  }
}

//coin movement and collision

function updateAndDrawNotes() {
  for (let i = fallingNotes.length - 1; i >= 0; i--) {
    const note = fallingNotes[i];

    note.y += note.speed;

    const img = noteImages[note.type];

    if (img && img.width > 0) {
      drawPicture(img, note.x, note.y, note.size, note.size);
    } else {
      noStroke();
      fill("#D4AF37");
      circle(note.x, note.y, note.size);

      noFill();
      stroke("#8C6B12");
      strokeWeight(3);
      circle(note.x, note.y, note.size * 0.72);
    }

    if (isNoteCaught(note)) {
      playCoinSound();

      score += 1;

      floatingMessages.push({
        text: "+1",
        x: note.x,
        y: note.y,
        until: millis() + 650
      });

      const milestoneMessage = checkMilestoneMessage();

      if (milestoneMessage) {
        floatingMessages.push({
          text: milestoneMessage,
          x: note.x,
          y: note.y - 24,
          until: millis() + 1200
        });
      }

      updateHighScore();
      fallingNotes.splice(i, 1);

    } else if (note.y - note.size / 2 > height) {
      fallingNotes.splice(i, 1);
    }
  }
}

//coin collision detection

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

//floating score messages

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
      message.y - (1200 - (message.until - millis())) * 0.025
    );
  });
}

//pause screen

function drawPauseScreen() {
  drawGameplayBackground();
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
  drawIconButton("TRY AGAIN", 174, 215, 52);
  drawIconButton("PLAY", 260, 215, 52);
}

//game over screen

function drawGameOverScreen() {
  drawGameplayBackground();

  noStroke();
  fill(0, 0, 0, 100);
  rect(0, 0, width, height);

  drawPanel(35, 45, 330, 310);

  textFont("Arial");
  textStyle(BOLD);

  /* COUNTING SCORE */

  const coinCount = min(score, 15);
  const elapsed = millis() - gameOverStartedAt;
  const flightTime = 700;
  const coinDelay = 100;

  let arrived = 0;

  for (let i = 0; i < coinCount; i++) {
    if (elapsed >= i * coinDelay + flightTime) {
      arrived++;
    }
  }

  const shownScore =
    coinCount > 0 ? floor(score * arrived / coinCount) : 0;

  noStroke();
  fill(COLORS.black);
  textSize(15);
  textFont("Press Start 2P");
  text(gameOverReason === "time" ? "YOU'RE AN OVERCOMER!" : "GAME OVER", 200, 75);

  textSize(14);
  text("BLESSINGS", 200, 104);
  text("RECEIVED:", 200, 121);

  fill(COLORS.red);
  textSize(22);
  text(shownScore, 200, 146);

  fill(COLORS.black);
  textSize(11);
  text("BEST:", 200, 169);

  fill(COLORS.red);
  textSize(14);
  text(highScore, 200, 185);

  if (discountEarned) {
  push();

  fill(COLORS.black);
  noStroke();
  textFont("Arial");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);

  //discount code
  //textSize(19);
  //text("IWON", 270, 148);

  //discount message
  textFont("Arial Black");
  textStyle(BOLD);
  textSize(13);
  text(
    "Use CODE: IWON for 20% OFF",
    200,
    201
  );

  textFont("Arial");
  textStyle(NORMAL);
  textSize(12);
  text("at www.BlessUpGod.com", 200, 212);

  pop();
}

  drawButton("TRY AGAIN", 105, 220, 190, 32);
  drawButton("CHANGE PLAYER", 85, 260, 230, 32, false);

  /* NEXT LEVEL BUTTON - COMING SOON */

  stroke(COLORS.black);
  strokeWeight(1.5);
  fill(COLORS.lightGray);
  rect(105, 300, 190, 38, 12);

  noStroke();
  fill(COLORS.gray);
  textFont("Arial");
  textStyle(BOLD);
  textSize(14);
  text("NEW LEVEL", 200, 312);

  textSize(10);
  text("COMING SOON", 200, 326);

  //coin icon and swooping coins

  const coin = noteImages[0];

  if (coin && coin.width > 0) {
    drawPicture(coin, 70, 110, 50, 50);

    for (let i = 0; i < coinCount; i++) {
      const t = (elapsed - i * coinDelay) / flightTime;

      if (t > 0 && t < 1) {
        drawPicture(
          coin,
          bezierPoint(70, 70, 110, 200, t),
          bezierPoint(110, 185, 200, 146, t),
          28,
          28
        );
      }
    }
  }
}

//end game

function endGame(reason) {
  if (gameState !== "playing") {
    return;
  }

  gameOverReason = reason;

if (score >= DISCOUNT_SCORE) {
  discountEarned = true;
}

gameState = "gameover";

  gameOverStartedAt = millis();

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  deactivateHolyGhost();
  stopShoutTrack();

  updateHighScore();

  playOneShot(gameOverAudio);
}

//start and restart

function beginGame() {
  score = 0;
  discountEarned = false;
  lives = STARTING_LIVES;

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  moneyBag = null;
  moneyBagSpawned = false;

  holyGhostPickups = [];
  deactivateHolyGhost();
  stopShoutTrack();
  holyGhostSpawnedThisRound = false;

  scheduleNextMoneyBag();

  if (!holyGhostSpawnedThisRound) {
    scheduleNextHolyGhost();
  }

  milestonesShown = {
    25: false,
    50: false,
    75: false,
    100: false
  };

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  pausedFromPreparation = false;

  setDifficulty();

  player.x = width / 2;
  player.y = height - 72;

  gameState = "loading";
  loadingStartedAt = millis();
}

function restartGame() {
  beginGame();
}

//exit to home screen

function exitToHome() {
  gameState = "start";

  pausedFromPreparation = false;

  movingLeft = false;
  movingRight = false;
  touchTargetX = null;

  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];

  moneyBag = null;
  holyGhostPickups = [];

  deactivateHolyGhost();
  stopShoutTrack();

  syncBackgroundAudio();
}

//mouse and touch controls

function handlePointerPress(x, y) {
  if (millis() - lastPointerActionTime < PRESS_DELAY) {
    return;
  }

  lastPointerActionTime = millis();

  //back button

  if (
    ["characterSelect", "levelSelect", "difficultySelect"].includes(gameState) &&
    x >= 15 && x <= 53 &&
    y >= 355 && y <= 385
  ) {
    if (gameState === "characterSelect") {
      gameState = "start";

    } else if (gameState === "levelSelect") {
      openCharacterSelect();

    } else if (gameState === "difficultySelect") {
      openLevelSelect();
    }

    return;
  }

  //play button on the loading screen

  if (
    gameState === "introLoading" &&
    introReady &&
    x >= 115 && x <= 285 &&
    y >= 280 && y <= 328
  ) {
    gameState = "start";
    return;
  }

  //home screen

  if (
    gameState === "start" &&
    x >= 115 && x <= 285 &&
    y >= 330 && y <= 368
  ) {
    openCharacterSelect();
    return;
  }

  //character selection

  else if (gameState === "characterSelect") {
    if (y >= 95 && y <= 260) {
      if (x >= 25 && x <= 165) {
        selectedCharacter = 0;
      }

      if (x >= 235 && x <= 375) {
        selectedCharacter = 1;
      }
    }

    if (x > 115 && x < 285 && y > 330 && y < 370) {
      openLevelSelect();
    }
  }

  //level selection

  else if (gameState === "levelSelect") {
    if (
      x >= 75 && x <= 325 &&
      y >= 92 && y <= 140
    ) {
      selectedLevel = 1;
    }

    /* LEVEL 2 AND LEVEL 3 ARE NOT AVAILABLE. */

    if (
      x > 115 && x < 285 &&
      y > 330 && y < 370 &&
      selectedLevel === 1
    ) {
      openDifficultySelect();
    }
  }

  //difficulty selection

  else if (gameState === "difficultySelect") {
    if (x >= 65 && x <= 335) {
      if (y >= 90 && y <= 145) {
        selectedDifficulty = "easy";

      } else if (y >= 150 && y <= 205) {
        selectedDifficulty = "medium";

      } else if (y >= 210 && y <= 265) {
        selectedDifficulty = "hard";
      }
    }

    if (x > 115 && x < 285 && y > 330 && y < 370) {
      beginGame();
    }
  }

  //pause button

  else if (
    (gameState === "playing" || gameState === "preparation") &&
    x >= 352 && x <= 392 &&
    y >= 5 && y <= 43
  ) {
    pauseGame();
  }

  //pause screen

  else if (gameState === "paused") {
    if (x >= 88 && x <= 140 && y >= 215 && y <= 267) {
      exitToHome();

    } else if (x >= 174 && x <= 226 && y >= 215 && y <= 267) {
      restartGame();

    } else if (x >= 260 && x <= 312 && y >= 215 && y <= 267) {
      resumeGame();
    }
  }

  //game over screen

  else if (gameState === "gameover") {
    if (x > 105 && x < 295 && y >= 217 && y <= 255) {
      restartGame();

    } else if (x > 85 && x < 315 && y >= 257 && y <= 295) {
      openCharacterSelect();
    }

    /* NEXT LEVEL IS NOT ACTIVE YET. */
  }
}

//pause and resume

function pauseGame() {
  if (gameState === "playing" || gameState === "preparation") {
    pausedFromPreparation = gameState === "preparation";

    gameState = "paused";
    pausedAt = millis();

    movingLeft = false;
    movingRight = false;
    touchTargetX = null;
  }
}

function resumeGame() {
  if (gameState === "paused") {
    const pauseDuration = millis() - pausedAt;

    if (pausedFromPreparation) {
      preparationStartedAt += pauseDuration;

      gameState = "preparation";
      pausedFromPreparation = false;

    } else {
      gameState = "playing";
      lastTimerUpdate = millis();

      nextSpawnAt += pauseDuration;
      nextBoulderSpawnAt += pauseDuration;
      nextMoneyBagSpawnTime += pauseDuration;
      nextHolyGhostSpawnTime += pauseDuration;

      if (holyGhostActive) {
        holyGhostEndTime += pauseDuration;
      }
    }
  }
}

//mouse input

function mousePressed() {
  unlockAudio();

  if (gameCanvas) {
    gameCanvas.elt.focus();
  }

  //phones send a fake mouse click after each tap, which skipped screens
  if (millis() - lastTouchTime < GHOST_CLICK_DELAY) {
    return false;
  }

  handlePointerPress(mouseX - borderOffset(), mouseY - borderOffset());
  syncBackgroundAudio();

  return false;
}

//touch input

function touchStarted() {
  lastTouchTime = millis();
  unlockAudio();

  if (gameCanvas) {
    gameCanvas.elt.focus();
  }

  if (touches.length) {
    handlePointerPress(
      touches[0].x - borderOffset(),
      touches[0].y - borderOffset()
    );

    if (gameState === "playing" || gameState === "preparation") {
      touchTargetX = touches[0].x;
    }
  }

  syncBackgroundAudio();

  return false;
}

function touchMoved() {
  if (touchTargetX !== null && touches.length) {
    touchTargetX = touches[0].x;
    return false;
  }
}

function touchEnded(event) {
  //p5 also calls this when a mouse button is released
  if (event.type.startsWith("touch")) {
    lastTouchTime = millis();
  }

  if (!touches.length) {
    touchTargetX = null;
  }
}

//keyboard controls

function handleKeyboardDown(event) {
  const key = (event.key || "").toLowerCase();

  if (event.code === "ArrowLeft" || key === "a") {
    event.preventDefault();
    movingLeft = true;
  }

  if (event.code === "ArrowRight" || key === "d") {
    event.preventDefault();
    movingRight = true;
  }

  if (
    (key === "p" || event.key === "Escape") &&
    (gameState === "playing" || gameState === "preparation")
  ) {
    pauseGame();

  } else if (
    (key === "p" || event.key === "Escape") &&
    gameState === "paused"
  ) {
    resumeGame();
  }
}

function handleKeyboardUp(event) {
  const key = (event.key || "").toLowerCase();

  if (event.code === "ArrowLeft" || key === "a") {
    movingLeft = false;
  }

  if (event.code === "ArrowRight" || key === "d") {
    movingRight = false;
  }
}

//pause the round and the music when the player switches tabs
//(syncBackgroundAudio restarts menu music when they come back)

document.addEventListener("visibilitychange", () => {
  if (!document.hidden || !backgroundAudio) {
    return;
  }

  pauseGame();
  backgroundAudio.pause();
  shoutTrackAudio.pause();
});

//reset movement when window loses focus

window.addEventListener("blur", () => {
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
});
