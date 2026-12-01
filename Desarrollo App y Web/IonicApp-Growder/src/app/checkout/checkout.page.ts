import { Component, NgZone, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ServicebdService } from '../services/servicesbd.service';
import { Productos } from '../services/productos';
import { AlertController, ToastController } from '@ionic/angular';
import { SupabaseService } from '../services/supabase.service';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { InAppBrowser, ToolBarType } from '@capgo/inappbrowser';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit {
  checkoutForm: FormGroup;
  carrito: Productos[] = [];

  // Variables de cálculo
  totalProductos: number = 0;
  iva: number = 0;
  costoEnvioFijo: number = 2650;
  totalFinal: number = 0;

  metodoPagoSeleccionado: 'webpay' | 'mercadopago' = 'webpay';
  procesando: boolean = false;

  regiones = [
    'Región de Arica y Parinacota',
    'Región de Tarapacá',
    'Región de Antofagasta',
    'Región de Atacama',
    'Región de Coquimbo',
    'Región de Valparaíso',
    'Región Metropolitana de Santiago',
    'Región del Libertador General Bernardo O\'Higgins',
    'Región del Maule',
    'Región de Ñuble',
    'Región del Biobío',
    'Región de La Araucanía',
    'Región de Los Ríos',
    'Región de Los Lagos',
    'Región de Aysén del General Carlos Ibáñez del Campo',
    'Región de Magallanes y de la Antártica Chilena'
  ];

  constructor(
    private fb: FormBuilder,
    private bd: ServicebdService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private supabase: SupabaseService,
    private zone: NgZone
  ) {
    this.checkoutForm = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      region: ['Región Metropolitana de Santiago', Validators.required],
      comuna: ['', Validators.required],
      direccion: ['', Validators.required],
      depto: [''],
      instrucciones: ['']
    });
  }

  async ngOnInit() {
    await this.cargarDatosUsuario();
    await this.cargarCarrito();
  }

  async cargarDatosUsuario() {
    const user = await this.bd.getCurrentUser();
    if (user) {
      this.checkoutForm.patchValue({
        nombre: user.nombre || '',
        telefono: user.telefono || '',
        email: user.email || ''
      });
    }
  }

  async cargarCarrito() {
    const user = await this.bd.getCurrentUser();
    if (user) {
      this.carrito = await this.bd.obtenerCarrito(user.username);
      this.calcularTotales();
    }
  }

  calcularTotales() {
    this.totalProductos = this.carrito.reduce((acc, prod) => acc + (prod.precio * (prod.cantidad || 1)), 0);
    this.iva = Math.round(this.totalProductos * 0.19);
    this.totalFinal = this.totalProductos + this.iva + this.costoEnvioFijo;
  }

  async procesarPago() {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.presentToast('Por favor completa todos los campos obligatorios.', 'warning');
      return;
    }

    if (!this.carrito || this.carrito.length === 0) {
      this.presentToast('Tu carrito está vacío.', 'warning');
      return;
    }

    this.procesando = true;
    const formValues = this.checkoutForm.value;

    try {
      const { data: { session } } = await this.supabase.client.auth.getSession();
      const usuarioId = session?.user?.id || null;
      const emailCliente = formValues.email?.trim() || session?.user?.email || '';
      const codigoOrden = `SM-${Math.floor(100000 + Math.random() * 900000)}`;

      const itemsPayload = this.carrito.map(p => ({
        idproducto: p.idproducto,
        nombre: p.nombre,
        precio: p.precio,
        cantidad: p.cantidad || 1,
        imagen: p.foto || 'assets/img/placeholder.svg'
      }));

      // 1. Guardar en Base de Datos como PENDIENTE
      const { data: pedidoData, error: dbError } = await this.supabase.client
        .from('pedidos')
        .insert({
          codigo_pedido: codigoOrden,
          usuario_id: usuarioId,
          nombre_cliente: formValues.nombre.trim(),
          email_cliente: emailCliente,
          telefono_cliente: formValues.telefono.trim(),
          region: formValues.region,
          comuna: formValues.comuna.trim(),
          direccion: formValues.direccion.trim(),
          depto: formValues.depto?.trim() || null,
          instrucciones: formValues.instrucciones?.trim() || null,
          metodo_pago: this.metodoPagoSeleccionado,
          estado: 'pendiente',
          subtotal: this.totalProductos,
          costo_envio: this.costoEnvioFijo,
          total: this.totalFinal,
          items: itemsPayload
        })
        .select()
        .single();

      if (dbError && dbError.code !== '23505') {
        throw new Error(`Error BD (${dbError.code}): ${dbError.message}`);
      }

      // 2. El historial de compras NO se escribe aquí: se registra en /pago-exito
      //    cuando el pago queda confirmado (evita compras fantasma si se cancela el pago).

      // 3. Reservar Stock temporalmente
      try {
        await this.supabase.client.rpc('crear_reserva_stock', {
          p_codigo_reserva: codigoOrden,
          p_items: itemsPayload,
          p_duracion_segundos: 120,
          p_usuario_id: usuarioId,
          p_email: emailCliente
        });
      } catch (stockEx) {
        console.warn('RPC crear_reserva_stock omitida:', stockEx);
      }

      // 4. Invocar Pasarela para obtener link de pago
      const { data: gatewayData, error: gatewayError } = await this.supabase.client.functions.invoke('procesar-pago', {
        body: {
          metodo: this.metodoPagoSeleccionado,
          monto: this.totalFinal,
          orden: codigoOrden,
          comprador: formValues
        }
      });

      if (gatewayError) {
        console.warn('Fallo en pasarela:', gatewayError);
      }

      // ELIMINADO: Ya no disparamos el correo aquí.

      // 5. Abrir la pasarela. El carrito NO se vacía aquí: se vacía recién cuando el pago
      //    se confirma en /pago-exito, así un pago cancelado conserva los productos.
      if (gatewayData?.url) {
        this.presentToast('Redirigiendo al pago seguro...', 'success');
        await this.abrirPasarela(gatewayData.url);
      } else {
        this.presentToast('No se pudo iniciar el pago. Inténtalo nuevamente.', 'danger');
      }

    } catch (err: any) {
      console.error('[CHECKOUT ERROR]:', err);
      this.presentToast(err.message || 'Error al procesar el pedido', 'danger');
    } finally {
      this.procesando = false;
    }
  }

  /**
   * Abre la pasarela (Webpay / Mercado Pago) en un navegador INTEGRADO a la app.
   * Cuando la pasarela vuelve a /api/pago/mobile-redirect se detecta la URL, se cierra
   * el navegador y se navega dentro de la app a /pago-exito o /carro.
   */
  private async abrirPasarela(url: string) {
    // Mercado Pago necesita su interfaz completa (inicio de sesión / cuenta de prueba): navegador del sistema.
    // Webpay Plus se muestra dentro de la app.
    if (this.metodoPagoSeleccionado === 'mercadopago') {
      await this.abrirEnNavegadorExterno(url);
    } else {
      await this.abrirEnNavegadorIntegrado(url);
    }
  }

  /** Navegador del sistema (Chrome). Al terminar, el deep link suemate://pago/... devuelve a la app. */
  private async abrirEnNavegadorExterno(url: string) {
    let resuelto = false;
    const urlSub = await App.addListener('appUrlOpen', (e) => {
      if (e.url.includes('/pago/')) resuelto = true;
    });
    const finSub = await Browser.addListener('browserFinished', () => {
      setTimeout(async () => {
        try { await urlSub.remove(); await finSub.remove(); } catch {}
        // Si volvió sin completar el pago, se ofrece continuar
        if (!resuelto) this.zone.run(() => this.ofrecerReintento(url));
      }, 800);
    });
    await Browser.open({ url });
  }

  private async abrirEnNavegadorIntegrado(url: string) {
    let resuelto = false;
    const limpiar = async (...handles: any[]) => {
      for (const h of handles) { try { await h?.remove(); } catch {} }
    };

    try {
      const urlListener = await InAppBrowser.addListener('urlChangeEvent', async (ev) => {
        if (resuelto) return;
        const destino = this.resolverRetornoPago(ev.url);
        if (!destino) return;
        resuelto = true;
        await limpiar(urlListener, closeListener);
        try { await InAppBrowser.close(); } catch {}
        this.zone.run(() => this.router.navigate(destino.ruta, { queryParams: destino.queryParams }));
      });

      const closeListener = await InAppBrowser.addListener('closeEvent', async () => {
        if (resuelto) return;
        resuelto = true;
        await limpiar(urlListener, closeListener);
        this.zone.run(() => this.ofrecerReintento(url));
      });

      await InAppBrowser.openWebView({
        url,
        title: 'Pago seguro',
        toolbarType: ToolBarType.NAVIGATION,
        showReloadButton: false,
        visibleTitle: true
      });
    } catch (e) {
      console.warn('[CHECKOUT] Navegador integrado no disponible, usando navegador del sistema:', e);
      await Browser.open({ url });
    }
  }

  /** El usuario volvió sin pagar: se le da la opción de continuar con la compra. */
  private async ofrecerReintento(url: string) {
    const alert = await this.alertController.create({
      header: 'Pago no completado',
      message: 'Tu pedido sigue pendiente y tus productos continúan en el carrito. ¿Quieres continuar con el pago?',
      buttons: [
        { text: 'Volver al carrito', role: 'cancel', handler: () => { this.router.navigate(['/carro']); } },
        { text: 'Continuar pago', handler: () => { this.abrirPasarela(url); } }
      ]
    });
    await alert.present();
  }

  /** Interpreta la URL de retorno de la pasarela (misma lógica que /api/pago/mobile-redirect). */
  private resolverRetornoPago(rawUrl: string): { ruta: string[]; queryParams?: any } | null {
    try {
      if (!rawUrl) return null;
      // Deep link directo (por si la pasarela / la web lo usa)
      const esDeepLink = rawUrl.startsWith('suemate://');
      if (!esDeepLink && !rawUrl.includes('/api/pago/mobile-redirect')) return null;

      const u = new URL(rawUrl.replace('suemate://', 'https://suemate.local/'));
      const p = u.searchParams;
      const status = p.get('status');
      const tokenWs = p.get('token_ws');
      const tbkToken = p.get('TBK_TOKEN');
      const orden = p.get('orden');
      const monto = p.get('monto');

      if (esDeepLink && u.pathname.includes('/pago/fracaso')) return { ruta: ['/carro'] };
      if (esDeepLink && u.pathname.includes('/pago/exito')) {
        return { ruta: ['/pago-exito'], queryParams: { orden, monto, token_ws: tokenWs, metodo: p.get('metodo') } };
      }
      if (status === 'approved') {
        return { ruta: ['/pago-exito'], queryParams: { orden, monto, metodo: 'mercadopago' } };
      }
      if (status && status !== 'approved') return { ruta: ['/carro'] };
      if (tbkToken) return { ruta: ['/carro'] };
      if (tokenWs) return { ruta: ['/pago-exito'], queryParams: { token_ws: tokenWs, metodo: 'webpay' } };
      return null; // aún sin parámetros: seguir esperando
    } catch {
      return null;
    }
  }

  // MÉTODO CONSERVADO PARA QUE PUEDAS COPIARLO A TU PÁGINA DE ÉXITO
  // Dejamos esta función aquí momentáneamente para que no pierdas el código, 
  // pero ya no se ejecuta al hacer clic en "Pagar".
  private async enviarCorreoConfirmacion(codigoOrden: string, emailCliente: string, direccion: string, itemsPayload: any[]) {
    try {
      const datosCorreo = {
        orden_id: codigoOrden,
        email_cliente: emailCliente,
        subtotal: this.totalProductos,
        iva: this.iva,
        costo_envio: this.costoEnvioFijo,
        total: this.totalFinal,
        items: itemsPayload,
        despacho: direccion
      };

      const { data, error } = await this.supabase.client.functions.invoke('enviar-correo', {
        body: datosCorreo
      });

      if (error) {
        console.error('[EDGE FUNCTION] Error al enviar correo:', error.message);
      } else {
        console.log('[EDGE FUNCTION] Correo enviado exitosamente:', data);
      }
    } catch (err) {
      console.error('[EDGE FUNCTION] Excepción al conectar:', err);
    }
  }

  async presentToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    toast.present();
  }
}