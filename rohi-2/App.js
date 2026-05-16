import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ToastProvider } from './src/context/ToastContext';

// --- AUTH SCREENS ---
import LoginScreen from './src/screens/auth/LoginScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';

// --- USER DASHBOARD & MINISTRY TOOLS ---
import HomeScreen from './src/screens/dashboard/HomeScreen';
import GroupDashboardScreen from './src/screens/dashboard/GroupDashboardScreen';
import MapScreen from './src/screens/dashboard/MapScreen';
import MissingCallListScreen from './src/screens/dashboard/MissingCallListScreen';
import VisitationListScreen from './src/screens/dashboard/VisitationListScreen';
import TelepastoringScreen from './src/screens/dashboard/TelepastoringScreen';
import PrayerLedgerScreen from './src/screens/dashboard/PrayerLedgerScreen';
import FollowUpScreen from './src/screens/dashboard/FollowUpScreen';
import FollowUpReportScreen from './src/screens/dashboard/FollowUpReportScreen';

// --- ATTENDANCE & DIRECTORY ---
import MarkAttendanceScreen from './src/screens/attendance/MarkAttendanceScreen';
import ServiceListScreen from './src/screens/attendance/ServiceListScreen';
import AttendanceReportScreen from './src/screens/attendance/AttendanceReportScreen';
import MemberListScreen from './src/screens/members/MemberListScreen';
import MemberDirectoryScreen from './src/screens/members/MemberDirectoryScreen';
import MemberDetailScreen from './src/screens/members/MemberDetailScreen';
import SelectMemberScreen from './src/screens/members/SelectMemberScreen';

// --- ADMIN MANAGEMENT TOOLS ---
import AdminDashboardScreen from './src/screens/Admin/AdminDashboardScreen';
import ManageGroupsScreen from './src/screens/Admin/ManageGroupsScreen';
import ManageMembersScreen from './src/screens/Admin/ManageMembersScreen';
import AdminAddMemberScreen from './src/screens/Admin/AdminAddMemberScreen';
import AdminEditMemberScreen from './src/screens/Admin/AdminEditMemberScreen';
import GroupDetailScreen from './src/screens/Admin/GroupDetailScreen';
import AdminEditAttendanceScreen from './src/screens/Admin/AdminEditAttendanceScreen';
import AdminEditGroupScreen from './src/screens/Admin/AdminEditGroupScreen';
import AdminAddGroupScreen from './src/screens/Admin/AdminAddGroupScreen';
import ManageLeadersScreen from './src/screens/Admin/ManageLeadersScreen';

// --- NEW: SERVICE REPORTING ECOSYSTEM ---
import AdminServiceReportScreen from './src/screens/Admin/AdminServiceReportScreen';
import AdminAddServiceReportScreen from './src/screens/Admin/AdminAddServiceReportScreen';
import AdminServiceHistoryScreen from './src/screens/Admin/AdminServiceHistoryScreen';
import AdminServiceDetailScreen from './src/screens/Admin/AdminServiceDetailScreen';

const Stack = createStackNavigator();

// Shown when no user is authenticated
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

// Shown when a user is authenticated — initial route determined by role
function AppStack({ user }) {
  const initialRoute = user.role === 'admin' ? 'AdminDashboard' : 'Home';

  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      {/* User Dashboard Stack */}
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="GroupDashboard" component={GroupDashboardScreen} />
      <Stack.Screen name="MemberList" component={MemberListScreen} />
      <Stack.Screen name="MemberDirectory" component={MemberDirectoryScreen} />
      <Stack.Screen name="MemberMap" component={MapScreen} />
      <Stack.Screen name="MemberDetail" component={MemberDetailScreen} />
      <Stack.Screen name="MarkAttendance" component={MarkAttendanceScreen} />
      <Stack.Screen name="ServiceHistory" component={ServiceListScreen} />
      <Stack.Screen name="AttendanceReport" component={AttendanceReportScreen} />
      <Stack.Screen name="MissingCallList" component={MissingCallListScreen} />
      <Stack.Screen name="VisitationList" component={VisitationListScreen} />
      <Stack.Screen name="Telepastoring" component={TelepastoringScreen} />
      <Stack.Screen name="PrayerLedger" component={PrayerLedgerScreen} />
      <Stack.Screen name="FollowUp" component={FollowUpScreen} />
      <Stack.Screen name="FollowUpReport" component={FollowUpReportScreen} />
      <Stack.Screen name="SelectMember" component={SelectMemberScreen} options={{ presentation: 'modal' }} />

      {/* Admin Console Stack */}
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <Stack.Screen name="ManageGroups" component={ManageGroupsScreen} />
      <Stack.Screen name="ManageMembers" component={ManageMembersScreen} />
      <Stack.Screen name="AdminAddMember" component={AdminAddMemberScreen} />
      <Stack.Screen name="AdminEditMember" component={AdminEditMemberScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="AdminEditAttendance" component={AdminEditAttendanceScreen} />
      <Stack.Screen name="AdminEditGroup" component={AdminEditGroupScreen} />
      <Stack.Screen name="ManageLeaders" component={ManageLeadersScreen} />
      <Stack.Screen name="AdminAddGroup" component={AdminAddGroupScreen} />

      {/* Service Reporting System */}
      <Stack.Screen name="AdminServiceReport" component={AdminServiceReportScreen} />
      <Stack.Screen name="AdminServiceHistory" component={AdminServiceHistoryScreen} />
      <Stack.Screen name="AdminServiceDetail" component={AdminServiceDetailScreen} />
      <Stack.Screen name="AdminAddServiceReport" component={AdminAddServiceReportScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1abc9c" />
      </View>
    );
  }

  return user ? <AppStack user={user} /> : <AuthStack />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </ToastProvider>
  );
}
