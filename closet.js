/* CLOSET AND CHARACTER UNLOCKS */

const OUTFIT_NAMES = ["SIGNATURE FIT", "TRU SAINT SET", "GOD'S GOAT SET"];
const OUTFIT_SCORES = [0, 120, 140]; // score needed in one round
const CLOSET_SAVE_KEY = "blessUpGodOutfits3";

// Order matches OUTFIT_NAMES. First row is Player 1, second is Player 2.
const OUTFIT_FILES = [
  ["assets/Organ.gif", "assets/TSOrgan.gif", "assets/GoatOrgan.gif"],
  ["assets/Tambourine.gif", "assets/TSTambourine.gif", "assets/GoatTambourine.gif"]
];

let unlockedOutfits = [0];
let equippedOutfits = [0, 0];
let closetCharacter = 0;
let closetOutfit = 0;
let pendingUnlocks = [];
let unlockScreenStartedAt = 0;
let hasNewOutfit = false;

/* SAVE AND LOAD */

try {
  const saved = JSON.parse(localStorage.getItem(CLOSET_SAVE_KEY));

  if (saved) {
    unlockedOutfits = saved.unlocked;
    equippedOutfits = saved.equipped;
    hasNewOutfit = saved.isNew;
  }
} catch (error) {
  // Saving is optional.
}

function saveCloset() {
  try {
    localStorage.setItem(
      CLOSET_SAVE_KEY,
      JSON.stringify({
        unlocked: unlockedOutfits,
        equipped: equippedOutfits,
        isNew: hasNewOutfit
      })
    );
  } catch (error) {
    // Saving is optional.
  }
}

function showOutfit(character, outfit) {
  const img = characterElements[character];
  const file = OUTFIT_FILES[character][outfit];

  if (img && img.getAttribute("src") !== file) {
    img.src = file;
  }
}

function wearEquippedOutfits() {
  equippedOutfits.forEach((outfit, index) => showOutfit(index, outfit));
}

/* NEW CHARACTER UNLOCKED SCREEN */

function drawUnlockScreen() {
  const outfit = pendingUnlocks[0];

  drawGameplayBackground();

  noStroke();
  fill(0, 0, 0, 170);
  rect(0, 0, width, height);

  drawPanel(30, 50, 340, 300);

  noStroke();
  fill(COLORS.red);
  textFont("Arial");
  textStyle(BOLD);
  textSize(20);
  text("NEW CHARACTER UNLOCKED", 200, 85);

  fill(COLORS.black);
  textSize(14);
  text(OUTFIT_NAMES[outfit], 200, 112);

  showOutfit(0, outfit);
  showOutfit(1, outfit);
  drawCharacterImage(0, 125, 205, 150, 150);
  drawCharacterImage(1, 275, 205, 150, 150);

  drawButton("CONTINUE", 115, 298, 170, 36);
}

/* CLOSET SCREEN */

function drawHangerIcon() {
  stroke(COLORS.white);
  strokeWeight(2);
  fill(COLORS.black);
  rect(10, 10, 44, 44, 10);

  noFill();
  arc(32, 21, 9, 9, PI, TWO_PI + HALF_PI);
  line(32, 26, 32, 30);
  triangle(32, 30, 18, 43, 46, 43);

  noStroke();
  fill(COLORS.red);

  if (hasNewOutfit) {
    circle(52, 12, 14);
  }

  textFont("Arial");
  textStyle(BOLD);
  textSize(10);
  text("CLOSET", 32, 64);
  textSize(11);
  text("Score high to unlock new fits!", 200, 80);
}

function drawCloset() {
  const unlocked = unlockedOutfits.includes(closetOutfit);

  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(22);
  text("CLOSET", 200, 35);

  drawButton("PLAYER 1", 60, 70, 130, 30, closetCharacter === 0);
  drawButton("PLAYER 2", 210, 70, 130, 30, closetCharacter === 1);

  stroke(COLORS.black);
  strokeWeight(2);
  fill(unlocked ? COLORS.paleRed : COLORS.black);
  rect(100, 112, 200, 180, 18);

  drawButton("<", 45, 180, 40, 40, false);
  drawButton(">", 315, 180, 40, 40, false);

  if (unlocked) {
    showOutfit(closetCharacter, closetOutfit);
    drawCharacterImage(closetCharacter, 200, 190, 155, 155);
  } else {
    noStroke();
    fill(COLORS.white);
    textSize(90);
    text("?", 200, 195);
  }

  noStroke();
  fill(unlocked ? COLORS.black : COLORS.white);
  textSize(12);
  text(unlocked ? OUTFIT_NAMES[closetOutfit] : "MYSTERY CHARACTER", 200, 278);

  let label = "EQUIP";

  if (!unlocked) {
    label = "SCORE " + OUTFIT_SCORES[closetOutfit] + " TO UNLOCK";
  } else if (equippedOutfits[closetCharacter] === closetOutfit) {
    label = "EQUIPPED";
  }

  drawButton(label, 90, 305, 220, 38);
  drawBackButton();
}

