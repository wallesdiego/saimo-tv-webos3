/* Complemento para Chromium 38 (webOS 3.9) - Colar no topo do seu arquivo */
(function (g) {
  "use strict";

  // 1. Symbol e Symbol.for (Obrigatório para React 19)
  if (typeof g.Symbol !== "function") {
    var id = 0, reg = {};
    var Sym = function Symbol(desc) {
      if (this instanceof Sym) throw new TypeError("Symbol is not a constructor");
      return "@@sym:" + (desc === undefined ? "" : String(desc)) + ":" + (++id);
    };
    Sym.for = function (k) { k = String(k); return reg[k] || (reg[k] = Sym(k)); };
    Sym.keyFor = function (s) { for (var k in reg) if (reg[k] === s) return k; };
    Sym.iterator = Sym("Symbol.iterator");
    Sym.toPrimitive = Sym("Symbol.toPrimitive");
    Sym.toStringTag = Sym("Symbol.toStringTag");
    g.Symbol = Sym;
  } else {
    if (!Symbol.for) { var r = {}; Symbol.for = function (k) { return r[k] || (r[k] = Symbol(k)); }; }
    if (!Symbol.iterator) Symbol.iterator = Symbol("Symbol.iterator");
    if (!Symbol.toPrimitive) Symbol.toPrimitive = Symbol("Symbol.toPrimitive");
    if (!Symbol.toStringTag) Symbol.toStringTag = Symbol("Symbol.toStringTag");
  }

  // 2. Set e Map aceitando Arrays no construtor (ex: new Set([...]))
  try {
    if ((new Set([1, 2])).size !== 2) {
      var NativeSet = g.Set;
      g.Set = function Set(it) {
        var s = new NativeSet();
        if (it != null) {
          var arr = Array.isArray(it) ? it : Array.from(it);
          for (var i = 0; i < arr.length; i++) s.add(arr[i]);
        }
        return s;
      };
    }
  } catch (e) {}

  try {
    if ((new Map([["a", 1]])).get("a") !== 1) {
      var NativeMap = g.Map;
      g.Map = function Map(it) {
        var m = new NativeMap();
        if (it != null) {
          var arr = Array.isArray(it) ? it : Array.from(it);
          for (var i = 0; i < arr.length; i++) if (arr[i]) m.set(arr[i][0], arr[i][1]);
        }
        return m;
      };
    }
  } catch (e) {}

  // 3. String.prototype.normalize (para buscas sem acento)
  if (!String.prototype.normalize) {
    String.prototype.normalize = function () {
      return String(this)
        .replace(/[áàãâä]/g, "a").replace(/[ÁÀÃÂÄ]/g, "A")
        .replace(/[éèêë]/g, "e").replace(/[ÉÈÊË]/g, "E")
        .replace(/[íìîï]/g, "i").replace(/[ÍÌÎÏ]/g, "I")
        .replace(/[óòõôö]/g, "o").replace(/[ÓÒÕÔÖ]/g, "O")
        .replace(/[úùûü]/g, "u").replace(/[ÚÙÛÜ]/g, "U")
        .replace(/ç/g, "c").replace(/Ç/g, "C")
        .replace(/ñ/g, "n").replace(/Ñ/g, "N");
    };
  }

  // 3a. [corrigido] TVs LG Full HD (ex.: 32/43LJ5500) só exibem 1280x720 da tela gráfica,
  //     mas a janela continua dizendo 1920x1080 — a interface aparecia cortada em 2/3.
  //     Aqui descobrimos se o modelo é Full HD e, se for, reduzimos tudo para 2/3 (1920 → 1280).
  //     Nas TVs UHD (ex.: UJ6300) nada muda. Para forçar: localStorage "saimo_escala_tela" = "0.6667" ou "1".
  (function () {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    var aplicar = function (k) {
      if (!(k > 0)) return;
      window.__saimoEscalaTela = k;
      try { document.documentElement.style.zoom = String(k); } catch (e) {}
    };
    // pacote FHD (resolution 1280x720 no appinfo.json): escala fixa definida no index.html
    if (window.__saimoEscalaFixa > 0) { aplicar(window.__saimoEscalaFixa); return; }
    try {
      var forcada = parseFloat(localStorage.getItem("saimo_escala_tela"));
      if (forcada > 0) { aplicar(forcada); return; }
    } catch (e) {}
    var decidido = false;
    var decidir = function (fullHd) {
      if (decidido) return;
      decidido = true;
      if (fullHd) aplicar(0.6667);
    };
    // 1) o navegador já informa uma tela gráfica pequena
    try {
      if (window.screen && screen.width > 0 && screen.width <= 1280) { decidir(true); return; }
    } catch (e) {}
    // 2) pergunta ao sistema da TV (mesma consulta que a biblioteca oficial webOSTV.js usa)
    try {
      if (typeof PalmServiceBridge !== "undefined") {
        var ponte = new PalmServiceBridge();
        ponte.onservicecallback = function (msg) {
          try {
            var r = typeof msg === "string" ? JSON.parse(msg) : msg;
            if (r && r.UHD !== undefined) decidir(String(r.UHD) !== "true");
          } catch (e) {}
        };
        ponte.call("luna://com.webos.service.tv.systemproperty/getSystemInfo", JSON.stringify({ keys: ["UHD", "modelName"] }));
        window.__saimoPonteTela = ponte; // mantém a ponte viva até a resposta chegar
      }
    } catch (e) {}
  })();

  // 3b. [desempenho] esconde os fundos em tela cheia (topo das telas e página do filme)
  if (typeof document !== "undefined") {
    var stBg = document.createElement("style");
    stBg.textContent = ".tv-hero-bg, #hero-bg, .tv-ficha-backdrop { display: none !important; }";
    (document.head || document.documentElement).appendChild(stBg);
  }
})(typeof window !== "undefined" ? window : this);
(function (g) {
    if (g.URLSearchParams) return;
    function decode(value) {
        try { return decodeURIComponent(String(value).replace(/\+/g, ' ')); }
        catch (e) { return String(value).replace(/\+/g, ' '); }
    }
    function encode(value) {
        return encodeURIComponent(String(value)).replace(/[!'()~]/g, function (c) {
            return '%' + c.charCodeAt(0).toString(16).toUpperCase();
        }).replace(/%20/g, '+');
    }
    function Params(init) {
        this._pairs = [];
        this._onChange = null;
        var i, pair, text, parts;
        if (init instanceof Params) {
            this._pairs = init._pairs.slice();
        } else if (typeof init === 'string') {
            text = init.charAt(0) === '?' ? init.slice(1) : init;
            if (text) {
                parts = text.split('&');
                for (i = 0; i < parts.length; i++) {
                    if (!parts[i]) continue;
                    pair = parts[i].split('=');
                    this._pairs.push([decode(pair.shift()), decode(pair.join('='))]);
                }
            }
        } else if (init && typeof init.length === 'number') {
            for (i = 0; i < init.length; i++) this._pairs.push([String(init[i][0]), String(init[i][1])]);
        } else if (init && typeof init === 'object') {
            for (var key in init) if (Object.prototype.hasOwnProperty.call(init, key)) this._pairs.push([key, String(init[key])]);
        }
    }
    Params.prototype._changed = function () { if (this._onChange) this._onChange(this); };
    Params.prototype.append = function (key, value) { this._pairs.push([String(key), String(value)]); this._changed(); };
    Params.prototype.delete = function (key) {
        key = String(key);
        this._pairs = this._pairs.filter(function (pair) { return pair[0] !== key; });
        this._changed();
    };
    Params.prototype.get = function (key) {
        key = String(key);
        for (var i = 0; i < this._pairs.length; i++) if (this._pairs[i][0] === key) return this._pairs[i][1];
        return null;
    };
    Params.prototype.getAll = function (key) {
        key = String(key);
        return this._pairs.filter(function (pair) { return pair[0] === key; }).map(function (pair) { return pair[1]; });
    };
    Params.prototype.has = function (key) {
        key = String(key);
        for (var i = 0; i < this._pairs.length; i++) if (this._pairs[i][0] === key) return true;
        return false;
    };
    Params.prototype.set = function (key, value) {
        key = String(key); value = String(value);
        var next = [], inserted = false;
        for (var i = 0; i < this._pairs.length; i++) {
            if (this._pairs[i][0] !== key) next.push(this._pairs[i]);
            else if (!inserted) { next.push([key, value]); inserted = true; }
        }
        if (!inserted) next.push([key, value]);
        this._pairs = next; this._changed();
    };
    Params.prototype.sort = function () {
        this._pairs.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
        this._changed();
    };
    Params.prototype.forEach = function (callback, thisArg) {
        for (var i = 0; i < this._pairs.length; i++) callback.call(thisArg, this._pairs[i][1], this._pairs[i][0], this);
    };
    Params.prototype.toString = function () {
        return this._pairs.map(function (pair) { return encode(pair[0]) + '=' + encode(pair[1]); }).join('&');
    };
    g.URLSearchParams = Params;
    if (g.URL && g.URL.prototype) {
        try {
            Object.defineProperty(g.URL.prototype, 'searchParams', {
                configurable: true,
                get: function () {
                    var url = this, params = new Params(this.search || '');
                    params._onChange = function (changed) { url.search = changed.toString(); };
                    return params;
                }
            });
        } catch (e) { }
    }
})(typeof window !== 'undefined' ? window : this);

