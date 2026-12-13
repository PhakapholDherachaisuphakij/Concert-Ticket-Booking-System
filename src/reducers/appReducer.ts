import type { AppAction, AppState } from '@/types/concert.type';

export const initialAppState: AppState = {
  currentUser: null,
  cart: [],
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOGIN': {
      return {
        ...state,
        currentUser: action.payload,
      };
    }

    case 'LOGOUT': {
      return {
        ...state,
        currentUser: null,
        cart: [],
      };
    }

    case 'ADD_TO_CART': {
      const { concert, quantity = 1 } = action.payload;
      if (quantity <= 0 || concert.availableSeats <= 0) {
        return state;
      }

      const existing = state.cart.find((entry) => entry.concert.id === concert.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((entry) =>
            entry.concert.id === concert.id
              ? {
                  ...entry,
                  quantity: Math.min(entry.quantity + quantity, concert.availableSeats),
                }
              : entry,
          ),
        };
      }

      return {
        ...state,
        cart: [
          ...state.cart,
          { concert, quantity: Math.min(quantity, concert.availableSeats) },
        ],
      };
    }

    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        cart: state.cart.filter((entry) => entry.concert.id !== action.payload.concertId),
      };
    }

    case 'UPDATE_CART_QUANTITY': {
      const { concertId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter((entry) => entry.concert.id !== concertId),
        };
      }

      return {
        ...state,
        cart: state.cart.map((entry) =>
          entry.concert.id === concertId
            ? { ...entry, quantity: Math.min(quantity, entry.concert.availableSeats) }
            : entry,
        ),
      };
    }

    case 'CLEAR_CART': {
      return {
        ...state,
        cart: [],
      };
    }

    default:
      return state;
  }
}
