# GitHub Branch Protection

In GitHub open **Settings → Branches → Add branch protection rule** and target `main`.

Recommended settings:
- Require a pull request before merging.
- Require at least one approval (if the team has enough reviewers).
- Require status checks to pass before merging; select the `backend-tests` workflow after its first run.
- Require conversation resolution.
- Block force pushes and branch deletion.

Branch naming: `feature/PROJ-XX-description` and `bugfix/PROJ-XX-description`.

This is a configuration checklist; repository-owner access is required to apply it.
