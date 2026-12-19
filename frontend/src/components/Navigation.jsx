import React, { useState } from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
{/*Red-User-Icon.png*/}
//import RedUserIcon from '../assets/Red-User-Icon.png';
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
  Container,
  Button,
} from 'reactstrap';


const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  // Safely close the mobile drawer when clicking a link
  const closeMenu = () => {
    if (isOpen) setIsOpen(false);
  };

  return (
    <Navbar color="white" light expand="lg" className="sticky-top py-3 navbar-custom custom-navbar">
      <Container fluid="lg" className="d-flex flex-wrap align-items-center justify-content-between container-1000">
        {/* Brand/Logo */}
        <NavbarBrand
          tag={RouterNavLink}
          to="/"
          onClick={closeMenu}
          className="nav-logo mb-0 navbar-brand"
        >
          TIMECZAR
        </NavbarBrand>

        {/* Mobile Hamburger */}
        <NavbarToggler onClick={toggle} />
        {/* Collapsible Content */}
        <Collapse isOpen={isOpen} navbar>
          {/* 1. Add align-items-center here */}
         {/* <Nav className="ms-auto align-items-center" navbar> */}
           <Nav className="ms-auto align-items-center custom-nav-group" navbar>
            <NavItem>
              <NavLink tag={RouterNavLink} to="/tomato_SSOT" onClick={closeMenu} className="nav-link">
            {/*   <Button className="btn-custom-red btn-start-timer">START TIMER</Button> */}

              <Button
                tag={RouterNavLink}
                to="/tomato_SSOT"
                onClick={closeMenu}
                className="btn-custom-red btn-start-timer"
              >
                START TIMER
              </Button>

              </NavLink>
            </NavItem>
            <NavItem>
              <NavLink tag={RouterNavLink} to="/stats" onClick={closeMenu}>
                STATS
              </NavLink>
            </NavItem>
            <NavItem>
              <NavLink tag={RouterNavLink} to="/categories" onClick={closeMenu}>
                CATEGORIES
              </NavLink>
            </NavItem>
            <NavItem>
              <NavLink tag={RouterNavLink} to="/keywords" onClick={closeMenu}>
                KEYWORDS
              </NavLink>
            </NavItem>

            <UncontrolledDropdown nav inNavbar>
              <DropdownToggle nav caret={false} style={{ padding: '0 0.5rem' }}>
                <svg
                  xmlns="http://w3.org"
                  width="26"
                  height="26"
                  fill="#cd1010"
                  viewBox="0 0 16 16"
                >
                  <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
                  <path
                    fillRule="evenodd"
                    d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"
                  />
                </svg>
              </DropdownToggle>
              <DropdownMenu end className="shadow border-0 mt-2 custom-navbar">
                <DropdownItem tag={RouterNavLink} to="/settings" onClick={closeMenu} className="nav-link text-center">
                  SETTINGS
                </DropdownItem>
                <DropdownItem divider />
                <DropdownItem tag={RouterNavLink} to="/logout" onClick={closeMenu} className="text-danger nav-link text-center">
                 LOGOUT
                </DropdownItem>
              </DropdownMenu>
            </UncontrolledDropdown>
          </Nav>
        </Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
