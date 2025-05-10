import React, { useState } from 'react';
import { Button, Modal, Form, Toast, ToastContainer } from 'react-bootstrap';
import axios from 'axios';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import './PassengerActionButton.css';

// 创建带有默认认证头的axios实例
const api = axios.create({
  baseURL: 'http://localhost:3000',  // 添加后端服务器的基础URL
  headers: {
    'Content-Type': 'application/json',
  }
});

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const libraries = ['places'];

// 添加状态管理对象
const TRIP_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  FINISHED: 'finished',
  CANCELLED: 'cancelled',
  PROGRESSING: 'progressing'
};

const STATUS_CONFIG = {
  [TRIP_STATUS.PENDING]: {
    button: {
      variant: 'warning',
      text: 'Cancel Request',
      action: 'handleCancelRequest'
    },
    message: {
      text: 'Your request is pending',
      variant: 'warning'
    }
  },
  [TRIP_STATUS.ACCEPTED]: {
    button: {
      variant: 'danger',
      text: 'Leave Trip',
      action: 'handleLeaveTrip'
    },
    message: {
      text: 'You have joined this trip',
      variant: 'success'
    }
  },
  [TRIP_STATUS.REJECTED]: {
    button: null,
    message: {
      text: 'Your request has been declined',
      variant: 'danger'
    }
  },
  [TRIP_STATUS.FINISHED]: {
    button: null,
    message: {
      text: 'You have completed this trip',
      variant: 'success'
    }
  },
  [TRIP_STATUS.CANCELLED]: {
    button: null,
    message: {
      text: 'This trip has been cancelled',
      variant: 'danger'
    }
  },
  [TRIP_STATUS.PROGRESSING]: {
    button: {
      variant: 'success',
      text: 'Finish Trip',
      action: 'handleFinishTrip'
    },
    message: {
      text: 'Trip is in progress. Please click "Finish Trip" when you reach your destination',
      variant: 'info'
    }
  }
};

