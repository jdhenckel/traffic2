
import { Vec2 } from "./vecmath.js";

export class Viewport {
    constructor(id = "canvas", dx=0) {
        this.canvas = document.getElementById(id);
        this.ctx = this.canvas.getContext("2d");
        this.margin = dx;
        this.origin = Vec2.zero();
        this.scale = 1;
    }

    
    setMargin(dx) {
        this.margin = dx;
        this.resize();
    }

    resize() {
        this.canvas.width = window.innerWidth - this.margin;
        this.canvas.height = window.innerHeight;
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
    }

    popTransform() {
        this.ctx.restore();
    }

    enableAutoResize() {
        window.addEventListener("resize", () => this.resize());
        this.resize();
    }


    enableMouseZoom(canvas) {
        let zoomRate = 1.1;
        canvas.addEventListener("wheel", e => {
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

        /* This is how it works,
            mouse down = add a new touch point
            mouse up = release all touches
            SHIFT mup = freeze all touches
            CTRL mup = release only most recent touch
            SHIFT-CTRL mup = release the least recent touch
        */
        window.addEventListener("mouseup", e => {
            if (!touches.length) return;

            if (e.shiftKey && e.ctrlKey) {
                let t = touches.shift();
                dispatch("touchend", [t]);
            }
            else if (e.ctrlKey) {
                let t = touches.pop();
                dispatch("touchend", [t]);
            }
            else if (!e.shiftKey) {
                dispatch("touchcancel", [...touches]);
                touches = [];
            }
            frozen = touches.length;
        });
    }

    enableTouchZoomPan(canvas) {
        let touches = new Map();
        let anchor = null;
        let pinchDistance = null;

        function updateGestureState() {
            anchor = null;
            pinchDistance = null;
            let points = [...touches.values()];
            if (points.length > 0)
                anchor = points[0];
            if (points.length > 1)
                pinchDistance = points[0].sub(points[1]).len();
        }
        canvas.addEventListener("touchstart", e => {
            console.log("* begin touchstart", touches.size);
            e.preventDefault();
            for (let t of e.changedTouches)
                touches.set(t.identifier, new Vec2(t.clientX, t.clientY));
            updateGestureState();
        }, { passive: false });

        canvas.addEventListener("touchmove", e => {
            e.preventDefault();
            for (let t of e.changedTouches)
                touches.set(t.identifier, new Vec2(t.clientX, t.clientY));
            let points = [...touches.values()];
            if (points.length === 1)
                pinchDistance = null;
            if (points.length > 1) {                // This handles the ZOOM
                let distance = points[0].sub(points[1]).len();
                if (pinchDistance) {
                    let world = this.origin.add(points[0].div(this.scale));
                    this.scale *= distance / pinchDistance;
                    this.origin = world.sub(points[0].div(this.scale));
                }
                pinchDistance = distance;
            }
            if (points.length) {            // This handles PAN
                if (anchor)
                    this.origin.decr(points[0].sub(anchor).div(this.scale));
                anchor = points[0];
            }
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
            anchor = null;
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

}