const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const textLabel = document.getElementById("textLabel");
const returnButton = document.getElementById("return");
const player2Controls = document.getElementById("player2Controls");
const countdownDisplay = document.getElementById("countdown");

let y_choice = Math.round(Math.random());
let gameMode = "pvp";
let gameRunning = false;
let isFirstSpawn = true;
let countdownCancelled = false;
let countdownTimeouts = [];
const paddleWidth = 15, paddleHeight = 100;
const ballSize = 10;
const MAX_BALL_SPEED = 9;
let leftPaddle, rightPaddle, ball;
let leftScore = 0, rightScore = 0;
let keys = {};


const audioContext = new (window.AudioContext || window.webkitAudioContext)();


let bgmOscillator1, bgmOscillator2, bgmGain;
let bgmInterval;


let activeCountdownOscillators = [];

function playPaddleHit() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 220;
  oscillator.type = 'square';
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.1);
}

function playWallHit() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 180;
  oscillator.type = 'square';
  
  gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.08);
}

function playScore() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
  oscillator.frequency.setValueAtTime(100, audioContext.currentTime + 0.1);
  oscillator.type = 'sawtooth';
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

function playWinSound() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.type = 'square';
  
  
  oscillator.frequency.setValueAtTime(262, audioContext.currentTime); 
  oscillator.frequency.setValueAtTime(330, audioContext.currentTime + 0.1); 
  oscillator.frequency.setValueAtTime(392, audioContext.currentTime + 0.2); 
  oscillator.frequency.setValueAtTime(523, audioContext.currentTime + 0.3); 
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + 0.3);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

function playLoseSound() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.type = 'sawtooth';
  
  
  oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.4);
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.4);
}

function playButtonClick() {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 400;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.05);
}

function playQuitSound() {
  
  const oscillator1 = audioContext.createOscillator();
  const gainNode1 = audioContext.createGain();
  
  oscillator1.connect(gainNode1);
  gainNode1.connect(audioContext.destination);
  
  oscillator1.frequency.value = 400;
  oscillator1.type = 'sine';
  
  gainNode1.gain.setValueAtTime(0.2, audioContext.currentTime);
  gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
  
  oscillator1.start(audioContext.currentTime);
  oscillator1.stop(audioContext.currentTime + 0.05);
  
  
  const oscillator2 = audioContext.createOscillator();
  const gainNode2 = audioContext.createGain();
  
  oscillator2.connect(gainNode2);
  gainNode2.connect(audioContext.destination);
  
  oscillator2.frequency.value = 350;
  oscillator2.type = 'sine';
  
  gainNode2.gain.setValueAtTime(0.2, audioContext.currentTime + 0.1);
  gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
  
  oscillator2.start(audioContext.currentTime + 0.1);
  oscillator2.stop(audioContext.currentTime + 0.15);
}

function playCountdownBeep(isGo) {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = isGo ? 600 : 400;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.1);
  
  
  activeCountdownOscillators.push({osc: oscillator, gain: gainNode});
  
  
  setTimeout(() => {
    const index = activeCountdownOscillators.findIndex(item => item.osc === oscillator);
    if (index > -1) activeCountdownOscillators.splice(index, 1);
  }, 150);
}

function stopAllCountdownBeeps() {
  activeCountdownOscillators.forEach(item => {
    try {
      item.gain.gain.setValueAtTime(0, audioContext.currentTime);
      item.osc.stop(audioContext.currentTime);
    } catch (e) {
      
    }
  });
  activeCountdownOscillators = [];
}

function cancelCountdown() {
  countdownCancelled = true;
  
  countdownTimeouts.forEach(t => clearTimeout(t));
  countdownTimeouts = [];
  
  stopAllCountdownBeeps();
  
  countdownDisplay.style.display = "none";
}

