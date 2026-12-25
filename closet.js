/* CLOSET AND OUTFIT SHOP */

const OUTFIT_NAMES = ["SIGNATURE FIT", "TRU SAINT SET", "GOD'S GOAT SET"];
const OUTFIT_PRICES = [0, 1000, 3000];
const CLOSET_SAVE_KEY = "blessUpGodCloset";

// Order matches OUTFIT_NAMES. First row is Player 1, second is Player 2.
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

let walletCoins = 0;
let ownedOutfits = [[0], [0]];
let equippedOutfits = [0, 0];
let closetCharacter = 0;
let closetOutfit = 0;
let lockedLabel = null;

/* SAVE AND LOAD */

try {
  const saved = JSON.parse(localStorage.getItem(CLOSET_SAVE_KEY));

  if (saved) {
    walletCoins = saved.coins;
    ownedOutfits = saved.owned;

    // Use the default if a saved outfit no longer exists.
    equippedOutfits = saved.equipped.map(
      (outfit) => (outfit < OUTFIT_NAMES.length ? outfit : 0)
    );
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

/* LOCKED LABEL (sits above the character GIF) */

function updateLockedLabel() {
  if (!lockedLabel) {
    lockedLabel = document.createElement("div");
    lockedLabel.textContent = "LOCKED";

    Object.assign(lockedLabel.style, {
      position: "absolute",
      zIndex: "11",
      pointerEvents: "none",
      transform: "translate(-50%, -50%)",
      background: "rgba(0, 0, 0, 0.35)",
      color: "#ffffff",
      fontFamily: "Arial",
      fontWeight: "bold",
      textAlign: "center"
    });

    document.body.appendChild(lockedLabel);
  }

  const locked =
    gameState === "closet" &&
    !ownedOutfits[closetCharacter].includes(closetOutfit);

  lockedLabel.style.display = locked ? "block" : "none";

  if (!locked) {
    return;
  }

  const canvasRect = gameCanvas.elt.getBoundingClientRect();
  const scaleX = canvasRect.width / width;
  const scaleY = canvasRect.height / height;

  // Center of the outfit square.
  lockedLabel.style.left =
    canvasRect.left + window.scrollX + 200 * scaleX + "px";
  lockedLabel.style.top =
    canvasRect.top + window.scrollY + 202 * scaleY + "px";

  lockedLabel.style.width = 196 * scaleX + "px";
  lockedLabel.style.padding = 8 * scaleY + "px 0";
  lockedLabel.style.fontSize = 28 * scaleX + "px";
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

  /* COIN COUNT IN THE TOP LEFT */
  const coin = noteImages[0];

  if (coin && coin.width > 0) {
    image(coin, 28, 28, 36, 36);
  }

  push();
  textAlign(LEFT, CENTER);
  textSize(18);
  text(walletCoins, 50, 29);
  pop();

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
  drawCharacterImage(closetCharacter, 200, 190, 155, 155);

  noStroke();
  fill(COLORS.black);
  textSize(12);
  text(OUTFIT_NAMES[closetOutfit], 200, 278);

  let label = "EQUIP";

  if (equippedOutfits[closetCharacter] === closetOutfit) {
    label = "EQUIPPED";
  } else if (!owned) {
    label = (walletCoins >= price ? "BUY: " : "") + price + " COINS";
  }

  drawButton(label, 115, 305, 170, 38);
  drawBackButton();
}

function leaveCloset() {
  characterElements.forEach((img, index) => {
    showOutfit(index, equippedOutfits[index]);
  });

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

  updateLockedLabel();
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
