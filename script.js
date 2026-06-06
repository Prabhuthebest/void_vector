const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreText = document.getElementById("scoreText");
const speedText = document.getElementById("speedText");
const menuOverlay = document.getElementById("menuOverlay");
const menuTitle = document.getElementById("menuTitle");
const menuInstructions = document.getElementById("menuInstructions");
const playBtn = document.getElementById("playBtn");

let gameActive = false;
let playerY = 225;
let playerVelocity = 0;
let isPressing = false;
let score = 0;
let obstacles = [];
let spawnTimer = 0;
let stars = [];

// FIXED: Added variables to track the stopwatch time logs
let startTime = 0;
let totalTimeElapsed = 0;

const playerX = 150;
const playerSize = 12;

// Difficulty Configuration Settings
let diffIndex = 1; 
const diffModes = ["EASY", "MEDIUM", "HARD"];
const diffColors = ["#00ffcc", "#00b3ff", "#ff0055"]; 
let currentSpeed = 3.5;
let baseSpeed = 3.5;
let flightStrength = -5.5;
let gravityStrength = 5.5;
let columnGapSize = 140;

/* --- AUTOMATIC FULL-SCREEN RESIZER --- */
function resizeCanvas() {
    if (window.innerWidth <= 768) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    } else {
        let targetWidth = Math.min(800, window.innerWidth - 40);
        canvas.width = targetWidth;
        canvas.height = targetWidth * (450 / 800); 
    }
    if (playerY > canvas.height) playerY = canvas.height / 2;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas(); 

/* --- STARFIELD GENERATOR --- */
function initStars() {
    stars = [];
    for (let i = 0; i < 60; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speedMultiplier: Math.random() * 0.4 + 0.1
        });
    }
}

function updateAndDrawStars() {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < stars.length; i++) {
        let star = stars[i];
        if (gameActive) {
            star.x -= currentSpeed * star.speedMultiplier;
        } else {
            star.x -= 0.5 * star.speedMultiplier;
        }
        if (star.x < 0) {
            star.x = canvas.width;
            star.y = Math.random() * canvas.height;
        }
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

initStars();

function updateMenuText() {
    if (!gameActive) {
        menuInstructions.innerHTML = 
            "Tap/Click the mode below to switch difficulty:<br>" +
            "<span id='difficultySelector' style='display:inline-block; margin:12px 0; cursor:pointer; background:rgba(255,255,255,0.05); padding:6px 18px; border-radius:20px; border:1px dashed " + diffColors[diffIndex] + "; transition:0.2s;'>" +
                "MODE: <strong style='color:" + diffColors[diffIndex] + "; letter-spacing:2px; font-size:1.2rem; text-shadow: 0 0 10px " + diffColors[diffIndex] + ";'>" + diffModes[diffIndex] + "</strong>" +
            "</span><br>" +
            "Hold Spacebar, Click, or Touch to fly up. Release to dive.";
            
        const targetSelector = document.getElementById("difficultySelector");
        if (targetSelector) {
            targetSelector.addEventListener("click", cycleDifficulty);
            targetSelector.addEventListener("touchstart", cycleDifficulty);
        }
    }
}

function cycleDifficulty(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    diffIndex = (diffIndex + 1) % 3;
    updateMenuText();
}

updateMenuText();

function applyDifficultySettings() {
    if (diffIndex === 0) {
        baseSpeed = 2.5;
        flightStrength = -4.5;
        gravityStrength = 4.5;
        columnGapSize = 165;
    } else if (diffIndex === 1) {
        baseSpeed = 3.5;
        flightStrength = -5.5;
        gravityStrength = 5.5;
        columnGapSize = 140;
    } else if (diffIndex === 2) {
        baseSpeed = 5.0;
        flightStrength = -6.5;
        gravityStrength = 6.5;
        columnGapSize = 115;
    }
    currentSpeed = baseSpeed;
}

/* --- SEPARATED INTERACTION REGISTRY --- */
playBtn.addEventListener("click", (e) => {
    e.stopPropagation(); 
    startGame();
});

window.addEventListener("touchstart", (e) => { 
    if (gameActive) {
        e.preventDefault();
        isPressing = true; 
    }
}, { passive: false });

window.addEventListener("touchend", (e) => { 
    if (gameActive) {
        e.preventDefault();
        isPressing = false; 
    }
}, { passive: false });

window.addEventListener("keydown", (e) => {
    if (e.code === "Space") e.preventDefault();
    if (gameActive) {
        if (e.code === "Space") isPressing = true;
    } else {
        if (e.code === "ArrowUp" || e.code === "ArrowDown") {
            diffIndex = (e.code === "ArrowUp") ? (diffIndex - 1 + 3) % 3 : (diffIndex + 1) % 3;
            updateMenuText();
        }
    }
});

window.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
        if (gameActive) isPressing = false;
        else if (menuOverlay.style.display !== "none") startGame();
    }
});

window.addEventListener("mousedown", () => { if (gameActive) isPressing = true; });
window.addEventListener("mouseup", () => { isPressing = false; });

function startGame() {
    applyDifficultySettings();
    resizeCanvas(); 
    
    playerY = canvas.height / 2;
    playerVelocity = 0;
    isPressing = false;
    score = 0;
    obstacles = [];
    spawnTimer = 0;
    initStars();
    
    // FIXED: Start clock tracker instantly upon launch button click
    startTime = Date.now();
    
    scoreText.innerText = score;
    speedText.innerText = "1.0x";
    
    menuOverlay.style.display = "none";
    gameActive = true;
}

