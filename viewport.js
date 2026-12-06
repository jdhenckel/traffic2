
import { Vec2 } from "./vecmath.js";

export class Viewport {
    constructor(id = "canvas", dx=0) {
        this.canvas = document.getElementById(id);
        this.ctx = this.canvas.getContext("2d");
        this.margin = dx;
        this.origin = Vec2.zero();
        this.scale = 1;
    }

    enableAutoResize() {
        window.addEventListener("resize", () => this.resize());
        this.resize();
    }


    enableMouseZoom(canvas) {
        let zoomRate = 1.1;
        canvas.addEventListener("wheel", e => {
            console.log("* begin wheel");
            e.preventDefault();
            let screen = new Vec2(e.clientX, e.clientY);
            let world = this.origin.add(screen.div(this.scale));
            this.scale *= e.deltaY<0?zoomRate:1/zoomRate;
            this.origin = world.sub(screen.div(this.scale));
        }, { passive: false });
    }

    enableMousePan(canvas) {
        let dragging = false;
        let last = null;

        canvas.addEventListener("mousedown", e => {
            if (e.button !== 0) return;
            console.log("* begin mousedown");
            dragging = true;
            last = new Vec2(e.clientX, e.clientY);
        });

        window.addEventListener("mousemove", e => {
            if (!dragging) return;
            console.log("* begin mousemove");
            let curr = new Vec2(e.clientX, e.clientY);
            this.origin.decr(curr.sub(last).div(this.scale));
            console.log('DRAG',this.origin,curr,last,this.scale);
            last = curr;
        });

        window.addEventListener("mouseup", () => {
            console.log("* begin mouseup");
            dragging = false;
            last = null;
        });
    }

    // NOTE this is for debug only. Call this instead of enableMouseZoom,Pan
    enableSimulatedTouch(canvas) {
        let touches = [];
        let nextId = 1000;
        let frozen = 0;

        function makeTouch(t) {
            return new Touch({
                identifier: t.id,
                target: canvas,
                clientX: t.x,
                clientY: t.y,
                pageX: t.x,
                pageY: t.y,
                screenX: t.x,
                screenY: t.y,
                radiusX: 20,
                radiusY: 20,
                rotationAngle: 0,
                force: 1
            });
        }

        function dispatch(type, changed = []) {
            let all = touches.map(makeTouch);

            canvas.dispatchEvent(
                new TouchEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    touches: all,
                    targetTouches: all,
                    changedTouches: changed.map(makeTouch)
                })
            );
        }

        canvas.addEventListener("mousedown", e => {
            let touch = {
                id: nextId++,
                x: e.clientX,
                y: e.clientY
            };

            touches.push(touch);
            dispatch("touchstart", [touch]);
        });

        window.addEventListener("mousemove", e => {
            if (touches.length <= frozen) return;

            let touch = touches[touches.length - 1];
            touch.x = e.clientX;
            touch.y = e.clientY;

            dispatch("touchmove", [touch]);
        });

        window.addEventListener("mouseup", e => {
            if (!touches.length) return;

            if (e.shiftKey) {
                frozen = touches.length;
                return;
            }

            dispatch("touchcancel", [...touches]);
            touches = [];
            frozen = 0;
        });
    }

    enableTouchZoomPan(canvas) {
        let touches = new Map();
        let lastFinger = null;
        let pinchDistance = null;

        function updateGestureState() {
            if (touches.size == 0) {
                lastFinger = null;
                pinchDistance = null;
            } else if (touches.size == 1) {
                lastFinger = p1;
                pinchDistance = null;
            } else {
                let it = touches.values();
                let p1 = it.next().value;
                let p2 = it.next().value;
                lastFinger = p1.midpoint(p2);
                pinchDistance = p2.sub(p1).len();
            }
        }
        canvas.addEventListener("touchstart", e => {
            console.log("* begin touchstart", touches.size);
            e.preventDefault();
            for (let t of e.changedTouches)
                touches.set(t.identifier, new Vec2(t.clientX, t.clientY));
            updateGestureState();
        }, { passive: false });

        canvas.addEventListener("touchmove", e => {
            console.log("touchmove",touches.size);
            e.preventDefault();

            for (let t of e.changedTouches)
                touches.set(t.identifier, new Vec2(t.clientX, t.clientY));

            let pts = [...touches.values()];
            if (pts.length === 0) return;

            let center;
            if (pts.length === 1) {
                center = pts[0];
                pinchDistance = null;
            } else {
                let p1 = pts[0];
                let p2 = pts[1];
                center = p1.midpoint(p2);

                let distance = p2.sub(p1).len();

                if (pinchDistance) {
                    let world = this.origin.add(center.div(this.scale));
                    this.scale *= distance / pinchDistance;
                    this.origin = world.sub(center.div(this.scale));
                }

                pinchDistance = distance;
            }

            if (lastFinger)
                this.origin.decr(center.sub(lastFinger).div(this.scale));

            lastFinger = center;

        }, { passive: false });
        canvas.addEventListener("touchend", e => {
            console.log("* begin touchend", touches.size);
            e.preventDefault();
            for (let t of e.changedTouches)
                touches.delete(t.identifier);
            updateGestureState();
        }, { passive: false });

        canvas.addEventListener("touchcancel", e => {
            console.log("touchcancel",touches.size);
            e.preventDefault();
            touches.clear();
            lastFinger = null;
            pinchDistance = null;
        }, { passive: false });
    }


    enableZoomPan(sim=0) {
        if (sim)
            this.enableSimulatedTouch(this.canvas);
        else 
            this.enableMousePan(this.canvas);
        
        this.enableMouseZoom(this.canvas);
        this.enableTouchZoomPan(this.canvas);
    }

    setMargin(dx) {
        this.margin = dx;
        this.resize();
    }

    resize() {
        let w = window.innerWidth;
        let h = window.innerHeight;
        if (w < h) h -= this.margin; else w -= this.margin;
        this.canvas.width = w;
        this.canvas.height = h;
        console.log(`Canvas resized to ${this.canvas.width}x${this.canvas.height}`);
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBorder(color = "yellow") {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    }

    pushTransform() {
        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);
        this.ctx.translate(-this.origin.x, -this.origin.y);
        //console.log('TRANSFORM',this.origin,this.scale);
    }

    popTransform() {
        this.ctx.restore();
    }
}