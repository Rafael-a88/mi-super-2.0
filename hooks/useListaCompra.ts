import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'lista_compra_activa';
const HISTORIAL_KEY = 'lista_compra_historial';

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
  const cargado = useRef(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(HISTORIAL_KEY),
    ]).then(([rawLista, rawHistorial]) => {
      if (rawLista) setLista(JSON.parse(rawLista).map(normalizar));
      if (rawHistorial) setHistorial(JSON.parse(rawHistorial));
      cargado.current = true;
    });
  }, []);

  useEffect(() => {
    if (!cargado.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }, [lista]);

  useEffect(() => {
    if (!cargado.current) return;
    AsyncStorage.setItem(HISTORIAL_KEY, JSON.stringify(historial));
  }, [historial]);

  const agregarItem = (item: Pick<ItemLista, 'id' | 'nombre'>) => {
    setLista(prev => {
      if (prev.find(i => i.id === item.id)) return prev;
      return [...prev, { ...item, cantidad: 1, comprado: false }];
    });
  };

  const quitarItem = (id: string) => {
    setLista(prev => prev.filter(i => i.id !== id));
  };

  const cambiarCantidad = (id: string, delta: number) => {
    setLista(prev => prev.map(i => {
      if (i.id !== id) return i;
      return { ...i, cantidad: Math.max(1, (i.cantidad ?? 1) + delta) };
    }));
  };

  const toggleComprado = (id: string) => {
    setLista(prev => prev.map(i =>
      i.id === id ? { ...i, comprado: !i.comprado } : i
    ));
  };

  const limpiarLista = () => setLista([]);

  const resetComprados = () => {
    setLista(prev => prev.map(i => ({ ...i, comprado: false })));
  };

  const finalizarLista = () => {
    if (lista.length === 0) return;
    const ahora = new Date();
    const id = String(ahora.getTime());
    const fecha = ahora.toLocaleDateString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
    const hora = ahora.toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit',
    });
    const nueva: ListaGuardada = { id, fecha, hora, items: lista.map(normalizar) };
    setHistorial(prev => [nueva, ...prev]);
  };

  const cargarDesdeHistorial = (listaGuardada: ListaGuardada) => {
    setLista(listaGuardada.items.map(i => normalizar({ ...i, comprado: false })));
  };

  const eliminarDelHistorial = (id: string) => {
    setHistorial(prev => prev.filter(l => l.id !== id));
  };

  const compradosCount = lista.filter(i => i.comprado).length;

  return {
    lista, historial,
    compradosCount,
    agregarItem, quitarItem, limpiarLista,
    cambiarCantidad, toggleComprado, resetComprados,
    finalizarLista, cargarDesdeHistorial, eliminarDelHistorial,
  };
}
