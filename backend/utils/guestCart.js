
const GUEST_CART_KEY = "guestCart";

// Get guest cart from localStorage
export const getGuestCart = () => {
  try {
    const cart = localStorage.getItem(GUEST_CART_KEY);
    return cart ? JSON.parse(cart) : [];
  } catch (error) {
    console.error("Unable to read guest cart:", error);
    return [];
  }
};

// Save guest cart
export const saveGuestCart = (cart) => {
  localStorage.setItem(
    GUEST_CART_KEY,
    JSON.stringify(cart)
  );

  return cart;
};

// Add book to guest cart
export const addToGuestCart = (book, format, quantity = 1) => {
  if (!book || !book._id) {
    throw new Error("Invalid book");
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer");
  }

  if (!book.formats?.includes(format)) {
    throw new Error("Selected format is unavailable");
  }

  if (book.availableCopies < 1) {
    throw new Error("Book is currently unavailable");
  }

  const cart = getGuestCart();

  const existingItem = cart.find(
    (item) =>
      item.bookId === book._id &&
      item.format === format
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > book.availableCopies) {
      throw new Error(
        `Only ${book.availableCopies} copies are available`
      );
    }

    existingItem.quantity = newQuantity;
    existingItem.availableCopies = book.availableCopies;

  } else {
    if (quantity > book.availableCopies) {
      throw new Error(
        `Only ${book.availableCopies} copies are available`
      );
    }

    cart.push({
      bookId: book._id,
      title: book.title,
      author: book.author,
      format,
      quantity,
      rentalFee: book.rentalFee,
      availableCopies: book.availableCopies,
      coverImageUrl: book.coverImageId
        ? `http://localhost:5000/api/books/${book._id}/cover`
        : null
    });
  }

  return saveGuestCart(cart);
};

// Update guest-cart item quantity
export const updateGuestCartItem = (bookId, format, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer");
  }

  const cart = getGuestCart();

  const item = cart.find(
    (item) =>
      item.bookId === bookId &&
      item.format === format
  );

  if (!item) {
    throw new Error("Cart item not found");
  }

  if (quantity > item.availableCopies) {
    throw new Error(
      `Only ${item.availableCopies} copies are available`
    );
  }

  item.quantity = quantity;

  return saveGuestCart(cart);
};

// Remove item from guest cart
export const removeGuestCartItem = (bookId, format) => {
  const cart = getGuestCart();

  const updatedCart = cart.filter(
    (item) =>
      !(item.bookId === bookId && item.format === format)
  );

  return saveGuestCart(updatedCart);
};

// Clear guest cart
export const clearGuestCart = () => {
  localStorage.removeItem(GUEST_CART_KEY);
  return [];
};
