import React, { useEffect, useState } from "react";

const ManagerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:8080/manager/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setProfile(data);
        } else {
          setMessage(data.message);
        }
      } catch {
        setMessage("Error fetching profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  if (loading) return <p className="text-center mt-5">Loading Dashboard...</p>;

  return (
    <div className="container mt-5">
      <h2>Manager Dashboard</h2>
      {message && <div className="alert alert-info">{message}</div>}

      {profile ? (
        <div className="card p-3 mt-3 shadow-sm">
          <h4>Welcome, {profile.name}</h4>
          <p>
            <strong>Email:</strong> {profile.email}
          </p>
          <p>
            <strong>Status:</strong> {profile.status}
          </p>
        </div>
      ) : (
        <p>No profile data found</p>
      )}
    </div>
  );
};

export default ManagerDashboard;
