import { Vec2, clamp, randomColor, smallAngle } from "./vecmath.js";

export class Car {
    constructor() {
        this.pos = new Vec2();
        this.speed = 0;
        this.angle = 0;
        this.turnRadius = 20;
        this.color = randomColor();
    }

    set(pos, speed, angle) {
        this.pos.set(pos);
        if (speed !== undefined)
            this.speed = speed;
        if (angle !== undefined)
            this.angle = angle;
    }


    // adjust the angle of the car so that it will follow the nearest road.
    followTheNearestRoad(dt,roadList) {
        let found = false;
        for (let road of roadList) {
            let roadVec = road.end.sub(road.start);
            let roadLen2 = roadVec.len2();
            // Calculate the distance from the car to the road
            let carVec = this.pos.sub(road.start);
            let proj = carVec.dot(roadVec) / roadLen2;
            if (proj > 1) continue;  // Driven off the end of the road
            let closest = road.start.add(roadVec.scale(clamp(proj)));
            let dist = this.pos.sub(closest).len();
            if (!found || dist < found[0])
                found = [dist, closest, roadVec];
        }
        let diff = 0;
        let turnRate = dt * this.speed/this.turnRadius;
        if (found && found[0] > this.turnRadius)  // far away, drive toward closest point
            diff = smallAngle(found[1].sub(this.pos).angle() - this.angle);
        else if (found) {                 // near, drive along the road
            diff = smallAngle(found[2].angle() - this.angle);
            if (Math.abs(diff) < turnRate && found[0] < this.turnRadius*.5)     
                // Strafe the car onto the center of the road
                this.vel.incr(found[1].sub(this.pos).scale(.1/dt));
        }
        this.angle += clamp(diff,-turnRate,turnRate);
    }

    // Simulation step
    update(dt,world) {
        this.vel = Vec2.fromPolar(this.speed, this.angle)
        this.followTheNearestRoad(dt, world.roads);
        this.pos.incr(this.vel.mult(dt));
    }

    // Graphics update
    draw(ctx) {
        // draw a rectangle that is 5x10 pixels, centered at the car's position, rotated by the car's angle
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.color;
        ctx.fillRect(-10, -5, 20, 10);
        ctx.restore();
    }
}