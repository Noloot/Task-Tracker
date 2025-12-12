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
    Switch,
} from 'react-native';

import { AppBackground } from '@/src/components/AppBackground';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useTasks } from '../../src/context/TaskContext';

const dayNamesShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function isSameDay(a: Date, b: Date) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function formatShortDate(date: Date) {
    return `${date.getMonth() + 1}/${date.getDate()}`;
}

export default function WeekScreen() {
    const { tasks, loading, addTask, toggleTask, deleteTask } = useTasks();
    const [text, setText] = useState<string>('');
    const [rollUpToMonth, setRollUpToMonth] = useState(false);

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [showPicker, setShowPicker] = useState(false);

    const weekTasks = tasks.filter(task => task.scope === 'week');

    const visibleTasks = weekTasks.filter(task => {
        if (!task.dueDate) return true;
        const taskDate = new Date(task.dueDate);
        return isSameDay(taskDate, selectedDate);
    });

    const startOfWeek = (() => {
        const d = new Date(selectedDate);
        const day = d.getDay();
        d.setDate(d.getDate() - day);
        return d;
    })();

    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return d;
    });

    function handleAddTask() {
        addTask(text, 'week', { rollUpToParent: rollUpToMonth, dueDate: selectedDate.toISOString(), });
        setText('');
        setRollUpToMonth(false);
    }

    function handleDateChange(event: DateTimePickerEvent, date?: Date) {
        setShowPicker(false);
        if (date) {
            setSelectedDate(date);
        }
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
            <View style={styles.container}>
                <Text style={styles.header}>This Week</Text>

                <View style={styles.weekRow}>
                    {weekDays.map((day, index) => {
                        const selected = isSameDay(day, selectedDate);
                        return (
                            <TouchableOpacity
                                key={index}
                                onPress={() => setSelectedDate(day)}
                                style={[
                                    styles.dayBox,
                                    selected && styles.dayBoxSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.dayName,
                                        selected && styles.dayNameSelected,
                                    ]}
                                >
                                    {dayNamesShort[day.getDay()]}
                                </Text>
                                <Text
                                    style={[
                                        styles.dayNumber,
                                        selected && styles.dayNumberSelected,
                                    ]}
                                >
                                    {day.getDate()}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={styles.inputRow}>
                    <TextInput
                        value={text}
                        onChangeText={setText}
                        placeholder="New weekly task..."
                        style={styles.input}
                    />
                    <Button title="Add" onPress={handleAddTask} />
                </View>

                <View style={styles.rowBetween}>
                    <TouchableOpacity onPress={() => setShowPicker(true)}>
                        <Text style={styles.dateText}>
                            Due: {formatShortDate(selectedDate)}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.switchRow}>
                    <Text style={styles.switchLabel}>Also show in Month tab</Text>
                    <Switch value={rollUpToMonth} onValueChange={setRollUpToMonth} />
                </View>

                {showPicker && (
                    <DateTimePicker
                        value={selectedDate}
                        mode="date"
                        onChange={handleDateChange}
                    />
                )}

                <FlatList
                    data={visibleTasks}
                    keyExtractor={item => item.id}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No tasks for this day. Add one above</Text>
                    }
                    renderItem={({ item }) => {
                        const hasDueDate = !!item.dueDate;
                        const dueText = hasDueDate
                            ? formatShortDate(new Date(item.dueDate!))
                            : '';

                        return (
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
                                    {hasDueDate && (
                                        <Text style={styles.dueLabel}>Due: {dueText}</Text>
                                    )}
                                </TouchableOpacity>
                                <Button title="X" onPress={() => deleteTask(item.id)} />
                            </View>
                        );
                    }}
                />
            </View>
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
        paddingTop: 10,
        paddingHorizontal: 16,
    },
    header: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
        color: 'white',
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    dayBox: {
        flex: 1,
        marginHorizontal: 2,
        paddingVertical: 6,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#eee',
    },
    dayBoxSelected: {
        backgroundColor: '#4a6cf7',
    },
    dayName: {
        fontSize: 12,
        color: '#555',
    },
    dayNameSelected: {
        color: '#fff',
        fontWeight: '700',
    },
    dayNumber: {
        fontSize: 16,
        color: '#333',
    },
    dayNumberSelected: {
        color: '#fff',
        fontWeight: '700',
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
    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    dateText: {
        fontSize: 14,
        fontWeight: '500',
        color: 'white',
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    switchLabel: {
        fontSize: 14,
        marginRight: 6,
        color: 'white',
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
    dueLabel: {
        fontSize: 12,
        color: '#555',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 24,
        color: '#777',
    },
});