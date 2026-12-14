#!/bin/sh
# Ställer in servern för tornväktaren. Körs en gång som root, och går att
# köra igen.
#
#   sh installera.sh "<publik nyckel för utläggningen>"
#
# Filerna ormtornet.service, ormtornet-deploy och ormtornet-trafik (med
# .service och .timer) ska ligga i samma mapp som skriptet. Servern ska
# redan vara uppsatt med cloud-init.yaml från serverrepot
# (thohig-server-hetzner), där Caddy redan skickar /ormtornet* till
# 127.0.0.1:8790. Skriptet rör inte Caddy, ufw eller de andra spelen.
# Själva programmet kommer med första utläggningen från GitHub Actions.
# docs/server.md, Första uppsättningen, och docs/gemensam-server.md.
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

# 3. Caddy hör till serverrepot och har vägen /ormtornet* från början.
#    Kontrollera bara att den finns.
if curl -fsS -m 3 "${CADDY_ADMIN:-http://127.0.0.1:2019}/config/" 2> /dev/null | grep -q '127.0.0.1:8790'; then
  echo "Caddy skickar /ormtornet till tornväktaren."
else
  echo "Obs: Caddy skickar inte /ormtornet till 127.0.0.1:8790. Lägg ut" >&2
  echo "Caddyfile från serverrepot (caddy/installera.sh där); det här skriptet" >&2
  echo "rör inte Caddy." >&2
fi

echo "Klart. Tjänsten startar vid första utläggningen."
