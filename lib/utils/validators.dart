class TaskValidator {
  static String? validateTitle(String? value) {
    if (value == null || value.isEmpty) {
      return 'Title is required';
    }
    if (value.length < 3) {
      return 'Title must be at least 3 characters';
    }
    if (value.length > 100) {
      return 'Title must not exceed 100 characters';
    }
    return null;
  }

  static String? validateDescription(String? value) {
    if (value != null && value.length > 500) {
      return 'Description must not exceed 500 characters';
    }
    return null;
  }

  static bool hasCircularDependency(
    String taskId,
    List<String> blockedByIds,
    Map<String, List<String>> allBlockedBy,
  ) {
    final visited = <String>{};
    final recursionStack = <String>{};

    bool hasCycle(String id) {
      if (visited.contains(id)) return false;
      if (recursionStack.contains(id)) return true;

      visited.add(id);
      recursionStack.add(id);

      final blockers = allBlockedBy[id] ?? [];
      for (final blocker in blockers) {
        if (hasCycle(blocker)) return true;
      }

      recursionStack.remove(id);
      return false;
    }

    return hasCycle(taskId);
  }
}
