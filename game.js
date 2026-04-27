const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let gameOver = false;

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 5,
    color: 'blue',
    dx: 0, // direction x
    dy: 0, // direction y
    fireRate: 200, // milliseconds between shots
    lastFireTime: 0 // timestamp of the last shot
};

// Bullets
const bullets = [];
const bulletSpeed = 7;
const bulletWidth = 5;
const bulletHeight = 10;
const bulletColor = 'yellow';

// Enemies
let enemies = [];
const enemyWidth = 40;
const enemyHeight = 40;
const neonColors = ['#FF00FF', '#00FFFF', '#FFFF00', '#00FF00', '#FF69B4', '#ADFF2F']; // Neon colors
const enemySpeed = 4;
let enemySpawnInterval = 1000; // milliseconds
let lastEnemySpawnTime = 0;

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Player functions
function drawPlayer() {
    ctx.save();
    ctx.shadowColor = player.color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.restore();
}

function movePlayer() {
    player.dx = 0;
    player.dy = 0; // Reset vertical direction

    if (keys['ArrowLeft'] || keys['KeyA']) {
        player.dx = -player.speed;
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        player.dx = player.speed;
    }
    if (keys['ArrowUp'] || keys['KeyW']) {
        player.dy = -player.speed;
    }
    if (keys['ArrowDown'] || keys['KeyS']) {
        player.dy = player.speed;
    }

    player.x += player.dx;
    player.y += player.dy; // Apply vertical movement

    // Keep player within horizontal bounds
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    // Keep player within vertical bounds
    if (player.y < 0) {
        player.y = 0;
    }
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

function shoot() {
    if (keys['Space']) {
        const currentTime = Date.now();
        if (currentTime - player.lastFireTime > player.fireRate) {
            bullets.push({
                x: player.x + player.width / 2 - bulletWidth / 2,
                y: player.y,
                width: bulletWidth,
                height: bulletHeight,
                color: bulletColor
            });
            player.lastFireTime = currentTime;
        }
    }
}

// Bullet functions
function drawBullets() {
    bullets.forEach(bullet => {
        ctx.save();
        ctx.shadowColor = bullet.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        ctx.restore();
    });
}

function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bulletSpeed;

        // Remove bullets that go off-screen
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
        }
    }
}

// Enemy functions
function spawnEnemy() {
    const currentTime = Date.now();
    if (currentTime - lastEnemySpawnTime > enemySpawnInterval) {
        const shapes = ['square', 'circle', 'triangle'];
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        const randomColor = neonColors[Math.floor(Math.random() * neonColors.length)];

        let startX, startY, dx, dy;
        const side = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left

        switch (side) {
            case 0: // Top
                startX = Math.random() * (canvas.width - enemyWidth);
                startY = -enemyHeight;
                dx = (Math.random() - 0.5) * enemySpeed; // Small random horizontal movement
                dy = enemySpeed;
                break;
            case 1: // Right
                startX = canvas.width;
                startY = Math.random() * (canvas.height - enemyHeight);
                dx = -enemySpeed;
                dy = (Math.random() - 0.5) * enemySpeed; // Small random vertical movement
                break;
            case 2: // Bottom
                startX = Math.random() * (canvas.width - enemyWidth);
                startY = canvas.height;
                dx = (Math.random() - 0.5) * enemySpeed; // Small random horizontal movement
                dy = -enemySpeed;
                break;
            case 3: // Left
                startX = -enemyWidth;
                startY = Math.random() * (canvas.height - enemyHeight);
                dx = enemySpeed;
                dy = (Math.random() - 0.5) * enemySpeed; // Small random vertical movement
                break;
        }

        enemies.push({
            x: startX,
            y: startY,
            width: enemyWidth,
            height: enemyHeight,
            color: randomColor,
            shape: randomShape,
            dx: dx, // Add horizontal movement
            dy: dy  // Add vertical movement
        });
        lastEnemySpawnTime = currentTime;
    }
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.save();
        ctx.shadowColor = enemy.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        switch (enemy.shape) {
            case 'square':
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                break;
            case 'circle':
                ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'triangle':
                ctx.moveTo(enemy.x + enemy.width / 2, enemy.y);
                ctx.lineTo(enemy.x, enemy.y + enemy.height);
                ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height);
                ctx.closePath();
                ctx.fill();
                break;
        }
        ctx.restore();
    });
}

function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].x += enemies[i].dx; // Apply horizontal movement
        enemies[i].y += enemies[i].dy; // Apply vertical movement

        // Remove enemies that go off-screen
        if (enemies[i].x + enemies[i].width < 0 || // Off left
            enemies[i].x > canvas.width ||         // Off right
            enemies[i].y + enemies[i].height < 0 ||// Off top
            enemies[i].y > canvas.height) {        // Off bottom
            enemies.splice(i, 1);
        }

        // Check for collision with player
        if (checkCollision(player, enemies[i])) {
            gameOver = true;
        }
    }
}

// Collision detection
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Game loop
function update() {
    if (gameOver) return;

    movePlayer();
    shoot();
    updateBullets();
    spawnEnemy();
    updateEnemies();

    // Check for bullet-enemy collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (checkCollision(bullets[i], enemies[j])) {
                // Remove bullet and enemy
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10;
                break; // Break inner loop as bullet is gone
            }
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas

    drawPlayer();
    drawBullets();
    drawEnemies();

    // Display score
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);

    if (gameOver) {
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER!', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText('Press F5 to restart', canvas.width / 2, canvas.height / 2 + 40);
    }
}

function gameLoop() {
    update();
    draw();

    if (!gameOver) {
        requestAnimationFrame(gameLoop);
    }
}

// Start the game
gameLoop();
