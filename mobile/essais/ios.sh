#!/bin/bash
# Ouvre l'application sur un iPhone et un iPad simulés et garde des captures aux tailles demandées par l'App Store
set -x; mkdir -p captures; P=io.github.awb69.aya; APP=$(ls -d construit/Build/Products/Debug-iphonesimulator/*.app | head -1)
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(r[-1]['identifier'])")
T() { xcrun simctl list devicetypes -j | python3 -c "import json,sys,re;d=[x['identifier'] for x in json.load(sys.stdin)['devicetypes'] if re.search(sys.argv[1],x['name'])];print(d[-1])" "$1"; }
for q in "iphone|iPhone 1[67] Pro Max" "ipad|iPad Pro 13|iPad Pro \(12|iPad Air 13"; do
  n=${q%%|*}; m=${q#*|}; U=$(xcrun simctl create "aya-$n" "$(T "$m")" "$RT") || continue
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b > /dev/null; sleep 15
  xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
  xcrun simctl install "$U" "$APP"; xcrun simctl launch --stdout="captures/$n-sortie.txt" --stderr="captures/$n-erreurs.txt" "$U" $P
  prendre() { xcrun simctl io "$U" screenshot "captures/$n-$1.png"; }
  sleep 25; prendre 01-accueil; k=2
  for h in lire-jazariyya matn-tuhfat-atfal bibliotheque auteurs etude parcours; do xcrun simctl openurl "$U" "aya://$h"; sleep 8; prendre "0$k-$h"; k=$((k+1)); done
  xcrun simctl spawn "$U" launchctl list | grep -q "$P" && echo "$n : application toujours ouverte" >> captures/etat.txt || echo "$n : APPLICATION FERMÉE" >> captures/etat.txt
  xcrun simctl shutdown "$U"
done
cat captures/etat.txt; ! grep -q FERMÉE captures/etat.txt
