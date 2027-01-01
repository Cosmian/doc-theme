#!/bin/sh
# Install the mdBook toolchain (Rust binaries) used to build the documentation.
# Versions are pinned for reproducibility. Admonitions are rendered by
# scripts/mdbook_admonitions.py and links are checked by lychee, so neither
# mdbook-admonish nor mdbook-linkcheck is needed.
set -ex

MDBOOK_VERSION=0.5.4
MDBOOK_MERMAID_VERSION=0.17.1

if ! command -v cargo >/dev/null 2>&1; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain stable
  . "$HOME/.cargo/env"
fi

export PATH="$HOME/.cargo/bin:$PATH"

cargo install mdbook --version "${MDBOOK_VERSION}" --locked
cargo install mdbook-mermaid --version "${MDBOOK_MERMAID_VERSION}"

mdbook --version
mdbook-mermaid --version
