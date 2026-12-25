# Bless Up God Game

## about

Created using JavaScript and p5.js for the Christian apparel brand, Bless Up God. (www.blessupgod.com)

A 2D pixel-style arcade catching game built with JavaScript and [p5.js](https://p5js.org/). Catch the falling blessing coins, dodge the boulders and unlock new outfits. It works with a keyboard or touch screen.

## Features

- Two playable characters: the organ player and the tambourine player
- Three difficulty levels
- Combo bonuses and milestone messages
- A money bag bonus near the end of each round
- A Holy Ghost power-up that protects you from boulders for 7 seconds
- A closet where you spend collected coins on outfits
- Saved best score, coins and outfits
- Music, sound effects, animated characters and a pause menu

## How to Play

1. Press **PLAY**, then choose your character and difficulty.
2. Move left and right to catch coins.
3. Avoid the boulders. Each hit costs one of your 3 lives.
4. Survive until the timer runs out.

### Controls

Keyboard + Touchscreen
| Move | Left / Right arrows or A / D | Touch and drag |
| Pause or resume | P or Esc | Pause button |

### Scoring

1 Coin = 1 point |
| Every 5th coin in a row | 5 bonus points |
| Money bag (last 10 seconds) | 20 points |

A boulder hit resets your combo.

### Difficulty

- Easy 
- Medium 
- Difficult 

Harder levels have faster items and more frequent drops.

## Closet

Tap the hanger on the character selection screen. Your score from each finished round is added to your coin balance.

Each character's outfits are bought separately. Progress is saved in your browser, so it doesn't carry over between devices.

## Project Structure

```text
├── index.html       Loads the game
├── style.css        Page styling
├── script.js        Main game logic
├── closet.js        Outfit shop
├── holyghost.js     Holy Ghost power-up
├── lib/             p5.js library
├── assets/          Images and animated GIFs
└── audio/           Music and sound effects
```

The script order in `index.html` matters: `script.js` must load before `closet.js` and `holyghost.js`.

## Built With

- VSCode
- JavaScript
- p5.js
- HTML and CSS
- Web Audio elements and `localStorage`

## What I Practiced

- Managing game states across multiple screens
- Collision detection and scoring logic
- Keyboard and touch controls
- Saving player progress
- Splitting features into separate files

## attributions

- Created by Sumer Strawbree.
