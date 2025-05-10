import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../Contexts/AuthContext';
import TripCard from '../Components/TripCard';

const mockTrip = {
  _id: '123',
  title: 'Test Trip',
  destination: 'Test Destination',
  startDate: '2024-03-20',
  endDate: '2024-03-25',
  description: 'Test Description',
  image: 'test-image.jpg'
};

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Trip Components', () => {
  test('TripCard renders correctly', () => {
    renderWithRouter(<TripCard trip={mockTrip} />);
    
    // 检查行程卡片内容
    expect(screen.getByText(mockTrip.title)).toBeInTheDocument();
    expect(screen.getByText(mockTrip.destination)).toBeInTheDocument();
    expect(screen.getByText(mockTrip.description)).toBeInTheDocument();
  });

  test('TripCard navigation works', () => {
    renderWithRouter(<TripCard trip={mockTrip} />);
    
    const tripCard = screen.getByText(mockTrip.title).closest('div');
    fireEvent.click(tripCard);
    
    // 检查URL是否更新
    expect(window.location.pathname).toBe(`/trip/${mockTrip._id}`);
  });
}); 