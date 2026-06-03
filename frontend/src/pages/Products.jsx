import { useEffect, useState } from "react";
import api from "../services/api";

function Products() {
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    stock_quantity: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.log(error);
      setMessage({ type: "error", text: "Failed to load products." });
    }
  }

  function resetForm() {
    setFormData({
      name: "",
      sku: "",
      price: "",
      stock_quantity: "",
    });
    setEditingProductId(null);
  }

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function validateForm() {
    const name = formData.name.trim();
    const sku = formData.sku.trim();
    const price = Number(formData.price);
    const stockQuantity = Number(formData.stock_quantity);

    if (!name) return "Product name is required.";
    if (!sku) return "SKU is required.";
    if (!Number.isFinite(price) || price <= 0) {
      return "Price must be greater than 0.";
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      return "Stock must be a non-negative whole number.";
    }

    return "";
  }

  async function addProduct(event) {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
      };

      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, payload);
        setMessage({ type: "success", text: "Product updated successfully." });
      } else {
        await api.post("/products", payload);
        setMessage({ type: "success", text: "Product added successfully." });
      }

      await fetchProducts();
      resetForm();
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to save product.",
      });
    }
  }

  function startEdit(product) {
    setEditingProductId(product.id);
    setFormData({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      stock_quantity: String(product.stock_quantity),
    });
    setMessage({ type: "", text: "" });
  }

  function cancelEdit() {
    resetForm();
    setMessage({ type: "", text: "" });
  }

  async function deleteProduct(id) {
    try {
      await api.delete(`/products/${id}`);

      if (editingProductId === id) {
        resetForm();
      }

      await fetchProducts();
      setMessage({ type: "success", text: "Product deleted successfully." });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to delete product.",
      });
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">Products</h1>

      {message.text && (
        <p
          style={{
            marginBottom: "12px",
            color: message.type === "error" ? "#dc2626" : "#166534",
            fontWeight: 600,
          }}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={addProduct} className="form-row">
        <input
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          name="sku"
          placeholder="SKU"
          value={formData.sku}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          value={formData.price}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />

        <input
          type="number"
          name="stock_quantity"
          placeholder="Stock"
          value={formData.stock_quantity}
          onChange={handleChange}
          min="0"
          step="1"
          required
        />

        <button type="submit" className="btn btn-primary">
          {editingProductId ? "Update Product" : "Add Product"}
        </button>

        {editingProductId && (
          <button type="button" className="btn" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>{product.price}</td>
                <td>{product.stock_quantity}</td>

                <td className="actions-cell">
                  <button
                    className="btn btn-primary"
                    style={{ marginRight: "8px" }}
                    onClick={() => startEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => deleteProduct(product.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;
