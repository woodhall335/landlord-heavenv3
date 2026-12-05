# Landlord Heaven UI foundation

## Page-specific scroll stories

The four sections now have separate scenes, content and motion. `sectionScenePresets` describes the library; the older `sharedElementPresets` name remains an alias for existing imports.

| Section | Component | Visual story |
| --- | --- | --- |
| Property | `SharedElementReveal` | Exterior photograph pulls back into the dashboard |
| Inspections | `InspectionEvidenceScene` | Room photo, detail photo and condition notes assemble into evidence |
| Expenses | `ReceiptExtractionScene` | Scan line crosses a receipt; extracted details enter a review card |
| Documents | `DocumentFilingScene` | Separate inventory, certificate and tenancy records gather into a folder |

Only the property story uses a phone and exterior photograph. Inspection imagery is supplied through `roomImage` and optional `detailImage`. Receipt data is passed through `supplier`, `amount` and `category`. The filing scene accepts `propertyLabel` and up to three document titles. Each new scene takes a normalised `progress` shared value and explicit `width`/`height`; the caller keeps the stage pinned and connects scrolling to progress. The component exposes a concise accessibility label while the containing page owns the real workflow.

`inspectionSceneState`, `receiptSceneState` and `documentSceneState` export the sequencing rules for testing or additional native compositions. Reduced motion shows the completed composition immediately and suppresses the scan sweep. These are visual components: OCR, saving records and uploading evidence remain separate application responsibilities. Native device verification remains outstanding.

### Property shared-element reveal

The pattern is a **scroll-driven shared-element transition**, specifically a **pinned zoom-out reveal**. A broader page using several of these sections is often described as scroll storytelling or scrollytelling. In this toolkit, the reusable native component is `SharedElementReveal`.

The same child stays mounted throughout. At the opening, the shared image or paper area covers the stage. Scrolling reduces the scale and translation until the surrounding device reaches its final position. This preserves visual continuity. A restrained supporting highlight can enter afterwards.

The property reveal keeps the same house image mounted from the opening photograph to its final position inside the device. The other three scenes use the dedicated components above.

### Native integration

`SharedElementReveal` accepts `stage` dimensions, the final device `frame` rectangle, an `element` rectangle relative to that device, a Reanimated `scroll` shared value, and pixel offsets `start`/`end`. Measure the layout again when orientation, font scaling or content changes. `coverPullbackGeometry` calculates a transform for React Native's centre transform origin; `samplePullback` provides clamped smooth interpolation. The browser preview uses its own top-left-origin equivalent.

```tsx
<View style={{ flex: 1, overflow: 'hidden' }}>
  <SharedElementReveal
    stage={stageSize}
    frame={deviceRect}
    element={measuredPhotoRect}
    scroll={scrollY}
    start={0}
    end={stageSize.height}
  >
    <PropertyDevicePreview />
  </SharedElementReveal>
  {/* A scroll source updates scrollY while this stage stays stationary. */}
</View>
```

`examples/SharedElementGallery.tsx` is a standalone development root demonstrating all four distinct scenes. Supply a visual preview appropriate to the section. Keep functional inputs outside the transformed preview. The shared-element component renders the settled view when reduced motion is enabled or the scroll range is invalid; unsupported geometry, including excessive scale, also falls back to the settled view. It has no autoplay or play control.

Use this selectively for onboarding or section introductions, keeping normal app tasks directly accessible. The browser study and geometry tests cover continuity and responsive placement. Native rendering, image sharpness, gesture behaviour, accessibility and performance still require physical iOS/Android checks before release. No persistence, OCR or filing integration is implemented by these visual examples.

## Photographic scroll stories

`PhotoStoryScreen` uses a restrained layered composition: one faint photographic property backdrop, a persistent primary device and one supporting product layer at a time. Secondary layers fade out before the next arrives, avoiding the earlier four-layer pile-up. This retains depth without returning to full-frame image swaps. `PhotoChapter.visual` accepts a product preview; `image` is available for a photograph. `rise`, `slide` and `zoom` add small reveal movements; plain fade aliases remain accepted. Chapter offsets are measured from layout so scaled text can expand each chapter. Native narrative text scrolls naturally over an opaque reading surface; the browser design study pins and changes the accompanying copy. Neither implementation connects these example previews to real records or actions.

