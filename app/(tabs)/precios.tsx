import { useState, useEffect } from 'react';
import {
  ScrollView, StyleSheet, TextInput,
  ActivityIndicator, View, useWindowDimensions, TouchableOpacity
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { usePreciosTabla } from '@/hooks/usePreciosTabla';

const cap = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

const ordenAlfabetico = (a: { nombre: string }, b: { nombre: string }) =>
  a.nombre.localeCompare(b.nombre, 'es');

function CeldaPrecio({
  productoId,
  supermercadoId,
  precioActual,
  guardando,
  onGuardar,
  anchoCelda,
  esMinimo,
}: {
  productoId: string;
  supermercadoId: string;
  precioActual?: number;
  guardando: boolean;
  onGuardar: (productoId: string, supermercadoId: string, valor: string) => void;
  anchoCelda: number;
  esMinimo: boolean;
}) {
  const [valor, setValor] = useState(precioActual !== undefined ? String(precioActual) : '');
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    if (!editando) {
      setValor(precioActual !== undefined ? String(precioActual) : '');
    }
  }, [precioActual, editando]);

  return (
    <View style={[celda.wrapper, { width: anchoCelda }]}>
      <TextInput
        style={[
          celda.input,
          { width: anchoCelda - 16 },
          precioActual !== undefined && (esMinimo ? celda.inputMinimo : celda.inputCaro),
        ]}
        value={valor}
        onChangeText={setValor}
        onFocus={() => setEditando(true)}
        onBlur={() => {
          setEditando(false);
          if (valor.trim() !== '' && valor !== String(precioActual)) {
            onGuardar(productoId, supermercadoId, valor);
          }
        }}
        keyboardType="decimal-pad"
        placeholder="—"
        placeholderTextColor="#bbb"
      />
      {guardando && (
        <ActivityIndicator size="small" color="#0a7ea4" style={celda.spinner} />
      )}
    </View>
  );
}

