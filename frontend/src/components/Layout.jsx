
import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function logout() {
    signOut();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">CA</span>
          <span>
            Certification
            <span className="brand-light"> Approval</span>
          </span>
        </Link>

        {user && (
          <nav>
            {user.role === "APPLICANT" ? (
              <NavLink to="/applicant">My dashboard</NavLink>
            ) : (
              <NavLink to="/verifier">Review requests</NavLink>
            )}

            <span className="user-chip">
              {user.name} · {user.role}
            </span>

            <button className="button button-quiet" onClick={logout}>
              Log out
            </button>
          </nav>
        )}
      </header>

      <main className="main-content">{children}</main>

      <footer>
        Certification Approval Management System · FSD-31
      </footer>
    </div>
  );
}
