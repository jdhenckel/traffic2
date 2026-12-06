
import { Vec2 } from "./vecmath.js";

export class Menu {
    constructor(id = "menu", dx=0) {
        this.menuDiv = document.getElementById(id);
    }

    render() {
        return `
        <div class="compact">
            <div>${this.hamburger()}</div>
            <div>👁</div>
            <div>✎</div>
            <div>⚙</div>
            <div>${this.playPause()}</div>
        </div>
        `;
    }

    draw() {
        let w = window.innerWidth;
        let h = window.innerHeight;
        this.menuDiv.innerHTML = this.render();
    }

    playPause(a=0) {
        return a?'▶':'❚❚';
    }

    hamburger(a=0) {
        return !a?'☰':'✕';
    }

}
