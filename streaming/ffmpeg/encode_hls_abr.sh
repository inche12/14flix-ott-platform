#!/usr/bin/env bash
# Multi-Bitrate HLS (ABR: 360p / 480p / 720p / 1080p) packaging script using FFmpeg
# Usage: bash encode_hls_abr.sh <input_video.mp4> <output_dir>

set -euo pipefail

INPUT_FILE="${1:-}"
OUTPUT_DIR="${2:-./hls_output}"

if [[ -z "$INPUT_FILE" || ! -f "$INPUT_FILE" ]]; then
  echo "Usage: $0 <input_video.mp4> [output_dir]"
  exit 1
fi

mkdir -p "$OUTPUT_DIR"

ffmpeg -y -i "$INPUT_FILE" \
  -filter_complex \
  "[0:v]split=4[v1][v2][v3][v4]; \
   [v1]scale=w=640:h=360:force_original_aspect_ratio=decrease[v1out]; \
   [v2]scale=w=854:h=480:force_original_aspect_ratio=decrease[v2out]; \
   [v3]scale=w=1280:h=720:force_original_aspect_ratio=decrease[v3out]; \
   [v4]scale=w=1920:h=1080:force_original_aspect_ratio=decrease[v4out]" \
  -map "[v1out]" -c:v:0 libx264 -b:v:0 800k  -maxrate:v:0 856k  -bufsize:v:0 1200k -g 48 -sc_threshold 0 \
  -map "[v2out]" -c:v:1 libx264 -b:v:1 1400k -maxrate:v:1 1498k -bufsize:v:1 2100k -g 48 -sc_threshold 0 \
  -map "[v3out]" -c:v:2 libx264 -b:v:2 2800k -maxrate:v:2 2996k -bufsize:v:2 4200k -g 48 -sc_threshold 0 \
  -map "[v4out]" -c:v:3 libx264 -b:v:3 5000k -maxrate:v:3 5350k -bufsize:v:3 7500k -g 48 -sc_threshold 0 \
  -map a:0 -c:a:0 aac -b:a:0 96k  -ac 2 \
  -map a:0 -c:a:1 aac -b:a:1 128k -ac 2 \
  -map a:0 -c:a:2 aac -b:a:2 128k -ac 2 \
  -map a:0 -c:a:3 aac -b:a:3 192k -ac 2 \
  -f hls \
  -hls_time 4 \
  -hls_playlist_type vod \
  -hls_flags independent_segments \
  -hls_segment_filename "${OUTPUT_DIR}/v%v/seg_%03d.ts" \
  -master_pl_name master.m3u8 \
  -var_stream_map "v:0,a:0,name:360p v:1,a:1,name:480p v:2,a:2,name:720p v:3,a:3,name:1080p" \
  "${OUTPUT_DIR}/v%v/index.m3u8"

echo "HLS ABR packaging complete: ${OUTPUT_DIR}/master.m3u8"
