# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

The repository currently contains only `README.md` (a title) and a single "Initial commit". There is no source code, build system, test setup, or dependency manifest yet, so there are no build/lint/test commands to document. Update this file as soon as a stack is chosen and scaffolded.

## Intended product (from the owner's brief, in Vietnamese)

A personal work-assistant app that tracks and summarizes, daily:

- Email (including email summaries)
- Facebook notifications
- YouTube videos being watched/studied
- Messages (summarized whenever new ones arrive)

Implications worth keeping in mind when designing it (not yet decided or implemented):

- It aggregates several external sources (Gmail, Facebook, YouTube, messaging), each needing its own auth/OAuth and API limits; keep each source behind a separate connector so they can be added or fail independently.
- Summaries are a separate step from ingestion, producing a daily digest.
- User-facing language is likely Vietnamese; confirm with the owner before hardcoding UI or summary language.

## Repository conventions

- Develop on branch `claude/admiring-archimedes-glf6zw`; do not open a PR unless asked.
