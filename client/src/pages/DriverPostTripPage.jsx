import React, { useState, useEffect } from 'react';
import styles from './DriverPostTripPage.module.css';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { DateTime } from 'luxon';  // 需要先安装：npm install luxon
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

  // 获取城市数据
  useEffect(() => {
    axios.get('/api/trips/cities')
      .then(res => setCities(res.data.map(c => c.name)))
      .catch(() => alert('Failed to load cities'));
  }, []);

  // 获取司机seat_count
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    axios.get(`/api/profile/${userId}`)
      .then(res => {
        // 兼容Profile.jsx结构
        const vehicle = res.data.Vehicle?.[0];
        if (vehicle && vehicle.seat_count) {
          setSeatCount(vehicle.seat_count);
        }
      })
      .catch(() => {});
  }, []);

  // 校验可用座位数
  const handleSeatChange = (e) => {
    const value = Number(e.target.value);
    if (seatCount && value > seatCount - 1) {
      setSeatError(`可用座位不能超过注册车辆座位数`);
      setError('avali_seat', { type: 'manual', message: '超出最大座位数' });
    } else {
      setSeatError('');
      clearErrors('avali_seat');
    }
  };

  const onSubmit = async (data) => {
    if (seatCount && Number(data.avali_seat) > seatCount - 1) {
      setSeatError(`可用座位不能超过注册车辆座位数`);
      setError('avali_seat', { type: 'manual', message: '超出最大座位数' });
      return;
    }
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
      console.log('!!!!!formData 内容:', formData);

      const response = await axios.post('/api/trips', formData, {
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

          {/* 出发地 */}
          <label className={styles.label}>Departure:
            <select {...register("departure", { required: true })} className={styles.input}>
              <option value="">Select location</option>
              {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            {errors.departure && <span className={styles.error}>Please select a departure location</span>}
          </label>

          {/* 出发时间 */}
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

          {/* 目的地 */}
          <label className={styles.label}>Destination:
            <select {...register("destination", { required: true })} className={styles.input}>
              <option value="">Select destination</option>
              {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            {errors.destination && <span className={styles.error}>Please select a destination</span>}
          </label>

          {/* 集合点 */}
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

          {/* 可载人数 */}
          <label className={styles.label}>Available Seats:
            <input type="number" min="1" max={seatCount ? seatCount - 1 : undefined} {...register("avali_seat", { required: true })} className={styles.input} onChange={handleSeatChange} />
            {errors.avali_seat && <span className={styles.error}>请输入有效的座位数</span>}
            {seatError && <span className={styles.error}>{seatError}</span>}
          </label>

          {/* 可携带宠物 */}
          <label className={styles.label}>Pets Allowed:
            <select {...register("pet_allow", { required: true })} className={styles.input}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {errors.pet_allow && <span className={styles.error}>Please select an option</span>}
          </label>

          {/* 价格 */}
          <label className={styles.label}>Price (NZD/person):
            <input type="number" step="0.1" min="0" {...register("price_per_seat", { required: true })} className={styles.input} />
            {errors.price_per_seat && <span className={styles.error}>Please enter a valid price</span>}
          </label>

          {/* 附加说明 */}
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
