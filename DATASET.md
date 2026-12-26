# Reproducible demo data

Implement npm run db:seed with deterministic upserts by slug, SKU and coupon code. Generate 100 distinct products from the ten rows below. Use fictional brands and sample INR prices. A pack size is a variant, never a separate product. Seed stock only on creation so reruns preserve purchases.

| Category | Ten product names |
|---|---|
| Produce | Tomato, Onion, Potato, Carrot, Beans, Lemon, Banana, Apple, Cucumber, Peas |
| Dairy and eggs | Milk, Curd, Paneer, Butter, Cheese, Eggs, Cream, Buttermilk, Ghee, Yogurt |
| Grains | Everyday Rice, Premium Rice, Wheat Flour, Oats, Rava, Poha, Millet, Corn Flour, Maida, Brown Rice |
| Pulses | Toor Dal, Moong Dal, Chana Dal, Urad Dal, Rajma, Chickpeas, Green Gram, Lentils, Black Gram, Soybeans |
| Cooking essentials | Sunflower Oil, Value Sunflower Oil, Salt, Sugar, Chilli Powder, Turmeric, Mustard Seeds, Cumin, Pepper, Biryani Masala |
| Bakery | White Bread, Wheat Bread, Buns, Rusk, Muffins, Croissant, Pav, Flatbread, Cake, Breadsticks |
| Snacks | Chips, Crackers, Cookies, Popcorn, Peanuts, Cashews, Almonds, Raisins, Mixture, Murukku |
| Drinks | Tea, Coffee, Orange Juice, Mango Juice, Apple Juice, Soda, Water, Coconut Water, Cocoa, Lemonade |
| Quick meals | Pasta, Noodles, Vermicelli, Soup Mix, Idli Mix, Dosa Mix, Upma Mix, Pasta Sauce, Tomato Ketchup, Soy Sauce |
| Household | Dish Soap, Floor Cleaner, Hand Wash, Tissues, Sponge, Detergent, Garbage Bags, Toothpaste, Shampoo, Bath Soap |

## Fixtures

Use g for dry goods, ml for liquids and pieces for whole fruit or packaged items where appropriate. Give Premium Rice and Everyday Rice the key white-rice and 500 g packs at ₹55 and ₹40 respectively. Seed tomatoes 250 g ₹15, onion 250 g ₹12, oil 100 ml ₹18, chilli powder 50 g ₹20. Keep these packs available. Add 1 kg Everyday Rice at ₹78. Seed SAVE10 for 10% off a minimum ₹300 subtotal. Add at least one unavailable item and one low-stock item outside the demo recipe.

## Recipe fixtures for two people

Use the names to resolve ingredient keys. Quantities are demonstration shopping lists. Add a short preparation note per recipe.

- Tomato rice — white rice 250 g, tomato 200 g, onion 100 g, sunflower oil 20 ml, chilli powder 5 g.
- Lemon rice — white rice 250 g, lemon 2 pieces, peanuts 40 g, oil 20 ml.
- Vegetable biryani — white rice 300 g, carrot 100 g, peas 100 g, biryani masala 20 g, oil 30 ml.
- Fried rice — white rice 250 g, beans 80 g, carrot 80 g, soy sauce 20 ml.
- Sambar — toor dal 120 g, tomato 100 g, onion 100 g, turmeric 3 g.
- Sandwich — wheat bread 1 loaf counted as a piece, cucumber 100 g, butter 20 g.
- Pasta — pasta 200 g, pasta sauce 120 g, cheese 40 g.
- Paneer masala — paneer 200 g, tomato 200 g, cream 50 ml, chilli powder 5 g.
- Fruit salad — apple 2 pieces, banana 2 pieces, yogurt 100 g.
- Noodles — noodles 200 g, beans 80 g, carrot 80 g, soy sauce 20 ml.

## Images

Generate original local SVG product illustrations with category-specific shapes and product labels as the offline baseline. Store by slug in public/products. Use a fallback on load errors. For optional photos use owned or licensed images and keep source, author and license in an image manifest. Avoid scraping retailer websites. No images or product CSV are bundled in this specification.
