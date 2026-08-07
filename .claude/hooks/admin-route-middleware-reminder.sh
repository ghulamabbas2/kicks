#!/usr/bin/env bash
# Reminds us to gate admin routes with the role middleware. There is no single admin
# routes file — admin (create/update/delete) endpoints live alongside their resource
# (e.g. server/src/routes/product-routes.ts), so we detect admin routes by CONTENT
# rather than by a fixed path.
#
# The settings.json matcher already limits this hook to edit tools. Here we:
#   1. only look at route files under server/src/routes/
#   2. only fire when the file declares mutating routes (POST/PATCH/PUT/DELETE), which
#      are the ones that must be admin-gated
#   3. warn louder when such a file has no requireAdmin attached at all
input=$(cat)
file_path=$(printf '%s' "$input" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -n1 | sed 's/.*"file_path"[[:space:]]*:[[:space:]]*"//; s/"$//')

# Only consider Express route files.
case "$file_path" in
  */server/src/routes/*.ts) ;;
  *) exit 0 ;;
esac

# The file has already been written by the time PostToolUse runs.
[ -f "$file_path" ] || exit 0
contents=$(cat "$file_path")

# Does this file declare any mutating (write) routes? Those are what need gating.
if ! printf '%s' "$contents" | grep -Eq '\.(post|put|patch|delete)\('; then
  exit 0
fi

# Only fire on files that actually signal an admin route — either the middleware is
# already wired, or "admin" is mentioned (a new admin endpoint in progress). This keeps
# the reminder off ordinary customer route files (cart, orders, auth).
if ! printf '%s' "$contents" | grep -Eqi 'requireadmin|admin'; then
  exit 0
fi

route_file=$(basename "$file_path")
if printf '%s' "$contents" | grep -q 'requireAdmin'; then
  msg="Reminder: $route_file declares write routes and uses requireAdmin — confirm the role middleware is attached to EVERY admin route (after requireAuth), not just some."
else
  msg="Reminder: $route_file declares write routes but no requireAdmin was found. If any of these are admin-only, gate them with requireAuth + requireAdmin (see docs/admin.md)."
fi

# Emit structured JSON so the reminder is actually surfaced:
#   - systemMessage  → shown to the user in the conversation
#   - additionalContext → fed back to Claude so it can act on it
# (Plain stdout from an exit-0 PostToolUse hook only shows in the Ctrl-R transcript.)
# Escape backslashes and double quotes for valid JSON.
escaped=$(printf '%s' "$msg" | sed 's/\\/\\\\/g; s/"/\\"/g')
printf '{"systemMessage":"%s","hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"%s"}}\n' "$escaped" "$escaped"

exit 0
