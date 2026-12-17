# Recovery checkpoint before accounting responsive work

Tag: `checkpoint-before-accounting-responsive-v1` (annotated, do not move or delete).
Work branch: `feature/accounting-responsive`.

This checkpoint preserves the existing source state, including the current storefront. It does not certify that accounting builds/tests pass and is not a financial database backup. Generated build outputs, local secrets, and databases are not in this checkpoint.

## Recover without discarding current work

1. Fetch the checkpoint: `git fetch origin --tags`.
2. Verify: `git show --no-patch checkpoint-before-accounting-responsive-v1`.
3. Create a separate recovery directory from it, rather than resetting or cleaning the current working tree:
   `git worktree add -b recovery/accounting-responsive-v1 ../accounting-recovery-v1 checkpoint-before-accounting-responsive-v1`
4. Check/build/test the recovered code before use. Do not overwrite the original work directory or database.

Before merging responsive changes, review the PR and CI results. To undo already-published changes, use a reviewed revert commit/PR; do not force-push or rewrite shared main history. Reverting code does not automatically revert database migrations or restore financial data. Take a separate verified backup before changing a real database.
