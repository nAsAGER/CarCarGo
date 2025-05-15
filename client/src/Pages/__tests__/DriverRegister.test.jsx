import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DriverRegister from '../DriverRegister';
import { mockData, renderWithRouter } from '../../test/setup';
import axios from 'axios';

// Mock axios
vi.mock('axios');
vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3000');

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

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

const fillUntilReviewStep = async (mockFormData) => {
  await waitFor(() => {
    expect(screen.getByText('Account Information')).toBeInTheDocument();
  });

  // Account Step
  await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
  await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
  await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
  await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
  await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
  await userEvent.click(screen.getByText('Next'));

  // Driver Step
  await waitFor(() => {
    expect(screen.getByText('Driver Information')).toBeInTheDocument();
  });
  await userEvent.type(screen.getByLabelText(/^Driver's License Number$/i), mockFormData.licenseNumber);
  fireEvent.change(screen.getByLabelText(/^License Expiry Date$/i), {
    target: { value: mockFormData.expiryDate }
  });
  await userEvent.type(screen.getByLabelText(/^Driving Experience/i), mockFormData.experience);
  const licenseFile = new File(['test'], 'test.png', { type: 'image/png' });
  await userEvent.upload(screen.getByLabelText(/^Upload Driver's License Image$/i), licenseFile);
  await waitFor(() => {
    const input = screen.getByLabelText(/^Upload Driver's License Image$/i);
    expect(input.files.length).toBeGreaterThan(0);
  });
  await userEvent.click(screen.getByText('Next'));

  await userEvent.type(screen.getByLabelText(/^Make$/i), mockFormData.vehicleMake);
  await userEvent.type(screen.getByLabelText(/^Model$/i), mockFormData.vehicleModel);
  await userEvent.type(screen.getByLabelText(/^Year$/i), mockFormData.vehicleYear);
  await userEvent.type(screen.getByLabelText(/^Color$/i), mockFormData.vehicleColor);
  await userEvent.type(screen.getByLabelText(/^License Plate$/i), mockFormData.vehicleLicensePlate);
  await userEvent.type(screen.getByLabelText(/^Vehicle Seats$/i), mockFormData.vehicleSeats);
  await userEvent.click(screen.getByText('Next'));

  // Review Step
  await waitFor(() => {
    expect(screen.getByText('Review Information')).toBeInTheDocument();
  });
  await userEvent.click(screen.getByLabelText(/I confirm that all information provided is accurate/i));
};

describe('DriverRegister component', () => {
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
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  describe('step navigation', () => {
    it('display correct initial step', () => {
      renderWithRouter(<DriverRegister />);
      
      expect(screen.getByText('Account Information')).toBeInTheDocument();
      expect(screen.getByText('Username')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('can navigate to next step', async () => {
      renderWithRouter(<DriverRegister />);
      
      // fill first step
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      
      // click next
      await userEvent.click(screen.getByText('Next'));
      
      // verify if second step is entered
      expect(screen.getByText('Driver Information')).toBeInTheDocument();
    });

    it('can navigate back to previous step', async () => {
      renderWithRouter(<DriverRegister />);
      
      // fill first step and navigate to next step
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      // navigate back to previous step
      await userEvent.click(screen.getByText('Previous'));
      
      // verify if back to first step
      expect(screen.getByText('Account Information')).toBeInTheDocument();
    });
  });

  describe('form validation', () => {
    it('validate required fields', async () => {
      renderWithRouter(<DriverRegister />);
      
      await userEvent.click(screen.getByText('Next'));
      
      expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
    });

    it('validate password match', async () => {
      renderWithRouter(<DriverRegister />);
      
      await userEvent.type(screen.getByLabelText(/^Password$/i), 'password123');
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), 'password456');
      
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    });
    
  });

  describe('file upload', () => {
    it('can upload license image', async () => {
      renderWithRouter(<DriverRegister />);
      
      // navigate to second step
      await userEvent.type(screen.getByLabelText(/^Username$/i), mockFormData.username);
      await userEvent.type(screen.getByLabelText(/^Email$/i), mockFormData.email);
      await userEvent.type(screen.getByLabelText(/^Phone Number$/i), mockFormData.phoneNumber);
      await userEvent.type(screen.getByLabelText(/^Password$/i), mockFormData.password);
      await userEvent.type(screen.getByLabelText(/^Confirm Password$/i), mockFormData.confirmPassword);
      await userEvent.click(screen.getByText('Next'));
      
      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/^Upload Driver's License Image$/i);
      
      await userEvent.upload(input, file);
      
      expect(input.files).toHaveLength(1);
    });
  });
}); 