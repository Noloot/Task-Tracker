import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { useTasks } from '../../src/context/TaskContext';
import { AppBackground } from '@/src/components/AppBackground';

export default function Index() {

  const { tasks, loading, addTask, toggleTask, deleteTask } = useTasks();
  const [text, setText] = useState<string>('');

  const todayTasks = tasks.filter(task => task.scope === 'today');

  function handleAddTask() {
    addTask(text, 'today');
    setText('');
  }

  if (loading) {
    return (
      <AppBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 8 }}>Loading tasks...</Text>
        </View>
      </AppBackground>
    );
  }

  return (
    <AppBackground>
      <Text style={styles.header}>Today&apos;s Tasks</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="New task..."
          style={styles.input}
        />
        <Button title="Add" onPress={handleAddTask} />
      </View>

      <FlatList
        data={todayTasks}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tasks yet. Add one above</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.taskRow}>
            <TouchableOpacity
              onPress={() => toggleTask(item.id)}
              style={{ flex: 1 }}
            >
              <Text
                style={[
                  styles.taskText,
                  item.completed && styles.taskTextCompleted,
                ]}
              >
                {item.title}
              </Text>
            </TouchableOpacity>
            <Button title="X" onPress={() => deleteTask(item.id)} />
          </View>
        )}
      />
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    color: 'white',
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#fff',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  taskText: {
    fontSize: 16,
    color: 'white',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#777',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 24,
    color: '#777',
  },
});