function leaveCloset() {
  wearEquippedOutfits();
  openCharacterSelect();
}

function pressCloset(x, y) {
  const total = OUTFIT_NAMES.length;

  if (x >= 15 && x <= 53 && y >= 355 && y <= 385) {
    leaveCloset();
  } else if (y >= 70 && y <= 100 && x >= 60 && x <= 340) {
    closetCharacter = x < 200 ? 0 : 1;
    closetOutfit = equippedOutfits[closetCharacter];
  } else if (y >= 180 && y <= 220 && x >= 45 && x <= 85) {
    closetOutfit = (closetOutfit + total - 1) % total;
  } else if (y >= 180 && y <= 220 && x >= 315 && x <= 355) {
    closetOutfit = (closetOutfit + 1) % total;
  } else if (
    x >= 90 && x <= 310 && y >= 305 && y <= 343 &&
    unlockedOutfits.includes(closetOutfit)
  ) {
    equippedOutfits[closetCharacter] = closetOutfit;
    saveCloset();
  }
}

/* CONNECT THE CLOSET TO THE GAME */

const originalCreateCharacterImages = createCharacterImages;
createCharacterImages = function () {
  originalCreateCharacterImages();
  wearEquippedOutfits();
};

const originalDraw = draw;
draw = function () {
  originalDraw();

  if (gameState === "closet") {
    drawCloset();
  } else if (gameState === "unlocked") {
    drawUnlockScreen();
  }
};

const originalDrawCharacterSelectScreen = drawCharacterSelectScreen;
drawCharacterSelectScreen = function () {
  originalDrawCharacterSelectScreen();
  drawHangerIcon();
};

const originalEndGame = endGame;
endGame = function (reason) {
  const wasPlaying = gameState === "playing";
  originalEndGame(reason);

  if (!wasPlaying) {
    return;
  }

  OUTFIT_SCORES.forEach((needed, outfit) => {
    if (score >= needed && !unlockedOutfits.includes(outfit)) {
      unlockedOutfits.push(outfit);
      pendingUnlocks.push(outfit);
    }
  });

  if (pendingUnlocks.length) {
    hasNewOutfit = true;
    saveCloset();
    playMilestoneEffect();
    unlockScreenStartedAt = millis();
    gameState = "unlocked";
  }
};

const originalHandlePointerPress = handlePointerPress;
handlePointerPress = function (x, y) {
  const opening =
    gameState === "characterSelect" &&
    x >= 10 && x <= 54 && y >= 10 && y <= 70;

  if (!opening && gameState !== "closet" && gameState !== "unlocked") {
    originalHandlePointerPress(x, y);
    return;
  }

  if (millis() - lastPointerActionTime < 100) {
    return;
  }

  lastPointerActionTime = millis();

  if (opening) {
    gameState = "closet";
    closetCharacter = selectedCharacter;
    closetOutfit = equippedOutfits[closetCharacter];
    hasNewOutfit = false;
    saveCloset();
  } else if (gameState === "closet") {
    pressCloset(x, y);
  } else if (
    millis() - unlockScreenStartedAt > 800 &&
    x >= 115 && x <= 285 && y >= 298 && y <= 334
  ) {
    pendingUnlocks.shift();
    unlockScreenStartedAt = millis();

    if (!pendingUnlocks.length) {
      wearEquippedOutfits();
      gameOverStartedAt = millis();
      gameState = "gameover";
    }
  }
};

const originalGetAudio = getAudioForGameState;
getAudioForGameState = function () {
  if (gameState === "closet") {
    return { key: "character", file: AUDIO_FILES.character };
  }

  return originalGetAudio();
};
