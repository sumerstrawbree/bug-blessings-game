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

  showOutfit(0, outfit);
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
