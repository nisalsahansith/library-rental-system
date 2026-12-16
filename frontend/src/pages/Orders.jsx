
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/my-orders");
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your rental history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="orders-message">
        <p>Loading your rentals...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-message orders-error">
        <p>{error}</p>
        <Link to="/books">Back to Books</Link>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <div>
          <h1>My Rentals</h1>
          <p>View and manage your book rental history.</p>
        </div>

        <Link to="/books" className="browse-books-btn">
          Browse Books
        </Link>
      </div>

      <div className="orders-summary">
        <div className="summary-card">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="summary-card">
          <span>Active Rentals</span>
          <h2>
            {orders.filter((order) => order.status === "Active").length}
          </h2>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <div className="empty-orders-icon">📚</div>
          <h2>No Rentals Yet</h2>
          <p>You haven't rented any books. Start exploring our collection!</p>
          <Link to="/books" className="browse-books-btn">
            Explore Books
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <span className="order-label">ORDER ID</span>
                  <h3>#{order._id}</h3>
                </div>

                <span
                  className={`order-status ${
                    order.status?.toLowerCase() || "unknown"
                  }`}
                >
                  {order.status || "Unknown"}
                </span>
              </div>

              <div className="order-info">
                <div>
                  <span>Order Date</span>
                  <strong>{formatDate(order.orderDate)}</strong>
                </div>

                <div>
                  <span>Due Date</span>
                  <strong>{formatDate(order.dueDate)}</strong>
                </div>
              </div>

              <div className="rented-books">
                <h4>Rented Books</h4>

                {order.books?.map((item, index) => (
                  <div
                    className="rented-book-item"
                    key={item._id || index}
                  >
                    <div className="order-book-icon">📖</div>

                    <div className="rented-book-details">
                      <strong>{item.title}</strong>
                      <span>
                        {item.format} · Quantity: {item.quantity}
                      </span>
                    </div>

                    <strong className="book-line-total">
                      Rs. {item.lineTotal ?? item.unitFee * item.quantity}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span>Total Rental Fee</span>
                <strong>Rs. {order.totalRentalFee}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;