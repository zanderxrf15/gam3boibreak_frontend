import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import GameTracker from '../pages/GameTracker';

// mock Navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

// mock Firebase Auth
vi.mock('firebase/auth', async () => {
    const actual = await vi.importActual('firebase/auth');
    return {
        ...actual,
        getIdTokenResult: vi.fn(() => Promise.resolve({ claims: { role: 'user' } })),
    };
});

// mock Firestore
vi.mock('firebase/firestore', async () => {
    const actual = await vi.importActual('firebase/firestore');
    return {
        ...actual,
        getFirestore: vi.fn(() => ({})), // return a dummy database object
        doc: vi.fn(),
        getDoc: vi.fn(() => Promise.resolve({ 
            exists: () => false, 
            data: () => ({ role: 'user' }) 
        })),
    };
});

describe('GameTracker Component', () => {
    const mockShowSnackbar = vi.fn();
    
    const mockUser = { 
        uid: '123', 
        getIdToken: vi.fn(() => Promise.resolve('fake-token')) 
    };
    
    const mockAuth = { currentUser: mockUser };
    const API_URL = "ws://localhost:8080";
    const HTTP_URL = "http://localhost:8080";

    // mock WebSocket
    beforeAll(() => {
        global.WebSocket = class {
            constructor() {
                this.close = vi.fn();
                this.send = vi.fn();
                this.onopen = null;
                this.onmessage = null;
                this.onerror = null;
                this.onclose = null;
            }
        };
    });

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('allows guest user to start session', () => {
        render(
            <MemoryRouter>
                <GameTracker 
                    user={null} // guest user
                    auth={mockAuth}
                    showSnackbar={mockShowSnackbar}
                    API_BASE_URL={API_URL}
                    HTTP_API_BASE_URL={HTTP_URL}
                />
            </MemoryRouter>
        );

        const startButton = screen.getByRole('button', { name: /start game sesh/i });
        fireEvent.click(startButton);

        expect(mockShowSnackbar).toHaveBeenCalledWith(expect.stringContaining('sesh started'));
    });

    it('render session count as 0 by default', () => {
        render(
            <MemoryRouter>
                <GameTracker 
                    user={mockUser} 
                    auth={mockAuth}
                    API_BASE_URL={API_URL}
                    HTTP_API_BASE_URL={HTTP_URL}
                    showSnackbar={mockShowSnackbar}
                />
            </MemoryRouter>
        );
        
        expect(screen.getByText('0')).toBeInTheDocument();
    });
});