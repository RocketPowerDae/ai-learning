#!/bin/sh
# Starts AI Learning with in-app ChatGPT Plus chat. Keep this window open while you study.
cd "$(dirname "$0")" || exit 1
exec python3 plus-chat/plus_chat.py
