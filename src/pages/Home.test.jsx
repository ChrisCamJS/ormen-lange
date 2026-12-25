import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { ContentProvider } from '../context/ContentContext';
import { AuthProvider } from '../context/AuthContext';
import App from '../App';

function renderApp(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <ContentProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={[initialRoute]}>
              <App />
            </MemoryRouter>
          </AuthProvider>
        </ContentProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Ormen Lange Template App', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Offline fallback'));
  });

  it('renders the Home page hero, navigation, and dynamic footer year', () => {
    renderApp('/');
    expect(
      screen.getByRole('heading', { name: /digital experiences that look sharp/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /admin login/i })).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()}`, 'i'))
    ).toBeInTheDocument();
  });

  it('renders the About page', () => {
    renderApp('/about');
    expect(
      screen.getByRole('heading', { name: /great web software should feel simple/i })
    ).toBeInTheDocument();
  });

  it('renders the Contact page form', () => {
    renderApp('/contact');
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
  });
});
