# Spec Delta

## ADDED Requirements

### Requirement: Manual public theme selection
The public site SHALL offer exactly one accessible two-state dark mode switch in its shared header when scripting is available. The current light palette SHALL be the default, independent of the device's preferred color scheme. A manual change SHALL apply immediately without reloading the page.

#### Scenario: First visit with a dark system preference
- **WHEN** a visitor without a saved choice opens any public route with a dark system setting
- **THEN** the original light palette is displayed and dark mode is off
- **AND** changes to the system setting leave the site selection unchanged

#### Scenario: Reader switches while browsing
- **WHEN** the visitor changes themes during an article or a search
- **THEN** the current URL, fragment, scroll position, search text, results and locale are preserved
- **AND** the control retains focus when activated by keyboard

#### Scenario: Visitor uses the header
- **WHEN** the header is rendered on a wide viewport
- **THEN** the switch follows the navigation links and precedes the final Contact action in visual and keyboard order

#### Scenario: Visitor uses a narrow screen or zoom
- **WHEN** the viewport is 320 CSS pixels wide at normal text size
- **THEN** brand and contact occupy the first row and the switch occupies the right end of the navigation row in English and Portuguese
- **AND** when space is further constrained, the controls can wrap without overlap or horizontal page scrolling

#### Scenario: Visitor operates the switch without a pointer
- **WHEN** the visitor tabs to the switch and uses Space or Enter
- **THEN** each activation changes the state exactly once, with a visible focus ring and a stable accessible name of "Modo escuro" in Portuguese or "Dark mode" in English
- **AND** its on or off state is programmatically exposed, its position and icon identify the selection without color, and its touch target is at least 44 by 44 CSS pixels

### Requirement: Theme continuity and fallback
The site SHALL remember the explicit choice in the same browser when local storage is available. The first visible content of each public document SHALL use that choice, including on direct visits, language changes, history navigation and reloads.

#### Scenario: Reader returns to a saved theme
- **WHEN** a reader enables dark mode, switches between EN and PT, opens an archive, article or missing page and returns later
- **THEN** those pages display the saved dark theme from the first paint without a light flash
- **AND** selecting light again restores the original palette on subsequent visits

#### Scenario: Storage is blocked or invalid
- **WHEN** there is no readable valid preference
- **THEN** the page opens in light mode and both modes remain selectable within the document even if the browser rejects writes
- **AND** a storage error does not interrupt search or navigation

#### Scenario: Scripts are disabled
- **WHEN** a browser opens a static page without JavaScript
- **THEN** the visitor can read and navigate in light mode and no inoperable theme switch is exposed

### Requirement: Themed public content
Both palettes SHALL satisfy the existing accessible color and motion requirements across the portfolio, blog, archives, search, articles, controls and error page. Changing themes SHALL preserve content, contact destinations, original media, institutional marks and public metadata.

#### Scenario: Reader views an article in dark mode
- **WHEN** the reader encounters code, tables, links, media, tags and the closing signature
- **THEN** each is legible and actionable with visible focus, images retain their original colors and the signature keeps LinkedIn first in black and email second in white, with visible boundaries

#### Scenario: Visitor requests reduced motion
- **WHEN** reduced motion is enabled and the visitor changes themes
- **THEN** the selected theme and switch state update without animation
