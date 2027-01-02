# Root (`dsh-runtime-env`) — Screenshot Storyboard

1. **Profile Inheritance Overview**: Side-by-side view of `base` (`user`) and `acme-dev` (`workspace`, inheriting `base`) showing merged `vars`, `secretRefs`, `proxy`, and `pathPrepend`.
2. **Per-Key Provenance (`root_explain`)**: Output of `root_explain` on `NODE_ENV` (override trace) and `AWS_SECRET_ACCESS_KEY` (denied via `AWS_*` without exposing value).
3. **Secret Screening Guardrail**: Attempt to store a secret-like token in `vars` rejected with `secret_in_vars`, prompting use of `secretRefs`.
4. **Trust Ceiling Enforcement**: `root_resolve` enforcing the `agent` visibility ceiling (`layer_forbidden` when attempting to read above ceiling).
