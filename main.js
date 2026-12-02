/*
Main script for traffic simulation. Sets up the canvas and starts the simulation loop.
*/
import { World } from "./world.js";

let canvas = document.getElementById("main-canvas");
let ctx = canvas.getContext("2d");


function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    console.log(`Canvas resized to ${canvas.width}x${canvas.height}`);
}
window.addEventListener("resize", resize);
resize();



let simTime = 0;
let lastTime = 0;
let needsRedraw = true;
let world = World.randomWorld(5, 30, 500, 500);
let simStep = 1/60;

function render(time) {

    let dt = (time - lastTime) / 1000;
    lastTime = time;

    simTime += dt;

    while (simTime >= simStep) {
        world.update(simStep);
        simTime -= simStep;
        needsRedraw = true;
    }

    if (needsRedraw) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "yellow";
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
        world.draw(ctx);
        needsRedraw = false;
    }

    requestAnimationFrame(render);
}

requestAnimationFrame(render);