function showCountdown(isFirstSpawn = false) {
  countdownCancelled = false;
  countdownTimeouts = [];
  
  return new Promise((resolve) => {
    if (isFirstSpawn) {
      
      countdownDisplay.textContent = "3";
      countdownDisplay.style.color = "#ff6b6b";
      countdownDisplay.style.textShadow = "0 0 20px #ff6b6b, 0 0 40px #ff6b6b";
      countdownDisplay.style.display = "block";
      countdownDisplay.style.animation = "none";
      let t1 = setTimeout(() => {
        countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
      }, 10);
      countdownTimeouts.push(t1);
      if (!countdownCancelled) playCountdownBeep(false);
      
      let t2 = setTimeout(() => {
        if (countdownCancelled) {
          countdownDisplay.style.display = "none";
          return;
        }
        countdownDisplay.textContent = "2";
        countdownDisplay.style.color = "#ffd93d";
        countdownDisplay.style.textShadow = "0 0 20px #ffd93d, 0 0 40px #ffd93d";
        countdownDisplay.style.animation = "none";
        let t3 = setTimeout(() => {
          countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
        }, 10);
        countdownTimeouts.push(t3);
        if (!countdownCancelled) playCountdownBeep(false);
        
        let t4 = setTimeout(() => {
          if (countdownCancelled) {
            countdownDisplay.style.display = "none";
            return;
          }
          countdownDisplay.textContent = "1";
          countdownDisplay.style.color = "#6bcf7f";
          countdownDisplay.style.textShadow = "0 0 20px #6bcf7f, 0 0 40px #6bcf7f";
          countdownDisplay.style.animation = "none";
          let t5 = setTimeout(() => {
            countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
          }, 10);
          countdownTimeouts.push(t5);
          if (!countdownCancelled) playCountdownBeep(false);
          
          let t6 = setTimeout(() => {
            if (countdownCancelled) {
              countdownDisplay.style.display = "none";
              return;
            }
            countdownDisplay.textContent = "Go!";
            countdownDisplay.style.color = "#00d4ff";
            countdownDisplay.style.textShadow = "0 0 20px #00d4ff, 0 0 40px #00d4ff";
            countdownDisplay.style.animation = "none";
            let t7 = setTimeout(() => {
              countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
            }, 10);
            countdownTimeouts.push(t7);
            if (!countdownCancelled) playCountdownBeep(true);
            
            let t8 = setTimeout(() => {
              if (countdownCancelled) {
                countdownDisplay.style.display = "none";
                return;
              }
              countdownDisplay.style.display = "none";
              resolve();
            }, 500);
            countdownTimeouts.push(t8);
          }, 800);
          countdownTimeouts.push(t6);
        }, 800);
        countdownTimeouts.push(t4);
      }, 800);
      countdownTimeouts.push(t2);
    } else {
      
      countdownDisplay.textContent = "Ready...";
      countdownDisplay.style.color = "#ffd93d";
      countdownDisplay.style.textShadow = "0 0 20px #ffd93d, 0 0 40px #ffd93d";
      countdownDisplay.style.display = "block";
      countdownDisplay.style.animation = "none";
      let t1 = setTimeout(() => {
        countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
      }, 10);
      countdownTimeouts.push(t1);
      if (!countdownCancelled) playCountdownBeep(false);
      
      let t2 = setTimeout(() => {
        if (countdownCancelled) {
          countdownDisplay.style.display = "none";
          return;
        }
        countdownDisplay.textContent = "Go!";
        countdownDisplay.style.color = "#00d4ff";
        countdownDisplay.style.textShadow = "0 0 20px #00d4ff, 0 0 40px #00d4ff";
        countdownDisplay.style.animation = "none";
        let t3 = setTimeout(() => {
          countdownDisplay.style.animation = "pulse 0.8s ease-in-out";
        }, 10);
        countdownTimeouts.push(t3);
        if (!countdownCancelled) playCountdownBeep(true);
        
        let t4 = setTimeout(() => {
          if (countdownCancelled) {
            countdownDisplay.style.display = "none";
            return;
          }
          countdownDisplay.style.display = "none";
          resolve();
        }, 500);
        countdownTimeouts.push(t4);
      }, 700);
      countdownTimeouts.push(t2);
    }
  });
}

