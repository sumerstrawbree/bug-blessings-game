/* HOLY GHOST POWER-UP */

const HOLY_GHOST_DURATION = 7; // seconds
const SHOUT_FILES = [
  "assets/MaleShout.gif",    // Player 1 (organ)
  "assets/FemaleShout.gif"   // Player 2 (tambourine)
];

let HolyGhostImage;
let holyGhost = null;
let holyGhostSpawned = false;
let holyGhostDropTime = 0;
let shieldEndsAt = null;
let normalCharacterFile = null;
let shoutCharacter = 0;

function isShieldActive() {
  return (
    (gameState === "playing" || gameState === "paused") &&
    shieldEndsAt !== null &&
    remainingTime > shieldEndsAt
  );
}

/* LOAD THE IMAGES */

const holyOriginalPreload = preload;
preload = function () {
  holyOriginalPreload();
  HolyGhostImage = loadImage("assets/HolyGhost.png");

  // Load the shout GIFs early so they appear without a delay.
  SHOUT_FILES.forEach((file) => {
    new Image().src = file;
  });
};

/* RESET EACH ROUND */

const holyOriginalBeginGame = beginGame;
beginGame = function () {
  holyOriginalBeginGame();

  holyGhost = null;
  holyGhostSpawned = false;
  shieldEndsAt = null;

  // Drop somewhere in the middle part of the round.
  holyGhostDropTime = remainingTime * random(0.25, 0.45);
};

/* DROP AND CATCH (runs only during gameplay) */

const holyOriginalMessages = drawFloatingMessages;
drawFloatingMessages = function () {
  if (!holyGhostSpawned && remainingTime <= holyGhostDropTime) {
    holyGhostSpawned = true;
    holyGhost = {
      x: random(35, width - 35),
      y: -60,
      size: 60,
      speed: noteSpeed
    };
  }

  if (holyGhost) {
    holyGhost.y += holyGhost.speed;

    if (HolyGhostImage && HolyGhostImage.width > 0) {
      image(HolyGhostImage, holyGhost.x, holyGhost.y, holyGhost.size, holyGhost.size);
    }

    if (isNoteCaught(holyGhost)) {
      shieldEndsAt = remainingTime - HOLY_GHOST_DURATION;
      holyGhost = null;
    } else if (holyGhost.y - holyGhost.size / 2 > height) {
      holyGhost = null;
    }
  }

  holyOriginalMessages();
};

/* BOULDERS PASS THROUGH WHILE PROTECTED */

const holyOriginalBoulderCaught = isBoulderCaught;
isBoulderCaught = function (boulder) {
  return !isShieldActive() && holyOriginalBoulderCaught(boulder);
};

/* SWITCH THE CHARACTER GIF */

const holyOriginalDraw = draw;
draw = function () {
  holyOriginalDraw();

  if (isShieldActive() && normalCharacterFile === null) {
    shoutCharacter = selectedCharacter;
    const img = characterElements[shoutCharacter];
    normalCharacterFile = img.getAttribute("src");
    img.src = SHOUT_FILES[shoutCharacter];
  } else if (!isShieldActive() && normalCharacterFile !== null) {
    characterElements[shoutCharacter].src = normalCharacterFile;
    normalCharacterFile = null;
  }
};
