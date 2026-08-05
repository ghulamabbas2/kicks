#!/usr/bin/env bash
# Two-condition match: the settings.json matcher already limits this hook to edit
# tools (tool_name), so here we only need the second condition — that the edited
# file_path is the admin routes file — before printing the reminder.
input=$(cat)
file_path=$(printf '%s' "$input" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -n1 | sed 's/.*"file_path"[[:space:]]*:[[:space:]]*"//; s/"$//')

case "$file_path" in
  */server/src/routes/admin.ts)
    echo "Reminder: confirm the admin role middleware is attached to the new route in server/src/routes/admin.ts."
    ;;
esac

exit 0
