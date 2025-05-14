import React, { useState, useEffect } from 'react';
import { useAuthContext } from '../Contexts/AuthContext';
import { useTripContext } from '../Contexts/TripContext';

const slides = [
  {
    image: 'https://w.wallhaven.cc/full/5g/wallhaven-5g22q5.png',
    title: 'Traveling Between Cities? Make it Affordable & Easy!',
    subtitle: 'Find and book comfortable rides on planned intercity journeys with CarCarGo!'
  },
  {
    image: 'https://w.wallhaven.cc/full/o5/wallhaven-o5ov3l.jpg',
    title: 'Smart Sharing for Every Long Journey!',
    subtitle: 'Unlock value and go green by sharing planned long journeys!'
  },
  {
    image: 'https://w.wallhaven.cc/full/qz/wallhaven-qz13pl.jpg',
    title: 'CarCarGo is ready, all that’s missing is you!',
    subtitle: 'Stop driving solo, come carpool, and have a chat!'
  }
];

export default function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { isLoggedIn, handleLogout } = useAuthContext();

  const { tripData } = useTripContext();
  const hasActiveTrip = !!(tripData && tripData.status === 'progressing');
  const activeTripId = hasActiveTrip && tripData ? tripData._id : null;

  const handleLoginClick = () => {
    window.dispatchEvent(new CustomEvent('openLoginModal'));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="carousel-container">
      {slides.map((slide, index) => (
        <div 
          key={index}
          className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
          style={{ backgroundImage: `url(${slide.image})` }}
        >
          <div className="hero-text">
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-subtitle">{slide.subtitle}</p>
            {/* <button className="btn hero-button">
              Raise Sail!!!
            </button> */}
          </div>
          <div className="hero-button-container text-center">
          <button
            className="btn hero-button"
            onClick={() => {
              if (isLoggedIn) {
                const userType = localStorage.getItem('userType');
                if (userType === 'driver') {
                  if (hasActiveTrip) {
                    window.location.href = `/driver/trips/${activeTripId}`;
                  } else {
                    window.location.href = '/driver-post-trip';
                  }
                } else if (userType === 'passenger') {
                  if (hasActiveTrip) {
                    window.location.href = `/passenger/trips/${activeTripId}`;
                  } else {
                    window.location.href = '/trip-search';
                  }
                }
              } else {
                handleLoginClick();
              }
            }}
          >
            Raise Sail!!!
          </button>
        </div>
        </div>
      ))}

      <div className="carousel-indicators">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`carousel-indicator ${index === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(index)}
            aria-label={`hero ${index + 1}`}
          ></button>
        ))}
      </div>

      <button 
        className="carousel-arrow prev-arrow"
        onClick={() => setCurrentSlide((prev) => 
          (prev - 1 + slides.length) % slides.length
        )}
      >
        &lt;
      </button>
      
      <button 
        className="carousel-arrow next-arrow"
        onClick={() => setCurrentSlide((prev) => 
          (prev + 1) % slides.length
        )}
      >
        &gt;
      </button>
    </div>
  );
}
