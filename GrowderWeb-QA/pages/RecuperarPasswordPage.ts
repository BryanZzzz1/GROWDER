import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class RecuperarPasswordPage {
  readonly page: Page;
  readonly campoEmail: Locator;
  readonly botonEnviarEnlace: Locator;
  readonly mensajeConfirmacion: Locator;
  readonly correoConfirmado: Locator;
  readonly enlaceVolverLogin: Locator;

  constructor(page: Page) {
    this.page = page;
    this.campoEmail = page.getByPlaceholder('correo@ejemplo.com');
    this.botonEnviarEnlace = page.getByRole('button', { name: 'Enviar enlace de recuperacion', exact: true });
    this.mensajeConfirmacion = page.getByText('Correo enviado', { exact: true });
    this.correoConfirmado = page.getByText(/^Hemos despachado un enlace/);
    this.enlaceVolverLogin = page.getByRole('link', { name: 'Volver al inicio de sesion', exact: true });
  }

  async solicitarRestablecimiento(email: string) {
    await ControlledAction.escribir(this.campoEmail, email);
    const [solicitud] = await Promise.all([
      this.page.waitForRequest((request) =>
        request.method() === 'POST' && new URL(request.url()).pathname === '/auth/v1/recover'),
      ControlledAction.click(this.botonEnviarEnlace),
    ]);
    expect(solicitud.postDataJSON()).toMatchObject({ email });
  }

  async verificarMensajeExito(email: string) {
    await expect(this.mensajeConfirmacion).toBeVisible();
    await expect(this.correoConfirmado).toContainText(email);
  }

  async volverAlLogin() {
    await ControlledAction.click(this.enlaceVolverLogin);
  }
}
