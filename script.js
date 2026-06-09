const authScreen = document.getElementById('authScreen');
const gameWrapper = document.getElementById('gameWrapper');
const usernameInput = document.getElementById('usernameInput');
const levelSelect = document.getElementById('levelSelect');
const playerNameDisplay = document.getElementById('playerName');
const currentLevelDisplay = document.getElementById('currentLevelDisplay');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScore = document.getElementById('finalScore');
const newRecordMsg = document.getElementById('newRecordMsg');

const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

let currentUser = "";
let score = 0;
let highScore = 0;
let gameActive = false;

let playerX = 185; 
let roadSpeed = 4; 
const turnSpeed = 6; 

const keys = {
    ArrowLeft: false,
    ArrowRight: false
};

let enemyData = [];

function loginPlayer() {
    const name = usernameInput.value.trim();
    if (name === "") {
        alert("برجاء إدخال اسمك أولاً!");
        return;
    }
    currentUser = name;
    playerNameDisplay.innerText = currentUser;

    const selectedLevel = levelSelect.value;
    if (selectedLevel === "easy") {
        roadSpeed = 3; 
        currentLevelDisplay.innerText = "سهل";
    } else if (selectedLevel === "medium") {
        roadSpeed = 5; 
        currentLevelDisplay.innerText = "متوسط";
    } else if (selectedLevel === "hard") {
        roadSpeed = 8; 
        currentLevelDisplay.innerText = "صعب";
    }

    highScore = localStorage.getItem('carGame_highScore_' + currentUser + '_' + selectedLevel) || 0;
    highScoreDisplay.innerText = highScore;

    authScreen.style.display = 'none';
    gameWrapper.style.display = 'block';
    
    initGameElements();
    gameActive = true;
    updateGame();
}

function initGameElements() {
    const oldLines = document.querySelectorAll('.line');
    const oldEnemies = document.querySelectorAll('.enemy-car');
    oldLines.forEach(l => l.remove());
    oldEnemies.forEach(e => e.remove());
    
    enemyData = [];

    for (let i = 0; i < 5; i++) {
        let line = document.createElement('div');
        line.classList.add('line');
        line.style.top = (i * 160) + 'px';
        gameArea.appendChild(line);
    }

    for (let i = 0; i < 3; i++) {
        let enemy = document.createElement('div');
        enemy.classList.add('enemy-car');
        
        let startX = Math.floor(Math.random() * (gameArea.clientWidth - 65)) + 15;
        enemy.style.top = ((i * 220) - 400) + 'px';
        enemy.style.left = startX + 'px';
        
        const colors = [
            'linear-gradient(to top, #555500, #ffeb3b)', 
            'linear-gradient(to top, #004d40, #00bfa5)', 
            'linear-gradient(to top, #4a148c, #aa00ff)', 
            'linear-gradient(to top, #0d47a1, #29b6f6)'  
        ];
        enemy.style.background = colors[i % colors.length];
        gameArea.appendChild(enemy);

        enemyData.push({
            element: enemy,
            x: startX,
            sideSpeed: (Math.random() * 3) - 1.5, 
            changeDirectionTimer: Math.floor(Math.random() * 100) + 50 
        });
    }
}

// --- أزرار الكمبيوتر ---
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; }
});
document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = false; }
});

// --- أحداث اللمس للموبايل الموزونة هندسياً ---
// زر اليسار الفيزيائي -> يحرك السيارة يساراً قطعياً
leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowLeft = true; });
leftBtn.addEventListener('touchend', () => { keys.ArrowLeft = false; });

// زر اليمين الفيزيائي -> يحرك السيارة يميناً قطعياً
rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowRight = true; });
rightBtn.addEventListener('touchend', () => { keys.ArrowRight = false; });


function updateGame() {
    if (!gameActive) return;

    const maxRight = gameArea.clientWidth - 65; 

    if (keys.ArrowLeft && playerX > 15) { playerX -= turnSpeed; }
    if (keys.ArrowRight && playerX < maxRight) { playerX += turnSpeed; }
    player.style.left = playerX + 'px';

    let lines = document.querySelectorAll('.line');
    lines.forEach(line => {
        let top = parseInt(line.style.top);
        if (top >= 650) { top = -90; }
        line.style.top = (top + roadSpeed) + 'px';
    });

    enemyData.forEach(enemy => {
        let top = parseInt(enemy.element.style.top);
        
        if (top >= 650) {
            top = -100;
            enemy.x = Math.floor(Math.random() * (gameArea.clientWidth - 65)) + 15;
            enemy.sideSpeed = (Math.random() * 3) - 1.5; 
            enemy.changeDirectionTimer = Math.floor(Math.random() * 100) + 50;
            
            score += 10;
            scoreDisplay.innerText = score;
        }
        enemy.element.style.top = (top + roadSpeed) + 'px';

        enemy.x += enemy.sideSpeed;
        
        if (enemy.x < 15 || enemy.x > (gameArea.clientWidth - 65)) {
            enemy.sideSpeed *= -1; 
        }
        enemy.element.style.left = enemy.x + 'px';

        enemy.changeDirectionTimer--;
        if (enemy.changeDirectionTimer <= 0) {
            enemy.sideSpeed = (Math.random() * 3) - 1.5; 
            enemy.changeDirectionTimer = Math.floor(Math.random() * 100) + 50; 
        }

        if (isCollide(player, enemy.element)) {
            endGame();
        }
    });

    requestAnimationFrame(updateGame);
}

function isCollide(a, b) {
    let aRect = a.getBoundingClientRect();
    let bRect = b.getBoundingClientRect();
    return !((aRect.bottom < bRect.top) || (aRect.top > bRect.bottom) || (aRect.right < bRect.left) || (aRect.left > bRect.right));
}

function endGame() {
    gameActive = false;
    finalScore.innerText = score;
    
    keys.ArrowLeft = false;
    keys.ArrowRight = false;

    const selectedLevel = levelSelect.value;
    if (score > highScore) {
        highScore = score;
        highScoreDisplay.innerText = highScore;
        localStorage.setItem('carGame_highScore_' + currentUser + '_' + selectedLevel, highScore);
        newRecordMsg.style.display = 'block';
    } else {
        newRecordMsg.style.display = 'none';
    }

    gameOverScreen.style.display = 'block';
}

function restartGame() {
    score = 0;
    scoreDisplay.innerText = score;
    playerX = (gameArea.clientWidth / 2) - 25;
    player.style.left = playerX + 'px';
    gameOverScreen.style.display = 'none';
    initGameElements();
    gameActive = true;
    updateGame();
}

function logout() {
    gameOverScreen.style.display = 'none';
    gameWrapper.style.display = 'none';
    authScreen.style.display = 'block';
    usernameInput.value = "";
}