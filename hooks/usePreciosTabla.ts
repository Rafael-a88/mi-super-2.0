import { useState, useEffect, useCallback } from 'react';
import {
  collection, getDocs, addDoc, updateDoc, doc, deleteDoc
} from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface Supermercado { id: string; nombre: string; }
export interface Producto { id: string; nombre: string; }
export interface PrecioDoc { id: string; productoId: string; supermercadoId: string; price: number; }

export function usePreciosTabla() {
  const [supermercados, setSupermercados] = useState<Supermercado[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [precios, setPrecios] = useState<PrecioDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [sSnap, pSnap, prSnap] = await Promise.all([
        getDocs(collection(db, 'supermercados')),
        getDocs(collection(db, 'productos')),
        getDocs(collection(db, 'precios')),
      ]);
      setSupermercados(sSnap.docs.map(d => ({ id: d.id, nombre: d.data().nombre })));
      setProductos(pSnap.docs.map(d => ({ id: d.id, nombre: d.data().nombre })));
      setPrecios(prSnap.docs.map(d => ({
        id: d.id,
        productoId: d.data().productoId,
        supermercadoId: d.data().supermercadoId,
        price: d.data().price,
      })));
    } catch (e) {
      console.error('Error cargando datos:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const getPrecio = (productoId: string, supermercadoId: string): PrecioDoc | undefined =>
    precios.find(p => p.productoId === productoId && p.supermercadoId === supermercadoId);

  const guardarPrecio = async (productoId: string, supermercadoId: string, valor: string) => {
    const num = parseFloat(valor.replace(',', '.'));
    if (isNaN(num) || num < 0) return;

    const key = `${productoId}-${supermercadoId}`;
    setGuardando(key);

    try {
      const existente = getPrecio(productoId, supermercadoId);
      if (existente) {
        await updateDoc(doc(db, 'precios', existente.id), {
          price: num,
          fecha: new Date().toISOString().split('T')[0],
        });
      } else {
        await addDoc(collection(db, 'precios'), {
          productoId,
          supermercadoId,
          price: num,
          fecha: new Date().toISOString().split('T')[0],
        });
      }
      await cargar();
    } catch (e) {
      console.error('Error guardando precio:', e);
    } finally {
      setGuardando(null);
    }
  };

  // ✅ Nuevo: borrar precio de Firestore
  const borrarPrecio = async (productoId: string, supermercadoId: string) => {
    const existente = getPrecio(productoId, supermercadoId);
    if (!existente) return;

    const key = `${productoId}-${supermercadoId}`;
    setGuardando(key);

    try {
      await deleteDoc(doc(db, 'precios', existente.id));
      await cargar();
    } catch (e) {
      console.error('Error borrando precio:', e);
    } finally {
      setGuardando(null);
    }
  };

  return { supermercados, productos, precios, loading, guardando, getPrecio, guardarPrecio, borrarPrecio };
}
