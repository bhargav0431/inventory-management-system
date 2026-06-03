import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const response = await api.get("/dashboard");

      setData(response.data);
    } catch (error) {
      console.log(error);
      setErrorMessage("Failed to load dashboard data.");
    }
  }

  if (!data) {
    return (
      <div className="container">
        <h2>{errorMessage || "Loading..."}</h2>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p>{data.total_products}</p>
        </div>
        <div className="stat-card">
          <h3>Total Customers</h3>
          <p>{data.total_customers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Orders</h3>
          <p>{data.total_orders}</p>
        </div>
      </div>

      <h2 className="section-title">Low Stock Products</h2>

      {data.low_stock_products.length === 0 ? (
        <p>All products have sufficient stock.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Stock Quantity</th>
              </tr>
            </thead>
            <tbody>
              {data.low_stock_products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.stock_quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
