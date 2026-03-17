#!/bin/bash
URL=$1
OUTPUT=$2
if [ -z "$URL" ] || [ -z "$OUTPUT" ]; then
  echo "Usage: $0 <url> <output_path>"
  exit 1
fi
echo "Fetching Stitch asset..."
curl -L -f -sS --connect-timeout 10 --compressed "$URL" -o "$OUTPUT"
if [ $? -eq 0 ]; then
  echo "Success: $OUTPUT"
  exit 0
else
  echo "Error: Failed to retrieve content."
  exit 1
fi
