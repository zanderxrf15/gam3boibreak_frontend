import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, useNavigate, useParams } from 'react-router-dom';
import { getDoc } from 'firebase/firestore';
import ModuleDetail from '../pages/ModuleDetail';

// mock React Router Hooks
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useParams: vi.fn(),
        useNavigate: vi.fn(),
    };
});

// mock Firebase Firestore
vi.mock('firebase/firestore', () => ({
    doc: vi.fn(),
    getDoc: vi.fn(),
}));

describe('ModuleDetail Component', () => {
    const mockNavigate = vi.fn();
    const mockAppId = 'test-app-id';
    const mockDb = {}; // mock object for database

    beforeEach(() => {
        vi.clearAllMocks();
        useNavigate.mockReturnValue(mockNavigate);
        useParams.mockReturnValue({ id: 'module-123' });
    });

    it('show initial loading state', () => {
        // return promise that doesn't resolve immediately for loading test
        getDoc.mockReturnValue(new Promise(() => {}));
        
        render(
            <MemoryRouter>
                <ModuleDetail db={mockDb} APP_ID={mockAppId} />
            </MemoryRouter>
        );

        expect(screen.getByText(/loading article.../i)).toBeInTheDocument();
    });

    it('render module content when data is fetched successfully', async () => {
        const mockData = {
            title: 'Testing Module Title',
            category: 'Mental Health',
            description: 'This is a test module.',
            createdAt: new Date().toISOString(),
        };

        // mock successful doc snapshot
        getDoc.mockResolvedValue({
            exists: () => true,
            data: () => mockData,
        });

        render(
            <MemoryRouter>
                <ModuleDetail db={mockDb} APP_ID={mockAppId} />
            </MemoryRouter>
        );

        // wait for data to appear
        await waitFor(() => {
            expect(screen.getByText(mockData.title)).toBeInTheDocument();
            expect(screen.getByText(mockData.category)).toBeInTheDocument();
            expect(screen.getByText(mockData.description)).toBeInTheDocument();
        });
    });

    it('show "not found" message if module nonexistent', async () => {
        getDoc.mockResolvedValue({
            exists: () => false,
        });

        render(
            <MemoryRouter>
                <ModuleDetail db={mockDb} APP_ID={mockAppId} />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText(/module not found/i)).toBeInTheDocument();
        });
    });

    it('navigate back to /modules when back button is clicked', async () => {
        getDoc.mockResolvedValue({
            exists: () => true,
            data: () => ({ title: 'Test', category: 'Cat', description: 'Desc', createdAt: new Date().toISOString() }),
        });

        render(
            <MemoryRouter>
                <ModuleDetail db={mockDb} APP_ID={mockAppId} />
            </MemoryRouter>
        );

        await waitFor(() => screen.getByText('Back to Modules'));
        
        const backButton = screen.getByRole('button', { name: /back to modules/i });
        
        fireEvent.click(backButton);

        expect(mockNavigate).toHaveBeenCalledWith('/modules');
    });
});