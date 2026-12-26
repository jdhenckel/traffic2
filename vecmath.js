
export class Vec2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    toString() { return `Vec2(${this.x}, ${this.y})`; }
    // =====================================================
    // Queries
    // =====================================================
    len2() { return Math.abs(this.x * this.x + this.y * this.y); }
    len() { return Math.sqrt(this.len2()); }
    dot(v) { return this.x * v.x + this.y * v.y; }
    cross(v) { return this.x * v.y - this.y * v.x; }
    angle() { return Math.atan2(this.y, this.x); }
    dist2(v) { return this.sub(v).len2(); }
    dist(v) { return Math.sqrt(this.dist2(v)); }
    angleTo(v) { return Math.atan2(this.cross(v), this.dot(v)); }
    equals(v) { return this.x === v.x && this.y === v.y; }
    isNear(v, epsilon = 1e-6) { return this.dist2(v) < epsilon * epsilon; }
    // =====================================================
    // Return New Vector
    // =====================================================
    clone() { return new Vec2(this.x, this.y); }
    add(v) { return new Vec2(this.x + v.x, this.y + v.y); }
    sub(v) { return new Vec2(this.x - v.x, this.y - v.y); }
    mult(v) {
        if (v instanceof Vec2)
            return new Vec2(this.x * v.x, this.y * v.y); 
        return new Vec2(this.x * v, this.y * v);
    }
    div(v) {
        if (v instanceof Vec2)
            return new Vec2(this.x / v.x, this.y / v.y); 
        return new Vec2(this.x / v, this.y / v);
    }
    midpoint(v) { return this.add(v).scale(0.5); }
    negate() { return new Vec2(-this.x, -this.y); }
    round() { return new Vec2(Math.round(this.x), Math.round(this.y)); }
    // Truncate element-wise toward zero
    trunc() { return new Vec2(Math.trunc(this.x), Math.trunc(this.y)); }
    abs() { return new Vec2(Math.abs(this.x), Math.abs(this.y)); }
    normalize() {
        let len = this.len();
        if (len === 0)
            return Vec2.zero();
        return new Vec2(this.x / len, this.y / len); 
    }
    left90() { return new Vec2(-this.y, this.x); }
    right90() { return new Vec2(this.y, -this.x); }
    rotate(theta) {
        let c = Math.cos(theta);
        let s = Math.sin(theta);
        return new Vec2(this.x * c - this.y * s, this.x * s + this.y * c); 
    }
    // =====================================================
    // Mutators
    // =====================================================

    incr(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    decr(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    scale(k) {
        this.x *= k;
        this.y *= k;
        return this;
    }

    negateMe() { return this.set(-this.x, -this.y); }
    roundMe() { return this.set(Math.round(this.x), Math.round(this.y)); }
    truncMe() { return this.set(Math.trunc(this.x), Math.trunc(this.y)); }
    absMe() { return this.set(Math.abs(this.x), Math.abs(this.y)); }
    clampMe(b=0,c=1) { return this.scale(clamp(this.normalizeMe(), b, c)); }

    // Normalize the vector in place and return the original length
    normalizeMe() {
        let len = this.len();
        if (len > 0) this.scale(1 / len);
        return len;
    }

    set(x, y) {
        // set from another vec, a pair of numbers, single number, or list of two numbers
        if (y===undefined) {
            if (x instanceof Vec2) {
                this.x = x.x;
                this.y = x.y;
            } else if (Array.isArray(x)) {
                assert(x.length >= 2, "Vec2.set: first argument must be an array of length 2");
                this.x = x[0];
                this.y = x[1];
            } else {
                this.x = x;
                this.y = 0;
            }
        } else {
            this.x = x;
            this.y = y;
        }
        return this;
    }

    // =====================================================
    // Static Constants
    // =====================================================
    static ZERO = Object.freeze(new Vec2(0, 0));
    static HALF = Object.freeze(new Vec2(.5, .5));
    static ONE = Object.freeze(new Vec2(1, 1));
    static UNITX = Object.freeze(new Vec2(1, 0));
    static UNITY = Object.freeze(new Vec2(0, 1));

    // =====================================================
    // Static Constructors
    // =====================================================
    static zero() { return new Vec2(0, 0); }
    static one() { return new Vec2(.5, .5); }
    static half() { return new Vec2(1, 1); }
    static unitX() { return new Vec2(1, 0); }
    static unitY() { return new Vec2(0, 1); }
    static fromPolar(r, theta) { return new Vec2(r * Math.cos(theta), r * Math.sin(theta)); }
    static randomUnit() { return Vec2.fromPolar(1, Math.random() * 2 * Math.PI); }
    static random(maxx, maxy) { return new Vec2(Math.random() * maxx, Math.random() * maxy); }
    static lerp(a, b, t) { return new Vec2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t); }
}

// Other math functions

export function clamp(a, b=0, c=1) {
    return Math.max(b, Math.min(c, a));
}

// Normalize to the range [-PI, PI]
export function smallAngle(a) {
    return (a + Math.PI) % (2 * Math.PI) - Math.PI;
}

// Returns a random color with high saturation value
export function randomColor() {
    let channels = [0, 0, 0];
    let i = Math.floor(Math.random() * 3);
    let j = (i + 1 + Math.floor(Math.random() * 2)) % 3;
    channels[i] = 255;
    channels[j] = Math.floor(Math.random() * 256);
    return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`;
}