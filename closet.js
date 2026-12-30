const OUTFIT_NAMES = [
  "SIGNATURE TEE",
  "TRU SAINT HOODIE & SHORTS",
  "GODS GOAT HOODIE & SHORTS"
];

const OUTFIT_SCORES = [0, 120, 150];
const CLOSET_SAVE_KEY = "blessUpGodOutfits3";

//home screen, choose player and gameplay
const OUTFIT_FILES = [
  [ //player 1
    "assets/Organ.webp",
    "assets/TSOrgan.webp",
    "assets/GoatOrgan.webp"
  ],
  [ //player 2
    "assets/Tambourine.webp",
    "assets/TSTambourine.webp",
    "assets/GoatTambourine.webp"
  ]
];

//closet screen only
const CLOSET_FILES = [
  [ //player 1
    "assets/SIGNATUREFIT.webp",
    "assets/TSFIT.webp",
    "assets/GODSGOATFIT.webp"
  ],
  OUTFIT_FILES[1] //player 2
];

let unlockedOutfits = [0];
let equippedOutfits = [0, 0];
let closetCharacter = 0;
let closetOutfit = 0;
let pendingUnlocks = [];
let unlockScreenStartedAt = 0;
let hasNewOutfit = false;
let cartOutfits = [null, null];

try {
  const saved = JSON.parse(localStorage.getItem(CLOSET_SAVE_KEY));

  if (saved) {
    unlockedOutfits = saved.unlocked || [0];
    equippedOutfits = saved.equipped || [0, 0];
    hasNewOutfit = saved.isNew || false;
  }
} catch (error) {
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
  }
}

function showOutfit(character, outfit, files = OUTFIT_FILES) {
  const img = characterElements[character];
  const file = files[character][outfit];

  if (img && img.getAttribute("src") !== file) {
    img.src = file;
  }
}

function wearEquippedOutfits() {
  equippedOutfits.forEach((outfit, index) => {
    showOutfit(index, outfit);
  });
}

//new character unlocked popup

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
  text("NEW CLOTHING UNLOCKED", 200, 85);

  fill(COLORS.black);
  textSize(14);
  text(OUTFIT_NAMES[outfit], 200, 112);

  showOutfit(0, outfit, CLOSET_FILES); // player 1 uses the closet art
  showOutfit(1, outfit);

  drawCharacterImage(0, 125, 205, 150, 150);
  drawCharacterImage(1, 275, 205, 150, 150);

  drawButton("CONTINUE", 115, 298, 170, 36);
}

//hanger icon

function drawHangerIcon() {
  //black icon background
  stroke(COLORS.white);
  strokeWeight(2);
  fill(COLORS.black);
  rect(178, 155, 44, 44, 10);
  addClickArea(178, 155, 44, 44);

  //hanger
  noFill();
  stroke(COLORS.white);
  strokeWeight(2);

  arc(200, 166, 9, 9, PI, TWO_PI + HALF_PI);

  //hanger shape
  line(200, 171, 200, 175);
  line(200, 175, 186, 188);
  line(186, 188, 214, 188);
  line(214, 188, 200, 175);

  //red notification circle
  if (hasNewOutfit) {
    noStroke();
    fill(COLORS.red);
    circle(215, 155, 19);

    //white notification number
    fill(COLORS.white);
    textFont("Arial");
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, CENTER);
    text("1", 215, 155);
  }

  //store label beneath the icon
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(10);
  text("CHANGE", 200, 208);

  textSize(10);
  text("CLOTHES", 200, 219);
}

//closet screen

function drawCloset() {
  const unlocked = unlockedOutfits.includes(closetOutfit);

  //store heading
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(21);

  text("CHANGE", 200, 27);

  textSize(21);
  text("CLOTHES", 200, 49);

  //character display box
  stroke(COLORS.black);
  strokeWeight(2);
  fill(unlocked ? COLORS.paleRed : COLORS.black);
  rect(100, 75, 200, 175, 18);

  //previous and next outfit arrows
  drawButton("<", 45, 145, 40, 40, false);
  drawButton(">", 315, 145, 40, 40, false);

  //character or locked outfit
  if (unlocked) {
    showOutfit(closetCharacter, closetOutfit, CLOSET_FILES);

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

  //outfit name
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

  //player selection buttons (between character box and equipped button)
  drawButton(
    "PLAYER 1",
    80,
    260,
    110,
    30,
    closetCharacter === 0
  );

  drawButton(
    "PLAYER 2",
    210,
    260,
    110,
    30,
    closetCharacter === 1
  );

  //equip/unlock button
  let label = "ADD TO CART";
  let buttonRed = false;

  if (!unlocked) {
    label = OUTFIT_SCORES[closetOutfit] + " COINS TO UNLOCK";
  } else if (
    cartOutfits[closetCharacter] === closetOutfit
  ) {
    label = "IN CART";
    buttonRed = true;
  }

  if (buttonRed) {
    fill(COLORS.red);
  } else {
    fill(COLORS.white);
  }

  stroke(COLORS.black);
  strokeWeight(2);
  rect(90, 305, 220, 38, 10);

  if (unlocked) {
    addClickArea(90, 305, 220, 38);
  }

  noStroke();
  fill(buttonRed ? COLORS.white : COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(14);
  textAlign(CENTER, CENTER);
  text(label, 200, 324);

  // NEXT button replaces the old back button.
  drawButton("NEXT", 115, 355, 170, 30);
}

//leave store

function leaveCloset() {
  wearEquippedOutfits();
  openLevelSelect();
}

//store touch and mouse controls

function pressCloset(x, y) {
  const total = OUTFIT_NAMES.length;

  // Player selection buttons.
  if (y >= 260 && y <= 290) {
    if (x >= 80 && x <= 190) {
      closetCharacter = 0;
      closetOutfit = equippedOutfits[closetCharacter];
      return;
    }

    if (x >= 210 && x <= 320) {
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

  // Add outfit to cart.
  if (
    x >= 90 && x <= 310 &&
    y >= 305 && y <= 343 &&
    unlockedOutfits.includes(closetOutfit)
  ) {
    cartOutfits[closetCharacter] = closetOutfit;

    // Wear the chosen outfit in the game too.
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

//connect the closet to the game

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

//add store icon to character selection

const originalDrawCharacterSelectScreen =
  drawCharacterSelectScreen;

drawCharacterSelectScreen = function () {
  originalDrawCharacterSelectScreen();
  drawHangerIcon();
};

//check for new outfit unlocks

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

    //let the unlock sound play instead of the game over voice
    gameOverAudio.pause();
    playMilestoneEffect();

    unlockScreenStartedAt = millis();
    gameState = "unlocked";
  }
};

//store icon and screen input

const originalHandlePointerPress = handlePointerPress;

handlePointerPress = function (x, y) {
  // Store icon is now on the right side of the
  // CHOOSE PLAYER text and countdown.
  const opening =
    gameState === "characterSelect" &&
    x >= 178 && x <= 222 &&
    y >= 155 && y <= 199;

  if (
    !opening &&
    gameState !== "closet" &&
    gameState !== "unlocked"
  ) {
    originalHandlePointerPress(x, y);
    return;
  }

  const pressDelay =
    typeof PRESS_DELAY === "number" ? PRESS_DELAY : 100;

  if (millis() - lastPointerActionTime < pressDelay) {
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
