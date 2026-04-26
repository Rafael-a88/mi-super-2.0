import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

// Colores automáticos para supermercados dinámicos
const COLORES = ['#00AA00', '#0050AA', '#DD0000', '#FF8800', '#9900CC', '#00AAAA'];

const EMOJIS: Record<string, string> = {
  mercadona: '🟢',
  lidl:      '🔵',
  carrefour: '🔴',
  aldi:      '🟡',
  dia:       '🟠',
};

type Props = {
  producto: string;
  precios: Record<string, number>;
};

export function PriceComparison({ producto, precios }: Props) {
  const entradas = Object.entries(precios);

  if (entradas.length === 0) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.titulo}>
          Sin precios para &ldquo;{producto}&rdquo;
        </ThemedText>
      </View>
    );
  }

  const valores = entradas.map(([, v]) => v);
  const minPrecio = Math.min(...valores);

  return (
    <View style={styles.container}>
      <ThemedText type="subtitle" style={styles.titulo}>
        Resultados para &ldquo;{producto}&rdquo;
      </ThemedText>

      {entradas.map(([nombre, precio], i) => {
        const esMasBarato = precio === minPrecio;
        const color = COLORES[i % COLORES.length];
        const emoji = EMOJIS[nombre] ?? '🏪';

        return (
          <View key={nombre} style={[styles.card, esMasBarato && styles.cardWinner]}>
            <ThemedText style={styles.emoji}>{emoji}</ThemedText>
            <View style={styles.info}>
              <ThemedText type="defaultSemiBold" style={styles.nombre}>
                {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
              </ThemedText>
              {esMasBarato && (
                <ThemedText style={styles.badge}>⭐ Más barato</ThemedText>
              )}
            </View>
            <ThemedText style={[styles.precio, { color }]}>
              {precio.toFixed(2)} €
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, marginTop: 8 },
  titulo: { marginBottom: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    gap: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardWinner: {
    borderColor: '#FFD700',
    backgroundColor: '#FFFBEA',
  },
  emoji: { fontSize: 28 },
  info: { flex: 1 },
  nombre: { textTransform: 'capitalize' },
  badge: { fontSize: 12, color: '#888' },
  precio: { fontSize: 22, fontWeight: 'bold' },
});
