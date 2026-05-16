import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, 
  TouchableOpacity, Platform, StatusBar, TextInput 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AdminServiceHistoryScreen({ route, navigation }) {
  // We can receive a preferred starting tab (e.g., if Lynda was looking at Midweek stats)
  const { initialFilter } = route.params || {};
  const [activeTab, setActiveTab] = useState(initialFilter || 'Sunday');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock Data (In production, this would be fetched from your database)
  const allServices = [
    { id: '1', date: '01 Mar 2026', title: 'Four Steps To Praying With Faith', total: 227, physical: 142, online: 85, type: 'Sunday' },
    { id: '2', date: '25 Feb 2026', title: 'Midweek Power Encounter', total: 75, physical: 45, online: 30, type: 'Midweek' },
    { id: '3', date: '22 Feb 2026', title: 'The Power of Consistency', total: 210, physical: 130, online: 80, type: 'Sunday' },
    { id: '4', date: '18 Feb 2026', title: 'Wednesday Wisdom', total: 82, physical: 50, online: 32, type: 'Midweek' },
    { id: '5', date: '15 Feb 2026', title: 'Walking in Love', total: 245, physical: 160, online: 85, type: 'Sunday' },
  ];

  // Filter logic
  const filteredData = allServices.filter(service => 
    service.type === activeTab && 
    service.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{activeTab} History</Text>
        <View style={{ width: 28 }} /> 
      </View>

      {/* Toggle Switch (Pill Style) */}
      <View style={styles.toggleWrapper}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'Sunday' && styles.activeBtn]} 
            onPress={() => setActiveTab('Sunday')}
          >
            <Text style={[styles.toggleText, activeTab === 'Sunday' && styles.activeText]}>Sunday</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'Midweek' && styles.activeBtn]} 
            onPress={() => setActiveTab('Midweek')}
          >
            <Text style={[styles.toggleText, activeTab === 'Midweek' && styles.activeText]}>Midweek</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={22} color="#666" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search by sermon title..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.serviceCard}
            onPress={() => navigation.navigate('AdminServiceDetail', { service: item })}
          >
            <View style={styles.dateInfo}>
              <Text style={styles.dateDay}>{item.date.split(' ')[0]}</Text>
              <Text style={styles.dateMonth}>{item.date.split(' ')[1]}</Text>
            </View>
            
            <View style={styles.mainInfo}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <View style={styles.statsRow}>
                <Text style={styles.statsText}>{item.total} Attended</Text>
                <View style={styles.dot} />
                <Text style={styles.statsText}>{item.physical} Physical</Text>
              </View>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={24} color="#e67e22" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="database-off" size={50} color="#333" />
            <Text style={styles.emptyText}>No reports found for this period.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  
  // Toggle Styles
  toggleWrapper: { alignItems: 'center', marginTop: 15 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 20, padding: 4, width: '80%' },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 18 },
  activeBtn: { backgroundColor: '#d35400' }, 
  toggleText: { color: '#888', fontWeight: '600', fontSize: 14 },
  activeText: { color: '#FFF', fontWeight: 'bold' },

  // Search Styles
  searchSection: { padding: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', paddingHorizontal: 15, paddingVertical: Platform.OS === 'ios' ? 12 : 8, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  searchInput: { flex: 1, color: '#FFF', marginLeft: 10, fontSize: 16 },

  // List Styles
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  serviceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: '#333' },
  dateInfo: { alignItems: 'center', marginRight: 15, paddingRight: 15, borderRightWidth: 1, borderRightColor: '#333' },
  dateDay: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  dateMonth: { color: '#e67e22', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  mainInfo: { flex: 1 },
  title: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statsText: { color: '#666', fontSize: 12 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#444', marginHorizontal: 6 },
  
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#444', marginTop: 15, fontSize: 16 }
});