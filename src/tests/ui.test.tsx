import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FoodwiseProvider } from '../context/FoodwiseContext';
import { AppRoutes } from '../App';

function renderAt(route: string) {
  return render(
    <FoodwiseProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </FoodwiseProvider>
  );
}

describe('FOODWISE UI, Navigation, No-Login, and Multi-language Integration', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('renders landing page without any login or sign-in buttons', () => {
    renderAt('/');
    expect(screen.getByText("Let's Make Every Bite Count!")).toBeTruthy();
    expect(screen.queryByText(/sign in/i)).toBeNull();
    expect(screen.queryByText(/log in/i)).toBeNull();
  });

  it('switches the entire UI cleanly to Kannada and Hindi', () => {
    renderAt('/');
    fireEvent.click(screen.getByText('ಕನ್ನಡ'));
    expect(screen.getByText('ಪ್ರತಿ ತುತ್ತನ್ನೂ ಅಮೂಲ್ಯವಾಗಿಸೋಣ!')).toBeTruthy();

    fireEvent.click(screen.getByText('हिन्दी'));
    expect(screen.getByText('आइए हर निवाले को कीमती बनाएं!')).toBeTruthy();
  });

  it('completes onboarding without login and switches between Household and Farmer dashboards', () => {
    renderAt('/');
    fireEvent.click(screen.getAllByText('Get Started')[0]);
    const nameInput = screen.getByPlaceholderText('Enter or speak your name...');
    fireEvent.change(nameInput, { target: { value: 'Ananya' } });
    fireEvent.click(screen.getByText('Start Using FOODWISE'));

    expect(screen.getByText(/Hello, Ananya!/)).toBeTruthy();
    fireEvent.click(screen.getByText('Farmer'));
    expect(screen.getByText(/Namaste, Ananya!/)).toBeTruthy();
  });

  it('adds multi-selected inventory items, updates status, and reflects real impact', () => {
    renderAt('/inventory');
    fireEvent.click(screen.getByText('Tomato'));
    fireEvent.click(screen.getByText('Carrot'));
    fireEvent.click(screen.getByText('Add Selected Items'));

    expect(screen.getByText('Your Saved Inventory (2)')).toBeTruthy();
    expect(screen.getAllByText('Tomato').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Carrot').length).toBeGreaterThanOrEqual(2);

    // Mark first item as Used
    fireEvent.click(screen.getAllByText('Mark Used')[0]);
    expect(screen.getByText('Your Saved Inventory (1)')).toBeTruthy();
  });

  it('supports Happy Hour Rescue surplus listing and request workflow', () => {
    renderAt('/rescue');
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[0], { target: { value: 'Veg Pulao' } });
    fireEvent.change(inputs[2], { target: { value: 'Indiranagar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Share Surplus Food' }));

    expect(screen.getByText(/Veg Pulao/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Request Surplus' }));
    expect(screen.getByText('Advance Status: Accepted')).toBeTruthy();
  });

  it('supports Farmer-Vendor Connect crop listing', () => {
    renderAt('/farmer-connect');
    const textboxes = screen.getAllByRole('textbox');
    fireEvent.change(textboxes[0], { target: { value: 'Ragi' } });
    fireEvent.change(textboxes[1], { target: { value: 'Kolar Village' } });
    fireEvent.change(textboxes[2], { target: { value: 'Kolar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publish Crop Listing' }));

    expect(screen.getByText(/Ragi — 50 kg/)).toBeTruthy();
  });

  it('renders all 8 Food Waste Awareness sections with Listen buttons', () => {
    renderAt('/awareness');
    expect(screen.getByText('1. How to Read Expiry Labels')).toBeTruthy();
    expect(screen.getByText('8. Food Donation Awareness')).toBeTruthy();
    expect(screen.getAllByText('Listen').length).toBeGreaterThanOrEqual(8);
  });

  it('renders every feature page with a visible Back button and zero campus features', () => {
    const routes = [
      '/dashboard',
      '/inventory',
      '/expiry',
      '/scanner',
      '/notifications',
      '/chef',
      '/meal-planner',
      '/rescue',
      '/farmer-connect',
      '/donations',
      '/ngos',
      '/community-requests',
      '/prices',
      '/impact',
      '/awareness',
      '/history',
    ];
    for (const r of routes) {
      const { unmount } = renderAt(r);
      expect(screen.getByLabelText('Back')).toBeTruthy();
      expect(screen.queryByText(/campus/i)).toBeNull();
      unmount();
    }
  });
});
