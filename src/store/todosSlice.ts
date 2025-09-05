import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { RootState } from './index';
import { 
  fetchTodosFromFirestore,
  addTodoToFirestore,
  deleteTodoFromFirestore,
  updateTodoInFirestore
} from './todosFirestore';

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface TodosState {
  items: Todo[];
  loading: boolean;
  error: string | null;
  filter: 'all' | 'active' | 'done';
  sort: 'recent' | 'id';
}

const initialState: TodosState = {
  items: [],
  loading: false,
  error: null,
  filter: 'all',
  sort: 'recent',
};

export const fetchTodos = createAsyncThunk('todos/fetchTodos', async () => {
  const firestoreTodos = await fetchTodosFromFirestore();

  console.log(firestoreTodos);

  if (firestoreTodos.length === 0) {
    const response = await axios.get('https://jsonplaceholder.typicode.com/todos');
    const apiTodos: Todo[] = response.data.map((todo: any) => ({
      id: todo.id,
      title: todo.title,
      completed: todo.completed,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    for (const todo of apiTodos) {
      await addTodoToFirestore(todo);
    }

    return apiTodos;
  }

  return firestoreTodos as Todo[];
});

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    addTodo: (state, action: PayloadAction<string>) => {
      const newTodo: Todo = {
        id: Date.now(),
        title: action.payload,
        completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.items.unshift(newTodo);
      addTodoToFirestore(newTodo);
    },
    toggleTodo: (state, action: PayloadAction<number>) => {
      const idx = state.items.findIndex((t) => t.id === action.payload);
      if (idx !== -1) {
        const todo = state.items[idx];
        todo.completed = !todo.completed;
        todo.updated_at = new Date().toISOString();
        updateTodoInFirestore(todo.id.toString(), {
          completed: todo.completed,
          updated_at: todo.updated_at,
        });
      }
    },
    deleteTodo: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
      deleteTodoFromFirestore(action.payload.toString());
    },
    editTodo: (state, action: PayloadAction<{ id: number; title: string }>) => {
      const todo = state.items.find((t) => t.id === action.payload.id);
      if (todo) {
        const updatedTodo = {
          ...todo,
          title: action.payload.title,
          updated_at: new Date().toISOString()
        };
        const index = state.items.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = updatedTodo;
          updateTodoInFirestore(updatedTodo.id.toString(), {
            title: updatedTodo.title,
            updated_at: updatedTodo.updated_at
          });
        }
      }
    },
    setFilter: (state, action: PayloadAction<'all' | 'active' | 'done'>) => {
      state.filter = action.payload;
    },
    setSort: (state, action: PayloadAction<'recent' | 'id'>) => {
      state.sort = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch todos';
      });
  },
});

export const {
  addTodo,
  toggleTodo,
  deleteTodo,
  editTodo,
  setFilter,
  setSort,
} = todosSlice.actions;

export const selectTodos = (state: RootState) => state.todos;
export default todosSlice.reducer;
