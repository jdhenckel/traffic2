import { Vec2 } from "./vecmath.js";

export class Car {
    constructor() {
        this.pos = new Vec2();
        this.speed = 0;
        this.angle = 0;
        this.turnRate = 1.5;
    }

    set(pos, speed, angle) {
        this.pos.set(pos);
        if (speed !== undefined)
            this.speed = speed;
        if (angle !== undefined)
            this.angle = angle;
    }

    aimToward(pos, dt) {
        let desiredAngle = pos.sub(this.pos).angle();
        let angleDiff = desiredAngle - this.angle;
        // Normalize angleDiff to the range [-PI, PI]
        angleDiff = (angleDiff + Math.PI) % (2 * Math.PI) - Math.PI;
        this.angle += dt * Math.max(-this.turnRate, Math.min(this.turnRate, angleDiff));
    }

    update(dt,world) {
        // find the nearest road and steer towards it
        let pointOnRoad = null;
        let nearestDist2 = Infinity;
        for (let road of world.roads) {
            let roadVec = road.end.sub(road.start);
            let roadLen2 = roadVec.len2();
            // Calculate the distance from the car to the road
            let carVec = this.pos.sub(road.start);
            let proj = carVec.dot(roadVec) / roadLen2;
            proj = Math.max(0, Math.min(1, proj));
            let closest = road.start.add(roadVec.scale(proj));
            let dist2 = this.pos.sub(closest).len2();
            if (dist2 < nearestDist2) {
                nearestDist2 = dist2;
                pointOnRoad = closest;       
            }
        }
        this.aimToward(pointOnRoad, dt);
        // Update car position based on speed and time
        this.pos.incr(Vec2.fromPolar(this.speed * dt, this.angle));
    }

    draw(ctx) {
        // draw a rectangle that is 5x10 pixels, centered at the car's position, rotated by the car's angle
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = "red";
        ctx.fillRect(-10, -5, 20, 10);
        ctx.restore();
    }
}