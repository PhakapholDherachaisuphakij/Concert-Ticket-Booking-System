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