function gameOver() {
    gameActive = false;
    
    // FIXED: Calculate final engine runtime metrics
    totalTimeElapsed = Math.floor((Date.now() - startTime) / 1000); // converting milliseconds to whole seconds
    let mins = Math.floor(totalTimeElapsed / 60);
    let secs = totalTimeElapsed % 60;
    
    // Formats seconds with a leading zero if under 10 (e.g., "05 seconds" instead of "5 seconds")
    let displaySeconds = secs < 10 ? "0" + secs : secs;
    let timeString = mins > 0 ? mins + "m " + displaySeconds + "s" : secs + " seconds";

    menuTitle.innerText = "SYSTEM CRASH";
    menuTitle.style.color = "#ff0055";
    menuTitle.style.textShadow = "0 0 20px #ff0055";
    
    // FIXED: Injected total score and running time calculation neatly into crash card data
    menuInstructions.innerHTML = 
        "Sector Lost (" + diffModes[diffIndex] + ")<br><br>" +
        "FINAL SCORE: <strong style='color:#00ffcc; font-size:1.4rem;'>" + score + "</strong><br>" +
        "TIME ALIVE: <strong style='color:#00b3ff; font-size:1.4rem;'>" + timeString + "</strong><br><br>" +
        "Tap/Click mode below if you want to swap before trying again:";
    
    playBtn.innerText = "REBOOT SYSTEM";
    menuOverlay.style.display = "flex";
    
    // Create clickable difficulty element on the Game Over screen
    const targetDiv = document.createElement("div");
    targetDiv.innerHTML = 
        "<span id='difficultySelector' style='display:inline-block; margin:12px 0; cursor:pointer; background:rgba(255,255,255,0.05); padding:6px 18px; border-radius:20px; border:1px dashed " + diffColors[diffIndex] + "; transition:0.2s;'>" +
            "MODE: <strong style='color:" + diffColors[diffIndex] + "; letter-spacing:2px; font-size:1.1rem; text-shadow: 0 0 10px " + diffColors[diffIndex] + ";'>" + diffModes[diffIndex] + "</strong>" +
        "</span>";
    
    menuInstructions.appendChild(targetDiv);
    
    const targetSelector = document.getElementById("difficultySelector");
    if (targetSelector) {
        targetSelector.addEventListener("click", (e) => {
            cycleDifficulty(e);
            // Re-render the game over layout structure with the newly selected difficulty layout details
            gameOver(); 
        });
    }
}

class PortalColumn {
    constructor() {
        this.x = canvas.width;
        this.width = 50;
        this.gap = columnGapSize;
        this.topHeight = Math.random() * (canvas.height - this.gap - 100) + 50;
        this.bottomY = this.topHeight + this.gap;
        this.passed = false;
    }

    draw() {
        ctx.save();
        ctx.strokeStyle = "#ff0055";
        ctx.lineWidth = 3;
        ctx.fillStyle = "#120c18";

        ctx.fillRect(this.x, 0, this.width, this.topHeight);
        ctx.strokeRect(this.x, 0, this.width, this.topHeight);

        ctx.fillRect(this.x, this.bottomY, this.width, canvas.height - this.bottomY);
        ctx.strokeRect(this.x, this.bottomY, this.width, canvas.height - this.bottomY);

        ctx.fillStyle = "#ff3377";
        ctx.fillRect(this.x - 2, this.topHeight - 8, this.width + 4, 8);
        ctx.fillRect(this.x - 2, this.bottomY, this.width + 4, 8);
        
        ctx.restore();
    }

    update() {
        this.x -= currentSpeed;
    }
}

function drawShip(x, y, upwardMotion) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(upwardMotion ? -0.25 : 0.25);

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00ffcc";

    ctx.beginPath();
    ctx.moveTo(playerSize * 1.5, 0);
    ctx.lineTo(-playerSize, -playerSize);
    ctx.lineTo(-playerSize * 0.4, 0);
    ctx.lineTo(-playerSize, playerSize);
    ctx.closePath();

    let designGlow = ctx.createLinearGradient(-playerSize, 0, playerSize, 0);
    designGlow.addColorStop(0, "#0066ff");
    designGlow.addColorStop(1, "#00ffcc");
    ctx.fillStyle = designGlow;
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
}

function mainEngineLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateAndDrawStars();

    if (gameActive) {
        playerVelocity = isPressing ? flightStrength : gravityStrength;
        playerY += playerVelocity;

        if (playerY < playerSize || playerY > canvas.height - playerSize) {
            gameOver();
        }

        drawShip(playerX, playerY, isPressing);

        spawnTimer++;
        let currentSpawnGap = Math.max(50, Math.floor(280 / currentSpeed));
        if (spawnTimer >= currentSpawnGap) {
            obstacles.push(new PortalColumn());
            spawnTimer = 0;
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            obstacles[i].update();
            obstacles[i].draw();

            if (obstacles[i].x + obstacles[i].width < playerX && !obstacles[i].passed) {
                score++;
                obstacles[i].passed = true;
                scoreText.innerText = score;
                
                currentSpeed += 0.25; 
                speedText.innerText = (currentSpeed / baseSpeed).toFixed(1) + "x";
            }

            if (playerX + playerSize > obstacles[i].x && playerX - playerSize < obstacles[i].x + obstacles[i].width) {
                if (playerY - playerSize < obstacles[i].topHeight || playerY + playerSize > obstacles[i].bottomY) {
                    gameOver();
                }
            }

            if (obstacles[i].x + obstacles[i].width < 0) {
                obstacles.splice(i, 1);
            }
        }
    } else {
        drawShip(playerX, playerY, false);
    }

    requestAnimationFrame(mainEngineLoop);
}

mainEngineLoop();