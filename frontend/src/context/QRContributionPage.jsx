
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function QRContributionPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function submitContribution(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Public demo contribution: no login required
      await api.post(
        `/projects/${projectId}/guest-contributions`,
        { amount: value }
      );

      setSuccess(true);
      setAmount("");
    } catch (err) {
  console.error("GUEST CONTRIBUTION ERROR:", err);

  setError(
    err.response?.data?.message ||
    err.message ||
    "Unknown contribution error"
  );
} finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-5">
      <div className="panel mx-auto" style={{ maxWidth: "480px" }}>
        <h3 className="text-center mb-2">
          Project Contribution
        </h3>

        <p className="text-secondary text-center">
          Enter the amount you would like to contribute.
        </p>

        <p className="text-center small text-muted">
          Anonymous demo contribution. No account required.
        </p>

        {success ? (
          <div className="alert alert-success">
            <h5>Contribution successful!</h5>
            <p className="mb-3">
              Your anonymous demo contribution has been recorded.
              No real money has been transferred.
            </p>

            <button
              className="btn btn-primary w-100"
              onClick={() => navigate(`/projects/${projectId}`)}
            >
              View Project
            </button>
          </div>
        ) : (
          <form onSubmit={submitContribution}>
            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <label className="form-label">
              Contribution Amount (₹)
            </label>

            <input
              type="number"
              className="form-control mb-3"
              placeholder="Enter amount"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <button
              type="submit"
              className="btn btn-success w-100"
              disabled={loading}
            >
              {loading ? "Processing..." : "Confirm Contribution"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
