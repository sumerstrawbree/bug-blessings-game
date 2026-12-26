
/* CLOSET AND CHARACTER UNLOCKS */

const OUTFIT_NAMES = [
  "SIGNATURE FIT",
  "TRU SAINT SET",
  "GODS GOAT SET"
];

const OUTFIT_SCORES = [0, 120, 140];
const CLOSET_SAVE_KEY = "blessUpGodOutfits3";

// Order matches OUTFIT_NAMES.
// First row is Player 1, second row is Player 2.
const OUTFIT_FILES = [
  [
    "assets/Organ.gif",
    "assets/TSOrgan.gif",
    "assets/GoatOrgan.gif"
  ],
  [
    "assets/Tambourine.gif",
    "assets/TSTambourine.gif",
    "assets/GoatTambourine.gif"
  ]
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
    unlockedOutfits = saved.unlocked || [0];
    equippedOutfits = saved.equipped || [0, 0];
    hasNewOutfit = saved.isNew || false;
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
  equippedOutfits.forEach((outfit, index) => {
    showOutfit(index, outfit);
  });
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

/* STORE ICON ON CHARACTER SELECTION SCREEN */

function drawHangerIcon() {
  // Black icon background.
  stroke(COLORS.white);
  strokeWeight(2);
  fill(COLORS.black);
  rect(332, 273, 44, 44, 10);

  // Hanger hook.
  noFill();
  stroke(COLORS.white);
  strokeWeight(2);

  arc(354, 284, 9, 9, PI, TWO_PI + HALF_PI);

  // Hanger shape.
  line(354, 289, 354, 293);
  line(354, 293, 340, 306);
  line(340, 306, 368, 306);
  line(368, 306, 354, 293);

  // Red notification circle.
  if (hasNewOutfit) {
    noStroke();
    fill(COLORS.red);
    circle(364, 275, 19);

    // White notification number.
    fill(COLORS.white);
    textFont("Arial");
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, CENTER);
    text("1", 364, 275);
  }

  // Store label beneath the icon.
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(8);
  text("BLESS UP GOD", 354, 330);

  textSize(10);
  text("STORE", 354, 341);
}

/* CLOSET SCREEN */

function drawCloset() {
  const unlocked = unlockedOutfits.includes(closetOutfit);

  // Store heading.
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(21);

  text("BLESS UP GOD", 200, 25);

  textSize(13);
  text("STORE", 200, 47);

  // Character display box.
  stroke(COLORS.black);
  strokeWeight(2);
  fill(unlocked ? COLORS.paleRed : COLORS.black);
  rect(100, 75, 200, 175, 18);

  // Previous and next outfit arrows.
  drawButton("<", 45, 145, 40, 40, false);
  drawButton(">", 315, 145, 40, 40, false);

  // Character or locked outfit.
  if (unlocked) {
    showOutfit(closetCharacter, closetOutfit);

    drawCharacterImage(
      closetCharacter,
      200,
      155,
      145,
      145
    );
  } else {
    noStroke();
    fill(COLORS.white);
    textFont("Arial");
    textStyle(BOLD);
    textSize(90);
    text("?", 200, 160);
  }

  // Outfit name.
  noStroke();
  fill(unlocked ? COLORS.black : COLORS.white);
  textFont("Arial");
  textStyle(BOLD);
  textSize(12);

  text(
    unlocked
      ? OUTFIT_NAMES[closetOutfit]
      : "MYSTERY OUTFIT",
    200,
    235
  );

  // Player selection buttons.
  // These are now between the character box and EQUIP.
  drawButton(
    "PLAYER 1",
    50,
    260,
    140,
    30,
    closetCharacter === 0
  );

  drawButton(
    "PLAYER 2",
    210,
    260,
    140,
    30,
    closetCharacter === 1
  );

  // Equip or unlock button.
  let label = "EQUIP";

  if (!unlocked) {
    label = OUTFIT_SCORES[closetOutfit] + " COINS TO UNLOCK";
  } else if (
    equippedOutfits[closetCharacter] === closetOutfit
  ) {
    label = "EQUIPPED";
  }

  drawButton(label, 90, 310, 220, 38);

  // NEXT button replaces the old back button.
  drawButton("NEXT", 115, 355, 170, 30);
}

/* LEAVE STORE */

function leaveCloset() {
  wearEquippedOutfits();
  openLevelSelect();
}

/* STORE TOUCH AND MOUSE CONTROLS */

function pressCloset(x, y) {
  const total = OUTFIT_NAMES.length;

  // Player selection buttons.
  if (y >= 260 && y <= 290) {
    if (x >= 50 && x <= 190) {
      closetCharacter = 0;
      closetOutfit = equippedOutfits[closetCharacter];
      return;
    }

    if (x >= 210 && x <= 350) {
      closetCharacter = 1;
      closetOutfit = equippedOutfits[closetCharacter];
      return;
    }
  }

  // Previous outfit.
  if (
    y >= 145 && y <= 185 &&
    x >= 45 && x <= 85
  ) {
    closetOutfit =
      (closetOutfit + total - 1) % total;

    return;
  }

  // Next outfit.
  if (
    y >= 145 && y <= 185 &&
    x >= 315 && x <= 355
  ) {
    closetOutfit =
      (closetOutfit + 1) % total;

    return;
  }

  // Equip outfit.
  if (
    x >= 90 && x <= 310 &&
    y >= 310 && y <= 348 &&
    unlockedOutfits.includes(closetOutfit)
  ) {
    equippedOutfits[closetCharacter] = closetOutfit;
    saveCloset();

    return;
  }

  // NEXT button.
  if (
    x >= 115 && x <= 285 &&
    y >= 355 && y <= 385
  ) {
    leaveCloset();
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

/* ADD STORE ICON TO CHARACTER SELECTION */

const originalDrawCharacterSelectScreen =
  drawCharacterSelectScreen;

drawCharacterSelectScreen = function () {
  originalDrawCharacterSelectScreen();
  drawHangerIcon();
};

/* CHECK FOR NEW OUTFIT UNLOCKS */

const originalEndGame = endGame;

endGame = function (reason) {
  const wasPlaying = gameState === "playing";

  originalEndGame(reason);

  if (!wasPlaying) {
    return;
  }

  OUTFIT_SCORES.forEach((needed, outfit) => {
    if (
      score >= needed &&
      !unlockedOutfits.includes(outfit)
    ) {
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

/* STORE ICON AND SCREEN INPUT */

const originalHandlePointerPress = handlePointerPress;

handlePointerPress = function (x, y) {
  // Store icon is now on the right side of the
  // CHOOSE PLAYER text and countdown.
  const opening =
    gameState === "characterSelect" &&
    x >= 332 && x <= 376 &&
    y >= 273 && y <= 317;

  if (
    !opening &&
    gameState !== "closet" &&
    gameState !== "unlocked"
  ) {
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

    // Clear the new outfit notification when the store opens.
    hasNewOutfit = false;
    saveCloset();

  } else if (gameState === "closet") {
    pressCloset(x, y);

  } else if (
    gameState === "unlocked" &&
    millis() - unlockScreenStartedAt > 800 &&
    x >= 115 && x <= 285 &&
    y >= 298 && y <= 334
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

/* STORE AUDIO */

const originalGetAudio = getAudioForGameState;

getAudioForGameState = function () {
  if (gameState === "closet") {
    return null;
  }

  return originalGetAudio();
};
