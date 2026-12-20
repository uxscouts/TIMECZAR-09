import { NavLink, Outlet } from 'react-router-dom';
import { Container, Row, Col, ListGroup, ListGroupItem } from 'reactstrap';

export default function SettingsLayout() {
  return (
    <Container className="py-4">
      <Row>
        <Col md={3} className="mb-4">
          <ListGroup>
            <ListGroupItem tag={NavLink} to="/settings" end action>
              ⚙️ Account Configuration
            </ListGroupItem>
            <ListGroupItem tag={NavLink} to="/settings/security" action>
              🔒 Security & Password
            </ListGroupItem>
          </ListGroup>
        </Col>
        <Col md={9}>
          <div className="p-4 border rounded bg-white shadow-sm">
            <Outlet />
          </div>
        </Col>
      </Row>
    </Container>
  );
}
