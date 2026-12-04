import { registerElement, scope } from 'dominative';
import { SVGView } from '@nativescript-community/ui-svg';


const _origHandleSrc = (SVGView.prototype as any).handleSrc;

(SVGView.prototype as any).handleSrc = function (value: any) {
  this.__svgTemplate = value;

  if (typeof value === 'string') {
    value = this.__applySvgColor(value);
  }

  return _origHandleSrc.call(this, value);
};

(SVGView.prototype as any).__applySvgColor = function (svg: string) {
  if (typeof svg === 'string' && /currentColor/i.test(svg) && this.color) {
    const hex = this.color.hex || (typeof this.color === 'string' ? this.color : null);
    if (hex) {
      return svg.replace(/currentColor/gi, hex);
    }
  }
  return svg;
};

(SVGView.prototype as any).__svgOnColorChanged = function () {
  const tpl = this.__svgTemplate;
  if (typeof tpl === 'string' && /currentColor/i.test(tpl)) {
    const colored = this.__applySvgColor(tpl);
    _origHandleSrc.call(this, colored);
  }
};

const _origOnLoaded = SVGView.prototype.onLoaded;
SVGView.prototype.onLoaded = function () {
  _origOnLoaded.call(this);
  (this as any).__svgOnColorChanged();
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

const SVGViewElement = registerElement('SVGView', SVGView);
Object.assign(scope, {
  svgview: SVGViewElement,
  'ns-svg-view': SVGViewElement,
});

export { SVGView };
