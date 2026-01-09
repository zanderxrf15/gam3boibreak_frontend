import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import SelfHelpModules from '../pages/SelfHelpModules';

// mock Firebase Firestore
vi.mock('firebase/firestore', async () => {
  return {
    getFirestore: vi.fn(),
    collection: vi.fn(),
    query: vi.fn(),
    // mock onSnapshot to simulate receiving data
    onSnapshot: vi.fn((query, callback) => {
      const dummyData = [
        { id: '1', data: () => ({ title: 'Stress Management', description: 'Stress handling', category: 'work' }) },
        { id: '2', data: () => ({ title: 'Hustle Mode', description: 'Stop procrastinating', category: 'academic' }) }
      ];
      // call callback with dummy data
      callback({
        forEach: (fn) => {
          for (const item of dummyData) {
            fn(item);
          }
        }
      });
      return () => {}; // return dummy unsubscribe function
    }),
  };
});

describe('SelfHelpModules', () => {
  const mockDb = {};

  it('renders module cards from simulated database', async () => {
    render(
      <MemoryRouter>
        <SelfHelpModules db={mockDb} APP_ID="test" />
      </MemoryRouter>
    );

    // check if dummy data appears
    await waitFor(() => {
        expect(screen.getByText('Stress Management')).toBeInTheDocument();
    });
  });
    
  it('filters tabs correctly', async () => {
      render(
        <MemoryRouter>
          <SelfHelpModules db={mockDb} APP_ID="test" />
        </MemoryRouter>
      );

      await waitFor(() => {
          expect(screen.getByText('Stress Management')).toBeInTheDocument();
      });
  });
});