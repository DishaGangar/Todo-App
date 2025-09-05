import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, LayoutAnimation } from 'react-native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { addTodo, editTodo } from '../store/todosSlice';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export type AddTodoScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddTodo'>;

type Props = {
  navigation: AddTodoScreenNavigationProp;
  route: {
    params?: {
      todoToEdit?: any;
    };
  };
};

const AddTodoScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [title, setTitle] = useState(route.params?.todoToEdit?.title || '');
  const [isEditing, setIsEditing] = useState(!!route.params?.todoToEdit);

  const handleSubmit = useCallback(() => {
    if (!title.trim()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    if (isEditing && route.params?.todoToEdit) {
      dispatch(editTodo({ id: route.params.todoToEdit.id, title: title.trim() }));
    } else {
      dispatch(addTodo(title.trim()));
    }
    
    setTitle('');
    navigation.goBack();
  }, [title, dispatch, navigation, isEditing, route.params?.todoToEdit]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{isEditing ? 'Edit Todo' : 'Add New Todo'}</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Enter todo"
        placeholderTextColor="#888"
        style={styles.input}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />

      <TouchableOpacity disabled={title.trim() === ''} style={[styles.addButton, {opacity: title.trim() === '' ? 0.5 : 1}]} onPress={handleSubmit}>
        <Text style={styles.addText}>{isEditing ? 'Update' : 'Add'}</Text>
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
