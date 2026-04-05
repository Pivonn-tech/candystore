import { Product } from "@/lib/types";

export const products: Product[] = [
  {
    id: "candy-01",
    name: "Rainbow Bites Pack",
    description: "Bright fruit candy selection for parties and quick treats.",
    price: 450,
    image: "/products/candy-01.jpg",
    category: "Mixed Candy",
    inStock: true,
  },
  {
    id: "candy-02",
    name: "Caramel Crunch Box",
    description: "Soft caramel pieces with a light crunchy coating.",
    price: 520,
    image: "/products/candy-02.jpg",
    category: "Caramel",
    inStock: true,
  },
  {
    id: "candy-03",
    name: "Berry Pop Collection",
    description: "Berry flavored candies with a balanced sweet taste.",
    price: 480,
    image: "/products/candy-03.jpg",
    category: "Fruit Candy",
    inStock: true,
  },
  {
    id: "candy-04",
    name: "Golden Toffee Mix",
    description: "A premium toffee mix for gifting and dessert moments.",
    price: 650,
    image: "/products/candy-04.jpg",
    category: "Toffee",
    inStock: true,
  },
];
