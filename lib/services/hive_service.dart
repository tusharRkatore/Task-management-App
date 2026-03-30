import 'package:hive_flutter/hive_flutter.dart';
import 'package:task_management/models/task.dart';

class HiveService {
  static const String tasksBoxName = 'tasks';
  late Box<Task> _tasksBox;

  Future<void> init() async {
    await Hive.initFlutter();
    Hive.registerAdapter(TaskAdapter());
    _tasksBox = await Hive.openBox<Task>(tasksBoxName);
  }

  Box<Task> get tasksBox => _tasksBox;

  Future<void> addTask(Task task) async {
    await _tasksBox.put(task.id, task);
  }

  Future<void> updateTask(Task task) async {
    await _tasksBox.put(task.id, task);
  }

  Future<void> deleteTask(String id) async {
    await _tasksBox.delete(id);
  }

  Task? getTask(String id) {
    return _tasksBox.get(id);
  }

  List<Task> getAllTasks() {
    return _tasksBox.values.toList();
  }

  Future<void> clearAll() async {
    await _tasksBox.clear();
  }
}
