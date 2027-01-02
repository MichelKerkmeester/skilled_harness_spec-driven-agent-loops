#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────
# COMPONENT: BOTS CLOUD SETUP
# ───────────────────────────────────────────────────────────────
# Gives a fresh copy of this repository on the server the packages, git
# hooks, plugins and extensions a checkout on the Mac has.
#
# `bots cloud start` runs it in the agents container, in the new copy and
# before the session begins. A part that fails is named, the other parts
# still run, and the exit code is 1.
#
# Usage: bash .skilled/.bots/cloud-setup.sh

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

BUN_VERSION=1.3.9
BUN_INTEGRITY='sha512-v5hkh1us7sMNjfimWE70flYbD5I1/qWQaqmJ45q2qk5H/7muQVa478LSVRSFyGTBUBog2LsPQnfIRdjyWJRY+A=='
MARKETPLACE_REPO=karanb192/claude-code-mods
MARKETPLACE_COMMIT=fb1f9c085c807d548f198fab2ada3a9585ac7e17
CODE_MODE=.skilled/skills/mcp-code-mode/mcp-server
failed=0

part() {
    local name="$1" started=$SECONDS
    shift
    # A child shell keeps errexit on, which a function called in a condition loses.
    set +e
    ( set -e; "$@" )
    local code=$?
    set -e
    if [ "$code" -eq 0 ]; then
        echo "ok $name ($((SECONDS - started))s)"
    else
        echo "FAILED $name"
        failed=1
    fi
}

# The home folder is shared by all jobs, so jobs that start together take turns there.
home_tools() {
    mkdir -p "$HOME/.local" "$HOME/.codex" "$HOME/.pi/agent"
    exec 9>"$HOME/.bots-cloud-setup.lock"
    # Gives up well before the time limit of the whole setup, so a job that waited too long names this part.
    flock -w 240 9
    home_tools_locked 9>&-
}

# Runs without the lock handle, so nothing it leaves running can hold the lock.
home_tools_locked() {
    if [ "$(bun --version 2>/dev/null)" != "$BUN_VERSION" ]; then
        # The install runs only when the integrity npm reports for this exact
        # version matches the value fixed above, so a substituted package is
        # refused instead of installed.
        local reported
        reported="$(npm view "bun@$BUN_VERSION" dist.integrity 2>/dev/null | tr -d '[:space:]' || true)"
        if [ "$reported" != "$BUN_INTEGRITY" ]; then
            echo "refusing the bun install: npm reports '$reported' for bun@$BUN_VERSION but this script fixes '$BUN_INTEGRITY'." >&2
            return 1
        fi
        npm install -g --no-audit --no-fund --prefix "$HOME/.local" "bun@$BUN_VERSION"
    fi
    # The marketplace is pinned to one commit, because a source that moves
    # would change what every job installs. The commit is checked out into
    # the shared home and the marketplace is added from that folder.
    local marketplace_dir="$HOME/.bots-cloud-marketplace/claude-code-mods"
    if [ "$(git -C "$marketplace_dir" rev-parse HEAD 2>/dev/null)" != "$MARKETPLACE_COMMIT" ]; then
        rm -rf "$marketplace_dir"
        mkdir -p "$(dirname "$marketplace_dir")"
        git clone --quiet "https://github.com/$MARKETPLACE_REPO" "$marketplace_dir"
        git -C "$marketplace_dir" checkout --quiet "$MARKETPLACE_COMMIT"
    fi
    local marketplaces
    marketplaces="$(claude plugin marketplace list 2>/dev/null || true)"
    if [[ $marketplaces != *"$marketplace_dir"* ]]; then
        claude plugin marketplace remove claude-code-mods > /dev/null 2>&1 || true
        claude plugin marketplace add "$marketplace_dir"
    fi
    claude plugin install cache-tax@claude-code-mods --scope project
    # Codex and Pi skip the settings and extensions of a folder they do not trust.
    if ! grep -qsF "[projects.\"$PWD\"]" "$HOME/.codex/config.toml"; then
        printf '\n[projects."%s"]\ntrust_level = "trusted"\n' "$PWD" >> "$HOME/.codex/config.toml"
    fi
    node -e '
        const fs = require("node:fs");
        const file = `${process.env.HOME}/.pi/agent/trust.json`;
        const trust = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
        trust[process.cwd()] = true;
        fs.writeFileSync(`${file}.new`, `${JSON.stringify(trust, null, 2)}\n`);
        fs.renameSync(`${file}.new`, file);
    '
}

packages() {
    bash .skilled/skills/sk-git/scripts/worktree-naming.sh provision "$PWD"
}

git_hooks() {
    bash .skilled/scripts/install-git-hooks.sh > /dev/null
}

pi_extensions() {
    pi update --extensions --approve
}

code_mode() {
    cd "$CODE_MODE"
    npm ci --no-audit --no-fund
    npm run build
}

part "bun, Claude plugin and trust" home_tools
part "git hooks" git_hooks
part "packages" packages
part "Pi extensions" pi_extensions
part "Code Mode server" code_mode
exit "$failed"
