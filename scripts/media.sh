#!/usr/bin/env bash
# Makes the video copies and poster pictures the hub uses. Needs curl, ffmpeg and node.
#
#   media/walkthroughs/*_IOS.mp4   H.264 copies of the iPhone walkthroughs (the originals are HEVC,
#                                  which many browsers can't play)
#   media/posters/<id>.webp        the picture each video shows before it plays
#   dist/media-claude/<id>.mp4     smaller copies of the long videos, carried by the Claude version
#                                  (not kept in the repository)
#
# The originals are downloaded once into $MEDIA_WORK (default: a folder in your temp directory).
# Run it again when a video in content/site.json changes, then npm run build.
set -euo pipefail
cd "$(dirname "$0")/.."
WORK="${MEDIA_WORK:-${TMPDIR:-/tmp}/beekeeper-media}"
mkdir -p "$WORK" media/posters dist/media-claude
FF="ffmpeg -hide_banner -loglevel error -y"
PIDS=()
# Wait for the encodes started in the background; stop if one failed.
finish() { local p; for p in "${PIDS[@]}"; do wait "$p"; done; PIDS=(); }

# A video's address in content/site.json: field is src (the website's) or file (the original).
addr() { node -e "const v = require('./content/site.json').videos.find((x) => x.id === process.argv[1]); process.stdout.write((v && v[process.argv[2]]) || '')" "$1" "$2"; }
# The original of a video, downloaded once.
orig() {
  local id=$1 field=$2 f="$WORK/$1.mp4" u
  u=$(addr "$id" "$field")
  if [[ "$u" != http* ]]; then echo "$u"; return; fi
  [ -s "$f" ] || { echo "downloading $id" >&2; curl -fsSL --retry 3 "$u" -o "$f.part" && mv "$f.part" "$f"; }
  echo "$f"
}

echo "encoding the iPhone walkthroughs"
for m in gemini:GEMINI muse:MUSE dots:DOT; do
  id=${m%%:*}; up=${m##*:}
  $FF -i "$(orig "$id-ios" file)" -vf "scale=540:-2,fps=30" -c:v libx264 -preset medium -crf 27 -profile:v high -pix_fmt yuv420p \
    -c:a aac -b:a 96k -ac 2 -movflags +faststart "media/walkthroughs/${up}_IOS.mp4" & PIDS+=($!)
done
finish

echo "encoding the long videos for the Claude version"
$FF -i "$(orig webinar src)" -vf "scale=1280:-2,fps=5" -c:v libx264 -preset medium -tune stillimage -crf 31 -pix_fmt yuv420p \
  -c:a aac -b:a 40k -ac 1 -movflags +faststart dist/media-claude/webinar.mp4 & PIDS+=($!)
$FF -i "$(orig common-errors src)" -vf "scale=1280:-2,fps=5" -c:v libx264 -preset medium -tune stillimage -crf 31 -pix_fmt yuv420p \
  -c:a aac -b:a 40k -ac 1 -movflags +faststart dist/media-claude/common-errors.mp4 & PIDS+=($!)
finish
$FF -i "$(orig walkthrough src)" -vf "scale=1280:-2,fps=15" -c:v libx264 -preset medium -crf 30 -pix_fmt yuv420p \
  -c:a aac -b:a 64k -ac 1 -movflags +faststart dist/media-claude/walkthrough.mp4 & PIDS+=($!)
$FF -i "$(orig hive-tool src)" -vf "fps=15" -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p \
  -c:a aac -b:a 64k -ac 1 -movflags +faststart dist/media-claude/hive-tool.mp4 & PIDS+=($!)
finish

echo "making the posters"
poster() { # id, video, second, width
  $FF -ss "$3" -i "$2" -frames:v 1 -vf "scale=$4:-2" -c:v libwebp -quality 72 "media/posters/$1.webp"
}
poster webinar "$(orig webinar src)" 95 720
poster walkthrough "$(orig walkthrough src)" 40 720
poster common-errors "$(orig common-errors src)" 60 720
poster hive-tool "$(orig hive-tool src)" 30 720
for m in gemini:GEMINI muse:MUSE dots:DOT; do
  id=${m%%:*}; up=${m##*:}
  poster "$id-ios" "media/walkthroughs/${up}_IOS.mp4" 20 360
  poster "$id-android" "media/walkthroughs/${up}_ANDROID.mp4" 20 360
done
poster open-gemini media/gemini/open-agent-gemini.mp4 12 360

ls -la media/walkthroughs media/posters dist/media-claude
echo "done: now run npm run build"
