#!/usr/bin/env bash
# Recreate the non-root Chromium dependency bundle used by the UI verification
# scripts. The sandbox user cannot apt-get install, so the .deb files are
# downloaded and extracted into ~/.pwlibs and exposed through LD_LIBRARY_PATH.
set -euo pipefail
PWDEPS="${HOME}/.pwlibs"
mkdir -p "${PWDEPS}"
cd "${PWDEPS}"
PKGS="libglib2.0-0t64 libnspr4 libnss3 libdbus-1-3 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libxkbcommon0 libatspi2.0-0t64 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libcairo2 libpango-1.0-0 libasound2t64 libxext6 libx11-6 libxcb1 libxau6 libxdmcp6 libxrender1 libx11-xcb1 libxi6 libxtst6 libegl1 libgl1 libdrm2 libxshmfence1 libwayland-client0 libwayland-server0 libwayland-egl1 libxcb-render0 libxcb-shm0 libxcb-glx0 libxcb-shape0 libxcb-xfixes0 libxcb-sync1 libxcb-present0 libxcb-dri3-0 libxcb-randr0 libxkbcommon-x11-0 libglvnd0 libglx0 libopengl0 libfontconfig1 libfreetype6 libpng16-16t64 libbrotli1 libexpat1 libuuid1 libbsd0 libmd0 libpixman-1-0 libharfbuzz0b libgraphite2-3 libthai0 libdatrie1 libfribidi0 libpcre2-8-0 libselinux1 libffi8"
APT_OPTS=(-o Dir::State::lists="${PWDEPS}/apt/lists" -o Dir::Cache="${PWDEPS}/apt/cache" -o APT::Get::List-Cleanup=0)
mkdir -p "${PWDEPS}/apt/lists/partial" "${PWDEPS}/apt/cache/archives/partial"
apt-get "${APT_OPTS[@]}" update
apt-get "${APT_OPTS[@]}" download ${PKGS}
for deb in ./*.deb; do dpkg-deb -x "${deb}" root/; done
echo "Playwright libraries are in ${PWDEPS}; source scripts/pw-env.sh before running."
