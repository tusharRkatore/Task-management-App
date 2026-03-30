'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Lock, Unlock, ChevronDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed';
  blockedBy: string[];
  blocks: string[];
}

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Design system setup',
      description: 'Create design tokens and component library',
      status: 'active',
      blockedBy: [],
      blocks: ['2', '3'],
    },
    {
      id: '2',
      title: 'Build authentication',
      description: 'Implement user login and signup',
      status: 'active',
      blockedBy: ['1'],
      blocks: ['4'],
    },
    {
      id: '3',
      title: 'Create API endpoints',
      description: 'Setup REST API for task management',
      status: 'active',
      blockedBy: ['1'],
      blocks: [],
    },
    {
      id: '4',
      title: 'Integrate database',
      description: 'Connect to PostgreSQL database',
      status: 'completed',
      blockedBy: ['2'],
      blocks: [],
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Task>>({});
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  // Debounced search
  const handleSearchChange = useCallback((value: string) => {
    clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setSearchQuery(value);
    }, 300);
  }, []);

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchQuery, statusFilter]);

  // Check if a task is blocked
  const isTaskBlocked = (taskId: string) => {
    return tasks.find((t) => t.id === taskId)?.blockedBy.length! > 0;
  };

  // Detect circular dependencies using DFS
  const hasCircularDependency = (blockerId: string, blockedTaskId: string): boolean => {
    const visited = new Set<string>();

    const dfs = (currentId: string): boolean => {
      if (visited.has(currentId)) return false;
      visited.add(currentId);

      const currentTask = tasks.find((t) => t.id === currentId);
      if (!currentTask) return false;

      if (currentTask.blockedBy.includes(blockerId)) {
        return true;
      }

      for (const blockedId of currentTask.blockedBy) {
        if (dfs(blockedId)) return true;
      }

      return false;
    };

    return dfs(blockedTaskId);
  };

  const handleAddTask = () => {
    setFormData({
      title: '',
      description: '',
      status: 'active',
      blockedBy: [],
      blocks: [],
    });
    setEditingId(null);
    setShowForm(true);
  };

  const handleEditTask = (task: Task) => {
    setFormData(task);
    setEditingId(task.id);
    setShowForm(true);
  };

  const handleSaveTask = async () => {
    if (!formData.title?.trim()) {
      alert('Task title is required');
      return;
    }

    setIsLoading(true);
    // Simulate 2-second delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsLoading(false);

    if (editingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...t,
                title: formData.title || '',
                description: formData.description || '',
                status: formData.status || 'active',
                blockedBy: formData.blockedBy || [],
                blocks: formData.blocks || [],
              }
            : t
        )
      );
    } else {
      const newTask: Task = {
        id: Date.now().toString(),
        title: formData.title || '',
        description: formData.description || '',
        status: formData.status || 'active',
        blockedBy: formData.blockedBy || [],
        blocks: formData.blocks || [],
      };
      setTasks((prev) => [...prev, newTask]);
    }

    setShowForm(false);
    setFormData({});
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) =>
      prev
        .filter((t) => t.id !== taskId)
        .map((t) => ({
          ...t,
          blockedBy: t.blockedBy.filter((id) => id !== taskId),
          blocks: t.blocks.filter((id) => id !== taskId),
        }))
    );
  };

  const handleToggleBlock = (blockerId: string, targetId: string) => {
    const isCurrentlyBlocking = tasks
      .find((t) => t.id === blockerId)
      ?.blocks.includes(targetId);

    if (isCurrentlyBlocking) {
      setTasks((prev) =>
        prev.map((t) => ({
          ...t,
          blocks: t.blocks.filter(
            (id) => !(t.id === blockerId && id === targetId)
          ),
          blockedBy: t.blockedBy.filter(
            (id) => !(t.id === targetId && id === blockerId)
          ),
        }))
      );
    } else {
      if (hasCircularDependency(blockerId, targetId)) {
        alert(
          'This would create a circular dependency. Please check the task blocking relationships.'
        );
        return;
      }

      setTasks((prev) =>
        prev.map((t) => {
          let updated = { ...t };
          if (t.id === blockerId) {
            updated.blocks = [...t.blocks, targetId];
          }
          if (t.id === targetId) {
            updated.blockedBy = [...t.blockedBy, blockerId];
          }
          return updated;
        })
      );
    }
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-3xl font-bold text-foreground">Task Manager</h1>
            <Button
              onClick={handleAddTask}
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4" />
              New Task
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 bg-background"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Status Filters */}
        <div className="flex gap-2 mb-6">
          {(['all', 'active', 'completed'] as const).map((filter) => (
            <Button
              key={filter}
              variant={statusFilter === filter ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(filter)}
              className="capitalize"
            >
              {filter === 'all'
                ? 'All Tasks'
                : filter === 'active'
                  ? 'Active'
                  : 'Completed'}
            </Button>
          ))}
        </div>

        {/* Task List */}
        {filteredTasks.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">
              No tasks found. Create your first task to get started!
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const isBlocked = isTaskBlocked(task.id);

              return (
                <Card
                  key={task.id}
                  className={`p-4 transition-all ${
                    isBlocked
                      ? 'opacity-60 bg-muted'
                      : 'hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3
                          className={`font-semibold text-lg ${
                            task.status === 'completed'
                              ? 'line-through text-muted-foreground'
                              : 'text-foreground'
                          }`}
                        >
                          {task.title}
                        </h3>
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-full ${
                            task.status === 'completed'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}
                        >
                          {task.status === 'completed' ? (
                            <span className="flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              Completed
                            </span>
                          ) : (
                            'Active'
                          )}
                        </span>
                        {isBlocked && (
                          <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Blocked
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {task.description}
                      </p>

                      {/* Blocking Info */}
                      {(task.blockedBy.length > 0 || task.blocks.length > 0) && (
                        <div className="mt-3 pt-3 border-t border-border space-y-2">
                          {task.blockedBy.length > 0 && (
                            <div className="text-xs">
                              <span className="font-semibold text-muted-foreground">
                                Blocked by:
                              </span>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {task.blockedBy.map((blockerId) => {
                                  const blocker = tasks.find(
                                    (t) => t.id === blockerId
                                  );
                                  return (
                                    <span
                                      key={blockerId}
                                      className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-1 rounded"
                                    >
                                      {blocker?.title}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {task.blocks.length > 0 && (
                            <div className="text-xs">
                              <span className="font-semibold text-muted-foreground">
                                Blocks:
                              </span>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {task.blocks.map((blockedId) => {
                                  const blocked = tasks.find(
                                    (t) => t.id === blockedId
                                  );
                                  return (
                                    <span
                                      key={blockedId}
                                      className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-1 rounded"
                                    >
                                      {blocked?.title}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditTask(task)}
                        disabled={isBlocked || isLoading}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteTask(task.id)}
                        disabled={isBlocked || isLoading}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {editingId ? 'Edit Task' : 'Create New Task'}
              </h2>

              {/* Form Fields */}
              <div className="space-y-4 mb-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Task Title *
                  </label>
                  <Input
                    placeholder="Enter task title"
                    value={formData.title || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    disabled={isLoading}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Description
                  </label>
                  <textarea
                    placeholder="Enter task description"
                    value={formData.description || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={3}
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status || 'active'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as 'active' | 'completed',
                      })
                    }
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                {/* Blocking Section */}
                <div className="pt-4 border-t border-border">
                  <h3 className="font-semibold text-foreground mb-3">
                    Task Dependencies
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Select which tasks this task blocks
                  </p>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {tasks
                      .filter((t) => t.id !== editingId)
                      .map((task) => (
                        <label
                          key={task.id}
                          className="flex items-center gap-3 p-2 rounded hover:bg-muted cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={
                              (formData.blocks || []).includes(task.id)
                            }
                            onChange={(e) => {
                              const currentId = editingId || 'new';
                              if (e.target.checked) {
                                if (
                                  hasCircularDependency(currentId, task.id)
                                ) {
                                  alert(
                                    'This would create a circular dependency!'
                                  );
                                  return;
                                }
                              }

                              setFormData({
                                ...formData,
                                blocks: e.target.checked
                                  ? [...(formData.blocks || []), task.id]
                                  : (formData.blocks || []).filter(
                                      (id) => id !== task.id
                                    ),
                              });
                            }}
                            disabled={isLoading}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{task.title}</span>
                        </label>
                      ))}
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 justify-end pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({});
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveTask}
                  disabled={isLoading}
                  className="bg-primary hover:bg-primary/90 gap-2"
                >
                  {isLoading && (
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  )}
                  {isLoading
                    ? 'Saving...'
                    : editingId
                      ? 'Update Task'
                      : 'Create Task'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </main>
  );
}
