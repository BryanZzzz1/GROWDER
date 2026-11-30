import { test as baseTest } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ConfirmacionPagoPage } from '../pages/ConfirmacionPagoPage';
import { MisComprasPage } from '../pages/MisComprasPage';
import { LoginPage } from '../pages/LoginPage';
import { RecuperarPasswordPage } from '../pages/RecuperarPasswordPage';
import { CuentaPage } from '../pages/CuentaPage';
import { BuscarPage } from '../pages/BuscarPage';
import { CartDrawerPage } from '../pages/CartDrawerPage';
import { AdminPage } from '../pages/AdminPage';
import { Navigators } from '../Helpers/Navigators';
import { Urls } from '../enum/Urls';
import { exigirDatoCliente } from '../resource/DatosCliente';
import { ControlledAction } from '../utils/ControlledAction';

// Direcciones de produccion: ninguna prueba puede ejecutarse contra ellas
const dominiosProduccion = ['sumatecl.vercel.app', 'prueba1-seven-sigma.vercel.app'];

// Fixture centralizado para inyectar Page Objects en cada prueba (POM)
export const test = baseTest.extend<{
  entornoQA: void;
  homePage: HomePage;
  productDetailPage: ProductDetailPage;
  confirmacionPagoPage: ConfirmacionPagoPage;
  misComprasPage: MisComprasPage;
  loginPage: LoginPage;
  recuperarPasswordPage: RecuperarPasswordPage;
  cuentaPage: CuentaPage;
  buscarPage: BuscarPage;
  cartDrawerPage: CartDrawerPage;
  adminPage: AdminPage;
}>({                                                                                                                                                                                                                                                                                              
  // Se ejecuta en todas las pruebas, tambien en las que extienden este test
  entornoQA: [async ({ baseURL }, use) => {
    if (!process.env.BASE_URL || !baseURL || process.env.GROWDER_QA_ISOLATED !== '1') {
      throw new Error('Define BASE_URL y GROWDER_QA_ISOLATED=1 solo después de verificar el aislamiento de QA.');
    }
    if (dominiosProduccion.includes(new URL(baseURL).hostname)) {
      throw new Error('El despliegue de producción de GROWDER no es un entorno QA.');
    }
    await use();
  }, { auto: true }],
  homePage: async ({ page }, use) => {
    const home = new HomePage(page);
    await use(home);
  },
  productDetailPage: async ({ page }, use) => {
    const productDetail = new ProductDetailPage(page);
    await use(productDetail);
  },
  confirmacionPagoPage: async ({ page }, use) => {
    const confirmacion = new ConfirmacionPagoPage(page);
    await use(confirmacion);
  },
  misComprasPage: async ({ page }, use) => {
    const compras = new MisComprasPage(page, process.env.GROWDER_QA_PRODUCT || 'Producto de QA');
    await use(compras);
  },
  loginPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await use(login);
  },
  recuperarPasswordPage: async ({ page }, use) => {
    const recuperar = new RecuperarPasswordPage(page);
    await use(recuperar);
  },
  cuentaPage: async ({ page }, use) => {
    const cuenta = new CuentaPage(page);
    await use(cuenta);
  },
  buscarPage: async ({ page }, use) => {
    const buscar = new BuscarPage(page, exigirDatoCliente('PRODUCT'));
    await use(buscar);
  },
  cartDrawerPage: async ({ page }, use) => {
    const cartDrawer = new CartDrawerPage(page);
    await use(cartDrawer);
  },
  adminPage: async ({ page }, use) => {
    const admin = new AdminPage(page);
    await use(admin);
  }
});

export { expect } from '@playwright/test';

type CuentaCliente = 'principal' | 'sinCompras' | 'sesion';

const credencialesCliente = {
  principal: ['EMAIL', 'PASSWORD'],
  sinCompras: ['EMPTY_EMAIL', 'EMPTY_PASSWORD'],
  sesion: ['SESSION_EMAIL', 'SESSION_PASSWORD'],
} as const;

export const testCliente = test.extend<{
  iniciarSesionCliente: (cuenta?: CuentaCliente) => ReturnType<LoginPage['iniciarSesion']>;
  agregarProductoAlCarrito: () => ReturnType<CartDrawerPage['verificarCarritoConProducto']>;
  adjuntarCaptura: (nombre: string) => ReturnType<typeof ControlledAction.adjuntarCaptura>;
}>({
  iniciarSesionCliente: async ({ page, homePage, loginPage }, use) => {
    await use(async (cuenta = 'principal') => {
      const [variableEmail, variableClave] = credencialesCliente[cuenta];
      const email = exigirDatoCliente(variableEmail);
      const clave = exigirDatoCliente(variableClave);
      await Navigators.irA(page, Urls.BASE);
      await homePage.irALogin();
      await loginPage.iniciarSesion(email, clave);
      await Navigators.validarUrlActual(page, Urls.BASE);
      await homePage.verificarSesionIniciada();
    });
  },
  agregarProductoAlCarrito: async ({ homePage, buscarPage, productDetailPage, cartDrawerPage }, use) => {
    await use(async () => {
      const producto = exigirDatoCliente('PRODUCT');
      await homePage.buscarProducto(producto);
      await buscarPage.abrirProducto();
      await productDetailPage.verificarProducto(producto);
      await productDetailPage.comprarAhora();
      await cartDrawerPage.verificarCarritoConProducto(producto);
    });
  },
  adjuntarCaptura: async ({ page }, use, testInfo) => {
    await use((nombre) => ControlledAction.adjuntarCaptura(page, testInfo, nombre));
  },
});

testCliente.use({ video: 'on', trace: 'off' });
