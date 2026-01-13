import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from '../pages/RegisterPage';

// mock navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('RegisterPage Component', () => {
  it('renders email and password inputs', () => {
    render(
      <MemoryRouter>
        <RegisterPage onRegister={() => {}} setSnackbar={() => {}} />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    
    // check for create account button
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('navigate to login page when clicking "Login here"', () => {
    render(
      <MemoryRouter>
        <RegisterPage onRegister={() => {}} setSnackbar={() => {}} />
      </MemoryRouter>
    );

    const loginButton = screen.getByRole('button', { name: /login here/i });
    fireEvent.click(loginButton);

    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('navigate to home page when clicking "Back"', () => {
    render(
      <MemoryRouter>
        <RegisterPage onRegister={() => {}} setSnackbar={() => {}} />
      </MemoryRouter>
    );

    const backButton = screen.getByRole('button', { name: /back/i });
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});