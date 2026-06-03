import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [orderForm, setOrderForm] = useState({
    customer_id: "",
    items: [{ product_id: "", quantity: 1 }],
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const productMap = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  async function fetchInitialData() {
    try {
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/customers"),
        api.get("/products"),
      ]);

      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.log(error);
      setMessage({ type: "error", text: "Failed to load order data." });
    }
  }

  async function fetchOrders() {
    try {
      const response = await api.get("/orders");
      setOrders(response.data);
    } catch (error) {
      console.log(error);
      setMessage({ type: "error", text: "Failed to refresh orders." });
    }
  }

  function handleCustomerChange(event) {
    setOrderForm({
      ...orderForm,
      customer_id: event.target.value,
    });
  }

  function handleItemChange(index, key, value) {
    const updatedItems = orderForm.items.map((item, itemIndex) => {
      if (itemIndex !== index) {
        return item;
      }

      return {
        ...item,
        [key]: value,
      };
    });

    setOrderForm({
      ...orderForm,
      items: updatedItems,
    });
  }

  function addItemRow() {
    setOrderForm({
      ...orderForm,
      items: [...orderForm.items, { product_id: "", quantity: 1 }],
    });
  }

  function removeItemRow(index) {
    if (orderForm.items.length === 1) {
      return;
    }

    const updatedItems = orderForm.items.filter(
      (_, itemIndex) => itemIndex !== index,
    );
    setOrderForm({
      ...orderForm,
      items: updatedItems,
    });
  }

  function validateOrderForm() {
    if (!orderForm.customer_id) {
      return "Please select a customer.";
    }

    const selectedProductIds = new Set();

    for (const item of orderForm.items) {
      if (!item.product_id) {
        return "Please select a product for each row.";
      }

      const productId = Number(item.product_id);
      if (selectedProductIds.has(productId)) {
        return "Duplicate products are not allowed in the same order.";
      }

      selectedProductIds.add(productId);

      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return "Quantity must be a positive whole number.";
      }

      const product = productMap.get(productId);
      if (product && quantity > Number(product.stock_quantity)) {
        return `Insufficient stock for ${product.name}.`;
      }
    }

    return "";
  }

  async function createOrder(event) {
    event.preventDefault();

    const validationError = validateOrderForm();
    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    try {
      const payload = {
        customer_id: Number(orderForm.customer_id),
        items: orderForm.items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      };

      await api.post("/orders", payload);

      setOrderForm({
        customer_id: "",
        items: [{ product_id: "", quantity: 1 }],
      });

      await Promise.all([fetchOrders(), refreshProducts()]);
      setMessage({ type: "success", text: "Order created successfully." });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to create order.",
      });
    }
  }

  async function refreshProducts() {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function viewOrderDetails(orderId) {
    try {
      setLoadingOrderId(orderId);
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
      setMessage({ type: "", text: "" });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to fetch order details.",
      });
    } finally {
      setLoadingOrderId(null);
    }
  }

  async function deleteOrder(orderId) {
    try {
      await api.delete(`/orders/${orderId}`);
      await Promise.all([fetchOrders(), refreshProducts()]);

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }

      setMessage({ type: "success", text: "Order deleted successfully." });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to delete order.",
      });
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">Orders</h1>

      {message.text && (
        <p
          className={
            message.type === "error" ? "message error" : "message success"
          }
        >
          {message.text}
        </p>
      )}

      <form className="order-form" onSubmit={createOrder}>
        <div className="form-row">
          <select
            className="select-field"
            value={orderForm.customer_id}
            onChange={handleCustomerChange}
            required
          >
            <option value="">Select Customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name}
              </option>
            ))}
          </select>
        </div>

        {orderForm.items.map((item, index) => (
          <div className="form-row" key={`item-${index}`}>
            <select
              className="select-field"
              value={item.product_id}
              onChange={(event) =>
                handleItemChange(index, "product_id", event.target.value)
              }
              required
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.stock_quantity} in stock)
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              step="1"
              value={item.quantity}
              onChange={(event) =>
                handleItemChange(index, "quantity", event.target.value)
              }
              placeholder="Quantity"
              required
            />

            <button
              type="button"
              className="btn"
              onClick={() => removeItemRow(index)}
            >
              Remove
            </button>
          </div>
        ))}

        <div className="form-row">
          <button type="button" className="btn" onClick={addItemRow}>
            Add Item
          </button>
          <button type="submit" className="btn btn-primary">
            Create Order
          </button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Total Amount</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customer_name}</td>
                <td>{order.total_amount}</td>
                <td>{new Date(order.created_at).toLocaleString()}</td>
                <td className="actions-cell">
                  <button
                    className="btn btn-primary"
                    style={{ marginRight: "8px" }}
                    onClick={() => viewOrderDetails(order.id)}
                  >
                    {loadingOrderId === order.id ? "Loading..." : "View"}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => deleteOrder(order.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="details-card">
          <h2>Order #{selectedOrder.id}</h2>
          <p>Customer: {selectedOrder.customer_name}</p>
          <p>Email: {selectedOrder.email}</p>
          <p>Total Amount: {selectedOrder.total_amount}</p>

          <h3 className="section-title">Items</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={`${selectedOrder.id}-${item.product_id}`}>
                    <td>{item.product_id}</td>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{item.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
