/**
 * @param {string} source
 * @returns {string}
 */
export const buildProxiedExtensionScript = (source) => {
  return `;((__luminaRealWindow, __luminaRealDocument) => {
  const __luminaBlockedGlobalNames = new Set(["__TAURI__", "__TAURI_INTERNALS__"]);
  const __luminaBlockedPropertyNames = new Set(["constructor"]);
  const __luminaTauriStub = Object.freeze({});
  let __luminaWindowProxy;
  let __luminaDocumentProxy;

  const __luminaProxyHandler = {
    get(target, prop) {
      const key = String(prop);

      if (__luminaBlockedGlobalNames.has(key)) {
        return __luminaTauriStub;
      }

      if (__luminaBlockedPropertyNames.has(key)) {
        return undefined;
      }

      if (key === "window" || key === "self" || key === "globalThis") {
        return __luminaWindowProxy;
      }

      if (key === "parent" || key === "top" || key === "frames") {
        return undefined;
      }

      if (key === "document") {
        return __luminaDocumentProxy;
      }

      const value = Reflect.get(target, prop, target);
      if (typeof value === "function") {
        return value.bind(target);
      }

      return value;
    },
    has(target, prop) {
      if (__luminaBlockedPropertyNames.has(String(prop))) {
        return true;
      }

      if (__luminaBlockedGlobalNames.has(String(prop))) {
        return true;
      }

      return Reflect.has(target, prop);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (__luminaBlockedPropertyNames.has(String(prop))) {
        return {
          configurable: true,
          enumerable: false,
          writable: false,
          value: undefined,
        };
      }

      if (__luminaBlockedGlobalNames.has(String(prop))) {
        return {
          configurable: true,
          enumerable: false,
          writable: false,
          value: __luminaTauriStub,
        };
      }

      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  };

  __luminaWindowProxy = new Proxy(__luminaRealWindow, __luminaProxyHandler);
  __luminaDocumentProxy = new Proxy(__luminaRealDocument, {
    get(target, prop) {
      if (__luminaBlockedPropertyNames.has(String(prop))) {
        return undefined;
      }

      if (String(prop) === "defaultView") {
        return __luminaWindowProxy;
      }

      const value = Reflect.get(target, prop, target);
      if (typeof value === "function") {
        return value.bind(target);
      }

      return value;
    },
    has(target, prop) {
      if (__luminaBlockedPropertyNames.has(String(prop))) {
        return true;
      }

      return Reflect.has(target, prop);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (__luminaBlockedPropertyNames.has(String(prop))) {
        return {
          configurable: true,
          enumerable: false,
          writable: false,
          value: undefined,
        };
      }

      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  });

  const window = __luminaWindowProxy;
  const self = __luminaWindowProxy;
  const globalThis = __luminaWindowProxy;
  const document = __luminaDocumentProxy;
  const parent = undefined;
  const top = undefined;
  const frames = undefined;
  const __TAURI__ = __luminaTauriStub;
  const __TAURI_INTERNALS__ = __luminaTauriStub;

  ((eval, Function) => {${source}\n})(undefined, undefined);
})(window, document);`;
};
