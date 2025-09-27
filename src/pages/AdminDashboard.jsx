import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminDashboard = () => {
  const [pendingManagers, setPendingManagers] = useState([]);
  const [rejectedManagers, setRejectedManagers] = useState([]);
  const [acres, setAcres] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    section: "expenses",
    data: { type: "", amount: "" },
  });

  const token = localStorage.getItem("token");

  // ✅ Fetch Pending Managers
  const fetchPendingManagers = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8080/auth/pending-managers",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPendingManagers(res.data);
    } catch (err) {
      console.error(
        "❌ Error fetching pending managers:",
        err.response?.data || err.message
      );
      setError("Error fetching managers");
    }
  };

  // ✅ Fetch Rejected Managers
  const fetchRejectedManagers = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8080/auth/rejected-managers",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setRejectedManagers(res.data);
    } catch (err) {
      console.error(
        "❌ Error fetching rejected managers:",
        err.response?.data || err.message
      );
      setError("Error fetching rejected managers");
    }
  };

  // ✅ Update Manager Status (approve/reject)
  const updateManagerStatus = async (id, action) => {
    try {
      const res = await axios.put(
        `http://localhost:8080/auth/${action}/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchPendingManagers();
      fetchRejectedManagers(); // 🔹 refresh rejected list also
    } catch (err) {
      console.error(
        `❌ Error trying to ${action} manager:`,
        err.response?.data || err.message
      );
      alert(`Error trying to ${action} manager`);
    }
  };

  // ✅ Fetch Acres
  const fetchAcres = async () => {
    try {
      const res = await axios.get("http://localhost:8080/acres/acres", {
        headers: { Authorization: `Bearer ${token} ` },
      });
      setAcres(res.data);
    } catch {
      setError("Error fetching acres");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Add entry (expense/income/crop/asset/labor)
  const handleSubmit = async (e, acreId) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:8080/acres/${acreId}/add`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchAcres();
      setFormData({ section: "expenses", data: { type: "", amount: "" } });
    } catch {
      alert("Error adding entry");
    }
  };

  // ✅ Delete Acre (Admin only)
  const deleteAcre = async (acreId) => {
    if (!window.confirm("Are you sure you want to delete this acre?")) return;
    try {
      await axios.delete(`http://localhost:8080/acres/${acreId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchAcres();
    } catch {
      alert("Error deleting acre");
    }
  };

  useEffect(() => {
    console.log("🔹 Admin Dashboard mounted, fetching managers & acres...");
    fetchPendingManagers();
    fetchRejectedManagers(); // 🔹 ye missing tha
    fetchAcres();
  }, []);

  if (loading) return <p className="text-center mt-5">Loading Dashboard...</p>;

  return (
    <div className="container mt-4">
      <h2>Admin Dashboard</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {/* ✅ Pending Managers */}
      <h4>Pending Managers</h4>
      {pendingManagers.length === 0 ? (
        <p>No pending managers</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingManagers.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>
                  <button
                    className="btn btn-success btn-sm me-2"
                    onClick={() => updateManagerStatus(m._id, "approve")}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => updateManagerStatus(m._id, "reject")}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* ✅ Rejected Managers */}
      <h4>Rejected Managers</h4>
      {rejectedManagers.length === 0 ? (
        <p>No rejected managers</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rejectedManagers.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => updateManagerStatus(m._id, "approve")}
                  >
                    Approve Again
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <hr />

      <hr />

      {/* ✅ Acres Management */}
      <h4>Manage Acres</h4>
      {acres.map((acre) => (
        <div key={acre._id} className="card mb-3">
          <div className="card-body">
            <h5>
              {acre.name} ({acre.status})
            </h5>

            {/* Add entry form */}
            <form onSubmit={(e) => handleSubmit(e, acre._id)} className="mb-3">
              <select
                value={formData.section}
                onChange={(e) =>
                  setFormData({ ...formData, section: e.target.value })
                }
                className="form-select mb-2"
              >
                <option value="expenses">Expense</option>
                <option value="incomes">Income</option>
                <option value="crops">Crop</option>
                <option value="labors">Labor</option>
                <option value="assets">Asset</option>
              </select>

              {["expenses", "incomes"].includes(formData.section) && (
                <>
                  <input
                    type="text"
                    placeholder="Type"
                    className="form-control mb-2"
                    value={formData.data.type || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data: { ...formData.data, type: e.target.value },
                      })
                    }
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    className="form-control mb-2"
                    value={formData.data.amount || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data: { ...formData.data, amount: e.target.value },
                      })
                    }
                  />
                </>
              )}

              <button type="submit" className="btn btn-primary">
                Add {formData.section}
              </button>
            </form>

            {/* Display acre details */}
            <div>
              <strong>Expenses:</strong>
              <ul>
                {acre.expenses.map((exp, i) => (
                  <li key={i}>
                    {exp.type} - Rs.{exp.amount}
                  </li>
                ))}
              </ul>

              <strong>Incomes:</strong>
              <ul>
                {acre.incomes.map((inc, i) => (
                  <li key={i}>
                    {inc.type} - Rs.{inc.amount}
                  </li>
                ))}
              </ul>
            </div>

            {/* Admin delete button */}
            <button
              className="btn btn-danger mt-2"
              onClick={() => deleteAcre(acre._id)}
            >
              Delete Acre
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminDashboard;
