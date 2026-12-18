/**
 * MENU DATA — Talent Yummy Bite.
 *
 * Categories, item names and prices come from the business's menu flyer.
 * The one-line descriptions are written for the site: check them with the
 * business before launch. Photos are AI-generated stand-ins (public/img/menu).
 *
 * Each category becomes its own carousel on the page, in this order.
 */
export const brand = {
  name: "Talent Yummy Bite",
  handle: "@talentyummybite",
  /** WhatsApp chat number: international digits only (for wa.me links), and as shown. */
  whatsapp: "2349038768169",
  whatsappDisplay: "+234 903 876 8169",
};

/** A wa.me link that opens a WhatsApp chat with the business, optionally with a message typed in. */
export const whatsappLink = (text?: string) =>
  `https://wa.me/${brand.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const currency = "₦";
export const formatPrice = (n: number) => n.toLocaleString("en-NG");

export type Item = {
  slug: string;
  name: string;
  price: number;
  unit?: string; // e.g. "per piece": shown under the price on the badge
  description: string;
  image: string;
};

export type Category = {
  slug: string;
  title: string; // shown big in the section heading
  kicker: string; // the small script word on each card
  note?: string; // optional line under the section heading
  items: Item[];
};

const img = (file: string) => `/img/menu/${file}.png`;

export const featured = {
  kicker: "Special",
  name: "Shawarma",
  price: 5000,
  image: img("shawarma-special"),
  cardTitle: "Our biggest wrap –",
  cardText:
    "Grilled chicken and beef, sausages, crunchy cabbage, carrots and cucumber, finished with plenty of creamy sauce and rolled in toasted flatbread. Made fresh when you order.",
};

export const categories: Category[] = [
  {
    slug: "shawarma",
    title: "Shawarma",
    kicker: "Shawarma",
    items: [
      {
        slug: "chicken-1-sausage",
        name: "Chicken & 1 Sausage",
        price: 2500,
        description: "Grilled chicken, one sausage, crunchy cabbage and carrots with creamy sauce in a toasted wrap.",
        image: img("shawarma-chicken-1"),
      },
      {
        slug: "chicken-2-sausage",
        name: "Chicken & 2 Sausage",
        price: 3000,
        description: "Grilled chicken with two sausages, fresh vegetables and creamy sauce in a toasted wrap.",
        image: img("shawarma-chicken-2"),
      },
      {
        slug: "beef-1-sausage",
        name: "Beef & 1 Sausage",
        price: 2500,
        description: "Spiced grilled beef, one sausage, fresh vegetables and creamy sauce in a toasted wrap.",
        image: img("shawarma-beef-1"),
      },
      {
        slug: "beef-2-sausage",
        name: "Beef & 2 Sausage",
        price: 3000,
        description: "Spiced grilled beef with two sausages, fresh vegetables and creamy sauce in a toasted wrap.",
        image: img("shawarma-beef-2"),
      },
      {
        slug: "special-shawarma",
        name: "Special Shawarma",
        price: 5000,
        description: "Our biggest wrap: chicken and beef, sausages, fresh vegetables and extra creamy sauce.",
        image: img("shawarma-special"),
      },
    ],
  },
  {
    slug: "meal",
    title: "Meals",
    kicker: "Meal",
    items: [
      {
        slug: "jollof-spaghetti",
        name: "Jollof Spaghetti",
        price: 1800,
        description: "Spaghetti cooked in a rich, peppery jollof tomato sauce with onions and peppers.",
        image: img("jollof-spaghetti"),
      },
      {
        slug: "chicken-2-sausage-meal",
        name: "Chicken & 2 Sausage",
        price: 2500,
        description: "Well-seasoned fried chicken served with two sausages.",
        image: img("meal-chicken-sausage"),
      },
      {
        slug: "noodles-egg",
        name: "Noodles & Egg",
        price: 1500,
        description: "Stir-fried noodles with vegetables, topped with a fried egg.",
        image: img("noodles-egg"),
      },
    ],
  },
  {
    slug: "burger",
    title: "Burgers",
    kicker: "Burger",
    items: [
      {
        slug: "chicken-burger",
        name: "Chicken Burger",
        price: 3000,
        description: "Crispy chicken fillet, lettuce, tomato and mayo in a soft sesame bun.",
        image: img("burger-chicken"),
      },
      {
        slug: "beef-burger",
        name: "Beef Burger",
        price: 3000,
        description: "Grilled beef patty, melted cheese, lettuce, tomato and onions in a sesame bun.",
        image: img("burger-beef"),
      },
      {
        slug: "special-burger",
        name: "Special Burger",
        price: 5000,
        description: "Beef patty and crispy chicken, double cheese, a fried egg and fresh vegetables.",
        image: img("burger-special"),
      },
    ],
  },
  {
    slug: "sides",
    title: "Sides",
    kicker: "Side",
    items: [
      {
        slug: "crispy-fries",
        name: "Crispy Fries",
        price: 2000,
        description: "Golden, crispy fries, lightly salted.",
        image: img("fries"),
      },
      {
        slug: "plantain",
        name: "Plantain",
        price: 1000,
        description: "Sweet ripe plantain (dodo), fried golden.",
        image: img("plantain"),
      },
      {
        slug: "fried-yam",
        name: "Fried Yam",
        price: 3000,
        description: "Thick-cut yam, crisp outside and soft inside, with pepper sauce.",
        image: img("fried-yam"),
      },
      {
        slug: "puff-puff",
        name: "Puff Puff",
        price: 1000,
        description: "Soft, fluffy fried dough balls, lightly sweet.",
        image: img("puff-puff"),
      },
      {
        slug: "peanuts",
        name: "Peanuts",
        price: 2500,
        description: "Roasted groundnuts, the perfect crunchy snack.",
        image: img("peanut-burger-bottle"),
      },
    ],
  },
  {
    slug: "protein",
    title: "Protein",
    kicker: "Protein",
    note: "Prices are for one piece: 1 chicken, 1 beef, 1 egg.",
    items: [
      {
        slug: "chicken",
        name: "Chicken",
        price: 2500,
        unit: "per piece",
        description: "One piece of well-seasoned fried chicken, golden and juicy.",
        image: img("chicken"),
      },
      {
        slug: "beef-pepper-meat",
        name: "Beef or Pepper Meat",
        price: 1000,
        unit: "per piece",
        description: "One piece of tender beef, plain or tossed in spicy pepper sauce.",
        image: img("pepper-meat"),
      },
      {
        slug: "boiled-egg",
        name: "Boiled Egg",
        price: 500,
        unit: "per egg",
        description: "One boiled egg, a simple add-on to any meal.",
        image: img("boiled-egg"),
      },
    ],
  },
  {
    slug: "drinks",
    title: "Drinks",
    kicker: "Drink",
    items: [
      {
        slug: "malt",
        name: "Amstel Malta",
        price: 700,
        description: "Chilled Amstel Malta, 330ml can.",
        image: img("amstel-malta"),
      },
      {
        slug: "coke",
        name: "Coca-Cola",
        price: 500,
        description: "Chilled Coca-Cola, 50cl bottle.",
        image: img("coke"),
      },
      {
        slug: "fanta",
        name: "Fanta Orange",
        price: 500,
        description: "Chilled Fanta Orange, 50cl bottle.",
        image: img("fanta"),
      },
      {
        slug: "c-way-water",
        name: "C-Way Water",
        price: 300,
        description: "Chilled C-Way bottled drinking water.",
        image: img("cway-bottle"),
      },
    ],
  },
];