const PassengerActionButton = ({ trip, userId, requestStatus, onStatusChange }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [autocomplete, setAutocomplete] = useState(null);
  const [formData, setFormData] = useState({
    luggage: [],
    drop_off_point: '',
    drop_off_coordinates: null
  });
  const [notification, setNotification] = useState({
    show: false,
    message: '',
    type: 'error'
  });

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg',
    libraries
  });

  const luggageSizeOptions = [
    { value: '≤22"', label: '≤22"', description: 'Carry-on size' },
    { value: '23-26"', label: '23-26"', description: 'Checked luggage' },
    { value: '≥27"', label: '≥27"', description: 'Oversized luggage' }
  ];

  // 显示通知的辅助函数
  const showNotification = (message, type = 'error') => {
    setNotification({
      show: true,
      message,
      type
    });
  };

  // 处理错误通知
  const handleError = (error) => {
    console.error('操作失败:', error);
    const errorMessage = error.response?.data?.message || error.message || '操作失败，请重试';
    showNotification(errorMessage, 'error');
  };

  // 处理成功通知
  const handleSuccess = (message) => {
    showNotification(message, 'success');
  };

  const handleJoinTrip = async () => {
    setShowModal(true);
  };

  const onLoad = (autocomplete) => {
    setAutocomplete(autocomplete);
  };

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        setFormData({
          ...formData,
          drop_off_point: place.formatted_address,
          drop_off_coordinates: {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          }
        });
      }
    }
  };

  const handleSubmit = async () => {
    try {
      console.log('=== 开始提交乘客请求 ===');
      console.log('行程信息:', trip);
      console.log('行程ID:', trip._id);
      console.log('用户ID:', userId);
      console.log('表单数据:', formData);
      console.log('行李信息:', formData.luggage);
      console.log('下车地点:', formData.drop_off_point);
      console.log('下车地点坐标:', formData.drop_off_coordinates);

      // 检查认证token
      const token = localStorage.getItem('token');
      console.log('认证token:', token ? '存在' : '不存在');

      if (!trip._id) {
        throw new Error('无效的行程ID');
      }

      if (!userId) {
        throw new Error('无效的用户ID');
      }

      if (!formData.luggage || formData.luggage.length === 0) {
        throw new Error('请选择行李信息');
      }

      if (!formData.drop_off_point) {
        throw new Error('请选择下车地点');
      }

      setLoading(true);
      console.log('准备发送请求到服务器...');
      
      // 确保行李信息格式正确
      const luggage = formData.luggage.map(item => ({
        size: item.size
      }));

      const requestData = {
        trip_id: trip._id,
        luggage,
        drop_off_point: formData.drop_off_point,
        drop_off_coordinates: formData.drop_off_coordinates
      };

      console.log('请求数据:', requestData);
      console.log('请求URL:', '/api/trips/trip-passengers');
      console.log('请求方法:', 'POST');
      console.log('请求头:', api.defaults.headers);

      const response = await api.post('/api/trips/trip-passengers', requestData);
      console.log('服务器响应:', response.data);
      onStatusChange('pending');
      setShowModal(false);
      handleSuccess('请求已提交，等待司机确认');
    } catch (error) {
      console.error('提交请求失败:', error);
      console.error('错误详情:', error);
      handleError(error);
    } finally {
      setLoading(false);
      console.log('请求处理完成');
    }
  };

  const handleCancelRequest = async () => {
    try {
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange('cancelled');
      handleSuccess('已取消请求');
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTrip = async () => {
    try {
      console.log('=== 开始离开行程 ===');
      console.log('完整的行程对象:', JSON.stringify(trip, null, 2));
      console.log('完整的用户ID:', userId);
      console.log('完整的请求状态:', requestStatus);

      // 检查 trip 对象
      if (!trip) {
        console.error('trip 对象为空');
        showNotification('行程信息不存在', 'error');
        return;
      }

      // 检查 trip._id
      if (!trip._id) {
        console.error('trip._id 不存在');
        showNotification('行程ID不存在', 'error');
        return;
      }

      // 检查 userId
      if (!userId) {
        console.error('userId 不存在');
        showNotification('用户ID不存在', 'error');
        return;
      }

      // 检查 requestStatus
      if (!requestStatus) {
        console.error('requestStatus 不存在');
        showNotification('请求状态不存在', 'error');
        return;
      }

      // 检查行程状态
      if (!trip.status) {
        console.error('trip.status 不存在');
        showNotification('行程状态不存在', 'error');
        return;
      }

      // 检查是否可以离开行程
      if (trip.status === 'in_progress' || trip.status === 'progressing') {
        console.error('行程正在进行中，无法离开');
        showNotification('行程正在进行中，无法离开', 'error');
        return;
      }

      if (trip.status === 'finished') {
        console.error('行程已结束，无法离开');
        showNotification('行程已结束，无法离开', 'error');
        return;
      }

      if (trip.status === 'cancelled') {
        console.error('行程已取消，无法离开');
        showNotification('行程已取消，无法离开', 'error');
        return;
      }

      // 检查请求状态 - 只有在 accepted 状态下才能离开
      if (requestStatus !== 'accepted') {
        console.error('当前请求状态不允许离开:', requestStatus);
        showNotification('只有在已接受的状态下才能离开行程', 'error');
        return;
      }

      setLoading(true);
      console.log('准备发送请求到服务器...');
      const url = `/api/trips/${trip._id}/passengers/${userId}/leave`;
      console.log('请求URL:', url);
      
      const response = await api.put(url);
      console.log('服务器响应:', response.data);
      
      onStatusChange('cancelled');
      handleSuccess('已离开行程');
    } catch (error) {
      console.error('离开行程失败:', error);
      console.error('错误详情:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config,
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      });
      handleError(error);
    } finally {
      setLoading(false);
      console.log('离开行程操作完成');
    }
  };

  const handleFinishTrip = async () => {
    try {
      console.log('=== 开始完成行程 ===');
      console.log('完整的行程对象:', JSON.stringify(trip, null, 2));
      console.log('完整的用户ID:', userId);
      console.log('完整的请求状态:', requestStatus);

      // 检查 trip 对象
      if (!trip) {
        console.error('trip 对象为空');
        showNotification('行程信息不存在', 'error');
        return;
      }

      // 检查 trip._id
      if (!trip._id) {
        console.error('trip._id 不存在');
        showNotification('行程ID不存在', 'error');
        return;
      }

      // 检查 userId
      if (!userId) {
        console.error('userId 不存在');
        showNotification('用户ID不存在', 'error');
        return;
      }

      // 检查 requestStatus
      if (!requestStatus) {
        console.error('requestStatus 不存在');
        showNotification('请求状态不存在', 'error');
        return;
      }

      // 检查行程状态
      if (!trip.status) {
        console.error('trip.status 不存在');
        showNotification('行程状态不存在', 'error');
        return;
      }

      // 检查是否可以完成行程
      if (trip.status !== 'in_progress' && trip.status !== 'progressing') {
        console.error('行程状态不正确:', trip.status);
        showNotification('只有在进行中的行程才能完成', 'error');
        return;
      }

      // 检查请求状态 - 只有在 progressing 状态下才能完成
      if (requestStatus !== 'progressing') {
        console.error('当前请求状态不允许完成:', requestStatus);
        showNotification('只有在进行中的状态才能完成行程', 'error');
        return;
      }

      setLoading(true);
      console.log('准备发送请求到服务器...');
      const url = `/api/trips/${trip._id}/passengers/${userId}/finish`;
      console.log('请求URL:', url);
      
      const response = await api.put(url);
      console.log('服务器响应:', response.data);
      
      onStatusChange('finished');
      handleSuccess('行程已完成');
    } catch (error) {
      console.error('完成行程失败:', error);
      console.error('错误详情:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config,
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      });
      handleError(error);
    } finally {
      setLoading(false);
      console.log('完成行程操作完成');
    }
  };

  const handleAddLuggage = () => {
    console.log('添加行李前的状态:', JSON.stringify(formData.luggage, null, 2));
    const newLuggage = [...formData.luggage, { size: '≤22"' }];
    console.log('添加行李后的状态:', JSON.stringify(newLuggage, null, 2));
    setFormData({
      ...formData,
      luggage: newLuggage
    });
  };

  const handleRemoveLuggage = (index) => {
    const newLuggage = formData.luggage.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      luggage: newLuggage
    });
  };

  const handleLuggageSizeChange = (index, size) => {
    console.log('修改行李尺寸:', { index, oldSize: formData.luggage[index].size, newSize: size });
    const newLuggage = formData.luggage.map((item, i) => 
      i === index ? { ...item, size } : item
    );
    console.log('修改后的行李列表:', JSON.stringify(newLuggage, null, 2));
    setFormData({
      ...formData,
      luggage: newLuggage
    });
  };

  const renderButton = () => {
    if (loading) {
      return <Button variant="secondary" disabled>Loading...</Button>;
    }

    if (trip.status === 'cancelled') {
      return null;
    }

    if (trip.status === 'finished') {
      return null;
    }

    // 根据请求状态显示不同的按钮
    switch (requestStatus) {
      case 'accepted':
        return (
          <Button 
            variant="danger" 
            onClick={handleLeaveTrip}
            disabled={loading}
          >
            {loading ? 'Leaving...' : 'Leave Trip'}
          </Button>
        );
      case 'progressing':
        return (
          <div>
            <Button variant="info" disabled>
              Trip in Progress
            </Button>
            <Button 
              variant="success" 
              onClick={handleFinishTrip}
              className="ms-2"
              disabled={loading}
            >
              {loading ? 'Finishing...' : 'Finish Trip'}
            </Button>
          </div>
        );
      case 'rejected':
        return null;
      case 'finished':
        return null;
      case 'cancelled':
        return null;
      default:
        return (
          <Button 
            variant="primary" 
            onClick={handleJoinTrip}
            disabled={loading}
          >
            {loading ? 'Joining...' : 'Join Trip'}
          </Button>
        );
    }
  };

  const renderStatusMessage = () => {
    if (trip.status === 'cancelled') {
      return <div className="status-message text-danger">This trip has been cancelled by the driver</div>;
    }

    if (trip.status === 'finished') {
      return <div className="status-message text-success">This trip has been completed</div>;
    }

    if (trip.status === 'progressing') {
      return <div className="status-message text-info">Trip is in progress. Please click "Finish Trip" when you reach your destination</div>;
    }

    const statusConfig = STATUS_CONFIG[requestStatus];
    if (!statusConfig) return null;

    return (
      <>
        <div className={`status-message text-${statusConfig.message.variant}`}>
          {statusConfig.message.text}
        </div>
        {requestStatus === TRIP_STATUS.ACCEPTED && trip.avali_seat === 0 && (
          <div className="status-message text-warning">This trip has reached maximum capacity</div>
        )}
      </>
    );
  };

  if (loadError) {
    console.error('Error loading Google Maps:', loadError);
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <div className="passenger-action-section">
      {renderButton()}
      {renderStatusMessage()}

      <ToastContainer position="top-end" className="p-3">
        <Toast 
          show={notification.show} 
          onClose={() => setNotification({ ...notification, show: false })}
          delay={3000} 
          autohide
          bg={notification.type}
          className="text-white"
        >
          <Toast.Header closeButton>
            <strong className="me-auto">
              {notification.type === 'error' ? '错误' : 
               notification.type === 'success' ? '成功' : '提示'}
            </strong>
          </Toast.Header>
          <Toast.Body>{notification.message}</Toast.Body>
        </Toast>
      </ToastContainer>

      <Modal show={showModal} onHide={() => setShowModal(false)} className="places-modal">
        <Modal.Header closeButton>
          <Modal.Title>Join Trip</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label className="mb-0">Luggage</Form.Label>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={handleAddLuggage}
                  disabled={loading}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Add
                </Button>
              </div>
              {formData.luggage.map((item, index) => (
                <div key={index} className="d-flex align-items-center mb-2">
                  <Form.Select
                    value={item.size}
                    onChange={(e) => handleLuggageSizeChange(index, e.target.value)}
                    className="me-2"
                    disabled={loading}
                  >
                    {luggageSizeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label} - {option.description}
                      </option>
                    ))}
                  </Form.Select>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleRemoveLuggage(index)}
                    disabled={loading}
                  >
                    <i className="bi bi-trash"></i>
                  </Button>
                </div>
              ))}
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Drop-off Point</Form.Label>
              <Autocomplete
                onLoad={onLoad}
                onPlaceChanged={onPlaceChanged}
              >
                <Form.Control
                  type="text"
                  placeholder="Enter drop-off location"
                  value={formData.drop_off_point}
                  onChange={(e) => setFormData({
                    ...formData,
                    drop_off_point: e.target.value
                  })}
                  disabled={loading}
                />
              </Autocomplete>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowModal(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmit}
            disabled={loading || !formData.drop_off_point || formData.luggage.length === 0}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PassengerActionButton;