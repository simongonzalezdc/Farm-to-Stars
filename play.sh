#!/usr/bin/env bash
# play.sh — Farm-to-Stars launcher: one line that fetches, installs, builds and serves the game.
#
#   curl -fsSL https://raw.githubusercontent.com/simongonzalezdc/Farm-to-Stars/main/play.sh | bash
#
# Needs Node.js (20.19+ or 22.12+; 24 recommended) and the npm that ships with it — nothing else.
# No clone, no install, no build by hand. The launcher asks once which game to play (default: web,
# the installable PWA; or pivot, the React game at the repository root), keeps one copy of the
# repository under ${XDG_DATA_HOME:-~/.local/share}/farm-to-stars, builds it there, serves the
# build on http://localhost:4173 and opens the browser. Ctrl+C stops it. Run the same line again
# to play the latest main; it skips the build when that commit is already built.
# From a checkout, ./play.sh takes the same options.
set -euo pipefail
export npm_config_update_notifier=false   # keep the output to the game's own lines

REPO_URL="${FTS_GIT_URL:-https://github.com/simongonzalezdc/Farm-to-Stars.git}"
REF="main"
GAME="${FTS_GAME:-}"
PORT=4173
DO_OPEN=1
REBUILD=0
SERVER_PID=""

say() { printf '→ %s\n' "$*"; }
die() { printf 'play.sh: %s\n' "$*" >&2; exit 1; }
usage() {
  cat <<'EOF'
usage: play.sh [--game web|pivot] [--ref <ref>] [--port <n>] [--no-open] [--rebuild] [--help]

  --game web|pivot   which game to play: web (the installable PWA; default) or pivot
                     (the React game at the repository root). Skips the question.
  --ref <ref>        branch, tag or commit to play (default: main, fetched fresh each run)
  --port <n>         port to serve on (default: 4173)
  --no-open          print the play URL without opening a browser
  --rebuild          install and build again even if this commit is already built
  --help             this text

Environment: XDG_DATA_HOME (default ~/.local/share) picks where the copy lives.
             FTS_GAME=web|pivot answers the question without asking (same as --game).
             FTS_GIT_URL overrides the repository URL (for example a mirror).
EOF
}

need_val() { [ "$2" -ge 2 ] 2>/dev/null || die "$1 needs a value"; }
while [ $# -gt 0 ]; do
  case "$1" in
    --game)    need_val "$1" $#; GAME="$2"; shift 2 ;;
    --game=*)  GAME="${1#--game=}"; shift ;;
    --ref)     need_val "$1" $#; REF="$2"; shift 2 ;;
    --ref=*)   REF="${1#--ref=}"; shift ;;
    --port)    need_val "$1" $#; PORT="$2"; shift 2 ;;
    --port=*)  PORT="${1#--port=}"; shift ;;
    --no-open) DO_OPEN=0; shift ;;
    --rebuild) REBUILD=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *)         usage >&2; die "unknown option: $1" ;;
  esac
done

lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -d '[:space:]'; }
GAME="$(lower "$GAME")"
if [ -z "$GAME" ]; then
  answer=""
  question="Which game do you want to play? [web/pivot] (default: web): "
  if [ -t 0 ]; then
    printf '%s' "$question" >&2
    read -r answer || true
  elif exec 3</dev/tty 2>/dev/null; then      # piped form: stdin carries this script, ask the terminal
    printf '%s' "$question" > /dev/tty          # (read -p shows nothing when it reads from a fd other than stdin)
    read -r -t 120 -u 3 answer || true
    exec 3<&-
  fi
  GAME="$(lower "$answer")"
  [ -n "$GAME" ] || GAME="web"
fi
case "$GAME" in
  web)   GAME_DIR="web"; NPM_FLAG="--legacy-peer-deps" ;;
  pivot) GAME_DIR="";    NPM_FLAG="" ;;
  *)     die "unknown game '$GAME': use web or pivot" ;;
esac
case "$REF" in ''|*[!A-Za-z0-9._/-]*) die "--ref must be a branch, tag or commit" ;; esac
case "$PORT" in ''|*[!0-9]*) die "--port must be a number" ;; esac
[ "$PORT" -ge 1 ] && [ "$PORT" -le 65535 ] || die "--port must be between 1 and 65535"
: "${HOME:?play.sh needs HOME set}"

