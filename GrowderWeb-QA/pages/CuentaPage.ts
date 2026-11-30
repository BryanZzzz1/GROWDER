import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class CuentaPage {
  readonly page: Page;
  readonly cuenta: Locator;
  readonly botonCerrarSesion: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cuenta = page.getByRole('heading', { level: 1 });
    this.botonCerrarSesion = page.getByRole('button', { name: 'Cerrar sesión', exact: true });
  }

  async verificarCuenta(email: string) {
    await expect(this.cuenta).toHaveText(email);
  }

  async cerrarSesion() {
    const [respuesta] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname === '/auth/v1/logout'),
      ControlledAction.click(this.botonCerrarSesion),
    ]);
    expect(respuesta.ok(), 'Supabase debe confirmar el cierre de sesión').toBe(true);
  }
}