"use strict";
(function (g) {
    'use strict';
    var OP = Object.prototype, hasOwn = OP.hasOwnProperty;
    function def(obj, name, fn) {
        if (obj && !obj[name]) {
            try {
                Object.defineProperty(obj, name, { value: fn, configurable: true, writable: true, enumerable: false });
            }
            catch (e) {
                obj[name] = fn;
            }
        }
    }
    function toInt(n) { n = Number(n) || 0; return n < 0 ? Math.ceil(n) : Math.floor(n); }
    function sameValueZero(a, b) { return a === b || (a !== a && b !== b); }
    def(Object, 'assign', function (t) {
        if (t == null)
            throw new TypeError('Cannot convert undefined or null to object');
        var to = Object(t);
        for (var i = 1; i < arguments.length; i++) {
            var s = arguments[i];
            if (s != null)
                for (var k in s)
                    if (hasOwn.call(s, k))
                        to[k] = s[k];
        }
        return to;
    });
    def(Object, 'entries', function (o) { var r = []; for (var k in o)
        if (hasOwn.call(o, k))
            r.push([k, o[k]]); return r; });
    def(Object, 'values', function (o) { var r = []; for (var k in o)
        if (hasOwn.call(o, k))
            r.push(o[k]); return r; });
    def(Object, 'fromEntries', function (it) {
        var o = {};
        var arr = Array.from(it);
        for (var i = 0; i < arr.length; i++)
            o[arr[i][0]] = arr[i][1];
        return o;
    });
    def(Number, 'EPSILON', Math.pow(2, -52));
    def(Number, 'MAX_SAFE_INTEGER', 9007199254740991);
    def(Number, 'MIN_SAFE_INTEGER', -9007199254740991);
    def(Number, 'isInteger', function (v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; });
    def(Number, 'isSafeInteger', function (v) { return Number.isInteger(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER; });
    def(Number, 'isFinite', function (v) { return typeof v === 'number' && isFinite(v); });
    def(Number, 'isNaN', function (v) { return v !== v; });
    def(Number, 'parseFloat', parseFloat);
    def(Number, 'parseInt', parseInt);
    def(Math, 'trunc', function (v) { v = +v; return isFinite(v) ? (v < 0 ? Math.ceil(v) : Math.floor(v)) : v; });
    def(Math, 'sign', function (v) { v = +v; return v === 0 || v !== v ? v : (v > 0 ? 1 : -1); });
    def(Math, 'log2', function (v) { return Math.log(v) / Math.LN2; });
    def(Math, 'log10', function (v) { return Math.log(v) / Math.LN10; });
    var SP = String.prototype;
    def(SP, 'includes', function (s, pos) { return this.indexOf(s, pos || 0) !== -1; });
    def(SP, 'startsWith', function (s, pos) { pos = toInt(pos); return this.substr(pos, String(s).length) === String(s); });
    def(SP, 'endsWith', function (s, len) {
        var str = String(this);
        s = String(s);
        len = len === undefined || len > str.length ? str.length : toInt(len);
        return str.substring(len - s.length, len) === s;
    });
    def(SP, 'repeat', function (c) {
        c = toInt(c);
        if (c < 0 || c === Infinity)
            throw new RangeError('Invalid count');
        var r = '', s = String(this);
        while (c > 0) {
            if (c & 1)
                r += s;
            c >>= 1;
            s += s;
        }
        return r;
    });
    function pad(str, len, fill, start) {
        str = String(str);
        len = toInt(len);
        fill = fill === undefined ? ' ' : String(fill);
        if (str.length >= len || !fill)
            return str;
        var need = len - str.length, p = fill.repeat(Math.ceil(need / fill.length)).slice(0, need);
        return start ? p + str : str + p;
    }
    def(SP, 'padStart', function (l, f) { return pad(this, l, f, true); });
    def(SP, 'padEnd', function (l, f) { return pad(this, l, f, false); });
    def(SP, 'trimStart', function () { return String(this).replace(/^[\s﻿\xA0]+/, ''); });
    def(SP, 'trimEnd', function () { return String(this).replace(/[\s﻿\xA0]+$/, ''); });
    def(SP, 'trimLeft', SP.trimStart);
    def(SP, 'trimRight', SP.trimEnd);
    def(SP, 'replaceAll', function (a, b) {
        if (a instanceof RegExp)
            return this.replace(a, b);
        return String(this).split(String(a)).join(typeof b === 'function' ? b(a) : b);
    });
    def(String, 'fromCodePoint', function () {
        var out = '';
        for (var i = 0; i < arguments.length; i++) {
            var cp = Number(arguments[i]);
            if (cp <= 0xFFFF)
                out += String.fromCharCode(cp);
            else {
                cp -= 0x10000;
                out += String.fromCharCode((cp >> 10) + 0xD800, (cp % 0x400) + 0xDC00);
            }
        }
        return out;
    });
    var AP = Array.prototype;
    def(Array, 'from', function (src, mapFn, thisArg) {
        if (src == null)
            throw new TypeError('Array.from requires an array-like object');
        var res = [], i;
        var itFn = typeof Symbol === 'function' && Symbol.iterator && src[Symbol.iterator];
        if (typeof itFn === 'function' && typeof src !== 'string') {
            var it = itFn.call(src), step;
            while (!(step = it.next()).done)
                res.push(step.value);
        }
        else if (typeof src === 'string') {
            res = src.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\s\S]/g) || [];
        }
        else {
            var len = toInt(src.length);
            for (i = 0; i < len; i++)
                res.push(src[i]);
        }
        if (mapFn)
            for (i = 0; i < res.length; i++)
                res[i] = mapFn.call(thisArg, res[i], i);
        return res;
    });
    def(Array, 'of', function () { return AP.slice.call(arguments); });
    def(AP, 'includes', function (v, from) {
        var len = this.length >>> 0, i = toInt(from);
        if (i < 0)
            i = Math.max(len + i, 0);
        for (; i < len; i++)
            if (sameValueZero(this[i], v))
                return true;
        return false;
    });
    def(AP, 'find', function (fn, t) { for (var i = 0; i < this.length; i++)
        if (fn.call(t, this[i], i, this))
            return this[i]; });
    def(AP, 'findIndex', function (fn, t) { for (var i = 0; i < this.length; i++)
        if (fn.call(t, this[i], i, this))
            return i; return -1; });
    def(AP, 'findLast', function (fn, t) { for (var i = this.length - 1; i >= 0; i--)
        if (fn.call(t, this[i], i, this))
            return this[i]; });
    def(AP, 'findLastIndex', function (fn, t) { for (var i = this.length - 1; i >= 0; i--)
        if (fn.call(t, this[i], i, this))
            return i; return -1; });
    def(AP, 'fill', function (v, s, e) {
        var len = this.length >>> 0;
        s = toInt(s);
        e = e === undefined ? len : toInt(e);
        if (s < 0)
            s = Math.max(len + s, 0);
        if (e < 0)
            e = Math.max(len + e, 0);
        for (var i = s; i < Math.min(e, len); i++)
            this[i] = v;
        return this;
    });
    def(AP, 'flat', function (depth) {
        depth = depth === undefined ? 1 : toInt(depth);
        var out = [];
        (function f(arr, d) { for (var i = 0; i < arr.length; i++) {
            if (Array.isArray(arr[i]) && d > 0)
                f(arr[i], d - 1);
            else
                out.push(arr[i]);
        } })(this, depth);
        return out;
    });
    def(AP, 'flatMap', function (fn, t) { return AP.map.call(this, fn, t).flat(1); });
    def(AP, 'at', function (i) { i = toInt(i); if (i < 0)
        i += this.length; return this[i]; });
    ['Int8Array', 'Uint8Array', 'Uint8ClampedArray', 'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array', 'Float32Array', 'Float64Array'].forEach(function (n) {
        var C = g[n];
        if (!C)
            return;
        var P = C.prototype;
        def(P, 'slice', function (s, e) {
            var len = this.length;
            s = toInt(s);
            e = e === undefined ? len : toInt(e);
            if (s < 0)
                s = Math.max(len + s, 0);
            if (e < 0)
                e = Math.max(len + e, 0);
            s = Math.min(s, len);
            e = Math.min(e, len);
            var out = new C(Math.max(e - s, 0));
            out.set(this.subarray(s, e));
            return out;
        });
        def(P, 'fill', AP.fill);
        ['indexOf', 'lastIndexOf', 'forEach', 'some', 'every', 'reduce', 'reduceRight', 'join', 'find', 'findIndex', 'includes', 'reverse', 'sort'].forEach(function (m) { def(P, m, AP[m]); });
        def(P, 'map', function (fn, t) { var out = new C(this.length); for (var i = 0; i < this.length; i++)
            out[i] = fn.call(t, this[i], i, this); return out; });
        def(P, 'filter', function (fn, t) { var r = []; for (var i = 0; i < this.length; i++)
            if (fn.call(t, this[i], i, this))
                r.push(this[i]); return new C(r); });
        def(C, 'from', function (src, fn, t) { return new C(Array.from(src, fn, t)); });
        def(C, 'of', function () { return new C(AP.slice.call(arguments)); });
    });
    if (g.Promise) {
        def(Promise.prototype, 'finally', function (cb) {
            var P = this.constructor || Promise;
            return this.then(function (v) { return P.resolve(cb()).then(function () { return v; }); }, function (e) { return P.resolve(cb()).then(function () { throw e; }); });
        });
        def(Promise, 'allSettled', function (list) {
            return Promise.all(Array.from(list).map(function (p) {
                return Promise.resolve(p).then(function (v) { return { status: 'fulfilled', value: v }; }, function (r) { return { status: 'rejected', reason: r }; });
            }));
        });
    }
    var EP = g.Element && Element.prototype;
    if (EP) {
        def(EP, 'matches', EP.webkitMatchesSelector || EP.msMatchesSelector);
        def(EP, 'closest', function (sel) {
            var el = this;
            while (el && el.nodeType === 1) {
                if (el.matches(sel))
                    return el;
                el = el.parentElement || el.parentNode;
            }
            return null;
        });
        var toNode = function (n) { return n instanceof Node ? n : document.createTextNode(String(n)); };
        var frag = function (args) { var f = document.createDocumentFragment(); for (var i = 0; i < args.length; i++)
            f.appendChild(toNode(args[i])); return f; };
        [EP, g.Document && Document.prototype, g.DocumentFragment && DocumentFragment.prototype].forEach(function (P) {
            if (!P)
                return;
            def(P, 'append', function () { this.appendChild(frag(arguments)); });
            def(P, 'prepend', function () { this.insertBefore(frag(arguments), this.firstChild); });
        });
        def(EP, 'remove', function () { if (this.parentNode)
            this.parentNode.removeChild(this); });
        def(EP, 'before', function () { if (this.parentNode)
            this.parentNode.insertBefore(frag(arguments), this); });
        def(EP, 'after', function () { if (this.parentNode)
            this.parentNode.insertBefore(frag(arguments), this.nextSibling); });
        def(EP, 'replaceWith', function () { if (this.parentNode)
            this.parentNode.replaceChild(frag(arguments), this); });
        def(EP, 'toggleAttribute', function (n, force) {
            var has = this.hasAttribute(n), want = force === undefined ? !has : !!force;
            if (want) {
                if (!has)
                    this.setAttribute(n, '');
            }
            else if (has)
                this.removeAttribute(n);
            return want;
        });
    }
    if (g.NodeList)
        def(NodeList.prototype, 'forEach', AP.forEach);
    if (g.HTMLCollection)
        def(HTMLCollection.prototype, 'forEach', AP.forEach);
    // [corrigido] Chromium 38 não deixa percorrer NodeList/HTMLCollection como lista
    // ([...lista], for..of). O app faz isso ao abrir a página do filme e quebrava ali,
    // antes de buscar sinopse, elenco, fontes e legendas.
    (function () {
        var iterar = function () {
            var lista = this, i = 0;
            return { next: function () { return i < lista.length ? { value: lista[i++], done: false } : { value: undefined, done: true }; } };
        };
        var tipos = [g.NodeList, g.HTMLCollection, g.DOMTokenList, g.NamedNodeMap, g.FileList, g.DOMStringList];
        for (var k = 0; k < tipos.length; k++) {
            var P = tipos[k] && tipos[k].prototype;
            if (!P) continue;
            try {
                if (typeof Symbol !== "undefined" && Symbol.iterator && !P[Symbol.iterator])
                    Object.defineProperty(P, Symbol.iterator, { value: iterar, configurable: true, writable: true });
                if (!P["@@iterator"])
                    Object.defineProperty(P, "@@iterator", { value: iterar, configurable: true, writable: true });
            } catch (e) {}
        }
    })();
    if (g.DOMTokenList) {
        var tl = document.createElement('div').classList;
        tl.add('a', 'b');
        if (!tl.contains('b')) {
            var oa = DOMTokenList.prototype.add, or = DOMTokenList.prototype.remove;
            DOMTokenList.prototype.add = function () { for (var i = 0; i < arguments.length; i++)
                oa.call(this, arguments[i]); };
            DOMTokenList.prototype.remove = function () { for (var i = 0; i < arguments.length; i++)
                or.call(this, arguments[i]); };
        }
    }
    if (!g.globalThis)
        g.globalThis = g;
    if (!g.AbortController) {
        var AbortSignal = function () { this.aborted = false; this.reason = undefined; this.onabort = null; this._l = []; };
        AbortSignal.prototype.addEventListener = function (t, fn) { if (t === 'abort')
            this._l.push(fn); };
        AbortSignal.prototype.removeEventListener = function (t, fn) { var i = this._l.indexOf(fn); if (i >= 0)
            this._l.splice(i, 1); };
        AbortSignal.prototype.throwIfAborted = function () { if (this.aborted)
            throw this.reason; };
        var AbortController = function () { this.signal = new AbortSignal(); };
        AbortController.prototype.abort = function (reason) {
            var s = this.signal;
            if (s.aborted)
                return;
            s.aborted = true;
            s.reason = reason || makeAbortError();
            var ev = { type: 'abort', target: s };
            if (typeof s.onabort === 'function')
                s.onabort(ev);
            s._l.slice().forEach(function (fn) { try {
                fn(ev);
            }
            catch (e) { } });
        };
        g.AbortController = AbortController;
        g.AbortSignal = AbortSignal;
    }
    function makeAbortError() { var e = new Error('The operation was aborted.'); e.name = 'AbortError'; return e; }
    var BLOCKED = /^blocked:/i;
    function Headers(init) {
        this._m = {};
        if (init instanceof Headers)
            init = init._m;
        if (init)
            for (var k in init)
                if (hasOwn.call(init, k))
                    this._m[k.toLowerCase()] = String(init[k]);
    }
    Headers.prototype.get = function (k) { k = String(k).toLowerCase(); return hasOwn.call(this._m, k) ? this._m[k] : null; };
    Headers.prototype.has = function (k) { return hasOwn.call(this._m, String(k).toLowerCase()); };
    Headers.prototype.set = function (k, v) { this._m[String(k).toLowerCase()] = String(v); };
    Headers.prototype.append = function (k, v) { k = String(k).toLowerCase(); this._m[k] = this._m[k] ? this._m[k] + ', ' + v : String(v); };
    Headers.prototype['delete'] = function (k) { delete this._m[String(k).toLowerCase()]; };
    Headers.prototype.forEach = function (fn, t) { for (var k in this._m)
        fn.call(t, this._m[k], k, this); };
    function Response(body, init) {
        init = init || {};
        this._body = body == null ? '' : body;
        this.status = init.status === undefined ? 200 : init.status;
        this.statusText = init.statusText || '';
        this.ok = this.status >= 200 && this.status < 300;
        this.headers = init.headers instanceof Headers ? init.headers : new Headers(init.headers);
        this.url = init.url || '';
        this.type = 'basic';
        this.redirected = false;
        this.bodyUsed = false;
    }
    function bufToText(buf) {
        if (typeof buf === 'string')
            return buf;
        if (g.TextDecoder)
            return new TextDecoder('utf-8').decode(new Uint8Array(buf));
        var u = new Uint8Array(buf), s = '';
        for (var i = 0; i < u.length; i++)
            s += String.fromCharCode(u[i]);
        try {
            return decodeURIComponent(escape(s));
        }
        catch (e) {
            return s;
        }
    }
    function textToBuf(t) {
        if (typeof t !== 'string')
            return t;
        var s = unescape(encodeURIComponent(t)), u = new Uint8Array(s.length);
        for (var i = 0; i < s.length; i++)
            u[i] = s.charCodeAt(i);
        return u.buffer;
    }
    Response.prototype.text = function () { this.bodyUsed = true; return Promise.resolve(bufToText(this._body)); };
    Response.prototype.json = function () { return this.text().then(JSON.parse); };
    Response.prototype.arrayBuffer = function () { this.bodyUsed = true; return Promise.resolve(textToBuf(this._body)); };
    Response.prototype.blob = function () {
        var ct = this.headers.get('content-type') || '';
        return Promise.resolve(new Blob([textToBuf(this._body)], { type: ct }));
    };
    Response.prototype.clone = function () { return new Response(this._body, { status: this.status, statusText: this.statusText, headers: new Headers(this.headers), url: this.url }); };
    function Request(input, init) {
        if (input instanceof Request) {
            init = Object.assign({}, input, init || {});
            input = input.url;
        }
        init = init || {};
        this.url = String(input);
        this.method = (init.method || 'GET').toUpperCase();
        this.headers = new Headers(init.headers);
        this.body = init.body;
        this.signal = init.signal || null;
        this.credentials = init.credentials || 'same-origin';
    }
    function fetchPolyfill(input, init) {
        return new Promise(function (resolve, reject) {
            var req = new Request(input, init);
            if (BLOCKED.test(req.url)) {
                resolve(new Response('', { status: 404, statusText: 'Removido', url: req.url }));
                return;
            }
            if (req.signal && req.signal.aborted) {
                reject(makeAbortError());
                return;
            }
            var xhr = new XMLHttpRequest();
            xhr.open(req.method, req.url, true);
            xhr.responseType = 'arraybuffer';
            if (req.credentials === 'include')
                xhr.withCredentials = true;
            req.headers.forEach(function (v, k) { try {
                xhr.setRequestHeader(k, v);
            }
            catch (e) { } });
            xhr.onload = function () {
                var h = new Headers();
                (xhr.getAllResponseHeaders() || '').replace(/\r?\n[\t ]+/g, ' ').split(/\r?\n/).forEach(function (line) {
                    var i = line.indexOf(':');
                    if (i > 0)
                        h.append(line.slice(0, i).trim(), line.slice(i + 1).trim());
                });
                var st = xhr.status === 0 ? 200 : xhr.status;
                resolve(new Response(xhr.response, { status: st, statusText: xhr.statusText, headers: h, url: xhr.responseURL || req.url }));
            };
            xhr.onerror = function () { reject(new TypeError(/^https:/i.test(req.url) ? 'falha de conexão ou certificado HTTPS' : 'falha de conexão')); };
            xhr.ontimeout = function () { reject(new TypeError('Network request timed out')); };
            xhr.onabort = function () { reject(makeAbortError()); };
            if (req.signal)
                req.signal.addEventListener('abort', function () { xhr.abort(); });
            xhr.send(req.body == null ? null : req.body);
        });
    }
    if (!g.fetch) {
        g.fetch = fetchPolyfill;
        g.Headers = Headers;
        g.Response = Response;
        g.Request = Request;
    }
    else {
        var nativeFetch = g.fetch;
        g.fetch = function (input, init) {
            var url = typeof input === 'string' ? input : (input && input.url) || '';
            if (BLOCKED.test(url))
                return Promise.resolve(new g.Response('', { status: 404, statusText: 'Removido' }));
            return nativeFetch.apply(this, arguments);
        };
    }
    function supportsFlexGap() {
        if (g.__forceGapShim)
            return false;
        try {
            var d = document.createElement('div');
            d.style.display = 'flex';
            d.style.flexDirection = 'column';
            d.style.rowGap = '1px';
            d.appendChild(document.createElement('div'));
            d.appendChild(document.createElement('div'));
            document.documentElement.appendChild(d);
            var ok = d.scrollHeight === 1;
            d.parentNode.removeChild(d);
            return ok;
        }
        catch (e) {
            return false;
        }
    }
    function gapFallbackCss(css) {
        var out = [];
        var re = /([^{}@]+)\{([^{}]*)\}/g, m;
        while ((m = re.exec(css))) {
            var body = m[2], gm = /(?:^|;)\s*gap\s*:\s*([0-9.]+px)(?:\s+([0-9.]+px))?/.exec(body);
            if (!gm)
                continue;
            var rowGap = gm[1], colGap = gm[2] || gm[1];
            var col = /flex-direction\s*:\s*column/.test(body);
            var sels = m[1].split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            var prop = col ? 'margin-top:' + rowGap : 'margin-left:' + colGap;
            out.push(sels.map(function (s) { return s + '>*+*'; }).join(',') + '{' + prop + '}');
        }
        return out.join('\n');
    }
    function applyGapShim() {
        if (supportsFlexGap())
            return;
        var styles = document.querySelectorAll('style:not([data-gapfix])');
        for (var i = 0; i < styles.length; i++) {
            var st = styles[i];
            st.setAttribute('data-gapfix', '1');
            var fb = gapFallbackCss(st.textContent || '');
            if (fb) {
                var n = document.createElement('style');
                n.setAttribute('data-gapfix', 'fb');
                n.textContent = fb;
                document.head.insertBefore(n, document.head.firstChild);
            }
        }
        fixInline(document.body);
    }
    var inlineRules = {};
    function fixInline(root) {
        if (!root || !root.querySelectorAll)
            return;
        var list = AP.slice.call(root.querySelectorAll('[style*="gap"]'));
        if (root.getAttribute && /gap/.test(root.getAttribute('style') || ''))
            list.push(root);
        list.forEach(function (el) {
            var s = el.getAttribute('style') || '';
            var gm = /(?:^|;)\s*gap\s*:\s*([0-9.]+)px/.exec(s);
            if (!gm)
                return;
            var col = /flex-direction\s*:\s*column/.test(s), cls = 'gf-' + (col ? 'c' : 'r') + '-' + gm[1].replace('.', '_');
            if (!inlineRules[cls]) {
                inlineRules[cls] = 1;
                var n = document.createElement('style');
                n.setAttribute('data-gapfix', 'fb');
                n.textContent = '.' + cls + '>*+*{' + (col ? 'margin-top:' : 'margin-left:') + gm[1] + 'px}';
                document.head.insertBefore(n, document.head.firstChild);
            }
            el.classList.add(cls);
        });
    }
    function startGapShim() {
        if (supportsFlexGap())
            return;
        setTimeout(applyGapShim, 800);
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', startGapShim);
    else
        startGapShim();
	
	  // 5. Garante que video.play() sempre retorne uma Promise (Chromium 38 retorna undefined)
  if (typeof HTMLMediaElement !== "undefined" && HTMLMediaElement.prototype && HTMLMediaElement.prototype.play) {
    var nativePlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      try {
        var res = nativePlay.apply(this, arguments);
        if (res && typeof res.then === "function") {
          return res;
        }
        return Promise.resolve(res);
      } catch (err) {
        return Promise.reject(err);
      }
    };
  }

  // 6. Garante scrollTo / scrollBy com objeto { top, left, behavior } no Chromium 38
  if (typeof Element !== "undefined" && Element.prototype) {
    var origScrollTo = Element.prototype.scrollTo;
    Element.prototype.scrollTo = function (x, y) {
      if (x && typeof x === "object") {
        this.scrollLeft = x.left !== undefined ? x.left : this.scrollLeft;
        this.scrollTop = x.top !== undefined ? x.top : this.scrollTop;
        return;
      }
      if (origScrollTo) return origScrollTo.apply(this, arguments);
      this.scrollLeft = x;
      this.scrollTop = y;
    };
  }

  // 7. Object.getOwnPropertyDescriptors (CRÍTICO: usado pelo Babel helper Pe em { ...obj })
  if (typeof Object.getOwnPropertyDescriptors !== "function") {
    Object.getOwnPropertyDescriptors = function (obj) {
      if (obj == null) throw new TypeError("Cannot convert undefined or null to object");
      var o = Object(obj);
      var descs = {};
      var keys = Object.getOwnPropertyNames(o);
      if (typeof Object.getOwnPropertySymbols === "function") {
        keys = keys.concat(Object.getOwnPropertySymbols(o));
      }
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var d = Object.getOwnPropertyDescriptor(o, k);
        if (d !== undefined) descs[k] = d;
      }
      return descs;
    };
  }

  // 8. String.fromCodePoint (usado pelo hls.js no Chromium 38)
  if (typeof String.fromCodePoint !== "function") {
    String.fromCodePoint = function () {
      var chars = [];
      for (var i = 0; i < arguments.length; i++) {
        var c = Number(arguments[i]);
        if (c < 0 || c > 0x10FFFF || Math.floor(c) !== c) {
          throw new RangeError("Invalid code point: " + c);
        }
        if (c <= 0xFFFF) {
          chars.push(String.fromCharCode(c));
        } else {
          c -= 0x10000;
          chars.push(String.fromCharCode((c >> 10) + 0xD800, (c % 0x400) + 0xDC00));
        }
      }
      return chars.join("");
    };
  }

  // 9. TypedArray.from, .indexOf e .slice (usados pelo hls.js no parser de vídeo TS/MP4)
  (function () {
    var typedArrays = [
      typeof Uint8Array !== "undefined" ? Uint8Array : null,
      typeof Int8Array !== "undefined" ? Int8Array : null,
      typeof Uint16Array !== "undefined" ? Uint16Array : null,
      typeof Int16Array !== "undefined" ? Int16Array : null,
      typeof Uint32Array !== "undefined" ? Uint32Array : null,
      typeof Int32Array !== "undefined" ? Int32Array : null
    ];
    for (var i = 0; i < typedArrays.length; i++) {
      var TA = typedArrays[i];
      if (!TA) continue;
      if (typeof TA.from !== "function") {
        (function (Ctor) {
          Ctor.from = function (source, mapFn, thisArg) {
            var arr = Array.from(source, mapFn, thisArg);
            var out = new Ctor(arr.length);
            for (var j = 0; j < arr.length; j++) out[j] = arr[j];
            return out;
          };
        })(TA);
      }
      if (TA.prototype && typeof TA.prototype.indexOf !== "function") {
        Object.defineProperty(TA.prototype, "indexOf", {
          value: function (searchElement, fromIndex) {
            var len = this.length >>> 0;
            var k = Math.max(fromIndex | 0, 0);
            for (; k < len; k++) {
              if (this[k] === searchElement) return k;
            }
            return -1;
          },
          configurable: true,
          writable: true
        });
      }
      if (TA.prototype && typeof TA.prototype.slice !== "function") {
        Object.defineProperty(TA.prototype, "slice", {
          value: function (start, end) {
            var len = this.length >>> 0;
            var relStart = start === undefined ? 0 : (start | 0);
            var k = relStart < 0 ? Math.max(len + relStart, 0) : Math.min(relStart, len);
            var relEnd = end === undefined ? len : (end | 0);
            var fin = relEnd < 0 ? Math.max(len + relEnd, 0) : Math.min(relEnd, len);
            var count = Math.max(fin - k, 0);
            var Ctor = this.constructor || Uint8Array;
            var out = new Ctor(count);
            for (var n = 0; n < count; n++) out[n] = this[k + n];
            return out;
          },
          configurable: true,
          writable: true
        });
      }
    }
  })();

  // sombras e transições pesadas dos cards
  var perf = document.createElement("style");
  perf.textContent = ".tv-card, .tv-card-wide { box-shadow: none !important; transition: border-color 0.08s linear !important; will-change: auto !important; }";
  (document.head || document.documentElement).appendChild(perf);
})(typeof window !== 'undefined' ? window : this);
/* Variáveis de CSS para o Chromium 38: troca var(--x, reserva) pelo valor antes de a tela ser desenhada. */
(function (g) {
  "use strict";
  if (typeof document === "undefined") return;
  try { if (g.CSS && CSS.supports && CSS.supports("color", "var(--a)")) return; } catch (e) {}
  var raiz = document.documentElement;
  var TAM = { "grande": "1.15", "muito-grande": "1.3", "enorme": "1.45" };
  var definidas = {}, originais = [];

  function valor(nome) {
    if (definidas[nome] !== undefined) return definidas[nome];
    if (nome === "--k") return TAM[raiz.getAttribute("data-tamanho")] || "1";
    if (nome === "--m") return (116 / Number(valor("--k"))) + "px";
    if (nome === "--pav") return "1px";
    return null;
  }
  // devolve a posição do ")" que fecha o "(" que fica em i
  function fecha(s, i) {
    for (var n = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === "(") n++;
      else if (c === ")" && --n === 0) return i;
    }
    return -1;
  }
  function trocar(s) {
    var i, voltas = 0;
    while ((i = s.lastIndexOf("var(--")) !== -1 && voltas++ < 5000) {
      var f = fecha(s, i + 3);
      if (f < 0) break;
      var dentro = s.slice(i + 4, f), v = dentro.indexOf(",");
      var nome = (v < 0 ? dentro : dentro.slice(0, v)).trim();
      var r = valor(nome);
      if (r === null) r = v < 0 ? "inherit" : dentro.slice(v + 1).trim();
      s = s.slice(0, i) + r + s.slice(f + 1);
    }
    return s;
  }
  function tratar(st) {
    if (!st || st.nodeName !== "STYLE") return;
    var t = st.textContent || "";
    if (st.__saimoTrocado === t) return;
    if (t.indexOf("var(--") < 0) { st.__saimoTrocado = undefined; st.__saimoOriginal = null; return; }
    st.__saimoOriginal = t;
    if (originais.indexOf(st) < 0) originais.push(st);
    aplicar(st);
  }
  function aplicar(st) {
    var novo = trocar(st.__saimoOriginal);
    st.__saimoTrocado = novo;
    if (st.textContent !== novo) st.textContent = novo;
  }
  var marcado = false;
  function refazer() {
    if (marcado) return;
    marcado = true;
    setTimeout(function () {
      marcado = false;
      originais = originais.filter(function (st) { return !!st.parentNode && !!st.__saimoOriginal; });
      originais.forEach(aplicar);
    }, 0);
  }
  // o app guarda as cores do tema com style.setProperty("--nome", valor)
  var CP = g.CSSStyleDeclaration && CSSStyleDeclaration.prototype;
  if (CP) {
    var por = CP.setProperty, tirar = CP.removeProperty;
    CP.setProperty = function (n, v) {
      if (String(n).indexOf("--") === 0) { if (definidas[n] !== String(v)) { definidas[n] = String(v); refazer(); } return; }
      return por.call(this, n, v, arguments.length > 2 ? arguments[2] : "");
    };
    CP.removeProperty = function (n) {
      if (String(n).indexOf("--") === 0) { if (definidas[n] !== undefined) { delete definidas[n]; refazer(); } return ""; }
      return tirar.call(this, n);
    };
  }
  var MO = g.MutationObserver || g.WebKitMutationObserver;
  new MO(function (lista) {
    for (var i = 0; i < lista.length; i++) {
      var m = lista[i], a = m.target;
      if (a.nodeName === "STYLE") tratar(a);
      else if (a.nodeType === 3) tratar(a.parentNode);
      for (var j = 0; j < m.addedNodes.length; j++) tratar(m.addedNodes[j]);
    }
  }).observe(document.head, { childList: true, subtree: true, characterData: true });
  new MO(refazer).observe(raiz, { attributes: true, attributeFilter: ["data-tamanho"] });

  // clip-path com calc() não existe aqui: a área que rola começa logo abaixo do destaque
  var h = document.createElement("style");
  h.textContent = ".tv-screen > .tv-screen-scroll.com-hero { position: absolute !important; top: 430px !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: auto !important; height: auto !important; padding-top: 0 !important; -webkit-clip-path: none !important; }";
  document.head.appendChild(h);
})(window);

