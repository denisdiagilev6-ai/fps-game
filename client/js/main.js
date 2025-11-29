import { Game } from './Game.js';

const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const playerNameInput = document.getElementById('player-name');
const playBtn = document.getElementById('play-btn');

let game = null;

playBtn.addEventListener('click', startGame);
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startGame();
});

function startGame() {
    const name = playerNameInput.value.trim() || 'Soldier' + Math.floor(Math.random() * 1000);
    
    menuScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    
    game = new Game(name);
    game.start();
}