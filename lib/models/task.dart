import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:hive/hive.dart';

part 'task.freezed.dart';
part 'task.g.dart';

enum TaskStatus {
  pending,
  completed,
  blocked,
}

@freezed
@HiveType(typeId: 0)
class Task with _$Task {
  const factory Task({
    @HiveField(0) required String id,
    @HiveField(1) required String title,
    @HiveField(2) required String description,
    @HiveField(3) @Default(TaskStatus.pending) TaskStatus status,
    @HiveField(4) @Default([]) List<String> blockedBy,
    @HiveField(5) @Default([]) List<String> blocks,
    @HiveField(6) required DateTime createdAt,
    @HiveField(7) DateTime? completedAt,
  }) = _Task;

  factory Task.fromJson(Map<String, dynamic> json) => _$TaskFromJson(json);
}