export default function PreciosScreen() {
  const { width } = useWindowDimensions();
  const { supermercados, productos, loading, guardando, getPrecio, guardarPrecio } = usePreciosTabla();
  const [busqueda, setBusqueda] = useState('');

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0a7ea4" />
        <ThemedText style={styles.loadingText}>Cargando tabla...</ThemedText>
      </View>
    );
  }

  if (productos.length === 0 || supermercados.length === 0) {
    return (
      <View style={styles.center}>
        <ThemedText style={styles.emptyText}>
          Añade productos y supermercados desde las pestañas correspondientes primero.
        </ThemedText>
      </View>
    );
  }

  const productosOrdenados = [...productos]
    .filter(p => p.nombre.includes(busqueda.toLowerCase().trim()))
    .sort(ordenAlfabetico);

  const supermercadosOrdenados = [...supermercados].sort(ordenAlfabetico);

  const PADDING = 32;
  const MIN_COL_PRODUCTO = 180;
  const MIN_COL_SUPER = 90;
  const espacioDisponible = width - PADDING;

  const anchoSuperIdeal = Math.max(
    MIN_COL_SUPER,
    Math.floor((espacioDisponible - MIN_COL_PRODUCTO) / supermercadosOrdenados.length)
  );
  const anchoProducto = Math.max(
    MIN_COL_PRODUCTO,
    espacioDisponible - anchoSuperIdeal * supermercadosOrdenados.length
  );
  const anchoTotal = anchoProducto + anchoSuperIdeal * supermercadosOrdenados.length;
  const necesitaScrollH = anchoTotal > espacioDisponible;

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>💰 Precios</ThemedText>

      {/* Buscador */}
      <View style={styles.buscadorRow}>
        <TextInput
          style={styles.buscador}
          placeholder="🔍 Buscar producto..."
          placeholderTextColor="#999"
          value={busqueda}
          onChangeText={setBusqueda}
          clearButtonMode="while-editing"
        />
        {busqueda.length > 0 && (
          <TouchableOpacity style={styles.btnLimpiar} onPress={() => setBusqueda('')}>
            <ThemedText style={styles.btnLimpiarText}>✕</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {/* Contador de resultados */}
      {busqueda.length > 0 && (
        <ThemedText style={styles.resultados}>
          {productosOrdenados.length === 0
            ? `Sin resultados para ${busqueda}`
            : `${productosOrdenados.length} producto${productosOrdenados.length !== 1 ? 's' : ''} encontrado${productosOrdenados.length !== 1 ? 's' : ''}`}
        </ThemedText>
      )}

      <ScrollView style={styles.scrollOuter} showsVerticalScrollIndicator={true}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={necesitaScrollH}
          scrollEnabled={necesitaScrollH}
          bounces={false}
        >
          <View style={{ width: necesitaScrollH ? anchoTotal : espacioDisponible }}>

            {/* CABECERA */}
            <View style={styles.fila}>
              <View style={[styles.celdaHeader, styles.celdaHeaderProducto, { width: anchoProducto }]}>
                <ThemedText style={styles.headerText}>Producto</ThemedText>
              </View>
              {supermercadosOrdenados.map(s => (
                <View key={s.id} style={[styles.celdaHeader, { width: anchoSuperIdeal }]}>
                  <ThemedText style={styles.headerText} numberOfLines={2} adjustsFontSizeToFit>
                    {cap(s.nombre)}
                  </ThemedText>
                </View>
              ))}
            </View>

            {/* FILAS DE PRODUCTOS */}
            {productosOrdenados.length === 0 ? (
              <View style={styles.sinResultados}>
                <ThemedText style={styles.sinResultadosText}>
                  {`Sin resultados para ${busqueda}`}
                </ThemedText>
              </View>
            ) : (
              productosOrdenados.map((p, i) => {
                const preciosFila = supermercadosOrdenados
                  .map(s => getPrecio(p.id, s.id)?.price)
                  .filter((v): v is number => v !== undefined);

                const minimoFila = preciosFila.length > 0 ? Math.min(...preciosFila) : undefined;

                return (
                  <View key={p.id} style={[styles.fila, i % 2 === 0 && styles.filaAlterna]}>
                    <View style={[styles.celdaProducto, { width: anchoProducto }]}>
                      <ThemedText style={styles.productoText} numberOfLines={2} adjustsFontSizeToFit>
                        {cap(p.nombre)}
                      </ThemedText>
                    </View>

                    {supermercadosOrdenados.map(s => {
                      const precio = getPrecio(p.id, s.id);
                      const key = `${p.id}-${s.id}`;
                      return (
                        <View key={s.id} style={[styles.celdaPrecioWrapper, { width: anchoSuperIdeal }]}>
                          <CeldaPrecio
                            productoId={p.id}
                            supermercadoId={s.id}
                            precioActual={precio?.price}
                            guardando={guardando === key}
                            onGuardar={guardarPrecio}
                            anchoCelda={anchoSuperIdeal}
                            esMinimo={precio?.price !== undefined && precio.price === minimoFila}
                          />
                        </View>
                      );
                    })}
                  </View>
                );
              })
            )}

          </View>
        </ScrollView>
      </ScrollView>

      <ThemedText style={styles.hint}>
        💡 Toca un precio para editarlo · Se guarda al salir del campo
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingVertical: 16, paddingHorizontal: 16, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  title: { textAlign: 'center' },
  loadingText: { marginTop: 12, opacity: 0.6 },
  emptyText: { textAlign: 'center', opacity: 0.6, lineHeight: 24 },
  scrollOuter: { flex: 1 },

  buscadorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  buscador: { flex: 1, paddingVertical: 10, fontSize: 15, color: '#000' },
  btnLimpiar: { paddingHorizontal: 6, paddingVertical: 4 },
  btnLimpiarText: { color: '#999', fontSize: 14 },
  resultados: { fontSize: 13, opacity: 0.5, textAlign: 'center', marginTop: -4 },

  fila: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  filaAlterna: { backgroundColor: '#f9f9f9' },
  celdaHeader: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 10,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#0990b8',
  },
  celdaHeaderProducto: { borderTopLeftRadius: 8 },
  headerText: { color: 'white', fontWeight: 'bold', fontSize: 13, textAlign: 'center' },
  celdaProducto: {
    padding: 10,
    justifyContent: 'center',
    borderRightWidth: 2,
    borderRightColor: '#0a7ea4',
  },
  productoText: { fontSize: 14, fontWeight: '600' },
  celdaPrecioWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
    paddingVertical: 4,
  },
  sinResultados: { padding: 24, alignItems: 'center' },
  sinResultadosText: { opacity: 0.5, fontSize: 14 },
  hint: { textAlign: 'center', opacity: 0.4, fontSize: 12 },
});

const celda = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontSize: 14,
    textAlign: 'center',
    color: '#555',
    backgroundColor: 'white',
  },
  inputMinimo: {
    borderColor: '#16a34a',
    color: '#16a34a',
    fontWeight: 'bold',
    backgroundColor: '#f0fdf4',
  },
  inputCaro: {
    borderColor: '#dc2626',
    color: '#dc2626',
    fontWeight: 'bold',
    backgroundColor: '#fef2f2',
  },
  spinner: { position: 'absolute', right: -18 },
});
