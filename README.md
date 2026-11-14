# Prompt Enhancer for Claude Code

A Claude Code mod that rewrites each prompt you type into a clearer, more specific one before Claude reads it. It makes the goal explicit, adds the obvious success criteria, fixes typos, and lists real ambiguities as short "Clarify if unsure" notes instead of guessing. Your names, file paths and code are kept exactly as typed, and Claude also receives your original wording alongside the rewrite.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-enhancer --marketplace bala-srm/claude-prompt-enhancer
```

Answer `y` to add the marketplace, then press Enter to pick the user scope.

From a shell:

```
claude plugin install prompt-enhancer --marketplace bala-srm/claude-prompt-enhancer
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `bala-srm/claude-prompt-enhancer`, then Add plugin.

## Use

- On by default. Every prompt of 5 or more words is rewritten with Haiku before it reaches Claude; a "Prompt enhanced" notice shows for 2 seconds.
- `/enhance off` turns it off, `/enhance on` turns it back on, `/enhance` shows the current state. The setting persists across sessions.
- Skipped: prompts under 5 words, slash commands, `!` shell lines, and messages sent while a turn is running. If the rewrite fails, your prompt goes through unchanged.

Each rewrite is one small Haiku call and counts toward your session's cost.

## License

MIT
