import React, { useState } from 'react';
import { Button, Modal, Form, Toast, ToastContainer } from 'react-bootstrap';
import axios from 'axios';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import './PassengerActionButton.css';
import { useSocket } from '../contexts/SocketContext';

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

const PassengerActionButton = ({ trip, userId, requestStatus, onStatusChange, userData }) => {
  console.log('11111111112222222PassengerActionButton props - requestStatus:', requestStatus);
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

  const socket = useSocket();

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
    console.error('Operation failed:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Operation failed, please try again';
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
    // 将 requestData 的定义移到 try-catch 块外面
    const requestData = {
      trip_id: trip._id,
      luggage: formData.luggage,
      drop_off_point: formData.drop_off_point,
      drop_off_coordinates: formData.drop_off_coordinates
    };

    try {
      console.log('提交请求数据:', {
        trip,
        userId,
        luggage: formData.luggage,
        dropOffPoint: formData.drop_off_point
      });

      if (!trip?._id || !userId || !formData.luggage || !formData.drop_off_point) {
        console.error('缺少必要数据:', { tripId: trip?._id, userId, luggage: formData.luggage, dropOffPoint: formData.drop_off_point });
        return;
      }

      console.log('发送请求到:', '/api/trips/trip-passengers');
      console.log('请求数据:', requestData);

      const response = await api.post('/api/trips/trip-passengers', requestData);
      console.log('服务器响应:', response.data);

      if (response.data) {
        onStatusChange('pending');
        handleSuccess('Request submitted, waiting for driver confirmation');
        setShowModal(false);
        
        console.log('发送 Socket.IO 乘客请求事件:', {
          tripId: trip._id,
          passengerId: userId,
          luggage: formData.luggage,
          dropOffPoint: formData.drop_off_point
        });
        // 发送 Socket.IO 事件
        console.log('444444444');
        console.log(socket.connected);
        socket.emit('requestJoinTrip', {
          tripId: trip._id,
          passengerId: userId,
          luggage: formData.luggage,
          dropOffPoint: formData.drop_off_point,
          passengerName: userData.name,
          email: userData.email,
          phone: userData.phone_number,
        });
        console.log('555555555');
        console.log(socket.connected);
      }

    } catch (error) {
      console.error('提交请求时发生错误:', error);
      console.error('错误详情:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // 如果是400错误且消息包含"Request already exists"，说明是重复请求
      if (error.response?.status === 400 && error.response?.data?.message === 'Request already exists') {
        console.log('检测到重复请求，尝试取消并重新申请...');
        try {
          // 先取消现有请求
          console.log('正在取消现有请求...');
          const cancelResponse = await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
            reason: 'passenger_cancelled'
          });
          console.log('取消请求成功:', cancelResponse.data);
          
          // 等待一小段时间确保取消操作完成
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // 然后重新提交请求
          console.log('正在重新提交请求...');
          const retryResponse = await api.post('/api/trips/trip-passengers', requestData);
          console.log('重新提交请求成功:', retryResponse.data);
          
          if (retryResponse.data) {
            onStatusChange('pending');
            handleSuccess('Request resubmitted, waiting for driver confirmation');
            setShowModal(false);

            console.log('33333333');
            console.log(socket.connected);
            // 发送 Socket.IO 事件
            socket.emit('requestJoinTrip', {
              tripId: trip._id,
              passengerId: userId,
              luggage: formData.luggage,
              dropOffPoint: formData.drop_off_point
            });
            console.log(socket.connected);
          }
        } catch (retryError) {
          console.error('重试过程中发生错误:', retryError);
          console.error('重试错误详情:', {
            message: retryError.message,
            response: retryError.response?.data,
            status: retryError.response?.status
          });
          
          // 如果是取消请求失败，可能是因为请求已经不存在
          if (retryError.response?.status === 404) {
            console.log('原请求已不存在，直接尝试重新提交...');
            try {
              const directRetryResponse = await api.post('/api/trips/trip-passengers', requestData);
              if (directRetryResponse.data) {
                onStatusChange('pending');
                handleSuccess('Request submitted, waiting for driver confirmation');
                setShowModal(false);
                
                // 发送 Socket.IO 事件
                socket.emit('requestJoinTrip', {
                  tripId: trip._id,
                  passengerId: userId,
                  luggage: formData.luggage,
                  dropOffPoint: formData.drop_off_point
                });
              }
            } catch (directRetryError) {
              handleError(directRetryError);
            }
          } else {
            handleError(retryError);
          }
        }
      } else {
        handleError(error);
      }
    }
  };

  const handleCancelRequest = async () => {
    try {
      setShowModal(false);
      setLoading(true);
      // 使用正确的取消请求端点
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange(null);
      handleSuccess('Request cancelled');

      // 发送 Socket.IO 事件
      console.log("cancel999999999999999999");
      socket.emit('passengerCancelTrip', {
        tripId: trip._id,
        passengerId: userId
      });

    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTrip = async () => {
    try {
      setLoading(true);
      // 使用取消请求的API端点
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange(null);
      handleSuccess('You have left the trip');
      
      // 发送 Socket.IO 事件
      socket.emit('leaveTrip', {
        tripId: trip._id,
        passengerId: userId
      });
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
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
        console.error('trip object is empty');
        showNotification('Trip information does not exist', 'error');
        return;
      }

      // 检查 trip._id
      if (!trip._id) {
        console.error('trip._id does not exist');
        showNotification('Trip ID does not exist', 'error');
        return;
      }

      // 检查 userId
      if (!userId) {
        console.error('userId does not exist');
        showNotification('User ID does not exist', 'error');
        return;
      }

      // 检查 requestStatus
      if (!requestStatus) {
        console.error('requestStatus does not exist');
        showNotification('Request status does not exist', 'error');
        return;
      }

      // 检查是否可以完成行程 - 只有在 progressing 状态下才能完成
      if (requestStatus !== 'progressing') {
        console.error('Current request status does not allow completion:', requestStatus);
        showNotification('Trip can only be completed when in progress', 'error');
        return;
      }

      setLoading(true);
      console.log('准备发送请求到服务器...');
      const url = `/api/trips/${trip._id}/passengers/${userId}/finish`;
      console.log('请求URL:', url);
      
      try {
        const response = await api.put(url);
        console.log('服务器响应:', response.data);
        
        if (response.data) {
          onStatusChange('finished');
          handleSuccess('Trip completed');
        } else {
          throw new Error('Server response data is empty');
        }
      } catch (apiError) {
        console.error('API调用失败:', apiError);
        console.error('错误详情:', {
          message: apiError.message,
          response: apiError.response?.data,
          status: apiError.response?.status,
          config: apiError.config,
          url: apiError.config?.url,
          method: apiError.config?.method,
          headers: apiError.config?.headers
        });
        throw apiError;
      }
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
    console.log('=== 渲染按钮 ===');
    console.log('当前requestStatus:', requestStatus);
    console.log('当前trip.status:', trip.status);

    if (loading) {
      return <Button variant="secondary" disabled>Loading...</Button>;
    }

    // 组合条件判断
    if (requestStatus === 'rejected') {
      return null;
    }

    if (requestStatus === 'finished' || trip.status === 'finished') {
      return null;
    }

    if (requestStatus === 'cancelled' || trip.status === 'cancelled') {
      return null;
    }

    if (trip.status === 'progressing') {
      return (
        <Button 
          variant="success" 
          onClick={handleFinishTrip}
          disabled={loading}
        >
          {loading ? 'Finishing...' : 'Finish Trip'}
        </Button>
      );
    }

    if (requestStatus === 'pending') {
      return (
        <Button 
          variant="warning" 
          onClick={handleCancelRequest}
          disabled={loading}
        >
          {loading ? 'Cancelling...' : 'Cancel Request'}
        </Button>
      );
    }

    if (requestStatus === 'accepted') {
      return (
        <Button 
          variant="danger" 
          onClick={handleLeaveTrip}
          disabled={loading}
        >
          {loading ? 'Leaving...' : 'Leave Trip'}
        </Button>
      );
    }




    return (
      <Button 
        variant="primary" 
        onClick={handleJoinTrip}
        disabled={loading}
      >
        {loading ? 'Joining...' : 'Join Trip'}
      </Button>
    );
  };

  const renderStatusMessage = () => {
    // 组合条件判断
    console.log('=== 渲染状态消息 ===');
    console.log('当前requestStatus:', requestStatus);
    console.log('当前trip.status:', trip.status);

    const statusConfig = STATUS_CONFIG[requestStatus];
    if (statusConfig) {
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
    }
    
    if (requestStatus === 'finished' || trip.status === 'finished') {
      return <div className="status-message text-success">This trip has been completed</div>;
    }

    if (requestStatus === 'cancelled' || trip.status === 'cancelled') {
      return <div className="status-message text-danger">This trip has been cancelled by the driver</div>;
    }

    if (trip.status === 'progressing') {
      return <div className="status-message text-info">Trip is in progress. Please click "Finish Trip" when you reach your destination</div>;
    }

    


    return null;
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
              {notification.type === 'error' ? 'Error' : 
               notification.type === 'success' ? 'Success' : 'Info'}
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
                  <button
                    className="btn-remove-luggage"
                    onClick={() => handleRemoveLuggage(index)}
                    type="button"
                  >
                    <i className="bi bi-x-lg"></i>
                    Remove
                  </button>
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
            onClick={handleCancelRequest}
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