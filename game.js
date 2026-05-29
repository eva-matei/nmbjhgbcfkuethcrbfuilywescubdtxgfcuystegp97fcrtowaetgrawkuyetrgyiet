const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game States
let gameRunning = false;
let gameOver = false;
let score = 0;
let bestScore = localStorage.getItem('bestScore') || 0;

// Game Speed
let gameSpeed = 8;
let maxGameSpeed = 15;
let levelProgress = 0;
const levelLength = 10000;

// Player Object
const player = {
    x: 150,
    y: canvas.height - 110,
    width: 30,
    height: 30,
    velocityY: 0,
    jumping: false,
    jumpPower: -14,
    gravity: 0.7,
    rotation: 0
};

// Ground Level
const groundLevel = canvas.height - 80;

// Obstacles and Platforms
let platforms = [];
let obstacles = [];
let cameraX = 0;

// Spawn generation
let spawnTimer = 0;
let spawnFrequency = 80;

// Initialize
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);
canvas.addEventListener('click', jump);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameRunning) {
            jump();
        }
    }
});

function startGame() {
    if (!gameRunning && !gameOver) {
        gameRunning = true;
        gameOver = false;
        document.getElementById('startBtn').textContent = 'PLAYING';
        document.getElementById('startBtn').disabled = true;
    }
}

function jump() {
    if (gameRunning && !player.jumping) {
        player.velocityY = player.jumpPower;
        player.jumping = true;
    }
}

function restartGame() {
    gameRunning = false;
    gameOver = false;
    score = 0;
    gameSpeed = 8;
    levelProgress = 0;
    player.x = 150;
    player.y = canvas.height - 110;
    player.velocityY = 0;
    player.jumping = false;
    player.rotation = 0;
    platforms = [];
    obstacles = [];
    cameraX = 0;
    spawnTimer = 0;
    document.getElementById('gameOverScreen').classList.remove('show');
    document.getElementById('startBtn').textContent = 'PLAY';
    document.getElementById('startBtn').disabled = false;
    document.getElementById('progressFill').style.width = '0%';
    gameLoop();
}

function generateObstacles() {
    spawnTimer++;
    
    if (spawnTimer > spawnFrequency) {
        // Blocks spawn far ahead of the player so they're visible before reaching them
        platforms.push({
            x: player.x + 600 + Math.random() * 150,
            y: groundLevel - 20,
            width: 70,
            height: 20,
            type: 'platform',
            isStatic: true
        });
        
        spawnTimer = 0;
        if (spawnFrequency > 50) {
            spawnFrequency -= 0.15;
        }
    }
}

function update() {
    if (!gameRunning) return;

    // Increase game speed gradually
    if (gameSpeed < maxGameSpeed) {
        gameSpeed += 0.003;
    }

    // Move player forward automatically
    player.x += gameSpeed;

    // Update player physics
    if (player.jumping) {
        player.velocityY += player.gravity;
        player.y += player.velocityY;
        player.rotation += 0.15;

        // Ground collision
        if (player.y + player.height >= groundLevel) {
            player.y = groundLevel - player.height;
            player.jumping = false;
            player.velocityY = 0;
            player.rotation = 0;
        }
    }

    // Keep player on ground if not jumping
    if (!player.jumping && player.y + player.height < groundLevel) {
        player.y = groundLevel - player.height;
    }

    // Camera follows player
    cameraX = player.x - 200;

    // Increase level progress
    levelProgress += gameSpeed * 0.5;
    score = Math.floor(levelProgress / 10);
    document.getElementById('progressFill').style.width = (levelProgress / levelLength * 100) + '%';

    // Generate new obstacles
    generateObstacles();

    // Update and check obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].x + obstacles[i].width < cameraX) {
            obstacles.splice(i, 1);
            continue;
        }

        // Collision detection
        if (
            player.x < obstacles[i].x + obstacles[i].width &&
            player.x + player.width > obstacles[i].x &&
            player.y < obstacles[i].y + obstacles[i].height &&
            player.y + player.height > obstacles[i].y
        ) {
            endGame();
        }
    }

    // Update and check platforms
    for (let i = platforms.length - 1; i >= 0; i--) {
        // Remove platforms that are far behind the player
        if (platforms[i].x + platforms[i].width < player.x - 500) {
            platforms.splice(i, 1);
            continue;
        }

        // Landing on platform
        if (
            player.x < platforms[i].x + platforms[i].width &&
            player.x + player.width > platforms[i].x &&
            player.y + player.height >= platforms[i].y &&
            player.y + player.height <= platforms[i].y + platforms[i].height + 10 &&
            player.velocityY >= 0
        ) {
            player.y = platforms[i].y - player.height;
            player.jumping = false;
            player.velocityY = 0;
            player.rotation = 0;
        }
    }

    // Check if won
    if (levelProgress >= levelLength) {
        endGame(true);
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background
    drawBackground();

    // Draw ground
    drawGround();

    // Draw platforms
    drawPlatforms();

    // Draw obstacles
    drawObstacles();

    // Draw player
    drawPlayer();

    // Draw decorative fishes
    drawFishes();
}