function startBackgroundMusic() {
  stopBackgroundMusic(); 
  
  bgmGain = audioContext.createGain();
  bgmGain.connect(audioContext.destination);
  bgmGain.gain.value = 0.04; 
  
  
  bgmOscillator1 = audioContext.createOscillator();
  bgmOscillator2 = audioContext.createOscillator();
  
  bgmOscillator1.connect(bgmGain);
  bgmOscillator2.connect(bgmGain);
  
  bgmOscillator1.type = 'sine';
  bgmOscillator2.type = 'sine';
  
  
  const melody = [
    [262, 330], 
    [294, 349], 
    [330, 392], 
    [294, 349], 
    [262, 330], 
    [247, 311], 
    [262, 330], 
    [220, 277]  
  ];
  
  let noteIndex = 0;
  
  bgmOscillator1.frequency.value = melody[0][0];
  bgmOscillator2.frequency.value = melody[0][1];
  
  bgmOscillator1.start();
  bgmOscillator2.start();
  
  bgmInterval = setInterval(() => {
    noteIndex = (noteIndex + 1) % melody.length;
    bgmOscillator1.frequency.setValueAtTime(melody[noteIndex][0], audioContext.currentTime);
    bgmOscillator2.frequency.setValueAtTime(melody[noteIndex][1], audioContext.currentTime);
  }, 600);
}

function stopBackgroundMusic() {
  if (bgmInterval) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
  if (bgmOscillator1) {
    bgmOscillator1.stop();
    bgmOscillator1 = null;
  }
  if (bgmOscillator2) {
    bgmOscillator2.stop();
    bgmOscillator2 = null;
  }
  if (bgmGain) {
    bgmGain = null;
  }
}

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function startGame(mode) {
  playButtonClick();
  gameMode = mode;
  isFirstSpawn = true;
  returnButton.style.display = "block";
  menu.style.display = "none";
  textLabel.style.display = "block";
  canvas.style.display = "block";
  
  if (mode === "ai") {
    player2Controls.style.display = "none";
  } else {
    player2Controls.style.display = "block";
  }
  
  resetGame();
  gameRunning = true;
  requestAnimationFrame(gameLoop);
}

function returnToMenu() {
  playQuitSound();
  gameRunning = false;
  stopBackgroundMusic();
  countdownDisplay.style.display = "none";
  returnButton.style.display = "none";
  menu.style.display = "block";
  textLabel.style.display = "none";
  canvas.style.display = "none";
  player2Controls.style.display = "block";
  leftScore = 0;
  rightScore = 0;
  isFirstSpawn = true;
}

function resetGame() {
  leftPaddle = { x: 20, y: canvas.height/2 - paddleHeight/2, speed: 6 };
  rightPaddle = { x: canvas.width - 35, y: canvas.height/2 - paddleHeight/2, speed: 6 };
  spawnBall();
}

function spawnBall() {
  ball = {
    x: canvas.width/2,
    y: canvas.height/2,
    vx: 5 * (Math.random() > 0.5 ? 1 : -1),
    vy: 3,
    active: false
  };
  showCountdown(isFirstSpawn).then(() => {
    if (!gameRunning) return; 
    ball.active = true;
    if (isFirstSpawn && gameRunning) {
      startBackgroundMusic();
    }
    isFirstSpawn = false;
  });
}

function drawRect(x,y,w,h) {
  ctx.fillStyle = "white";
  ctx.fillRect(x,y,w,h);
}

function drawBall() {
  if (!ball.active) return;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ballSize, 0, Math.PI*2);
  ctx.fill();
}

function drawScore() {
  ctx.font = "30px Arial";
  ctx.fillText(leftScore, canvas.width/2 - 60, 40);
  ctx.fillText(rightScore, canvas.width/2 + 40, 40);
}

function drawNet() {
  for (let i = 0; i < canvas.height; i += 30) {
    drawRect(canvas.width/2 - 2, i, 4, 20);
  }
}

