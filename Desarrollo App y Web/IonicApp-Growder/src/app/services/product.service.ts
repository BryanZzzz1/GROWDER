import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AlertService } from './alert.service';
import { Productos } from './productos';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly productsSubject = new BehaviorSubject<Productos[]>([]);
  private cache: { ts: number; data: Productos[] } | null = null;
  private enCurso: Promise<Productos[]> | null = null;
  private readonly TTL_MS = 30_000; // los productos se reutilizan 30 s

  constructor(
    private supabaseService: SupabaseService,
    private alertService: AlertService
  ) {}

  /** Productos activos con caché de 30 s y consultas en curso compartidas (evita pedirlos 2 veces al abrir). */
  async getActive(forzar = false): Promise<Productos[]> {
    if (!forzar && this.cache && Date.now() - this.cache.ts < this.TTL_MS) return this.cache.data;
    if (this.enCurso) return this.enCurso;
    this.enCurso = this.cargarActivos().finally(() => { this.enCurso = null; });
    return this.enCurso;
  }

  private async cargarActivos(): Promise<Productos[]> {
    try {
      // Pedimos las imágenes asociadas para el fallback
      const { data, error } = await this.supabaseService.client
        .from('producto')
        .select(`
          *,
          imagenes (
            url
          )
        `)
        .eq('activo', true);
      if (error) throw error;
      
      const products = (data || []).map((p: any) => {
        p.foto = p.foto || (p.imagenes && p.imagenes.length > 0 ? p.imagenes[0].url : 'assets/img/placeholder.svg');
        return p as Productos;
      });
      
      this.productsSubject.next(products);
      this.cache = { ts: Date.now(), data: products };
      return products;
    } catch (error) {
      this.alertService.handleError('Obtener Productos', error);
      return [];
    }
  }

  async getById(id: number): Promise<Productos | null> {
    try {
      const { data, error } = await this.supabaseService.client
        .from('producto')
        .select('*')
        .eq('idproducto', id)
        .single();
      if (error) throw error;
      return data;
    } catch {
      return null;
    }
  }

  getAllObservable(): Observable<Productos[]> {
    return this.productsSubject.asObservable();
  }

  async getImages(productoId: number): Promise<string[]> {
    try {
      const { data, error } = await this.supabaseService.client
        .from('imagenes')
        .select('url')
        .eq('productoId', productoId);
      if (error) throw error;
      return data?.map(image => image.url) || [];
    } catch {
      return [];
    }
  }

  async addImage(productoId: number, url: string): Promise<void> {
    await this.supabaseService.client.from('imagenes').insert({ productoId, url });
  }

  async activate(idproducto: number): Promise<void> {
    await this.supabaseService.client
      .from('producto')
      .update({ activo: true })
      .eq('idproducto', idproducto);
  }
}
