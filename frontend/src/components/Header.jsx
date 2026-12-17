import React, { useState } from 'react';
import { useAuth } from "../context/AuthContext.jsx";
import logo from '../assets/timeczar-nav-logo.png';
import { NavLink as RouterNavLink } from 'react-router-dom';
import {
  Collapse,
  Navbar,
  NavbarToggler,
  NavbarBrand,
  Nav,
  NavItem,
  NavLink,
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  Container
} from 'reactstrap';



function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function Header({ currentPage = "goals", onNavigate }) {
  const { user, isAuthenticated, signInDevUser, signOut } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);
  // Safely close the mobile drawer when clicking a link
  const closeMenu = () => { if (isOpen) setIsOpen(false); };


  return (
    <header className="navbar navbar-expand navbar-light bg-light border-bottom px-3 mb-4">
      <div className="container-fluid">
        <span className="navbar-brand mb-0 h1">
          <a href="/" className="nav-logo">
           <h2>TIMEZCAR</h2>
          </a>
        </span>

        {/* Changed me-auto to ms-auto and added me-3 for spacing */}
        <nav className="navbar-nav ms-auto me-3 gap-2">

          <button
            type="button"
            className={`btn btn-sm ${
              currentPage === "goals" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => onNavigate?.("goals")}
          >
            Goals
          </button>



          <button
            type="button"
            className={`btn btn-sm ${
              currentPage === "stats" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => onNavigate?.("stats")}
          >
            Stats
          </button>



        </nav>

        <div className="d-flex align-items-center gap-2">
          {isAuthenticated && user ? (
            <>
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-white fw-semibold"
                style={{ width: "32px", height: "32px", fontSize: "0.8rem" }}
                aria-hidden="true"
              >
                {getInitials(user.name) || "U"}
              </span>
              <span className="fw-medium">{user.name}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary ms-2"
                onClick={signOut}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-secondary text-white"
                style={{ width: "32px", height: "32px", fontSize: "0.85rem" }}
                aria-hidden="true"
              >
                ?
              </span>
              <span className="text-muted">Guest</span>
              <button
                type="button"
                className="btn btn-sm btn-primary ms-2"
                onClick={signInDevUser}
              >
                Dev Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
