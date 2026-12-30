import type { Page } from '@playwright/test';

export class NovaPage {
  constructor(private page: Page) {}
  start = () => this.page.getByRole('button', { name: 'Start talking' });
  stop = () => this.page.getByRole('button', { name: 'Stop' });
  status = () => this.page.getByRole('status');
  heard = () => this.page.getByTestId('heard');
  reply = () => this.page.getByTestId('reply');
  open = () => this.page.goto('/');
  mockTurn = (status: number, body: object) =>
    this.page.route('**/api/turn', (route) => route.fulfill({ status, json: body }));
}
