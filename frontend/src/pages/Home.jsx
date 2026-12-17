import React, { useState } from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { Container, Row, Col, Button } from 'reactstrap';
import Spaceman1001 from '../assets/Spaceman-1001.png';
import Tangent1001 from '../assets/Tangent-1001.png';


export default function Home() {

  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  // Safely close the mobile drawer when clicking a link
  const closeMenu = () => {
    if (isOpen) setIsOpen(false);
  };



  return (
    <Container className="py-5 container-1000">
      <Row>
        <Col xs="12" md>
          <img 
            src={Spaceman1001} 
            alt="Ruusian Spaceman in spacesuit" 
            width={400} 
            height={400} 
          />
        </Col>
         <Col xs="12" md className="d-flex flex-column justify-content-center text-start">
          <h1 className="timeczar-homepage-title">TIMECZAR</h1>
          <p className="homepage-title-subtitle ps-4 Montserrat">25-MINUTE FOCUS</p>
          <p className="homepage-title-subtitle ps-4 Montserrat">ROCKET-POWERED</p>
          <p className="ps-4 pt-4">              
            <Button
                tag={RouterNavLink}
                to="/tomato_SSOT"
                onClick={closeMenu}
                className="biggerRedButton"
              >
                START TIMER
              </Button></p>   
        </Col>
      </Row>


      <Row>
        <Col xs="12" md>
        <div className="superPaddy">
        <p className="fs-5"> 
          <strong>DEFINE, CATEGORIZE</strong> AND, <strong>KEYWORD</strong> 25-MINUTE POMODORO SESSIONS
          </p>
          </div>
        </Col>
         <Col xs="12" md>
          <img 
            src={Tangent1001} 
            alt="Math drawing of sphere and tangent lines" 
            width={330}
            height={190}
          />         
        </Col>
      </Row>


    </Container>
  )
}
