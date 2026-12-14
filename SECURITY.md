# Security

CabelLocalCode (CLC) runs models on your own machine. It has no cloud backend, no account and no telemetry, so there is no server-side data to protect.

## Threat model

CLC is a desktop application that starts a local HTTP server and connects to a local model runtime (Ollama, LM Studio or any OpenAI-compatible server on the same machine).

- **Local only.** The bundled server listens on `127.0.0.1` and requires a per-installation password stored in the user's profile.
- **No remote code execution surface.** The app does not execute model output. Tools that write files or run commands ask for permission first.
- **Model runtimes are out of scope.** Vulnerabilities in Ollama, LM Studio, vLLM or the downloaded model weights should be reported to those projects.
- **Third-party providers are out of scope.** CLC ships local providers only. If you connect an external server yourself, its security is your responsibility.

## Reporting a security issue

Please do not open a public issue for a vulnerability. Use the repository's [private security advisory](https://github.com/ShroudyS/CabelLocalCode/security/advisories/new) form instead.

Include:

- the CLC version,
- your Windows version,
- what an attacker could do,
- the steps to reproduce the problem.

You will get a reply as soon as the report has been reviewed. Please give us reasonable time to ship a fix before disclosing the issue publicly.
