
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Cart = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState("");
  const [clearing, setClearing] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(null);

  const guestId = localStorage.getItem("guestId");

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      let response;

      if (isAuthenticated) {
        response = await api.get("/cart");
      } else if (guestId) {
        response = await api.get(`/guest-cart/${guestId}`);
      } else {
        setCart({ items: [] });
        return;
      }

      setCart(response.data.cart || { items: [] });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, guestId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (item, newQuantity) => {
    const book = item.book;

    if (!book) {
      setError("This book is no longer available.");
      return;
    }

    if (
      newQuantity < 1 ||
      newQuantity > book.availableCopies
    ) {
      setError(
        `Quantity must be between 1 and ${book.availableCopies}.`
      );
      return;
    }

    try {
      setUpdatingItem(item._id);
      setError("");

      if (isAuthenticated) {
        await api.patch(`/cart/items/${item._id}`, {
          quantity: newQuantity
        });
      } else {
        await api.patch(
          `/guest-cart/${guestId}/items/${item._id}`,
          { quantity: newQuantity }
        );
      }

      await fetchCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update item quantity."
      );
    } finally {
      setUpdatingItem("");
    }
  };

  const removeItem = async (itemId) => {
    try {
      setUpdatingItem(itemId);
      setError("");

      if (isAuthenticated) {
        await api.delete(`/cart/items/${itemId}`);
      } else {
        await api.delete(
          `/guest-cart/${guestId}/items/${itemId}`
        );
      }

      await fetchCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to remove this item."
      );
    } finally {
      setUpdatingItem("");
    }
  };

  const clearCart = async () => {
    try {
      setClearing(true);
      setError("");

      if (isAuthenticated) {
        await api.delete("/cart");
      } else {
        await api.delete(`/guest-cart/${guestId}`);
      }

      setCart({ items: [] });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to clear your cart."
      );
    } finally {
      setClearing(false);
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: "/cart" }
      });
      return;
    }

    try {
      setCheckingOut(true);
      setError("");

      const response = await api.post("/orders/checkout");

      setCheckoutSuccess(response.data);
      setCart({ items: [] });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Checkout failed. Please try again."
      );
    } finally {
      setCheckingOut(false);
    }
  };

  const items = cart.items || [];

  const total = items.reduce((sum, item) => {
    if (!item.book) return sum;

    return (
      sum +
      Number(item.book.rentalFee || 0) * item.quantity
    );
  }, 0);

  if (loading) {
    return <div className="cart-message">Loading your cart...</div>;
  }

  if (checkoutSuccess) {
    return (
      <div className="cart-page">
        <div className="checkout-success">
          <h1>Rental Successful!</h1>
          <p>Your book rental order has been placed successfully.</p>
          <p>Your rental period is 14 days from the checkout date.</p>

          {checkoutSuccess.order?._id && (
            <p>
              Order ID: {checkoutSuccess.order._id}
            </p>
          )}

          {checkoutSuccess.emailSent === false && (
            <p>
              Your order was placed, but the confirmation email
              could not be sent.
            </p>
          )}

          <Link to="/orders" className="continue-shopping-button">
            View My Rentals
          </Link>

          <br />

          <Link to="/books" className="back-to-books">
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>My Rental Cart</h1>

      {error && (
        <p className="cart-error-message">{error}</p>
      )}

      {items.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add some books to start your rental.</p>
          <Link to="/books" className="continue-shopping-button">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => {
              const book = item.book;

              if (!book) {
                return (
                  <div className="cart-item" key={item._id}>
                    <p>This book is no longer available.</p>
                    <button
                      onClick={() => removeItem(item._id)}
                      disabled={updatingItem === item._id}
                    >
                      Remove
                    </button>
                  </div>
                );
              }

              return (
                <div className="cart-item" key={item._id}>
                  <div className="cart-item-image">
                    {book.coverImageId ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL}/books/${book._id}/cover`}
                        alt={book.title}
                      />
                    ) : (
                      <div className="cart-item-placeholder">
                        No Cover
                      </div>
                    )}
                  </div>

                  <div className="cart-item-details">
                    <h3>{book.title}</h3>
                    <p>Author: {book.author}</p>
                    <p>Format: {item.format}</p>
                    <p>
                      Rental Fee: {Number(book.rentalFee).toFixed(2)}
                    </p>

                    <div className="cart-quantity">
                      <label>Quantity:</label>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item, item.quantity - 1)
                        }
                        disabled={
                          updatingItem === item._id ||
                          item.quantity <= 1
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item, item.quantity + 1)
                        }
                        disabled={
                          updatingItem === item._id ||
                          item.quantity >= book.availableCopies
                        }
                      >
                        +
                      </button>
                    </div>

                    <p className="cart-item-subtotal">
                      Subtotal:{" "}
                      {(
                        Number(book.rentalFee) * item.quantity
                      ).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      className="remove-cart-item-button"
                      onClick={() => removeItem(item._id)}
                      disabled={updatingItem === item._id}
                    >
                      {updatingItem === item._id
                        ? "Please wait..."
                        : "Remove"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h2>Cart Summary</h2>

            <p>
              Total Items:{" "}
              {items.reduce((sum, item) => sum + item.quantity, 0)}
            </p>

            <h3>Total Rental Fee: {total.toFixed(2)}</h3>

            <button
              type="button"
              className="clear-cart-button"
              onClick={clearCart}
              disabled={clearing || checkingOut}
            >
              {clearing ? "Clearing..." : "Clear Cart"}
            </button>

            <button
              type="button"
              className="checkout-button"
              onClick={handleCheckout}
              disabled={
                checkingOut ||
                clearing ||
                items.some((item) => !item.book)
              }
            >
              {checkingOut
                ? "Processing..."
                : "Proceed to Checkout"}
            </button>

            {!isAuthenticated && (
              <p className="checkout-login-note">
                You need to log in before completing your rental.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
