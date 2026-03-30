# Task Management Flutter App

A production-ready Flutter task management application with advanced features for managing complex workflows.

## Features

### Core Functionality
- **Task Management**: Create, read, update, and delete tasks with title and description
- **Task Status Tracking**: Manage tasks across three states (Pending, Completed, Blocked)
- **Task Blocking**: Mark tasks as blocked and track which tasks are blocking them
- **Search & Filter**: Real-time search with 300ms debounce and filter by status
- **Persistent Storage**: All tasks saved locally using Hive database

### Advanced Features
- **Circular Reference Prevention**: Validates against creating circular dependencies in task blocking
- **Draft Persistence**: Form inputs saved automatically when navigating away
- **Loading States**: 2-second artificial delay on create/update for UX feedback
- **Comprehensive Validation**: Title, description, and dependency validation
- **Empty States**: User-friendly empty state UI when no tasks exist

## Architecture

### Project Structure
```
lib/
├── main.dart                 # App entry point & initialization
├── models/
│   └── task.dart            # Task model with Freezed & Hive adapters
├── services/
│   └── hive_service.dart    # Hive database operations
├── providers/
│   └── task_provider.dart   # Riverpod state management & business logic
├── screens/
│   ├── task_list_screen.dart   # Main task list UI
│   └── task_form_screen.dart   # Task creation/editing form
├── widgets/
│   └── task_list_item.dart  # Reusable task card component
└── utils/
    └── validators.dart      # Form & circular dependency validation
```

### State Management (Riverpod)

**Providers:**
- `hiveServiceProvider`: Singleton instance of HiveService
- `tasksProvider`: StateNotifierProvider managing all tasks with loading/error states
- `taskSearchProvider`: Current search query
- `taskFilterProvider`: Current status filter
- `filteredTasksProvider`: Computed provider combining tasks, search, and filter
- `taskByIdProvider`: Individual task lookup by ID

**TaskNotifier Methods:**
- `addTask(task)`: Create new task with 2s delay
- `updateTask(task)`: Update existing task
- `deleteTask(id)`: Remove task
- `toggleTaskStatus(id)`: Toggle between pending/completed
- `blockTask(taskId, blockingTaskId)`: Create blocking relationship
- `unblockTask(taskId, blockingTaskId)`: Remove blocking relationship

### Data Persistence (Hive)

**HiveService handles:**
- Initialization and adapter registration
- CRUD operations on Task objects
- Type-safe access via typed Box<Task>

**Task Model (Freezed):**
- Immutable data class with copy methods
- Hive adapters for serialization
- JSON serialization support
- Fields: id, title, description, status, blockedBy, blocks, createdAt, completedAt

## Key Design Decisions

### 1. State Management Pattern
Using Riverpod StateNotifierProvider ensures:
- Clear separation of concerns
- Reactive UI updates
- Compile-time safety with type checking
- Easy testing and debugging

### 2. Circular Dependency Prevention
`TaskValidator.hasCircularDependency()` uses DFS with recursion stack to detect cycles:
```
Checked before creating any blocking relationship
Prevents invalid task states
Maintains data integrity
```

### 3. Debounced Search
300ms debounce prevents excessive provider recalculations:
```
Timer-based debounce in TaskListScreen
Notifies provider only after user stops typing
Improves performance with large task lists
```

### 4. Form Draft Persistence
Auto-saving draft inputs during form interactions:
```
Draft saved on text changes and navigation
Restored if form reopened without submission
Prevents data loss from accidental navigation
```

### 5. Loading UX
2-second artificial delay with visual feedback:
```
Disabled submit button during operation
Loading spinner overlay
Prevents double-submission
Provides perceived system responsiveness
```

## Dependencies

### Production
- `flutter_riverpod`: Reactive state management
- `hive` & `hive_flutter`: Local NoSQL database
- `freezed_annotation`: Code generation for immutable models
- `path_provider`: Platform-agnostic file access
- `uuid`: Unique ID generation

### Development
- `hive_generator`: Hive adapter code generation
- `freezed`: Immutable class generation
- `build_runner`: Code generation orchestration

## Usage

### Installation & Setup

1. **Build generated files**:
   ```bash
   flutter pub get
   flutter pub run build_runner build
   ```

2. **Run the app**:
   ```bash
   flutter run
   ```

### Creating a Task

1. Tap the FAB (+) button
2. Enter title (3-100 chars) and optional description
3. Tap "Create Task"
4. 2-second loading delay simulates server operation

### Blocking a Task

1. Tap the menu on any task
2. Select "Mark as Blocked"
3. Choose a task that blocks it
4. Task becomes visually distinct and disabled

### Searching & Filtering

1. Use search box to query title/description
2. Filter by status using chips (All, Pending, Completed, Blocked)
3. Filters combine: search AND status

## AI Patterns Used

### Freezed for Type-Safe Models
```dart
@freezed
class Task with _$Task {
  const factory Task({...}) = _Task;
}
// Generates: copyWith, equality, toString, fromJson
```

### Riverpod Computed Providers
```dart
final filteredTasksProvider = Provider((ref) {
  final tasks = ref.watch(tasksProvider);
  final search = ref.watch(taskSearchProvider);
  return tasks.whenData((list) => 
    list.where((t) => t.title.contains(search)).toList()
  );
});
// Automatically recalculates when dependencies change
```

### HiveAdapter Automatic Serialization
```dart
@HiveType(typeId: 0)
class Task {
  @HiveField(0) final String id;
  // Automatically generates serialization code
}
```

## Performance Considerations

- **Lazy Evaluation**: Tasks loaded only when screen visible
- **Search Debouncing**: Prevents excessive filtering calculations
- **Immutable State**: Enables efficient change detection
- **Local Storage**: No network latency, instant operations
- **Memory Efficient**: Hive stores data incrementally

## Extensibility

The architecture easily supports:
- **Backend Sync**: Replace HiveService with HTTP client
- **Cloud Storage**: Add Firebase/Supabase providers
- **Real-time Collaboration**: WebSocket provider
- **Advanced Filtering**: New filter providers
- **Notifications**: Add notification service
- **Analytics**: Riverpod observers for tracking

## Troubleshooting

**Build Issues**:
```bash
flutter pub get
flutter clean
flutter pub run build_runner clean
flutter pub run build_runner build
flutter run
```

**Hive Data Corruption**:
```dart
// In HiveService.init()
await Hive.deleteBoxFromDisk('tasks');
// Will reset to empty on next run
```

**Freezed Not Generating**:
```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

## Future Enhancements

- Recurring tasks
- Task priorities and estimated time
- Calendar integration
- Team collaboration
- Cloud backup
- Offline-first sync
- Task analytics dashboard
