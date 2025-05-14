import React, { useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaEnvelope, FaGithub, FaLinkedin, FaUserCircle } from 'react-icons/fa';
import './ContactUs.css';

const developers = [
  {
    nickname: 'Min',
    email: 'mxia216@aucklanduni.ac.nz',
    name: 'Minyi XIAO',
    bio: 'Driver post trip',
    profileImage: 'https://i.imgur.com/RMP1Ob5.jpeg',
    backgroundColor: '#FFA07A',
    gradientColor: '#000080'
  },
  {
    nickname: 'Tyrahyee',
    email: 'hzho076@aucklanduni.ac.nz',
    name: 'Haiyi ZHOU',
    bio: 'Passenger trip search',
    profileImage: 'https://i.imgur.com/5NAYHpM.jpeg',
    backgroundColor: '#FF69B4',
    gradientColor: '#32CD32'
  },
  {
    nickname: '九月气泡鱼',
    email: 'yil466@aucklanduni.ac.nz',
    name: 'Yu LI',
    bio: 'User profile',
    profileImage: 'https://i.imgur.com/RMNGxRf.jpeg',
    backgroundColor: '#4B0082',
    gradientColor: '#FF8C00'
  },
  {
    nickname: 'Emma',
    email: 'yhe387@aucklanduni.ac.nz',
    name: 'Yiqing HE',
    bio: 'Passenger trip details',
    profileImage: 'https://i.imgur.com/QFPimTa.jpeg',
    backgroundColor: '#7FFFD4',
    gradientColor: '#DC143C'
  },
  {
    nickname: '天书',
    email: 'qliu168@aucklanduni.ac.nz',
    name: 'Qi LIU',
    bio: 'Driver trip details',
    profileImage: 'https://i.imgur.com/wA9N5TP.jpeg',
    backgroundColor: '#FFD700',
    gradientColor: '#9F2BE2'
  },
  {
    nickname: 'NaSager',
    email: 'wxu654@aucklanduni.ac.nz',
    name: 'Wenlin XU',
    bio: 'Homepage, Authentication',
    profileImage: 'https://i.imgur.com/Q1cjmHw.jpeg',
    backgroundColor: '#000000',
    gradientColor: '#FFFFFF'
  }
];

const ContactUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="contact-us-page">
      <div className="contact-hero">
        <Container style={{backgroundColor: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))', padding: '0px', boxShadow: 'none'}}>
          <h1 className="text-center">Meet Our Team</h1>
          <p className="text-center lead">
            We're a group of passionate developers dedicated to creating the best ride-sharing experience.
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="mb-5">
          <Col>
            <div className="text-center mb-5">
              <h2 style={{ fontFamily: 'Times New Roman, serif', fontWeight: '300' }}>The Minds Behind CarCarGO</h2>
              <p className="text-muted">
                Our team brings together diverse skills and expertise to build an innovative and reliable platform.
              </p>
            </div>
          </Col>
        </Row>

        <Row xs={1} md={2} lg={3} className="g-4">
          {developers.map((developer, index) => (
            <Col key={index}>
              <Card className="team-card h-100">
                <div 
                    className="card-img-wrapper" 
                    style={{ 
                    borderRadius: '50px', 
                    background: `linear-gradient(45deg, ${developer.backgroundColor}, ${developer.gradientColor})` 
                    }}
                >
                  <div
                    className="gradient-border"
                    style={{
                        background: `linear-gradient(45deg, ${developer.gradientColor}, ${developer.backgroundColor})`
                    }}
                    >
                    <div className="profile-image-container">
                        {developer.profileImage ? (
                        <img
                            src={developer.profileImage}
                            alt={developer.nickname}
                            className="profile-image"
                        />
                        ) : (
                        <FaUserCircle className="profile-icon" />
                        )}
                    </div>
                    </div>
                </div>
                <Card.Body>
                  <Card.Title className="text-center">{developer.nickname}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted text-center">{developer.name}</Card.Subtitle>
                  <Card.Text className="text-center">{developer.bio}</Card.Text>
                </Card.Body>
                <Card.Footer className="text-center bg-transparent border-0">
                  <div className="contact-links">
                    <a href={`mailto:${developer.email}`} className="contact-link">
                      <FaEnvelope /> Email
                    </a>
                    {developer.github && (
                      <a href={developer.github} target="_blank" rel="noopener noreferrer" className="contact-link">
                        <FaGithub /> GitHub
                      </a>
                    )}
                    {developer.linkedin && (
                      <a href={developer.linkedin} target="_blank" rel="noopener noreferrer" className="contact-link">
                        <FaLinkedin /> LinkedIn
                      </a>
                    )}
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>

        <Row className="mt-5 pt-5">
          <Col md={8} lg={6} className="mx-auto">
            <Card className="contact-info-card">
              <Card.Body>
                <h3 className="card-title text-center mb-4">Get In Touch</h3>
                <p className="text-center">
                  Have questions about our project or want to collaborate? Feel free to reach out to our team!
                </p>
                <div className="contact-methods">
                  <div className="contact-method">
                    <FaEnvelope className="contact-icon" />
                    <div>
                      <h5>Email</h5>
                      <p>ccg.carcargo@gmail.com</p>
                    </div>
                  </div>
                  <div className="contact-method">
                    <FaGithub className="contact-icon" />
                    <div>
                      <h5>GitHub</h5>
                      <p><a href="https://github.com/UOA-CS732-S1-2025/group-project-ornate-ostriches" target="_blank" rel="noopener noreferrer">https://github.com/UOA-CS732-S1-2025/group-project-ornate-ostriches</a></p>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      <div className="wave-divider">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
          <path fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,133.3C672,139,768,181,864,197.3C960,213,1056,203,1152,176C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
      </div>
    </div>
  );
};

export default ContactUs;