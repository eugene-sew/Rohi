import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet,
  Platform, StatusBar, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

let MapView, Marker;
if (Platform.OS !== 'web') {
  MapView = require('react-native-maps').default;
  Marker = require('react-native-maps').Marker;
}

export default function MemberDirectoryScreen({ navigation }) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [searchText, setSearchText] = useState('');
  const [viewMode, setViewMode] = useState('list');

  const loadMembers = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      const res = await membersAPI.list();
      setMembers(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  const filtered = useMemo(() => {
    if (!searchText) return members;
    const q = searchText.toLowerCase();
    return members.filter(m =>
      m.name?.toLowerCase().includes(q) ||
      m.phone?.includes(searchText)
    );
  }, [members, searchText]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Directory</Text>
          <View style={{ flex: 1 }} />
          {!isLoading && !error && (
            <TouchableOpacity
              style={styles.toggleViewBtn}
              onPress={() => setViewMode(v => v === 'list' ? 'map' : 'list')}
            >
              <MaterialCommunityIcons
                name={viewMode === 'list' ? 'map-outline' : 'format-list-bulleted'}
                size={22}
                color="#1abc9c"
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={22} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or phone..."
            placeholderTextColor="#666"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color="#555" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Body */}
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
      ) : error ? (
        <ErrorState error={error} onRetry={() => loadMembers()} />
      ) : viewMode === 'list' ? (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshing={isRefreshing}
          onRefresh={() => loadMembers(true)}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="account-search-outline" size={56} color="#333" />
              <Text style={styles.emptyText}>
                {searchText ? 'No members match your search.' : 'No members found.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('MemberDetail', { memberId: item.id })}
            >
              {item.photo_display
                ? <Image source={{ uri: item.photo_display }} style={styles.avatar} />
                : <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <MaterialCommunityIcons name="account" size={24} color="#555" />
                  </View>
              }
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.role}>
                  {[item.bacenta_name, item.basonta_name].filter(Boolean).join(' · ') || item.role}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color="#555" />
            </TouchableOpacity>
          )}
        />
      ) : (
        /* Map view */
        <View style={styles.mapContainer}>
          {Platform.OS === 'web' ? (
            <View style={styles.center}>
              <MaterialCommunityIcons name="map-marker-off" size={56} color="#888" />
              <Text style={styles.emptyText}>Maps only work on mobile.</Text>
            </View>
          ) : (
            <MapView
              style={{ flex: 1 }}
              initialRegion={{ latitude: -37.745, longitude: 144.805, latitudeDelta: 0.15, longitudeDelta: 0.15 }}
            >
              {filtered.filter(m => m.lat && m.lng).map(member => (
                <Marker
                  key={member.id}
                  coordinate={{ latitude: Number(member.lat), longitude: Number(member.lng) }}
                  title={member.name}
                  description={member.phone}
                  onCalloutPress={() => navigation.navigate('MemberDetail', { memberId: member.id })}
                />
              ))}
            </MapView>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, paddingBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginLeft: 14 },
  toggleViewBtn: { padding: 8, backgroundColor: 'rgba(26,188,156,0.1)', borderRadius: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 12 },
  searchInput: { flex: 1, marginLeft: 8, color: '#FFF', fontSize: 15 },
  listContent: { padding: 16 },
  emptyState: { paddingTop: 80, alignItems: 'center' },
  emptyText: { color: '#555', marginTop: 12, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 14, borderRadius: 12, marginBottom: 10 },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 14, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  role: { color: '#888', fontSize: 13, marginTop: 3 },
  mapContainer: { flex: 1 },
});
