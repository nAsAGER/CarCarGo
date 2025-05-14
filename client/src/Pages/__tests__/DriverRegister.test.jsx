import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DriverRegister from '../DriverRegister';
import { mockData, renderWithRouter, mockApiResponse } from '../../test/setup';
import axios from 'axios';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// 辅助函数：填写司机注册表单
const fillDriverRegistrationForm = async (mockFormData) => {
  // 第一步：账户信息
  await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
  await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
  await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
  await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
  await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
  await userEvent.click(screen.getByText('Next'));

  // 第二步：司机信息
  await userEvent.type(screen.getByLabelText(/^Driver's License Number$/i), mockFormData.licenseNumber);
  await userEvent.type(screen.getByLabelText(/^License Expiry Date$/i), mockFormData.expiryDate);
  await userEvent.type(screen.getByLabelText(/^Driving Experience/i), mockFormData.experience);
  const file = new File(['test'], 'test.png', { type: 'image/png' });
  await userEvent.upload(screen.getByLabelText(/^Upload Driver's License Image$/i), file);
  await userEvent.click(screen.getByText('Next'));

  // 第三步：车辆信息
  await userEvent.type(screen.getByLabelText(/^Make$/i), mockFormData.vehicleMake);
  await userEvent.type(screen.getByLabelText(/^Model$/i), mockFormData.vehicleModel);
  await userEvent.type(screen.getByLabelText(/^Year$/i), mockFormData.vehicleYear);
  await userEvent.type(screen.getByLabelText(/^Color$/i), mockFormData.vehicleColor);
  await userEvent.type(screen.getByLabelText(/^License Plate$/i), mockFormData.vehicleLicensePlate);
  await userEvent.type(screen.getByLabelText(/^Vehicle Seats$/i), mockFormData.vehicleSeats);
  await userEvent.click(screen.getByText('Next'));

  // 第四步：确认信息
  await userEvent.click(screen.getByLabelText(/I confirm that all information provided is accurate/i));
  await userEvent.click(screen.getByText('Submit'));
};

describe('DriverRegister 组件', () => {
  const mockFormData = {
    username: 'testdriver',
    email: 'test@example.com',
    password: 'password123',
    confirmPassword: 'password123',
    phoneNumber: '1234567890',
    licenseNumber: 'DL123456',
    expiryDate: '2025-12-31',
    experience: '5',
    vehicleMake: 'Toyota',
    vehicleModel: 'Camry',
    vehicleYear: '2020',
    vehicleLicensePlate: 'ABC123',
    vehicleColor: 'Silver',
    vehicleSeats: '4'
  };

  beforeEach(() => {
    mockApiResponse('post', '/auth/register/driver', { success: true });
    mockNavigate.mockClear();
  });

  describe('步骤导航', () => {
    it('应该显示正确的初始步骤', () => {
      renderWithRouter(<DriverRegister />);
      
      expect(screen.getByText('Account Information')).toBeInTheDocument();
      expect(screen.getByText('Username')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('应该能够前进到下一步', async () => {
      renderWithRouter(<DriverRegister />);
      
      // 填写第一步表单
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      
      // 点击下一步
      await userEvent.click(screen.getByText('Next'));
      
      // 验证是否进入第二步
      expect(screen.getByText('Driver Information')).toBeInTheDocument();
    });

    it('应该能够返回上一步', async () => {
      renderWithRouter(<DriverRegister />);
      
      // 填写第一步并前进
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      // 返回上一步
      await userEvent.click(screen.getByText('Previous'));
      
      // 验证是否返回第一步
      expect(screen.getByText('Account Information')).toBeInTheDocument();
    });
  });

  describe('表单验证', () => {
    it('应该验证必填字段', async () => {
      renderWithRouter(<DriverRegister />);
      
      await userEvent.click(screen.getByText('Next'));
      
      expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
    });

    it('应该验证密码匹配', async () => {
      renderWithRouter(<DriverRegister />);
      
      await userEvent.type(screen.getByLabelText(/^Password$/i), 'password123');
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), 'password456');
      
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    });

    it('应该验证驾照过期日期', async () => {
      renderWithRouter(<DriverRegister />);
      
      // 前进到第二步
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      // 设置过期日期为过去
      const pastDate = new Date();
      pastDate.setFullYear(pastDate.getFullYear() - 1);
      await userEvent.type(screen.getByLabelText(/^License Expiry Date$/i), pastDate.toISOString().split('T')[0]);
      
      expect(screen.getByText('License must not be expired')).toBeInTheDocument();
    });

    it('应该验证车辆座位数', async () => {
      renderWithRouter(<DriverRegister />);
      
      // 前进到第三步
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      // 填写第二步
      await userEvent.type(screen.getByLabelText(/^Driver's License Number$/i), mockFormData.licenseNumber);
      await userEvent.type(screen.getByLabelText(/^License Expiry Date$/i), mockFormData.expiryDate);
      await userEvent.type(screen.getByLabelText(/^Driving Experience/i), mockFormData.experience);
      await userEvent.click(screen.getByText('Next'));
      
      // 设置无效的座位数
      await userEvent.type(screen.getByLabelText(/^Vehicle Seats$/i), '9');
      
      expect(screen.getByText('Please enter a number between 1 and 8')).toBeInTheDocument();
    });
  });

  describe('文件上传', () => {
    it('应该能够上传驾照图片', async () => {
      renderWithRouter(<DriverRegister />);
      
      // 前进到第二步
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/^Upload Driver's License Image$/i);
      
      await userEvent.upload(input, file);
      
      expect(input.files[0]).toBe(file);
      expect(input.files).toHaveLength(1);
    });
  });

  describe('表单提交', () => {
    it('应该成功提交表单', async () => {
      renderWithRouter(<DriverRegister />);
      await fillDriverRegistrationForm(mockFormData);
      
      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith(
          expect.stringContaining('/auth/register/driver'),
          expect.any(FormData)
        );
      });
    });

    it('应该处理提交错误', async () => {
      axios.post.mockRejectedValueOnce(new Error('Registration failed'));
      
      renderWithRouter(<DriverRegister />);
      await fillDriverRegistrationForm(mockFormData);
      
      await waitFor(() => {
        expect(screen.getByText('Registration failed. Please try again.')).toBeInTheDocument();
      });
    });
  });

  describe('成功注册', () => {
    it('应该显示成功消息并导航到首页', async () => {
      renderWithRouter(<DriverRegister />);
      await fillDriverRegistrationForm(mockFormData);
      
      await waitFor(() => {
        expect(screen.getByText('Registration Successful!')).toBeInTheDocument();
        expect(screen.getByText('Go to Home')).toBeInTheDocument();
      });
      
      await userEvent.click(screen.getByText('Go to Home'));
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
}); 