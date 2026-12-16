
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const getGuestId = () => {
  let guestId = localStorage.getItem("guestId");

  if (!guestId) {
    guestId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    localStorage.setItem("guestId", guestId);
  }

  return guestId;
};

const BookDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFormat, setSelectedFormat] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/books/${id}`);
        const fetchedBook = response.data.book;

        setBook(fetchedBook);
        setSelectedFormat(fetchedBook.formats?.[0] || "");
        setQuantity(1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load book details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleAddToCart = async () => {
    setCartMessage("");
    setCartError("");

    if (!selectedFormat) {
      setCartError("Please select a book format.");
      return;
    }

    if (
      quantity < 1 ||
      quantity > book.availableCopies
    ) {
      setCartError("Please select a valid quantity.");
      return;
    }

    try {
      setAddingToCart(true);

      const cartItem = {
        bookId: book._id,
        format: selectedFormat,
        quantity: Number(quantity)
      };

      if (isAuthenticated) {
        await api.post("/cart/items", cartItem);
      } else {
        const guestId = getGuestId();

        await api.post(
          `/guest-cart/${guestId}/items`,
          cartItem
        );
      }

      setCartMessage("Book added to your cart successfully!");
    } catch (err) {
      setCartError(
        err.response?.data?.message ||
        "Unable to add this book to your cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="book-details-message">
        Loading book details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="book-details-message">
        <p>{error}</p>
        <Link to="/books">Back to Books</Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="book-details-message">
        <p>Book not found.</p>
        <Link to="/books">Back to Books</Link>
      </div>
    );
  }

  return (
    <div className="book-details-page">
      <Link to="/books" className="back-to-books">
        ← Back to Books
      </Link>

      <div className="book-details-container">
        <div className="book-details-image">
          {book.coverImageId ? (
            <img
              src={`${import.meta.env.VITE_API_URL}/books/${book._id}/cover`}
              alt={book.title}
              className="book-details-cover"
            />
          ) : (
            <div className="book-details-placeholder">
              No Cover Image
            </div>
          )}
        </div>

        <div className="book-details-content">
          <h1>{book.title}</h1>

          <p className="book-details-author">
            by {book.author}
          </p>

          <p className="book-details-category">
            Category: {book.category}
          </p>

          <div className="book-details-description">
            <h3>Description</h3>
            <p>{book.description || "No description available."}</p>
          </div>

          <div className="book-details-formats">
            <h3>Available Formats</h3>
            <ul>
              {book.formats?.map((format) => (
                <li key={format}>{format}</li>
              ))}
            </ul>
          </div>

          <p className="book-details-fee">
            Rental Fee: {Number(book.rentalFee).toFixed(2)}
          </p>

          <p
            className={
              book.availableCopies > 0
                ? "available"
                : "unavailable"
            }
          >
            {book.availableCopies > 0
              ? `${book.availableCopies} copies available`
              : "Currently unavailable"}
          </p>

          {book.availableCopies > 0 && (
            <div className="add-to-cart-section">
              <h3>Rent This Book</h3>

              <div className="cart-form-group">
                <label htmlFor="book-format">
                  Select Format
                </label>

                <select
                  id="book-format"
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                >
                  {book.formats?.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
              </div>

              <div className="cart-form-group">
                <label htmlFor="book-quantity">
                  Quantity
                </label>

                <input
                  id="book-quantity"
                  type="number"
                  min="1"
                  max={book.availableCopies}
                  value={quantity}
                  onChange={(e) => {
                    const value = Number(e.target.value);

                    if (e.target.value === "") {
                      setQuantity("");
                    } else if (Number.isInteger(value)) {
                      setQuantity(
                        Math.min(
                          book.availableCopies,
                          Math.max(1, value)
                        )
                      );
                    }
                  }}
                  onBlur={() => {
                    if (!quantity || quantity < 1) {
                      setQuantity(1);
                    }
                  }}
                />
              </div>

              <button
                type="button"
                className="add-to-cart-button"
                onClick={handleAddToCart}
                disabled={addingToCart || !selectedFormat}
              >
                {addingToCart ? "Adding..." : "Add to Cart"}
              </button>

              {cartMessage && (
                <p className="cart-success-message">
                  {cartMessage}
                </p>
              )}

              {cartError && (
                <p className="cart-error-message">
                  {cartError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
