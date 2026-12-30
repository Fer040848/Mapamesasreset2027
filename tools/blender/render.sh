#!/usr/bin/env bash
# Renders finales del tema Ultrarrealista. Requiere BLENDER_EXE y la escena del evento (no incluida en el repositorio).
set -e
cd "$(dirname "$0")/../.."
ESCENA="${1:-../blender/reset2027_v3_opcionP4.blend}"
for modo in orbita asiento; do
  "${BLENDER_EXE:-blender}" -b "$ESCENA" --python tools/blender/render_realista.py -- "$modo" public/themes/ultra
done