The custom AI-generated concept photographs and phone hardware live in `assets/photo-story/`. They depict fictional imagery, not customer evidence. The current concept, **Your property. In perspective.**, uses a single property overview with concise compliance, expense and Ask Heaven highlights. `examples/PhotoStoryGallery.tsx` demonstrates the native composition. Supply real property photos only where their use is appropriate and authorised. Reduced motion reveals layers directly without translation, zoom or rotation. No autoplay, scroll locking or forced snapping is used.

Use this treatment for onboarding, product introductions and a property overview. Keep frequent tasks, ledgers and form completion in the conventional toolkit screens. The native gallery still requires iOS/Android device verification, including large text, image loading and scroll performance. All chapter images are mounted in this bounded story; it is not a virtualised photo feed.

Version 0.4 adds ten reusable UI components, a light token system, a themed React Native Paper provider and a native toolkit gallery alongside the existing motion and navigation library.

## Components

| Component | Purpose |
| --- | --- |
| AppUIProvider | Apply the light Paper theme and shared motion preference |
| AppText | System typography with semantic size variants and font scaling |
| InsetGroup | Rounded grouped-list surface |
| InsetRow | Static or actionable row with optional leading content, secondary text and value |
| StatusPill | Labelled neutral, success or warning status |
| PrimaryAction | Consistent primary button with disabled state and press feedback |
| FormField | Themed Paper text input with an accessible inline error |
| MetricPair | Two financial or operational summaries that can wrap at narrow widths |
| StickySectionScreen | Detail-screen structure with large title, compact title on scroll, sticky headers, refresh support and action dock |
| PremiumSectionList | Virtualised native section list for large portfolios and ledgers |

The exported `ui` tokens define colour, spacing, corner radius and typography. `landlordTheme` supplies the standard control theme. Keep components and templates on these tokens instead of introducing isolated colours and dimensions.

## Sticky sections

`StickySectionScreen` renders a single introduction child, then alternating direct section-header and section-content children. `sectionHeaderIndices` provides the corresponding native scroll-view indices. Headers remain beneath the compact navigation bar and are pushed out by the next section. The action dock is outside the scroll view, so content is not covered by an overlaid action.

The large title remains the accessible heading. Its measured layout controls the compact visual title, which is hidden from the accessibility tree to avoid reading the same heading twice. Larger text changes the measured title size and section geometry. Reduced-motion mode replaces the compact-title fade with a direct state change; scrolling itself remains available.

Use this structure for bounded property or form screens. Use `PremiumSectionList` for a long transaction history, large portfolio or unbounded collection; it uses the platform's virtualised section list rather than mounting every record. Keep editing state in the screen/store so offscreen list rows can be recycled safely.

## Mount the example

Mount `examples/ToolkitGallery.tsx` as a development screen. It includes the safe-area and UI providers. Hide the enclosing native-stack header to avoid two navigation bars. In a full app, place providers at the application root and reuse the screen component inside the navigator instead of repeatedly nesting providers.

The example contains fictional property records, sticky tenancy/compliance/repair/expense/history sections, Paper fields and a sample validation action. The action displays a review message; it does not persist an expense or contact a customer.

## Material and platform styling

Paper supplies the standard text-input behaviour and theme infrastructure. The screen layout, grouped lists, title hierarchy, status pills, spacing and action dock are Landlord Heaven components. Default platform fonts are retained, rather than bundling Apple's proprietary system font for other platforms.

Native headers and docks currently use opaque light surfaces for legibility and consistent behaviour. The browser preview uses translucent CSS surfaces and backdrop blur where supported, with a filled fallback. It is a visual approximation, not evidence that a native glass material has been implemented. Add platform blur only after compatibility, reduced-transparency and device performance checks.

## Validation and remaining integration

Native type checking covers the provider, controls, sticky screen and virtualised list. Pure checks cover sticky-index boundaries and direct-child ordering assumptions. Browser geometry checks verify the pinned header, compact title, stationary dock, checklist retention, form validation, reduced motion and horizontal fit at four viewport widths with two text sizes.

Still verify native pinned-header interaction, safe areas, keyboard behaviour, screen-reader focus, large system text, platform back gestures and scrolling performance on actual iOS and Android devices. The four browser screens are a toolkit demonstrator; they do not add the entire landlord app or its backend integration.
