// src/components/Footer.jsx
import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'reactstrap';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="timecCzar_footer border-secondary py-4 mt-auto">
      <Container fluid="lg" className="container-1000">
        <Row className="align-items-center gy-3">
  
          <Col md={6} className="text-center text-md-start">   
            <span className="white-text small">
              &copy; {currentYear} TIMECZAR. All rights reserved.
            </span>
          </Col>
          <Col md={6} className="text-center text-md-end">
            <Link to="/about" className="text-decoration-none mx-2 small">
              About
            </Link>
            <span className="white-text">|</span>
            <Link to="/contact" className="text-decoration-none mx-2 small">
              Contact
            </Link>
            <span className="white-text">|</span>
            <Link to="/privacy" className="text-decoration-none mx-2 small">
              Privacy Policy
            </Link>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
