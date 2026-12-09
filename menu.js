
import { Vec2 } from "./vecmath.js";

export class Menu {
    constructor(id = "menu", dx=0) {
        this.menuDiv = document.getElementById(id);
    }

    render() {
        return `
        <div class="compact">
            <button>${this.hamburger()}</button>
            <button>👁️</button>
            <button>🖋️</button>
            <button>⚙️</button>
            <button>${this.playPause()}</button>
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
