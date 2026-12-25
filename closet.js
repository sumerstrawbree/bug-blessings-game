/* CLOSET AND OUTFIT SHOP */

const OUTFIT_PRICES = [0, 150, 300, 500, 750, 1000];
const CLOSET_SAVE_KEY = "blessUpGodCloset";

// First file = default outfit. Replace the other five with new outfits later.
const OUTFIT_FILES = [
  [
    "assets/Organ.gif",
    "assets/Organ.gif",
    "assets/Organ.gif",
    "assets/Organ.gif",
    "assets/Organ.gif",
    "assets/Organ.gif"
  ],
  [
    "assets/Tambourine.gif",
    "assets/Tambourine.gif",
    "assets/Tambourine.gif",
    "assets/Tambourine.gif",
    "assets/Tambourine.gif",
    "assets/Tambourine.gif"
  ]
];

let walletCoins = 0;
let ownedOutfits = [[0], [0]];
let equippedOutfits = [0, 0];
let closetCharacter = 0;
let closetOutfit = 0;

/* SAVE AND LOAD */

try {
  const saved = JSON.parse(localStorage.getItem(CLOSET_SAVE_KEY));

  if (saved) {
    walletCoins = saved.coins;
    ownedOutfits = saved.owned;
    equippedOutfits = saved.equipped;
  }
} catch (error) {
  // Saving is optional.
}

function saveCloset() {
  try {
    localStorage.setItem(
      CLOSET_SAVE_KEY,
      JSON.stringify({
        coins: walletCoins,
        owned: ownedOutfits,
        equipped: equippedOutfits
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
}

function drawCloset() {
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(22);
  text("CLOSET", 200, 28);
  textSize(14);
  text("MY COINS: " + walletCoins, 200, 52);

  drawButton("PLAYER 1", 60, 70, 130, 30, closetCharacter === 0);
  drawButton("PLAYER 2", 210, 70, 130, 30, closetCharacter === 1);

  stroke(COLORS.black);
  strokeWeight(2);
  fill(COLORS.paleRed);
  rect(100, 112, 200, 180, 18);

  drawButton("<", 45, 180, 40, 40, false);
  drawButton(">", 315, 180, 40, 40, false);

  const owned = ownedOutfits[closetCharacter].includes(closetOutfit);
  const price = OUTFIT_PRICES[closetOutfit];

  showOutfit(closetCharacter, closetOutfit);
  characterElements[closetCharacter].style.filter =
    owned ? "none" : "brightness(0.3)";
  drawCharacterImage(closetCharacter, 200, 190, 155, 155);

  noStroke();
  fill(COLORS.black);
  textSize(12);
  text(
    (closetOutfit === 0 ? "SIGNATURE FIT" : "OUTFIT " + closetOutfit) +
      (owned ? "" : "  (LOCKED)"),
    200,
    278
  );

  let label = "WEAR";

  if (equippedOutfits[closetCharacter] === closetOutfit) {
    label = "EQUIPPED";
  } else if (!owned) {
    label = (walletCoins >= price ? "BUY: " : "") + price + " COINS";  }

  drawButton(label, 115, 305, 170, 38);
  drawBackButton();
}

function leaveCloset() {
  characterElements.forEach((img, index) => {
    img.style.filter = "none";
    showOutfit(index, equippedOutfits[index]);
  });

  openCharacterSelect();
}

function pressCloset(x, y) {
  if (x >= 15 && x <= 53 && y >= 355 && y <= 385) {
    leaveCloset();
  } else if (y >= 70 && y <= 100 && x >= 60 && x <= 340) {
    characterElements[closetCharacter].style.filter = "none";
    closetCharacter = x < 200 ? 0 : 1;
    closetOutfit = equippedOutfits[closetCharacter];
  } else if (y >= 180 && y <= 220 && x >= 45 && x <= 85) {
    closetOutfit = (closetOutfit + 5) % 6;
  } else if (y >= 180 && y <= 220 && x >= 315 && x <= 355) {
    closetOutfit = (closetOutfit + 1) % 6;
  } else if (x >= 115 && x <= 285 && y >= 305 && y <= 343) {
    const owned = ownedOutfits[closetCharacter];
    const price = OUTFIT_PRICES[closetOutfit];

    if (!owned.includes(closetOutfit)) {
      if (walletCoins < price) {
        return;
      }

      walletCoins -= price;
      owned.push(closetOutfit);
    }

    equippedOutfits[closetCharacter] = closetOutfit;
    saveCloset();
  }
}

/* CONNECT THE CLOSET TO THE GAME */

const originalCreateCharacterImages = createCharacterImages;
createCharacterImages = function () {
  originalCreateCharacterImages();
  equippedOutfits.forEach((outfit, index) => showOutfit(index, outfit));
};

const originalDraw = draw;
draw = function () {
  originalDraw();

  if (gameState === "closet") {
    drawCloset();
  }
};

const originalDrawCharacterSelectScreen = drawCharacterSelectScreen;
drawCharacterSelectScreen = function () {
  originalDrawCharacterSelectScreen();
  drawHangerIcon();
};

const originalHandlePointerPress = handlePointerPress;
handlePointerPress = function (x, y) {
  const opening =
    gameState === "characterSelect" &&
    x >= 10 && x <= 54 && y >= 10 && y <= 54;

  if (!opening && gameState !== "closet") {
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
  } else {
    pressCloset(x, y);
  }
};

const originalGetAudio = getAudioForGameState;
getAudioForGameState = function () {
  if (gameState === "closet") {
    return { key: "character", file: AUDIO_FILES.character };
  }

  return originalGetAudio();
};

const originalEndGame = endGame;
endGame = function (reason) {
  const wasPlaying = gameState === "playing";
  originalEndGame(reason);

  if (wasPlaying) {
    walletCoins += score;
    saveCloset();
  }
};
