console.log("Hey Snake");

// 0. Hide Loading Screen
const loadingElement = document.querySelector("#loadingElement");

window.onload = () => {
	loadingElement.style.opacity = "0";
	setTimeout(()=>{loadingElement.style.display = "none";}, 1000);
}

// 1. Constants & Variables
const board = document.querySelector("#board");
const rows = 20;
const cols = 20;

for (let i = cols; i <= 0; i++) { 
	let box = document.createElement("div");
	board.appendChild(box);
}

const biteMusic = document.querySelector("#bite");
const inputMusic = document.querySelector("#input");
const overMusic = document.querySelector("#over");
const wonMusic = document.querySelector("#won");

const scoreElement = document.querySelector("#score");
const HiScoreElement = document.querySelector("#highScore");

const startElement = document.querySelector("#start");
const overElement = document.querySelector("#overElement");

const arrowUpElement = document.querySelector("#ArrowUp");
const arrowDownElement = document.querySelector("#ArrowDown");
const arrowLeftElement = document.querySelector("#ArrowLeft");
const arrowRightElement = document.querySelector("#ArrowRight");

const arrowElements = [arrowUpElement, arrowDownElement, arrowLeftElement, arrowRightElement];

let speed;
let lastPaintTime = 0;

let requestId, score, highScore, won, snake, food, inputDir;

// 2. Functions

// Random Row & Column
function giveInteger(purpose) {
	if (purpose === "row") { return Math.round(1 + (rows-1) * Math.random()); }
	else if (purpose === "col"){ return Math.round(1 + (cols-1) * Math.random()); }
}

// Set Defaults
function defaults() {
	score = won = 0;
	scoreElement.innerText = score;
	
	highScore = localStorage.getItem("highScore") || 0;
	HiScoreElement.innerText = (highScore != 0) ? Number(highScore) : 0;
	
	speed = 7;	
	
	snake = [{x: giveInteger("col"), y: giveInteger("row")}];
	food = {x: giveInteger("col"), y: giveInteger("row")};
	
	inputDir = {x: 0, y: 0};

	requestId = window.requestAnimationFrame(main);
}

// Check First Won and Play Music
function checkWon() {
	if (won === 1) {
		wonMusic.play(); // Play Won Music
	}
}

// Game Loop
function main(ctime) {
	requestId = window.requestAnimationFrame(main);
	// Handling Speed
	if ((ctime - lastPaintTime)/1000 < 1/speed) {
		return;
	}
	lastPaintTime = ctime;
	gameEngine();
}

function isCollide(){
	let head = snake[0];
	
	// if head bump into board walls
	if ( head.x > 22 || head.x <= 0 || head.y > 22  || head.y <= 0 ) {
		return true;
	}

	// if head bump into snake tail
	for (let i = 1; i < snake.length; i++){
		if (snake[i].x === head.x && snake[i].y === head.y){
			return true;
		}
	}
}

// Game Engine
function gameEngine() {
	// Part1: Update Snake & Food

	// If Collision Occurs
	if (isCollide()) {
		over.currentTime = 0;
		over.play(); // Play Over Music
		window.cancelAnimationFrame(requestId); // Stop Game Loop
		overElement.style.display = "flex";
	}
	
	// If food is eaten , add tail to snake and regenerate food
	if (snake[0].x === food.x && snake[0].y === food.y) {
		score += 1;
		scoreElement.innerText = score; // Update Score

		if (highScore > score) {
			localStorage.setItem("highScore", highScore);
		}

		else if (score > highScore) { 
			won += 1;
			checkWon();
			HiScoreElement.innerText = score;
			localStorage.setItem("highScore", score);
		}

		else {
			localStorage.setItem("highScore", score);
			HiScoreElement.innerText = score;
		}

		speed += 0.5; // Increase Speed
		
		bite.play(); // Play Bite Music
		snake.unshift({x: snake[0].x + inputDir.x, y: snake[0].y + inputDir.y});
		food = {
			x: giveInteger("col"),
			y: giveInteger("row")
		}
	}

	// Moving Snake
	for (let i = snake.length-2; i >= 0; i--) {
		snake[i+1] = {...snake[i]};
	}

	snake[0].x += inputDir.x;
	snake[0].y += inputDir.y;
	
	// Part2: Generate Snake & Food
	
	// Generating Snake
	board.innerHTML = "";
	snake.forEach((segment, index)=>{
		let snakeElement = document.createElement("div");
		snakeElement.style.gridRowStart = segment.y;
		snakeElement.style.gridColumnStart = segment.x;
		if (index === 0){
			snakeElement.classList.add("head");
		}
		else {
			snakeElement.classList.add("tail");
		}
		board.appendChild(snakeElement);
	});
	// Generating Food
	let element = document.createElement("div");
	element.style.gridRowStart = food.y;
	element.style.gridColumnStart = food.x;
	element.classList.add("food");
	board.appendChild(element);
}

// Update Input Direction
function updateDir(key) {
	switch(key) {
		case "ArrowUp":
			inputDir.x = 0;
			inputDir.y = -1;
				break;
			case "ArrowDown":
				inputDir.x = 0;
				inputDir.y = 1;
				break;
			case "ArrowLeft":
				inputDir.x = -1;
				inputDir.y = 0;
				break;
			case "ArrowRight":
				inputDir.x = 1;
				inputDir.y = 0;
				break;
		}
}

// 3. Game Logic
defaults();

// Input Direction
const validKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
document.addEventListener("keydown", e=>{
	if (validKeys.includes(e.key)) {
		input.play(); // Play Input Sound
	}
	updateDir(e.key);
});

// If Click on Start Button
startElement.addEventListener("click", ()=>{
	overElement.style.display = "none";
	defaults();
});

// If Click on Arrows
arrowElements.forEach((e)=>{
	let direction = e.getAttribute("id");
	e.addEventListener("click", ()=>{
		input.play(); // Play Input Sound
		updateDir(direction);	
	});
});
