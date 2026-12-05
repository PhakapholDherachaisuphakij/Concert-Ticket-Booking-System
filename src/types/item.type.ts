export type ItemStatus = 'active' | 'inactive';

export interface Item {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  status: ItemStatus;
  createdAt: string;
}

export type CreateItemInput = Omit<Item, 'id' | 'createdAt'>;
export type UpdateItemInput = Partial<CreateItemInput>;

export interface CartItem {
  item: Item;
  quantity: number;
}

export interface AppState {
  cart: CartItem[];
}

export type AppAction =
  | { type: 'ADD_TO_CART'; payload: { item: Item; quantity?: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { itemId: string } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { itemId: string; quantity: number } }
  | { type: 'CLEAR_CART' };
