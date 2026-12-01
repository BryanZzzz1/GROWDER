import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ServicebdService } from '../../services/servicesbd.service';

interface Compra {
  id: number | string;
  idproducto: number;
  foto: string;
  nombre: string;
  precio: number;
  cantidad: number;
  estado?: string;
}

@Component({
  selector: 'app-historial-compras',
  templateUrl: './historial-compras.page.html',
  styleUrls: ['./historial-compras.page.scss'],
})
export class HistorialComprasPage implements OnInit {
  historialCompras: Compra[] = [];
  cargando: boolean = false;

  constructor(
    private bd: ServicebdService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
  }

  async ionViewWillEnter() {
    await this.cargarHistorial();
  }

  async cargarHistorial() {
    this.cargando = true;
    try {
      // CORRECCIÓN: Ahora llama a bd.obtenerHistorialCompras() en vez de usar cartService directamente
      this.historialCompras = await this.bd.obtenerHistorialCompras();
      console.log('[Mis Compras] Registros obtenidos desde Supabase:', this.historialCompras);
    } catch (error: any) {
      console.error('[Mis Compras] Error al cargar:', error);
      const toast = await this.toastController.create({
        message: `Error cargando historial: ${error.message || 'Desconocido'}`,
        color: 'danger',
        duration: 3000
      });
      await toast.present();
    } finally {
      this.cargando = false;
      this.cdr.detectChanges(); // Forzar actualización del DOM
    }
  }

  async doRefresh(event: any) {
    await this.cargarHistorial();
    event.target.complete();
  }

  async volverAComprar(idproducto: number) {
    const producto = await this.bd.getProductById(idproducto);

    if (!producto || !producto.activo) {
      const toast = await this.toastController.create({
        message: 'Este artículo ya no se encuentra disponible en nuestro catálogo',
        duration: 2500,
        position: 'bottom',
        color: 'dark',
        cssClass: 'app-toast'
      });
      await toast.present();
    } else {
      this.router.navigate(['/dtproducto', idproducto]);
    }
  }

  verDetalle(item: any) {
    // Usar pedido_id, id o codigo_pedido según corresponda al objeto aplanado
    const identificador = item.pedido_id || item.codigo_pedido || item.id;
    this.router.navigate(['/detalle-pedido', identificador]);
  }

  async confirmarEliminar(item: Compra) {
    const alert = await this.alertController.create({
      header: 'Eliminar compra',
      message: `¿Quitar "${item.nombre}" de tu historial? Esto no afecta tu pedido ya realizado.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.eliminarItem(item) }
      ]
    });
    await alert.present();
  }

  async confirmarLimpiarHistorial() {
    const alert = await this.alertController.create({
      header: 'Limpiar historial',
      message: '¿Eliminar todas las compras de tu historial? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Limpiar todo', role: 'destructive', handler: () => this.limpiarTodo() }
      ]
    });
    await alert.present();
  }

  private async eliminarItem(item: Compra) {
    const ok = await this.bd.eliminarCompraHistorial(item.id);
    if (ok) {
      this.historialCompras = this.historialCompras.filter(c => c.id !== item.id);
      this.mostrarToast('Compra eliminada del historial', 'dark');
    } else {
      this.mostrarToast('No se pudo eliminar. Inténtalo de nuevo.', 'danger');
    }
    this.cdr.detectChanges();
  }

  private async limpiarTodo() {
    const ok = await this.bd.limpiarHistorialCompras();
    if (ok) {
      this.historialCompras = [];
      this.mostrarToast('Historial limpiado', 'dark');
    } else {
      this.mostrarToast('No se pudo limpiar el historial. Inténtalo de nuevo.', 'danger');
    }
    this.cdr.detectChanges();
  }

  private async mostrarToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, color, duration: 2200, position: 'bottom' });
    await toast.present();
  }
}
