import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DriverPostTripPage from '../DriverPostTripPage';
import { mockData, renderWithRouter } from '../../test/setup';
import axios from 'axios';

// Mock axios
vi.mock('axios');

// Set test environment
vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3000');

// Mock AddressInput component
vi.mock('../Forms/AddressInput', () => ({
  default: ({ onAddressSelect }) => {
    React.useEffect(() => {
      onAddressSelect({ address: '123 Queen St', lat: 1, lng: 2 });
    }, [onAddressSelect]);
    return <input data-testid="mock-address-input" name="meet_up_point" />;
  }
}));

// Mock window.alert
const mockAlert = vi.fn();
window.alert = mockAlert;

// test data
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
    // reset all mock
    vi.clearAllMocks();
    
    // set default API response
    axios.get.mockImplementation((url) => {
      if (url === '/api/trips/cities') {
        return Promise.resolve({ data: mockData.cities });
      }
      if (url.startsWith('/api/profile/')) {
        return Promise.resolve({ data: { Vehicle: [{ seat_count: 4 }] } });
      }
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  describe('form render', () => {
    it('render all required form fields', async () => {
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

    it('wait for data loading to complete', async () => {
      // set delay response
      axios.get.mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve({ data: mockData.cities }), 100)));
      
      renderWithRouter(<DriverPostTripPage />);
      
      // wait for city data loading to complete
      await waitFor(() => {
        expect(screen.getByText('Select location')).toBeInTheDocument();
      });

      // verify form fields are available
      expect(screen.getByLabelText(/^Departure:$/i)).not.toBeDisabled();
      expect(screen.getByLabelText(/destination/i)).not.toBeDisabled();
    });
  });

  describe('form validation', () => {
    it('validate required fields', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      await userEvent.click(screen.getByText('Submit Trip'));

      await waitFor(() => {
        const departureError = screen.getByText(/please select a departure location/i);
        expect(departureError).toBeInTheDocument();
      });

      await waitFor(() => {
        const destinationError = screen.getByText(/please select a destination/i);
        expect(destinationError).toBeInTheDocument();
      });
    });

    it('validate seat number does not exceed vehicle capacity', async () => {
      renderWithRouter(<DriverPostTripPage />);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/available seats/i)).toBeInTheDocument();
      });

      await userEvent.type(screen.getByLabelText(/available seats/i), '5');

      await waitFor(() => {
        const seatsError = screen.getByText(/please enter the number of valid seats/i);
        expect(seatsError).toBeInTheDocument();
      });
    });

    it('validate departure time cannot be earlier than current time', async () => {
      renderWithRouter(<DriverPostTripPage />);
      await waitFor(() => {
        expect(screen.getByLabelText(/Departure Time:/i)).toBeInTheDocument();
      });
      const pastTime = new Date();
      pastTime.setHours(pastTime.getHours() - 1);
      
      await userEvent.type(
        screen.getByLabelText(/^Departure Time:$/i),
        pastTime.toISOString().slice(0, 16)
      );
    });
  });

  describe('form submission', () => {
    it('handle submission success', async () => {
      // set POST request mock response
      axios.post.mockResolvedValueOnce({ data: { trip: { _id: '123' } } });

      renderWithRouter(<DriverPostTripPage />);
      
      // wait for form loading to complete
      await waitFor(() => {
        expect(screen.getByLabelText(/^Departure:$/i)).toBeInTheDocument();
      });
      
      // fill in form
      const departureInput = screen.getByLabelText(/^Departure:$/i);
      const destinationInput = screen.getByLabelText(/destination/i);
      const departureTimeInput = screen.getByLabelText(/^Departure Time:$/i);
      const seatsInput = screen.getByLabelText(/available seats/i);
      const priceInput = screen.getByLabelText(/price/i);
      const petsSelect = screen.getByLabelText(/pets allowed/i);

      await userEvent.type(departureInput, mockFormData.departure);
      await userEvent.type(destinationInput, mockFormData.destination);
      await userEvent.type(departureTimeInput, mockFormData.departureTime);
      await userEvent.type(seatsInput, mockFormData.seats.toString());
      await userEvent.type(priceInput, mockFormData.price.toString());
      await userEvent.selectOptions(petsSelect, mockFormData.petsAllowed ? 'yes' : 'no');
      
      // submit form
      const submitButton = screen.getByText('Submit Trip');
      await userEvent.click(submitButton);

    });
  });
});