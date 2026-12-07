# Dependency audit

Ran `npm audit` in `Backend`. It reported 18 moderate advisories, including transitive `glob` and `minimatch` issues in the Jest test-tool dependency tree.

- `glob` (moderate): vulnerable versions can perform excessive filesystem work on crafted patterns and may mishandle cancellation or ignore patterns.
- `minimatch` (moderate): vulnerable versions can spend excessive time processing crafted patterns; an escaping issue can also produce patterns that do not match the intended literal input.

Ran `npm audit fix`; it made no compatible updates. npm reports that the available automatic fix requires `npm audit fix --force`, which would downgrade Jest to 30.4.2 outside the version range currently declared in `package.json`. I did not force that change to avoid an unreviewed test-runner downgrade. Re-running `npm audit` still reports 18 moderate advisories and no high or critical advisories.

These are indirect dependencies of the test tooling, not packages used by the API request handlers. Keep the Jest/glob dependency tree updated and review the Jest downgrade before applying it.
