import React, { useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';
import './SocialMedia.css';

const SocialMedia = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  //const socialLinks = {
  //  facebook: 'https://www.facebook.com/carcargo',
  //  twitter: 'https://twitter.com/carcargo',
  //  instagram: 'https://www.instagram.com/carcargo'
  //};

  return (
    <Container className="contact-page">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="contact-card">
            <Card.Body>
              <h2 className="text-center mb-4">Connect With Us</h2>
              
              <div className="contact-info mt-5">
                <p>
                  CarCargo is your trusted platform for carpooling and ride-sharing services.
                  We connect drivers and passengers to make travel more efficient and environmentally friendly.
                </p>
                <p>
                  For business inquiries or support, please reach out to us through our social media channels
                  or email us
                </p>
                <ul>
                  <li>Facebook: @CarCarGo</li>
                  <li>Instagram: @CarCarGo</li>
                  <li>Twitter: @CarCarGo</li>
                </ul>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SocialMedia; 