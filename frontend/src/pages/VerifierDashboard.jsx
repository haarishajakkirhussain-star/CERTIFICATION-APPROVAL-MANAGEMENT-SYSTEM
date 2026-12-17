
import React, { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

function Status({ value }) {
  return (
    <span className={`status status-${value.toLowerCase()}`}>
      {value}
    </span>
  );
}

export default function VerifierDashboard() {
  const { token, user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load() {
    try {
      setError("");
      const data = await api("/certifications/pending", { token });
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id, decision) {
    setError("");
    setMessage("");
    setBusyId(id);

    try {
      await api(`/certifications/${id}/decision`, {
        token,
        method: "PATCH",
        body: JSON.stringify({
          decision,
          remarks: remarks[id] || ""
        })
      });

      setMessage(
        `Request ${decision.toLowerCase()} successfully. It can no longer be changed.`
      );

      setRequests((old) =>
        old.filter((r) => r._id !== id)
      );
    } catch (err) {
      setError(err.message);
      await load();
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="dashboard">

      <div className="page-heading">
        <div>
          <p className="eyebrow">VERIFIER WORKSPACE</p>
          <h1>Review certification requests</h1>
          <p>
            Welcome, {user.name}. Review each pending request
            and record one final decision.
          </p>
        </div>

        <button
          className="button button-quiet"
          type="button"
          onClick={load}
        >
          Refresh queue
        </button>
      </div>

      <div className="notice">
        <strong>Single-verification rule</strong>
        <span>
          Each request can be approved or rejected only once.
          A completed decision cannot be changed.
        </span>
      </div>

      {error && (
        <div className="alert alert-error">{error}</div>
      )}

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      <div className="section-heading queue-heading">
        <div>
          <p className="eyebrow">REQUIRES YOUR REVIEW</p>
          <h2>
            Pending queue <span className="count">{requests.length}</span>
          </h2>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="panel empty-state">
          <h3>You're all caught up</h3>
          <p>
            There are no pending certification requests right now.
          </p>
        </div>
      ) : (
        <div className="review-grid">

          {requests.map((r) => (
            <article className="panel review-card" key={r._id}>

              <div className="request-top">
                <div>
                  <p className="eyebrow">CERTIFICATION REQUEST</p>
                  <h3>{r.certificationName}</h3>
                </div>

                <Status value={r.status} />
              </div>

              <div className="detail-list">

                <div>
                  <span>Applicant</span>
                  <strong>
                    {r.applicant?.name || "Unknown"}
                    {" "}
                    ({r.applicant?.email})
                  </strong>
                </div>

                <div>
                  <span>Issuing organization</span>
                  <strong>{r.issuingOrganization}</strong>
                </div>

                <div>
                  <span>Credential ID</span>
                  <strong>{r.credentialId}</strong>
                </div>

                <div>
                  <span>Issue date</span>
                  <strong>
                    {new Date(r.issueDate).toLocaleDateString()}
                  </strong>
                </div>

                <div>
                  <span>Submitted</span>
                  <strong>
                    {new Date(r.createdAt).toLocaleString()}
                  </strong>
                </div>

              </div>

              {r.notes && (
                <p className="applicant-note">
                  <strong>Applicant notes:</strong> {r.notes}
                </p>
              )}

              <label>
                Review remarks
                <span className="optional"> (optional)</span>

                <textarea
                  rows="2"
                  maxLength="1000"
                  value={remarks[r._id] || ""}
                  onChange={(e) =>
                    setRemarks((old) => ({
                      ...old,
                      [r._id]: e.target.value
                    }))
                  }
                />
              </label>

              <div className="decision-actions">

                <button
                  className="button button-danger"
                  type="button"
                  disabled={!!busyId}
                  onClick={() => decide(r._id, "REJECTED")}
                >
                  {busyId === r._id ? "Saving..." : "Reject request"}
                </button>

                <button
                  className="button button-primary"
                  type="button"
                  disabled={!!busyId}
                  onClick={() => decide(r._id, "APPROVED")}
                >
                  {busyId === r._id ? "Saving..." : "Approve request"}
                </button>

              </div>

            </article>
          ))}

        </div>
      )}

    </div>
  );
}
