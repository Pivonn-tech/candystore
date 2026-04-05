export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  inStock: boolean;
  stock?: number;
  rating?: number;
  reviews?: number;
  badge?: "popular" | "new" | "sale";
};

export type CartItem = {
  product: Product;
  quantity: number;
};
