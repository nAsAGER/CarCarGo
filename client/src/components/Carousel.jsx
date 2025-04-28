import React, { useState, useEffect } from 'react';

const slides = [
  {
    image: 'https://w.wallhaven.cc/full/5g/wallhaven-5g22q5.png',
    title: 'asdfafasdgas',
    subtitle: 'dsagsagae'
  },
  {
    image: 'https://w.wallhaven.cc/full/o5/wallhaven-o5ov3l.jpg',
    title: 'asdfasgeaag',
    subtitle: 'fsdgweags'
  },
  {
    image: 'https://w.wallhaven.cc/full/qz/wallhaven-qz13pl.jpg',
    title: 'grgfagdf',
    subtitle: 'adsgragrdfsh'
  }
];

export default function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  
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
            <button className="btn hero-button">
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
