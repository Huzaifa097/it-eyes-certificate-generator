# Security policy

Security fixes are applied to the current main branch. Use the repository's GitHub **Security → Report a vulnerability** form when private vulnerability reporting is enabled. If the form is unavailable, use a private contact method listed by the repository maintainer. Keep vulnerability details, issuer keys, working verification links, and student records out of public issues.

Include affected revision, impact, reproduction steps using fictional data, and any mitigation you know. Coordinate disclosure with maintainers.

The application keeps drafts, student lists and assets in browser memory. Issuance transmits a random verification token and certificate ID over HTTPS. The server keeps the ID and token hash. Public lookups need the full token and return the ID alone. Verification tokens are bearer links. Restrict access to certificates with live codes, protect database backups, and manage issuer keys using the [deployment guidance](docs/DEPLOYMENT.md).
