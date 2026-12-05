# Sourced by UI verification scripts. The sandbox has no root, so Chromium's
# system libraries are extracted into ~/.pwlibs instead of system paths.
# Recreate with: bash scripts/setup-playwright.sh
export LD_LIBRARY_PATH="${HOME}/.pwlibs/root/usr/lib/x86_64-linux-gnu:${HOME}/.pwlibs/root/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
# No system fonts or fontconfig config in this sandbox; use the bundled ones.
export FONTCONFIG_FILE="${HOME}/.pwlibs/fonts.conf"