/* Usado por melhorias.py: aviso quando uma legenda não carrega. */
(function () {
  "use strict";
  // Aviso de legenda no TOPO da tela, acima da barra do player (que cobre a área da legenda).
  var avisoLegEl = null, avisoLegT = null;
  window.__saimoAvisoLegenda = function (tela, msg, ok) {
    if (ok) return; // sucesso: silencioso (a própria legenda aparecendo já confirma)
    try {
      if (!avisoLegEl) {
        avisoLegEl = document.createElement("div");
        avisoLegEl.id = "saimo-aviso-legenda";
        avisoLegEl.style.cssText = "position:fixed;top:40px;left:50%;width:1500px;margin-left:-750px;padding:22px 32px;" +
          "border-radius:14px;font-size:30px;line-height:1.3;font-weight:700;text-align:center;color:#fff;" +
          "z-index:99999;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,.6);display:none";
        document.body.appendChild(avisoLegEl);
      }
      avisoLegEl.style.background = ok ? "rgba(0,120,90,.95)" : "rgba(170,30,30,.95)";
      avisoLegEl.textContent = msg;
      avisoLegEl.style.display = "block";
      clearTimeout(avisoLegT);
      avisoLegT = setTimeout(function () { avisoLegEl.style.display = "none"; }, ok ? 8000 : 10000);
    } catch (e) {}
  };
})();

