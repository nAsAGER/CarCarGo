import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react-dom/test-utils';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import axios from 'axios';
import DriverPostTripPage from '../DriverPostTripPage';

// Mock axios
vi.mock('axios');

// Mock AddressInput component, trigger onAddressSelect when button is clicked
vi.mock('../Forms/AddressInput', () => ({
  default: ({ onAddressSelect }) => {
    React.useEffect(() => {
      onAddressSelect({ address: '123 Queen St', lat: 1, lng: 2 });
    }, [onAddressSelect]);
    return <input data-testid="mock-address-input" />;
  }
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('DriverPostTripPage', () => {
  beforeEach(() => {
    // reset all mocks
    vi.clearAllMocks();
    
    // set default mock return values
    mockLocalStorage.getItem.mockImplementation((key) => {
      if (key === 'userId') return '123';
      if (key === 'token') return 'fake-token';
      return null;
    });

    axios.get.mockImplementation((url) => {
      if (url === '/api/trips/cities') {
        return Promise.resolve({ data: [{ name: 'Auckland' }, { name: 'Wellington' }] });
      }
      if (url === '/api/profile/123') {
        return Promise.resolve({ data: { Vehicle: [{ seat_count: 4 }] } });
      }
      return Promise.reject(new Error('Not found'));
    });

    axios.post.mockResolvedValue({ data: { trip: { _id: '123' } } });
  });

  it('renders the form with all required fields', async () => {
    render(<DriverPostTripPage />);
    
    // wait for city data loading
    await waitFor(() => {
      expect(screen.getByText('Select location')).toBeInTheDocument();
    }, { timeout: 3000 });

    // check all required fields exist
    expect(screen.getByLabelText(/^Departure:$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Departure Time:$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/destination/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/meet-up point/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/available seats/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/pets allowed/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(<DriverPostTripPage />);
    
    // click submit button directly
    const submitButton = screen.getByText('Submit Trip');
    await act(async () => {
      fireEvent.click(submitButton);
    });

    // check error messages
    expect(screen.getByText('Please select a departure location')).toBeInTheDocument();
    expect(screen.getByText('Please select a destination')).toBeInTheDocument();
  });

  it('validates seat count against vehicle capacity', async () => {
    render(<DriverPostTripPage />);
    
    // wait for seat count data loading
    await waitFor(() => {
      expect(screen.getByLabelText(/available seats/i)).toBeInTheDocument();
    }, { timeout: 3000 });

    const seatInput = screen.getByLabelText(/available seats/i);
    await act(async () => {
      fireEvent.change(seatInput, { target: { value: '4' } });
    });

    expect(screen.getByText('cannot exceed the number of vehicle seats')).toBeInTheDocument();
  });

  it('handles API errors gracefully', async () => {
    // Mock console.error to prevent error output in tests
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    // Mock axios.get to reject
    axios.get.mockRejectedValueOnce(new Error('API Error'));

    render(<DriverPostTripPage />);

    // wait for error handling
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
    }, { timeout: 3000 });

    consoleSpy.mockRestore();
  });
}); 