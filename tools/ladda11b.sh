#!/bin/bash
# Fortsättning på ladda11.sh: bilderna från fr-FR (språk för språk, klara språk hoppas över vid omstart), koppla bygget, TestFlight, koll.
cd /c/GamesProjects/bubble-shooter-pixel-ducks || exit 1
exec >> tools/out/ladda11b.log 2>&1
D=tools/out/ladda11.klara; touch $D
paus(){ while :; do T=$(grep -o '"till":[0-9]*' /d/GamesProjects/_lock/asc-paus.json | cut -d: -f2); [ "${T:-0}" -gt "$(date +%s000)" ] || break; sleep 15; done; }
kvot(){ until paus; node app/tools/kvot.mjs $1; do sleep 300; done; }
steg(){ paus; echo "== $(date +%T) $*"; "$@" || { echo "STOPP $*"; exit 1; }; }
A="node app/tools/asc-app.mjs"
for l in fr-FR es-ES it pt-BR nl-NL no da fi pl tr id cs; do grep -qx $l $D && continue; kvot 250; steg $A bilder --om --sprak $l; echo $l >> $D; done
kvot 200
steg node ios-linux/asc-xtool.mjs bygge 1.1 6 --variant bubbleducks --vanta
steg $A bygge
steg node app/tools/asc-testflight.mjs --bundle io.eightbitcat.bubbleducks
steg $A koll
echo "== KLART $(date +%T)"
