import { ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useListaCompra } from '@/hooks/useListaCompra';
import { usePreciosTabla } from '@/hooks/usePreciosTabla';

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

interface MejorOpcion {
  productoId: string;
  productoNombre: string;
  cantidad: number;
  supermercadoId: string;
  supermercadoNombre: string;
  precio: number;
  precioTotal: number;
}

interface SinPrecio {
  productoId: string;
  productoNombre: string;
  cantidad: number;
}

export default function CompararScreen() {
  const { lista } = useListaCompra();
  const { supermercados, precios } = usePreciosTabla();

  if (lista.length === 0) {
    return (
      <View style={styles.center}>
        <ThemedText style={styles.emptyIcon}>🛒</ThemedText>
        <ThemedText style={styles.emptyTitle}>Lista vacía</ThemedText>
        <ThemedText style={styles.emptyText}>
          Añade productos en la pestaña Lista para ver la comparación.
        </ThemedText>
      </View>
    );
  }

  const mejoresOpciones: MejorOpcion[] = [];
  const sinPrecio: SinPrecio[] = [];

  lista.forEach(item => {
    const preciosDelProducto = precios.filter(p => p.productoId === item.id);
    const cantidad = item.cantidad ?? 1;

    if (preciosDelProducto.length === 0) {
      sinPrecio.push({
        productoId: item.id,
        productoNombre: item.nombre,
        cantidad,
      });
      return;
    }

    const minimo = preciosDelProducto.reduce((prev, curr) =>
      curr.price < prev.price ? curr : prev
    );

    const super_ = supermercados.find(s => s.id === minimo.supermercadoId);

    mejoresOpciones.push({
      productoId: item.id,
      productoNombre: item.nombre,
      cantidad,
      supermercadoId: minimo.supermercadoId,
      supermercadoNombre: super_?.nombre ?? 'Desconocido',
      precio: minimo.price,
      precioTotal: minimo.price * cantidad,
    });
  });

  const porSupermercado = supermercados
    .map(s => ({
      supermercado: s,
      items: mejoresOpciones.filter(o => o.supermercadoId === s.id),
    }))
    .filter(g => g.items.length > 0)
    .sort((a, b) => a.supermercado.nombre.localeCompare(b.supermercado.nombre, 'es'));

  const totalGeneral = mejoresOpciones.reduce((sum, o) => sum + o.precioTotal, 0);

  const superMasCompleto = [...porSupermercado].sort(
    (a, b) => b.items.length - a.items.length
  )[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title" style={styles.title}>📊 Comparar lista</ThemedText>

      {/* ── Resumen rápido ── */}
      <ThemedView style={styles.resumen}>
        <View style={styles.resumenItem}>
          <ThemedText style={styles.resumenNumero}>{lista.length}</ThemedText>
          <ThemedText style={styles.resumenLabel}>productos</ThemedText>
        </View>
        <View style={styles.resumenDivider} />
        <View style={styles.resumenItem}>
          <ThemedText style={styles.resumenNumero}>{porSupermercado.length}</ThemedText>
          <ThemedText style={styles.resumenLabel}>supermercados</ThemedText>
        </View>
        <View style={styles.resumenDivider} />
        <View style={styles.resumenItem}>
          <ThemedText style={styles.resumenNumero}>{`${totalGeneral.toFixed(2)}€`}</ThemedText>
          <ThemedText style={styles.resumenLabel}>total estimado</ThemedText>
        </View>
      </ThemedView>

      {/* ── Grupos por supermercado ── */}
      {porSupermercado.map(grupo => {
        const subtotal = grupo.items.reduce((sum, i) => sum + i.precioTotal, 0);
        const esMasCompleto = grupo.supermercado.id === superMasCompleto?.supermercado.id;

        return (
          <ThemedView
            key={grupo.supermercado.id}
            style={[styles.card, esMasCompleto && styles.cardDestacado]}>

            <View style={styles.cardHeader}>
              <ThemedText style={styles.cardTitulo}>
                {`🏪 ${cap(grupo.supermercado.nombre)}`}
              </ThemedText>
              {esMasCompleto && (
                <View style={styles.badge}>
                  <ThemedText style={styles.badgeText}>⭐ Más completo</ThemedText>
                </View>
              )}
            </View>

            {grupo.items
              .sort((a, b) => a.productoNombre.localeCompare(b.productoNombre, 'es'))
              .map(item => (
                <View key={item.productoId} style={styles.fila}>
                  <ThemedText style={styles.filaProducto}>
                    {`🛍️ ${cap(item.productoNombre)}${item.cantidad > 1 ? ` ×${item.cantidad}` : ''}`}
                  </ThemedText>
                  <View style={styles.filaPrecioCol}>
                    {item.cantidad > 1 && (
                      <ThemedText style={styles.filaUnitario}>
                        {`${item.precio.toFixed(2)}€ c/u`}
                      </ThemedText>
                    )}
                    <ThemedText style={styles.filaPrecio}>
                      {`${item.precioTotal.toFixed(2)}€`}
                    </ThemedText>
                  </View>
                </View>
              ))}

            <View style={styles.subtotalFila}>
              <ThemedText style={styles.subtotalLabel}>Subtotal</ThemedText>
              <ThemedText style={styles.subtotalValor}>{`${subtotal.toFixed(2)}€`}</ThemedText>
            </View>
          </ThemedView>
        );
      })}

      {/* ── Productos sin precio ── */}
      {sinPrecio.length > 0 && (
        <ThemedView style={styles.cardSinPrecio}>
          <ThemedText style={styles.cardTitulo}>⚠️ Sin precio registrado</ThemedText>
          <ThemedText style={styles.sinPrecioHint}>
            Estos productos no tienen precios en ningún supermercado todavía.
          </ThemedText>
          {sinPrecio.map(item => (
            <View key={item.productoId} style={styles.fila}>
              <ThemedText style={styles.filaProducto}>
                {`🛍️ ${cap(item.productoNombre)}${item.cantidad > 1 ? ` ×${item.cantidad}` : ''}`}
              </ThemedText>
              <ThemedText style={styles.sinPrecioTag}>Sin datos</ThemedText>
            </View>
          ))}
        </ThemedView>
      )}

      {/* ── Total general ── */}
      {mejoresOpciones.length > 0 && (
        <ThemedView style={styles.totalCard}>
          <ThemedText style={styles.totalLabel}>💰 Total estimado (precio mínimo)</ThemedText>
          <ThemedText style={styles.totalValor}>{`${totalGeneral.toFixed(2)}€`}</ThemedText>
          {sinPrecio.length > 0 && (
            <ThemedText style={styles.totalNota}>
              {`* No incluye ${sinPrecio.length} producto${sinPrecio.length !== 1 ? 's' : ''} sin precio`}
            </ThemedText>
          )}
        </ThemedView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', opacity: 0.6, lineHeight: 22 },
  title: { textAlign: 'center', marginBottom: 4 },

  // Resumen
  resumen: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e0e0e0',
  },
  resumenItem: { alignItems: 'center', gap: 4 },
  resumenNumero: { fontSize: 22, fontWeight: 'bold', color: '#0a7ea4' },
  resumenLabel: { fontSize: 12, opacity: 0.6 },
  resumenDivider: { width: 1, height: 36, backgroundColor: '#e0e0e0' },

  // Cards supermercado
  card: {
    borderRadius: 12, padding: 16, gap: 8,
    borderWidth: 1, borderColor: '#e0e0e0',
  },
  cardDestacado: {
    borderColor: '#0a7ea4', borderWidth: 2,
    backgroundColor: '#f0f9ff',
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 4,
  },
  cardTitulo: { fontSize: 17, fontWeight: 'bold' },
  badge: {
    backgroundColor: '#0a7ea4', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  badgeText: { color: 'white', fontSize: 11, fontWeight: 'bold' },

  // Filas de producto
  fila: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  filaProducto: { fontSize: 14, flex: 1 },
  filaPrecioCol: { alignItems: 'flex-end', gap: 2 },
  filaUnitario: { fontSize: 11, opacity: 0.5 },
  filaPrecio: { fontSize: 14, fontWeight: '600', color: '#16a34a' },

  // Subtotal
  subtotalFila: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: 8, marginTop: 4,
  },
  subtotalLabel: { fontSize: 14, fontWeight: 'bold', opacity: 0.7 },
  subtotalValor: { fontSize: 15, fontWeight: 'bold', color: '#0a7ea4' },

  // Sin precio
  cardSinPrecio: {
    borderRadius: 12, padding: 16, gap: 8,
    borderWidth: 1, borderColor: '#fbbf24',
    backgroundColor: '#fffbeb',
  },
  sinPrecioHint: { fontSize: 13, opacity: 0.6, marginBottom: 4 },
  sinPrecioTag: { fontSize: 13, color: '#d97706', fontWeight: '600' },

  // Total
  totalCard: {
    borderRadius: 12, padding: 20,
    borderWidth: 2, borderColor: '#16a34a',
    backgroundColor: '#f0fdf4',
    alignItems: 'center', gap: 6,
  },
  totalLabel: { fontSize: 14, opacity: 0.7, textAlign: 'center' },
  totalValor: { fontSize: 32, fontWeight: 'bold', color: '#16a34a' },
  totalNota: { fontSize: 12, opacity: 0.5, textAlign: 'center' },
});
