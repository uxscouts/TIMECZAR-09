
import { useState } from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Container, Row, Col, Button} from 'reactstrap';
import {
  Card,
  CardContent,
  Typography,
  Box,
} from '@mui/material';
import Spaceman1001 from '../assets/Spaceman-1001.png';
import Tangent1001 from '../assets/Tangent-1001.png';
import Mobile101 from '../assets/Mobile101.png';
import Mobile102 from '../assets/Mobile102.png';
import Mobile103 from '../assets/Mobile103.png';
import Mobile104 from '../assets/Mobile104.png';
import Mobile105 from '../assets/Mobile105.png';
import Mobile106 from '../assets/Mobile106.png';


// Custom theme colors matching your wireframe
const RED_PRIMARY = '#cd1010';





// Reusable Mobile Card Wrapper with elevation (Material Design)
const MobileMockupCard = ({ children, caption }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 5 }}>
    <Box sx={{ width: 80, height: 4, bgcolor: RED_PRIMARY, mb: 1.5 }} />

    <Card
      elevation={4}
      sx={{
        width: '100%',
        maxWidth: 238,
        minHeight: 420,
        border: `1px solid ${RED_PRIMARY}`,
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <CardContent sx={{ p: 2, flexGrow: 1 }}>{children}</CardContent>

      {/* Bottom mobile navigation dots */}
      <Box
        sx={{
          borderTop: `1px solid ${RED_PRIMARY}`,
          py: 1,
          display: 'flex',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <Box sx={{ width: 12, height: 3, bgcolor: RED_PRIMARY }} />
        <Box sx={{ width: 12, height: 3, bgcolor: RED_PRIMARY }} />
        <Box sx={{ width: 12, height: 3, bgcolor: RED_PRIMARY }} />
      </Box>
    </Card>

    {/* Bottom caption lines matching wireframe */}
    <Box sx={{ width: 90, mt: 2 }}>
      <Box sx={{ height: 3, bgcolor: RED_PRIMARY, mb: 0.5 }} />
      <Box sx={{ height: 3, bgcolor: RED_PRIMARY, mb: 0.5, width: '80%' }} />
      <Typography variant="caption" sx={{ color: RED_PRIMARY, fontWeight: 'bold' }}>
        {caption}
      </Typography>
    </Box>
  </Box>
);




export default function TimeczarPage() {

const [isOpen, setIsOpen] = useState(false);

  // Safely close the mobile drawer when clicking a link
  const closeMenu = () => {
    if (isOpen) setIsOpen(false);
  };

  return ( 
    <Box sx={{ bgcolor: '#ffffff', minHeight: '100vh', color: RED_PRIMARY }}>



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

 {/* CARDS Mobile View Mods */}

      <Container className="py-5">
        <Row className="align-items-center justify-content-center mb-5 text-center text-md-start">




          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile101} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>



          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile102} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>



          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile103} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>


          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile104} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>


          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile105} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>


          <Col xs="12" md="6" lg="5">
            <MobileMockupCard caption="02. NEW ENTRY">
            <img 
                src={Mobile106} 
                alt="Mobile view 101" 
                width={200}
                height={440}
            /> 
            </MobileMockupCard>
          </Col>






        </Row>
      </Container>
    </Box>
  );
}
