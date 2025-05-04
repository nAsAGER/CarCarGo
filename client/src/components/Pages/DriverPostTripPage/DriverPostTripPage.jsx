import React, { useState } from 'react';
import styles from './DriverPostTripPage.module.css';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { DateTime } from 'luxon';  // 需要先安装：npm install luxon
import woolworthsStores from '../../../data/woolworths.json';

const LOCATIONS = [
  'Auckland', 'Hamilton', 'Tauranga', 'Rotorua', 'Taupō', 'Napier', 'Hastings', 'New Plymouth', 'Whanganui', 
  'Palmerston North', 'Wellington', 'Lower Hutt', 'Upper Hutt', 'Porirua', 'Whangārei', 'Kerikeri', 'Kaitaia', 'Masterton',
  'Gisborne', 'Hokitika', 'Kapiti Coast', 'Cambridge'
];

function formatDateTime(isoString) {
  return DateTime.fromISO(isoString, { zone: 'Pacific/Auckland' })
  .toFormat('yyyy-MM-dd HH:mm');
}

export default function DriverPostTripPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [formData, setFormData] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (data) => {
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

      await axios.post('/api/trips', formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });

      alert('Trip posted successfully!');
      window.location.href = '/my-trips';
    } catch (err) {
      alert('Failed to post. Please try again later.');
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Post a Trip</h2>

      {!submitted ? (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>

          {/* 出发地 */}
          <label className={styles.label}>Departure:
            <select {...register("from", { required: true })} className={styles.input}>
              <option value="">Select location</option>
              {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
            {errors.from && <span className={styles.error}>Please select a departure location</span>}
          </label>

          {/* 出发时间 */}
          <label className={styles.label}>Departure Time:
            <input type="datetime-local" {...register("departureTime", { required: true })} className={styles.input} />
            {errors.departureTime && <span className={styles.error}>Please select a time</span>}
          </label>

          {/* 目的地 */}
          {/* <label className={styles.label}>Destination:
            <select {...register("to", { required: true })} className={styles.input}>
              <option value="">Select location</option>
              {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
            {errors.to && <span className={styles.error}>Please select a destination</span>}
          </label> */}
         <label className={styles.label}>Destination (Woolworths store):
            <select {...register("to", { required: true })} className={styles.input}>
              <option value="">Select a location</option>
              {woolworthsStores.map((item, idx) => (
                <option key={idx} value={`${item.city} - ${item.store}`}>
                  {item.city} - {item.store}
                </option>
              ))}
            </select>
            {errors.to && <span className={styles.error}>Please select a destination</span>}
          </label>

          {/* 集合点 */}
          <label className={styles.label}>Meet-up Point:
            <input type="text" {...register("meetPoint", { required: true })} className={styles.input} />
            {errors.meetPoint && <span className={styles.error}>Please enter a meet-up point</span>}
          </label>

          {/* 可载人数 */}
          <label className={styles.label}>Available Seats:
            <input type="number" min="1" {...register("seats", { required: true, min: 1 })} className={styles.input} />
            {errors.seats && <span className={styles.error}>Please enter a valid seat number</span>}
          </label>

          {/* 可携带行李件数 */}
          <label className={styles.label}>Luggage (24-inch units):
            <input type="number" min="0" {...register("luggage", { required: true, min: 0 })} className={styles.input} />
            {errors.luggage && <span className={styles.error}>Please enter a valid luggage count</span>}
          </label>

          {/* 可携带宠物 */}
          <label className={styles.label}>Pets Allowed:
            <select {...register("petAllowed", { required: true })} className={styles.input}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {errors.petAllowed && <span className={styles.error}>Please select an option</span>}
          </label>

          {/* 价格 */}
          <label className={styles.label}>Price (NZD/person):
            <input type="number" step="0.1" min="0" {...register("price", { required: true, min: 0 })} className={styles.input} />
            {errors.price && <span className={styles.error}>Please enter a valid price</span>}
          </label>

          {/* 附加说明 */}
          <label className={styles.label}>Additional Notes:
            <textarea {...register("note")} className={styles.textarea} />
          </label>
          <button type="submit" className={`${styles.button} ${styles.fullWidth}`}>Submit Trip</button>
        </form>
      ) : (
        <div className={styles.confirm}>
          <h3>Please confirm the following information:</h3>
          <div className={styles.previewBox}>
            <ul className={styles.previewList}>
              <li><strong>Departure:</strong> {formData.from}</li>
              <li><strong>Destination:</strong> {formData.to}</li>
              <li><strong>Meet-up Point:</strong> {formData.meetPoint}</li>
              <li><strong>Departure Time:</strong> {formatDateTime(formData.departureTime)}</li>
              <li><strong>Available Seats:</strong> {formData.seats} </li>
              <li><strong>Luggage:</strong> {formData.luggage} </li>
              <li><strong>Pets Allowed:</strong> {formData.petAllowed === 'yes' ? 'Yes' : 'No'}</li>
              <li><strong>Price:</strong> {formData.price} NZD/person</li>
              {formData.note && <li><strong>Notes:</strong> {formData.note}</li>}
            </ul>
          </div>
          <div className={styles.confirmButtons}>
            <button onClick={confirmSubmit} className={styles.button}>Confirm & Submit</button>
            <button onClick={() => setSubmitted(false)} className={styles.buttonCancel}>Edit</button>
          </div>
        </div>
      )}
    </div>
  );
}
