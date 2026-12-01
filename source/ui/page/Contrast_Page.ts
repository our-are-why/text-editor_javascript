import type { _Kind_Scheme_ } from "./Message_Frame.ts"

export {
  type _Contrast_Page_,
  type _ContrastMap__Kind_Scheme_,
  CONTRASTMAP__KIND_SCHEME,
  contrastedBy__System,
  type _Api___contrastedBy__System_,
  QUERY_CONTRAST_MORE
}

// how much contrast the page asks of its views, as their containers'
// data-contrast says it, the words the system's own media feature uses:
// more, drawn in doctor's high contrast, or none asked
type _Contrast_Page_ = "more" | "no-preference"

type _ContrastMap__Kind_Scheme_ = {
  [Kind in _Kind_Scheme_]: _Contrast_Page_
}

// framed, as VS Code frames it, the contrast each kind of its theme asks
// for: more in high contrast, light or dark, whatever the system says, as
// VS Code's theme is what's drawn around it
const CONTRASTMAP__KIND_SCHEME: _ContrastMap__Kind_Scheme_ = {
  LIGHT: "no-preference",
  DARK: "no-preference",
  HIGH_CONTRAST_DARK: "more",
  HIGH_CONTRAST_LIGHT: "more"
}

interface _Api___contrastedBy__System_ {
  element_Contrast: HTMLElement
  mediaQueryList: MediaQueryList
}

// where nothing frames the page, the contrast the system asks for, more
// where it asks for more contrast, or forces its colours, as Windows'
// contrast themes do, set on the page as the system says it and again as
// it changes
function contrastedBy__System({
  element_Contrast,
  mediaQueryList
}: _Api___contrastedBy__System_): void {
  const contrasted = () => {
    const contrast: _Contrast_Page_ = mediaQueryList.matches ? "more" : "no-preference"
    element_Contrast.dataset["contrast"] = contrast
  }
  contrasted()
  mediaQueryList.addEventListener(
    "change",
    contrasted
  )
}

const QUERY_CONTRAST_MORE = "(prefers-contrast: more), (forced-colors: active)"
