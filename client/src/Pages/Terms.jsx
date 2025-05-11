import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Nav, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './Terms.css';

const Terms = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.pageYOffset > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'definitions', label: 'Definitions' },
    { id: 'account', label: 'User Accounts' },
    { id: 'service', label: 'Service Rules' },
    { id: 'payments', label: 'Payments' },
    { id: 'liability', label: 'Liability' },
    { id: 'privacy', label: 'Privacy' },
    { id: 'termination', label: 'Termination' },
    { id: 'modifications', label: 'Modifications' },
    { id: 'law', label: 'Governing Law' },
    { id: 'contact', label: 'Contact Us' }
  ];

  const formatDate = () => {
    const date = new Date();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Container fluid className="terms-container py-5">
      <Row className="justify-content-center">
        <Col lg={10} xl={9}>
          <Card className="shadow-sm terms-card">
            <Card.Header className="text-center text-white py-4" style={{ backgroundColor: '#FF6B6B' }}>
              <h1 className="terms-title">Terms and Conditions</h1>
              <p className="terms-subtitle mb-0">Last Updated: {formatDate()}</p>
            </Card.Header>

            <Card.Body className="p-0">
              <Row className="g-0">
                {/* Sidebar Navigation */}
                <Col md={3} className="terms-sidebar">
                  <div className="sticky-top pt-4" style={{ top: '20px' }}>
                    <h5 className="sidebar-title px-4 mb-3">Contents</h5>
                    <Nav className="flex-column terms-nav">
                      {sections.map(section => (
                        <Nav.Link
                          key={section.id}
                          className={activeSection === section.id ? 'active' : ''}
                          onClick={() => {
                            setActiveSection(section.id);
                            document.getElementById(section.id).scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          {section.label}
                        </Nav.Link>
                      ))}
                    </Nav>
                    <div className="px-4 mt-4">
                      <Link to="/" className="btn btn-outline-primary btn-sm d-block">
                        ← Back to Home
                      </Link>
                    </div>
                  </div>
                </Col>

                {/* Main Content */}
                <Col md={9} className="terms-content px-md-5 py-4">
                  <section id="overview" className="terms-section mb-5">
                    <h2>1. Overview</h2>
                    <p>Welcome to CarCarGO! These Terms and Conditions govern your use of the CarCarGO web application and services provided by CarCarGO (collectively referred to as the "Service").</p>
                    <p>By accessing or using our Service, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the Service.</p>
                    <p>CarCarGO is a carpooling platform that connects drivers with empty seats to passengers traveling in the same direction. We do not provide transportation services; we simply facilitate connections between drivers and passengers.</p>
                  </section>

                  <section id="definitions" className="terms-section mb-5">
                    <h2>2. Definitions</h2>
                    <p>Throughout these Terms and Conditions, the following definitions apply:</p>
                    <ul>
                      <li><strong>"CarCarGO"</strong>, <strong>"we"</strong>, <strong>"us"</strong>, or <strong>"our"</strong> refers to the operators of CarCarGO.</li>
                      <li><strong>"User"</strong>, <strong>"you"</strong>, or <strong>"your"</strong> refers to any individual who accesses or uses our Service.</li>
                      <li><strong>"Driver"</strong> refers to a user who offers rides through the Service.</li>
                      <li><strong>"Passenger"</strong> refers to a user who books seats in rides offered by Drivers.</li>
                      <li><strong>"Trip"</strong> refers to a journey arranged through the Service, from pickup to drop-off.</li>
                      <li><strong>"Content"</strong> refers to information, text, graphics, photos, or other materials uploaded, downloaded, or appearing on the Service.</li>
                    </ul>
                  </section>

                  <section id="account" className="terms-section mb-5">
                    <h2>3. User Accounts</h2>
                    <p>3.1. <strong>Registration</strong>: To use certain features of the Service, you must register for an account. You must provide accurate, current, and complete information during the registration process and keep your account information up-to-date.</p>
                    <p>3.2. <strong>Account Security</strong>: You are responsible for safeguarding your password and for all activity that occurs under your account. You agree to notify CarCarGO immediately of any unauthorized use of your account.</p>
                    <p>3.3. <strong>User Verification</strong>: We may implement user verification processes, including but not limited to, identity verification, driver's license verification, and vehicle information verification. You agree to provide accurate information for these processes.</p>
                    <p>3.4. <strong>User Types</strong>: Users may register as Drivers, Passengers, or both. Different terms may apply to each user type as specified in these Terms and Conditions.</p>
                  </section>

                  <section id="service" className="terms-section mb-5">
                    <h2>4. Service Rules</h2>
                    <p>4.1. <strong>Driver Obligations</strong>:</p>
                    <ul>
                      <li>Provide accurate information about yourself, your vehicle, and rides you offer</li>
                      <li>Ensure you hold a valid driving license and appropriate insurance coverage</li>
                      <li>Maintain your vehicle in a safe and roadworthy condition</li>
                      <li>Arrive at agreed pickup locations at the agreed time</li>
                      <li>Follow the route agreed upon through the Service</li>
                      <li>Drive safely and comply with all traffic laws and regulations</li>
                      <li>Treat passengers respectfully and maintain appropriate behavior</li>
                    </ul>
                    
                    <p>4.2. <strong>Passenger Obligations</strong>:</p>
                    <ul>
                      <li>Provide accurate personal information</li>
                      <li>Be punctual for pickups</li>
                      <li>Communicate promptly with drivers regarding any changes</li>
                      <li>Treat drivers respectfully and maintain appropriate behavior</li>
                      <li>Comply with the driver's reasonable requests during the trip</li>
                      <li>Pay agreed amounts for rides through the platform</li>
                    </ul>
                    
                    <p>4.3. <strong>Prohibited Activities</strong>: The following activities are prohibited while using our Service:</p>
                    <ul>
                      <li>Using the Service for commercial transportation</li>
                      <li>Requesting or accepting cash payments outside the platform</li>
                      <li>Engaging in any illegal activities</li>
                      <li>Harassing, abusing, or discriminating against other users</li>
                      <li>Carrying weapons, illegal substances, or hazardous materials</li>
                      <li>Violating traffic laws or safety regulations</li>
                      <li>Manipulating ratings or reviews</li>
                      <li>Creating multiple accounts for deceptive purposes</li>
                    </ul>
                  </section>

                  <section id="payments" className="terms-section mb-5">
                    <h2>5. Payments</h2>
                    <p>5.1. <strong>Ride Costs</strong>: Drivers set the contribution amount per seat for their rides. This amount should be reasonable and only cover the driver's costs for the journey (fuel, tolls, vehicle wear and tear).</p>
                    <p>5.2. <strong>Service Fees</strong>: CarCarGO charges a service fee for each successful booking made through the platform. Current fee information is available on our Service.</p>
                    <p>5.3. <strong>Payment Processing</strong>: All payments are processed through our secure payment system. We do not store credit card information.</p>
                    <p>5.4. <strong>Cancellations and Refunds</strong>:</p>
                    <ul>
                      <li>Passengers may receive a full or partial refund, depending on when cancellation occurs</li>
                      <li>Drivers who cancel confirmed rides may incur penalties</li>
                      <li>Detailed cancellation and refund policies are available on our Service</li>
                    </ul>
                    <p>5.5. <strong>Taxes</strong>: Users are responsible for any applicable taxes related to their use of the Service.</p>
                  </section>

                  <section id="liability" className="terms-section mb-5">
                    <h2>6. Liability</h2>
                    <p>6.1. <strong>Limitation of Liability</strong>: CarCarGO is a platform connecting drivers and passengers. We do not provide transportation services directly. To the fullest extent permitted by law, CarCarGO shall not be liable for:</p>
                    <ul>
                      <li>Actions, behavior, or negligence of users</li>
                      <li>Vehicle condition or driving ability of drivers</li>
                      <li>Cancellations, delays, or any issues related to rides</li>
                      <li>Personal injury, property damage, or losses incurred during rides</li>
                      <li>Indirect, incidental, special, consequential, or punitive damages</li>
                    </ul>
                    <p>6.2. <strong>Insurance</strong>: Drivers are responsible for ensuring they have appropriate insurance coverage. CarCarGO does not provide insurance coverage for users.</p>
                    <p>6.3. <strong>Indemnification</strong>: You agree to indemnify and hold harmless CarCarGO, its affiliates, officers, directors, employees, and agents from any claims, liabilities, damages, losses, and expenses arising from your use of the Service or violation of these Terms.</p>
                  </section>

                  <section id="privacy" className="terms-section mb-5">
                    <h2>7. Privacy</h2>
                    <p>7.1. Our Privacy Policy describes how we collect, use, and share information about you when you use our Service. By using CarCarGO, you consent to the collection and use of information as described in our Privacy Policy.</p>
                    <p>7.2. We take reasonable measures to protect user data but cannot guarantee absolute security.</p>
                    <p>7.3. Users agree not to disclose personal information of other users obtained through the Service, except as necessary for the completion of rides.</p>
                  </section>

                  <section id="termination" className="terms-section mb-5">
                    <h2>8. Termination</h2>
                    <p>8.1. <strong>Termination by You</strong>: You may terminate your account at any time by following the instructions on the Service.</p>
                    <p>8.2. <strong>Termination by CarCarGO</strong>: We may suspend or terminate your access to the Service, with or without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties, or for any other reason.</p>
                    <p>8.3. <strong>Effects of Termination</strong>: Upon termination, your right to use the Service will immediately cease. All provisions of these Terms which by their nature should survive termination shall survive, including ownership provisions, warranty disclaimers, indemnity, and limitations of liability.</p>
                  </section>

                  <section id="modifications" className="terms-section mb-5">
                    <h2>9. Modifications</h2>
                    <p>9.1. <strong>Modifications to Terms</strong>: We may modify these Terms from time to time. If we make changes, we will provide notice by posting the updated terms on our Service and updating the "Last Updated" date.</p>
                    <p>9.2. <strong>Continued Use</strong>: Your continued use of the Service after the changes have been posted constitutes your acceptance of the modified Terms.</p>
                    <p>9.3. <strong>Modifications to Service</strong>: We reserve the right to modify or discontinue, temporarily or permanently, the Service or any features or portions thereof without prior notice.</p>
                  </section>

                  <section id="law" className="terms-section mb-5">
                    <h2>10. Governing Law</h2>
                    <p>10.1. These Terms shall be governed by and construed in accordance with the laws of [Jurisdiction], without regard to its conflict of law provisions.</p>
                    <p>10.2. <strong>Dispute Resolution</strong>: Any dispute arising from or relating to these Terms or your use of the Service shall first be resolved through good-faith negotiation. If such negotiation fails, the dispute shall be submitted to binding arbitration in accordance with the rules of [Arbitration Association].</p>
                    <p>10.3. <strong>Class Action Waiver</strong>: Any proceedings to resolve disputes shall be conducted on an individual basis. Neither you nor CarCarGO shall join or consolidate claims with those of any other party.</p>
                  </section>

                  <section id="contact" className="terms-section mb-5">
                    <h2>11. Contact Us</h2>
                    <p>If you have any questions about these Terms and Conditions, please contact us at:</p>
                    <div className="contact-info">
                      <p><strong>Email</strong>: <br/>
                      Minyi Xiao (mxia216@aucklanduni.ac.nz)<br/>
                      Haiyi Zhou (hzho076@aucklanduni.ac.nz)<br/>
                      Yu Li (yil466@aucklanduni.ac.nz)<br/>
                      Yiqing He (yhe387@aucklanduni.ac.nz)<br/>
                      Qi Liu (qliu168@aucklanduni.ac.nz)<br/>
                      Wenlin Xu (wxu654@aucklanduni.ac.nz)<br/>
                      
                      </p>
                      <p><strong>Address</strong>: <br/>
                      CarCarGO Headquarters<br />
                      University of Auckland<br />
                      Auckland<br />
                      New Zealand</p>
                      <p><strong>Phone</strong>: (555) 123-4567</p>
                    </div>
                    <div className="terms-agreement mt-4 p-4">
                      <p className="mb-0"><strong>By using the CarCarGO Service, you acknowledge that you have read these Terms and Conditions, understand them, and agree to be bound by them.</strong></p>
                    </div>
                  </section>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {showScrollTop && (
        <Button 
          variant="primary" 
          className="scroll-to-top" 
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <i className="fas fa-arrow-up"></i>
        </Button>
      )}
    </Container>
  );
};

export default Terms;