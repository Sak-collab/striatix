#!/bin/zsh
# Download every waitlist signup as a CSV into ~/Downloads. The admin token is read from the macOS
# Keychain (service "striatix-admin-export-token") and never printed.
set -e
T=$(security find-generic-password -s striatix-admin-export-token -a striatix -w)
OUT=~/Downloads/striatix-waitlist-$(date +%Y-%m-%d).csv
curl -sf -H "Authorization: Bearer $T" https://striatix.pages.dev/admin/waitlist.csv -o "$OUT"
echo "$(($(wc -l < "$OUT") - 1)) signups saved to $OUT"
