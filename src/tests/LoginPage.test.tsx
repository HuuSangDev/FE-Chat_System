import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './test-utils';
import { LoginPage } from '../pages/auth/LoginPage';

describe('LoginPage Component', () => {
  it('renders login form and shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />, { initialEntries: ['/login'] });

    const submitBtn = screen.getByRole('button', { name: /đăng nhập/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/vui lòng nhập email|email is required/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/mật khẩu tối thiểu 6 ký tự|password must be at least 6 characters/i),
      ).toBeInTheDocument();
    });
  });

  it('allows user to type credentials and submit successfully', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />, { initialEntries: ['/login'] });

    const emailInput = screen.getByLabelText(/địa chỉ email/i);
    const passwordInput = screen.getByLabelText(/mật khẩu/i);
    const submitBtn = screen.getByRole('button', { name: /đăng nhập/i });

    await user.type(emailInput, 'admin@chatsystem.com');
    await user.type(passwordInput, 'secretPassword123');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(submitBtn).toBeEnabled();
    });
  });
});
