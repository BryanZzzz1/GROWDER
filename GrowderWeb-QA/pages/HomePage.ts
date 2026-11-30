import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class HomePage {
  readonly barraBusqueda: Locator;
  readonly botonCarrito: Locator;
  readonly enlaceLogin: Locator;
  readonly enlaceMiCuenta: Locator;
  readonly enlaceMisCompras: Locator;

  constructor(page: Page) {
    this.barraBusqueda = page.getByRole('search').getByPlaceholder('Buscar mates, bombillas, termos...');
    this.botonCarrito = page.getByRole('button', { name: 'Abrir carrito', exact: true });
    this.enlaceLogin = page.getByRole('link', { name: 'Iniciar sesión', exact: true });
    this.enlaceMiCuenta = page.getByRole('link', { name: /Mi cuenta/i });
    this.enlaceMisCompras = page.getByRole('link', { name: 'Mis compras', exact: true });
  }

  async buscarProducto(termino: string) {
    await ControlledAction.escribir(this.barraBusqueda, termino);
    await this.barraBusqueda.press('Enter');
  }

  async irALogin() {
    await ControlledAction.click(this.enlaceLogin);
  }

  async irAMiCuenta() {
    await ControlledAction.click(this.enlaceMiCuenta);
  }

  async irAMisCompras() {
    await ControlledAction.click(this.enlaceMisCompras);
  }

  async abrirCarrito() {
    await ControlledAction.click(this.botonCarrito);
  }

  async verificarSesionIniciada() {
    await expect(this.enlaceMisCompras).toBeVisible();
  }

  async verificarSesionCerrada() {
    await expect(this.enlaceLogin).toBeVisible();
    await expect(this.enlaceMisCompras).toBeHidden();
  }
}
