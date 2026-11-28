
import { Road } from "./road.js";
import { Car } from "./car.js";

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
            car.update(dt);
        }
    }

    draw(ctx, camera) {
        for (let road of this.roads) {
            road.draw(ctx, camera);
        }

        for (let car of this.cars) {
            car.draw(ctx, camera);
        }
    }

    static randomWorld(numRoads = 5, numCars = 10, width = 800, height = 600) {
        let world = new World();
        let x = width / 5;
        let y = height / 5;
        for (let i = 0; i < numRoads; i++) {
            let a = new Vec2(x, y*(i+1));
            let b = new Vec2(x*3, y*(i+1));
            world.addRoad(i&1?new Road(a, b):new Road(b, a));
        }
        for (let i = 0; i < numCars; i++) {
            let car = new Car();
            car.x = Math.random() * width;
            car.y = Math.random() * height;
            world.addCar(car);
        }
        return world;
    }
}