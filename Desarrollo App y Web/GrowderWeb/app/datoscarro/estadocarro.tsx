'use client'
import { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react'
// AJUSTA ESTA RUTA según dónde tengas exportado tu cliente de Supabase en Next.js
import { supabase } from '@/src/lib/supabase'
import { obtenerFotosProductos } from '@/src/lib/imagenesProducto'

export interface ItemCarrito {
  id: string
  nombre: string
  precio: number
  imagen: string
  cantidad: number
}

interface ContextoCarritoTipo {
  carrito: ItemCarrito[]
  agregarAlCarrito: (producto: Omit<ItemCarrito, 'cantidad'>, cantidad?: number) => void
  eliminarDelCarrito: (id: string) => void
  actualizarCantidad?: (id: string, delta: number) => void
  limpiarCarrito?: () => void
  carritoCargado: boolean
  carritoAbierto: boolean
  setCarritoAbierto: (abierto: boolean) => void
  total: number
}

const CLAVE_ESPEJO = 'carrito_espejo'

const leerEspejo = (): ItemCarrito[] => {
  try {
    const raw = localStorage.getItem(CLAVE_ESPEJO)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

const ContextoCarrito = createContext<ContextoCarritoTipo | undefined>(undefined)

export function ProveedorCarrito({ children }: { children: ReactNode }) {
  const [carrito, setCarrito] = useState<ItemCarrito[]>([])
  const [carritoAbierto, setCarritoAbierto] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const userIdRef = useRef<string | null>(null)
  const [carritoCargado, setCarritoCargado] = useState(false)

  // Espejo local del carrito: si la nube falla o devuelve vacío por un error
  // transitorio (token, RLS, red) al recargar, se recupera desde aquí.
  useEffect(() => {
    if (!carritoCargado) return
    try { localStorage.setItem(CLAVE_ESPEJO, JSON.stringify(carrito)) } catch {}
  }, [carrito, carritoCargado])

  // ==========================================
  // 1. SINCRONIZACIÓN INICIAL Y DE SESIÓN
  // ==========================================
  useEffect(() => {
    const initSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const uid = session?.user?.id || null
      userIdRef.current = uid
      setUserId(uid)

      try {
        if (uid) {
          await cargarCarritoNube(uid)
          await fusionarCarritoLocalNube(uid)
        } else {
          cargarCarritoLocal()
        }
      } finally {
        setCarritoCargado(true)
      }
    }

    initSession()

    // Escuchar cuando el usuario inicia o cierra sesión en tiempo real
    // OJO: Supabase emite SIGNED_IN cada vez que la pestaña recupera el foco (y
    // TOKEN_REFRESHED al renovar el token). Si recargamos el carrito en cada uno
    // de esos eventos, una consulta con token a medio renovar devuelve [] por RLS
    // y el carrito "se vacía". Solo reaccionamos cuando el usuario realmente cambia.
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      const uid = session?.user?.id || null

      if (event === 'SIGNED_OUT') {
        userIdRef.current = null
        setUserId(null)
        setCarrito([])
        localStorage.removeItem('carrito_invitado')
        localStorage.removeItem(CLAVE_ESPEJO)
        return
      }

      // Eventos que no implican cambio de usuario: ignorar
      if (!uid || uid === userIdRef.current) return

      userIdRef.current = uid
      setUserId(uid)

      if (event === 'SIGNED_IN') {
        // Diferido: no se deben hacer llamadas a supabase dentro del callback (deadlock)
        setTimeout(async () => {
          await fusionarCarritoLocalNube(uid)
          await cargarCarritoNube(uid)
        }, 0)
      }
    })

    return () => { authListener.subscription.unsubscribe() }
  }, [])

  // ==========================================
  // 2. MÉTODOS DE LECTURA Y FUSIÓN (MERGE)
  // ==========================================
  const cargarCarritoLocal = () => {
    const guardado = localStorage.getItem('carrito_invitado')
    if (guardado) setCarrito(JSON.parse(guardado))
  }

  const guardarCarritoLocal = (nuevoCarrito: ItemCarrito[]) => {
    setCarrito(nuevoCarrito)
    localStorage.setItem('carrito_invitado', JSON.stringify(nuevoCarrito))
  }

  const cargarCarritoNube = async (uid: string) => {
    const { data, error } = await supabase
      .from('carrito')
      .select('id, idproducto, nombre, precio, cantidad')
      .eq('user_id', uid)

    if (error) console.error('Error al cargar carrito desde la nube:', error)

    if (!error && data && data.length > 0) {
      let fotos: Record<string, string> = {}
      try {
        fotos = await obtenerFotosProductos(data.map((item: any) => item.idproducto))
      } catch (e) {
        console.error('Error al cargar fotos del carrito:', e)
      }
      const mapeado: ItemCarrito[] = data.map((item: any) => ({
        id: item.idproducto.toString(),
        nombre: item.nombre,
        precio: item.precio,
        imagen: fotos[String(item.idproducto)] || '',
        cantidad: item.cantidad
      }))
      setCarrito(mapeado)
      return
    }

    // Nube vacía o con error: recuperar desde el espejo local para no perder el carrito
    const espejo = leerEspejo()
    if (espejo.length > 0) {
      setCarrito(espejo)
      for (const item of espejo) {
        await accionAgregarNube(uid, item, item.cantidad)
      }
    }
  }

  const fusionarCarritoLocalNube = async (uid: string) => {
    const guardado = localStorage.getItem('carrito_invitado')
    if (guardado) {
      const carritoLocal: ItemCarrito[] = JSON.parse(guardado)
      if (carritoLocal.length > 0) {
        // Subimos lo de invitado a la nube
        for (const item of carritoLocal) {
          await accionAgregarNube(uid, item, item.cantidad)
        }
        localStorage.removeItem('carrito_invitado')
      }
    }
  }

  const accionAgregarNube = async (uid: string, producto: Omit<ItemCarrito, 'cantidad'>, cantidad: number) => {
    const { data: existing } = await supabase
      .from('carrito')
      .select('id, cantidad')
      .eq('user_id', uid)
      .eq('idproducto', producto.id)
      .maybeSingle()

    if (existing) {
      const { error } = await supabase.from('carrito').update({ cantidad: existing.cantidad + cantidad }).eq('id', existing.id)
      if (error) console.error('Error al actualizar carrito en la nube:', error)
    } else {
      const { error } = await supabase.from('carrito').insert({
        user_id: uid,
        idproducto: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        // La columna "descripcion" de la tabla carrito es NOT NULL
        descripcion: (producto as { descripcion?: string }).descripcion ?? '',
        cantidad: cantidad
      })
      if (error) console.error('Error al guardar en carrito en la nube:', error)
    }
  }

  // ==========================================
  // 3. MÉTODOS PÚBLICOS DEL CONTEXTO
  // ==========================================
  const agregarAlCarrito = async (producto: Omit<ItemCarrito, 'cantidad'>, cantidad: number = 1) => {
    // 1. Actualizamos la Interfaz Gráfica Inmediatamente (Optimista)
    const existe = carrito.find((item) => item.id === producto.id)
    const nuevoCarritoEstado: ItemCarrito[] = existe
      ? carrito.map((item) => item.id === producto.id ? { ...item, cantidad: item.cantidad + cantidad } : item)
      : [...carrito, { ...producto, cantidad }]
    setCarrito(nuevoCarritoEstado)
    setCarritoAbierto(true)

    // 2. Guardamos en el lugar correspondiente
    if (userId) {
      await accionAgregarNube(userId, producto, cantidad)
    } else {
      guardarCarritoLocal(nuevoCarritoEstado)
    }
  }

  const eliminarDelCarrito = async (id: string) => {
    setCarrito((previo) => previo.filter((item) => item.id !== id))

    if (userId) {
      await supabase.from('carrito').delete().eq('user_id', userId).eq('idproducto', id)
    } else {
      const nuevoCarrito = carrito.filter((item) => item.id !== id)
      guardarCarritoLocal(nuevoCarrito)
    }
  }

  const actualizarCantidad = async (id: string, delta: number) => {
    const itemActual = carrito.find(item => item.id === id)
    if (!itemActual) return

    const nuevaCantidad = itemActual.cantidad + delta

    if (nuevaCantidad <= 0) {
      await eliminarDelCarrito(id)
      return
    }

    // Actualización UI Optimista
    setCarrito((prev) => prev.map(item => item.id === id ? { ...item, cantidad: nuevaCantidad } : item))

    if (userId) {
      await supabase.from('carrito').update({ cantidad: nuevaCantidad }).eq('user_id', userId).eq('idproducto', id)
    } else {
      const nuevoCarrito = carrito.map((item) => item.id === id ? { ...item, cantidad: nuevaCantidad } : item)
      guardarCarritoLocal(nuevoCarrito)
    }
  }

  const limpiarCarrito = async () => {
    setCarrito([])
    // Se limpia todo el almacenamiento local, sea invitado o logueado
    try {
      localStorage.removeItem('carrito_invitado')
      localStorage.setItem(CLAVE_ESPEJO, '[]')
    } catch {}

    // El userId del estado puede estar aún en null justo después de volver de la
    // pasarela (recarga completa): se consulta la sesión real para borrar en la nube.
    let uid = userIdRef.current
    if (!uid) {
      const { data: { session } } = await supabase.auth.getSession()
      uid = session?.user?.id || null
    }
    if (uid) {
      const { error } = await supabase.from('carrito').delete().eq('user_id', uid)
      if (error) console.error('Error al vaciar el carrito en la nube:', error)
    }
  }

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0)

  return (
    <ContextoCarrito.Provider 
      value={{ 
        carrito, 
        agregarAlCarrito, 
        eliminarDelCarrito,
        actualizarCantidad,
        limpiarCarrito,
        carritoCargado,
        carritoAbierto,
        setCarritoAbierto, 
        total 
      }}
    >
      {children}
    </ContextoCarrito.Provider>
  )
}

export const usarCarrito = () => {
  const contexto = useContext(ContextoCarrito)
  if (!contexto) throw new Error('usarCarrito debe usarse dentro de ProveedorCarrito')
  return contexto
}