# d1-fix-panel-close-race

Gallery panels close within the visitor's own key press or click. A late browser `close` event can then no longer close the next panel or move focus back to the previous station (#61).
