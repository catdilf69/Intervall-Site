import AppKit
import CoreText

// Reproducible brand artwork, using the same logo and typeface as the site.
let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let fontURL = root.appendingPathComponent("assets/wide.otf")
CTFontManagerRegisterFontsForURL(fontURL as CFURL, .process, nil)
let descriptors = CTFontManagerCreateFontDescriptorsFromURL(fontURL as CFURL) as! [CTFontDescriptor]
let fontName = CTFontDescriptorCopyAttribute(descriptors[0], kCTFontNameAttribute) as! String
let width = 1200, height = 630
let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: width, pixelsHigh: height, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
let background = NSColor(srgbRed: 240/255, green: 243/255, blue: 236/255, alpha: 1)
let ink = NSColor(srgbRed: 10/255, green: 29/255, blue: 29/255, alpha: 1)
background.setFill()
NSRect(x: 0, y: 0, width: width, height: height).fill()

let logo = NSImage(contentsOf: root.appendingPathComponent("assets/undertow-display.svg"))!
logo.draw(in: NSRect(x: 704, y: 116, width: 430, height: 398))

func label(_ text: String, x: CGFloat, y: CGFloat, font: NSFont, tracking: CGFloat = 0) {
    (text as NSString).draw(at: NSPoint(x: x, y: y), withAttributes: [
        .font: font, .foregroundColor: ink, .kern: tracking
    ])
}
label("IPHONE + APPLE WATCH", x: 73, y: 418, font: .systemFont(ofSize: 20, weight: .semibold), tracking: 2)
label("Intervall", x: 64, y: 221, font: NSFont(name: fontName, size: 144)!, tracking: -4)
label("A focused interval timer for whatever moves you.", x: 73, y: 182, font: .systemFont(ofSize: 25))
NSGraphicsContext.restoreGraphicsState()
try bitmap.representation(using: .png, properties: [:])!.write(to: root.appendingPathComponent("assets/intervall-share-v2.png"))
