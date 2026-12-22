# product-demos Specification

## Purpose
Define how specrails.dev shows Specrails working: the landing stage, the Companion section and the Learn films run the real applications in demo mode, so what a visitor sees is what they install.

## Requirements
### Requirement: The demos are the applications themselves
The website SHALL show Specrails Desktop and Specrails Companion through their own demo builds, framed from the same origin, and MUST NOT redraw their interface. The demo builds MUST come from releases of each application, at the versions and checksums pinned in `demos.json`, and MUST NOT be committed to this repository.

#### Scenario: Publishing without a pinned demo
- **WHEN** the publishing build runs and `demos.json` does not pin a version of both applications
- **THEN** the build fails and nothing is published

#### Scenario: A demo build that does not match its checksum
- **WHEN** the downloaded file differs from the pinned checksum
- **THEN** the build fails

### Requirement: The demos follow the visitor
The demos SHALL use the language and the theme of the page, use sample data only and send nothing outside the page.

#### Scenario: Changing the language
- **WHEN** a visitor changes the language of the site
- **THEN** the application inside the demo opens in that language

### Requirement: The Companion section pairs both applications
The Companion section SHALL show Companion paired with Desktop, and SHALL offer moments that walk the phone to a place worth trying. A walk SHALL stop as soon as the visitor touches the phone.

#### Scenario: Merging from the phone
- **WHEN** a visitor merges a Spec in the framed phone
- **THEN** the framed Desktop shows the same Spec merged

### Requirement: Phones load an application only when asked
On a phone the landing SHALL show a still picture of Companion until the visitor asks for the application, and SHALL show Desktop through films that load when they are played.

#### Scenario: Opening the landing on a phone
- **WHEN** the landing opens on a phone
- **THEN** no demo build is requested until the visitor presses a button that needs it

### Requirement: Learn films run on the demos
The films of Learn SHALL be scripts that drive the same demo builds, with their text in every language of the site and their timing taken from the player's own clock, so that pausing and seeking are exact.

#### Scenario: Seeking
- **WHEN** a visitor seeks to a moment of a film
- **THEN** the applications show what they show at that moment when the film plays from the start
