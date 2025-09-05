import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MainScreen from '../screens/MainScreen';
import AddTodoScreen from '../screens/AddTodoScreen';
// import AddTodoScreen from '../screens/AddTodoScreen';

export type RootStackParamList = {
  Main: undefined;
  AddTodo: { todoToEdit?: any } | undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Main">
        <Stack.Screen
          name="Main"
          component={MainScreen}
          options={{
            title: 'Todos',
            headerTitleStyle: { fontWeight: '700' },
            headerShadowVisible: false,
            headerStyle: { backgroundColor: 'transparent' },
            headerBackground: () => (
              <View style={{ flex: 1, backgroundColor: '#fff', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }} />
            ),
            headerLeft: () => (
              <View
                style={{
                  marginLeft: 12,
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: '#f2f2f2',
                  borderWidth: 1,
                  borderColor: '#eee',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 18 }}>📝</Text>
              </View>
            ),
          }}
        />
        <Stack.Screen name="AddTodo" component={AddTodoScreen} options={{ title: 'Todo Item' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
