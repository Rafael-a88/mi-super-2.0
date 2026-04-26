import { useEffect, useState } from 'react';
import {
  doc, setDoc, onSnapshot, collection,
  deleteDoc
} from 'firebase/firestore';
import { db } from '@/config/firebase';

// ── ID fijo del documento compartido ──────────────────────────
const LISTA_DOC_ID = 'lista_compartida';
const HISTORIAL_COL = 'historial_listas';

export interface ItemLista {
  id: string;
  nombre: string;
  cantidad: number;
  comprado: boolean;
}

export interface ListaGuardada {
  id: string;
  fecha: string;
  hora: string;
  items: ItemLista[];
}

const normalizar = (i: ItemLista): ItemLista => ({
  ...i,
  cantidad: Math.max(1, i.cantidad ?? 1),
  comprado: i.comprado ?? false,
});

export function useListaCompra() {
  const [lista, setLista] = useState<ItemLista[]>([]);
  const [historial, setHistorial] = useState<ListaGuardada[]>([]);
  const [listo, setListo] = useState(false);

  // ── Escucha en tiempo real la lista compartida ───────────────
  useEffect(() => {
    const ref = doc(db, 'listas', LISTA_DOC_ID);

    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setLista((data.items ?? []).map(normalizar));
      } else {
        setLista([]);
      }
      setListo(true);
    });

    return () => unsub();
  }, []);

  // ── Escucha en tiempo real el historial ──────────────────────
  useEffect(() => {
    const ref = collection(db, HISTORIAL_COL);

    const unsub = onSnapshot(ref, (snap) => {
      const docs = snap.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<ListaGuardada, 'id'>),
      }));
      // Ordenar por id (timestamp) descendente
      docs.sort((a, b) => Number(b.id) - Number(a.id));
      setHistorial(docs);
    });

    return () => unsub();
  }, []);

  // ── Guardar lista en Firestore ───────────────────────────────
  const guardarLista = async (nuevaLista: ItemLista[]) => {
    try {
      await setDoc(doc(db, 'listas', LISTA_DOC_ID), {
        items: nuevaLista,
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Error guardando lista:', e);
    }
  };

  const agregarItem = async (item: Pick<ItemLista, 'id' | 'nombre'>) => {
    setLista(prev => {
      if (prev.find(i => i.id === item.id)) return prev;
      const nueva = [...prev, { ...item, cantidad: 1, comprado: false }];
      guardarLista(nueva);
      return nueva;
    });
  };

  const quitarItem = async (id: string) => {
    setLista(prev => {
      const nueva = prev.filter(i => i.id !== id);
      guardarLista(nueva);
      return nueva;
    });
  };

  const cambiarCantidad = async (id: string, delta: number) => {
    setLista(prev => {
      const nueva = prev.map(i => {
        if (i.id !== id) return i;
        return { ...i, cantidad: Math.max(1, (i.cantidad ?? 1) + delta) };
      });
      guardarLista(nueva);
      return nueva;
    });
  };

  const toggleComprado = async (id: string) => {
    setLista(prev => {
      const nueva = prev.map(i =>
        i.id === id ? { ...i, comprado: !i.comprado } : i
      );
      guardarLista(nueva);
      return nueva;
    });
  };

  const limpiarLista = async () => {
    setLista([]);
    await guardarLista([]);
  };

  const resetComprados = async () => {
    setLista(prev => {
      const nueva = prev.map(i => ({ ...i, comprado: false }));
      guardarLista(nueva);
      return nueva;
    });
  };

  const finalizarLista = async () => {
    if (lista.length === 0) return;
    const ahora = new Date();
    const id = String(ahora.getTime());
    const fecha = ahora.toLocaleDateString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
    const hora = ahora.toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit',
    });
    try {
      await setDoc(doc(db, HISTORIAL_COL, id), {
        fecha,
        hora,
        items: lista.map(normalizar),
      });
    } catch (e) {
      console.error('Error guardando historial:', e);
    }
  };

  const cargarDesdeHistorial = async (listaGuardada: ListaGuardada) => {
    const nueva = listaGuardada.items.map(i => normalizar({ ...i, comprado: false }));
    setLista(nueva);
    await guardarLista(nueva);
  };

  const eliminarDelHistorial = async (id: string) => {
    try {
      await deleteDoc(doc(db, HISTORIAL_COL, id));
    } catch (e) {
      console.error('Error eliminando historial:', e);
    }
  };

  const compradosCount = lista.filter(i => i.comprado).length;

  return {
    lista, historial,
    listo,
    compradosCount,
    agregarItem, quitarItem, limpiarLista,
    cambiarCantidad, toggleComprado, resetComprados,
    finalizarLista, cargarDesdeHistorial, eliminarDelHistorial,
  };
}
