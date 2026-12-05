# Landlord Heaven motion library

Version 0.7 provides four distinct page-specific stories: property pullback, inspection evidence assembly, receipt scanning into review, and document filing into a folder. `SharedElementReveal` powers the property introduction; `InspectionEvidenceScene`, `ReceiptExtractionScene` and `DocumentFilingScene` implement their own content and motion. They sit alongside the 31 motion patterns, 19 reusable motion components, four native-stack transition presets, a ten-component UI foundation and the layered product-story component. The interactive browser previews demonstrate design, scrolling and state changes; they are not recordings of the native app. See [UI foundation](UI.md) for integration and device-testing requirements.

## Components

| Component | Purpose | Controlled input |
| --- | --- | --- |
| HeavenActivity | Ready, listening, thinking, speaking and connection-error states | `state`, measured `level` from 0 to 1, screen `active` |
| ReceiptJourney | Capture, processing, review and saved states | `stage`, screen `active` |
| InspectionProgress | Recorded items and separately confirmed finalisation | `completed`, `total`, `finalised` |
| PropertySetup | Progressive house illustration and setup progress | `step`, `total` |
| EmptyProperty | Quiet folder illustration | Optional contextual `label` |
| JourneyProgress | Animated determinate progress | Actual `value` from 0 to 1 and accessible `label` |
| MotionReveal | Short content reveal | `visible`, screen `active` |
| MotionPressable | Press feedback without changing the action | Standard press handlers, `disabled`, screen `active` |
| LoadingSkeleton | Dashboard, property and document placeholders with shimmer | `variant`, screen `active`, accessible `label` |
| ActivityDots | Compact section or assistant activity | Operation `label`, screen `active` |
| AsyncActionButton | Idle, saving, saved and retry states; busy actions disable repeated taps | `status`, `onPress`, labels, screen `active` |
| TransferStatus | Upload, paused, complete and error states; determinate or unknown progress | `status`, actual `progress` or null, `label` |
| RefreshFeedback | Loading feedback while retaining the existing records | `refreshing`, screen `active` |
| FeedbackBanner | Success, information, offline and actionable error feedback | `kind`, `message`, `visible`, optional `onRetry` |
| AnimatedAmount | Brief transition around a confirmed amount | Actual `value`, `currency`, accessible `label` |
| AnimatedTabs | Moving selection indicator with stationary labels | `labels`, `selected`, `onSelect` |
| ExpandablePanel | Measured-height expansion and accessible collapse | `expanded`, `onToggle`, content |
| InlineValidation | Checking, valid and error feedback beside a field | `status`, `message` |
| StepIndicator | Accessible preparation steps with controlled progress | `labels`, actual `current` step |

## Loading and feedback collection

The preview patterns cover the six signature examples, three skeleton layouts, inline activity, a loading button, inspection photo upload, offline synchronisation, refresh, success confirmation, error recovery, connectivity, field validation, sliding tabs, expanding details, financial updates, guided progress, search results, report preparation and rent reconciliation. Six additional screen-transition demonstrations cover property push, back, a form sheet, full-screen presentation, completion and main-tab content. Several compositions use the same reusable primitive, rather than maintaining a separate component for each illustration.

## Native screen transitions

`navigationTransition(kind, reducedMotion)` returns typed native-stack options. `useNavigationTransition(kind)` reads the shared reduced-motion preference. Presets are `detail`, `sheet`, `viewer` and `completion`. Detail routes use the native default push/back; sheets use form-sheet presentation; viewers are full-screen modals; completion uses a short fade. Platform gesture behaviour and timing can differ. The custom duration applies only where the platform supports it.

`examples/NavigationGallery.tsx` is a standalone six-route development root with a safe-area provider, native stack and an unsaved-inspection guard. It needs React Navigation, native-stack, screens and safe-area-context packages compatible with the eventual Expo SDK. The gallery includes placeholder property data, an expense sheet and a photo placeholder. It does not implement real persistence, camera capture, pinch zoom or payment. Use `MotionGallery` for in-screen motion and `NavigationGallery` for route transitions.

In an Expo Router app, reuse the preset options in `Stack.Screen` options. Do not mount the gallery's separate `NavigationContainer` inside the application's router. Production flows must implement actual draft persistence, unsaved-work decisions, deep links, main tabs, per-tab history and correct navigation after a submission. The native gallery demonstrates a guard and focus-aware motion but is not the completed app shell.

