# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Bubble Shooter Pixel: Ducks har bara en variant.
#   . ios-linux/variant.sh [bubbleducks]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-bubbleducks}
case "$VARIANT" in
  bubbleducks) APPNAMN=BubbleDucks; BUNDLE=io.eightbitcat.bubbleducks; APPID=6850623860; NAMN="Bubble Ducks"; SCHEMA=bubbleducks ;;
  *) echo "okänd variant «$VARIANT» (bubbleducks)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
