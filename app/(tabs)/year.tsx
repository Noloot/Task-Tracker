import React, { useState } from 'react';
import { Text, StyleSheet, TextInput, View, Button, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { AppBackground } from '@/src/components/AppBackground';

import { useTasks } from '../../src/context/TaskContext';

export default function YearScreen() {
    const { tasks, loading, addTask, toggleTask, deleteTask } = useTasks();
    const [text, setText] = useState<string>('');

    const yearTasks = tasks.filter(task => task.scope === 'year' || (task.scope === 'month' && task.rollUpToParent));

    function handleAddTask() {
        addTask(text, 'year');
        setText('');
    }

    if (loading) {
        return (
            <AppBackground>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" />
                    <Text style={{ marginTop: 8 }}>Loading tasks</Text>
                </View>
            </AppBackground>
        );
    }

    return (
        <AppBackground>
            <View style={styles.container}>
                <Text style={styles.header}>This Year</Text>

                <View style={styles.inputRow}>
                    <TextInput
                        value={text}
                        onChangeText={setText}
                        placeholder='New year task...'
                        style={styles.input}
                    />
                    <Button title="Add" onPress={handleAddTask} />
                </View>

                <FlatList
                    data={yearTasks}
                    keyExtractor={item => item.id}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No year tasks yet. add one above</Text>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.taskRow}>
                            {item.scope === 'month' && item.rollUpToParent && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>M</Text>
                                </View>
                            )}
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
            </View>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    container: { flex: 1, paddingTop: 10, paddingHorizontal: 16, },
    header: { fontSize: 28, fontWeight: '700', marginBottom: 16, textAlign: 'center', color: 'white', },
    inputRow: { flexDirection: 'row', marginBottom: 16, },
    input: { flex: 1, borderWidth: 1, borderColor: '#ccc', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, marginRight: 8, backgroundColor: '#fff', },
    taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, },
    taskText: { fontSize: 16, color: 'white', },
    taskTextCompleted: { textDecorationLine: 'line-through', color: '#777', },
    emptyText: { textAlign: 'center', marginTop: 24, color: '#777', },
    badge: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#333', alignItems: 'center', justifyContent: 'center', marginRight: 8, },
    badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold', },
});