import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import { BalanceProvider } from '../context/BalanceContext';

describe('Dashboard screen', () => {
  it('renders key sections and actions', () => {
    render(
      <MemoryRouter>
        <BalanceProvider>
          <Dashboard />
        </BalanceProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Quick Actions/i)).toBeInTheDocument();
    expect(screen.getByText(/Recent Activity/i)).toBeInTheDocument();
    // Buttons present in quick actions
    expect(screen.getByRole('button', { name: /Schedule Pick up/i })).toBeInTheDocument();
  });
});

