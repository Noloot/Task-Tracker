import React, { useState } from 'react';
import { Text, StyleSheet, View, TextInput, Button, FlatList, TouchableOpacity, ActivityIndicator, Switch } from 'react-native';
import { AppBackground } from '@/src/components/AppBackground';
import { useTasks } from '../../src/context/TaskContext';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
];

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

export default function MonthScreen() {
    const { tasks, loading, addTask, toggleTask, deleteTask } = useTasks();
    const [text, setText] = useState<string>('');
    const [rollUpToYear, setRollUpToYear] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const monthTasks = tasks.filter(task => task.scope === 'month' || (task.scope === 'week' && task.rollUpToParent));
    const visibleTasks = showCalendar
        ? monthTasks.filter(task => {
            if (!task.dueDate) return false;
            const taskDate = new Date(task.dueDate);
            return isSameDay(taskDate, selectedDate);
        })
        : monthTasks;

    function handleAddTask() {
        addTask(text, 'month', { rollUpToParent: rollUpToYear, dueDate: selectedDate.toISOString(), });
        setText('');
        setRollUpToYear(false);
    }

    const year = selectedDate.getFullYear();
    const monthIndex = selectedDate.getMonth();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthLabel = `${MONTH_NAMES[monthIndex]} ${year}`;

    function goToPrevMonth() {
        const newDate = new Date(year, monthIndex - 1, 1);
        setSelectedDate(newDate);
    }

    function goToNextMonth() {
        const newDate = new Date(year, monthIndex + 1, 1);
        setSelectedDate(newDate);
    }

    function goToToday() {
        const today = new Date();
        setSelectedDate(today);
    }

    const monthDays = Array.from({ length: daysInMonth }, (_, i) => {
        return new Date(year, monthIndex, i + 1);
    });

    const firstDayOfMonth = new Date(year, monthIndex, 1).getDay();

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
                <View style={styles.monthHeaderRow}>
                    <TouchableOpacity onPress={goToPrevMonth}>
                        <Text style={styles.monthArrow}>{'<'}</Text>
                    </TouchableOpacity>

                    <View style={styles.monthCenter}>
                        <Text style={styles.header}>{monthLabel}</Text>
                        <TouchableOpacity onPress={goToToday}>
                            <Text style={styles.todayLink}>Today</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={goToNextMonth}>
                        <Text style={styles.monthArrow}>{'>'}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.toggleRow}>
                    <Text style={styles.toggleLabel}>
                        {showCalendar ? 'Calendar view' : 'List view'}
                    </Text>
                    <Switch value={showCalendar} onValueChange={setShowCalendar} />
                </View>

                {showCalendar && (
                    <>
                        <View style={styles.weekHeaderRow}>
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                                <Text key={idx} style={styles.weekHeaderText}>{day}</Text>
                            ))}
                        </View>

                        <View style={styles.calendarGrid}>
                            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                                <View key={`empty-${idx}`} style={styles.dayCell} />
                            ))}
                            {monthDays.map((day, idx) => {
                                const selected = isSameDay(day, selectedDate);

                                return (
                                    <TouchableOpacity
                                        key={idx}
                                        onPress={() => setSelectedDate(day)}
                                        style={[
                                            styles.dayCell,
                                            selected && styles.dayCellSelected,
                                        ]}
                                    >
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
                    </>
                )}

                <View style={styles.inputRow}>
                    <TextInput
                        value={text}
                        onChangeText={setText}
                        placeholder="New Monthly task.."
                        style={styles.input}
                    />
                    <Button title="Add" onPress={handleAddTask} />
                </View>

                <View style={styles.rowBetween}>
                    <Text style={styles.dateText}>
                        Due: {formatShortDate(selectedDate)}
                    </Text>

                    <View style={styles.switchRow}>
                        <Text style={styles.switchLabel}>Also show in Year tab</Text>
                        <Switch value={rollUpToYear} onValueChange={setRollUpToYear} />
                    </View>
                </View>

                <FlatList
                    data={visibleTasks}
                    keyExtractor={item => item.id}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>
                            {showCalendar
                                ? 'No tasks for this day. Add one above.'
                                : 'No monthly tasks yet. Add one above'}
                        </Text>
                    }
                    renderItem={({ item }) => {
                        const hasDueDate = !!item.dueDate;
                        const dueText = hasDueDate
                            ? formatShortDate(new Date(item.dueDate!))
                            : '';

                        return (
                            <View style={styles.taskRow}>
                                {item.scope === 'week' && item.rollUpToParent && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>W</Text>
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
                                    {hasDueDate && (
                                        <Text style={styles.dueLabel}>Due: {dueText}</Text>
                                    )}
                                </TouchableOpacity>
                                <Button title="X" onPress={() => deleteTask(item.id)} />
                            </View>
                        )
                    }}
                />
            </View>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 10, paddingHorizontal: 16, },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    header: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
        color: 'white'
    },
    monthHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    monthCenter: {
        alignItems: 'center',
    },
    todayLink: {
        fontSize: 12,
        color: 'white',
        textDecorationLine: 'underline',
        marginTop: 2,
    },
    weekHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
        marginTop: 8,
    },
    weekHeaderText: {
        width: '14.28%',
        textAlign: 'center',
        fontWeight: '700',
        color: 'white',
    },
    monthArrow: {
        fontSize: 24,
        color: 'white',
        paddingHorizontal: 8,
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    toggleLabel: {
        fontSize: 14,
        color: 'white',
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 12,
    },
    dayCell: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    dayCellSelected: {
        backgroundColor: 'white',
        borderRadius: 999,
    },
    dayNumber: {
        fontSize: 14,
        color: 'white',
    },
    dayNumberSelected: {
        color: 'blue',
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
        fontSize: 12,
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
        color: 'white',
    },
    badge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: 'brown',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    badgeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
});