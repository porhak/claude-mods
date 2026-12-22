#!/usr/bin/env bash
# Checks every mod and the starter template. Run it from anywhere:
#   bash scripts/check.sh
set -u
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1 # Git Bash on Windows: leave paths alone
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT

check_one() {
  local dir=$1 name fail=0
  name=$(basename "$dir")
  grep -q "\"name\": \"$name\"" "$dir/.claude-plugin/plugin.json" ||
    { echo "plugin.json: the name must be \"$name\", like its folder"; fail=1; }
  [ -f "$dir/README.md" ] || { echo "README.md is missing"; fail=1; }
  if [ "${dir%%/*}" = mods ]; then
    [ -f "$dir/CHANGELOG.md" ] || { echo "CHANGELOG.md is missing"; fail=1; }
    grep -q "\"source\": \"./$dir\"" .claude-plugin/marketplace.json ||
      { echo "not listed in .claude-plugin/marketplace.json"; fail=1; }
  fi
  claude plugin validate "$dir" || fail=1
  claude plugin test "$dir" || fail=1
  return $fail
}

dirs=()
for dir in mods/*/ templates/*/; do [ -d "$dir" ] && dirs+=("${dir%/}"); done

pids=()
for i in "${!dirs[@]}"; do
  check_one "${dirs[$i]}" >"$out/$i" 2>&1 &
  pids+=($!)
done

failed=0
if claude plugin validate . >"$out/market" 2>&1; then
  echo "ok    marketplace"
else
  echo "FAIL  marketplace"; cat "$out/market"; failed=1
fi
for i in "${!dirs[@]}"; do
  if wait "${pids[$i]}"; then
    echo "ok    ${dirs[$i]}"
  else
    echo "FAIL  ${dirs[$i]}"; cat "$out/$i"; failed=1
  fi
done
exit $failed
