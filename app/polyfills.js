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

 // 4. Fallback de CSS Variables e correção de sobreposição no OnDemand (Chromium 38)
  if (typeof document !== "undefined") {
    var hasVars = false;
    try { hasVars = g.CSS && CSS.supports && CSS.supports("color", "var(--a)"); } catch (e) {}
    if (!hasVars) {
      var st = document.createElement("style");
      st.textContent = [
        "body, html { background-color: #070709 !important; }",
        ".tv-btn.primary { background: #00e3ff !important; color: #070709 !important; }",
        ".nav-focused { border-color: #4fe3d0 !important; }",
        ".tv-hero-meta, .tv-settings-section-title, .tv-ator-dados { color: #4fe3d0 !important; }",
        ".tv-card-progress-fill, .tv-zap-progress-bar, .tv-card-marcado { background: #4fe3d0 !important; }",
        ".tv-screen-scroll { padding-top: 116px !important; }",
        // [corrigido] a TV não entende clip-path com var(): a área que rola passa a começar
        // logo abaixo do topo (430 px), então o conteúdo some na borda em vez de passar por cima.
        ".tv-screen > .tv-screen-scroll.com-hero { position: absolute !important; top: 430px !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: auto !important; height: auto !important; padding-top: 0 !important; -webkit-clip-path: none !important; clip-path: none !important; }",
        ".tv-screen > .tv-hero-banner, .tv-ator-screen, .tv-ficha-screen { top: 116px !important; }",
        ".tv-search-layout { margin-top: 116px !important; height: 964px !important; }",
        ".tv-guide-layout { padding-top: 126px !important; }"
      ].join("\n");
      (document.head || document.documentElement).appendChild(st);

      // (o antigo ajuste que empurrava os filtros 125 px foi removido: a regra acima resolve)
    }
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

  // 10. Otimização de Performance OnDemand para webOS 3.9 (Chip m16plite / Pouca RAM)
  (function () {
    if (typeof document === "undefined") return;

    // A) CSS Leve: remove sombras pesadas, blurs e animações custosas nos cards
    var perfStyle = document.createElement("style");
    perfStyle.textContent = [
      "* { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }",
      ".tv-card, .tv-card-wide, .tv-poster, .tv-row-item {",
      "  box-shadow: none !important;",
      "  transition: border-color 0.08s linear !important;",
      "  will-change: auto !important;",
      "}",
      ".tv-card img, .tv-poster img {",
      "  image-rendering: -webkit-optimize-contrast;",
      "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(perfStyle);

    // B) Intercepta src de imagens para baixar capas leves (w185) e adiar imagens fora da tela
    var origSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    var pendingImgs = [];
    var flushTimer = null;

    function optimizeImageUrl(url) {
      if (typeof url !== "string") return url;
      // Reduz capas pesadas do TMDB para w185 (4x menos RAM na TV)
      if (url.indexOf("image.tmdb.org/t/p/") !== -1) {
        return url.replace(/\/t\/p\/(original|w1280|w780|w500|w342)\//, "/t/p/w185/");
      }
      return url;
    }

    // [otimizado] cada <img> só entra uma vez na fila (antes, reatribuir src duplicava a entrada),
    // imagens removidas da tela saem da fila, e todas as medições são feitas antes de qualquer
    // escrita (evita "layout thrashing").
    var PEND = "__saimoPendingUrl";
    var videoEl = null;

    function loadVisibleImages() {
      if (!pendingImgs.length) return;
      var remaining = [];
      var toLoad = [];
      var maxH = (window.innerHeight || 1080) + 450;
      var maxW = (window.innerWidth || 1920) + 500;
      var body = document.body;

      for (var i = 0; i < pendingImgs.length; i++) {
        var img = pendingImgs[i];
        var url = img[PEND];
        if (!url) continue;
        if (!body || !body.contains(img)) { img[PEND] = null; continue; }
        var rect = img.getBoundingClientRect();
        // Carrega se estiver visível ou próximo da área visível
        if (rect.width === 0 && rect.height === 0) {
          remaining.push(img);
        } else if (rect.top < maxH && rect.bottom > -300 && rect.left < maxW && rect.right > -300) {
          toLoad.push(img);
        } else {
          remaining.push(img);
        }
      }
      pendingImgs = remaining;
      for (var j = 0; j < toLoad.length; j++) {
        var el = toLoad[j], u = el[PEND];
        el[PEND] = null;
        origSrcDesc.set.call(el, u);
      }
    }

    function scheduleFlush() {
      if (flushTimer || !pendingImgs.length) return;
      flushTimer = setTimeout(function () {
        flushTimer = null;
        loadVisibleImages();
      }, 150);
    }

    function tickPeriodico() {
      if (!pendingImgs.length || document.hidden) return;
      if (!videoEl) videoEl = document.getElementById("tv-video");
      // Com vídeo em tela cheia tocando não há grade de capas visível: não mede nada.
      if (videoEl && !videoEl.paused && !videoEl.ended) return;
      loadVisibleImages();
    }

    if (origSrcDesc && origSrcDesc.set) {
      Object.defineProperty(HTMLImageElement.prototype, "src", {
        get: origSrcDesc.get,
        set: function (val) {
          // [desempenho] fundos em tela cheia desligados (topo das telas e página do filme): não baixa nem desenha
          var cls = this.className ? String(this.className) : "";
          if (this.id === "hero-bg" || cls.indexOf("tv-hero-bg") !== -1 || cls.indexOf("tv-ficha-backdrop") !== -1) {
            this[PEND] = null;
            return;
          }
          var cleanUrl = optimizeImageUrl(val);
          // Ignora imagens de UI/logo pequenas ou data:uri
          if (!cleanUrl || cleanUrl.indexOf("data:") === 0 || cleanUrl.indexOf("http") !== 0) {
            this[PEND] = null;
            return origSrcDesc.set.call(this, cleanUrl);
          }
          if (!this[PEND]) pendingImgs.push(this);
          this[PEND] = cleanUrl;
          scheduleFlush();
        },
        configurable: true
      });

      window.addEventListener("scroll", scheduleFlush, true);
      window.addEventListener("keydown", scheduleFlush, true);
      setInterval(tickPeriodico, 1000);
    }

    // C) Capas dos cards do catálogo: o app agora gera <img data-src="..."> e só baixamos
    //    as capas das fileiras que estão na tela (ou perto dela), já em tamanho w185.
    var lazyTimer = null;
    function capaLeve(u) {
      return (typeof u === "string" && u.indexOf("image.tmdb.org/t/p/") !== -1)
        ? u.replace(/\/t\/p\/(original|w1280|w780|w500|w342)\//, "/t/p/w185/")
        : u;
    }
    function carregarCapasVisiveis() {
      lazyTimer = null;
      var H = window.innerHeight || 1080, W = window.innerWidth || 1920;
      var rails = document.querySelectorAll(".tv-rail-items");
      var fila = [];
      for (var i = 0; i < rails.length; i++) {
        var r = rails[i];
        if (!r.querySelector("img[data-src]") || r.offsetParent === null) continue;
        var rr = r.getBoundingClientRect();
        if (rr.bottom < -300 || rr.top > H + 700) continue;
        var imgs = r.querySelectorAll("img[data-src]");
        for (var j = 0; j < imgs.length; j++) {
          var b = imgs[j].getBoundingClientRect();
          if (b.left < W + 900 && b.right > -900) fila.push(imgs[j]);
        }
      }
      for (var k = 0; k < fila.length; k++) {
        var im = fila[k], u = im.getAttribute("data-src");
        im.removeAttribute("data-src");
        if (u) im.setAttribute("src", capaLeve(u));
      }
    }
    function agendarCapas() {
      if (lazyTimer) return;
      lazyTimer = setTimeout(carregarCapasVisiveis, 120);
    }
    window.__saimoLazy = agendarCapas;
    window.addEventListener("keydown", agendarCapas, true);
    window.addEventListener("scroll", agendarCapas, true);
    setInterval(function () {
      if (document.hidden) return;
      if (!videoEl) videoEl = document.getElementById("tv-video");
      if (videoEl && !videoEl.paused && !videoEl.ended) return;
      if (document.querySelector("img[data-src]")) agendarCapas();
    }, 1500);

    // G) Legendas: português primeiro (pt-BR, depois pt), depois inglês, depois o resto.
    //    Ordenação estável (o sort do Chromium 38 não é), mantendo a ordem original dentro de cada grupo.
    window.__saimoOrdenarLegendas = function (lista) {
      if (!lista || !lista.length) return lista;
      var peso = function (lang) {
        var l = String(lang || "").toLowerCase().replace("_", "-");
        if (l === "pob" || l === "pt-br" || l === "ptbr" || l === "pb" || l.indexOf("brazil") >= 0) return 0;
        if (l === "pt" || l === "por" || l.indexOf("portug") === 0 || l.indexOf("pt-") === 0) return 1;
        if (l === "en" || l === "eng" || l.indexOf("en-") === 0 || l.indexOf("english") === 0) return 2;
        return 3;
      };
      var aux = [];
      for (var i = 0; i < lista.length; i++) aux.push({ v: lista[i], p: peso(lista[i].lang), i: i });
      aux.sort(function (a, b) { return a.p - b.p || a.i - b.i; });
      for (var j = 0; j < aux.length; j++) lista[j] = aux[j].v;
      // numera rótulos repetidos: "Português 1 · OpenSubtitles v3", "Português 2 · ..."
      var total = {}, visto = {};
      for (var a = 0; a < lista.length; a++) total[lista[a].label] = (total[lista[a].label] || 0) + 1;
      for (var b = 0; b < lista.length; b++) {
        var rot = lista[b].label;
        if (total[rot] > 1 && rot && rot.indexOf(" · ") > 0) {
          visto[rot] = (visto[rot] || 0) + 1;
          lista[b].label = rot.replace(" · ", " " + visto[rot] + " · ");
        }
      }
      return lista;
    };
    // Rótulo legível: idioma por extenso + nome do addon (que fica em addon.manifest.name).
    var IDIOMAS = { pob: "Português (Brasil)", "pt-br": "Português (Brasil)", ptbr: "Português (Brasil)", pb: "Português (Brasil)",
      por: "Português", pt: "Português", eng: "Inglês", en: "Inglês", spa: "Espanhol", es: "Espanhol", spl: "Espanhol (América Latina)",
      fre: "Francês", fra: "Francês", fr: "Francês", ita: "Italiano", it: "Italiano", ger: "Alemão", deu: "Alemão", de: "Alemão",
      jpn: "Japonês", ja: "Japonês", kor: "Coreano", ko: "Coreano", chi: "Chinês", zho: "Chinês", zh: "Chinês", rus: "Russo", ru: "Russo",
      ara: "Árabe", ar: "Árabe", tur: "Turco", tr: "Turco", pol: "Polonês", pl: "Polonês", dut: "Holandês", nld: "Holandês", nl: "Holandês",
      heb: "Hebraico", he: "Hebraico", gre: "Grego", ell: "Grego", el: "Grego", rum: "Romeno", ron: "Romeno", ro: "Romeno",
      hun: "Húngaro", hu: "Húngaro", cze: "Tcheco", ces: "Tcheco", cs: "Tcheco", swe: "Sueco", sv: "Sueco", dan: "Dinamarquês", da: "Dinamarquês",
      fin: "Finlandês", fi: "Finlandês", nor: "Norueguês", no: "Norueguês", hin: "Hindi", hi: "Hindi", ind: "Indonésio", id: "Indonésio",
      vie: "Vietnamita", vi: "Vietnamita", tha: "Tailandês", th: "Tailandês", ukr: "Ucraniano", uk: "Ucraniano", und: "Idioma desconhecido" };
    window.__saimoRotuloLegenda = function (p) {
      var sub = (p && p.subtitle) || {}, ad = (p && p.addon) || {};
      var cod = String(sub.lang || "und").toLowerCase().replace("_", "-");
      var nomeIdioma = IDIOMAS[cod] || cod.toUpperCase();
      var nomeAddon = ad.name || (ad.manifest && ad.manifest.name) || "addon";
      return nomeIdioma + " · " + nomeAddon;
    };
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
    window.__saimoHora = function (seg) {
      seg = Math.max(0, Math.floor(+seg || 0));
      var h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60), s = seg % 60;
      return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    };

    // E) Busca de detalhes/coleções/categorias por título com memória.
    //    O app montava "s|Título" e rodava uma expressão regular a cada consulta, milhares
    //    de vezes por ordenação. Agora cada título é procurado uma vez por mapa.
    var memos = [];
    function memoDoMapa(mapa) {
      for (var i = 0; i < memos.length; i++) if (memos[i].mapa === mapa) return memos[i].wm;
      if (typeof WeakMap === "undefined") return null;
      var wm = new WeakMap();
      memos.push({ mapa: mapa, wm: wm });
      if (memos.length > 8) memos.shift();
      return wm;
    }
    window.__saimoBusca = function (mapa, e) {
      var wm = (e && typeof e === "object") ? memoDoMapa(mapa) : null;
      if (wm && wm.has(e)) return wm.get(e);
      var pre = e.isSeries ? "s|" : "f|";
      var v = mapa.get(pre + e.title) || mapa.get(pre + e.title.replace(/\s*\(\d{4}\)\s*$/, ""));
      if (wm) wm.set(e, v);
      return v;
    };

    // F) Fileiras de coleções: índice coleção -> títulos feito numa única passada pelo acervo
    //    (antes: o acervo inteiro era percorrido uma vez para CADA coleção).
    window.__saimoBalde = function (N, n, fichas, filtro, id) {
      var mapa = N.colecoesMapa;
      var ix = N.__saimoIdxCol;
      if (!ix || ix.mapa !== mapa || ix.fichas !== fichas || ix.filtro !== filtro || ix.tam !== n.length) {
        var baldes = {};
        if (mapa) {
          for (var i = 0; i < n.length; i++) {
            var f = n[i];
            var ids = window.__saimoBusca(mapa, f);
            if (!ids) continue;
            for (var j = 0; j < ids.length; j++) {
              var k = "#" + ids[j];
              (baldes[k] || (baldes[k] = [])).push(f);
            }
          }
        }
        ix = N.__saimoIdxCol = { mapa: mapa, fichas: fichas, filtro: filtro, tam: n.length, baldes: baldes };
      }
      var b = ix.baldes["#" + id];
      return b ? b.slice() : [];
    };

    // D) Navegação rápida nas fileiras: em vez de medir TODOS os cards da tela a cada
    //    seta, procura só no vizinho (esquerda/direita) ou na fileira de cima/baixo.
    //    Se não tiver certeza, devolve null e o app usa a busca original.
    function navegavel(el) {
      return el.nodeType === 1 && el.getAttribute("data-nav") === "true" && !el.hasAttribute("disabled") &&
        el.getAttribute("data-nav-disabled") !== "true" && el.offsetParent !== null &&
        el.style.display !== "none" && el.style.visibility !== "hidden";
    }
    window.__saimoMover = function (nav, dir) {
      try {
        var cur = nav.currentElement;
        if (!cur) return null;
        var itens = cur.parentNode;
        if (!itens || !itens.classList || !itens.classList.contains("tv-rail-items")) return null;
        if (dir === "left" || dir === "right") {
          // fileira montada aos poucos: perto do fim, acrescenta o próximo lote de cards
          if (dir === "right" && itens.__restantes && itens.__restantes() > 0) {
            var faltam = 0, prox = cur.nextElementSibling;
            while (prox && faltam < 6) { faltam++; prox = prox.nextElementSibling; }
            if (faltam < 6) itens.__mais();
          }
          var s = dir === "right" ? cur.nextElementSibling : cur.previousElementSibling;
          while (s && !navegavel(s)) s = dir === "right" ? s.nextElementSibling : s.previousElementSibling;
          return s || null;
        }
        var rail = itens.parentNode;
        if (!rail || !rail.classList || !rail.classList.contains("tv-rail")) return null;
        var r = dir === "down" ? rail.nextElementSibling : rail.previousElementSibling;
        while (r) {
          if (r.classList && r.classList.contains("tv-rail") && r.style.display !== "none" && r.offsetParent !== null) {
            var cands = r.querySelectorAll(".tv-rail-items > [data-nav=\"true\"]");
            if (!cands.length) { r = dir === "down" ? r.nextElementSibling : r.previousElementSibling; continue; }
            var ci = nav.getRect(cur), melhor = null, md = Infinity;
            for (var k = 0; k < cands.length; k++) {
              var c = cands[k];
              if (!navegavel(c)) continue;
              var rc = nav.getRect(c);
              if (!nav.isInDirection(ci, rc, dir)) continue;
              var d = nav.calculateDistance(ci, rc, dir);
              if (d < md) { md = d; melhor = c; }
            }
            return melhor;
          }
          if (r.querySelector && r.querySelector("[data-nav=\"true\"]")) return null;
          r = dir === "down" ? r.nextElementSibling : r.previousElementSibling;
        }
        return null;
      } catch (e) { return null; }
    };
  })();

})(typeof window !== 'undefined' ? window : this);