command -v git >/dev/null 2>&1 || die "git is not installed; install it and run the line again."
command -v node >/dev/null 2>&1 || die "Node.js is not installed. Install Node.js 24 (https://nodejs.org) and run the line again."
command -v npm >/dev/null 2>&1 || die "npm is not on PATH; it ships with Node.js."
node -e 'const [M,m]=process.versions.node.split(".").map(Number);process.exit((M===20&&m>=19)||(M===22&&m>=12)||M>22?0:1)' 2>/dev/null \
  || die "Node.js $(node -p 'process.versions.node') is too old: Farm-to-Stars needs 20.19+ or 22.12+ (24 recommended)."
if ! node -e 'const s=require("net").createServer();s.once("error",()=>process.exit(1));s.listen(+process.argv[1],"127.0.0.1",()=>s.close(()=>process.exit(0)))' "$PORT" 2>/dev/null; then
  die "port $PORT is already in use. Is the game already running at http://localhost:$PORT/ ? If not, pass --port <n>."
fi

STORE="${XDG_DATA_HOME:-$HOME/.local/share}/farm-to-stars"
REPO="$STORE/repo"
mkdir -p "$STORE"
if [ ! -d "$REPO/.git" ]; then
  say "First run: keeping one copy of Farm-to-Stars in $REPO"
  git -c init.defaultBranch=main init --quiet "$REPO"
  git -C "$REPO" remote add origin "$REPO_URL"
fi
say "Fetching $REF"
git -C "$REPO" fetch --quiet --depth 1 origin "$REF" \
  || die "could not fetch '$REF' from $REPO_URL (it must be a branch, tag or commit on that repository)."
git -C "$REPO" checkout --quiet --detach FETCH_HEAD \
  || die "the copy in $REPO has local changes and cannot move to '$REF'. Move them aside (or delete that folder) and run again."
SHA="$(git -C "$REPO" rev-parse HEAD)"
say "Playing $GAME at ${SHA:0:8}"

if [ -n "$GAME_DIR" ]; then DIR="$REPO/$GAME_DIR"; else DIR="$REPO"; fi
STAMP="$STORE/built-$GAME"
if [ "$REBUILD" -eq 0 ] && [ "$(cat "$STAMP" 2>/dev/null || true)" = "$SHA" ] && [ -f "$DIR/dist/index.html" ]; then
  say "$GAME is already built at ${SHA:0:8}; use --rebuild to build it again"
else
  say "Installing $GAME dependencies (npm ci${NPM_FLAG:+ $NPM_FLAG})"
  (cd "$DIR" && npm ci --no-audit --no-fund $NPM_FLAG) || die "npm ci failed for $GAME (see above)."
  say "Building $GAME (npm run build)"
  (cd "$DIR" && npm run build) || die "npm run build failed for $GAME (see above)."
  if [ "$GAME" = web ]; then
    say "web/ still needs --legacy-peer-deps: eslint-plugin-react-hooks 4.6 declares eslint 8 or older, web/ uses eslint 10"
  fi
  printf '%s\n' "$SHA" > "$STAMP"
fi
VITE="$DIR/node_modules/.bin/vite"
[ -x "$VITE" ] || die "$VITE is missing; run again with --rebuild."

open_url() {
  case "$(uname -s)" in
    Darwin) open "$1" >/dev/null 2>&1 || true ;;
    Linux)  if [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] && command -v xdg-open >/dev/null 2>&1; then
              xdg-open "$1" >/dev/null 2>&1 || true
            else echo "  (no desktop session found: open the Play URL in your browser)"; fi ;;
    *)      echo "  (open the Play URL in your browser)" ;;
  esac
}
# invoked by the trap set before the server starts
# shellcheck disable=SC2329
stop_server() {
  trap '' INT TERM HUP
  set +e
  if [ -n "$SERVER_PID" ]; then kill -TERM "$SERVER_PID" 2>/dev/null; wait "$SERVER_PID" 2>/dev/null; fi
  echo; echo "Stopped."
  exit 0
}

URL="http://localhost:$PORT/"
echo
echo "  Play: $URL"
echo "  Stop: Ctrl+C"
if [ "$DO_OPEN" -eq 1 ]; then open_url "$URL"; else echo "  (--no-open: open the Play URL in your browser)"; fi
echo
cd "$DIR"
trap 'stop_server' INT TERM HUP
"$VITE" preview --host 127.0.0.1 --port "$PORT" --strictPort &
SERVER_PID=$!
wait "$SERVER_PID" && rc=0 || rc=$?
SERVER_PID=""
trap - INT TERM HUP
echo "Server exited (exit $rc)."
exit "$rc"
