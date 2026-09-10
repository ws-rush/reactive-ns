/// <reference types="vite/client" />
/// <reference path="./node_modules/@nativescript/types/index.d.ts" />
import 'react';

declare module 'react' {
  interface HTMLAttributes<T> {
    text?: string | number | null;
    textWrap?: boolean | string;
    onTap?: (args?: any) => void;
    [customProp: string]: any;
  }

  interface SVGAttributes<T> {
    [customProp: string]: any;
  }

  namespace JSX {
    interface IntrinsicElements {
      actionbar: any;
      actionitem: any;
      navigationbutton: any;
      prop: any;
      keyprop: any;
      stacklayout: any;
      gridlayout: any;
      scrollview: any;
      contentview: any;
      flexboxlayout: any;
      docklayout: any;
      wraplayout: any;
      absolutelayout: any;
      page: any;
      frame: any;
      label: any;
      button: any;
      textfield: any;
      textview: any;
      image: any;
      switch: any;
      slider: any;
      progress: any;
      activityindicator: any;
      listview: any;
      listpicker: any;
      datepicker: any;
      timepicker: any;
      webview: any;
      htmlview: any;
      searchbar: any;
      segmentedbar: any;
      segmentedbaritem: any;
      tabview: any;
      tabviewitem: any;
      formattedstring: any;
      span: any;
      svgview: any;
      SVGView: any;
      'ns-svg-view': any;
      [elemName: string]: any;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      actionbar: any;
      actionitem: any;
      navigationbutton: any;
      prop: any;
      keyprop: any;
      stacklayout: any;
      gridlayout: any;
      scrollview: any;
      contentview: any;
      flexboxlayout: any;
      docklayout: any;
      wraplayout: any;
      absolutelayout: any;
      page: any;
      frame: any;
      label: any;
      button: any;
      textfield: any;
      textview: any;
      image: any;
      switch: any;
      slider: any;
      progress: any;
      activityindicator: any;
      listview: any;
      listpicker: any;
      datepicker: any;
      timepicker: any;
      webview: any;
      htmlview: any;
      searchbar: any;
      segmentedbar: any;
      segmentedbaritem: any;
      tabview: any;
      tabviewitem: any;
      formattedstring: any;
      span: any;
      svgview: any;
      SVGView: any;
      'ns-svg-view': any;
      [elemName: string]: any;
    }
  }
}
