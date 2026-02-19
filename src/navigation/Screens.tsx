import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';

import {useScreenOptions, useTranslation} from '../hooks';

import {
  Articles, Components, Home, Profile, Register, Pro,
  StaffMasterHome, Religion, BloodGroup, Department, Designation, JobType, WorkStatus
} from "../screens";

const Stack = createStackNavigator();

export default () => {
  const {t} = useTranslation();
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions.stack}>
      <Stack.Screen
        name="Home"
        component={Home}
        options={{title: t('navigation.home')}}
      />

      <Stack.Screen
        name="Components"
        component={Components}
        options={screenOptions.components}
      />

      <Stack.Screen
        name="Articles"
        component={Articles}
        options={{title: t('navigation.articles')}}
      />

      <Stack.Screen name="Pro" component={Pro} options={screenOptions.pro} />

      <Stack.Screen
        name="Profile"
        component={Profile}
        options={{headerShown: false}}
      />

      <Stack.Screen
        name="Register"
        component={Register}
        options={{headerShown: false}}
      />

      <Stack.Screen
  name="StaffMasterHome"
  component={StaffMasterHome}
  options={{ title: t("navigation.staffMaster") }}
/>

<Stack.Screen name="Religion" component={Religion} options={{ title: "Religion" }} />
<Stack.Screen name="BloodGroup" component={BloodGroup} options={{ title: "Blood Group" }} />
<Stack.Screen name="Department" component={Department} options={{ title: "Department" }} />
<Stack.Screen name="Designation" component={Designation} options={{ title: "Designation" }} />
<Stack.Screen name="JobType" component={JobType} options={{ title: "Job Type" }} />
<Stack.Screen name="WorkStatus" component={WorkStatus} options={{ title: "Work Status" }} />

    </Stack.Navigator>
  );
};
