//falling down after hitting a black spirit

const FALL_DURATION = 1700;

const FALL_FILES = [
  [ //player 1
    "assets/BUGOrganFall.webp",
    "assets/TSOrganFall.webp",
    "assets/GodsGoatOrganFall.webp"
  ],
  [ //player 2
    "assets/BUGTambourineFall.webp",
    "assets/TSTambourineFall.webp",
    "assets/GodsGoatTambourineFall.webp"
  ]
];

const fallAnimations = {};
let playerFallen = false;
let fallEndTime = 0;
let fallURL = null;

//load the fall animations ahead of time
FALL_FILES.flat().forEach((file) => {
  fetch(file)
    .then((response) => (response.ok ? response.blob() : null))
    .then((blob) => {
      if (blob) {
        fallAnimations[file] = blob;
      }
    })
    .catch((error) => console.log("Could not load " + file, error));
});

function knockDownPlayer() {
  playerFallen = true;
  fallEndTime = millis() + FALL_DURATION;

  const file = FALL_FILES[selectedCharacter][equippedOutfits[selectedCharacter]];
  const blob = fallAnimations[file];

  //a new address makes the animation start from the first frame
  fallURL = blob ? URL.createObjectURL(blob) : null;
  characterElements[selectedCharacter].src = fallURL || file;
}

function getUp() {
  if (!playerFallen) {
    return;
  }

  playerFallen = false;
  wearEquippedOutfits();

  if (fallURL) {
    URL.revokeObjectURL(fallURL);
    fallURL = null;
  }
}

//fall when a black spirit takes a life

const fallOriginalBoulders = updateAndDrawBoulders;
updateAndDrawBoulders = function () {
  const livesBefore = lives;
  fallOriginalBoulders();

  if (lives < livesBefore && gameState === "playing") {
    knockDownPlayer();
  }
};

//no moving, catching or getting hit while down

const fallOriginalMove = movePlayer;
movePlayer = function () {
  if (playerFallen && millis() >= fallEndTime) {
    getUp();
  }

  if (!playerFallen) {
    fallOriginalMove();
  }
};

const fallOriginalNoteCaught = isNoteCaught;
isNoteCaught = function (note) {
  return !playerFallen && fallOriginalNoteCaught(note);
};

const fallOriginalBoulderCaught = isBoulderCaught;
isBoulderCaught = function (boulder) {
  return !playerFallen && fallOriginalBoulderCaught(boulder);
};

const fallOriginalGhostCaught = isHolyGhostCaught;
isHolyGhostCaught = function (holyGhost) {
  return !playerFallen && fallOriginalGhostCaught(holyGhost);
};

//pausing also pauses the 2 seconds

const fallOriginalResume = resumeGame;
resumeGame = function () {
  if (gameState === "paused" && playerFallen) {
    fallEndTime += millis() - pausedAt;
  }

  fallOriginalResume();
};

//get up when the round ends, restarts or is exited

const fallOriginalBegin = beginGame;
beginGame = function () {
  getUp();
  fallOriginalBegin();
};

const fallOriginalExit = exitToHome;
exitToHome = function () {
  getUp();
  fallOriginalExit();
};

const fallOriginalEnd = endGame;
endGame = function (reason) {
  getUp();
  fallOriginalEnd(reason);
};

//make the fall animations a little larger

const FALL_SCALE = 1.3;

//order: player 1, player 2
const FALL_OFFSET_X = [7, 10];
const FALL_OFFSET_Y = [10, 10];

const fallOriginalDrawPlayer = drawPlayer;
drawPlayer = function () {
  if (!playerFallen) {
    fallOriginalDrawPlayer();
    return;
  }

  drawCharacterImage(
    selectedCharacter,
    player.x + FALL_OFFSET_X[selectedCharacter],
    player.y + FALL_OFFSET_Y[selectedCharacter],
    player.width * FALL_SCALE,
    player.height * FALL_SCALE
  );
};
