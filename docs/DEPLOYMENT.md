# Deployment and operations

Run one Next.js Node server per institution or trust boundary. Verification needs a public HTTPS origin, a writable persistent local volume, a strong issuer key and regular database backups. Static exports, ephemeral filesystems, and horizontally scaled servers with independent disks are unsuitable for persistent verification. The unverified editor is usable without setting an issuer key. See [Certificate verification](VERIFICATION.md) for issuer and recipient instructions.

## Install and start

Use a supported Node.js 24 release, npm, a non-root service account and a reverse proxy for TLS. Run the process from the project directory. Set secrets using the process manager or deployment platform.

| Variable | Value |
| --- | --- |
| `ISSUER_KEY` | 32 cryptographically random bytes encoded as 64 lowercase hex characters. Generate with `openssl rand -hex 32`. |
| `CERTIFICATE_PUBLIC_ORIGIN` | Canonical HTTPS origin such as `https://certificates.example.edu`, with no subpath. Serve the issuer and verification page on this origin. |
| `CERTIFICATE_DB_PATH` | Absolute path to a writable database on a local persistent volume, for example `/var/lib/it-eyes/certificates.sqlite`. The app creates the database and schema on first use. |

```sh
npm ci
npm run build
umask 077
npm start -- --hostname 127.0.0.1 --port 3000
```

Example Caddy configuration for a server you manage.

```caddyfile
certificates.example.edu {
    reverse_proxy 127.0.0.1:3000
}
```

Limit input body sizes and apply rate limits to `/api/certificates` and `/api/verify` at the reverse proxy. Cap issuance requests at 32 KiB and verification at 256 bytes. Configure access logs to omit Authorization headers and bodies, and keep analytics and session replay away from both the studio and verification page. Set database and backup permissions so only the service and authorised operators can read them.

## Operation

- **Backups.** Use SQLite's online backup facility or stop the service before copying the database. Restore a backup on an isolated host and verify a known record before relying on it.
- **Retention and revocation.** Decide how long links should remain valid. The operator can revoke a link by deleting its exact ID with a parameterised SQLite statement after taking a backup. There is no revocation UI. An old backup can reintroduce records deleted since that backup was created.
- **Key rotation.** Replace the issuer key in the process secret store and restart. Previously issued links continue working because their lookup hashes are independent of the issuer key.
- **Availability.** Keep the public origin stable for the lifetime of issued certificates. Migrate the database before switching servers. Use a verification URL from a fictional test certificate to confirm restoration.
- **Access.** Give the issuer key only to authorised staff. It grants creation privileges for the whole instance. Use a separate instance and volume for institutions that need distinct administrative boundaries.
- **Verification scope.** The registry confirms only the certificate ID. It cannot detect changes to names or award text on a certificate image or a QR code copied with its printed ID. Use issuer confirmation for high-stakes awards.
