import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, LayoutAnimation } from 'react-native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { addTodo } from '../store/todosSlice';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export type AddTodoScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddTodo'>;

type Props = {
  navigation: AddTodoScreenNavigationProp;
};

const AddTodoScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [title, setTitle] = useState('');

  const handleAdd = useCallback(() => {
    if (!title.trim()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    dispatch(addTodo(title.trim()));
    setTitle('');
    navigation.goBack();
  }, [title, dispatch, navigation]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Enter todo"
        placeholderTextColor="#888"
        style={styles.input}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleAdd}
      />

      <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
        <Text style={styles.addText}>Add</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddTodoScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  label: {
    color: '#000',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#000',
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#000',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addText: {
    color: '#fff',
    fontWeight: '700',
  },
});
