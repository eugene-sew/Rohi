import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, Platform, StatusBar, Linking, Alert, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { attendanceAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function MissingCallListScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};

  const [missing, setMissing] = useState([]);
  const [called, setCalled] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await attendanceAPI.getMissing(groupId);
      setMissing(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  const handleCall = (member) => {
    if (member.phone) {
      Linking.openURL(`tel:${member.phone}`);
      setTimeout(() => {
        Alert.alert(
          'Log Call',
          `Did you speak with ${member.name} or leave a voicemail?`,
          [
            { text: 'Not Yet', style: 'cancel' },
            {
              text: 'Yes, Log Call',
              onPress: () => setCalled(prev => new Set([...prev, member.id])),
            },
          ]
        );
      }, 1000);
    } else {
      Alert.alert('No Phone Number', `${member.name} does not have a phone number on file.`);
    }
  };

  const pending = missing.filter(m => !called.has(m.id));
  const done = missing.filter(m => called.has(m.id));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.screenTitle}>Missing Persons</Text>
          {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : error ? (
        <ErrorState error={error} onRetry={load} />
      ) : (
        <>
          <View style={styles.infoBanner}>
            <MaterialCommunityIcons name="phone-alert" size={24} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={styles.infoText}>
                Members absent from the last meeting. Please call to check in.
              </Text>
              {meta?.latest_service_date && (
                <Text style={styles.infoDate}>Last service: {meta.latest_service_date}</Text>
              )}
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{pending.length}</Text>
              <Text style={styles.statLabel}>Remaining</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{done.length}</Text>
              <Text style={styles.statLabel}>Called</Text>
            </View>
          </View>

          <FlatList
            data={pending}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="check-decagram" size={60} color={colors.primary} />
                <Text style={styles.emptyText}>
                  {missing.length === 0
                    ? 'No attendance records yet. Mark attendance first.'
                    : 'Amazing job! Everyone has been called.'}
                </Text>
              </View>
            }
            ListFooterComponent={done.length > 0 ? (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.sectionLabel}>Called</Text>
                {done.map(m => (
                  <View key={m.id} style={[styles.card, { opacity: 0.5 }]}>
                    <View style={styles.avatarPlaceholder}>
                      <MaterialCommunityIcons name="account" size={22} color="#555" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{m.name}</Text>
                      <Text style={styles.phone}>{m.phone || 'No number'}</Text>
                    </View>
                    <MaterialCommunityIcons name="check-circle" size={22} color="#2ecc71" />
                  </View>
                ))}
              </View>
            ) : null}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.avatarPlaceholder}>
                  <MaterialCommunityIcons name="account" size={22} color="#555" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.phone}>{item.phone || 'No number'}</Text>
                </View>
                <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(item)}>
                  <MaterialCommunityIcons name="phone" size={20} color="#FFF" />
                  <Text style={styles.callText}>Call</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 15, marginTop: 20 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary },
  subTitle: { color: colors.primary, fontSize: 14, marginTop: 2 },
  infoBanner: { flexDirection: 'row', backgroundColor: colors.surface, padding: 15, marginHorizontal: 20, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  infoText: { color: colors.textSecondary, fontSize: 13, lineHeight: 20 },
  infoDate: { color: colors.primary, fontSize: 11, marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.surface, marginHorizontal: 20, padding: 15, borderRadius: 12, marginBottom: 10 },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4, textTransform: 'uppercase' },
  sectionLabel: { color: '#555', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 },
  listContent: { padding: 20 },
  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 30 },
  emptyText: { color: colors.textSecondary, marginTop: 20, fontSize: 15, textAlign: 'center', lineHeight: 24 },
  card: { backgroundColor: colors.surface, borderRadius: 15, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  avatarPlaceholder: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#2A2A2A', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: 'bold' },
  phone: { color: colors.textSecondary, fontSize: 13, marginTop: 3 },
  callBtn: { flexDirection: 'row', backgroundColor: '#28a745', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, alignItems: 'center' },
  callText: { color: '#FFF', fontWeight: 'bold', marginLeft: 6, fontSize: 13 },
});
