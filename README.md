# Team Invites Service (`spec-bench-fixture`)

A small, self-contained TypeScript/Node service for managing organization team invitations.

This repository is the public fixture used to evaluate pull-request review workflows (including [FaberSEP Spec](https://github.com/fabersep/spec)). `main` holds the clean baseline application, its feature specification (`docs/features/01-team-invites/`), governance rules (`AGENTS.md`), and passing tests. Each `pr/*` branch adds a single realistic pull-request commit on top of `main`.

## Running tests

Requires Node.js 22.6+ (native TypeScript type stripping, zero dependencies):

```bash
npm test
```

## License

Apache-2.0
