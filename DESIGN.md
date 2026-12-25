# Design

Adapted from the Nike analysis on [getdesign.md](https://getdesign.md/nike/design-md). TrendLama is not affiliated with Nike.

- **Photos lead.** Products sit on `cloud` (#f8f8f8), edge to edge, with no card borders or shadows.
- **Black and white interface.** `ink` (#111111) on white. Selected means black with white text.
- **One brand colour.** `sun` (#fac23c), taken from the logo: the home hero, count badges and the demo notice.
- **Red is for money off and errors only.** `sale` (#d30005).
- **Type.** Inter for everything. Anton, in capitals, for the home headline only.
- **Shapes.** Buttons and chips are pills. Photos are square-cornered. Inputs and size buttons have an 8px radius.
- **Stripe's fields** copy the look of `Field`. They sit in a frame that can't read our CSS, so their colours and sizes are repeated in `src/lib/stripe.ts`.
- **Touch.** Controls are at least 44px tall. Colour swatches are 36px with a 20px dot.
