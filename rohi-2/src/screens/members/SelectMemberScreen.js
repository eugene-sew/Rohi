import React, { useState } from 'react'; 
import {  
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView,  
  Platform, StatusBar, FlatList, Image, Alert, Modal, TouchableWithoutFeedback  
} from 'react-native'; 
import { MaterialCommunityIcons } from '@expo/vector-icons';  
import { groupsData, otherMembersData } from '../../data/mockData';

export default function SelectMemberScreen({ route, navigation }) {
  // Params:
  // actionType: 'promoteLeader', 'addToGroup', 'addToVisitation', 'addToTelepastoring', 'assignAsLeader'
  const { actionType, groupName, targetGroupType, returnTo } = route.params || {};

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Compiles all members from both group rosters and the "unassigned" pool
  const compileAllMembers = () => {
    const allMembersMap = {};
    Object.values(groupsData).forEach(group => {
      group.members.forEach(m => { allMembersMap[m.id] = { ...m, groupName: group.groupName }; });
    });
    otherMembersData.forEach(m => { allMembersMap[m.id] = { ...m, groupName: 'Unassigned' }; });
    return Object.values(allMembersMap);
  };

  const allMembers = compileAllMembers();
  const filteredMembers = allMembers.filter(member =>  
    member.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    
    // --- SCENARIO 1: PROMOTING A NEW LEADER (ADMIN FLOW) ---
    if (actionType === 'promoteLeader') {
      setModalVisible(true);
    }  
    
    // --- SCENARIO 2: ADDING A MEMBER TO A GROUP (LEADER FLOW) ---
    else if (actionType === 'addToGroup') {
      let alreadyInGroup = false;
      let existingGroupName = '';

      Object.values(groupsData).forEach(group => {
        if (group.type === targetGroupType) {
          const isMember = group.members.some(m => m.id === member.id);
          if (isMember) {
            alreadyInGroup = true;
            existingGroupName = group.groupName;
          }
        }
      });

      if (alreadyInGroup) {
        Alert.alert(
          "Membership Conflict",
          `${member.name} is already in "${existingGroupName}".\n\nA member cannot be in more than one ${targetGroupType}.`
        );
        return; 
      }

      Alert.alert(
        "Add to Group",
        `Confirm adding ${member.name} to ${groupName || 'this group'}?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Add Member", onPress: () => {
              navigation.navigate('MemberList', { newMember: member });
          }}
        ]
      );
    }  

    // --- SCENARIO 3: ADDING TO VISITATION/TELEPASTORING ---
    else if (actionType === 'addToVisitation') {
      navigation.navigate('VisitationList', { newMember: member });
    }
    else if (actionType === 'addToTelepastoring') {
      navigation.navigate('Telepastoring', { newMember: member });
    }

    // --- SCENARIO 4: ASSIGNING AS LEADER (AUTOFILL FOR ADMIN) ---
    else if (actionType === 'assignAsLeader') {
      navigation.navigate(returnTo || 'AdminEditGroup', { selectedLeader: member });
    }
    
    // --- SCENARIO 5: DIRECTORY VIEW ---
    else {
      navigation.navigate('MemberDetail', { member });
    }
  };

  // --- INTERNAL COMPONENT: THE BOTTOM SHEET MODAL ---
  const SelectionModal = () => (
    <Modal visible={modalVisible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Promote {selectedMember?.name}</Text>
                  <Text style={styles.modalSub}>Assign this leader to a group</Text>
                </View>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.optionItem} onPress={() => {
                  setModalVisible(false);
                  navigation.navigate('AdminAddGroup', { prefilledLeader: selectedMember?.name, initialType: 'Bacenta' });
              }}>
                <View style={[styles.iconBg, { backgroundColor: '#1abc9c20' }]}>
                  <MaterialCommunityIcons name="home-group" size={24} color="#1abc9c" />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>New Bacenta</Text>
                  <Text style={styles.optionDesc}>Leader of a new fellowship group</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionItem} onPress={() => {
                  setModalVisible(false);
                  navigation.navigate('AdminAddGroup', { prefilledLeader: selectedMember?.name, initialType: 'Basonta' });
              }}>
                <View style={[styles.iconBg, { backgroundColor: '#3498db20' }]}>
                  <MaterialCommunityIcons name="airplane-takeoff" size={24} color="#3498db" />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>New Basonta</Text>
                  <Text style={styles.optionDesc}>Leader of a new ministry group</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.optionItem, { borderBottomWidth: 0 }]} onPress={() => {
                  setModalVisible(false);
                  navigation.navigate('ManageGroups', { selectionMode: true, assigningTo: selectedMember?.name });
              }}>
                <View style={[styles.iconBg, { backgroundColor: '#e67e2220' }]}>
                  <MaterialCommunityIcons name="folder-sync" size={24} color="#e67e22" />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>Existing Group</Text>
                  <Text style={styles.optionDesc}>Assign to lead an active group</Text>
                </View>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="close" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {actionType === 'promoteLeader' ? 'Promote Leader' : 
           actionType === 'addToGroup' ? 'Add to Group' : 
           actionType === 'assignAsLeader' ? 'Assign Leader' :
           actionType === 'addToVisitation' ? 'Add to Visits' : 
           actionType === 'addToTelepastoring' ? 'Add to Calls' : 'Directory'}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#888" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search by name..."
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
        />
      </View>

      <FlatList 
        data={filteredMembers}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isCallAction = actionType === 'addToTelepastoring';
          const iconColor = isCallAction ? "#3498db" : actionType ? "#e67e22" : "#444";
          const iconName = actionType === 'promoteLeader' ? "shield-star" : 
                           (actionType === 'addToGroup' || actionType === 'addToVisitation' || actionType === 'addToTelepastoring' || actionType === 'assignAsLeader') ? "plus-circle" : "chevron-right";

          return (
            <TouchableOpacity style={styles.memberCard} onPress={() => handleSelectMember(item)}>
              <Image source={{ uri: item.photo }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.memberName}>{item.name}</Text>
                <Text style={styles.memberRole}>{item.role}</Text>
              </View>
              <MaterialCommunityIcons name={iconName} size={26} color={iconColor} />
            </TouchableOpacity>
          );
        }}
      />

      <SelectionModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', margin: 20, borderRadius: 12, paddingHorizontal: 15, borderWidth: 1, borderColor: '#333' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF', fontSize: 16, paddingVertical: 15 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  memberCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#333', marginRight: 15 },
  memberName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  memberRole: { color: '#888', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1A1A1A', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, borderTopWidth: 2, borderTopColor: '#e67e22' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 25 },
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  modalSub: { color: '#888', fontSize: 13, marginTop: 4 },
  optionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#333' },
  iconBg: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  optionInfo: { flex: 1 },
  optionTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  optionDesc: { color: '#666', fontSize: 12, marginTop: 2 }
});