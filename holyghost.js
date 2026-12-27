const HOLY_GHOST_DURATION = 10; // seconds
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

//flash during the last 2 seconds (used by script.js)

function shouldFlashHolyGhostCharacter() {
  return (
    isShieldActive() &&
    (remainingTime - shieldEndsAt) * 1000 <= HOLY_GHOST_WARNING_TIME &&
    floor(millis() / HOLY_GHOST_FLASH_SPEED) % 2 === 0
  );
}

//load the images

const holyOriginalPreload = preload;
preload = function () {
  holyOriginalPreload();
  HolyGhostImage = loadImage("assets/HolyGhost.png");

  SHOUT_FILES.forEach((file) => {
    new Image().src = file;
  });
};

//reset each round

const holyOriginalBeginGame = beginGame;
beginGame = function () {
  holyOriginalBeginGame();

  holyGhost = null;
  holyGhostSpawned = false;
  shieldEndsAt = null;
  holyGhostDropTime = remainingTime * random(0.2, 0.35);
};

//drop and catch the holy ghost power-up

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
      playOneShot(holyGhostAudio);
      playOneShot(shoutTrackAudio, 1.0);
    } else if (holyGhost.y - holyGhost.size / 2 > height) {
      holyGhost = null;
    }
  }

  holyOriginalMessages();
};

//boulders pass through while shield is active

const holyOriginalBoulderCaught = isBoulderCaught;
isBoulderCaught = function (boulder) {
  return !isShieldActive() && holyOriginalBoulderCaught(boulder);
};

//switch the character GIF when shield is active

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
    shoutTrackAudio.pause();
  }
};
