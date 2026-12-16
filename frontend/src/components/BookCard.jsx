
import { Link } from "react-router-dom";

const BookCard = ({ book }) => {
  return (
    <div className="book-card">
      <Link to={`/books/${book._id}`} className="book-image-link">
        {book.coverImageId ? (
          <img
            src={`${import.meta.env.VITE_API_URL}/books/${book._id}/cover`}
            alt={book.title}
            className="book-cover"
          />
        ) : (
          <div className="book-placeholder">
            No Cover Image
          </div>
        )}
      </Link>

      <div className="book-card-content">
        <h3>{book.title}</h3>
        <p className="book-author">by {book.author}</p>

        <p className="book-category">{book.category}</p>

        <p className="book-fee">
          Rental fee: {Number(book.rentalFee).toFixed(2)}
        </p>

        <p className={book.availableCopies > 0 ? "available" : "unavailable"}>
          {book.availableCopies > 0
            ? `${book.availableCopies} copies available`
            : "Currently unavailable"}
        </p>

        <Link to={`/books/${book._id}`} className="view-book-button">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default BookCard;
