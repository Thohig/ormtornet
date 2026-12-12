#!/bin/sh
# Ställer in servern för tornväktaren. Körs en gång som root, och går att
# köra igen.
#
#   sh installera.sh "<publik nyckel för utläggningen>"
#
# Filerna ormtornet.service, ormtornet.caddy, ormtornet-deploy och
# ormtornet-trafik (med .service och .timer) ska ligga i samma mapp som
# skriptet. Reläet för Midsommarnattens tjuv, Killes
# bordstjänst och resten av Caddyfile lämnas orörda; bara en import-rad
# läggs till i webbplatsblocket. Själva programmet kommer med första
# utläggningen från GitHub Actions. docs/server.md, Första uppsättningen.
set -eu
cd "$(dirname "$0")"

KEY="${1:-}"
case "$KEY" in
  ssh-ed25519\ *) ;;
  *) echo "Ange den publika nyckeln (ssh-ed25519 …) som första argument." >&2; exit 1 ;;
esac
[ "$(id -u)" -eq 0 ] || { echo "Kör som root." >&2; exit 1; }
command -v curl > /dev/null || { echo "curl saknas." >&2; exit 1; }

# 1. Användaren som lägger ut. Får bara köra ormtornet-deploy, och ladda om
#    eller starta om tjänsten.
if ! id ormtornet-deploy > /dev/null 2>&1; then
  useradd --system --create-home --shell /bin/sh ormtornet-deploy
fi
passwd -l ormtornet-deploy > /dev/null
install -d -m 700 -o ormtornet-deploy -g ormtornet-deploy /home/ormtornet-deploy/.ssh
printf 'restrict,command="/usr/local/bin/ormtornet-deploy" %s\n' "$KEY" > /home/ormtornet-deploy/.ssh/authorized_keys
chown ormtornet-deploy:ormtornet-deploy /home/ormtornet-deploy/.ssh/authorized_keys
chmod 600 /home/ormtornet-deploy/.ssh/authorized_keys

install -m 755 ormtornet-deploy /usr/local/bin/ormtornet-deploy
# Versionerna ligger i /opt/ormtornet/versioner, och länken aktuell pekar på
# den som tornväktaren kör. Tjänsten läser bara.
install -d -m 755 -o ormtornet-deploy -g ormtornet-deploy /opt/ormtornet /opt/ormtornet/versioner

SUDOERS=/etc/sudoers.d/ormtornet-deploy
{
  printf 'ormtornet-deploy ALL=(root) NOPASSWD: /usr/bin/systemctl reload ormtornet\n'
  printf 'ormtornet-deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart ormtornet\n'
} > "$SUDOERS.tmp"
chmod 440 "$SUDOERS.tmp"
visudo -cf "$SUDOERS.tmp" > /dev/null
mv "$SUDOERS.tmp" "$SUDOERS"

# 2. Tjänsten. Startar först när /opt/ormtornet/aktuell/ormtornet finns.
install -m 644 ormtornet.service /etc/systemd/system/ormtornet.service
systemctl daemon-reload
systemctl enable ormtornet > /dev/null

# 2b. Trafikvakten: räknar den utgående trafiken varje timme, varnar över
#     5 TB i månaden och stoppar tornväktaren över 15 TB (docs/missbruk.md).
install -m 755 ormtornet-trafik /usr/local/bin/ormtornet-trafik
install -m 644 ormtornet-trafik.service /etc/systemd/system/ormtornet-trafik.service
install -m 644 ormtornet-trafik.timer /etc/systemd/system/ormtornet-trafik.timer
systemctl daemon-reload
systemctl enable --now ormtornet-trafik.timer > /dev/null

# 3. Caddy: /ormtornet* till tornväktaren, i samma webbplatsblock som
#    reläet och Kille.
install -m 644 ormtornet.caddy /etc/caddy/ormtornet.caddy
CF=/etc/caddy/Caddyfile
if ! grep -q 'import /etc/caddy/ormtornet.caddy' "$CF"; then
  cp "$CF" "$CF.fore-ormtornet"
  # Första webbplatsblocket med ett namn (inte http://).
  awk 'done != 1 && /^[^#[:space:]][^[:space:]]* \{$/ && $0 !~ /^http:/ { print; print "\timport /etc/caddy/ormtornet.caddy"; done = 1; next } { print }' "$CF.fore-ormtornet" > "$CF"
  if ! grep -q 'import /etc/caddy/ormtornet.caddy' "$CF" || ! caddy validate --config "$CF" --adapter caddyfile > /dev/null 2>&1; then
    cp "$CF.fore-ormtornet" "$CF"
    echo "Kunde inte lägga till Ormtornet i Caddyfile; den är återställd." >&2
    exit 1
  fi
fi
caddy validate --config "$CF" --adapter caddyfile > /dev/null 2>&1

# Redan inläst? Då behövs ingen omladdning.
if curl -fsS -m 3 "${CADDY_ADMIN:-http://127.0.0.1:2019}/config/" 2> /dev/null | grep -q '127.0.0.1:8790'; then
  echo "Caddy skickar redan /ormtornet till tornväktaren."
  echo "Klart. Tjänsten startar vid första utläggningen."
  exit 0
fi

# En omladdning stänger pågående WebSocket-förbindelser genom Caddy: reläets
# webbspelare, Killes bord och tornen. Vänta därför tills ingen spelar på
# någon av dem. Den som inte svarar alls har ingen som spelar.
quiet() {
  R=$(curl -fsS -m 3 "${RELA_HALSA:-http://127.0.0.1:8660/health}" 2> /dev/null || true)
  if [ -n "$R" ] && ! printf '%s' "$R" | grep -q '"connections":0[,}]'; then return 1; fi
  K=$(curl -fsS -m 3 "${KILLE_HALSA:-http://127.0.0.1:8787/kille/halsa}" 2> /dev/null || true)
  if [ -n "$K" ] && ! printf '%s' "$K" | grep -q '"bord":0[,}]'; then return 1; fi
  O=$(curl -fsS -m 3 "${ORMTORNET_HALSA:-http://127.0.0.1:8790/ormtornet/halsa}" 2> /dev/null || true)
  if [ -n "$O" ] && ! printf '%s' "$O" | grep -q '"torn":0[,}]'; then return 1; fi
  return 0
}
MAX_MIN="${ORMTORNET_VANTA_MIN:-120}"
SLUT=$(( $(date +%s) + MAX_MIN * 60 ))
until quiet; do
  if [ "$(date +%s)" -ge "$SLUT" ]; then
    echo "Någon spelar fortfarande efter $MAX_MIN minuter. Caddy är inte omladdad;" >&2
    echo "kör skriptet igen senare. (Caddyfile är redan ändrad och kontrollerad.)" >&2
    exit 2
  fi
  echo "Någon spelar på reläet, hos Kille eller i ett torn; väntar…"
  sleep "${ORMTORNET_VANTA_SEK:-30}"
done
systemctl reload caddy

echo "Klart. Tjänsten startar vid första utläggningen."
