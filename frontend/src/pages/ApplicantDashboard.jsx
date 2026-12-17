
import React, { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  certificationName: "",
  issuingOrganization: "",
  credentialId: "",
  issueDate: "",
  notes: ""
};

function Status({ value }) {
  return (
    <span className={`status status-${value.toLowerCase()}`}>
      {value}
    </span>
  );
}

export default function ApplicantDashboard() {
  const { token, user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setError("");
      const data = await api("/certifications/mine", { token });
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function update(event) {
    setForm((old) => ({
      ...old,
      [event.target.name]: event.target.value
    }));
  }

  async function submit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    try {
      await api("/certifications", {
        token,
        method: "POST",
        body: JSON.stringify(form)
      });

      setForm(emptyForm);
      setMessage("Your certification request has been submitted successfully.");

      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const pending = requests.filter(
    (r) => r.status === "PENDING"
  ).length;

  const approved = requests.filter(
    (r) => r.status === "APPROVED"
  ).length;

  return (
    <div className="dashboard">

      <div className="page-heading">
        <div>
          <p className="eyebrow">APPLICANT WORKSPACE</p>
          <h1>Hello, {user.name}</h1>
          <p>
            Submit a certification and keep track of its
            approval status.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div className="stat-card">
          <span>Awaiting review</span>
          <strong>{pending}</strong>
        </div>

        <div className="stat-card">
          <span>Approved</span>
          <strong>{approved}</strong>
        </div>
      </div>

      <div className="content-grid">

        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NEW SUBMISSION</p>
              <h2>Certification details</h2>
            </div>
          </div>

          {error && (
            <div className="alert alert-error">{error}</div>
          )}

          {message && (
            <div className="alert alert-success">{message}</div>
          )}

          <form className="form-stack" onSubmit={submit}>

            <label>
              Certification name
              <input
                name="certificationName"
                value={form.certificationName}
                onChange={update}
                required
                maxLength="120"
                placeholder="e.g. AWS Certified Cloud Practitioner"
              />
            </label>

            <label>
              Issuing organization
              <input
                name="issuingOrganization"
                value={form.issuingOrganization}
                onChange={update}
                required
                maxLength="120"
                placeholder="e.g. Amazon Web Services"
              />
            </label>

            <label>
              Credential ID
              <input
                name="credentialId"
                value={form.credentialId}
                onChange={update}
                required
                maxLength="100"
                placeholder="Enter credential ID"
              />
            </label>

            <label>
              Issue date
              <input
                type="date"
                name="issueDate"
                value={form.issueDate}
                onChange={update}
                required
                max={new Date().toISOString().slice(0, 10)}
              />
            </label>

            <label>
              Additional notes
              <span className="optional"> (optional)</span>
              <textarea
                name="notes"
                value={form.notes}
                onChange={update}
                rows="3"
                maxLength="1000"
                placeholder="Enter additional information"
              />
            </label>

            <button
              className="button button-primary"
              type="submit"
              disabled={busy}
            >
              {busy ? "Submitting..." : "Submit certification"}
            </button>

          </form>
        </section>

        <section className="panel">

          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR RECORDS</p>
              <h2>My requests</h2>
            </div>

            <button
              className="button button-quiet"
              type="button"
              onClick={load}
            >
              Refresh
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="empty-state">
              <h3>No requests yet</h3>
              <p>
                Your submitted certifications will appear here.
              </p>
            </div>
          ) : (
            <div className="request-list">
              {requests.map((r) => (
                <article className="request-card" key={r._id}>

                  <div className="request-top">
                    <h3>{r.certificationName}</h3>
                    <Status value={r.status} />
                  </div>

                  <p>
                    {r.issuingOrganization} - Credential {r.credentialId}
                  </p>

                  <small>
                    Issued {new Date(r.issueDate).toLocaleDateString()}
                    {" | "}
                    Submitted {new Date(r.createdAt).toLocaleDateString()}
                  </small>

                  {r.remarks && (
                    <div className="review-note">
                      <strong>Verifier remarks:</strong> {r.remarks}
                    </div>
                  )}

                </article>
              ))}
            </div>
          )}

        </section>
      </div>
    </div>
  );
}
