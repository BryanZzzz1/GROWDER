import { testCliente as test } from '../BaseTest';
import { Navigators } from '../../Helpers/Navigators';
import { MockHelpers } from '../../Helpers/MockHelpers';
import { Urls } from '../../enum/Urls';
import { exigirDatoCliente } from '../../resource/DatosCliente';

test.describe('Cliente | Autenticación y sesión', () => {
  test('[TC-AUTH-001] Inicia sesión, consulta su cuenta y cierra sesión', async ({
    page, homePage, cuentaPage, iniciarSesionCliente, adjuntarCaptura,
  }) => {
    await test.step('Dado que el cliente inicia sesión desde la tienda', async () => {
      await iniciarSesionCliente('sesion');
    });
    await test.step('Cuando abre Mi cuenta, entonces ve su propio correo', async () => {
      await homePage.irAMiCuenta();
      await cuentaPage.verificarCuenta(exigirDatoCliente('SESSION_EMAIL'));
      await adjuntarCaptura('Cuenta del cliente');
    });
    await test.step('Cuando cierra sesión, entonces vuelve a la tienda como visitante', async () => {
      await cuentaPage.cerrarSesion();
      await Navigators.validarUrlActual(page, Urls.BASE);
      await homePage.verificarSesionCerrada();
      await page.reload();
      await homePage.verificarSesionCerrada();
      await adjuntarCaptura('Sesión cerrada');
    });
  });

  test('[TC-AUTH-002] Rechaza una contraseña incorrecta y conserva el inicio de sesión', async ({
    page, homePage, loginPage, adjuntarCaptura,
  }) => {
    await test.step('Dado que el visitante abre el formulario de inicio de sesión', async () => {
      await Navigators.irA(page, Urls.BASE);
      await homePage.irALogin();
      await loginPage.verificarFormularioVisible();
    });
    await test.step('Cuando envía una contraseña incorrecta, entonces ve el rechazo y permanece en el formulario', async () => {
      const claveNegativa = 'Growder-QA-clave-incorrecta-2026';
      const claveIncorrecta = exigirDatoCliente('PASSWORD') === claveNegativa ? `${claveNegativa}-distinta` : claveNegativa;
      await loginPage.intentarIngresoInvalido(exigirDatoCliente('EMAIL'), claveIncorrecta);
      await Navigators.validarUrlActual(page, Urls.LOGIN);
      await loginPage.verificarFormularioVisible();
      await adjuntarCaptura('Formulario después del rechazo');
    });
  });

  test('[TC-AUTH-003] Confirma en pantalla la solicitud simulada de recuperación', async ({
    page, loginPage, recuperarPasswordPage, adjuntarCaptura,
  }) => {
    const email = 'recuperacion@growder.test';

    await test.step('Dado que el visitante abre el formulario de recuperación', async () => {
      await MockHelpers.mockRespuesta(page, (url) => url.pathname === '/auth/v1/recover', 200, {}, 'POST');
      await Navigators.irA(page, Urls.RECUPERAR_PASSWORD);
    });
    await test.step('Cuando solicita recuperar el acceso, entonces ve la confirmación para el correo ingresado', async () => {
      await recuperarPasswordPage.solicitarRestablecimiento(email);
      await recuperarPasswordPage.verificarMensajeExito(email);
      await adjuntarCaptura('Confirmación de recuperación simulada');
    });
    await test.step('Cuando vuelve al inicio de sesión, entonces ve el formulario disponible', async () => {
      await recuperarPasswordPage.volverAlLogin();
      await Navigators.validarUrlActual(page, Urls.LOGIN);
      await loginPage.verificarFormularioVisible();
    });
  });
});
