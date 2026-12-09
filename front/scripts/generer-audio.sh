#!/usr/bin/env bash
# Génère les fichiers audio des réponses de démo (public/audio/<id>.mp3) avec Piper,
# une synthèse vocale libre qui tourne en local : aucun texte n'est envoyé en ligne.
#
# Prérequis : Node, ffmpeg, Piper (pip install piper-tts) et une voix française Piper :
#   https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR
#
# Usage (depuis front/) :
#   PIPER="python -m piper" VOIX=chemin/fr_FR-upmc-medium.onnx LOCUTEUR=0 ./scripts/generer-audio.sh   (voix actuelle : Jessica)
#   LOCUTEUR=0 pour choisir un locuteur dans une voix qui en a plusieurs (upmc : 0 = Jessica, 1 = Pierre).
#
# À relancer après chaque modification des réponses de démo dans src/lib/chat.js.
set -euo pipefail
cd "$(dirname "$0")/.."

PIPER=${PIPER:-piper}
VOIX=${VOIX:?Indiquez la voix Piper : VOIX=chemin/vers/voix.onnx}
LOCUTEUR=${LOCUTEUR:-}
# Débit un peu plus lent et pauses marquées entre les phrases : un ton posé, qui rassure.
LENTEUR=${LENTEUR:-1.12}
PAUSE=${PAUSE:-0.45}

SORTIE=public/audio
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$SORTIE"

node scripts/textes-audio.mjs > "$TMP/textes.json"

node -e 'for (const a of require(process.argv[1])) console.log(a.id + "\t" + a.texte)' "$TMP/textes.json" |
  while IFS=$'\t' read -r id texte; do
    echo "$texte" | $PIPER -m "$VOIX" ${LOCUTEUR:+-s "$LOCUTEUR"} \
      --length-scale "$LENTEUR" --sentence-silence "$PAUSE" -f "$TMP/$id.wav" 2>/dev/null
    ffmpeg -loglevel error -y -i "$TMP/$id.wav" -ac 1 -b:a 64k "$SORTIE/$id.mp3"
    echo "✓ $SORTIE/$id.mp3"
  done
