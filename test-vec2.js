import { Vec2 } from "./vecmath.js";

let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");
let results = document.getElementById("results");

let scale = 25;
let v1 = new Vec2(2, 0);
let v2 = new Vec2(0, 3);
let dragging = -1;

function screen(v) {
    return {
        x: 100 + v.x * scale,
        y: 100 - v.y * scale
    };
}

function drawVector(v, color) {
    let p = screen(v);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(100, 100);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
}

function draw() {
    ctx.clearRect(0, 0, 200, 200);

    // Grid
    ctx.strokeStyle = "#ddd";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 200; i += scale) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 200);
        ctx.moveTo(0, i);
        ctx.lineTo(200, i);
        ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#888";
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, 200);
    ctx.moveTo(0, 100);
    ctx.lineTo(200, 100);
    ctx.stroke();

    let v3 = v1.left90();

    drawVector(v3, "green");
    drawVector(v1, "red");
    drawVector(v2, "blue");

    let f = n => n.toFixed(3);
    let a = 180/3.14159;
    results.textContent = `
v1 = ${v1}
v2 = ${v2}
v3 = round(v1) = ${v3}

                 v1          v2
len2          ${f(v1.len2())}       ${f(v2.len2())}
len           ${f(v1.len())}       ${f(v2.len())}
angle         ${f(v1.angle())}       ${f(v2.angle())}
angle deg     ${f(v1.angle()*a)}       ${f(v2.angle()*a)}

dot(v1,v2)    ${f(v1.dot(v2))}
cross(v1,v2)  ${f(v1.cross(v2))}
dist2(v1,v2)  ${f(v1.dist2(v2))}
dist(v1,v2)   ${f(v1.dist(v2))}
angleTo(v1,v2) ${f(v1.angleTo(v2))}
angleTo(v1,v2) deg ${f(v1.angleTo(v2)*a)}
`;
}

canvas.addEventListener("contextmenu", e => e.preventDefault());

canvas.addEventListener("pointerdown", e => {
    dragging = e.button === 2 ? 1 : 2;
    canvas.setPointerCapture(e.pointerId);
    move(e);
});

canvas.addEventListener("pointermove", e => {
    if (dragging !== -1) move(e);
});

canvas.addEventListener("pointerup", () => dragging = -1);
canvas.addEventListener("pointercancel", () => dragging = -1);

function move(e) {
    let r = canvas.getBoundingClientRect();

    let x = (e.clientX - r.left - 100) / scale;
    let y = (100 - (e.clientY - r.top)) / scale;

    let v = dragging === 1 ? v1 : v2;
    v.x = x;
    v.y = y;

    draw();
}

draw();