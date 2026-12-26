# product-demos Specification

## Purpose
Define how specrails.dev shows Specrails working: the landing stage, the Companion section and the Learn films run the real applications in demo mode, so what a visitor sees is what they install.

## Requirements
### Requirement: The demos are the applications themselves
The website SHALL show Specrails Desktop and Specrails Companion through their own demo builds, framed from the same origin, and MUST NOT redraw their interface. The demo builds MUST come from the latest release of each application that carries one, MUST match the checksum published with them, and MUST NOT be committed to this repository.

#### Scenario: A new release of an application
- **WHEN** the site is built after an application releases a version with its demo
- **THEN** the site shows that version, with no change in this repository

#### Scenario: A release that does not have its files yet
- **WHEN** the newest release does not carry its demo build and an older one does
- **THEN** the build takes the older one

#### Scenario: Publishing without a demo
- **WHEN** the publishing build cannot get the demo of both applications, or one differs from its published checksum
- **THEN** the build fails and nothing is published

### Requirement: The site offers only the scenes its demo has
The website SHALL know which scenes the Desktop demo has from the `scenes.json` it carries, when the site is built and in development, and SHALL take a demo without that file to have the scenes of Desktop 4.2.0. A scene the demo does not have, and every film that needs it, MUST NOT be offered anywhere on the site, and a page about what that scene shows MUST be complete without it. A film needs the scene it is played on, and also the one it names when what it shows came to the application together with that one.

#### Scenario: The released application does not have a scene yet
- **WHEN** the site is built with a demo that does not have the Cloud scene
- **THEN** the landing stage has no tab for it, no page links to it, Learn does not list its film, and `/cloud` shows a figure in the place of the application

#### Scenario: A film ahead of the application, on a scene that was there before
- **WHEN** the site is built with a demo that has the scene a film is played on and not the one that came with what it shows
- **THEN** Learn and the landing on a phone leave that film out, and Learn opens on the first one there is

#### Scenario: A release brings the scene
- **WHEN** the site is built after a release whose demo has it
- **THEN** the site offers the scene and its film, with no change in this repository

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

#### Scenario: A slow network
- **WHEN** a film with the phone opens while the applications are still being downloaded
- **THEN** it starts once the computer has answered the phone, and a later moment shows the same as on a fast network

#### Scenario: Leaving a film for a moment
- **WHEN** a visitor pauses a film in the middle of a sentence, presses somewhere else in the page or goes to another program
- **THEN** the film goes on afterwards with the same story

#### Scenario: A film on a phone
- **WHEN** a film plays on a phone, upright or on its side
- **THEN** the whole of its picture is in sight, and the camera comes close enough to read the application

#### Scenario: A film that writes, on a touch screen
- **WHEN** the hand of a film writes in a field of an application
- **THEN** no keyboard comes over the film, and the application shows the same as on a computer

### Requirement: Every film is rehearsed before it is published
The publishing build SHALL play every film the site offers in every language of the site on the very files it is going to publish, and MUST publish nothing when a film asks for something that is not on the screen. The rehearsal SHALL say which films it leaves out because the demo does not have a scene they need.

#### Scenario: An application renamed a button a film presses
- **WHEN** the latest demo no longer has it
- **THEN** the build fails naming the film, the language and what was missing, and the published site stays as it was

#### Scenario: A film ahead of its scene
- **WHEN** a film needs a scene the released demo does not have
- **THEN** the rehearsal names the film and the scene, plays the others, and does not fail because of it
