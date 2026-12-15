#!/bin/sh
# Förbereder figurerna ur arbetsfilen för spelet: steg 1–5 och
# kontrollerna, figur för figur. Varje figur hamnar i export/<id>/:
#   <id>.blend          arbetet (och <id>-steg1..3.blend efter varje steg)
#   <id>.glb            figuren för three.js
#   texturer/           de bakade bilderna
#   kontroll/           bilderna av rörelserna och materialen
#   logg.txt            det skripten skrev
#
#   modeller/figurer/skript/forbered.sh            alla
#   modeller/figurer/skript/forbered.sh Tjuven     en (eller några)
#
# En figur som redan har en mapp hoppas över; ta bort mappen för att göra
# om den.
set -u
cd "$(dirname "$0")/.."
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
ARBETSFIL=ormtornet-skulptur.blend

# Figuren, dess id (mappen och filerna, som steg1_kopiera.py räknar ut)
# och hur många trianglar spelfiguren får.
FIGURER="
Legoknekten v2|legoknekten|5000
Tjuven v2|tjuven|5000
Örtkvinnan v2|ortkvinnan|5000
Kartritaren v2|kartritaren|5000
Ormtjusaren v2|ormtjusaren|5000
Pilgrimen v2|pilgrimen|5000
Blekkryparen v2|blekkryparen|4000
Ormynglet v2|ormynglet|4000
Fjällvakten v2|fjallvakten|5000
Gallgasten v2|gallgasten|4000
Benväktaren v2|benvaktaren|5000
Fladdrarna v2|fladdrarna|3000
Fjällhunden v2|fjallhunden|3000
Ruvaren v2|ruvaren|4000
"

kor() { # fil skript [argument]
  fil=$1; skript=$2; shift 2
  "$B" -b "$fil" --python "skript/$skript" -- "$@" 2>&1 | grep -E "RESULTAT|SKREV|Error|Traceback|line [0-9]" >> "$LOGG"
}

echo "$FIGURER" | while IFS='|' read -r figur id tri; do
  [ -z "$figur" ] && continue
  if [ $# -gt 0 ]; then
    match=0
    for a in "$@"; do case "$figur" in "$a"*) match=1 ;; esac; done
    [ $match = 1 ] || continue
  fi
  mapp=export/$id
  if [ -d "$mapp" ]; then
    echo "$figur: $mapp finns, hoppar över"
    continue
  fi
  echo "$figur -> $mapp ($tri trianglar)"
  mkdir -p "$mapp"
  LOGG=$mapp/logg.txt
  : > "$LOGG"
  kor "$ARBETSFIL" steg1_kopiera.py "$figur"
  fil=$mapp/$id.blend
  cp "$fil" "$mapp/$id-steg1.blend"
  kor "$fil" steg2_forenkla.py "$tri"
  cp "$fil" "$mapp/$id-steg2.blend"
  kor "$fil" steg3_baka.py
  cp "$fil" "$mapp/$id-steg3.blend"
  kor "$fil" steg4_material.py
  rm -f "$mapp/$id.blend1"
  kor "$fil" steg5_exportera.py
  kor "$fil" kontroll.py
  kor "$fil" jamfor_material.py vila 1
  kor "$fil" jamfor_material.py anfall 7
  grep -E "Error|Traceback" "$LOGG" >/dev/null && echo "  FEL, se $LOGG"
done
