
import { useEffect, useState } from "react";
import api from "../services/api";
import BookCard from "../components/BookCard";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [availability, setAvailability] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalBooks: 0
  });

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit: 10
        };

        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (format) params.format = format;
        if (availability) params.availability = availability;

        const response = await api.get("/books", { params });

        const data = response.data;

        setBooks(data.books || []);

        setPagination({
          currentPage: data.currentPage || page,
          totalPages: data.totalPages || 1,
          totalBooks: data.totalBooks || 0
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load books. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [search, category, format, availability, page]);

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <div className="catalog-container">
      <div className="catalog-heading">
        <h1>Explore Our Library</h1>
        <p>Discover your next favourite book.</p>
      </div>

      <div className="catalog-filters">
        <input
          type="text"
          placeholder="Search title, author, or description..."
          value={search}
          onChange={handleFilterChange(setSearch)}
        />

        <select
          value={category}
          onChange={handleFilterChange(setCategory)}
        >
          <option value="">All Categories</option>
          <option value="Fiction">Fiction</option>
          <option value="Non-Fiction">Non-Fiction</option>
          <option value="Academic">Academic</option>
          <option value="Comics">Comics</option>
        </select>

        <select
          value={format}
          onChange={handleFilterChange(setFormat)}
        >
          <option value="">All Formats</option>
          <option value="Hardcover">Hardcover</option>
          <option value="Paperback">Paperback</option>
          <option value="E-Book">E-Book</option>
        </select>

        {/* <select
          value={availability}
          onChange={handleFilterChange(setAvailability)}
        >
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select> */}
      </div>

      {loading && <p className="catalog-message">Loading books...</p>}

      {error && <p className="catalog-error">{error}</p>}

      {!loading && !error && books.length === 0 && (
        <p className="catalog-message">No books found.</p>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <p className="book-count">
            Showing {books.length} of {pagination.totalBooks} books
          </p>

          <div className="book-grid">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Books;
