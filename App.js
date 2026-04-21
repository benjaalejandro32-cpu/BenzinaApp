import { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Switch } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';

const BENCINERAS = [
  { id: '1', nombre: 'Copec Providencia',    lat: -33.4320, lon: -70.6180, marca: 'Copec',     precio_93: 1089, precio_95: 1156, precio_97: 1198, precio_diesel: 978 },
  { id: '2', nombre: 'Petrowatt Las Condes', lat: -33.4150, lon: -70.5980, marca: 'Petrowatt', precio_93: 1076, precio_95: 1141, precio_97: 1185, precio_diesel: 965 },
  { id: '3', nombre: 'Shell Ñuñoa',          lat: -33.4560, lon: -70.6050, marca: 'Shell',     precio_93: 1124, precio_95: 1189, precio_97: 1231, precio_diesel: 991 },
  { id: '4', nombre: 'Terpel Macul',         lat: -33.4890, lon: -70.5980, marca: 'Terpel',   precio_93: 1151, precio_95: 1218, precio_97: 1262, precio_diesel: 1008 },
  { id: '5', nombre: 'Copec Vitacura',       lat: -33.3980, lon: -70.5880, marca: 'Copec',    precio_93: 1092, precio_95: 1159, precio_97: 1201, precio_diesel: 981 },
  { id: '6', nombre: 'ENEX San Miguel',      lat: -33.5020, lon: -70.6580, marca: 'ENEX',     precio_93: 1068, precio_95: 1133, precio_97: 1175, precio_diesel: 958 },
];

const TARJETAS = [
  { id: 'bci',       nombre: 'BCI',         descuento: 0.05,  color: '#0C447C', bg: '#E6F1FB' },
  { id: 'santander', nombre: 'Santander',   descuento: 0.03,  color: '#A32D2D', bg: '#FCEBEB' },
  { id: 'mach',      nombre: 'MACH',        descuento: 0.04,  color: '#085041', bg: '#E1F5EE' },
  { id: 'tenpo',     nombre: 'Tenpo',       descuento: 0.03,  color: '#3C3489', bg: '#EEEDFE' },
  { id: 'chile',     nombre: 'Banco Chile', descuento: 0.025, color: '#633806', bg: '#FAEEDA' },
  { id: 'copec',     nombre: 'Copec App',   descuento: 0.06,  color: '#085041', bg: '#E1F5EE' },
];

const OCTANAJES = ['93', '95', '97', 'Diésel'];
const PRECIO_KEY = { '93': 'precio_93', '95': 'precio_95', '97': 'precio_97', 'Diésel': 'precio_diesel' };
const TABS = ['Mapa', 'Lista', 'Tarjetas'];

