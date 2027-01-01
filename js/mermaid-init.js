// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

(() => {
    const darkThemes = ['navy', 'coal', 'ayu'];
    const lightThemes = ['light'];

    const classList = document.getElementsByTagName('html')[0].classList;

    let lastThemeWasLight = true;
    for (const cssClass of classList) {
        if (darkThemes.includes(cssClass)) {
            lastThemeWasLight = false;
            break;
        }
    }

    const font = 'Inter, "Segoe UI", "Helvetica Neue", Arial, sans-serif';
    mermaid.initialize(lastThemeWasLight
        ? { startOnLoad: false, theme: 'base', themeVariables: {
              fontFamily: font, fontSize: '14px', textColor: '#1a1a1a', lineColor: '#57606a',
              primaryColor: '#fff1ec', primaryBorderColor: '#f14611', primaryTextColor: '#1a1a1a',
              secondaryColor: '#e8f0fb', secondaryBorderColor: '#1565c0',
              tertiaryColor: '#e6f3f5', tertiaryBorderColor: '#2b8a94',
              clusterBkg: '#f6f8fa', clusterBorder: '#6e7781',
              noteBkgColor: '#f6f8fa', noteBorderColor: '#6e7781',
              actorBkg: '#e8f0fb', actorBorder: '#1565c0', signalColor: '#57606a' } }
        : { startOnLoad: false, theme: 'dark', themeVariables: {
              fontFamily: font, fontSize: '14px', primaryBorderColor: '#f14611', nodeBorder: '#f14611', lineColor: '#c9d1d9' } });
    // Labels are measured at render time: wait for the Inter webfont or boxes are sized for the fallback font.
    document.fonts.load('14px Inter').finally(() => mermaid.run());

    // Simplest way to make mermaid re-render the diagrams in the new theme is via refreshing the page

    for (const darkTheme of darkThemes) {
        document.getElementById('mdbook-theme-' + darkTheme)?.addEventListener('click', () => {
            if (lastThemeWasLight) {
                window.location.reload();
            }
        });
    }

    for (const lightTheme of lightThemes) {
        document.getElementById('mdbook-theme-' + lightTheme)?.addEventListener('click', () => {
            if (!lastThemeWasLight) {
                window.location.reload();
            }
        });
    }
})();
