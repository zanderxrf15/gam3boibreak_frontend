import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AccountSettingsPage from '../pages/AccountSettingsPage';

// mock Firebase Auth
vi.mock('firebase/auth', async () => {
    return {
        sendPasswordResetEmail: vi.fn(),
        deleteUser: vi.fn(),
        getAuth: vi.fn(),
    };
});

describe('AccountSettingsPage', () => {
  const mockUser = { email: 'test@example.com', uid: '123' };
  const mockShowSnackbar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders user email', () => {
    render(
      <MemoryRouter>
        <AccountSettingsPage user={mockUser} showSnackbar={mockShowSnackbar} />
      </MemoryRouter>
    );
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('opens confirmation modal when clicking Delete Account', () => {
    render(
      <MemoryRouter>
        <AccountSettingsPage user={mockUser} showSnackbar={mockShowSnackbar} />
      </MemoryRouter>
    );

    // click initial delete button
    const deleteButton = screen.getByRole('button', { name: /delete my account/i });
    fireEvent.click(deleteButton);

    // check if modal text appears
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /yes, delete it/i })).toBeInTheDocument();
  });
});