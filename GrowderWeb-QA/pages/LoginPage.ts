import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class LoginPage {
  readonly page: Page;
  readonly tituloLogin: Locator;
  readonly campoEmail: Locator;
  readonly campoPassword: Locator;
  readonly botonSubmit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.tituloLogin = page.getByRole('heading', { name: 'Iniciar sesión', exact: true });
    this.campoEmail = page.getByPlaceholder('correo@ejemplo.com');
    this.campoPassword = page.getByPlaceholder('Ingresa tu contraseña');
    this.botonSubmit = page.getByRole('button', { name: 'Iniciar sesión', exact: true });
  }

  async verificarFormularioVisible() {
    await expect(this.tituloLogin).toBeVisible();
    await expect(this.botonSubmit).toBeVisible();
  }

  async iniciarSesion(email: string, contrasena: string) {
    await expect(this.campoPassword).toHaveAttribute('type', 'password');
    await ControlledAction.escribir(this.campoEmail, email);
    await ControlledAction.escribir(this.campoPassword, contrasena);
    await ControlledAction.click(this.botonSubmit);
  }

  async intentarIngresoInvalido(email: string, contrasena: string) {
    let mensaje = '';
    this.page.once('dialog', async (dialogo) => {
      mensaje = dialogo.message();
      await dialogo.dismiss();
    });
    await this.iniciarSesion(email, contrasena);
    await expect.poll(() => mensaje).toMatch(/invalid login credentials|credenciales (de inicio de sesión )?inválidas/i);
  }
}