/* Usado por melhorias.py: histórico de canais para a fileira "Ao vivo agora".
   Guarda { nome: { n: vezes, t: última vez } } por perfil, só na TV. */
(function () {
  "use strict";
  var CHAVE = "saimo_tv_canais_usados", MAX = 40, relogio = null;
  function adulto(c) { return /adult|\+18|18\+|xxx/i.test(String(c.category)); }
  function ler() {
    try {
      var d = JSON.parse(localStorage.getItem(CHAVE) || "null");
      if (d && typeof d === "object") return d;
    } catch (e) {}
    // Primeira vez: começa pelos canais que já tocaram nesta TV (o app guarda a fonte de cada um).
    d = {};
    try {
      Object.keys(JSON.parse(localStorage.getItem("saimo_tv_fonte_canal") || "{}") || {}).slice(-12)
        .forEach(function (nome, i) { d[nome] = { n: 0, t: i }; });
    } catch (e) {}
    gravar(d);
    return d;
  }
  function gravar(d) { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} }
  function nomes(d) {
    return Object.keys(d).sort(function (a, b) { return (d[b].n - d[a].n) || (d[b].t - d[a].t); });
  }
  var H = window.__saimoCanais = {
    ESPERA: 60000,       // só conta depois de 1 min no canal, para não contar quem só passou por ele
    REPETE: 30 * 60000,  // reconexão ou volta rápida ao mesmo canal não conta de novo
    // o canal começou a tocar; atual() devolve o canal aberto agora (ou nada, fora do Ao vivo)
    tocando: function (canal, atual) {
      clearTimeout(relogio);
      if (adulto(canal)) return;
      relogio = setTimeout(function () {
        var c = atual();
        if (!c || c.name !== canal.name) return;
        var d = ler(), u = d[canal.name] || { n: 0, t: 0 }, agora = Date.now();
        if (u.n && Math.abs(agora - u.t) < H.REPETE) return;
        d[canal.name] = { n: u.n + 1, t: agora };
        var novo = {};
        // o canal de agora fica sempre, mesmo com a lista cheia, senão nunca passaria de 1
        nomes(d).filter(function (x) { return x !== canal.name; }).slice(0, MAX - 1).concat(canal.name)
          .forEach(function (x) { novo[x] = d[x]; });
        gravar(novo);
      }, H.ESPERA);
    },
    // último canal, depois os mais usados, depois os que o app já mostrava
    ordenar: function (todos, padrao, ultimo) {
      try {
        var por = {}, saida = [];
        todos.forEach(function (c) { if (!por.hasOwnProperty(c.name)) por[c.name] = c; });
        [ultimo].concat(nomes(ler())).forEach(function (n) {
          var c = n && por.hasOwnProperty(n) ? por[n] : null;
          if (c && !adulto(c) && saida.indexOf(c) < 0) saida.push(c);
        });
        padrao.forEach(function (c) { if (saida.indexOf(c) < 0) saida.push(c); });
        return saida.slice(0, 16);
      } catch (e) { return padrao; }
    },
    // o app guarda só os 100 primeiros canais: junta os usados, para a fileira já abrir certa
    guardar: function (todos, primeiros, ultimo) {
      try {
        var d = ler();
        return primeiros.concat(todos.slice(primeiros.length).filter(function (c) {
          return c.name === ultimo || d.hasOwnProperty(c.name);
        }).slice(0, MAX));
      } catch (e) { return primeiros; }
    }
  };
})();
