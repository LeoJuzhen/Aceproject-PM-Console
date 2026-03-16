# Source Encoding Guidelines

## Required encoding

All source files in this project should be saved as:

- `UTF-8`
- preferably `UTF-8 without BOM`

This is especially important for files containing Chinese text, including:

- `.ts`
- `.tsx`
- `.js`
- `.jsx`
- `.html`
- `.md`
- `.json`

## Why

The frontend build toolchain reads source files as UTF-8.
If a file is saved in GBK/ANSI or another local encoding, Chinese text may appear normal in some editors but become garbled after bundling.

## Recommended editor settings

### VS Code

- Set file encoding to `UTF-8`
- When reopening legacy files, use `Reopen with Encoding`
- If a file was edited in a non-UTF-8 encoding, use `Save with Encoding` -> `UTF-8`

## Team rule

Before committing files with Chinese text:

- ensure the file is saved as UTF-8
- rebuild the frontend if UI text changed
- check that bundled output no longer contains garbled characters

## Quick verification

After changing Chinese UI copy:

1. run `npm run build` in `frontend`
2. open the app or preview build
3. confirm Chinese text displays correctly in the browser
