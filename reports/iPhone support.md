# iPhone support — 8 December 2026

## Changes

- Existing viewport-fit and home-screen metadata are preserved. Header, bottom navigation, Moss and its controls, and rest-dialog padding respect safe areas. Saved companion positions are clamped for display rather than erased. The original 16 px gutter on the narrowest screens remains, preserving the visible Done action rather than shrinking text. Existing artwork and themes are unchanged.
- A presentation-only VisualViewport helper tracks visible height and offset. While a typing field is focused and a large viewport reduction indicates the keyboard, navigation is hidden and enough temporary scroll space is added to uncover the field. Resize/focus can reveal an obscured field; deliberate scrolling is not forced back. Blur restores the normal layout. Pinch zoom is not treated as keyboard input. No account details, records or device metrics are stored or transmitted.
- Touch screens retain at least 16 px form text except the original larger workout steppers. Zoom is not disabled. Shared touch controls have a 44 px minimum where the native component does not already supply a larger target.
- The original ring timer uses the visible viewport and safe padding. A short landscape screen places the ring beside the actions. No second timer or workout progress panel is added. Its existing absolute deadline is reconciled on visibility, focus and page-show events. Timer navigation, extra rest and expiry create no activity or XP.
- The rest dialog is modal; the app is inert while it is open. Tab stays within the timer controls, Escape skips rest, and closing returns focus to a workout button rather than reopening a typing keyboard. Existing Back/Forward and canonical correction flows remain.

## Evidence and limits

`node tests/iphone.cjs` uses WebKit with touch/mobile profiles at 375 × 667, 390 × 844, 430 × 932 and 844 × 390, in both themes. It renders Today, home/gym training, rest, workout review/corrections, recipe, private Looks guidance, Journey and Lantern Studio. Synthetic records and a separate origin prevent account access. Tests cover reachable touch actions, no horizontal overflow, safe padding, keyboard geometry, deliberate scrolling, pinch discrimination, timer deadline return/expiry, focus containment, browser Back/Forward, unchanged record IDs, XP and earned chapter receipts.

Safe-area dimensions and the keyboard's VisualViewport reduction are deliberately injected: desktop WebKit does not provide the physical iOS keyboard, notch, Safari toolbar or VoiceOver. Screenshots are real WebKit renders with those simulated insets; keyboard checks are contracts, not screenshots of a real keyboard. Deadline tests advance a synthetic clock and dispatch return events rather than claiming a real lock-screen experiment.

The original guided-training suite and review-composition suite remain required. A dedicated WebKit job and screenshot artifact now run alongside staging's integrated, smoke and privacy/offline jobs. Existing artwork must remain unchanged. Physical Safari keyboard/toolbar transitions, swipe gestures, VoiceOver, Home Screen launch and real saved-account sync remain acceptance checks. The rest timer is not a background alarm; closing/reloading the page does not promise to retain an in-memory rest countdown. No new backend, storage schema or external service is introduced.

Implementation follows [WebKit's safe-area guidance](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) and the [VisualViewport contract](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport). Browser UI and keyboards can change the visible area independently of layout; the helper uses that measured space without disabling user zoom.
