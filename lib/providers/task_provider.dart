import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:task_management/models/task.dart';
import 'package:task_management/services/hive_service.dart';

final hiveServiceProvider = Provider((ref) => HiveService());

final tasksProvider =
    StateNotifierProvider<TaskNotifier, AsyncValue<List<Task>>>((ref) {
  final hiveService = ref.watch(hiveServiceProvider);
  return TaskNotifier(hiveService);
});

final taskSearchProvider = StateProvider<String>((ref) => '');
final taskFilterProvider = StateProvider<TaskStatus?>((ref) => null);

final filteredTasksProvider = Provider<AsyncValue<List<Task>>>((ref) {
  final tasksAsync = ref.watch(tasksProvider);
  final searchQuery = ref.watch(taskSearchProvider);
  final statusFilter = ref.watch(taskFilterProvider);

  return tasksAsync.whenData((tasks) {
    return tasks.where((task) {
      final matchesSearch = searchQuery.isEmpty ||
          task.title.toLowerCase().contains(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().contains(searchQuery.toLowerCase());

      final matchesFilter =
          statusFilter == null || task.status == statusFilter;

      return matchesSearch && matchesFilter;
    }).toList();
  });
});

final taskByIdProvider = FamilyProvider<Task?, String>((ref, id) {
  final tasksAsync = ref.watch(tasksProvider);
  return tasksAsync.whenData((tasks) {
    try {
      return tasks.firstWhere((task) => task.id == id);
    } catch (e) {
      return null;
    }
  }).value;
});

class TaskNotifier extends StateNotifier<AsyncValue<List<Task>>> {
  final HiveService _hiveService;

  TaskNotifier(this._hiveService)
      : super(const AsyncValue.loading()) {
    _loadTasks();
  }

  Future<void> _loadTasks() async {
    try {
      final tasks = _hiveService.getAllTasks();
      state = AsyncValue.data(tasks);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> addTask(Task task) async {
    try {
      await _hiveService.addTask(task);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> updateTask(Task task) async {
    try {
      await _hiveService.updateTask(task);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> deleteTask(String id) async {
    try {
      await _hiveService.deleteTask(id);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> toggleTaskStatus(String id) async {
    try {
      final tasks = state.asData?.value ?? [];
      final task = tasks.firstWhere((t) => t.id == id);
      final newStatus = task.status == TaskStatus.completed
          ? TaskStatus.pending
          : TaskStatus.completed;
      final updatedTask = task.copyWith(
        status: newStatus,
        completedAt: newStatus == TaskStatus.completed ? DateTime.now() : null,
      );
      await _hiveService.updateTask(updatedTask);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> blockTask(String taskId, String blockingTaskId) async {
    try {
      final tasks = state.asData?.value ?? [];
      final task = tasks.firstWhere((t) => t.id == taskId);
      final blockingTask = tasks.firstWhere((t) => t.id == blockingTaskId);

      final updatedTask = task.copyWith(
        blockedBy: [...task.blockedBy, blockingTaskId],
        status: TaskStatus.blocked,
      );
      final updatedBlockingTask =
          blockingTask.copyWith(blocks: [...blockingTask.blocks, taskId]);

      await _hiveService.updateTask(updatedTask);
      await _hiveService.updateTask(updatedBlockingTask);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> unblockTask(String taskId, String blockingTaskId) async {
    try {
      final tasks = state.asData?.value ?? [];
      final task = tasks.firstWhere((t) => t.id == taskId);
      final blockingTask = tasks.firstWhere((t) => t.id == blockingTaskId);

      final updatedTask = task.copyWith(
        blockedBy: task.blockedBy
            .where((id) => id != blockingTaskId)
            .toList(),
        status: task.blockedBy.length == 1 ? TaskStatus.pending : TaskStatus.blocked,
      );
      final updatedBlockingTask = blockingTask.copyWith(
        blocks: blockingTask.blocks.where((id) => id != taskId).toList(),
      );

      await _hiveService.updateTask(updatedTask);
      await _hiveService.updateTask(updatedBlockingTask);
      await _loadTasks();
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}
