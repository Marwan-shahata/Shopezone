export interface Product {
  id: number;
  name: string;
  // description: string;
  price: number;
  imageUrl: string;
  category: 'Electronics' | 'Fashion' | 'Home' | 'Sports';
  stock: number;
  rating: number;
}
