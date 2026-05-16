import React, { useState, useMemo } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ScrollView, Platform, StatusBar, Alert, KeyboardAvoidingView, Image 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import DateTimePicker from '@react-native-community/datetimepicker';
import { groupsData, otherMembersData } from '../../data/mockData'; 

export default function AdminAddServiceReportScreen({ route, navigation }) {
  const { existingReport } = route.params || {};

  const masterList = useMemo(() => {
    let all = [];
    Object.values(groupsData).forEach(group => {
      all = [...all, ...group.members.map(m => ({ ...m, groupName: group.groupName }))];
    });
    all = [...all, ...otherMembersData.map(m => ({ ...m, groupName: 'Unassigned' }))];
    return all.sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const [date, setDate] = useState(existingReport ? new Date(existingReport.date) : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [serviceType, setServiceType] = useState(existingReport?.type || 'Sunday');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceMap, setAttendanceMap] = useState({});

  const [formData, setFormData] = useState({
    sermonTitle: existingReport?.title || '',
    children: existingReport?.children?.toString() || '',
    firstTimers: existingReport?.firstTimers?.toString() || '',
    newConverts: existingReport?.newConverts?.toString() || '',
    tithePayers: existingReport?.tithePayers?.toString() || '',
  });

  const liveCounts = useMemo(() => {
    const physical = Object.values(attendanceMap).filter(v => v === 'physical').length;
    const online = Object.values(attendanceMap).filter(v => v === 'online').length;
    const firstTimers = parseInt(formData.firstTimers) || 0;
    return { physical, online, total: physical + online + firstTimers };
  }, [attendanceMap, formData.firstTimers]);

  const updateStatus = (id, status) => {
    setAttendanceMap(prev => ({ ...prev, [id]: prev[id] === status ? null : status }));
  };

  const handleSave = (isDraft = false) => {
    if (!isDraft && !formData.sermonTitle.trim()) {
      Alert.alert("Required", "Please enter a Sermon Title.");
      return;
    }
    navigation.goBack();
  };

  const filteredMembers = masterList.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        
        {/* Adjusted Header to avoid Notch/Camera */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIcon}>
            <MaterialCommunityIcons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Report</Text>
          <TouchableOpacity onPress={() => handleSave(true)}>
            <Text style={styles.draftBtn}>SAVE DRAFT</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          <Text style={styles.sectionLabel}>Service Overview</Text>
          
          <View style={styles.row}>
            <View style={styles.halfInput}>
               <Text style={styles.mainLabel}>Service Type</Text>
               <TouchableOpacity style={styles.typeSelector} onPress={() => setServiceType(serviceType === 'Sunday' ? 'Midweek' : 'Sunday')}>
                  <Text style={styles.dateText}>{serviceType}</Text>
                  <MaterialCommunityIcons name="swap-horizontal" size={18} color="#e67e22" />
               </TouchableOpacity>
            </View>
            <View style={styles.halfInput}>
               <Text style={styles.mainLabel}>Date</Text>
               <TouchableOpacity style={styles.datePickerBtn} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.dateText}>{date.toLocaleDateString('en-GB')}</Text>
                <MaterialCommunityIcons name="calendar-edit" size={18} color="#e67e22" />
              </TouchableOpacity>
            </View>
          </View>

          {showDatePicker && <DateTimePicker value={date} mode="date" display="default" onChange={(e, d) => {setShowDatePicker(false); if(d) setDate(d);}} />}

          <View style={styles.inputGroup}>
            <Text style={styles.mainLabel}>Sermon Title *</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter title..."
              placeholderTextColor="#555"
              value={formData.sermonTitle} 
              onChangeText={(val) => setFormData({...formData, sermonTitle: val})}
            />
          </View>

          <Text style={styles.sectionLabel}>Attendance (Live Sync)</Text>
          <View style={styles.liveCounterCard}>
            <View style={styles.counterRow}>
               <View style={styles.counterItem}>
                  <Text style={styles.counterValue}>{liveCounts.physical}</Text>
                  <Text style={styles.counterLabel}>Physical</Text>
               </View>
               <View style={styles.counterItem}>
                  <Text style={styles.counterValue}>{liveCounts.online}</Text>
                  <Text style={styles.counterLabel}>Online</Text>
               </View>
               <View style={[styles.counterItem, { borderRightWidth: 0 }]}>
                  <Text style={[styles.counterValue, { color: '#1abc9c' }]}>{liveCounts.total}</Text>
                  <Text style={styles.counterLabel}>Total Adults</Text>
               </View>
            </View>
          </View>

          <View style={styles.row}>
            <StatInput label="First Timers" val={formData.firstTimers} onChange={(v) => setFormData({...formData, firstTimers: v})} />
            <StatInput label="Children" val={formData.children} onChange={(v) => setFormData({...formData, children: v})} />
          </View>

          {/* Engagement Label Removed */}
          <View style={[styles.row, { marginTop: 10 }]}>
            <StatInput label="New Converts" val={formData.newConverts} onChange={(v) => setFormData({...formData, newConverts: v})} />
            <StatInput label="Tithe Payers" val={formData.tithePayers} onChange={(v) => setFormData({...formData, tithePayers: v})} />
          </View>

          <View style={styles.searchSection}>
            <Text style={[styles.mainLabel, { color: '#e67e22' }]}>Member Registry Check-In</Text>
            <View style={styles.searchBar}>
              <MaterialCommunityIcons name="account-search" size={24} color="#e67e22" />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search name to mark present..."
                placeholderTextColor="#666"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

          <View style={styles.memberListContainer}>
            {filteredMembers.map(item => {
              const status = attendanceMap[item.id];
              return (
                <View key={item.id} style={[styles.memberRow, status && styles.activeRow]}>
                  <Image source={{ uri: item.photo }} style={styles.avatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{item.name}</Text>
                    <Text style={styles.memberGroup}>{item.groupName}</Text>
                  </View>
                  <View style={styles.actionButtons}>
                    <StatusBtn label="Physical" active={status === 'physical'} color="#1abc9c" onPress={() => updateStatus(item.id, 'physical')} />
                    <StatusBtn label="Online" active={status === 'online'} color="#3498db" onPress={() => updateStatus(item.id, 'online')} />
                  </View>
                </View>
              );
            })}
          </View>
          <View style={{ height: 120 }} /> 
        </ScrollView>

        {/* 🚀 CLEANED UP FLOATING SUBMIT BUTTON */}
        <TouchableOpacity style={styles.floatingSubmit} onPress={() => handleSave(false)}>
          <Text style={styles.floatingText}>SUBMIT</Text>
        </TouchableOpacity>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const StatInput = ({ label, val, onChange }) => (
  <View style={styles.halfInput}>
    <Text style={styles.mainLabel}>{label}</Text>
    <TextInput style={styles.numericInput} keyboardType="numeric" value={val} onChangeText={onChange} placeholder="0" placeholderTextColor="#444" />
  </View>
);

const StatusBtn = ({ label, active, color, onPress }) => (
  <TouchableOpacity onPress={onPress} style={[styles.miniBtn, active && { backgroundColor: color, borderColor: color }]}>
    <Text style={[styles.miniBtnText, active && { color: '#FFF' }]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingBottom: 15,
    paddingTop: Platform.OS === 'android' ? 40 : 10, // Avoid Camera Notch
    borderBottomWidth: 1, 
    borderBottomColor: '#1A1A1A' 
  },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  draftBtn: { color: '#1abc9c', fontSize: 13, fontWeight: 'bold' },
  scrollContent: { paddingBottom: 20 },
  
  sectionLabel: { color: '#e67e22', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginHorizontal: 20, marginTop: 25, marginBottom: 15 },
  mainLabel: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 10, paddingHorizontal: 20 },
  
  row: { flexDirection: 'row', paddingHorizontal: 15, marginBottom: 15 },
  halfInput: { flex: 1, marginHorizontal: 5 },
  
  typeSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  datePickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  dateText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },

  inputGroup: { paddingHorizontal: 20, marginBottom: 20 },
  input: { backgroundColor: '#1A1A1A', color: '#FFF', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333', fontSize: 16 },

  liveCounterCard: { backgroundColor: '#000', marginHorizontal: 20, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#333', marginBottom: 20 },
  counterRow: { flexDirection: 'row', justifyContent: 'space-between' },
  counterItem: { flex: 1, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#333' },
  counterValue: { color: '#FFF', fontSize: 26, fontWeight: 'bold' },
  counterLabel: { color: '#888', fontSize: 9, textTransform: 'uppercase', marginTop: 4 },

  numericInput: { backgroundColor: '#1A1A1A', color: '#FFF', padding: 15, borderRadius: 12, fontSize: 18, fontWeight: 'bold', textAlign: 'center', borderWidth: 1, borderColor: '#333' },

  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', marginHorizontal: 20, paddingHorizontal: 20, borderRadius: 15, borderWidth: 2, borderColor: '#e67e22' },
  searchInput: { flex: 1, color: '#FFF', paddingVertical: 15, marginLeft: 10, fontSize: 16 },

  memberListContainer: { paddingHorizontal: 20, marginTop: 15 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 18, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  activeRow: { borderColor: '#e67e22', backgroundColor: '#161616' },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: '#333' },
  memberName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  memberGroup: { color: '#666', fontSize: 11, marginTop: 2 },
  actionButtons: { flexDirection: 'row', gap: 6 },
  miniBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#333', backgroundColor: '#222' },
  miniBtnText: { color: '#888', fontSize: 10, fontWeight: 'bold' },

  // 🚀 CLEAN FLOATING BUTTON (No Shadow Glow)
  floatingSubmit: { 
    position: 'absolute', 
    bottom: 30, 
    right: 20, 
    backgroundColor: '#e67e22', 
    paddingVertical: 15, 
    paddingHorizontal: 35, 
    borderRadius: 35,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  floatingText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 }
});