#!/bin/sh
set -eu
cd "$(dirname "$0")"
export GAMES="$PWD/originals"
export VIOLET_AGENT_APP="${VIOLET_AGENT_APP:-/Applications/Violet Agent.app}"
python3 src/native.py
python3 build.py dead-west
