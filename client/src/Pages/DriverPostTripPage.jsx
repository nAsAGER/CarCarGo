import React, { useState, useEffect } from 'react';
import styles from './DriverPostTripPage.module.css';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { DateTime } from 'luxon';
import AddressInput from '../Forms/AddressInput';

function formatDateTime(isoString) {
  return DateTime.fromISO(isoString, { zone: 'Pacific/Auckland' })
  .toFormat('yyyy-MM-dd HH:mm');
}

export default function DriverPostTripPage() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    setValue,
    trigger,
    setError,
    clearErrors
  } = useForm();
  const [formData, setFormData] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [cities, setCities] = useState([]);
  const [seatCount, setSeatCount] = useState(null);
  const [seatError, setSeatError] = useState('');

  // get cities
  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/cities`)
      .then(res => setCities(res.data.map(c => c.name)))
      .catch(() => alert('Failed to load cities'));
  }, []);

  // get driver's seat_count
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    axios.get(`${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`)
      .then(res => {
        const vehicle = res.data.Vehicle?.[0];
        if (vehicle && vehicle.seat_count) {
          setSeatCount(vehicle.seat_count);
        }
      })
      .catch(() => {});
  }, []);

  // validate available seats
  const handleSeatChange = (e) => {
    const value = Number(e.target.value);
    if (seatCount && value > seatCount - 1) {
      setSeatError(`cannot exceed the number of vehicle seats`);
      setError('avali_seat', { type: 'manual', message: 'Exceed the maximum number of seats' });
    } else {
      setSeatError('');
      clearErrors('avali_seat');
    }
  };

  const onSubmit = async (data) => {
    const valid = await trigger(['meet_up_point']);
    if (!valid) return;
    setFormData(data);
    setSubmitted(true);
  };

  const confirmSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please log in first.');
        return;
      }

      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });

      alert('Trip posted successfully!');
      window.location.href = `/driver/trips/${response.data.trip._id}`;
    } catch (err) {
      alert('Failed to post. Please try again later.');
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Post a Trip</h2>

      {!submitted ? (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>

          {/* departure */}
          <label className={styles.label}>Departure:
            <select {...register("departure", { required: true })} className={styles.input}>
              <option value="">Select location</option>
              {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            {errors.departure && <span className={styles.error}>Please select a departure location</span>}
          </label>

          {/* departure time */}
          <label className={styles.label}>Departure Time:
            <input
              type="datetime-local"
              min={DateTime.now().setZone('Pacific/Auckland').toFormat("yyyy-MM-dd'T'HH:mm")}
              {...register("departure_time", { required: true })}
              className={styles.input}
            />
            {errors.departure_time && (
              <span className={styles.error}>Please select a valid future time</span>
            )}
          </label>

          {/* destination */}
          <label className={styles.label}>Destination:
            <select {...register("destination", { required: true })} className={styles.input}>
              <option value="">Select destination</option>
              {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            {errors.destination && <span className={styles.error}>Please select a destination</span>}
          </label>

          {/* meet-up point */}
          <label className={styles.label}>Meet-up Point:
            <AddressInput
              key={formData?.meet_up_point || 'empty'}
              defaultValue={formData?.meet_up_point || ''}
              onAddressSelect={({ address, lat, lng }) => {
                setValue("meet_up_point", address, { shouldValidate: true });
                setValue("meetPointLat", lat);
                setValue("meetPointLng", lng);
                trigger("meet_up_point");
              }}
            />
            <input type="hidden" {...register("meet_up_point", { required: true })} />
            <input type="hidden" {...register("meetPointLat")} />
            <input type="hidden" {...register("meetPointLng")} />
            {errors.meet_up_point && <span className={styles.error}>Please fill in a valid address</span>}
          </label>

          {/* available seats */}
          <label className={styles.label}>Available Seats:
            <input type="number" min="1" max={seatCount ? seatCount - 1 : undefined} {...register("avali_seat", { required: true })} className={styles.input} onChange={handleSeatChange} />
            {errors.avali_seat && <span className={styles.error}>Please enter the number of valid seats</span>}
            {seatError && <span className={styles.error}>{seatError}</span>}
          </label>

          {/* pets allowed */}
          <label className={styles.label}>Pets Allowed:
            <select {...register("pet_allow", { required: true })} className={styles.input}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {errors.pet_allow && <span className={styles.error}>Please select an option</span>}
          </label>

          {/* price */}
          <label className={styles.label}>Price (NZD/person):
            <input type="number" step="0.1" min="0" {...register("price_per_seat", { required: true })} className={styles.input} />
            {errors.price_per_seat && <span className={styles.error}>Please enter a valid price</span>}
          </label>

          {/* additional notes */}
          <label className={styles.label}>Additional Notes:
            <textarea {...register("add_note")} className={styles.textarea} />
          </label>

          <button type="submit" className={`${styles.button} ${styles.fullWidth}`}>Submit Trip</button>
        </form>
      ) : (
        <div className={styles.confirm}>
          <h3>Please confirm the following information:</h3>
          <div className={styles.previewBox}>
            <ul className={styles.previewList}>
              <li><strong>Departure:</strong> {formData.departure}</li>
              <li><strong>Destination:</strong> {formData.destination}</li>
              <li><strong>Meet-up Point:</strong> {formData.meet_up_point}</li>
              <li><strong>Departure Time:</strong> {formatDateTime(formData.departure_time)}</li>
              <li><strong>Available Seats:</strong> {formData.avali_seat} </li>
              <li><strong>Pets Allowed:</strong> {formData.pet_allow === 'yes' ? 'Yes' : 'No'}</li>
              <li><strong>Price:</strong> {formData.price_per_seat} NZD/person</li>
              {formData.add_note && <li><strong>Notes:</strong> {formData.add_note}</li>}
            </ul>
          </div>
          <div className={styles.confirmButtons}>
            <button onClick={confirmSubmit} className={styles.button}>Confirm & Submit</button>
            <button
              onClick={() => {
                if (formData) {
                  Object.entries(formData).forEach(([key, value]) => {
                    setValue(key, value);
                  });
                }
                setSubmitted(false);
              }}
              className={styles.buttonCancel}
            >
              Edit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
