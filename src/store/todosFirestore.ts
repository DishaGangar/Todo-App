import { db } from './firebaseConfig';
import { Todo } from '../store/todosSlice';

export const fetchTodosFromFirestore = async (): Promise<Todo[]> => {
    const snapshot = await db.collection('todos').get();

    console.log("snapshot.docs",snapshot.docs);
  
    return snapshot.docs.map((doc) => {
      const data = doc.data() as Todo;
      return {
        ...data,
        id: Number(data.id) || parseInt(doc.id, 10) || Date.now(), // keep the saved ID
      };
    });
  };

export const addTodoToFirestore = async (todo: Todo) => {
  await db.collection('todos').doc(todo.id.toString()).set(todo);
};

export const updateTodoInFirestore = async (id: string, updates: Partial<Todo>) => {
  await db.collection('todos').doc(id).update(updates);
};

export const deleteTodoFromFirestore = async (id: string) => {
  await db.collection('todos').doc(id).delete();
};
