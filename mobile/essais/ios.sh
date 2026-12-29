#!/bin/bash
# Ouvre l'application sur un iPhone et un iPad simulés et garde des captures aux tailles demandées par l'App Store
set -x; mkdir -p captures; C="$PWD/captures"; P=io.github.awb69.aya; APP=$(ls -d construit/Build/Products/Debug-iphonesimulator/*.app | head -1)
xcrun simctl list runtimes | tee "$C/moteurs.txt"; xcrun simctl list devicetypes | grep -E "iPhone 1[67]|iPad" >> "$C/moteurs.txt"
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(r[-1]['identifier'])")
creer() { # nom, puis modèles par ordre de préférence
  local n=$1; shift; for m in "$@"; do local t; t=$(xcrun simctl list devicetypes -j | python3 -c "import json,sys;d=[x['identifier'] for x in json.load(sys.stdin)['devicetypes'] if x['name'].startswith(sys.argv[1])];print(d[-1] if d else '')" "$m"); [ -n "$t" ] && xcrun simctl create "aya-$n" "$t" "$RT" 2>/dev/null && return 0; done; return 1; }
for n in iphone ipad; do
  if [ $n = iphone ]; then U=$(creer iphone "iPhone 17 Pro Max" "iPhone 16 Pro Max"); else U=$(creer ipad "iPad Pro 13-inch" "iPad Air 13-inch" "iPad Pro (12.9"); fi
  [ -n "$U" ] || { echo "$n : aucun appareil simulé" >> "$C/etat.txt"; continue; }
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b > /dev/null; sleep 20
  xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
  xcrun simctl install "$U" "$APP"; k=1; ok=1
  for h in accueil lire-jazariyya matn-tuhfat-atfal bibliotheque auteurs etude parcours; do
    SIMCTL_CHILD_AYA_PAGE=$h xcrun simctl launch --terminate-running-process "$U" $P 2>&1 | tee -a "$C/$n-lancement.txt"
    [ $k = 1 ] && sleep 30 || sleep 12; xcrun simctl io "$U" screenshot "$C/$n-0$k-$h.png"; k=$((k+1))
    xcrun simctl spawn "$U" launchctl list | grep -q "$P" || ok=0
  done
  [ $ok = 1 ] && echo "$n : application toujours ouverte" >> "$C/etat.txt" || echo "$n : APPLICATION FERMÉE" >> "$C/etat.txt"
  xcrun simctl spawn "$U" log show --last 6m --style compact --predicate 'process == "App"' 2>/dev/null | grep -v "com.apple.network" | tail -250 > "$C/$n-journal.txt"
  xcrun simctl shutdown "$U"
done
for f in $(ls -t ~/Library/Logs/DiagnosticReports/App*.ips 2>/dev/null | head -2); do head -c 9000 "$f" > "$C/arret-$(basename "$f").txt"; done
cat "$C/etat.txt"; ! grep -qE "FERMÉE|aucun" "$C/etat.txt"
