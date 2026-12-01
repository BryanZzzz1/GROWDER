import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ServicebdService } from '../../services/servicesbd.service';

import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-detalle-pedido',
  templateUrl: './detalle-pedido.page.html',
  styleUrls: ['./detalle-pedido.page.scss'],
})
export class DetallePedidoPage implements OnInit {
  pedidoId: string = '';
  pedido: any = null;
  estadoIndex: number = 0; // 0 = pendiente, 1 = en despacho, 2 = recibido
  
  constructor(
    private route: ActivatedRoute,
    private bd: ServicebdService,
    private supabaseService: SupabaseService
  ) { }

  ngOnInit() {
    this.pedidoId = this.route.snapshot.paramMap.get('id') || '';
    if (this.pedidoId) {
      this.cargarDetalle();
    }
  }

  cargado = false;

  async cargarDetalle() {
    if (!this.pedidoId) return;
    this.cargado = false;

    try {
      const { data: { session } } = await this.supabaseService.client.auth.getSession();
      const uid = session?.user?.id || null;
      let pedido: any = null;

      if (/^SM-/i.test(this.pedidoId)) {
        // Llega con el código del pedido (por ejemplo desde una notificación)
        const { data } = await this.supabaseService.client
          .from('pedidos').select('*').eq('codigo_pedido', this.pedidoId).maybeSingle();
        pedido = data;
      } else {
        // Llega con el id de una fila del historial de compras (Mis Compras)
        const compra = await this.bd.getPurchaseById(Number(this.pedidoId));
        if (compra) {
          pedido = await this.buscarPedidoDeCompra(compra, uid) || this.pedidoDesdeCompra(compra);
        } else if (uid) {
          const { data } = await this.supabaseService.client
            .from('pedidos').select('*').eq('id', this.pedidoId).eq('usuario_id', uid).maybeSingle();
          pedido = data;
        }
      }

      if (pedido) await this.completarFotos(pedido);
      this.pedido = pedido;
      if (pedido) {
        const estadoStr = (pedido.estado || '').toLowerCase().trim();
        if (estadoStr === 'recibido' || estadoStr === 'entregado') {
          this.estadoIndex = 2;
        } else if (estadoStr === 'en despacho' || estadoStr === 'en camino') {
          this.estadoIndex = 1;
        } else {
          this.estadoIndex = 0;
        }
      }
    } catch (err: any) {
      console.error('[DetallePedido] Error al cargar orden:', err);
      this.pedido = null;
    } finally {
      this.cargado = true;
    }
  }

  /** Las fotos guardadas en el pedido pueden ser inválidas: se usan las reales del producto. */
  private async completarFotos(pedido: any) {
    const items: any[] = Array.isArray(pedido.items) ? pedido.items : [];
    const ids = [...new Set(items.map(i => i.idproducto).filter(id => id != null))];
    const valida = (f: any) => typeof f === 'string' && /^(https?:|data:)/.test(f);
    let fotos = new Map<number, string>();
    if (ids.length) {
      const { data } = await this.supabaseService.client
        .from('producto').select('idproducto, foto').in('idproducto', ids);
      fotos = new Map((data || []).map((p: any) => [p.idproducto, p.foto]));
    }
    pedido.items = items.map(i => {
      const real = fotos.get(i.idproducto);
      return { ...i, foto: valida(real) ? real : (valida(i.imagen) ? i.imagen : (valida(i.foto) ? i.foto : '')) };
    });
  }

  /** Busca el pedido del usuario que contiene el producto comprado, el más cercano en el tiempo. */
  private async buscarPedidoDeCompra(compra: any, uid: string | null): Promise<any | null> {
    if (!uid) return null;
    const { data } = await this.supabaseService.client
      .from('pedidos').select('*').eq('usuario_id', uid)
      .order('created_at', { ascending: false }).limit(60);
    const fechaCompra = new Date(compra.fecha).getTime();
    let mejor: any = null;
    let mejorDif = Infinity;
    for (const p of data || []) {
      const items: any[] = Array.isArray(p.items) ? p.items : [];
      if (!items.some(it => it.idproducto === compra.idproducto)) continue;
      const dif = Math.abs(new Date(p.created_at).getTime() - fechaCompra);
      if (dif < mejorDif) { mejor = p; mejorDif = dif; }
    }
    // Máximo 1 día de diferencia entre el pedido y el registro del historial
    return mejor && mejorDif < 24 * 60 * 60 * 1000 ? mejor : null;
  }

  /** Respaldo: arma el detalle con los datos del propio registro del historial. */
  private pedidoDesdeCompra(compra: any): any {
    const subtotal = (compra.precio || 0) * (compra.cantidad || 1);
    return {
      codigo_pedido: null,
      estado: 'recibido',
      created_at: compra.fecha,
      items: [{ nombre: compra.nombre, cantidad: compra.cantidad, precio: compra.precio, imagen: compra.foto }],
      descripcion: compra.descripcion,
      subtotal,
      costo_envio: null,
      total: subtotal,
      direccion: null
    };
  }
}
