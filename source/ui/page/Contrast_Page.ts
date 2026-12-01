export {
  type _Contrast_Page_,
  contrastedBy__System,
  type _Api___contrastedBy__System_,
  QUERY_CONTRAST_MORE
}

// how much contrast the page asks of its views, as their containers'
// data-contrast says it, the words the system's own media feature uses:
// more, drawn in doctor's high contrast, or none asked; told by what frames
// the page, or, nothing framing it, asked of the system
type _Contrast_Page_ = "more" | "no-preference"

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
