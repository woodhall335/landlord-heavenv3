# Landlord Heaven UI toolkit review

Reviewed 4 December 2026 against the agreed landlord companion specification.

The recommended technologies can support a polished professional app. The current repository contains motion, navigation and an initial UI foundation with development examples, not a completed landlord application. Keep the Expo and React Native direction, use the Landlord Heaven design system for the visible experience, and expand the selected React Native Paper controls after device validation. Adding several competing UI frameworks would not establish product quality.

## Current position

| Area | Evidence in the repository | Assessment |
| --- | --- | --- |
| Visual direction | Light branded interactive app mockups with tiered pricing | Direction established; native implementation is incomplete |
| Motion | 19 React Native components and browser demonstrations | Useful initial coverage of loading, feedback and illustration; physical-device checks outstanding |
| Navigation | Native-stack transition options and a standalone development gallery added in this review | Typed foundation for detail screens, sheets, full-screen presentation and completion; integration into the app remains pending |
| Standard UI toolkit | React Native Paper is a peer dependency of the mobile toolkit; a light provider and branded expense fields are implemented | Complete forms, date and money controls, dialogs and remaining selection controls still need implementation and device testing |
| Sticky screen structure | Large and compact titles, pinned section headers, inset lists, safe-area integration and action dock are implemented in the UI foundation | Browser geometry and native types are checked; native scroll, keyboard and accessibility behaviour remains to be verified |
| Product components | Property and workflow mockups | The reusable production property, tenancy, inspection, repair and financial components are not yet built |
| Accessibility | Motion reduction, labels, state controls and hidden-content handling in the library | App-wide screen-reader, text scaling, contrast, keyboard and focus testing remains outstanding |
| Backend | Existing web accounts, payment and document services | Reuse requires mobile authentication, permissions and data-model work |
| Device performance | Type checks and browser preview verification | No measured iPhone or Android rendering, gesture or memory benchmark yet |

## Alternatives

These comparisons are implementation judgements, not benchmark scores.

| Approach | Useful strengths | Tradeoff for Landlord Heaven | Recommendation |
| --- | --- | --- | --- |
| React Native Paper plus our own screen components | Customisable Material Design controls with platform adaptation and theming | Default Material styling needs deliberate adaptation to achieve the requested iOS visual direction; it does not supply our landlord workflows | Continue the selected themed-field implementation and verify representative forms on devices before wider adoption |
| Tamagui | Shared web and native styling, typed tokens, composable UI and compiler support | Adds configuration and a styling architecture; adopting it does not automatically share the existing Next.js components | Consider if one universal web/mobile UI becomes a firm requirement |
| gluestack UI | Ownable component source with native/web support and customisation | Copied components become our maintenance responsibility; some advanced components are marked alpha in current documentation | Credible alternative for a source-owned component strategy; select stable primitives and validate accessibility |
| Core React Native with a wholly custom toolkit | Maximum control of layout, platform adaptation and visual identity | More engineering responsibility for accessible controls, keyboard behaviour and edge cases | Use for distinctive product components, with reviewed standard primitives rather than recreating every control |

Sources: [React Native Paper](https://github.com/callstack/react-native-paper), [Tamagui introduction](https://tamagui.dev/docs/intro/introduction), [gluestack introduction](https://v5.gluestack.io/ui/docs/home/overview/introduction). Supplier descriptions establish capabilities, not comparative performance.

## Recommended composition

Use Expo and TypeScript for the mobile application, a shared Landlord Heaven token system for colour, typography, spacing, shape and motion, selected standard controls, and custom product components. Use native stack presentation through Expo Router for normal screen navigation. The standalone React Navigation gallery is a development example, not a second navigation container to nest inside Expo Router.

Use Reanimated for local feedback, loading and custom interface motion. Keep platform back behaviour and modal presentation native where possible. Introduce additional gesture or sheet libraries only for interactions the native presentation cannot meet, after verifying compatibility with the selected Expo SDK and animation versions. Rive or Lottie should serve a specific authored illustration, rather than becoming dependencies simply to increase animation count.

## Work needed for the requested premium standard

1. Extend the implemented token-based typography, spacing, radius and colour system across every production screen. Replace the provisional native voice monogram with approved brand artwork and review elevation consistently.
2. Build standard buttons, inputs, errors, date and money fields, selections, accessible dialogs and destructive confirmations. Verify long labels, currency formatting and large text.
3. Build property cards, compliance timelines, inspections, repair details and financial lists using the same components and states.
4. Integrate the navigation, safe-area and sticky-screen foundations into the actual app. Complete focus restoration and deep links; verify keyboard avoidance, unsaved-work protection, cancelled back gestures and repeated navigation.
5. Implement photo capture, full-screen viewing, zoom, selection, compression, upload retry and offline drafts. The current viewer is a presentation placeholder.
6. Bind loading indicators to actual operations, preserve existing content during refresh and provide recoverable error states. Skeleton geometry should match the final screen.
7. Test representative low-powered Android devices and iPhones for dropped frames, scrolling, memory, large photos, voice sessions and background/foreground transitions. Set measured budgets before claiming a frame-rate guarantee.
8. Validate VoiceOver, TalkBack, reduced motion, large text, contrast, touch targets, keyboard behaviour and accessible focus after sheets open or close.

## Transition policy

Detail pages use the platform-native push and back behaviour. Short forms use a native form sheet with reviewed detents. Photo viewing uses full-screen presentation; zoom is a separate implementation. Completion can use a short fade and a deliberate navigation action so Back does not reopen a submitted form. Main tabs should preserve their own history and scroll positions, with restrained content changes. Reduced-motion preferences suppress custom animation; actual native behaviour must be verified per platform.

The examples use stable native-stack options. Do not confuse these visual transitions with Expo Router's separate experimental concurrent-navigation APIs. Do not adopt experimental shared-element or concurrent features as launch requirements without a compatibility and interaction test.

Sources: [Expo Stack](https://docs.expo.dev/router/advanced/stack/), [React Navigation native stack](https://reactnavigation.org/docs/native-stack-navigator/), [Expo concurrent navigation documentation](https://docs.expo.dev/router/advanced/navigation-transitions/).

## Decision

The stack is capable enough; the remaining investment is in the design system, real workflows and verified behaviour. A different UI toolkit would not remove that work. Continue with the current direction and test one complete property-to-inspection-to-expense journey before treating the toolkit as ready for all screens.
