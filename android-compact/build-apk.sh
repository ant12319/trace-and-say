#!/usr/bin/env bash
set -euo pipefail

SDK="/opt/android-sdk"
BUILD_TOOLS="$SDK/build-tools/36.0.0"
PLATFORM_JAR="$SDK/platforms/android-36/android.jar"
KEYSTORE="/home/antigravity/trace-and-learn/android/app/trace-and-learn-release.keystore"

SRC_DIR="/home/antigravity/trace-and-learn/android-compact/app/src/main"
OUT_DIR="/home/antigravity/trace-and-learn/android-compact/build"
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR/compiled_res" "$OUT_DIR/gen" "$OUT_DIR/classes" "$OUT_DIR/dex"

echo "1. Compiling Android resources with aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$SRC_DIR/res" -o "$OUT_DIR/compiled_res/res.zip"

echo "2. Linking resources, AndroidManifest.xml, and assets..."
"$BUILD_TOOLS/aapt2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$SRC_DIR/AndroidManifest.xml" \
  -A "$SRC_DIR/assets" \
  --java "$OUT_DIR/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 36 \
  -o "$OUT_DIR/unaligned.apk" \
  "$OUT_DIR/compiled_res/res.zip"

echo "3. Compiling Java sources..."
javac --release 11 \
  -cp "$PLATFORM_JAR" \
  -d "$OUT_DIR/classes" \
  "$OUT_DIR/gen/com/traceandlearn/app/R.java" \
  "$SRC_DIR/java/com/traceandlearn/app/MainActivity.java"

echo "4. Converting bytecode to Dalvik DEX with d8..."
"$BUILD_TOOLS/d8" \
  --release \
  --min-api 24 \
  --lib "$PLATFORM_JAR" \
  --output "$OUT_DIR/dex" \
  "$OUT_DIR/classes/com/traceandlearn/app/"*.class

echo "5. Packaging classes.dex into APK..."
(cd "$OUT_DIR/dex" && zip -q "$OUT_DIR/unaligned.apk" classes.dex)

echo "6. Aligning APK with zipalign..."
"$BUILD_TOOLS/zipalign" -f -p 4 "$OUT_DIR/unaligned.apk" "$OUT_DIR/aligned.apk"

echo "7. Signing APK (v1 + v2 + v3 schemes)..."
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias traceandlearn \
  --ks-pass pass:traceandlearn2026 \
  --key-pass pass:traceandlearn2026 \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$OUT_DIR/TraceAndLearn.apk" \
  "$OUT_DIR/aligned.apk"

cp "$OUT_DIR/TraceAndLearn.apk" /home/antigravity/TraceAndLearn.apk
cp "$OUT_DIR/TraceAndLearn.apk" /home/antigravity/trace-and-learn/TraceAndLearn.apk

echo "Build complete!"
ls -lh /home/antigravity/TraceAndLearn.apk
