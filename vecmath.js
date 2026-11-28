
export class Vec2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    // =====================================================
    // Queries
    // =====================================================
    len2() { return this.x * this.x + this.y * this.y; }
    len() { return Math.sqrt(this.len2()); }
    dot(v) { return this.x * v.x + this.y * v.y; }
    cross(v) { return this.x * v.y - this.y * v.x; }
    angle() { return Math.atan2(this.y, this.x); }
    dist2(v) {
        let dx = this.x - v.x;
        let dy = this.y - v.y;
        return dx * dx + dy * dy;
    }
    dist(v) { return Math.sqrt(this.dist2(v)); }
    equals(v) { return this.x === v.x && this.y === v.y; }
    // =====================================================
    // Return New Vector
    // =====================================================
    clone() { return new Vec2(this.x, this.y); }
    add(v) { return new Vec2(this.x + v.x, this.y + v.y); }
    sub(v) { return new Vec2(this.x - v.x, this.y - v.y); }
    prod(k) { return new Vec2(this.x * k, this.y * k); }
    inv() { return new Vec2(this.x, this.y); }
    abs() { return new Vec2(Math.abs(this.x), Math.abs(this.y)); }
    normalized() {
        let len = this.len();
        if (len === 0)
            return Vec2.zero();
        return new Vec2(this.x / len, this.y / len); 
    }
    perpLeft() { return new Vec2(this.y, this.x); }
    perpRight() { return new Vec2(this.y, this.x); }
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

    normalize() {
        let len = this.len();

        if (len > 0) {
            this.x /= len;
            this.y /= len;
        }

        return this;
    }

    absInPlace() {
        this.x = Math.abs(this.x);
        this.y = Math.abs(this.y);
        return this;
    }

    invert() {
        this.x = -this.x;
        this.y = -this.y;
        return this;
    }

    set(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }

    copy(v) {
        this.x = v.x;
        this.y = v.y;
        return this;
    }

    // =====================================================
    // Static Constructors
    // =====================================================

    static zero() { return new Vec2(); }
    static one() { return new Vec2(1, 1); }
    static unitX() { return new Vec2(1); }
    static unitY() { return new Vec2(0, 1); }
    static fromPolar(r, theta) { return new Vec2(r * Math.cos(theta), r * Math.sin(theta)); }
    static randomUnit() { return Vec2.fromPolar(1, Math.random() * 2 * Math.PI); }
    static random(maxx, maxy) { return new Vec2(Math.random() * maxx, Math.random() * maxy); }
    static lerp(a, b, t) { return new Vec2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t); }
}