function drawBackground() {
    // Ocean gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#4a90b8');
    gradient.addColorStop(0.3, '#3d7ca8');
    gradient.addColorStop(0.6, '#2d5a7b');
    gradient.addColorStop(1, '#1a3a52');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Animated wave lines
    ctx.strokeStyle = 'rgba(0, 200, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        const waveY = groundLevel - 100 + i * 25 - (cameraX * 0.02) % 50;
        ctx.moveTo(0, waveY);
        for (let x = 0; x < canvas.width; x += 20) {
            ctx.lineTo(x, waveY + Math.sin(x * 0.02 + cameraX * 0.01) * 3);
        }
        ctx.stroke();
    }
}

function drawGround() {
    ctx.fillStyle = '#8B6914';
    ctx.fillRect(0, groundLevel, canvas.width, canvas.height - groundLevel);

    // Ground pattern
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    for (let i = -1; i < Math.ceil(canvas.width / 40) + 1; i++) {
        const x = (i * 40) - (cameraX % 40);
        ctx.fillRect(x, groundLevel, 20, canvas.height - groundLevel);
    }
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(player.rotation);
    ctx.translate(-player.width / 2, -player.height / 2);

    // Cat body (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(player.width / 2, player.height / 2, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat head (white)
    ctx.fillStyle = '#F5F5F5';
    ctx.beginPath();
    ctx.arc(player.width / 2, player.height / 2 - 3, 10, 0, Math.PI * 2);
    ctx.fill();

    // Left ear (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(player.width / 2 - 8, player.height / 2 - 12);
    ctx.lineTo(player.width / 2 - 12, player.height / 2 - 20);
    ctx.lineTo(player.width / 2 - 5, player.height / 2 - 15);
    ctx.closePath();
    ctx.fill();

    // Right ear (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(player.width / 2 + 8, player.height / 2 - 12);
    ctx.lineTo(player.width / 2 + 12, player.height / 2 - 20);
    ctx.lineTo(player.width / 2 + 5, player.height / 2 - 15);
    ctx.closePath();
    ctx.fill();

    // Ear inner (pink)
    ctx.fillStyle = '#FFB3D9';
    ctx.beginPath();
    ctx.moveTo(player.width / 2 - 8, player.height / 2 - 12);
    ctx.lineTo(player.width / 2 - 9, player.height / 2 - 17);
    ctx.lineTo(player.width / 2 - 5, player.height / 2 - 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFB3D9';
    ctx.beginPath();
    ctx.moveTo(player.width / 2 + 8, player.height / 2 - 12);
    ctx.lineTo(player.width / 2 + 9, player.height / 2 - 17);
    ctx.lineTo(player.width / 2 + 5, player.height / 2 - 14);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.width / 2 - 5, player.height / 2 - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(player.width / 2 + 5, player.height / 2 - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(player.width / 2 - 5, player.height / 2 - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(player.width / 2 + 5, player.height / 2 - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(player.width / 2, player.height / 2 + 2, 3, 0, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.width / 2 - 10, player.height / 2);
    ctx.lineTo(player.width / 2 - 16, player.height / 2 - 1);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(player.width / 2 + 10, player.height / 2);
    ctx.lineTo(player.width / 2 + 16, player.height / 2 - 1);
    ctx.stroke();

    // Tail
    ctx.strokeStyle = '#E0E0E0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.bezierCurveTo(
        player.width / 2 + 10, player.height / 2 + 12,
        player.width / 2 + 15, player.height / 2 + 20,
        player.width / 2 + 12, player.height / 2 + 28
    );
    ctx.stroke();

    ctx.restore();
}

function drawObstacles() {
    obstacles.forEach((obs) => {
        const screenX = obs.x - cameraX;

        if (obs.type === 'spike') {
            // Draw spike
            ctx.fillStyle = '#FF4444';
            ctx.beginPath();
            ctx.moveTo(screenX + obs.width / 2, obs.y);
            ctx.lineTo(screenX + obs.width, obs.y + obs.height);
            ctx.lineTo(screenX, obs.y + obs.height);
            ctx.closePath();
            ctx.fill();

            // Highlight
            ctx.fillStyle = 'rgba(255, 100, 100, 0.6)';
            ctx.beginPath();
            ctx.moveTo(screenX + obs.width / 2, obs.y);
            ctx.lineTo(screenX + obs.width - 5, obs.y + obs.height - 3);
            ctx.lineTo(screenX + obs.width / 2 + 2, obs.y + 3);
            ctx.closePath();
            ctx.fill();
        }
    });
}

function drawPlatforms() {
    platforms.forEach((plat) => {
        // Draw blocks relative to camera
        const screenX = plat.x - cameraX;

        // Only draw if on screen
        if (screenX + plat.width > 0 && screenX < canvas.width) {
            // Platform block
            const gradient = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
            gradient.addColorStop(0, '#00FF88');
            gradient.addColorStop(1, '#00CC66');

            ctx.fillStyle = gradient;
            ctx.fillRect(screenX, plat.y, plat.width, plat.height);

            // Border
            ctx.strokeStyle = '#00FF88';
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX, plat.y, plat.width, plat.height);

            // Checkered pattern
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            for (let i = 0; i < plat.width; i += 8) {
                ctx.fillRect(screenX + i, plat.y, 4, plat.height);
            }
        }
    });
}

function drawFishes() {
    const fishes = [
        { offset: 0, depth: 200, color: '#FF6B6B' },
        { offset: 300, depth: 300, color: '#4ECDC4' },
        { offset: 600, depth: 250, color: '#95E1D3' }
    ];

    fishes.forEach((fish) => {
        const fishX = (cameraX * 0.3 + fish.offset) % (canvas.width + 100) - 50;
        const fishY = fish.depth + Math.sin(cameraX * 0.01 + fish.offset) * 20;

        // Simple fish shape
        ctx.fillStyle = fish.color;
        ctx.beginPath();
        ctx.ellipse(fishX, fishY, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.beginPath();
        ctx.moveTo(fishX + 15, fishY);
        ctx.lineTo(fishX + 25, fishY - 8);
        ctx.lineTo(fishX + 25, fishY + 8);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(fishX - 5, fishY - 2, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(fishX - 5, fishY - 2, 1, 0, Math.PI * 2);
        ctx.fill();
    });
}

function endGame(won = false) {
    gameRunning = false;
    gameOver = true;

    if (!won) {
        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem('bestScore', bestScore);
        }
    }

    document.getElementById('finalScore').textContent = score;
    document.getElementById('bestScoreDisplay').textContent = bestScore;
    document.getElementById('gameOverScreen').classList.add('show');
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();
