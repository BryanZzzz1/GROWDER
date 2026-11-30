import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class BuscarPage {
  readonly enlaceProducto: Locator;
  readonly mensajeSinResultados: Locator;
  readonly botonRestablecerFiltros: Locator;

  constructor(page: Page, producto: string) {
    this.enlaceProducto = page.getByRole('link', { name: `Ver detalle de ${producto}`, exact: true });
    this.mensajeSinResultados = page.getByRole('heading', { name: 'No se encontraron productos', exact: true });
    this.botonRestablecerFiltros = page.getByRole('button', { name: /^Restablecer filtros y ver todo(?: →)?$/ });
  }

  async abrirProducto() {
    await ControlledAction.click(this.enlaceProducto);
  }

  async verificarProductoVisible() {
    await expect(this.enlaceProducto).toBeVisible();
    await expect(this.mensajeSinResultados).toBeHidden();
  }

  async verificarSinResultados() {
    await expect(this.mensajeSinResultados).toBeVisible();
    await expect(this.enlaceProducto).toHaveCount(0);
  }

  async restablecerFiltros() {
    await ControlledAction.click(this.botonRestablecerFiltros);
  }
}
