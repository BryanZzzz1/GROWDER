import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class ProductDetailPage {
  readonly nombreProducto: Locator;
  readonly botonComprarAhora: Locator;

  constructor(page: Page) {
    this.nombreProducto = page.getByRole('heading', { level: 1 });
    this.botonComprarAhora = page.getByRole('button', { name: 'Comprar ahora', exact: true });
  }

  async verificarProducto(nombre: string) {
    await expect(this.nombreProducto).toHaveText(nombre);
  }

  async comprarAhora() {
    await ControlledAction.click(this.botonComprarAhora);
  }
}
