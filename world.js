
import { Road } from "./road.js";
import { Car } from "./car.js";
import { Vec2 } from "./vecmath.js";

export class World {
    constructor() {
        this.roads = [];
        this.cars = [];
    }

    addRoad(road) {
        this.roads.push(road);
    }

    addCar(car) {
        this.cars.push(car);
    }

    update(dt) {
        for (let car of this.cars) {
            car.update(dt, this);
        }
    }

    draw(ctx) {
        for (let road of this.roads) {
            road.draw(ctx);
        }

        for (let car of this.cars) {
            car.draw(ctx);
        }
    }

    static randomWorld(numRoads, numCars, width, height) {
        let world = new World();
        let x = width / 5;
        let y = height / (numRoads + 1);
        for (let i = 0; i < numRoads; i++) {
            let a = new Vec2(x, y*(i+1));
            let b = new Vec2(x*4, y*(i+1));
            world.addRoad(i&1?new Road(a, b):new Road(b, a));
        }
        world.addRoad(new Road(new Vec2(x*3.645, y*1.5), new Vec2(x*3.5, height-y)));
        world.addRoad(new Road(new Vec2(x*1.3, height-y/12), new Vec2(x*2, y*2)));
        for (let i = 0; i < numCars; i++) {
            let car = new Car();
            car.set(Vec2.random(width, height),80+2*i, Math.random()*Math.PI*2);
            world.addCar(car);
        }
        return world;
    }
}