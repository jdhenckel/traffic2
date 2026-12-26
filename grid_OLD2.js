import { Car } from "./car.js";
import { Vec2 } from "./vecmath.js";


//******************************************************************
// SAMPLE USAGE
//
// let grid = new Grid(20);
//
// function update() {
//     grid.clear();
//     for (let car of cars)
//         grid.add(car);
//     for (let car of cars) {
//         for (let other of grid.getNeighborhood(car).circle(2)) {
//             // Process neighboring car
//         }
//     }
// }


export class Grid {
    constructor(gap) {
        if (!(gap > 0)) throw new Error("Grid gap must be positive");

        this.gap = gap;
        this.invGap = 1 / gap;
        this.map = new Map();
        this.pool = [];
        this.neighborhood = new Neighborhood(this);
    }

    key(v) {
        return `${this.cell(v.x)},${this.cell(v.y)}`;
    }

    cell(x) {
        return Math.round(x * this.invGap);
    }

    clear() {
        for (let list of this.map.values()) {
            list.length = 0;
            this.pool.push(list);
        }
        this.map.clear();
    }

    add(car) {
        let key = this.key(car.pos);
        let list = this.map.get(key);

        if (!list) {
            list = this.pool.pop() || [];
            this.map.set(key, list);
        }

        list.push(car);
    }

    getNeighborhood(car) {
        return this.neighborhood.setCar(car);
    }
}


export class Neighborhood {
    constructor(grid) {
        this.grid = grid;
        this.car = null;
        this.mode = "diamond";
        this.radius = 2;
        this.angle = 0;

        this.visited = new Set();
    }

    setCar(car) {
        this.car = car;
        return this;
    }

    diamond(radius = 2) {
        this.mode = "diamond";
        this.radius = Math.max(0, Math.floor(radius));
        return this;
    }

    circle(radius = 2) {
        this.mode = "circle";
        this.radius = Math.max(0, radius);
        return this;
    }

    cone(radius = 5) {
        this.mode = "cone";
        this.radius = Math.max(0, radius);
        this.angle = this.car.angle;
        return this;
    }

    coneFar(radius = 5, angle = this.car.angle) {
        this.mode = "coneFar";
        this.radius = Math.max(0, radius);
        this.angle = angle;
        return this;
    }

    ray(radius = 5, angle = this.car.angle) {
        this.mode = "ray";
        this.radius = Math.max(0, radius);
        this.angle = angle;
        return this;
    }

    *cells() {
        let grid = this.grid;
        let cx = grid.cell(this.car.pos.x);
        let cy = grid.cell(this.car.pos.y);
        let r = this.radius;

        if (this.mode === "diamond") {
            for (let y = -r; y <= r; y++) {
                let width = r - Math.abs(y);
                for (let x = -width; x <= width; x++)
                    yield [cx + x, cy + y];
            }
        }

        else if (this.mode === "circle") {
            let rr = r * r;
            let limit = Math.floor(r);

            for (let y = -limit; y <= limit; y++) {
                let width = Math.floor(Math.sqrt(rr - y*y));
                for (let x = -width; x <= width; x++)
                    yield [cx + x, cy + y];
            }
        }

        else if (this.mode === "cone" || this.mode === "coneFar") {
            let dx = Math.cos(this.angle);
            let dy = Math.sin(this.angle);
            let far = this.mode === "coneFar";

            let limit = Math.ceil(r);

            for (let y = -limit; y <= limit; y++) {
                for (let x = -limit; x <= limit; x++) {
                    let forward = x*dx + y*dy;
                    let sideways = Math.abs(x*dy - y*dx);

                    if (forward < (far ? 2 : 0)) continue;
                    if (forward > r) continue;

                    // Cone widens with distance.
                    let width = far ? forward*0.25 : forward*0.5 + 1;

                    if (sideways <= width)
                        yield [cx + x, cy + y];
                }
            }
        }

        else if (this.mode === "ray") {
            let dx = Math.cos(this.angle);
            let dy = Math.sin(this.angle);

            let x = this.car.pos.x * grid.invGap + 0.5;
            let y = this.car.pos.y * grid.invGap + 0.5;

            let ix = Math.floor(x);
            let iy = Math.floor(y);

            let sx = Math.sign(dx);
            let sy = Math.sign(dy);

            let tx = dx === 0 ? Infinity :
                (sx > 0 ? Math.floor(x)+1-x : x-Math.floor(x)) / Math.abs(dx);

            let ty = dy === 0 ? Infinity :
                (sy > 0 ? Math.floor(y)+1-y : y-Math.floor(y)) / Math.abs(dy);

            let dtx = dx === 0 ? Infinity : 1 / Math.abs(dx);
            let dty = dy === 0 ? Infinity : 1 / Math.abs(dy);

            yield [ix, iy];

            while (Math.min(tx, ty) <= r) {
                if (tx < ty) {
                    ix += sx;
                    tx += dtx;
                } else if (ty < tx) {
                    iy += sy;
                    ty += dty;
                } else {
                    ix += sx;
                    iy += sy;
                    tx += dtx;
                    ty += dty;
                }
                yield [ix, iy];
            }
        }
    }

    *[Symbol.iterator]() {
        let grid = this.grid;
        let car = this.car;

        this.visited.clear();

        for (let [x, y] of this.cells()) {
            let key = grid.key(x, y);

            if (this.visited.has(key)) continue;
            this.visited.add(key);

            let list = grid.map.get(key);
            if (!list) continue;

            for (let other of list)
                if (other !== car)
                    yield other;
        }
    }

    size() {
        let count = 0;
        for (let car of this) count++;
        return count;
    }
}