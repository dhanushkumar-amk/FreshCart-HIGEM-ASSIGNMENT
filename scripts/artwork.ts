import { mkdirSync, writeFileSync } from "node:fs";
import { products } from "../src/lib/fixtures";
mkdirSync("public/products", { recursive: true });
for (const p of products) {
  const green = "#426243",
    label = "#fffdf6";
  const copy = `<text x="160" y="180" font-family="sans-serif" font-size="12" text-anchor="middle" fill="${green}">FreshCart</text><text x="160" y="204" font-family="sans-serif" font-size="12" text-anchor="middle" fill="${green}">${p.name}</text>`;
  let shape = "";
  if (p.categoryId === "produce") {
    const palette: Record<string, string> = {
      Tomato: "#d9543f",
      Onion: "#b5819d",
      Potato: "#c6a273",
      Carrot: "#ed963d",
      Beans: "#6c8e50",
      Lemon: "#e8bd4f",
      Banana: "#e4bf53",
      Apple: "#b95541",
      Cucumber: "#5c8250",
      Peas: "#729552",
    };
    const color = palette[p.name];
    if (p.name === "Carrot")
      shape = `<path d="M143 102Q179 89 194 115L150 248Q135 261 132 242Z" fill="${color}"/><path d="M160 101Q124 45 136 40M165 101Q170 32 185 35M172 101Q207 48 218 60" fill="none" stroke="${green}" stroke-width="14" stroke-linecap="round"/><path d="M141 140l26 8m-29 26 21 6m-22 27 14 5" stroke="#cf732b" stroke-width="5"/>`;
    else if (p.name === "Banana")
      shape = `<path d="M96 85Q76 210 221 201Q195 267 115 229Q48 194 75 92Z" fill="${color}"/><path d="M96 85Q109 197 221 201Q139 228 96 85" fill="#f5d976"/><path d="M76 93l-3-24 17-4 6 20" fill="${green}"/>`;
    else if (["Beans", "Cucumber"].includes(p.name))
      shape = `<g transform="rotate(25 160 160)"><rect x="104" y="69" width="60" height="183" rx="30" fill="${color}"/><rect x="166" y="90" width="40" height="158" rx="20" fill="#7d9a5d"/><path d="M126 89v140m57-118v115" stroke="#9bb67c" stroke-width="5" stroke-linecap="round"/></g>`;
    else if (p.name === "Peas")
      shape = `<path d="M68 190Q159 59 256 122Q211 232 68 190" fill="${green}"/><path d="M76 185Q168 91 246 125" fill="none" stroke="#9ab478" stroke-width="14"/><g fill="${color}"><circle cx="119" cy="168" r="22"/><circle cx="164" cy="146" r="25"/><circle cx="209" cy="133" r="24"/></g>`;
    else
      shape = `<path d="M158 96Q126 44 104 64Q97 84 158 96" fill="${green}"/><path d="M164 106Q160 68 177 56" stroke="${green}" stroke-width="8" fill="none"/><ellipse cx="160" cy="171" rx="${p.name === "Lemon" ? 94 : 80}" ry="${p.name === "Potato" ? 65 : 79}" fill="${color}"/><ellipse cx="137" cy="150" rx="30" ry="43" fill="#ffffff" opacity=".13"/>`;
    shape += `<text x="160" y="294" font-family="sans-serif" font-size="13" text-anchor="middle" fill="${green}">${p.name}</text>`;
  } else if (
    p.categoryId === "dairy-and-eggs" ||
    p.categoryId === "drinks" ||
    p.variants[0].unit === "ML"
  )
    shape = `<path d="M126 50h68v50q27 16 27 43v105H99V143q0-28 27-43Z" fill="${p.categoryId === "drinks" ? "#be8d4a" : "#e3e8d8"}"/><rect x="122" y="43" width="76" height="27" rx="5" fill="${green}"/><rect x="99" y="148" width="122" height="78" fill="${label}"/>${copy}`;
  else if (p.categoryId === "bakery")
    shape = `<path d="M78 229V118q0-54 83-54t83 54v111Z" fill="#c79054"/><path d="M95 222V122q0-41 65-41t65 41v100Z" fill="#e5ba7d"/><path d="M113 119l30-20m3 27 30-23m1 30 29-23" stroke="#f7d99b" stroke-width="8" stroke-linecap="round"/><rect x="78" y="156" width="166" height="66" fill="${label}"/>${copy}`;
  else if (p.categoryId === "pulses")
    shape = `<rect x="91" y="72" width="138" height="178" rx="21" fill="#d7bb86"/><rect x="90" y="59" width="140" height="30" rx="6" fill="${green}"/><g fill="#b78f4e"><ellipse cx="117" cy="117" rx="10" ry="7"/><ellipse cx="150" cy="110" rx="10" ry="7"/><ellipse cx="191" cy="125" rx="10" ry="7"/><ellipse cx="127" cy="140" rx="10" ry="7"/></g><rect x="91" y="154" width="138" height="70" fill="${label}"/>${copy}`;
  else if (p.categoryId === "household")
    shape = `<path d="M119 98h75l29 46v106H97V144Z" fill="#99b2a2"/><path d="M122 60h94v20h-54v29h-40Z" fill="${green}"/><path d="M198 80l-10 33" stroke="${green}" stroke-width="9"/><rect x="97" y="154" width="126" height="72" fill="${label}"/>${copy}`;
  else {
    const accent =
      p.categoryId === "snacks"
        ? "#b77f49"
        : p.categoryId === "quick-meals"
          ? "#9b6152"
          : green;
    shape = `<path d="M90 62h140l14 192H76z" fill="#e6d8b8"/><path d="M90 62h140v22H90z" fill="${accent}"/><path d="M82 148h156v78H82z" fill="${label}"/><path d="M144 117q16-40 32 0-16 35-32 0" fill="#789359"/>${copy}`;
  }
  writeFileSync(
    `public/products/${p.slug}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><title>${p.name} — original FreshCart illustration</title><rect width="320" height="320" rx="20" fill="#f4f0e5"/><ellipse cx="160" cy="258" rx="88" ry="13" fill="#ddd6c6"/>${shape}</svg>`,
  );
}
writeFileSync(
  "public/products/fallback.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" fill="#f4f0e5"/><text x="160" y="160" text-anchor="middle" font-family="sans-serif" fill="#36543c">FreshCart grocery</text></svg>',
);
