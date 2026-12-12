## Instructions for use:

- Install these:

    - Node.js

    - npm

    - Chrome DevTools MCP

- Run these in the terminal:

        npm install @modelcontextprotocol/sdk
        npx chrome-devtools-mcp --autoConnect

- Run this in the terminal to run program:

        node chrome-youtube-filter.mjs

- When prompted in Chrome tab, click "allow" for connecting program to Chrome.

- If you want to confirm that a video's profanity filter is running, check the f12 console for the caption object to be logged in the console.

---

## Future work:

- Check that the current video captions are the same as the captions being worked with (if so, then rerun filter with new captions)

- Implement application shortcut for running program rather than installing all required things for program individual for easier use

- Implement more methods of tracking words spoken to be filtered

---

## AI Assistance Citation:

- https://chatgpt.com/g/g-p-6af3f58b31d48191ae36d808d6c09a3c-profanity-filter-project/project
- https://share.google/aimode/AvuqPNb5mge8EaqCm
- https://share.google/aimode/oIqFT3j5h8v0MCaCb
- https://share.google/aimode/a76FbC1KQvzNZtPUH
- https://share.google/aimode/ecD4mT4QUvYAD5d5J
- https://share.google/aimode/yoGtu5sAsRE75Gcg8
## Version branches

- [1.0.0 — tested baseline (main)](https://github.com/3141benjamindavis/chrome-youtube-filter/tree/main)
- [1.0.1 — word-list expansion](https://github.com/3141benjamindavis/chrome-youtube-filter/tree/1.0.1)
- [1.0.2 — word-list coverage follow-up](https://github.com/3141benjamindavis/chrome-youtube-filter/tree/1.0.2)
- [1.0.3 — heck-family coverage](https://github.com/3141benjamindavis/chrome-youtube-filter/tree/1.0.3)