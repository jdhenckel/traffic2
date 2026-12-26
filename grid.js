import { Vec2 } from "./Vec2.js";

export class Grid {
    constructor(gap) {
        if (!(gap > 0) || !Number.isFinite(gap))
            throw new Error("Grid gap must be positive and finite");

        this.gap = gap;
        this.invGap = 1 / gap;
        this.map = new Map();
        this.pool = [];
    }

    // Convert world coordinates to grid coordinates.
    cell(pos) {
        return new Vec2(
            Math.round(pos.x * this.invGap),
            Math.round(pos.y * this.invGap)
        );
    }

    // Unique string representation of a grid cell.
    key(pos) {
        return pos.toString();
    }

    clear() {
        for (let list of this.map.values()) {
            list.length = 0;
            this.pool.push(list);
        }
        this.map.clear();
    }

    add(car) {
        let pos = this.cell(car.pos);
        let key = this.key(pos);
        let list = this.map.get(key);

        if (!list) {
            list = this.pool.pop() || [];
            this.map.set(key, list);
        }

        list.push(car);
    }

    getNeighborhood(car) {
        return new Neighborhood(this, car);
    }
}


export class Neighborhood {
    constructor(grid, car) {
        this.grid = grid;
        this.car = car;
    }

    // Return cars from a single cell, excluding the reference car.
    *at(pos) {
        let list = this.grid.map.get(pos.toString());
        if (!list) return;

        for (let car of list)
            if (car !== this.car)
                yield car;
    }

    // Manhattan-distance neighborhood.
    *diamond(radius = 2) {
        let center = this.grid.cell(this.car.pos);
        let r = Math.max(0, Math.floor(radius));

        for (let y = -r; y <= r; y++) {
            let width = r - Math.abs(y);

            for (let x = -width; x <= width; x++) {
                let pos = new Vec2(center.x + x, center.y + y);
                yield* this.at(pos);
            }
        }
    }

    // Circular neighborhood in grid-cell units.
    *circle(radius = 2) {
        let center = this.grid.cell(this.car.pos);
        let r = Math.max(0, radius);
        let limit = Math.floor(r);
        let r2 = r*r;

        for (let y = -limit; y <= limit; y++) {
            let width = Math.floor(Math.sqrt(Math.max(0, r2 - y*y)));

            for (let x = -width; x <= width; x++) {
                let pos = new Vec2(center.x + x, center.y + y);
                yield* this.at(pos);
            }
        }
    }

    // Cone-shaped neighborhood in the car's facing direction.
    *cone(radius = 5) {
        yield* this.coneAt(radius, this.car.angle, false);
    }

    // Far cone excludes the nearby cells.
    *coneFar(radius = 5, angle = this.car.angle) {
        yield* this.coneAt(radius, angle, true);
    }

    *coneAt(radius, angle, far) {
        let center = this.grid.cell(this.car.pos);
        let dir = Vec2.fromPolar(1, angle);
        let r = Math.max(0, radius);
        let limit = Math.ceil(r);

        for (let y = -limit; y <= limit; y++) {
            for (let x = -limit; x <= limit; x++) {
                let forward = x*dir.x + y*dir.y;
                let sideways = Math.abs(x*dir.y - y*dir.x);

                if (forward < (far ? 2 : 0)) continue;
                if (forward > r) continue;

                let width = far ? forward*0.25 : forward*0.5 + 1;
                if (sideways > width) continue;

                let pos = new Vec2(center.x + x, center.y + y);
                yield* this.at(pos);
            }
        }
    }

    // Visit cells crossed by a ray.
    *ray(radius = 5, angle = this.car.angle) {
        let grid = this.grid;
        let center = grid.cell(this.car.pos);
        let dir = Vec2.fromPolar(1, angle);
        let r = Math.max(0, radius);

        // Position relative to cell boundaries.
        let p = this.car.pos.mult(grid.invGap).add(new Vec2(0.5, 0.5));

        let x = Math.floor(p.x);
        let y = Math.floor(p.y);

        let sx = Math.sign(dir.x);
        let sy = Math.sign(dir.y);

        let tx = sx === 0 ? Infinity :
            (sx > 0 ? x+1-p.x : p.x-x) / Math.abs(dir.x);

        let ty = sy === 0 ? Infinity :
            (sy > 0 ? y+1-p.y : p.y-y) / Math.abs(dir.y);

        let dtx = sx === 0 ? Infinity : 1 / Math.abs(dir.x);
        let dty = sy === 0 ? Infinity : 1 / Math.abs(dir.y);

        yield* this.at(new Vec2(x, y));

        while (Math.min(tx, ty) <= r) {
            if (tx < ty) {
                x += sx;
                tx += dtx;
            } else if (ty < tx) {
                y += sy;
                ty += dty;
            } else {
                x += sx;
                y += sy;
                tx += dtx;
                ty += dty;
            }

            yield* this.at(new Vec2(x, y));
        }
    }

    // Count neighboring cars for a particular search.
    size(method = "diamond", radius = 2) {
        let count = 0;
        for (let car of this[method](radius))
            count++;
        return count;
    }
}