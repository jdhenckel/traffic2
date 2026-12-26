import { Car } from "./car.js";
import { Vec2 } from "./vecmath.js";



export class Grid {
    constructor(gap) {
        this.map = new Map();
        this.gap = gap;
        this.invGap = 1 / gap;
    }

    key(x, y) {
        return `${x},${y}`;
    }

    cell(pos) {
        return {
            x: Math.floor(pos.x * this.invGap + 0.5),
            y: Math.floor(pos.y * this.invGap + 0.5)
        };
    }

    clear() {
        for (let list of this.map.values()) list.length = 0;
    }

    add(car) {
        let { x, y } = this.cell(car.pos);
        let key = this.key(x, y);
        let list = this.map.get(key);

        if (!list) {
            list = [];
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
        this.listlist = [];
    }

    size() {
        let s = 0;
        for (let list of this.listlist)
            if (list) s += list.length;
        return s;
    }

    reset() {
        this.listlist.length = 0;
    }

    addCell(key, dx = 0, dy = 0) {
        let k = this.grid.key(key.x + dx, key.y + dy);
        let list = this.grid.map.get(k);
        if (list) this.listlist.push(list);
    }

    diamond(radius) {
        this.reset();
        let key = this.grid.cell(this.car.pos);
        this.addCell(key);

        for (let i = 1; i < radius; ++i) {
            for (let j = 0; j < i; ++j) {
                this.addCell(key, i-j, j);
                this.addCell(key, -i+j, -j);
                this.addCell(key, j, -i+j);
                this.addCell(key, -j, i-j);
            }
        }
        return this;
    }

    circle(radius) {
        this.reset();
        let key = this.grid.cell(this.car.pos);
        this.addCell(key);
        let r2 = radius * radius;

        for (let i = 1; i < radius; ++i) {
            let m = r2 - i*i;
            for (let j = 0; j*j < m; ++j) {
                this.addCell(key, i, j);
                this.addCell(key, -i, -j);
                this.addCell(key, -j, i);
                this.addCell(key, j, -i);
            }
        }
        return this;
    }

    cone(radius) {
        this.reset();
        let key = this.grid.cell(this.car.pos);
        this.addCell(key);

        if (radius < 2) return this;

        let x = Math.cos(this.car.angle);
        let y = Math.sin(this.car.angle);
        let dx, dy, a;

        if (Math.abs(x) > Math.abs(y)) {
            dx = 0;
            dy = this.sign(y);
            a = Math.abs(x);
        } else {
            dx = this.sign(x);
            dy = 0;
            a = Math.abs(y);
        }

        let scale = this.grid.gap / a;
        x *= scale;
        y *= scale;

        if (a < 0.95) this.addCell(key, dx, dy);

        let axis = { ...this.car.pos };

        for (let i = 1; i < radius*a; ++i) {
            axis.x += x;
            axis.y += y;

            let keyOnAxis = this.grid.cell(axis);
            let w = Math.min(Math.floor(i/2) + 1, radius-i-1);

            for (let j = -w; j <= w; ++j)
                this.addCell(keyOnAxis, j*dx, j*dy);
        }
        return this;
    }

    coneFar(radius, angle) {
        this.reset();

        let x = Math.cos(angle);
        let y = Math.sin(angle);
        let dx, dy, a;

        if (Math.abs(x) > Math.abs(y)) {
            dx = 0;
            dy = this.sign(y);
            a = Math.abs(x);
        } else {
            dx = this.sign(x);
            dy = 0;
            a = Math.abs(y);
        }

        let scale = this.grid.gap / a;
        x *= scale;
        y *= scale;

        let axis = {
            x: this.car.pos.x + x,
            y: this.car.pos.y + y
        };

        for (let i = 2; i < radius*a; ++i) {
            axis.x += x;
            axis.y += y;

            let keyOnAxis = this.grid.cell(axis);
            let w = Math.min(Math.floor(i/4) + 1, radius-i-1);

            for (let j = -w; j <= w; ++j)
                this.addCell(keyOnAxis, j*dx, j*dy);
        }
        return this;
    }

    ray(radius, angle) {
        this.reset();

        let key = this.grid.cell(this.car.pos);
        let x = Math.cos(angle);
        let y = Math.sin(angle);
        let a = Math.max(Math.abs(x), Math.abs(y));

        x /= a;
        y /= a;

        let px = 2.5*x;
        let py = 2.5*y;

        for (let i = 2; i < radius*a; ++i) {
            this.addCell(key, Math.trunc(px), Math.trunc(py));
            px += x;
            py += y;
        }
        return this;
    }

    sign(x) {
        return x < 0 ? -1 : 1;
    }

    *[Symbol.iterator]() {
        for (let list of this.listlist) {
            if (!list) continue;

            for (let car of list) {
                if (car !== this.car) yield car;
            }
        }
    }
}