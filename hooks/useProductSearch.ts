import { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

type PreciosResult = Record<string, number>;

export function useProductSearch() {
  const [result, setResult] = useState<PreciosResult | null>(null);
  const [searched, setSearched] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (queryText: string) => {
    const key = queryText.toLowerCase().trim();
    if (!key) return;

    setSearched(key);
    setLoading(true);
    setResult(null);

    try {
      // 1. Buscar el producto por nombre
      const productosRef = collection(db, 'productos');
      const productQuery = query(productosRef, where('nombre', '==', key));
      const productSnap = await getDocs(productQuery);

      if (productSnap.empty) {
        setResult(null);
        setLoading(false);
        return;
      }

      const productoId = productSnap.docs[0].id;

      // 2. Buscar los precios de ese producto
      const preciosRef = collection(db, 'precios');
      const preciosQuery = query(preciosRef, where('productoId', '==', productoId));
      const preciosSnap = await getDocs(preciosQuery);

      if (preciosSnap.empty) {
        setResult(null);
        setLoading(false);
        return;
      }

      // 3. Para cada precio, obtener el nombre del supermercado
      const supermercadosRef = collection(db, 'supermercados');
      const supSnap = await getDocs(supermercadosRef);
      const supMap: Record<string, string> = {};
      supSnap.docs.forEach(doc => {
        supMap[doc.id] = doc.data().nombre.toLowerCase();
      });

      // 4. Construir el resultado
      const precios: PreciosResult = {};
      preciosSnap.docs.forEach(doc => {
        const data = doc.data();
        const supNombre = supMap[data.supermercadoId] ?? data.supermercadoId;
        precios[supNombre] = data.price;
      });

      setResult(precios);
    } catch (error) {
      console.error('Error buscando producto:', error);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return { result, searched, loading, handleSearch };
}
