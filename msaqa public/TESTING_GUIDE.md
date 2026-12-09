# Testing Guide for Mesaqa Frontend

## Overview
This guide outlines the testing strategy and setup for the Mesaqa food delivery platform frontend.

## Testing Stack

- **Vitest**: Fast unit test framework
- **React Testing Library**: Component testing
- **Playwright**: End-to-end testing
- **MSW (Mock Service Worker)**: API mocking

## Installation

```bash
npm install -D vitest @vitest/ui
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install -D @playwright/test
npm install -D msw
```

## Setup Files

### 1. Vitest Configuration

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.config.js',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### 2. Test Setup File

```javascript
// src/test/setup.js
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
};
```

### 3. Test Utilities

```javascript
// src/test/utils.jsx
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';

export function renderWithProviders(ui, options = {}) {
  const { initialState, ...renderOptions } = options;

  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        <AppProvider>
          {children}
        </AppProvider>
      </BrowserRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

export * from '@testing-library/react';
export { renderWithProviders as render };
```

### 4. API Mocking with MSW

```javascript
// src/test/mocks/handlers.js
import { http, HttpResponse } from 'msw';

export const handlers = [
  // Mock menu endpoint
  http.get('/api/menu', () => {
    return HttpResponse.json([
      {
        _id: '1',
        name: 'Pizza Margherita',
        price: 150,
        category: 'Pizza',
        image: '/images/pizza.jpg',
      },
      {
        _id: '2',
        name: 'Pasta Carbonara',
        price: 120,
        category: 'Pasta',
        image: '/images/pasta.jpg',
      },
    ]);
  }),

  // Mock categories endpoint
  http.get('/api/categories', () => {
    return HttpResponse.json([
      { _id: '1', name: 'Pizza', icon: '🍕' },
      { _id: '2', name: 'Pasta', icon: '🍝' },
    ]);
  }),

  // Mock user registration
  http.post('/api/users/register', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      _id: '123',
      phone: body.phone,
      name: body.name,
    });
  }),

  // Mock order creation
  http.post('/api/orders', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      _id: 'order123',
      status: 'pending',
      items: body.items,
      total: 270,
    });
  }),
];
```

```javascript
// src/test/mocks/server.js
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

## Example Tests

### 1. Component Tests

```javascript
// src/components/__tests__/Button.test.jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../test/utils';
import Button from '../components/Button';

describe('Button Component', () => {
  it('renders correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<Button loading>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies variant classes correctly', () => {
    render(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('bg-red-500');
  });
});
```

### 2. Hook Tests

```javascript
// src/hooks/__tests__/useToast.test.js
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useToast } from '../hooks/useToast';
import { AppProvider } from '../context/AppContext';

describe('useToast Hook', () => {
  it('shows success toast', () => {
    const wrapper = ({ children }) => <AppProvider>{children}</AppProvider>;
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      result.current.success('Success message');
    });

    // Add assertions based on your implementation
  });
});
```

### 3. Integration Tests

```javascript
// src/pages/__tests__/Menu.test.jsx
import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { render, screen, waitFor } from '../../test/utils';
import { server } from '../../test/mocks/server';
import Menu from '../Menu';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Menu Page', () => {
  it('loads and displays menu items', async () => {
    render(<Menu />);

    await waitFor(() => {
      expect(screen.getByText('Pizza Margherita')).toBeInTheDocument();
      expect(screen.getByText('Pasta Carbonara')).toBeInTheDocument();
    });
  });

  it('filters menu by category', async () => {
    render(<Menu />);

    await waitFor(() => {
      expect(screen.getByText('Pizza Margherita')).toBeInTheDocument();
    });

    // Click Pizza category
    const pizzaCategory = screen.getByText('Pizza');
    fireEvent.click(pizzaCategory);

    // Should only show pizza items
    expect(screen.getByText('Pizza Margherita')).toBeInTheDocument();
    expect(screen.queryByText('Pasta Carbonara')).not.toBeInTheDocument();
  });
});
```

### 4. E2E Tests with Playwright

```javascript
// e2e/order-flow.spec.js
import { test, expect } from '@playwright/test';

test.describe('Order Flow', () => {
  test('complete order from menu to checkout', async ({ page }) => {
    // Navigate to menu
    await page.goto('/menu');

    // Add item to cart
    await page.click('text=Pizza Margherita');
    await page.click('button:has-text("Add to Cart")');

    // Verify cart count
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');

    // Go to cart
    await page.click('[data-testid="cart-button"]');

    // Verify cart contents
    await expect(page.locator('text=Pizza Margherita')).toBeVisible();

    // Proceed to checkout
    await page.click('button:has-text("Checkout")');

    // Fill checkout form
    await page.fill('[name="address"]', '123 Test Street');
    await page.fill('[name="phone"]', '+251912345678');

    // Submit order
    await page.click('button:has-text("Place Order")');

    // Verify success page
    await expect(page).toHaveURL(/order-success/);
    await expect(page.locator('text=Order Confirmed')).toBeVisible();
  });
});
```

## NPM Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug"
  }
}
```

## Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui
```

## Coverage Goals

- Unit Tests: > 80% coverage
- Integration Tests: Critical user flows
- E2E Tests: Main user journeys

## Best Practices

1. **Test Behavior, Not Implementation**
   - Focus on what the user sees and does
   - Avoid testing internal state

2. **Use Semantic Queries**
   ```javascript
   // Good
   screen.getByRole('button', { name: /submit/i })
   
   // Avoid
   screen.getByTestId('submit-button')
   ```

3. **Async Utilities**
   ```javascript
   // Use waitFor for async operations
   await waitFor(() => {
     expect(screen.getByText('Success')).toBeInTheDocument();
   });
   ```

4. **Mock External Dependencies**
   - Use MSW for API calls
   - Mock third-party libraries when needed

5. **Test Accessibility**
   ```javascript
   import { axe, toHaveNoViolations } from 'jest-axe';
   expect.extend(toHaveNoViolations);

   it('should not have accessibility violations', async () => {
     const { container } = render(<Component />);
     const results = await axe(container);
     expect(results).toHaveNoViolations();
   });
   ```

## CI Integration

Add to `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Debugging Tips

1. **Use test.only for focused testing**
   ```javascript
   it.only('focused test', () => {
     // This test will run alone
   });
   ```

2. **Use screen.debug() to see DOM**
   ```javascript
   render(<Component />);
   screen.debug(); // Prints current DOM
   ```

3. **Use Playwright trace viewer**
   ```bash
   npx playwright test --trace on
   npx playwright show-trace trace.zip
   ```

4. **Check test coverage**
   ```bash
   npm run test:coverage
   open coverage/index.html
   ```
