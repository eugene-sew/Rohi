import React, { useState, useEffect } from 'react'; 
import {  
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView,  
  ScrollView, Platform, StatusBar, Image, Alert, KeyboardAvoidingView  
} from 'react-native'; 
import { MaterialCommunityIcons } from '@expo/vector-icons';  
import * as ImagePicker from 'expo-image-picker';

export default function AdminEditGroupScreen({ route, navigation }) {
  // Grab initial data from params
  const { group = {} } = route.params || {};

  // Initialize state once. 
  // IMPORTANT: We use the group data only for the VERY FIRST render.
  const [image, setImage] = useState(group?.photo || null);
  const [groupName, setGroupName] = useState(group?.groupName || '');
  const [leader, setLeader] = useState({ 
    name: group?.leader || '', 
    id: group?.leaderId || null 
  });
  const [groupType, setGroupType] = useState(group?.type || 'Bacenta');
  const [membersList, setMembersList] = useState(group?.members || []);

  // --- FIX: SELECTIVE UPDATES ONLY ---
  useEffect(() => {
    // 1. Only update the leader if one was explicitly picked
    if (route.params?.selectedLeader) {
      const selected = route.params.selectedLeader;
      setLeader({ name: selected.name, id: selected.id });
      
      // Clear the param so it doesn't trigger again unexpectedly
      navigation.setParams({ selectedLeader: null });
    }
    
    // 2. Only add to the roster if a new member was explicitly picked
    if (route.params?.newMember) {
      const newM = route.params.newMember;
      setMembersList(prev => {
        if (prev.find(m => m.id === newM.id)) return prev;
        return [...prev, newM];
      });
      
      // Clear the param so it doesn't trigger again
      navigation.setParams({ newMember: null });
    }
  }, [route.params?.selectedLeader, route.params?.newMember]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9], 
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const handleSelectLeader = () => {
    navigation.navigate('SelectMember', { 
      actionType: 'assignAsLeader', 
      returnTo: 'AdminEditGroup'
    });
  };

  const handleUpdate = () => {
    if (!groupName || !leader.name) {
      Alert.alert('Missing Info', 'Group Name and Leader are required.');
      return;
    }
    Alert.alert('Success', `${groupName} updated successfully.`);
    navigation.goBack();
  };

  const handleRemoveMember = (memberId, memberName) => {
    Alert.alert("Remove Member", `Remove ${memberName}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => setMembersList(prev => prev.filter(m => m.id !== memberId))}
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.screenTitle}>Edit Group</Text>
            <Text style={styles.subTitle}>Admin Console</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.formContent}>
          <Text style={styles.label}>Group Banner Photo</Text>
          <TouchableOpacity style={styles.photoBox} onPress={pickImage}>
            {image ? <Image source={{ uri: image }} style={styles.photo} /> : (
              <View style={{ alignItems: 'center' }}>
                <MaterialCommunityIcons name="image-plus" size={40} color="#e67e22" />
                <Text style={styles.photoText}>Upload Banner</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Group Name *</Text>
          <View style={styles.inputRow}>
            <MaterialCommunityIcons name="account-group-outline" size={20} color="#888" />
            <TextInput 
              style={styles.input} 
              value={groupName} 
              onChangeText={setGroupName} 
              placeholder="Enter Group Name"
              placeholderTextColor="#444"
            />
          </View>

          <Text style={styles.label}>Assigned Leader *</Text>
          <TouchableOpacity style={styles.inputRow} onPress={handleSelectLeader}>
            <MaterialCommunityIcons name="shield-account-outline" size={20} color={leader.name ? "#e67e22" : "#888"} />
            <Text style={[styles.input, !leader.name && { color: '#444' }]}>
              {leader.name || "Select Leader..."}
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#666" />
          </TouchableOpacity>

          <Text style={styles.label}>Group Type</Text>
          <View style={styles.toggleContainer}>
            <TouchableOpacity style={[styles.toggleBtn, groupType === 'Bacenta' && styles.activeBtn]} onPress={() => setGroupType('Bacenta')}>
              <Text style={[styles.toggleText, groupType === 'Bacenta' && styles.activeText]}>Bacenta</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.toggleBtn, groupType === 'Basonta' && styles.activeBtn]} onPress={() => setGroupType('Basonta')}>
              <Text style={[styles.toggleText, groupType === 'Basonta' && styles.activeText]}>Basonta</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.rosterHeader}>
            <Text style={styles.label}>Current Roster ({membersList.length})</Text>
            <TouchableOpacity style={styles.addMemberBtn} onPress={() => navigation.navigate('SelectMember', { actionType: 'addToGroup', groupName, targetGroupType: groupType })}>
              <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
              <Text style={styles.addMemberText}>Add</Text>
            </TouchableOpacity>
          </View>

          {membersList.map(member => (
            <View key={member.id} style={styles.memberRow}>
              <Image source={{ uri: member.photo }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberRole}>{member.role}</Text>
              </View>
              <TouchableOpacity onPress={() => handleRemoveMember(member.id, member.name)}>
                <MaterialCommunityIcons name="trash-can-outline" size={22} color="#ff4d6d" />
              </TouchableOpacity>
            </View>
          ))}
          <View style={{ height: 120 }} />
        </ScrollView>

        {/* 🚀 FLOATING SAVE PILL BUTTON */}
        <TouchableOpacity style={styles.saveFab} onPress={handleUpdate}>
          <Text style={styles.saveFabText}>SAVE</Text>
      
        </TouchableOpacity>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 10, marginTop: 10 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#e67e22', fontSize: 14, marginTop: 2 },
  formContent: { padding: 20 },
  photoBox: { width: '100%', height: 160, borderRadius: 15, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#e67e22', borderStyle: 'dashed', marginBottom: 20 },
  photo: { width: '100%', height: '100%', borderRadius: 15 },
  photoText: { color: '#e67e22', marginTop: 10, fontSize: 12, fontWeight: 'bold' },
  label: { color: '#888', marginBottom: 8, fontWeight: 'bold', marginTop: 10, textTransform: 'uppercase', fontSize: 11 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  input: { flex: 1, color: '#FFF', marginLeft: 10, fontSize: 16 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 12, padding: 4, marginBottom: 20 },
  toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  activeBtn: { backgroundColor: '#e67e22' }, 
  toggleText: { color: '#888', fontWeight: 'bold' },
  activeText: { color: '#FFF' },
  rosterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  addMemberBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e67e22', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  addMemberText: { color: '#FFF', fontWeight: 'bold', marginLeft: 4, fontSize: 12 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#333' },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
  memberName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  memberRole: { color: '#888', fontSize: 12 },
  
  // 🚀 UPDATED SAVE FAB STYLES
  saveFab: { 
    position: 'absolute', 
    bottom: 30, 
    right: 20, 
    flexDirection: 'row',
    paddingHorizontal: 25,
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#e67e22', 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 8, 
    shadowColor: '#000', 
    shadowOpacity: 0.3, 
    shadowRadius: 5 
  },
  saveFabText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1
  }
});