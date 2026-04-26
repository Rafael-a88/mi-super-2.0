import { useState, useEffect } from 'react';
import {
  collection, addDoc, getDocs,
  deleteDoc, updateDoc, doc, query, where
} from 'firebase/firestore';
import { db } from '@/config/firebase';

interface Item { id: string; nombre: string; }

export function useAdmin() {
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [supermercados, setSupermercados] = useState<Item[]>([]);
  const [productos, setProductos] = useState<Item[]>([]);

  const mostrarMensaje = (msg: string) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 3000);
  };

  const cargarListas = async () => {
    try {
      const [sSnap, pSnap] = await Promise.all([
        getDocs(collection(db, 'supermercados')),
        getDocs(collection(db, 'productos')),
      ]);
      setSupermercados(sSnap.docs.map(d => ({ id: d.id, nombre: d.data().nombre })));
      setProductos(pSnap.docs.map(d => ({ id: d.id, nombre: d.data().nombre })));
    } catch (e) {
      console.error('Error cargando listas:', e);
    }
  };

  useEffect(() => { cargarListas(); }, []);

  // ── Supermercados ────────────────────────────────────────────

  const agregarSupermercado = async (nombre: string) => {
    if (!nombre.trim()) return;
    setLoading(true);
    try {
      const nombreLimpio = nombre.toLowerCase().trim();
      const q = query(collection(db, 'supermercados'), where('nombre', '==', nombreLimpio));
      const snap = await getDocs(q);
      if (!snap.empty) { mostrarMensaje('⚠️ Ese supermercado ya existe'); return; }
      const docRef = await addDoc(collection(db, 'supermercados'), { nombre: nombreLimpio });
      // Actualización local inmediata
      setSupermercados(prev => [...prev, { id: docRef.id, nombre: nombreLimpio }]);
      mostrarMensaje('✅ Supermercado añadido');
    } catch { mostrarMensaje('❌ Error al añadir'); }
    finally { setLoading(false); }
  };

  const eliminarSupermercado = async (id: string) => {
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'supermercados', id));
      // Actualización local inmediata
      setSupermercados(prev => prev.filter(s => s.id !== id));
      mostrarMensaje('🗑️ Supermercado eliminado');
    } catch { mostrarMensaje('❌ Error al eliminar'); }
    finally { setLoading(false); }
  };

  const editarSupermercado = async (id: string, nuevoNombre: string) => {
    if (!nuevoNombre.trim()) return;
    setLoading(true);
    try {
      const nombreLimpio = nuevoNombre.toLowerCase().trim();
      await updateDoc(doc(db, 'supermercados', id), { nombre: nombreLimpio });
      // Actualización local inmediata
      setSupermercados(prev => prev.map(s => s.id === id ? { ...s, nombre: nombreLimpio } : s));
      mostrarMensaje('✅ Supermercado actualizado');
    } catch { mostrarMensaje('❌ Error al actualizar'); }
    finally { setLoading(false); }
  };

  // ── Productos ────────────────────────────────────────────────

  const agregarProducto = async (nombre: string) => {
    if (!nombre.trim()) return;
    setLoading(true);
    try {
      const nombreLimpio = nombre.toLowerCase().trim();
      const q = query(collection(db, 'productos'), where('nombre', '==', nombreLimpio));
      const snap = await getDocs(q);
      if (!snap.empty) { mostrarMensaje('⚠️ Ese producto ya existe'); return; }
      const docRef = await addDoc(collection(db, 'productos'), { nombre: nombreLimpio });
      // Actualización local inmediata
      setProductos(prev => [...prev, { id: docRef.id, nombre: nombreLimpio }]);
      mostrarMensaje('✅ Producto añadido');
    } catch { mostrarMensaje('❌ Error al añadir'); }
    finally { setLoading(false); }
  };

  const eliminarProducto = async (id: string) => {
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'productos', id));
      // Actualización local inmediata
      setProductos(prev => prev.filter(p => p.id !== id));
      mostrarMensaje('🗑️ Producto eliminado');
    } catch { mostrarMensaje('❌ Error al eliminar'); }
    finally { setLoading(false); }
  };

  const editarProducto = async (id: string, nuevoNombre: string) => {
    if (!nuevoNombre.trim()) return;
    setLoading(true);
    try {
      const nombreLimpio = nuevoNombre.toLowerCase().trim();
      await updateDoc(doc(db, 'productos', id), { nombre: nombreLimpio });
      // Actualización local inmediata
      setProductos(prev => prev.map(p => p.id === id ? { ...p, nombre: nombreLimpio } : p));
      mostrarMensaje('✅ Producto actualizado');
    } catch { mostrarMensaje('❌ Error al actualizar'); }
    finally { setLoading(false); }
  };

  return {
    loading, mensaje,
    supermercados, productos,
    agregarSupermercado, eliminarSupermercado, editarSupermercado,
    agregarProducto, eliminarProducto, editarProducto,
  };
}