function updatePaddles() {
  if (keys["w"] && leftPaddle.y > 0) leftPaddle.y -= leftPaddle.speed;
  if (keys["s"] && leftPaddle.y < canvas.height - paddleHeight) leftPaddle.y += leftPaddle.speed;
  if (gameMode === "pvp") {
    if (keys["ArrowUp"] && rightPaddle.y > 0) rightPaddle.y -= rightPaddle.speed;
    if (keys["ArrowDown"] && rightPaddle.y < canvas.height - paddleHeight) rightPaddle.y += rightPaddle.speed;
  } else {
    runAI();
  }
}

function runAI() {
  if (!ball.active) return;
  if (ball.vx > 0) {
    if (Math.random() < 0.03) return;
    let targetY = ball.y + (Math.random() - 0.5) * 20;
    let paddleCenter = rightPaddle.y + paddleHeight / 2;
    let diff = targetY - paddleCenter;
    if (Math.abs(diff) > 5) {
      if (diff > 0) rightPaddle.y += rightPaddle.speed;
      else rightPaddle.y -= rightPaddle.speed;
      if ((diff > 0 && rightPaddle.y + paddleHeight/2 > targetY) ||
          (diff < 0 && rightPaddle.y + paddleHeight/2 < targetY)) {
        rightPaddle.y = targetY - paddleHeight/2;
      }
    }
  }
  rightPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, rightPaddle.y));
}

function paddleBounce(paddle) {
  let relativeIntersect = (ball.y - (paddle.y + paddleHeight/2)) / (paddleHeight/2);
  relativeIntersect = Math.max(-1, Math.min(1, relativeIntersect));
  let bounceAngle = relativeIntersect * (Math.PI / 4); 
  if (paddle === rightPaddle) {
    const randomOffset = (Math.random() - 0.5) * (Math.PI / 3); 
    bounceAngle += randomOffset;
  }
  const minBounce = Math.PI / 12;
  if (Math.abs(bounceAngle) < minBounce) {
    bounceAngle = Math.sign(bounceAngle) * minBounce;
  }
  let speed = Math.min(MAX_BALL_SPEED, Math.hypot(ball.vx, ball.vy) + 0.3);
  ball.vx = speed * Math.cos(bounceAngle) * (ball.vx > 0 ? -1 : 1);
  ball.vy = speed * -Math.sin(bounceAngle);
  
  playPaddleHit();
}

function updateBall() {
  if (!ball.active) return;
  ball.x += ball.vx;
  if (y_choice == 0) {
    ball.y -= ball.vy;
  } else {
    ball.y += ball.vy;
  }
  if (ball.y <= 0 || ball.y >= canvas.height) {
    ball.vy *= -1;
    playWallHit();
  }
  if (
    ball.x - ballSize <= leftPaddle.x + paddleWidth &&
    ball.y >= leftPaddle.y &&
    ball.y <= leftPaddle.y + paddleHeight
  ) {
    paddleBounce(leftPaddle);
    ball.x = leftPaddle.x + paddleWidth + ballSize;
  }
  if (
    ball.x + ballSize >= rightPaddle.x &&
    ball.y >= rightPaddle.y &&
    ball.y <= rightPaddle.y + paddleHeight
  ) {
    paddleBounce(rightPaddle);
    ball.x = rightPaddle.x - ballSize;
  }
  if (ball.x < 0) { 
    rightScore++; 
    y_choice = Math.round(Math.random());
    if (gameMode === "ai") {
      playLoseSound();
    } else {
      playScore();
    }
    spawnBall();
  }
  if (ball.x > canvas.width) { 
    leftScore++; 
    y_choice = Math.round(Math.random());
    if (gameMode === "ai") {
      playWinSound();
    } else {
      playScore();
    }
    spawnBall();
  }
}

function gameLoop() {
  if (!gameRunning) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawNet();
  drawRect(leftPaddle.x, leftPaddle.y, paddleWidth, paddleHeight);
  drawRect(rightPaddle.x, rightPaddle.y, paddleWidth, paddleHeight);
  drawBall();
  drawScore();
  updatePaddles();
  updateBall();
  requestAnimationFrame(gameLoop);
}