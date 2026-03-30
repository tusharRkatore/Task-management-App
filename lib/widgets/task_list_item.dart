import 'package:flutter/material.dart';
import 'package:task_management/models/task.dart';

class TaskListItem extends StatelessWidget {
  final Task task;
  final VoidCallback onTap;
  final VoidCallback onStatusToggle;
  final VoidCallback onDelete;
  final VoidCallback onBlock;

  const TaskListItem({
    Key? key,
    required this.task,
    required this.onTap,
    required this.onStatusToggle,
    required this.onDelete,
    required this.onBlock,
  }) : super(key: key);

  Color _getStatusColor() {
    switch (task.status) {
      case TaskStatus.completed:
        return Colors.green[50]!;
      case TaskStatus.blocked:
        return Colors.red[50]!;
      default:
        return Colors.white;
    }
  }

  Color _getStatusBorderColor() {
    switch (task.status) {
      case TaskStatus.completed:
        return Colors.green[300]!;
      case TaskStatus.blocked:
        return Colors.red[300]!;
      default:
        return Colors.grey[300]!;
    }
  }

  @override
  Widget build(BuildContext context) {
    final isBlocked = task.status == TaskStatus.blocked;
    final isCompleted = task.status == TaskStatus.completed;

    return Card(
      margin: const EdgeInsets.symmetric(vertical: 8, horizontal: 0),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: _getStatusBorderColor(), width: 1.5),
      ),
      color: _getStatusColor(),
      child: InkWell(
        onTap: isBlocked ? null : onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Checkbox(
                    value: isCompleted,
                    onChanged: isBlocked ? null : (_) => onStatusToggle(),
                    activeColor: Colors.green[600],
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          task.title,
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            decoration:
                                isCompleted ? TextDecoration.lineThrough : null,
                            color: isBlocked
                                ? Colors.grey[600]
                                : Colors.grey[900],
                          ),
                        ),
                        if (isBlocked) ...[
                          const SizedBox(height: 8),
                          Text(
                            'Blocked by ${task.blockedBy.length} task${task.blockedBy.length > 1 ? 's' : ''}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.red[600],
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  PopupMenuButton<String>(
                    onSelected: (value) {
                      if (value == 'edit') {
                        onTap();
                      } else if (value == 'delete') {
                        onDelete();
                      } else if (value == 'block') {
                        onBlock();
                      }
                    },
                    itemBuilder: (BuildContext context) => [
                      const PopupMenuItem(
                        value: 'edit',
                        child: Text('Edit'),
                      ),
                      if (!isBlocked)
                        const PopupMenuItem(
                          value: 'block',
                          child: Text('Mark as Blocked'),
                        ),
                      const PopupMenuItem(
                        value: 'delete',
                        child: Text('Delete'),
                      ),
                    ],
                  ),
                ],
              ),
              if (task.description.isNotEmpty) ...[
                const SizedBox(height: 12),
                Text(
                  task.description,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 14,
                    color: isBlocked ? Colors.grey[600] : Colors.grey[700],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