export default function App() {
  const [oct, setOct]         = useState('93');
  const [tab, setTab]         = useState('Mapa');
  const [activas, setActivas] = useState({});

  const key = PRECIO_KEY[oct];
  const mejorDescuento = TARJETAS.filter(t => activas[t.id]).reduce((max, t) => Math.max(max, t.descuento), 0);

  function precioFinal(precio) {
    return Math.round(precio * (1 - mejorDescuento));
  }

  function color(precio) {
    const precios = BENCINERAS.map(b => b[key]);
    const minP = Math.min(...precios);
    if (precio <= minP + 20) return '#1D9E75';
    if (precio <= minP + 50) return '#EF9F27';
    return '#E24B4A';
  }

  function toggleTarjeta(id) {
    setActivas(prev => ({ ...prev, [id]: !prev[id] }));
  }

  const tarjetasActivas = TARJETAS.filter(t => activas[t.id]);

  return (
    <SafeAreaView style={s.wrap}>
      <View style={s.header}>
        <Text style={s.titulo}>BenzinaApp</Text>
        <View style={s.tabRow}>
          {TABS.map(t => (
            <TouchableOpacity key={t} style={[s.tabBtn, tab === t && s.tabBtnActive]} onPress={() => setTab(t)}>
              <Text style={[s.tabTxt, tab === t && s.tabTxtActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {tab !== 'Tarjetas' && (
        <View style={s.octRow}>
          {OCTANAJES.map(o => (
            <TouchableOpacity key={o} style={[s.octBtn, oct === o && s.octBtnActive]} onPress={() => setOct(o)}>
              <Text style={[s.octTxt, oct === o && s.octTxtActive]}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {tarjetasActivas.length > 0 && tab !== 'Tarjetas' && (
        <View style={s.descBanner}>
          <Text style={s.descBannerTxt}>
            Descuento activo: {(mejorDescuento * 100).toFixed(0)}% con {tarjetasActivas.map(t => t.nombre).join(', ')}
          </Text>
        </View>
      )}

      {tab === 'Mapa' && (
        <MapView
          style={s.mapa}
          initialRegion={{ latitude: -33.4489, longitude: -70.6693, latitudeDelta: 0.15, longitudeDelta: 0.15 }}
          showsUserLocation
        >
          {BENCINERAS.map(b => (
            <Marker key={b.id} coordinate={{ latitude: b.lat, longitude: b.lon }} pinColor={color(b[key])}>
              <Callout>
                <View style={s.callout}>
                  <Text style={s.calloutNombre}>{b.nombre}</Text>
                  <Text style={s.calloutMarca}>{b.marca}</Text>
                  <Text style={[s.calloutPrecio, { color: color(b[key]) }]}>${precioFinal(b[key])}/L</Text>
                  {mejorDescuento > 0 && (
                    <Text style={s.calloutOrig}>Precio normal: ${b[key]}</Text>
                  )}
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
      )}

      {tab === 'Lista' && (
        <ScrollView contentContainerStyle={s.lista}>
          {[...BENCINERAS].sort((a, b) => precioFinal(a[key]) - precioFinal(b[key])).map((b, i) => (
            <View key={b.id} style={s.card}>
              <View style={[s.rank, { backgroundColor: color(b[key]) }]}>
                <Text style={s.rankTxt}>#{i + 1}</Text>
              </View>
              <View style={s.cardMid}>
                <Text style={s.nombre}>{b.nombre}</Text>
                <Text style={s.dir}>{b.marca}</Text>
              </View>
              <View style={s.cardRight}>
                <Text style={[s.precio, { color: color(b[key]) }]}>${precioFinal(b[key])}</Text>
                {mejorDescuento > 0 && <Text style={s.precioOrig}>${b[key]}</Text>}
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'Tarjetas' && (
        <ScrollView contentContainerStyle={s.tarjetasWrap}>
          <Text style={s.tarjetasTitulo}>Selecciona tus tarjetas</Text>
          <Text style={s.tarjetasSub}>La app aplica el mayor descuento disponible</Text>
          {TARJETAS.map(t => (
            <View key={t.id} style={s.tarjetaCard}>
              <View style={[s.tarjetaBadge, { backgroundColor: t.bg }]}>
                <Text style={[s.tarjetaBadgeTxt, { color: t.color }]}>{t.nombre[0]}</Text>
              </View>
              <View style={s.tarjetaInfo}>
                <Text style={s.tarjetaNombre}>{t.nombre}</Text>
                <Text style={s.tarjetaDesc}>{(t.descuento * 100).toFixed(1)}% descuento en combustible</Text>
              </View>
              <Switch
                value={!!activas[t.id]}
                onValueChange={() => toggleTarjeta(t.id)}
                trackColor={{ false: '#E0E0E0', true: '#1D9E75' }}
                thumbColor="#fff"
              />
            </View>
          ))}
          {tarjetasActivas.length > 0 && (
            <View style={s.resumen}>
              <Text style={s.resumenTitulo}>Descuento activo</Text>
              <Text style={s.resumenPct}>{(mejorDescuento * 100).toFixed(0)}% off</Text>
              <Text style={s.resumenSub}>con {tarjetasActivas.map(t => t.nombre).join(' · ')}</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap:           { flex: 1, backgroundColor: '#F7F6F2' },
  header:         { padding: 16, paddingBottom: 8, gap: 10 },
  titulo:         { fontSize: 22, fontWeight: '500', color: '#1C1C1E' },
  tabRow:         { flexDirection: 'row', backgroundColor: '#E0E0E0', borderRadius: 10, padding: 2 },
  tabBtn:         { flex: 1, paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
  tabBtnActive:   { backgroundColor: '#fff' },
  tabTxt:         { fontSize: 13, color: '#8E8E93', fontWeight: '500' },
  tabTxtActive:   { color: '#1C1C1E' },
  octRow:         { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  octBtn:         { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#fff', borderWidth: 0.5, borderColor: '#E0E0E0', alignItems: 'center' },
  octBtnActive:   { backgroundColor: '#1D9E75', borderColor: '#1D9E75' },
  octTxt:         { fontSize: 13, fontWeight: '500', color: '#8E8E93' },
  octTxtActive:   { color: '#fff' },
  descBanner:     { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#E1F5EE', borderRadius: 10, padding: 10 },
  descBannerTxt:  { fontSize: 12, color: '#085041', fontWeight: '500' },
  mapa:           { flex: 1 },
  callout:        { padding: 8, minWidth: 160 },
  calloutNombre:  { fontSize: 13, fontWeight: '500', color: '#1C1C1E' },
  calloutMarca:   { fontSize: 11, color: '#8E8E93', marginTop: 2 },
  calloutPrecio:  { fontSize: 16, fontWeight: '500', marginTop: 4 },
  calloutOrig:    { fontSize: 11, color: '#8E8E93', textDecorationLine: 'line-through' },
  lista:          { padding: 16, gap: 10 },
  card:           { backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 0.5, borderColor: '#E0E0E0' },
  cardMid:        { flex: 1 },
  cardRight:      { alignItems: 'flex-end' },
  rank:           { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rankTxt:        { fontSize: 11, fontWeight: '500', color: '#fff' },
  nombre:         { fontSize: 13, fontWeight: '500', color: '#1C1C1E' },
  dir:            { fontSize: 11, color: '#8E8E93' },
  precio:         { fontSize: 18, fontWeight: '500' },
  precioOrig:     { fontSize: 11, color: '#8E8E93', textDecorationLine: 'line-through' },
  tarjetasWrap:   { padding: 16, gap: 10 },
  tarjetasTitulo: { fontSize: 17, fontWeight: '500', color: '#1C1C1E' },
  tarjetasSub:    { fontSize: 13, color: '#8E8E93', marginBottom: 4 },
  tarjetaCard:    { backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 0.5, borderColor: '#E0E0E0' },
  tarjetaBadge:   { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tarjetaBadgeTxt:{ fontSize: 16, fontWeight: '500' },
  tarjetaInfo:    { flex: 1 },
  tarjetaNombre:  { fontSize: 14, fontWeight: '500', color: '#1C1C1E' },
  tarjetaDesc:    { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  resumen:        { backgroundColor: '#E1F5EE', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  resumenTitulo:  { fontSize: 13, color: '#0F6E56' },
  resumenPct:     { fontSize: 36, fontWeight: '500', color: '#085041', marginTop: 4 },
  resumenSub:     { fontSize: 12, color: '#1D9E75', marginTop: 4 },
});