import type { PublicUser } from '@/types/user.type';

export type ConcertStatus = 'active' | 'inactive';

export interface Concert {
  id: string;
  title: string;
  artist: string;
  venue: string;
  date: string;
  genre: string;
  price: number;
  availableSeats: number;
  totalSeats: number;
  isHot: boolean;
  status: ConcertStatus;
  imageUrl: string;
  description: string;
  createdAt: string;
}

export type CreateConcertInput = Omit<Concert, 'id' | 'createdAt'>;
export type UpdateConcertInput = Partial<CreateConcertInput>;

export interface CartItem {
  concert: Concert;
  quantity: number;
}

export interface AppState {
  currentUser: PublicUser | null;
  cart: CartItem[];
}

export type AppAction =
  | { type: 'LOGIN'; payload: PublicUser }
  | { type: 'LOGOUT' }
  | { type: 'ADD_TO_CART'; payload: { concert: Concert; quantity?: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { concertId: string } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { concertId: string; quantity: number } }
  | { type: 'CLEAR_CART' };
