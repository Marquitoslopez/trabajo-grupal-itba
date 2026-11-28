
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

export const CART_STORAGE_KEY = 'hermanos-jota-cart';
export const FAVORITES_STORAGE_KEY = 'hermanos-jota-favorites';

const CartContext = createContext(null);

export function CartProvider({
  children,
  cart,
  setCart,
  storageKey = CART_STORAGE_KEY,
  favoritesStorageKey = FAVORITES_STORAGE_KEY,
}) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(favoritesStorageKey);
      const parsed = stored ? JSON.parse(stored) : [];

      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);

  // Guarda el carrito en el almacenamiento correspondiente al usuario.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      // No interrumpir el funcionamiento si localStorage falla.
    }
  }, [cart, storageKey]);

  // Guarda los favoritos en el almacenamiento correspondiente al usuario.
  useEffect(() => {
    try {
      localStorage.setItem(
        favoritesStorageKey,
        JSON.stringify(favorites),
      );
    } catch {
      // No interrumpir el funcionamiento si localStorage falla.
    }
  }, [favorites, favoritesStorageKey]);

  // Limpia el temporizador al desmontar el componente.
  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current);

    setToast({ message, type });

    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 2500);
  }, []);

  // Agrega un producto al carrito.
  const addToCart = useCallback(
    (productId) => {
      const id = String(productId);

      setCart((prev) => [...prev.map(String), id]);

      showToast('Producto agregado al carrito');
    },
    [setCart, showToast],
  );

  // Incrementa la cantidad de un producto.
  const increaseQuantity = useCallback(
    (productId) => {
      const id = String(productId);

      setCart((prev) => [...prev.map(String), id]);
    },
    [setCart],
  );

  // Elimina una unidad de un producto.
  const removeFromCart = useCallback(
    (productId) => {
      const id = String(productId);

      setCart((prev) => {
        const normalized = prev.map(String);
        const index = normalized.indexOf(id);

        if (index === -1) return prev;

        const next = [...normalized];
        next.splice(index, 1);

        return next;
      });
    },
    [setCart],
  );

  // Elimina todas las unidades de un producto.
  const removeAllOf = useCallback(
    (productId) => {
      const id = String(productId);

      setCart((prev) =>
        prev.map(String).filter((storedId) => storedId !== id),
      );
    },
    [setCart],
  );

  // Vacía el carrito.
  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  // Agrega o quita un producto de favoritos.
  const toggleFavorite = useCallback(
    (productId) => {
      const id = String(productId);

      const exists = favorites.map(String).includes(id);

      setFavorites((prev) => {
        const normalized = prev.map(String);

        return exists
          ? normalized.filter((storedId) => storedId !== id)
          : [...normalized, id];
      });

      showToast(
        exists
          ? 'Producto quitado de favoritos'
          : 'Producto agregado a favoritos',
      );
    },
    [favorites, showToast],
  );

  // Comprueba si un producto está en favoritos.
  const isFavorite = useCallback(
    (productId) =>
      favorites.map(String).includes(String(productId)),
    [favorites],
  );

  // Agrupa los productos repetidos del carrito.
  const getGroupedCart = useCallback(
    (productsMap) => {
      const quantities = new Map();

      cart.forEach((id) => {
        const normalizedId = String(id);

        quantities.set(
          normalizedId,
          (quantities.get(normalizedId) || 0) + 1,
        );
      });

      return [...quantities].map(([productId, quantity]) => ({
        productId,
        quantity,
        product: productsMap?.[String(productId)] || null,
      }));
    },
    [cart],
  );

  // Apertura y cierre del carrito.
  const openCart = useCallback(() => {
    setIsFavoritesOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  // Apertura y cierre de favoritos.
  const openFavorites = useCallback(() => {
    setIsCartOpen(false);
    setIsFavoritesOpen(true);
  }, []);

  const closeFavorites = useCallback(() => {
    setIsFavoritesOpen(false);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: cart.length,

        favorites,
        favoriteCount: favorites.length,

        addToCart,
        increaseQuantity,
        removeFromCart,
        removeAllOf,
        clearCart,

        toggleFavorite,
        isFavorite,
        getGroupedCart,

        isCartOpen,
        openCart,
        closeCart,

        isFavoritesOpen,
        openFavorites,
        closeFavorites,

        toast,
        setToast,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }

  return ctx;
}
