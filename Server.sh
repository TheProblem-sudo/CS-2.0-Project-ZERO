#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

REPO_ZIP="https://codeload.github.com/TheProblem-sudo/CS-2.0-Project-ZERO/zip/refs/heads/main"
RAW_BASE="https://raw.githubusercontent.com/TheProblem-sudo/CS-2.0-Project-ZERO/main/CS2.0"
MANIFEST_URL="$RAW_BASE/version.json"
INSTALL_ROOT="$HOME/.project-zero-server"
VERSIONS_ROOT="$INSTALL_ROOT/versions"
ACTIVE_FILE="$INSTALL_ROOT/active-version.txt"
TMP_ROOT=""

header() {
  clear 2>/dev/null || true
  printf '\n==============================================\n'
  printf '          PROJECT ZERO SERVER\n'
  printf '        Android / Termux launcher\n'
  printf '==============================================\n\n'
}

cleanup() {
  if [[ -n "${TMP_ROOT:-}" && -d "$TMP_ROOT" ]]; then rm -rf "$TMP_ROOT"; fi
}
trap cleanup EXIT

fail() {
  printf '\nERROR: %s\n' "$1" >&2
  exit 1
}

version_gt() {
  node -e 'const a=process.argv[1].split(".").map(Number),b=process.argv[2].split(".").map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){const x=a[i]||0,y=b[i]||0;if(x!==y)process.exit(x>y?0:1)}process.exit(1)' "$1" "$2"
}

install_version() {
  local version="$1"
  local target="$VERSIONS_ROOT/$version"
  local zip="$TMP_ROOT/project-zero.zip"
  local extract="$TMP_ROOT/extracted"
  mkdir -p "$extract" "$VERSIONS_ROOT"

  printf '\nDownloading PROJECT ZERO v%s...\n' "$version"
  curl -fL --retry 2 --connect-timeout 20 "$REPO_ZIP" -o "$zip" || fail "Could not download the game archive."
  printf 'Extracting game files...\n'
  unzip -q "$zip" -d "$extract" || fail "The downloaded archive could not be extracted."

  local server_file
  server_file="$(find "$extract" -type f -path '*/CS2.0/Serwer/server.js' -print -quit)"
  [[ -n "$server_file" ]] || fail "The archive does not contain CS2.0/Serwer/server.js."
  local game_root
  game_root="$(dirname "$(dirname "$server_file")")"

  local old_config=""
  if [[ -f "$ACTIVE_FILE" ]]; then
    local old_version
    old_version="$(tr -d '\r\n' < "$ACTIVE_FILE")"
    old_config="$VERSIONS_ROOT/$old_version/Serwer/config.json"
  fi

  rm -rf "$target"
  mkdir -p "$target"
  cp -a "$game_root/." "$target/"
  if [[ -n "$old_config" && -f "$old_config" && -f "$target/Serwer/config.json" ]]; then
    cp "$old_config" "$target/Serwer/config.json"
  fi

  printf '%s\n' "$version" > "$ACTIVE_FILE"
  printf 'PROJECT ZERO v%s installed.\n' "$version"
}

header
mkdir -p "$INSTALL_ROOT" "$VERSIONS_ROOT"

if ! command -v pkg >/dev/null 2>&1; then
  fail "This script must be run inside Termux."
fi

printf 'Checking required packages...\n'
pkg update -y
pkg install -y curl unzip
if ! command -v node >/dev/null 2>&1; then
  printf '\nNode.js is missing. Installing it in Termux...\n'
  pkg install -y nodejs-lts || pkg install -y nodejs
fi
command -v node >/dev/null 2>&1 || fail "Node.js could not be installed."
command -v curl >/dev/null 2>&1 || fail "curl could not be installed."
command -v unzip >/dev/null 2>&1 || fail "unzip could not be installed."

installed_version=""
if [[ -f "$ACTIVE_FILE" ]]; then installed_version="$(tr -d '\r\n' < "$ACTIVE_FILE")"; fi
active_game="$VERSIONS_ROOT/$installed_version"
has_installed=false
if [[ -n "$installed_version" && -f "$active_game/Serwer/server.js" ]]; then has_installed=true; fi

TMP_ROOT="$(mktemp -d "$INSTALL_ROOT/tmp.XXXXXX")"
printf '\nChecking for PROJECT ZERO updates...\n'
manifest_file="$TMP_ROOT/version.json"
remote_version=""
manifest_ok=false
if curl -fsSL --connect-timeout 15 "$MANIFEST_URL" -o "$manifest_file"; then
  if node -e 'const m=require(process.argv[1]);if(!m.version||!m.downloadUrl)process.exit(1)' "$manifest_file"; then
    remote_version="$(node -p 'require(process.argv[1]).version' "$manifest_file")"
    manifest_ok=true
  fi
fi

if [[ "$manifest_ok" == true ]]; then
  if [[ "$has_installed" == false ]]; then
    printf 'No installed server found. First installation is required.\n'
    install_version "$remote_version"
  elif version_gt "$remote_version" "$installed_version"; then
    printf '\nUPDATE FOUND: v%s -> v%s\n' "$installed_version" "$remote_version"
    notes="$(node -p 'require(process.argv[1]).releaseNotes || ""' "$manifest_file")"
    [[ -z "$notes" ]] || printf '%s\n' "$notes"
    read -r -p 'Install this update now? (T/N): ' answer
    case "$answer" in
      [Tt]|[Tt][Aa][Kk]|[Yy]|[Yy][Ee][Ss]) install_version "$remote_version" ;;
      *) printf 'Update skipped. Starting existing version v%s.\n' "$installed_version" ;;
    esac
  else
    printf 'PROJECT ZERO is up to date (v%s).\n' "$installed_version"
  fi
else
  if [[ "$has_installed" == false ]]; then
    fail "Could not read the online version manifest and no installed version is available."
  fi
  printf 'Update check failed. Starting installed version v%s.\n' "$installed_version"
fi

active_version="$(tr -d '\r\n' < "$ACTIVE_FILE")"
server_script="$VERSIONS_ROOT/$active_version/Serwer/server.js"
[[ -f "$server_script" ]] || fail "Server files for version $active_version are missing."

printf '\nStarting PROJECT ZERO v%s...\n' "$active_version"
printf 'Keep Termux open while people are playing.\n'
printf 'Connect players to the phone IP shown below, on the same Wi-Fi.\n\n'
cd "$VERSIONS_ROOT/$active_version"
rm -rf "$TMP_ROOT"
TMP_ROOT=""
trap - EXIT
exec node "$server_script"
