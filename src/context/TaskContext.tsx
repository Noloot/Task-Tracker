import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TaskScope = 'today' | 'week' | 'month' | 'year';

export type Task = {
    id: string;
    title: string;
    completed: boolean;
    scope: TaskScope;
    rollUpToParent?: boolean;
    dueDate?: string | null;
};

type AddTaskOptions = {
    rollUpToParent?: boolean;
    dueDate?: string | null;
};

type TaskContextValue = {
    tasks: Task[];
    loading: boolean;
    addTask: (title: string, scope: TaskScope, options?: AddTaskOptions) => void;
    toggleTask: (id: string) => void;
    deleteTask: (id: string) => void;
};

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

const STORAGE_KEY = '@task-tracker/tasks';

export function TaskProvider({ children }: { children: ReactNode }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTasks = async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const parsed: Task[] = JSON.parse(stored);
                    setTasks(parsed);
                }
            } catch (error) {
                console.error('Error loading tasks', error);
            } finally {
                setLoading(false);
            }
        };

        loadTasks();
    }, []);

    useEffect(() => {
        const saveTasks = async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
            } catch (error) {
                console.error('Error saving tasks', error);
            }
        };

        if (!loading) {
            saveTasks();
        }
    }, [tasks, loading]);

    const addTask = (
        title: string,
        scope: TaskScope,
        options: AddTaskOptions = {}
    ) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        const { rollUpToParent = false, dueDate = null } = options;

        const newTask: Task = {
            id: Date.now().toString(),
            title: trimmed,
            completed: false,
            scope,
            rollUpToParent,
            dueDate,
        };

        setTasks(prev => [newTask, ...prev]);
    };

    const toggleTask = (id: string) => {
        setTasks(prev =>
            prev.map(task =>
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };

    const deleteTask = (id: string) => {
        setTasks(prev => prev.filter(task => task.id !== id));
    };

    const value: TaskContextValue = {
        tasks,
        loading,
        addTask,
        toggleTask,
        deleteTask,
    };

    return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
    const ctx = useContext(TaskContext);
    if (!ctx) {
        throw new Error('useTasks must be used within a TaskProvider');
    }
    return ctx
}