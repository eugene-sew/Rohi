import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  Platform, StatusBar, ScrollView, Image, KeyboardAvoidingView, Alert, Modal, TouchableWithoutFeedback 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import DateTimePicker from '@react-native-community/datetimepicker';
import { bacentaList, basontaList } from '../../data/mockData';

export default function AdminEditMemberScreen({ route, navigation }) {
  const { member } = route.params;

  // --- STATE MANAGEMENT ---
  const [name, setName] = useState(member.name || '');
  const [phone, setPhone] = useState(member.phone || '');
  const [role, setRole] = useState(member.role || 'Member');
  const [address, setAddress] = useState(member.address || '');
  
  // Group States
  const [bacenta, setBacenta] = useState(member.bacenta || 'Not Assigned');
  const [basonta, setBasonta] = useState(member.basonta || 'Not Assigned');

  // Birthday/Date Picker States
  const [birthday, setBirthday] = useState(
    member.birthday ? new Date(member.birthday) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Custom Modal States
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null); 

  // --- HANDLERS ---
  const openPicker = (type) => {
    setModalType(type);
    setModalVisible(true);
  };

  const handleSelect = (item) => {
    if (modalType === 'bacenta') setBacenta(item);
    else setBasonta(item);
    setModalVisible(false);
  };

  const handleSave = () => {
    Alert.alert("Profile Updated", `${name}'s information has been saved successfully.`);
    navigation.goBack();
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setBirthday(selectedDate);
  };

  const formattedDate = birthday.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  });

  // --- INTERNAL COMPONENT: SELECTION MODAL ---
  const SelectionModal = () => {
    const list = modalType === 'bacenta' ? bacentaList : basontaList;
    const title = modalType === 'bacenta' ? 'Select Bacenta' : 'Select Basonta';

    return (
      <Modal visible={modalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{title}</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView showsVerticalScrollIndicator={false}>
                  <TouchableOpacity 
                    style={styles.optionItem} 
                    onPress={() => handleSelect('Not Assigned')}
                  >
                    <Text style={[styles.optionText, { color: '#e74c3c' }]}>Not Assigned / Clear</Text>
                  </TouchableOpacity>

                  {list.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      style={styles.optionItem} 
                      onPress={() => handleSelect(item)}
                    >
                      <Text style={styles.optionText}>{item}</Text>
                      {((modalType === 'bacenta' ? bacenta : basonta) === item) && (
                        <MaterialCommunityIcons name="check" size={22} color="#e67e22" />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.avatarContainer}>
            <Image source={{ uri: member.photo }} style={styles.avatar} />
            <TouchableOpacity style={styles.changePhotoBtn}>
              <MaterialCommunityIcons name="camera" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Role / Department</Text>
            <TextInput style={styles.input} value={role} onChangeText={setRole} />
          </View>

          {/* 📍 ADDRESS SEARCH INTEGRATED */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Home Address</Text>
            <View style={styles.addressWrapper}>
              <TextInput 
                style={styles.addressInput} 
                value={address} 
                onChangeText={setAddress} 
                placeholder="Start typing address..." 
                placeholderTextColor="#444" 
              />
              <MaterialCommunityIcons name="map-marker-outline" size={20} color="#e67e22" />
            </View>
            {/* Mock Suggestion Box Logic */}
            {address.length > 3 && address !== '123 Station Rd, Deer Park VIC' && (
              <View style={styles.suggestionBox}>
                <TouchableOpacity style={styles.suggestionItem} onPress={() => setAddress('123 Station Rd, Deer Park VIC')}>
                  <Text style={styles.suggestionText}>123 Station Rd, Deer Park VIC</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Birthday</Text>
            <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.pickerText}>{formattedDate}</Text>
              <MaterialCommunityIcons name="calendar-month" size={24} color="#e67e22" />
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={birthday}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()} 
            />
          )}

          <Text style={styles.sectionLabel}>Group Assignments</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bacenta (Fellowship)</Text>
            <TouchableOpacity style={styles.pickerBtn} onPress={() => openPicker('bacenta')}>
              <Text style={styles.pickerText}>{bacenta}</Text>
              <MaterialCommunityIcons name="chevron-down" size={22} color="#e67e22" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Basonta (Ministry)</Text>
            <TouchableOpacity style={styles.pickerBtn} onPress={() => openPicker('basonta')}>
              <Text style={styles.pickerText}>{basonta}</Text>
              <MaterialCommunityIcons name="chevron-down" size={22} color="#e67e22" />
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#333' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  saveBtnText: { color: '#e67e22', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  avatarContainer: { alignItems: 'center', marginBottom: 30, position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#333' },
  changePhotoBtn: { position: 'absolute', bottom: 0, right: '35%', backgroundColor: '#e67e22', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#121212' },
  sectionLabel: { color: '#e67e22', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginTop: 15, marginBottom: 15, letterSpacing: 1.2 },
  inputGroup: { marginBottom: 20 },
  label: { color: '#FFF', fontSize: 13, textTransform: 'uppercase', marginBottom: 8, fontWeight: 'bold', letterSpacing: 1 },
  input: { backgroundColor: '#1A1A1A', color: '#FFF', padding: 15, borderRadius: 12, fontSize: 16, borderWidth: 1, borderColor: '#333' },
  
  // --- ADDRESS SEARCH STYLES ---
  addressWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  addressInput: { flex: 1, color: '#FFF', paddingVertical: 15, fontSize: 16 },
  suggestionBox: { backgroundColor: '#1A1A1A', marginTop: 5, borderRadius: 10, borderWidth: 1, borderColor: '#444' },
  suggestionItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#333' },
  suggestionText: { color: '#BBB', fontSize: 14 },

  pickerBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  pickerText: { color: '#FFF', fontSize: 16 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1A1A1A', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, maxHeight: '75%', borderTopWidth: 2, borderTopColor: '#e67e22' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#333' },
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  optionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#333' },
  optionText: { color: '#FFF', fontSize: 16, fontWeight: '500' }
});