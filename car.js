
export class Car {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.speed = 0;
    }

    update(dt) {
        // Update car position based on speed and time
        this.x += this.speed * dt;
    }

    draw(ctx) {
        // just a red circle for now
        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
        ctx.fill();
    }
}