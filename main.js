/*
Main script for traffic simulation. Sets up the canvas and starts the simulation loop.
*/

let canvas = document.getElementById("main-canvas");
let ctx = canvas.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    console.log(`Canvas resized to ${canvas.width}x${canvas.height}`);
}

window.addEventListener("resize", resize);
resize();


function updateTraffic() {
}

function draw() {
    ctx.fillStyle = "#202020";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "red";
    ctx.fillRect(100, 100, 50, 50);
}

let simulationAccumulator = 0;
let lastTime = 0;
let needsRedraw = true;

function render(time) {

    let dt = (time - lastTime) / 1000;
    lastTime = time;

    simulationAccumulator += dt;

    while (simulationAccumulator >= 0.05) {
        updateTraffic();
        simulationAccumulator -= 0.05;
    }

    if (needsRedraw) {
        draw();
        needsRedraw = false;
    }

    requestAnimationFrame(render);
}

requestAnimationFrame(render);

// import { Simulation } from "./simulation.js";

// let sim = new Simulation();

//sim.start();