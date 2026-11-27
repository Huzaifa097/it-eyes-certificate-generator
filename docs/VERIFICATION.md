# Certificate verification

This guide covers how to issue a QR-enabled certificate, check it as a recipient, and troubleshoot verification. For HTTPS, SQLite, backups and operations, see [Deployment and operations](DEPLOYMENT.md).

## For issuers

1. Configure a canonical HTTPS origin in `CERTIFICATE_PUBLIC_ORIGIN`, a durable SQLite database in `CERTIFICATE_DB_PATH`, and a randomly generated 64-character lowercase hexadecimal `ISSUER_KEY`. Local testing can use a loopback HTTP origin such as `http://localhost:3000`.
2. Open **Certificate studio** at that exact origin. Fill in the certificate details, choose a language and template, and optionally import recipients.
3. Enable **QR verification**, enter the issuer key, and download the certificate or batch. The studio registers the IDs before offering the download. Give the key only to staff who may issue certificates.
4. Try a fictional test certificate. Scan the downloaded QR code from another device that can reach the HTTPS origin and compare the result with the printed ID. Keep a test certificate to check database restores.

Leave **QR verification** disabled for offline certificates. They still have printed IDs for your own records. The verification page will need a QR link or its token to find a registered ID.

## For recipients

1. Scan the certificate's QR code or paste the full link into **Verify certificate** on the issuing site. Keep the part of the link after `#`.
2. Check that the browser is on the expected issuer origin.
3. Compare the registered ID shown on the page with the printed ID. Contact the issuer directly to confirm a recipient's name, award details, or a modified or questionable certificate.

The lookup confirms that the issuer registered the printed ID. It does not authenticate certificate artwork or validate the text on the PDF or PNG. Someone who copies a QR code can also copy the ID. The lookup API returns only the ID and never returns student names or award details.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The studio rejects the issuer key | Check the current `ISSUER_KEY` and the exact scheme, host and port in `CERTIFICATE_PUBLIC_ORIGIN`. Reload the process after changing environment variables. |
| Verification is unavailable | Check the reverse proxy, application logs and the server account's permissions on the database and its parent directory. Check whether the persistent mount is connected. Retry after the service recovers. |
| No record matches the link | Verify that the full QR link was copied, that it opens on the issuing host, and that the record has not been revoked. Ask the issuer to check that the correct persistent database is mounted. |
| A QR code works on the issuing computer only | A loopback link targets the device that opens it. Set the public HTTPS origin, restart the service, and issue the certificate again to print a reachable link. |
| The result shows a different ID | Treat the certificate as unconfirmed and contact the issuer. |

## Handling links and records

The part after `#` is a 256-bit random bearer token. Browsers omit it from the page request, then the application submits it to the lookup API over HTTPS. Anyone with the token can look up the registered ID, so keep working links out of public screenshots, support requests and logs. The registry stores the ID and a SHA-256 hash of the token. It stores no certificate images, names, or award details. Keep the origin and database available for the lifetime of issued links.
