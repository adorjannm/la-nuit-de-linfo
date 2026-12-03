#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

usable_node() {
  command -v npm >/dev/null && node -e 'const [m,n]=process.versions.node.split(".").map(Number); process.exit(m>24 || (m===24 && n>=15) ? 0 : 1)' 2>/dev/null
}

command -v git >/dev/null || { echo "Install Git, then rerun bootstrap." >&2; exit 1; }
if ! usable_node && command -v brew >/dev/null; then
  if brew install node@24; then export PATH="$(brew --prefix node@24)/bin:$PATH"; fi
fi
if ! usable_node; then
  case "$(uname -s)" in Linux) os=linux ;; Darwin) os=darwin ;; *) echo "Unsupported OS" >&2; exit 1 ;; esac
  case "$(uname -m)" in x86_64) arch=x64 ;; arm64|aarch64) arch=arm64 ;; *) echo "Unsupported CPU" >&2; exit 1 ;; esac
  base=https://nodejs.org/dist/latest-v24.x
  stage=$(mktemp -d)
  trap 'rm -rf "$stage"' EXIT
  curl -fsSL "$base/SHASUMS256.txt" -o "$stage/sums"
  artifact=$(awk -v suffix="-$os-$arch.tar.gz" 'index($2,suffix) && substr($2,length($2)-length(suffix)+1)==suffix {print $2; exit}' "$stage/sums")
  [[ "$artifact" =~ ^node-v24\.[0-9]+\.[0-9]+-(darwin|linux)-(arm64|x64)\.tar\.gz$ ]]
  curl -fsSL "$base/$artifact" -o "$stage/$artifact"
  (
    cd "$stage"
    awk -v file="$artifact" '$2==file' sums > checksum
    if command -v sha256sum >/dev/null; then sha256sum -c checksum; else shasum -a 256 -c checksum; fi
  )
  install_dir="$HOME/.local/share/la-nuit-de-linfo"
  mkdir -p "$install_dir"
  tar -xzf "$stage/$artifact" -C "$install_dir"
  export PATH="$install_dir/${artifact%.tar.gz}/bin:$PATH"
fi
usable_node
echo "For this Node installation in another shell, run: export PATH=$(printf '%q' "$(dirname "$(command -v node)")"):\$PATH"
if [[ -f package-lock.json ]]; then npm ci; else npm install; fi
npm run setup
