/*
Main script for traffic simulation. Sets up the canvas and starts the simulation loop.
*/
import { World } from "./world.js";
import { Viewport } from "./viewport.js"
import { Menu } from "./menu.js"

let viewport = new Viewport("main-canvas");

viewport.enableAutoResize();
viewport.setMargin(200);
viewport.enableZoomPan(navigator.maxTouchPoints < 2);

let simTime = 0;
let lastTime = 0;
let needsRedraw = true;
let world = World.randomWorld(5, 30, 500, 500);
let simStep = 1/60;
let menu = new Menu();

menu.draw();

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
        viewport.clear();
        viewport.drawBorder("yellow");
        viewport.pushTransform();
        world.draw(viewport.ctx);
        viewport.popTransform();
        needsRedraw = false;
    }

    requestAnimationFrame(render);
}

requestAnimationFrame(render);
