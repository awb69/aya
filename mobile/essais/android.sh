#!/bin/bash
# Ouvre l'application sur un téléphone Android simulé, visite quelques pages et garde des captures
set -x; mkdir -p captures; P=io.github.awb69.aya
adb install -r sortie/aya-essai.apk || exit 1
adb shell settings put system time_12_24 24
adb shell settings put global sysui_demo_allowed 1; D="adb shell am broadcast -a com.android.systemui.demo"
$D -e command enter; $D -e command clock -e hhmm 0900; $D -e command battery -e level 100 -e plugged false; $D -e command network -e wifi show -e level 4 -e fully true; $D -e command notifications -e visible false
adb root; sleep 3; adb wait-for-device
adb shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done'
adb logcat -G 16M; adb logcat -c
# Témoin : une application d'Android, pour connaître la lenteur du téléphone simulé ce jour-là
{ adb shell uptime; echo "Réglages d'Android :"; adb shell am start -W -a android.settings.SETTINGS | grep -E "TotalTime|WaitTime"; } | tee captures/demarrages.txt; adb shell input keyevent 3; sleep 2
prendre() { adb exec-out screencap -p > "captures/$1.png"; }
aller() { adb shell am start -W -a android.intent.action.VIEW -d "aya://$1" $P > /dev/null; sleep "${2:-5}"; }
{ echo "Premier lancement :"; adb shell am start -W -n $P/.MainActivity | grep -E "TotalTime|WaitTime"; adb shell uptime; } | tee -a captures/demarrages.txt; sleep 2; prendre 00-ouverture; sleep 12; prendre 01-accueil
aller lire-jazariyya 7; prendre 02-lecture
L=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1); W=${L%x*}; H=${L#*x}
adb shell input tap $((W*60/100)) $((H*52/100)); sleep 2; prendre 03-vers-choisi
adb shell input tap $((W*10/100)) $((H*91/100)); sleep 3; prendre 04-traduction
adb shell input keyevent 4; sleep 2; prendre 05-retour-ferme-la-barre
aller matn-tuhfat-atfal 6; prendre 06-fiche
aller bibliotheque; prendre 07-bibliotheque
aller auteurs; prendre 08-auteurs
aller etude; prendre 09-etude
adb shell input keyevent 4; sleep 2; prendre 10-retour
aller parcours; prendre 11-parcours
# Six départs à froid : l'application doit s'ouvrir sans message « ne répond pas »
for i in 1 2 3 4 5 6; do adb shell am force-stop $P; sleep 2; { echo "Départ à froid $i :"; adb shell am start -W -n $P/.MainActivity | grep -E "TotalTime|WaitTime"; } | tee -a captures/demarrages.txt; sleep 4; adb shell input tap $((W/2)) $((H*30/100)); sleep 7; done
prendre 12-dernier-depart
adb logcat -d -b all | grep -E "am_anr|ANR in|Reason:|Load:|CPU usage|TOTAL:|% [0-9]+/|Displayed io.github|Skipped [0-9]+ frames|Davey|am_proc_start.*aya|Slow (dispatch|delivery)" | tail -400 > captures/blocages.txt
adb shell 'ls /data/anr' && for f in $(adb shell ls /data/anr | tr -d '\r'); do adb exec-out cat "/data/anr/$f" | grep -A60 -m1 "Cmd line: $P" -A400 | head -900 > "captures/anr-$f.txt"; done
adb logcat -d | grep -iE "Capacitor|chromium.*(ERROR|Uncaught)|FATAL|AndroidRuntime" | tail -200 > captures/journal.txt
adb shell pidof $P && echo "application toujours ouverte" | tee captures/etat.txt || { echo "APPLICATION FERMÉE" | tee captures/etat.txt; exit 1; }
