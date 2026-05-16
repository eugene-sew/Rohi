import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, Platform, StatusBar 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AdminServiceReportScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Sunday'); 

  const stats = {
    Sunday: { avgPhysical: 142, avgOnline: 85, avgFirstTimers: 12, avgNewConverts: 5, avgTithePayers: 94 },
    Midweek: { avgPhysical: 45, avgOnline: 30, avgFirstTimers: 2, avgNewConverts: 1, avgTithePayers: 22 }
  };

  const recentServices = [
    { id: '1', date: 'Mar 1, 2026', title: 'Four Steps To Praying With Faith', total: 227, physical: 142, online: 85, type: 'Sunday' },
    { id: '2', date: 'Feb 25, 2026', title: 'Midweek Power Encounter', total: 75, physical: 45, online: 30, type: 'Midweek' },
    { id: '3', date: 'Feb 22, 2026', title: 'The Power of Consistency', total: 210, physical: 130, online: 80, type: 'Sunday' },
    { id: '4', date: 'Feb 18, 2026', title: 'Wednesday Wisdom', total: 82, physical: 50, online: 32, type: 'Midweek' },
  ];

  const filteredServices = recentServices.filter(s => s.type === activeTab);
  const currentStats = stats[activeTab];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Service Reports</Text>
          <Text style={styles.headerSub}>Church Health Analytics</Text>
        </View>
      </View>

      {/* Pill Toggle */}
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* --- MONTHLY AVERAGES SECTION --- */}
        <Text style={styles.sectionLabel}>{activeTab} Averages (March)</Text>
        <View style={styles.mainStatsRow}>
          <View style={[styles.mainStatCard, { backgroundColor: '#e67e2220', borderColor: '#e67e22' }]}>
            <Text style={[styles.statValue, { color: '#e67e22' }]}>{currentStats.avgPhysical}</Text>
            <Text style={styles.statLabel}>Avg Physical</Text>
          </View>
          <View style={[styles.mainStatCard, { backgroundColor: '#1A1A1A', borderColor: '#333' }]}>
            <Text style={[styles.statValue, { color: '#FFF' }]}>{currentStats.avgOnline}</Text>
            <Text style={styles.statLabel}>Avg Online</Text>
          </View>
        </View>

        {/* Mini Stats Grid */}
        <View style={styles.grid}>
          <StatMiniCard icon="account-star" label="1st Timers" value={currentStats.avgFirstTimers} color="#e67e22" />
          <StatMiniCard icon="heart-flash" label="Converts" value={currentStats.avgNewConverts} color="#e67e22" />
          <StatMiniCard icon="cash-multiple" label="Tithers" value={currentStats.avgTithePayers} color="#e67e22" />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>Recent {activeTab}s</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AdminServiceHistory', { initialFilter: activeTab })}>
            <Text style={styles.viewAllBtn}>View All</Text>
          </TouchableOpacity>
        </View>

        {filteredServices.map(service => (
          <TouchableOpacity 
            key={service.id} 
            style={styles.serviceCard}
            onPress={() => navigation.navigate('AdminServiceDetail', { service })}
          >
            <View style={styles.dateBox}>
              <Text style={styles.dateText}>{service.date.split(' ')[0]}</Text>
              <Text style={styles.dayText}>{service.date.split(' ')[1].replace(',', '')}</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle} numberOfLines={1}>{service.title}</Text>
              <Text style={styles.serviceTotal}>{service.total} Total Attendance</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#444" />
          </TouchableOpacity>
        ))}

      </ScrollView>

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AdminAddServiceReport')}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const StatMiniCard = ({ icon, label, value, color }) => (
  <View style={styles.miniCard}>
    <View style={[styles.miniIconBg, { backgroundColor: color + '20' }]}>
      <MaterialCommunityIcons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.miniValue}>{value}</Text>
    <Text style={styles.miniLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 25, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  headerTextContainer: { marginLeft: 15 },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#e67e22', fontSize: 13, fontWeight: '600' },
  toggleWrapper: { alignItems: 'center', marginTop: 15, marginBottom: 5 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 20, padding: 4, width: '80%' },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 18 },
  activeBtn: { backgroundColor: '#d35400' }, 
  toggleText: { color: '#888', fontWeight: '600', fontSize: 14 },
  activeText: { color: '#FFF', fontWeight: 'bold' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  sectionLabel: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15, marginTop: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30, marginBottom: 15 },
  viewAllBtn: { color: '#e67e22', fontWeight: 'bold' },
  mainStatsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  mainStatCard: { width: '48%', padding: 20, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  miniCard: { width: '31%', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  miniIconBg: { padding: 8, borderRadius: 10, marginBottom: 8 },
  miniValue: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  miniLabel: { color: '#888', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginTop: 2 },
  serviceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  dateBox: { width: 50, height: 50, backgroundColor: '#333', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  dateText: { color: '#e67e22', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  dayText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  serviceInfo: { flex: 1 },
  serviceTitle: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 2 },
  serviceTotal: { color: '#888', fontSize: 12 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#e67e22', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 5 }
});