System reduced motion sets the presets' animation option to `none`; sheet and full-screen behaviour must still be verified on actual iOS and Android releases. The browser previews approximate the visual direction and cannot verify native gestures or interruption. This library does not adopt Expo Router's separate experimental concurrent-navigation API.

Show skeletons only where information is unavailable, using the final layout's proportions. During refresh, keep existing content visible with a small activity indicator. Avoid wrapping an entire screen in a spinner because one region is updating. Loaders start with actual work and stop when it finishes; do not impose a minimum delay for branding or animation completion.

Use actual upload progress when available, or an indeterminate activity indicator when it is unknown. A locally captured photograph, queued upload, paused upload and server-confirmed save require different labels. Preserve the draft and provide retry after failure. A restored network connection is not proof of successful synchronisation.

`AnimatedAmount` transitions the confirmed final amount directly. It does not count through artificial financial values. `AsyncActionButton` prevents a second tap while loading; server idempotency remains the responsibility of the application. Inline validation uses text and state, not colour alone or aggressive shaking. Platform navigation, pull gestures and sheet dismissal remain application-level integrations.

## Use in the Expo application

Install the Expo-compatible animation dependencies in the consuming app with `npx expo install react-native-reanimated react-native-worklets`. Follow the selected Expo SDK's configuration guidance. This folder is an isolated source package; it has not scaffolded, deployed or configured the full mobile application.

Wrap the app with `MotionProvider`. Its default behaviour respects the device Reduce Motion setting and app foreground state. Set `reduceMotion` to true for an additional user preference; it cannot override a system request for reduced motion. Pass `active={false}` when an animated screen loses navigation focus.

```tsx
import { MotionProvider, HeavenActivity, ReceiptJourney } from '@landlord-heaven/motion';

<MotionProvider>
  <HeavenActivity state="listening" level={measuredAudioLevel} active={screenFocused} />
  <ReceiptJourney stage={confirmedReceiptStage} active={screenFocused} />
</MotionProvider>
```

The consuming project must link or install this local package. The sample variable names above are integration inputs, not provided services. The native gallery in `examples/MotionGallery.tsx` can be mounted as a development screen once an Expo app exists.

## Motion contract

| Token | Milliseconds | Use |
| --- | ---: | --- |
| press | 120 | Tap response |
| settle | 220 | Return to rest and progress updates |
| reveal | 280 | Small content transitions |
| illustration | 420 | Scene elements entering |
| ambient | 1200 | Activity while a real operation is in progress |

The palette is purple, lilac, mint and white. The first collection uses lightweight code-drawn shapes rather than stock animation files. Browser and native scenes share the direction and timing contract; rendering primitives differ. The `h` in the native voice indicator is a provisional monogram, not a replacement for the official logo.

Progress never advances from a timer inside the native library. The application supplies recorded progress and confirmed stage changes. `saved` and `finalised` must come from the relevant successful operation. Never use a completion callback to pretend that an upload, tax submission or legal review succeeded.

Voice levels must come from microphone or playback measurements; processing activity is visually distinct. The native implementation cancels repeating animations on state changes, inactivity and unmount. Nonessential empty-state artwork remains still. Hidden revealed content is removed from the accessibility tree and cannot intercept taps.

The browser's Play example control uses a short, clearly labelled sample sequence. Reset cancels timers and animations. Sample playback stops when the page becomes hidden. Reduced-motion mode keeps status labels and final artwork without animated movement.

## Validation and remaining work

Browser verification covers all 31 patterns and their states, real running shimmer, retained content on refresh, paused uploads, retry actions, immediate confirmed financial figures, cancellation, system and manual reduced motion, sheet interactions and widths of 320, 390, 736 and 1024 pixels. Native type checking, progress-boundary checks and navigation policy checks are separate from visual browser verification.

Physical iPhone and Android testing, application-level navigation integration, measured audio input and production rendering/performance checks remain required. The library does not contain Rive state machines, Lottie exports, a completed production app navigator or completed haptic integration. The native transition presets and development gallery do not constitute a verified app-store build.

The website's root TypeScript configuration excludes `mobile/**`; the mobile library owns its own TypeScript configuration and dependencies. Do not import this native package into the Next.js website.
