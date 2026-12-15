#!/usr/bin/env bash
# Prépare keystore/release.p12 pour signer l'APK.
# La clé vient du secret GitHub KEYSTORE_B64 (le fichier en base64), plus du dépôt public.
# Jamais de nouvelle clé : une autre clé casserait les mises à jour de l'APK déjà installé.
set -euo pipefail
ATTENDU=309c0388b130e4380b5f8b329ab86b9a78042c05c4339a5845a780e4acb662f8
mkdir -p keystore
if [ -n "${KEYSTORE_B64:-}" ]; then
  printf '%s' "$KEYSTORE_B64" | tr -d ' \r\n' | base64 -d > keystore/release.p12
  echo "Clé : depuis le secret KEYSTORE_B64"
elif [ -f keystore/release.p12 ]; then
  echo "::warning::Secret KEYSTORE_B64 absent : clé lue depuis le dépôt (à retirer)."
else
  echo "::error::Secret KEYSTORE_B64 absent et pas de clé : APK non signé. Ajoute le secret KEYSTORE_B64."
  exit 1
fi
GOT=$(sha256sum keystore/release.p12 | cut -d' ' -f1)
if [ "$GOT" != "$ATTENDU" ]; then
  echo "::error::La clé n'est pas la clé habituelle (empreinte $GOT). Vérifie le secret KEYSTORE_B64 (copié en entier ?)."
  exit 1
fi
echo "Clé habituelle vérifiée ✓"
keytool -list -v -keystore keystore/release.p12 -storepass "$KEYSTORE_PASSWORD" | grep -E "SHA1:|SHA256:" | tee fingerprints.txt || true
