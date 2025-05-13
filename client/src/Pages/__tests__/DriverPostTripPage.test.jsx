import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DriverPostTripPage from '../DriverPostTripPage';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

// Mock AddressInput component
vi.mock('../Forms/AddressInput', () => ({
  default: ({ onAddressSelect }) => {
    React.useEffect(() => {
      onAddressSelect({ address: '123 Queen St', lat: 1, lng: 2 });
    }, [onAddressSelect]);
    return <input data-testid="mock-address-input" />;
  }
}));

// 测试数据
const mockFormData = {
  departure: 'Auckland',
  destination: 'Wellington',
  departureTime: '2024-03-25T10:00',
  seats: 3,
  price: 50,
  petsAllowed: true,
  meetupPoint: '123 Queen St'
};

const mockVehicleData = {
  Vehicle: [{ seat_count: 4 }]
};

describe('DriverPostTripPage', () => {
  beforeEach(() => {
    // 设置默认的 API 响应
    mockApiResponse('get', '/api/trips/cities', mockData.cities);
    mockApiResponse('get', '/api/profile/123', mockVehicleData);
    mockApiResponse('post', '/api/trips', { trip: { _id: '123' } });
  });

  describe('表单渲染', () => {
    it('应该正确渲染所有必需的表单字段', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      await waitFor(() => {
        expect(screen.getByText('Select location')).toBeInTheDocument();
      });

      expect(screen.getByLabelText(/^Departure:$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^Departure Time:$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/destination/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/meet-up point/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/available seats/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/pets allowed/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
    });

    it('应该显示加载状态', async () => {
      axios.get.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      renderWithRouter(<DriverPostTripPage />);
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
    });
  });

  describe('表单验证', () => {
    it('应该验证必填字段', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      await userEvent.click(screen.getByText('Submit Trip'));

      expect(screen.getByText('Please select a departure location')).toBeInTheDocument();
      expect(screen.getByText('Please select a destination')).toBeInTheDocument();
    });

    it('应该验证座位数不超过车辆容量', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/available seats/i)).toBeInTheDocument();
      });

      await userEvent.type(screen.getByLabelText(/available seats/i), '5');

      expect(screen.getByText('cannot exceed the number of vehicle seats')).toBeInTheDocument();
    });

    it('应该验证出发时间不能早于当前时间', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      const pastTime = new Date();
      pastTime.setHours(pastTime.getHours() - 1);
      
      await userEvent.type(
        screen.getByLabelText(/^Departure Time:$/i),
        pastTime.toISOString().slice(0, 16)
      );

      expect(screen.getByText('Departure time cannot be in the past')).toBeInTheDocument();
    });

    it('应该验证价格输入', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      const priceInput = screen.getByLabelText(/price/i);
      
      // 测试负数
      await userEvent.type(priceInput, '-10');
      expect(screen.getByText('Price must be positive')).toBeInTheDocument();
      
      // 测试非数字
      await userEvent.clear(priceInput);
      await userEvent.type(priceInput, 'abc');
      expect(screen.getByText('Price must be a number')).toBeInTheDocument();
    });
  });

  describe('表单提交', () => {
    it('应该成功提交表单并处理响应', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      // 填写表单
      await userEvent.type(screen.getByLabelText(/^Departure:$/i), mockFormData.departure);
      await userEvent.type(screen.getByLabelText(/destination/i), mockFormData.destination);
      await userEvent.type(screen.getByLabelText(/^Departure Time:$/i), mockFormData.departureTime);
      await userEvent.type(screen.getByLabelText(/available seats/i), mockFormData.seats.toString());
      await userEvent.type(screen.getByLabelText(/price/i), mockFormData.price.toString());
      if (mockFormData.petsAllowed) {
        await userEvent.click(screen.getByLabelText(/pets allowed/i));
      }
      
      // 提交表单
      await userEvent.click(screen.getByText('Submit Trip'));

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith(
          expect.stringContaining('/api/trips'),
          expect.objectContaining({
            departure: mockFormData.departure,
            destination: mockFormData.destination,
            available_seats: mockFormData.seats,
            price_per_seat: mockFormData.price,
            pets_allowed: mockFormData.petsAllowed
          })
        );
      });
    });

    it('应该处理提交成功后的状态', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      // 填写表单
      await userEvent.type(screen.getByLabelText(/^Departure:$/i), mockFormData.departure);
      await userEvent.type(screen.getByLabelText(/destination/i), mockFormData.destination);
      await userEvent.type(screen.getByLabelText(/^Departure Time:$/i), mockFormData.departureTime);
      await userEvent.type(screen.getByLabelText(/available seats/i), mockFormData.seats.toString());
      await userEvent.type(screen.getByLabelText(/price/i), mockFormData.price.toString());
      
      // 提交表单
      await userEvent.click(screen.getByText('Submit Trip'));

      await waitFor(() => {
        expect(screen.getByText('Trip posted successfully!')).toBeInTheDocument();
      });
    });
  });

  describe('错误处理', () => {
    it('应该处理API错误', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('API Error'));

      renderWithRouter(<DriverPostTripPage />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });

    it('应该处理表单提交错误', async () => {
      axios.post.mockRejectedValueOnce(new Error('Submit failed'));
      
      renderWithRouter(<DriverPostTripPage />);
      
      // 填写表单
      await userEvent.type(screen.getByLabelText(/^Departure:$/i), mockFormData.departure);
      await userEvent.type(screen.getByLabelText(/destination/i), mockFormData.destination);
      await userEvent.type(screen.getByLabelText(/^Departure Time:$/i), mockFormData.departureTime);
      await userEvent.type(screen.getByLabelText(/available seats/i), mockFormData.seats.toString());
      await userEvent.type(screen.getByLabelText(/price/i), mockFormData.price.toString());
      
      // 提交表单
      await userEvent.click(screen.getByText('Submit Trip'));

      await waitFor(() => {
        expect(screen.getByText('Failed to post trip')).toBeInTheDocument();
      });
    });
  });
}); 