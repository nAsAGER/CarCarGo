import React, { useEffect, useRef, useState } from 'react';
import styles from './AddressInput.module.css';
import { Loader } from '@googlemaps/js-api-loader';

const AddressInput = ({ onAddressSelect, defaultValue = '' }) => {
  const inputRef = useRef(null);
  const [inputValue, setInputValue] = useState(defaultValue);
  const [location, setLocation] = useState(null); // 经纬度

  useEffect(() => {
    setInputValue(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    const loader = new Loader({
      apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
      version: 'weekly',
      libraries: ['places'],
      language: 'en'
    });

    loader.load().then(() => {
      if (!inputRef.current || !window.google) return;

      const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
        types: ['address'],
        componentRestrictions: { country: 'nz' }
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place && place.formatted_address && place.geometry) {
          const selected = {
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          };
          setInputValue(place.formatted_address);
          setLocation({ lat: selected.lat, lng: selected.lng });
          onAddressSelect(selected);
        }
      });

      // 初始 geocode
      if (defaultValue) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ address: defaultValue }, (results, status) => {
          if (status === 'OK' && results[0]) {
            const result = results[0];
            const location = result.geometry.location;
            const selected = {
              address: result.formatted_address,
              lat: location.lat(),
              lng: location.lng()
            };
            setLocation({ lat: selected.lat, lng: selected.lng });
            onAddressSelect(selected);
          }
        });
      }
    }).catch((err) => {
      console.error('Failed to load Google Maps API:', err);
    });
  }, [defaultValue]);

  const handleClear = () => {
    setInputValue('');
    setLocation(null);
    onAddressSelect({ address: '', lat: null, lng: null });
  };

  return (
    <div className={styles.addressInputContainer}>
      <div className={styles.inputRow}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter meet-up location"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className={styles.addressInput}
        />
        {inputValue && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={handleClear}
          >
            Clear
          </button>
        )}
      </div>
      {location && (
        <div className={styles.mapPreview}>
          <iframe
            width="100%"
            height="200"
            loading="lazy"
            src={`https://www.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
          ></iframe>
        </div>
      )}
    </div>
  );
};

export default AddressInput;
