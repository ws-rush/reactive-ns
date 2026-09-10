import { registerElement, scope } from 'dominative';
import { SVGView } from '@nativescript-community/ui-svg';

// --- Patch SVGView to apply CSS `color` to SVG `currentColor` ---
// SVGView renders SVG on a canvas, so CSS `color` has no effect on the SVG
// content by default. We monkey-patch handleSrc to replace `currentColor` with the
// resolved CSS color hex value, and listen for color property changes.

const _origHandleSrc = (SVGView.prototype as any).handleSrc;

(SVGView.prototype as any).handleSrc = function (value: any) {
  // Store the raw template (may be a string, Promise, function, etc.)
  this.__svgTemplate = value;

  if (typeof value === 'string') {
    value = this.__applySvgColor(value);
  }

  return _origHandleSrc.call(this, value);
};

// Replace `currentColor` placeholders with the resolved CSS color
(SVGView.prototype as any).__applySvgColor = function (svg: string) {
  if (typeof svg === 'string' && /currentColor/i.test(svg) && this.color) {
    const hex = this.color.hex || (typeof this.color === 'string' ? this.color : null);
    if (hex) {
      return svg.replace(/currentColor/gi, hex);
    }
  }
  return svg;
};

// Re-render SVG when CSS color changes
(SVGView.prototype as any).__svgOnColorChanged = function () {
  const tpl = this.__svgTemplate;
  if (typeof tpl === 'string' && /currentColor/i.test(tpl)) {
    const colored = this.__applySvgColor(tpl);
    _origHandleSrc.call(this, colored);
  }
};

// Hook into NativeScript view lifecycle
const _origOnLoaded = SVGView.prototype.onLoaded;
SVGView.prototype.onLoaded = function () {
  _origOnLoaded.call(this);
  // Apply any CSS color that resolved before loaded
  (this as any).__svgOnColorChanged();
  // Listen for future color changes (dynamic className, etc.)
  this.on('propertyChange', (this as any).__svgColorPropHandler, this);
};

const _origOnUnloaded = SVGView.prototype.onUnloaded;
SVGView.prototype.onUnloaded = function () {
  this.off('propertyChange', (this as any).__svgColorPropHandler, this);
  _origOnUnloaded.call(this);
};

(SVGView.prototype as any).__svgColorPropHandler = function (args: any) {
  if (args.propertyName === 'color') {
    const target = this || args.object;
    target?.__svgOnColorChanged?.();
  }
};

// Register element in dominative
const SVGViewElement = registerElement('SVGView', SVGView);
scope['svgview'] = SVGViewElement;
scope['ns-svg-view'] = SVGViewElement;

export { SVGView };
