import type { Product, Recipe, Unit } from "./domain";
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const rows: Record<string, string> = {
  Produce: "Tomato,Onion,Potato,Carrot,Beans,Lemon,Banana,Apple,Cucumber,Peas",
  "Dairy and eggs":
    "Milk,Curd,Paneer,Butter,Cheese,Eggs,Cream,Buttermilk,Ghee,Yogurt",
  Grains:
    "Everyday Rice,Premium Rice,Wheat Flour,Oats,Rava,Poha,Millet,Corn Flour,Maida,Brown Rice",
  Pulses:
    "Toor Dal,Moong Dal,Chana Dal,Urad Dal,Rajma,Chickpeas,Green Gram,Lentils,Black Gram,Soybeans",
  "Cooking essentials":
    "Sunflower Oil,Value Sunflower Oil,Salt,Sugar,Chilli Powder,Turmeric,Mustard Seeds,Cumin,Pepper,Biryani Masala",
  Bakery:
    "White Bread,Wheat Bread,Buns,Rusk,Muffins,Croissant,Pav,Flatbread,Cake,Breadsticks",
  Snacks:
    "Chips,Crackers,Cookies,Popcorn,Peanuts,Cashews,Almonds,Raisins,Mixture,Murukku",
  Drinks:
    "Tea,Coffee,Orange Juice,Mango Juice,Apple Juice,Soda,Water,Coconut Water,Cocoa,Lemonade",
  "Quick meals":
    "Pasta,Noodles,Vermicelli,Soup Mix,Idli Mix,Dosa Mix,Upma Mix,Pasta Sauce,Tomato Ketchup,Soy Sauce",
  Household:
    "Dish Soap,Floor Cleaner,Hand Wash,Tissues,Sponge,Detergent,Garbage Bags,Toothpaste,Shampoo,Bath Soap",
};
export const categories = Object.keys(rows).map((name) => ({
  id: slugify(name),
  slug: slugify(name),
  name,
  active: true,
}));
const liquids = [
  "Milk",
  "Cream",
  "Buttermilk",
  "Sunflower Oil",
  "Value Sunflower Oil",
  "Orange Juice",
  "Mango Juice",
  "Apple Juice",
  "Soda",
  "Water",
  "Coconut Water",
  "Lemonade",
  "Soy Sauce",
  "Dish Soap",
  "Floor Cleaner",
  "Hand Wash",
  "Shampoo",
];
const pieces = [
  "Lemon",
  "Banana",
  "Apple",
  "Eggs",
  "White Bread",
  "Wheat Bread",
  "Buns",
  "Croissant",
  "Pav",
  "Cake",
  "Tissues",
  "Sponge",
  "Garbage Bags",
  "Bath Soap",
];
const special: Record<string, [number, number]> = {
  "Everyday Rice": [500, 4000],
  "Premium Rice": [500, 5500],
  Tomato: [250, 1500],
  Onion: [250, 1200],
  "Sunflower Oil": [100, 1800],
  "Chilli Powder": [50, 2000],
};
export const products: Product[] = Object.entries(rows).flatMap(
  ([category, names], ci) =>
    names.split(",").map((name, i) => {
      const slug = slugify(name),
        unit: Unit = liquids.includes(name)
          ? "ML"
          : pieces.includes(name)
            ? "PIECE"
            : "G";
      const [size, price] = special[name] ?? [
        unit === "PIECE" ? 1 : unit === "ML" ? 500 : 250,
        (25 + ci * 8 + i * 7) * 100,
      ];
      return {
        id: slug,
        slug,
        name,
        description: `Fictional FreshCart ${name.toLowerCase()} for your everyday kitchen. Sample product for a classroom shopping demo.`,
        categoryId: slugify(category),
        ingredientKey:
          name.includes("Rice") && name !== "Brown Rice"
            ? "white-rice"
            : name.includes("Sunflower")
              ? "sunflower-oil"
              : slug,
        imagePath: `/products/${slug}.jpg`,
        featured: i < 2,
        active: true,
        variants: [
          {
            id: `${slug}-base`,
            sku: `FC-${ci}-${i}-1`,
            unit,
            packSize: size,
            pricePaise: price,
            salePaise: null,
            stock: name === "Muffins" ? 0 : name === "Sponge" ? 3 : 80,
            active: true,
            productId: slug,
          },
          ...(name === "Everyday Rice"
            ? [
                {
                  id: `${slug}-large`,
                  sku: "FC-RICE-1000",
                  unit,
                  packSize: 1000,
                  pricePaise: 7800,
                  salePaise: null,
                  stock: 80,
                  active: true,
                  productId: slug,
                },
              ]
            : []),
        ],
      };
    }),
);
const recipeRows: [string, [string, number, Unit][]][] = [
  [
    "Tomato rice",
    [
      ["white-rice", 250, "G"],
      ["tomato", 200, "G"],
      ["onion", 100, "G"],
      ["sunflower-oil", 20, "ML"],
      ["chilli-powder", 5, "G"],
    ],
  ],
  [
    "Lemon rice",
    [
      ["white-rice", 250, "G"],
      ["lemon", 2, "PIECE"],
      ["peanuts", 40, "G"],
      ["sunflower-oil", 20, "ML"],
    ],
  ],
  [
    "Vegetable biryani",
    [
      ["white-rice", 300, "G"],
      ["carrot", 100, "G"],
      ["peas", 100, "G"],
      ["biryani-masala", 20, "G"],
      ["sunflower-oil", 30, "ML"],
    ],
  ],
  [
    "Fried rice",
    [
      ["white-rice", 250, "G"],
      ["beans", 80, "G"],
      ["carrot", 80, "G"],
      ["soy-sauce", 20, "ML"],
    ],
  ],
  [
    "Sambar",
    [
      ["toor-dal", 120, "G"],
      ["tomato", 100, "G"],
      ["onion", 100, "G"],
      ["turmeric", 3, "G"],
    ],
  ],
  [
    "Sandwich",
    [
      ["wheat-bread", 1, "PIECE"],
      ["cucumber", 100, "G"],
      ["butter", 20, "G"],
    ],
  ],
  [
    "Pasta",
    [
      ["pasta", 200, "G"],
      ["pasta-sauce", 120, "G"],
      ["cheese", 40, "G"],
    ],
  ],
  [
    "Paneer masala",
    [
      ["paneer", 200, "G"],
      ["tomato", 200, "G"],
      ["cream", 50, "ML"],
      ["chilli-powder", 5, "G"],
    ],
  ],
  [
    "Fruit salad",
    [
      ["apple", 2, "PIECE"],
      ["banana", 2, "PIECE"],
      ["yogurt", 100, "G"],
    ],
  ],
  [
    "Noodles",
    [
      ["noodles", 200, "G"],
      ["beans", 80, "G"],
      ["carrot", 80, "G"],
      ["soy-sauce", 20, "ML"],
    ],
  ],
];
export const recipes: Recipe[] = recipeRows.map(([name, items]) => ({
  id: slugify(name),
  slug: slugify(name),
  name,
  baseServings: 2,
  instructions:
    "Wash and prepare fresh ingredients. Cook the main ingredients until tender, combine and season to taste. Serve freshly prepared.",
  ingredients: items.map(([ingredientKey, baseQuantity, unit]) => ({
    id: `${slugify(name)}-${ingredientKey}`,
    ingredientKey,
    baseQuantity,
    unit,
  })),
}));
export const demoCoupon = {
  code: "SAVE10",
  percent: 10,
  minSubtotalPaise: 30000,
  active: true,
  startsAt: "2020-01-01",
  endsAt: "2099-12-31",
};
