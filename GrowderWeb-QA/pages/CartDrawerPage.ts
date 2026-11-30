import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class CartDrawerPage {
  readonly tituloCarrito: Locator;
  readonly producto: Locator;
  readonly botonQuitar: Locator;
  readonly mensajeVacio: Locator;
  readonly botonIrAPagar: Locator;

  constructor(page: Page) {
    this.tituloCarrito = page.getByRole('heading', { name: 'Tu Carrito', exact: true });
    this.producto = page.getByRole('heading', { level: 4 });
    this.botonQuitar = page.getByRole('button', { name: 'Quitar', exact: true });
    this.mensajeVacio = page.getByText('Tu carrito está vacío.', { exact: true });
    this.botonIrAPagar = page.getByRole('button', { name: 'Ir a Pagar', exact: true });
  }

  async verificarCarritoConProducto(nombre: string) {
    await expect(this.tituloCarrito).toBeInViewport();
    await expect(this.producto.filter({ hasText: nombre })).toHaveText(nombre);
    await expect(this.botonIrAPagar).toBeEnabled();
  }

  async quitarProducto() {
    await ControlledAction.click(this.botonQuitar);
  }

  async verificarCarritoVacio() {
    await expect(this.mensajeVacio).toBeInViewport();
    await expect(this.botonQuitar).toHaveCount(0);
    await expect(this.botonIrAPagar).toBeDisabled();
  }

  async irAPagar() {
    await ControlledAction.click(this.botonIrAPagar);
  }
}
