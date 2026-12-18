export const knight = `<path d="M2 27h27v4H2zM4 25v-2c1-7 10-8 10-15l-4 5-2 4-5-1-2-4 8-8V0l6 3c9 0 14 9 12 22H12c0-4 4-7 6-11-4 3-9 6-10 11z"/>`;
export function scene() {
  let seed = 791;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let out = `<svg aria-hidden="true" viewBox="0 0 800 340" preserveAspectRatio="xMaxYMid slice" class="scene"><defs>
<linearGradient id="air" x2=".32" y2="1"><stop stop-color="#235650"/><stop offset=".44" stop-color="#78aa8c"/><stop offset="1" stop-color="#ebffad"/></linearGradient>
<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#edffb6"/><stop offset="1" stop-color="#d2f593"/></linearGradient>
<linearGradient id="body" x2=".7" y2=".75"><stop stop-color="#25453b"/><stop offset=".5" stop-color="#122e2b"/><stop offset="1" stop-color="#091b1c"/></linearGradient>
<linearGradient id="shade"><stop stop-color="#10241f"/><stop offset=".25" stop-color="#10241ff5"/><stop offset=".44" stop-color="#10241fb0"/><stop offset=".7" stop-color="#10241f00"/></linearGradient>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<path fill="url(#air)" d="M0 0h800v340H0z"/><circle cx="609" cy="153" r="117" fill="url(#sun)"/>
<g fill="#ecffb9" opacity=".45">${Array.from({ length: 67 }, () => `<circle cx="${rand() * 800}" cy="${rand() * 180}" r="${rand() * 1.3}"/>`).join("")}</g>`;
  for (let [i, col] of [
    "#91ba90",
    "#68a186",
    "#427e6e",
    "#2d665b",
    "#19473f",
    "#0c302f",
  ].entries()) {
    let d = "",
      trees = "";
    for (let x = 0; x < 805; x += 4) {
      let y =
        126 +
        i * 36 +
        Math.sin(x * 0.017 + i * 3.5) * 23 +
        Math.sin(x * 0.046 - i) * 6 +
        rand() * 6 -
        Math.max(0, x - 684) * 0.55;
      d += ` L${x} ${y | 0}`;
      if (i >= 2) {
        let h = rand() * i * i * (x > 710 ? 3 : 1.3) + 6;
        trees += `<use href="#fir" transform="translate(${x} ${y | 0}) scale(${h * 0.01})"/>`;
      }
    }
    if (i == 2)
      out +=
        '<defs><path id="fir" d="M-2 4v-12h-18l11-20h-7l11-22h-6L0-100l11 50H6l10 22H9L20-8H2V4Z"/></defs>';
    out += `<g fill="${col}"><path d="M0 344${d}V345Z"/>${trees}</g>`;
  }
  return (
    out +
    `<g fill="none" stroke="#244d3d" stroke-width="2" stroke-linecap="round"><path d="M432 100q7 0 11 5 4-8 14-9m-1-20q6 1 8 4 3-5 8-7m-59 49q5 0 7 3 2-4 5-5m311-72q5 0 8 4 2-5 8-5"/></g>
<path fill="url(#shade)" d="M0 0H800V340H0Z"/>
<g transform="translate(475 25) scale(1.09)">
<path fill="#071919" d="M105 43C158 30 192 73 205 105l-15-8q19 22 24 53l-12-8 12 48-14-10 2 33-13-13-6 25H79l17-149Z"/>
<path fill="url(#body)" stroke="#0c2522" stroke-width="3" d="M58 225C53 179 106 165 104 118Q94 134 72 136l-25 13-7 11-12 3-18-16 1-13 12-12 32-42-1-11 20-20-1-33 23 21 16-21 4 28C173 58 188 110 183 164L174 225Z"/>
<path fill="#4c7560" d="M75 22l16 22-30 26 3 11-46 56 39-57-1-10 21-20zm35 3-8 16 11 2zM28 132l-9 12 7 2 5-6zm62-64-19 12 7 5z"/>
<path fill="#081c1a" d="M35 151l36-27 24-20-16 21-29 19zm87-95q73 59 44 149l-49 19-43-3c35-58 96-87 48-165"/>
<path fill="#406751" d="M111 103q5 39-27 71-19 21-20 48l19-2c-5-34 53-66 28-117"/>
<path fill="#294a40" d="M123 49q46 8 69 47l-18-12 20 40-19-23q-15-32-52-52"/>
<path fill="#d9f5a4" d="M72 78l12-6-6 8z"/>
<path fill="#091b1a" d="M51 218H185l6 9v7h-6q3 12 23 19v14H32v-14q21-9 21-19h-9v-7z"/>
<path fill="#3a6050" d="M50 222h116l-117 5zm8 13h69l-74 7zm-17 18h151l-157 5z"/>
</g>
<path fill="#091c1c" d="M0 347l309-15 90-12 50-5 37-13 191-1 43 12 40 4 45 18v20z"/>
<path filter="url(#grain)" opacity=".13" d="M0 0H800V340H0Z"/></svg>`
  );
}
