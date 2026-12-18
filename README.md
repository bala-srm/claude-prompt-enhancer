# Prompt Enhancer for Claude Code

A Claude Code mod that adds an **ENHANCE PROMPT** button above the prompt. While it is on, each prompt you type is rewritten into a clearer, better structured one before Claude reads it. The rewrite is told to keep your intent, names, file paths and code exactly as typed.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-enhancer-toggle --marketplace bala-srm/claude-prompt-enhancer
```

Answer `y` to add the marketplace, then press Enter to pick the user scope.

From a shell:

```
claude plugin install prompt-enhancer-toggle --marketplace bala-srm/claude-prompt-enhancer
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `bala-srm/claude-prompt-enhancer`, then Add plugin.

## Use

- The button is always shown above the prompt and reads **ON** or **OFF**. Installed at the user scope, it loads in every new Claude Code session, in every project.
- Off when first installed. Click **ENHANCE PROMPT** above the prompt, or type `/enhance`, to switch it on or off. Your last setting is remembered, so new sessions start the way you left it. Sessions already open keep their own setting.
- While it is on, every prompt of 5 or more words is rewritten with Haiku before it reaches Claude; a "Prompt enhanced" notice shows for 2 seconds.
- Claude receives only the rewrite, not your original wording.
- Skipped: prompts under 5 words and slash commands. If the rewrite fails, your prompt is sent as typed.

Each rewrite is one small Haiku call and counts toward your usage.

## License

MIT
