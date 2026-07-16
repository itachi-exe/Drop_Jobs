# Roadmap

## Now (MVP — shipped)

- [x] Rule-based scanner + scoring
- [x] REST `POST /api/scan`
- [x] Playground with live highlights
- [x] Marketing site + docs
- [x] Sample requests/responses
- [x] AGENT_CONTEXT handoff

## Next

- [ ] MCP server wrapper so agents call Clipeus as a tool
- [ ] Rate limiting + optional API keys for hosted deploy
- [ ] Rule test suite with golden fixtures per category
- [ ] Streamlined rule authoring CLI (`npm run rule:new`)

## Later

- [ ] Opt-in allow/deny policy hooks (still advise-first by default)
- [ ] Dashboard of recent scans (opt-in, local storage first)
- [ ] Multi-language pattern packs
- [ ] Webhook notifications for `high_risk` when self-hosted

## Non-goals (intentional)

- Replacing human review
- Blocking actions inside Clipeus
- Training classifiers or calling external LLM APIs for detection
