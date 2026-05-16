import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Platform, StatusBar, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { attendanceAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function ServiceListScreen({ route, navigation }) {
  const { groupId, groupName, groupType, category = 'Sunday', isAdmin } = route.params ?? {};
  const weekdayLabel = groupType === 'Bacenta' ? 'Bacenta Meeting' : 'Ministry Meeting';

  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(category === 'Weekday' ? 'Weekday' : 'Sunday');

  const loadReports = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      const res = await attendanceAPI.listReports(groupId ? { group: groupId } : {});
      setReports(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [groupId]);

  useEffect(() => { loadReports(); }, [loadReports]);

  const filtered = reports
    .filter(r => r.service_type === activeTab)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={{ marginLeft: 15 }}>
          <Text style={styles.screenTitle}>Service History</Text>
          {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
        </View>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Sunday' && styles.activeTab]}
          onPress={() => setActiveTab('Sunday')}
        >
          <Text style={[styles.tabText, activeTab === 'Sunday' && styles.activeTabText]}>Sunday Service</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Weekday' && styles.activeTab]}
          onPress={() => setActiveTab('Weekday')}
        >
          <Text style={[styles.tabText, activeTab === 'Weekday' && styles.activeTabText]}>{weekdayLabel}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
      ) : error ? (
        <ErrorState error={error} onRetry={() => loadReports()} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshing={isRefreshing}
          onRefresh={() => loadReports(true)}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={56} color="#333" />
              <Text style={styles.emptyText}>No records yet.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const pct = Math.round(Number(item.attendance_percentage));
            const pctColor = pct < 50 ? '#e74c3c' : pct < 80 ? '#e67e22' : '#2ecc71';
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('AttendanceReport', {
                  reportId: item.id,
                  groupId,
                  groupName: item.group_name || groupName,
                  date: item.date,
                  serviceType: item.service_type,
                  isAdmin,
                })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.dateText}>{item.date}</Text>
                  <Text style={styles.serviceTypeText}>
                    {item.service_type === 'Sunday' ? 'Sunday Attendance' : weekdayLabel}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.stats}>{item.present_count} / {item.total_members}</Text>
                  <Text style={[styles.pct, { color: pctColor }]}>{pct}%</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', padding: 20, alignItems: 'center' },
  screenTitle: { fontSize: 22, color: '#FFF', fontWeight: 'bold' },
  subTitle: { color: '#1abc9c', fontSize: 13, marginTop: 2 },
  tabContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#333' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 15 },
  activeTab: { borderBottomWidth: 3, borderBottomColor: '#1abc9c' },
  tabText: { color: '#888', fontWeight: 'bold' },
  activeTabText: { color: '#1abc9c' },
  listContent: { padding: 20 },
  emptyState: { paddingTop: 80, alignItems: 'center' },
  emptyText: { color: '#555', marginTop: 12, fontSize: 14 },
  card: { flexDirection: 'row', backgroundColor: '#1A1A1A', padding: 20, borderRadius: 12, marginBottom: 10, alignItems: 'center' },
  dateText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  serviceTypeText: { color: '#888', marginTop: 2, fontSize: 13 },
  stats: { color: '#1abc9c', fontSize: 18, fontWeight: 'bold' },
  pct: { fontSize: 12, fontWeight: 'bold', marginTop: 2 },
});
