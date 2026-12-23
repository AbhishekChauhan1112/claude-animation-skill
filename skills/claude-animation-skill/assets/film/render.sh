set -eu
node_modules/.bin/remotion render src/index.tsx Gatehouse raw.mp4 --props='{"pass":12}' --gl=swangle --concurrency=3 --crf=11 --image-format=png --timeout=120000
python3 master.py raw.mp4 The-Wheelbarrows.mp4
