import { useEffect, useState } from "react";
import api from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data);
    } catch (error) {
      console.log(error);
      setMessage({ type: "error", text: "Failed to load customers." });
    }
  }

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function validateForm() {
    if (!formData.full_name.trim()) {
      return "Full name is required.";
    }

    if (!formData.email.trim()) {
      return "Email is required.";
    }

    if (!formData.phone.trim()) {
      return "Phone is required.";
    }

    return "";
  }

  async function addCustomer(event) {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    try {
      await api.post("/customers", {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      });

      setFormData({
        full_name: "",
        email: "",
        phone: "",
      });

      await fetchCustomers();
      setMessage({ type: "success", text: "Customer added successfully." });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to add customer.",
      });
    }
  }

  async function deleteCustomer(id) {
    try {
      await api.delete(`/customers/${id}`);
      await fetchCustomers();
      setMessage({ type: "success", text: "Customer deleted successfully." });
    } catch (error) {
      console.log(error);
      const serverMessage = error?.response?.data?.detail;
      setMessage({
        type: "error",
        text:
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to delete customer.",
      });
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">Customers</h1>

      {message.text && (
        <p
          className={
            message.type === "error" ? "message error" : "message success"
          }
        >
          {message.text}
        </p>
      )}

      <form className="form-row" onSubmit={addCustomer}>
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Phone"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <button type="submit" className="btn btn-primary">
          Add Customer
        </button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.full_name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td className="actions-cell">
                  <button
                    className="btn btn-danger"
                    onClick={() => deleteCustomer(customer.id)}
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

export default Customers;
