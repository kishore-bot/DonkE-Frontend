# DonkE frontend instructions

Work in this frontend repository only. The sibling DonkE Backend repository is a read-only source of API contracts and implementation context. Never change its code, documentation, configuration, or data as part of frontend work. Record backend requirements in frontend documentation and leave backend implementation to the owner.

Maintain the feature-first layout and update the architecture and source map in the root README when the relevant architecture changes.

Before frontend feature or dependency work, read [the frontend implementation and tooling notes](README.md#how-the-client-works). Use official documentation for the versions in the lockfile and check migration guidance before adopting newer APIs.

When replacing frontend code, check imports from the active entry point and remove superseded modules, fixtures, styles, and lockfiles once nothing uses them. Keep one implementation for each active flow. Use more efficient data structures where they simplify the code or reduce measured or provable work. Document the complexity and test the behavior.

Use maintained packages and supported APIs. Check official documentation and deprecation metadata before adding or upgrading dependencies. Replace deprecated APIs in the code you touch and remove obsolete files or compatibility code once the replacement is verified. Report any remaining deprecations you find.
