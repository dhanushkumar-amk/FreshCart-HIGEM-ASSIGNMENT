import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("public/products");
fs.mkdirSync(outDir, { recursive: true });

const products = {
  // Produce
  tomato: "Tomato",
  onion: "Onion",
  potato: "Potato",
  carrot: "Carrot",
  beans: "Green bean",
  lemon: "Lemon",
  banana: "Banana",
  apple: "Apple",
  cucumber: "Cucumber",
  peas: "Pea",
  // Dairy and eggs
  milk: "Milk",
  curd: "Dahi (curd)",
  paneer: "Paneer",
  butter: "Butter",
  cheese: "Cheddar cheese",
  eggs: "Egg as food",
  cream: "Cream",
  buttermilk: "Buttermilk",
  ghee: "Ghee",
  yogurt: "Yogurt",
  // Grains
  "everyday-rice": "White rice",
  "premium-rice": "Basmati",
  "wheat-flour": "Flour",
  oats: "Rolled oats",
  rava: "Semolina",
  poha: "Flattened rice",
  millet: "Millet",
  "corn-flour": "Cornmeal",
  maida: "Maida (flour)",
  "brown-rice": "Brown rice",
  // Pulses
  "toor-dal": "Pigeon pea",
  "moong-dal": "Mung bean",
  "chana-dal": "Chana masala",
  "urad-dal": "Vigna mungo",
  rajma: "Kidney bean",
  chickpeas: "Chickpea",
  "green-gram": "Mung bean",
  lentils: "Lentil",
  "black-gram": "Vigna mungo",
  soybeans: "Soybean",
  // Cooking essentials
  "sunflower-oil": "Sunflower oil",
  "value-sunflower-oil": "Cooking oil",
  salt: "Salt",
  sugar: "Sugar",
  "chilli-powder": "Chili powder",
  turmeric: "Turmeric",
  "mustard-seeds": "Mustard seed",
  cumin: "Cumin",
  pepper: "Black pepper",
  "biryani-masala": "Garam masala",
  // Bakery
  "white-bread": "White bread",
  "wheat-bread": "Whole wheat bread",
  buns: "Bun",
  rusk: "Rusk",
  muffins: "Muffin",
  croissant: "Croissant",
  pav: "Pav bhaji",
  flatbread: "Naan",
  cake: "Sponge cake",
  breadsticks: "Grissino",
  // Snacks
  chips: "Potato chip",
  crackers: "Cracker (food)",
  cookies: "Chocolate chip cookie",
  popcorn: "Popcorn",
  peanuts: "Peanut",
  cashews: "Cashew",
  almonds: "Almond",
  raisins: "Raisin",
  mixture: "Bombay mix",
  murukku: "Murukku",
  // Drinks
  tea: "Black tea",
  coffee: "Coffee",
  "orange-juice": "Orange juice",
  "mango-juice": "Mango",
  "apple-juice": "Apple juice",
  soda: "Soft drink",
  water: "Bottled water",
  "coconut-water": "Coconut water",
  cocoa: "Hot chocolate",
  lemonade: "Lemonade",
  // Quick meals
  pasta: "Pasta",
  noodles: "Instant noodles",
  vermicelli: "Vermicelli",
  "soup-mix": "Vegetable soup",
  "idli-mix": "Idli",
  "dosa-mix": "Dosa (food)",
  "upma-mix": "Upma",
  "pasta-sauce": "Marinara sauce",
  "tomato-ketchup": "Ketchup",
  "soy-sauce": "Soy sauce",
  // Household
  "dish-soap": "Dishwashing liquid",
  "floor-cleaner": "Cleaning agent",
  "hand-wash": "Liquid soap",
  tissues: "Facial tissue",
  sponge: "Sponge (tool)",
  detergent: "Laundry detergent",
  "garbage-bags": "Bin bag",
  toothpaste: "Toothpaste",
  shampoo: "Shampoo",
  "bath-soap": "Soap",
};

const headers = {
  "User-Agent": "FreshCartStudentDemo/1.0 (https://localhost:3010)",
};

async function fetchWikiImage(query) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers });
  if (!res.ok) return null;
  const data = await res.json();
  let img = data.thumbnail?.source || data.originalimage?.source;
  if (!img) return null;
  return img;
}

async function fetchCommonsImage(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query + " filetype:bitmap")}&gsrlimit=3&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json`;
  const res = await fetch(url, { headers });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});
  for (const p of pages) {
    const info = p?.imageinfo?.[0];
    const candidate = info?.thumburl || info?.url;
    if (candidate && /\.(jpe?g|png|webp)(\?|$)/i.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function downloadFile(url, dest) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers });
    if (res.status === 429) {
      await sleep(1500 * (attempt + 1));
      continue;
    }
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 3000) return false;
    fs.writeFileSync(dest, buf);
    return true;
  }
  return false;
}

async function run() {
  const entries = Object.entries(products);
  let ok = 0;
  const failed = [];

  for (const [slug, query] of entries) {
    const dest = path.join(outDir, `${slug}.jpg`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 3000) {
      ok++;
      continue;
    }
    let url = await fetchWikiImage(query);
    if (!url || !(await downloadFile(url, dest))) {
      url = await fetchCommonsImage(query);
      if (!url || !(await downloadFile(url, dest))) {
        failed.push([slug, query]);
        await sleep(250);
        continue;
      }
    }
    ok++;
    await sleep(150);
  }
  console.log(`Downloaded ${ok}/${entries.length} product photos.`);
  if (failed.length) {
    console.log("Failed:", failed);
  }
}

run();
