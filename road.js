import { Vec2 } from "./vecmath.js";

export class Road {
    constructor(a,b) {
        this.start = a;
        this.end = b;
    }

    draw(ctx) {
        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.start.x, this.start.y);
        ctx.lineTo(this.end.x, this.end.y);
        ctx.stroke();
    }
}