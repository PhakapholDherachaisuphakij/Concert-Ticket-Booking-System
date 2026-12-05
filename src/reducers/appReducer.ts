import type { AppAction, AppState } from '@/types/item.type';

export const initialAppState: AppState = {
  cart: [],
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { item, quantity = 1 } = action.payload;
      if (quantity <= 0) {
        return state;
      }

      const existing = state.cart.find((entry) => entry.item.id === item.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((entry) =>
            entry.item.id === item.id
              ? { ...entry, quantity: Math.min(entry.quantity + quantity, item.stock) }
              : entry,
          ),
        };
      }

      return {
        ...state,
        cart: [
          ...state.cart,
          { item, quantity: Math.min(quantity, Math.max(item.stock, 1)) },
        ],
      };
    }

    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        cart: state.cart.filter((entry) => entry.item.id !== action.payload.itemId),
      };
    }

    case 'UPDATE_CART_QUANTITY': {
      const { itemId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter((entry) => entry.item.id !== itemId),
        };
      }

      return {
        ...state,
        cart: state.cart.map((entry) =>
          entry.item.id === itemId
            ? { ...entry, quantity: Math.min(quantity, entry.item.stock) }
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
