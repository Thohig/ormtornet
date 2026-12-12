#!/bin/sh
# Bygger Ormtornet som en sida för GitHub Pages (docs/github-pages.md):
# sidorna i web/ och sidornas texter, i en mapp. Tornen ligger på servern;
# serverns adress kommer från ORMTORNET_MOLN (docs/server.md).
#
#   verktyg/bygg-sida.sh            till mappen sida/
#   verktyg/bygg-sida.sh ut         till mappen ut/
#
# Prova lokalt med en enkel webbserver i mappen, till exempel
#   python3 -m http.server 8000 -d sida
# och öppna http://localhost:8000/.
set -e
cd "$(dirname "$0")/.."
dir="${1:-sida}"

rm -rf "$dir"
go run . -sida "$dir"
echo "Sidorna är byggda i $dir/."
