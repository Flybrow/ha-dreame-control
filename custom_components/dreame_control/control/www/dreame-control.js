const t=/^(dc-|dreame-control-)/,e=window.customElements,i=e.define.bind(e);function o(t,e,i,o){var s,r=arguments.length,a=r<3?e:null===o?o=Object.getOwnPropertyDescriptor(e,i):o;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(t,e,i,o);else for(var n=t.length-1;n>=0;n--)(s=t[n])&&(a=(r<3?s(a):r>3?s(e,i,a):s(e,i))||a);return r>3&&a&&Object.defineProperty(e,i,a),a}e.define=(o,s,r)=>{t.test(o)&&e.get(o)||i(o,s,r)},"function"==typeof SuppressedError&&SuppressedError;
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const s=globalThis,r=s.ShadowRoot&&(void 0===s.ShadyCSS||s.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,a=Symbol(),n=new WeakMap;let l=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(r&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=n.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&n.set(e,t))}return t}toString(){return this.cssText}};const c=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,o)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[o+1],t[0]);return new l(i,t,a)},d=r?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new l("string"==typeof t?t:t+"",void 0,a))(e)})(t):t,{is:h,defineProperty:p,getOwnPropertyDescriptor:u,getOwnPropertyNames:_,getOwnPropertySymbols:m,getPrototypeOf:g}=Object,b=globalThis,f=b.trustedTypes,v=f?f.emptyScript:"",y=b.reactiveElementPolyfillSupport,w=(t,e)=>t,x={toAttribute(t,e){switch(e){case Boolean:t=t?v:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},$=(t,e)=>!h(t,e),k={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:$};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Symbol.metadata??=Symbol("metadata"),b.litPropertyMetadata??=new WeakMap;let C=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=k){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),o=this.getPropertyDescriptor(t,i,e);void 0!==o&&p(this.prototype,t,o)}}static getPropertyDescriptor(t,e,i){const{get:o,set:s}=u(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:o,set(e){const r=o?.call(this);s?.call(this,e),this.requestUpdate(t,r,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??k}static _$Ei(){if(this.hasOwnProperty(w("elementProperties")))return;const t=g(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(w("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(w("properties"))){const t=this.properties,e=[..._(t),...m(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(d(t))}else void 0!==t&&e.push(d(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,e)=>{if(r)t.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of e){const e=document.createElement("style"),o=s.litNonce;void 0!==o&&e.setAttribute("nonce",o),e.textContent=i.cssText,t.appendChild(e)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,i);if(void 0!==o&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:x).toAttribute(e,i.type);this._$Em=t,null==s?this.removeAttribute(o):this.setAttribute(o,s),this._$Em=null}}_$AK(t,e){const i=this.constructor,o=i._$Eh.get(t);if(void 0!==o&&this._$Em!==o){const t=i.getPropertyOptions(o),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:x;this._$Em=o;const r=s.fromAttribute(e,t.type);this[o]=r??this._$Ej?.get(o)??r,this._$Em=null}}requestUpdate(t,e,i,o=!1,s){if(void 0!==t){const r=this.constructor;if(!1===o&&(s=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??$)(s,e)||i.useDefault&&i.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:o,wrapped:s},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==s||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===o&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,o=this[e];!0!==t||this._$AL.has(e)||void 0===o||this.C(e,void 0,i,o)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[w("elementProperties")]=new Map,C[w("finalized")]=new Map,y?.({ReactiveElement:C}),(b.reactiveElementVersions??=[]).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const A=globalThis,S=t=>t,M=A.trustedTypes,L=M?M.createPolicy("lit-html",{createHTML:t=>t}):void 0,T="$lit$",H=`lit$${Math.random().toFixed(9).slice(2)}$`,z="?"+H,E=`<${z}>`,D=document,N=()=>D.createComment(""),R=t=>null===t||"object"!=typeof t&&"function"!=typeof t,V=Array.isArray,I="[ \t\n\f\r]",P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,O=/-->/g,j=/>/g,U=RegExp(`>|${I}(?:([^\\s"'>=/]+)(${I}*=${I}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),F=/'/g,W=/"/g,q=/^(?:script|style|textarea|title)$/i,B=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),Z=B(1),K=B(2),Y=Symbol.for("lit-noChange"),G=Symbol.for("lit-nothing"),X=new WeakMap,J=D.createTreeWalker(D,129);function Q(t,e){if(!V(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==L?L.createHTML(e):e}const tt=(t,e)=>{const i=t.length-1,o=[];let s,r=2===e?"<svg>":3===e?"<math>":"",a=P;for(let e=0;e<i;e++){const i=t[e];let n,l,c=-1,d=0;for(;d<i.length&&(a.lastIndex=d,l=a.exec(i),null!==l);)d=a.lastIndex,a===P?"!--"===l[1]?a=O:void 0!==l[1]?a=j:void 0!==l[2]?(q.test(l[2])&&(s=RegExp("</"+l[2],"g")),a=U):void 0!==l[3]&&(a=U):a===U?">"===l[0]?(a=s??P,c=-1):void 0===l[1]?c=-2:(c=a.lastIndex-l[2].length,n=l[1],a=void 0===l[3]?U:'"'===l[3]?W:F):a===W||a===F?a=U:a===O||a===j?a=P:(a=U,s=void 0);const h=a===U&&t[e+1].startsWith("/>")?" ":"";r+=a===P?i+E:c>=0?(o.push(n),i.slice(0,c)+T+i.slice(c)+H+h):i+H+(-2===c?e:h)}return[Q(t,r+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),o]};class et{constructor({strings:t,_$litType$:e},i){let o;this.parts=[];let s=0,r=0;const a=t.length-1,n=this.parts,[l,c]=tt(t,e);if(this.el=et.createElement(l,i),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(o=J.nextNode())&&n.length<a;){if(1===o.nodeType){if(o.hasAttributes())for(const t of o.getAttributeNames())if(t.endsWith(T)){const e=c[r++],i=o.getAttribute(t).split(H),a=/([.?@])?(.*)/.exec(e);n.push({type:1,index:s,name:a[2],strings:i,ctor:"."===a[1]?at:"?"===a[1]?nt:"@"===a[1]?lt:rt}),o.removeAttribute(t)}else t.startsWith(H)&&(n.push({type:6,index:s}),o.removeAttribute(t));if(q.test(o.tagName)){const t=o.textContent.split(H),e=t.length-1;if(e>0){o.textContent=M?M.emptyScript:"";for(let i=0;i<e;i++)o.append(t[i],N()),J.nextNode(),n.push({type:2,index:++s});o.append(t[e],N())}}}else if(8===o.nodeType)if(o.data===z)n.push({type:2,index:s});else{let t=-1;for(;-1!==(t=o.data.indexOf(H,t+1));)n.push({type:7,index:s}),t+=H.length-1}s++}}static createElement(t,e){const i=D.createElement("template");return i.innerHTML=t,i}}function it(t,e,i=t,o){if(e===Y)return e;let s=void 0!==o?i._$Co?.[o]:i._$Cl;const r=R(e)?void 0:e._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),void 0===r?s=void 0:(s=new r(t),s._$AT(t,i,o)),void 0!==o?(i._$Co??=[])[o]=s:i._$Cl=s),void 0!==s&&(e=it(t,s._$AS(t,e.values),s,o)),e}let ot=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,o=(t?.creationScope??D).importNode(e,!0);J.currentNode=o;let s=J.nextNode(),r=0,a=0,n=i[0];for(;void 0!==n;){if(r===n.index){let e;2===n.type?e=new st(s,s.nextSibling,this,t):1===n.type?e=new n.ctor(s,n.name,n.strings,this,t):6===n.type&&(e=new ct(s,this,t)),this._$AV.push(e),n=i[++a]}r!==n?.index&&(s=J.nextNode(),r++)}return J.currentNode=D,o}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}};class st{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,o){this.type=2,this._$AH=G,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=it(this,t,e),R(t)?t===G||null==t||""===t?(this._$AH!==G&&this._$AR(),this._$AH=G):t!==this._$AH&&t!==Y&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>V(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==G&&R(this._$AH)?this._$AA.nextSibling.data=t:this.T(D.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,o="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=et.createElement(Q(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===o)this._$AH.p(e);else{const t=new ot(o,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=X.get(t.strings);return void 0===e&&X.set(t.strings,e=new et(t)),e}k(t){V(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,o=0;for(const s of t)o===e.length?e.push(i=new st(this.O(N()),this.O(N()),this,this.options)):i=e[o],i._$AI(s),o++;o<e.length&&(this._$AR(i&&i._$AB.nextSibling,o),e.length=o)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=S(t).nextSibling;S(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class rt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,o,s){this.type=1,this._$AH=G,this._$AN=void 0,this.element=t,this.name=e,this._$AM=o,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=G}_$AI(t,e=this,i,o){const s=this.strings;let r=!1;if(void 0===s)t=it(this,t,e,0),r=!R(t)||t!==this._$AH&&t!==Y,r&&(this._$AH=t);else{const o=t;let a,n;for(t=s[0],a=0;a<s.length-1;a++)n=it(this,o[i+a],e,a),n===Y&&(n=this._$AH[a]),r||=!R(n)||n!==this._$AH[a],n===G?t=G:t!==G&&(t+=(n??"")+s[a+1]),this._$AH[a]=n}r&&!o&&this.j(t)}j(t){t===G?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class at extends rt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===G?void 0:t}}class nt extends rt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==G)}}class lt extends rt{constructor(t,e,i,o,s){super(t,e,i,o,s),this.type=5}_$AI(t,e=this){if((t=it(this,t,e,0)??G)===Y)return;const i=this._$AH,o=t===G&&i!==G||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,s=t!==G&&(i===G||o);o&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class ct{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){it(this,t)}}const dt=A.litHtmlPolyfillSupport;dt?.(et,st),(A.litHtmlVersions??=[]).push("3.3.3");const ht=globalThis;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let pt=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const o=i?.renderBefore??e;let s=o._$litPart$;if(void 0===s){const t=i?.renderBefore??null;o._$litPart$=s=new st(e.insertBefore(N(),t),t,void 0,i??{})}return s._$AI(t),s})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Y}};pt._$litElement$=!0,pt.finalized=!0,ht.litElementHydrateSupport?.({LitElement:pt});const ut=ht.litElementPolyfillSupport;ut?.({LitElement:pt}),(ht.litElementVersions??=[]).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _t=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},mt={attribute:!0,type:String,converter:x,reflect:!1,hasChanged:$},gt=(t=mt,e,i)=>{const{kind:o,metadata:s}=i;let r=globalThis.litPropertyMetadata.get(s);if(void 0===r&&globalThis.litPropertyMetadata.set(s,r=new Map),"setter"===o&&((t=Object.create(t)).wrapped=!0),r.set(i.name,t),"accessor"===o){const{name:o}=i;return{set(i){const s=e.get.call(this);e.set.call(this,i),this.requestUpdate(o,s,t,!0,i)},init(e){return void 0!==e&&this.C(o,void 0,t,e),e}}}if("setter"===o){const{name:o}=i;return function(i){const s=this[o];e.call(this,i),this.requestUpdate(o,s,t,!0,i)}}throw Error("Unsupported decorator location: "+o)};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function bt(t){return(e,i)=>"object"==typeof i?gt(t,e,i):((t,e,i)=>{const o=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),o?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function ft(t){return bt({...t,state:!0,attribute:!1})}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function vt(t,e){return(e,i,o)=>((t,e,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,i),i))(e,i,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const yt={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",view_3d:"3D view",map_native:"Native map (image from the vacuum integration)",map_tools:"Map tools",tab_load_failed:"This tab could not be loaded (connection lost, or Dreame Control was updated).",loading:"Loading…",update_available:"Dreame Control has been updated.",reload:"Reload",backup_failed_confirm:"The robot could not back up its map ({error}). Apply the change anyway, without a backup?",empty_map:"No map available yet.",map_error:"Unable to load the map.",map_stale:"Map not up to date: retrying",mode_all:"Full clean",mode_rooms:"Rooms",mode_zone:"Zone",add_zone:"Add zone",clean_zones:"Clean {count} zone(s)",zone_hint:"Add a zone, then move and resize it on the map, or tap a piece of furniture or a rug",passes:"Passes",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum.",section_clean:"Control",section_edit:"Map & zones",section_schedules:"Schedules",error_prefix:"Error: {error}",error_running:"Not available while the robot is cleaning.",error_already_running:"The switch is already running.",import_zones_no_map:"This backup does not say which map its zones were drawn on: restore them on the current map anyway?",import_done_skipped:"Imported. {count} schedule(s) skipped (already present, edited in Home Assistant, or rooms/zones of another robot).",angled_zones_confirm:"This map has tilted zones: the robot only accepts straight zones from Home Assistant, so saving will straighten them. Continue?",restore_discard_confirm:"Restoring this version discards your unsaved changes. Continue?",restore_zones_confirm:"Replace the robot's current zones and walls with those of this version?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"This schedule cleans rooms of another map: select that map on the robot first.",admin_only_schedules:"Only an administrator can create or edit schedules.",schedule_time:"Start time",schedule_locked_other_map:"Rooms and zones of this schedule belong to another map: only time, days and options can be changed here.",remote_failed:"The robot did not respond to the remote: {error}",remote_label:"Remote control: hold and drag the button, or use the arrow keys (or W A S D)",error_offline:"The robot is offline.",error_busy:"Another map change is in progress, try again in a moment.",error_reloaded:"The integration was reloaded during the change: nothing was sent, try again.",error_refused:"The robot refused the change.",unsaved_confirm:"You have unsaved changes. Leave this tab anyway?",edit_map_changed:"The map changed while you were editing: your unsaved changes were discarded.",error_other_map:"The map changed while you were editing: check it and try again.",floor_not_selected:"The floor shown is not the one selected on the robot: select it on the robot first.",error_other_floor:"This version belongs to another floor: select that floor on the robot first.",error_recovery_gone:"The robot replaced this version with the new backup: choose another one.",error_recovery_changed:"The robot's list of versions has changed since it was displayed: check the list again, then retry.",error_not_found:"Not found (robot, map or version)",error_map_unavailable:"The robot's map is not loaded yet: try again in a moment",error_invalid_format:"Incomplete or invalid request",error_failed:"The action failed",error_partial:"Only part of the change was applied",error_backup_failed:"The robot could not back up its map",admin_only:"Only an administrator can change this.",admin_only_settings:"Notifications, backups and the switch from Dreame Vacuum are reserved for administrators.",restore_without_backup_confirm:"Backing up the map before restoring failed ({error}). Restore anyway, without a backup?",migration_resume:"The switch from Dreame Vacuum was interrupted. Finish it now ({count} entities to rename)?",hist_shortcut:"Shortcut",hist_summon_clean:"Summoned clean",import_zones_other_robot:"Zones and walls come from another robot: they cannot be imported here.",import_zones_other_map:"Zones and walls were drawn on another map: select that map first.",import_partial:"Import stopped after {done} of {total} schedule(s): {error}",import_skipped:"{count} schedule(s) of the file cannot be read and will be skipped.",saved:"Saved. The map updates within a few seconds.",saved_unconfirmed:"Sent. The robot has not confirmed it yet: the map will show it once it does.",saved_partial:"Zones and walls were saved, but not everything else: {error}",restored:"Restored. The map updates within a few seconds.",room_sent:"Sent to the robot. The map updates within a few seconds.",tool_no_go:"No-go",tool_no_mop:"No-mop",tool_wall:"Walls",tool_rooms:"Rooms",add_no_go:"No-go zone",add_no_mop:"No-mop zone",add_wall:"Wall",restrictions_count:"{count} on the map",save:"Save",discard:"Discard changes",history:"History",history_title:"Previous versions (saved before each change)",history_counts:"{no_go} no-go · {no_mop} no-mop · {walls} walls",history_empty:"No previous version yet.",restore:"Restore",rooms_hint:"Tap one room to rename or split it, two adjacent rooms to merge them.",rename:"Rename",split:"Split",merge:"Merge",split_hint:"Place the dashed line across the room where it must be split.",merge_hint:"Merge {rooms} into one room?",apply:"Apply",cancel:"Cancel",order_title:"Cleaning order",order_set:"Set the order",order_hint:"Tap the rooms in the order you want. Rooms you skip follow, in their current order.",order_none:"No order set: the robot chooses.",order_saved:"Order sent to the robot.",rooms_safety:"The robot keeps previous copies of its map (recovery maps) to undo a change.",every_day:"Every day",zones_count:"{count} zone(s)",run_now:"Run now",edit:"Edit",delete:"Delete",no_schedule:"No schedule yet.",new_schedule:"New schedule",schedule_name:"Name (optional)",what:"What",rooms_selected:"{count} room(s) selected on the map",unchanged:"Unchanged",delete_schedule_confirm:"Delete this schedule?",schedule_started:"Schedule started.",schedule_started_wait:"Schedule started: it waits until the house is empty (up to {hours} h) before cleaning.",section_settings:"Settings",section_maintenance:"Care",section_history:"History",back_to_live:"Live",group_dnd:"Do not disturb",group_station:"Station",group_carpet:"Carpets",group_cleaning:"Cleaning",group_sound:"Sound",group_map:"Map",group_security:"Security & lights",group_other:"Other",confirm_action:"Run “{action}”?",consumables:"Consumables",hours_left:"{hours} h left",reset:"Reset",confirm_reset:"Reset “{name}” after replacing it?",statistics:"Statistics",total_area:"Total area",total_time:"Total time",total_count:"Cleanings",first_clean:"First cleaning",today:"Today",yesterday:"Yesterday",hist_week:"Last 7 days",hist_count_one:"clean",hist_count:"cleans",hist_cancelled:"cancelled start",hist_show_cancelled:"Show cancelled starts ({count})",hist_hide_cancelled:"Hide cancelled starts",hist_started_by:"Started by {who}",hist_started_robot:"Started outside Home Assistant (robot or Dreame app)",hist_stopped_by:"stopped by {who}",hist_stopped_robot:"stopped by the robot or outside Home Assistant",hist_script:"the script {name}",hist_a_script:"a script",hist_automation:"the automation {name}",hist_user_script:"{who} ({name})",hist_someone:"a user",hist_pauses_one:"1 pause",hist_pauses:"{count} pauses",hist_error:"Error: {error}",hist_reason:"Reason given by the robot: {reason}",history_none:"No cleaning recorded yet.",history_tap:"Tap a cleaning to see its map and path.",hist_cleaning:"Full clean",hist_room_cleaning:"Rooms",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Spot",hist_fast_mapping:"Mapping",hist_cruising:"Patrol",completed:"Completed",interrupted:"Interrupted",room_settings:"Room settings",room_settings_off:"Turn on custom room settings to set suction and passes per room.",tool_maps:"Maps",map_n:"Map {n}",map_active:"Active map",use_map:"Use",delete_map_confirm:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost.",delete_map_confirm_schedules:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost. {count} room or zone schedule(s) of this map will never run again: delete or change them afterwards.",recovery_title:"Previous versions kept by the robot — {name}",recovery_edited:"After an edit",recovery_backup:"Backup",recovery_original:"Original",preview:"Preview",restore_map_confirm:"Replace the current map with this version? Zones, walls and rooms of that version come back.",map_restored:"Map restored. It updates within a few seconds.",maps_running:"Map actions are unavailable while the robot is cleaning.",fast_mapping:"New fast mapping",fast_mapping_confirm:"Start a fast mapping? The robot explores the home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",fast_mapping_started:"Fast mapping started.",shortcuts:"Shortcuts",remote_control:"Remote control",remote_hint:"Hold and drag the button: up/down to move, left/right to turn. Release to stop. The robot does not report its position while driven by hand: the map updates again at the next cleaning.",no_photo:"No photo for this obstacle.",obstacle_ignore:"Ignore this obstacle",obstacle_unignore:"Stop ignoring it",obstacle_ignored_auto:"Ignored automatically by the robot",carpets_title:"Carpets",carpet_n:"Carpet {n}",carpet_detected:"detected",carpet_type_label:"Type",carpet_cleaning_label:"Cleaning",carpet_type_5:"Medium pile",carpet_type_6:"Low pile",carpet_type_7:"Carpet",carpet_type_8:"Thin floor mat",carpet_cleaning_0:"Default",carpet_cleaning_1:"Avoid",carpet_cleaning_2:"Adapt",carpet_cleaning_3:"Remove the mop",carpet_cleaning_4:"Adapt without route",carpet_cleaning_5:"Vacuum and mop",carpet_cleaning_6:"Ignore",shortcut_rename_prompt:"New name for “{name}”:",shortcut_delete_confirm:"Delete the shortcut “{name}”?",full_mapping:"New map (full mapping)",full_mapping_confirm:"Start a full mapping? The robot cleans the whole home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",full_mapping_started:"Full mapping started.",router_here:"The Wi-Fi router is here",settings_search:"Search settings",settings_no_match:"No setting matches “{text}”.",obstacle_label:"Detected obstacle",tool_carpet:"Carpets",tool_threshold:"Thresholds",add_carpet:"Carpet",add_threshold:"Threshold",obs_scale:"Scale",obs_thread:"Thread",obs_wire:"Cable",obs_toy:"Toy",obs_shoes:"Shoes",obs_sock:"Sock",obs_pet_waste:"Pet waste",obs_trash_can:"Trash can",obs_fabric:"Fabric",obs_power_strip:"Power strip",obs_stain:"Liquid stain",obs_pet:"Pet",obs_food_bowl:"Food bowl",obs_pet_bed:"Pet bed",obs_other:"Obstacle",how_to_fix:"How to fix",clear_warning:"Clear",recovery_auto:"Automatic copy",temp_map_title:"New map created",temp_map_text:"The mapping is finished. The robot is waiting for your choice: keep this new map (shown below) or go back to the previous one.",temp_map_keep:"Keep the new map",temp_map_discard:"Back to the previous map",temp_map_keep_confirm:"Keep the new map? It replaces the previous map for good (rooms, names, zones and walls must be set again).",temp_map_discard_confirm:"Discard the new map and go back to the previous one?",migration_title:"Replace Dreame Vacuum",migration_text:"“{source}” still controls this robot. Switching removes it and gives its {count} entity IDs that have an equivalent (with names, icons, areas and labels) to Dreame Control: the states, attributes and services of these entities stay available under the same ID (not the dreame_vacuum_* events). Entities without an equivalent disappear with it. The switch also updates the robot's automations that use the current Dreame Control IDs, dreame_vacuum.* actions (replaced with dreame_control.*) or this robot's dreame_vacuum_* events (replaced with dreame_control_*). To change by hand: automations that go through the Dreame Vacuum device (device triggers, conditions or actions), those written in YAML, and scripts and dashboards that use these actions, these events or the current Dreame Control IDs.",migration_automations:"{count} automation(s) use the current Dreame Control IDs or dreame_vacuum* actions and events: the switch will update them.",migration_automations_manual:"{count} automation(s) must be checked and changed by hand (written in YAML, or going through the Dreame Vacuum device, or through a dreame_vacuum* action or event the switch cannot carry over):",migration_automations_unreadable:"The robot's automations could not be read ({error}): the switch will not be able to fix them.",migration_confirm_without_automations:"The robot's automations could not be read: schedules targeting the renamed entities will not be fixed. Switch anyway?",migration_automations_done:"Automations updated: {count} ({failed} failure(s), {manual} to change by hand).",migration_repair_title:"Automations to fix",migration_repair_text:"Some automations still use Dreame Vacuum (dreame_vacuum.* actions) or the entity IDs from before the switch: they no longer work.",migration_repair_run:"Fix the automations",migration_repair_dismiss:"Dismiss",migration_repair_nothing:"Nothing left to fix in the automations.",automation_not_found_yet:"the automation has not appeared in Home Assistant yet",hist_other:"Other ({status})",schedule_time_server:"Home Assistant time ({zone}), not this device's time.",run_advanced_confirm:"Run “{name}” now? Its conditions will be skipped.",import_versions_failed:"Zones restored, but the saved versions could not be imported: {error}",export_angled_confirm:"This map has angled zones: the file will only keep their straight rectangle. Export anyway?",temp_map_admin_only:"Only an administrator can keep or discard this new map.",migration_unmatched:"{count} entity(ies) of Dreame Vacuum have no equivalent and will disappear: automations, scripts or dashboards that use them will stop working.",migration_show:"Show the entities",migration_hide:"Hide the entities",migration_run:"Switch to Dreame Control",migration_confirm:"Remove the Dreame Vacuum integration for this robot and give its entity IDs to Dreame Control? To go back, you would have to add Dreame Vacuum again.",migration_done:"Switch done: {count} entities renamed ({failed} failure(s)). You can now uninstall Dreame Vacuum from HACS / the Marketplace.",robot_name:"Robot vacuum",saved_automation:"Saved as a Home Assistant automation.",advanced_automation:"Custom automation: edit it in Home Assistant",open_in_ha:"Open in the Home Assistant editor",schedules_hint_automations:"Schedules are Home Assistant automations (category and label “Dreame Control”): every automation option, traces, and the automation list.",presence:"Presence",presence_any:"Always",presence_skip:"Skip if someone is home",presence_wait:"Wait until home is empty",wait_up_to:"Wait at most",not_today:"Skip if already cleaned today",cond_away:"if nobody is home",cond_wait:"waits until home is empty",cond_not_today:"not twice a day",schedule_other_map:"other map: runs only when it is selected",passes_count:"{count} passes",passes_all_rooms:"Several passes: the rooms of the floor shown when saving are cleaned, in their order (a full cleaning cannot be repeated). Save again after changing the rooms.",schedule_rooms_outdated:"rooms changed since: save again",settings_count:"{count} setting(s)",keep_setting:"Don't change",schedule_settings:"Robot settings",schedule_settings_hint:"Applied just before cleaning, as from the Control tab: they then stay on the robot. Those the robot cannot apply at that moment (mop removed…) are skipped, and cleaning still starts.",object_furniture:"Furniture",object_carpet:"Rug",zone_objects:"Furniture and rugs",variant_full:"Full: map and every tab",variant_compact:"Compact: map and main buttons",variant_map:"Map only",editor_device:"Robot",editor_selector:"Robot selector",editor_selector_help:"Pills at the top of the card to switch robot (shown only with several robots). The robot above is the default one.",editor_variant:"Layout",editor_tabs:"Tabs",editor_tabs_help:"Empty = every tab.",editor_height:"Height",editor_height_help:"For example 600px (empty = automatic).",mode_point:"Point",point_hint:"Tap the map where the robot should go.",point_ready:"Move the marker if needed, then choose.",go_here:"Go here",replace_task_confirm:"A cleaning is in progress: replace it with this action?",clean_spot:"Clean around",clean_this_room:"Clean this room",add_to_selection:"Add to selection",room_menu_settings:"Room settings",progress_title:"Progress",progress_remaining:"{area} m² left",hide_room:"Hide this room",hidden_rooms:"Hidden rooms",show_room:"Show {room}",floor_type:"Floor",floor_none:"Not set",floor_wood:"Wood",floor_tile:"Tile",floor_direction:"Board direction",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Room type",activity:"Activity",per_week:"Per week",per_month:"Per month",last_12_weeks:"last 12 weeks",last_12_months:"last 12 months",no_stats:"No statistics yet: Home Assistant builds them over time.",backup_title:"Backup",backup_hint:"Dreame Control data is already included in Home Assistant backups. You can also export it to a file: zones and walls, saved versions, schedules.",export:"Export",import:"Import",export_done:"File exported ({count} schedule(s)).",import_invalid:"This file is not a Dreame Control backup.",category_not_applied:'Schedule saved, but the "Dreame Control" category could not be applied: {error}',import_other_device:"This backup comes from another robot: only its full-clean schedules can be created for this robot; zones, walls and saved versions are not imported.",import_other_robot_rooms:"{count} room or zone schedule(s) of the other robot will not be imported: its room numbers and zones do not match this robot.",device_not_found:"Robot not found. Check the card settings.",import_summary:"Backup of {date} — {device}",import_zones:"Restore zones and walls ({count})",import_automations:"Restore schedules ({count})",import_zones_confirm:"Replace the robot's zones and walls with those of the file? The current ones are saved in the history first.",import_automations_confirm:"Create or update the schedules of the file as Home Assistant automations?",import_done:"Restored.",import_done_history:"Imported, with {count} saved version(s) added to the history.",notifications_title:"Notifications",notify_targets:"Send to:",notify_none:"No notification service: install the Home Assistant app on your phone.",notify_finished:"Cleaning finished (with the map)",notify_error:"Errors (with Resume / Dock buttons)",notify_consumable:"Worn consumables",todo_list:"Add worn parts to",todo_none:"No list",wear_threshold:"Warn at",assist_title:"Voice commands (Assist)",assist_hint:"Examples: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In French: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Wi-Fi coverage",wifi_legend:"Green = excellent, yellow = average, orange = weak, red = poor, grey = not reached.",tool_cleaning_zone:"Cleaning zone",zone_tools_title:"Zone management",zone_tools_desc:'No-go zones, no-mop zones, virtual walls and cleaning zones (bed, sofa…) to draw on the map, then "Save".',map_tools_title:"Map management",map_tools_desc:"Rooms (rename, split, merge, hide, order), floors and map versions, background image (to save). The other actions apply right away.",tool_curtain:"Curtains",add_furniture:"Furniture",add_curtain:"Curtain",furniture_type:"Type to add",experimental_hint:"Experimental: not yet tested on a real robot. Move, resize or delete, then save.",experimental_confirm:"Furniture and curtain editing is experimental and not yet tested on a real robot. Send the changes anyway?",fur_single_bed:"Single bed",fur_double_bed:"Double bed",fur_armchair:"Armchair",fur_sofa2:"Two-seat sofa",fur_sofa3:"Three-seat sofa",fur_dining_table:"Dining table",fur_coffee_table:"Coffee table",fur_toilet:"Toilet",fur_pet_bed:"Pet bed",fur_food_bowl:"Food bowl",fur_fridge:"Fridge",fur_washing_machine:"Washing machine",fur_tv_cabinet:"TV cabinet",fur_wardrobe:"Wardrobe",fur_table:"Table",hint_two_fingers:"Use two fingers to move the map",hint_ctrl_wheel:"Ctrl + scroll to zoom the map",locate_robot:"Locate the robot (tap again: whole map)",lock_map:"Lock the map",close:"Close",locate_sound:"Locate (sound)",editor_name:"Name",editor_buttons:"Buttons",tile_card_name:"Dreame Control (tile)",tile_card_description:"Compact tile with buttons; tap it to open the full view.",next_clean:"Next cleaning",last_clean:"Last cleaning",none:"None",all_good:"Maintenance: all good",block_clean:"Cleaning",block_clean_settings:"Cleaning settings",agenda:"Agenda",live_map:"Live map",label_value:"{label}: {value}",device_info_title:"Device",info_model:"Model",info_firmware:"Firmware",info_wifi:"Wi-Fi network",info_signal:"Wi-Fi signal",info_ip:"IP address",info_timezone:"Time zone",info_voice:"Voice language",signal_excellent:"excellent",signal_good:"good",signal_fair:"fair",signal_weak:"weak",hist_blocked:"Rooms not reached: {rooms}",room_n:"Room {n}",block_virtual_wall:"virtual wall",block_door:"closed door",block_threshold:"threshold",block_obstacle:"obstacle",block_carpet:"carpet",block_low_passage:"passage too low",block_step:"step",method_customized:"Customised cleaning",method_cleangenius:"CleanGenius",method_water_stain:"Water stain cleaning",presence_basis_zone:"Based on Home Assistant's Home zone: the people (person entities) at home, placed there by their tracked devices (Home Assistant app, router…). If presence is unknown, no cleaning.",presence_basis_entities:"Based on the entities below: the home is empty when none of them shows a presence (person or tracker at home, sensor detected). An unavailable entity counts as a presence.",presence_custom:"Presence condition changed in Home Assistant: kept as it is. Edit it in the Home Assistant editor, or choose again here.",presence_reset:"Choose the entities here",presence_now_present:"Right now, presence detected: {names}",presence_now_empty:"Right now: nobody, the home is empty",presence_choose:"Use other entities…",presence_add:"Add an entity…",tool_background:"Background image",bg_intro:"A plan of your home shown on the map, for this floor. It is kept in Home Assistant: the robot does not see it.",bg_choose:"Choose an image",bg_replace:"Change image",bg_remove:"Remove image",bg_remove_confirm:"Remove the background image from this floor?",bg_adjust:"Adjust",bg_align_hint:"Drag the centre handle to move the image, pull a corner to resize it. The map can still be moved and zoomed.",bg_opacity:"Opacity",bg_rotation:"Rotation",bg_rotate_left:"Quarter turn left",bg_rotate_right:"Quarter turn right",bg_size:"Size",bg_smaller:"Smaller",bg_larger:"Larger",bg_fit:"Fit to map",bg_added:"Image added: line it up with the map, then save.",bg_saved:"Background image saved.",bg_discard_confirm:"Discard the changes to the background image?",bg_unreadable:"This image cannot be read. Choose a PNG, JPEG, GIF, WebP or SVG image.",local_furniture_hint:"Your robot does not handle furniture, so this furniture is kept in Home Assistant. It shows on the map, and in Zone mode you only need to tap it to clean around it. The robot does not know about it.",bg_too_large:"This image is too large to send. Choose a smaller or lighter image.",ha_schedules:"Home Assistant schedules",ha_schedules_desc:"Native HA automation, more trigger, condition and cleaning options (passes, zones, presence, settings), but HA must be running.",robot_schedules_desc:"Schedule stored in the robot: it runs even when Home Assistant is off, with the basic options (time, rooms, suction, water).",more_in_ha_hint:"Saves the schedule, then opens its editor in Home Assistant. Triggers and conditions added there stay shown here and are kept; other changes (actions…) make it custom, to edit in Home Assistant.",more_settings:"More settings",added_in_ha:"Added in HA: {list}",robot_schedules:"Robot schedules",new_robot_schedule:"New robot schedule",edit_robot_schedule:"Robot schedule",no_robot_schedule:"No schedule stored in the robot.",once:"Once",weekly:"Every week",repeat:"Repeat",robot_schedule_invalid:"invalid for the robot",robot_schedule_off:"off",robot_time_zone:"Robot time (time zone {zone}).",robot_schedule_saved:"Schedule saved in the robot.",robot_schedule_deleted:"Schedule deleted from the robot.",robot_schedule_other_map:"rooms of another map",triggers_title:"Triggers",conditions_title:"Conditions",fixed_time:"At a set time",days:"Days",days_condition_hint:"The days also apply to the other triggers.",no_trigger:"Add at least one trigger.",trigger_kind_time:"Another time",trigger_kind_away:"When everyone leaves",trigger_kind_state:"When an entity changes state",trigger_away_hint:"Based on the same rule as presence (Home zone or the chosen entities).",cond_kind_state:"Entity state",cond_kind_numeric:"Numeric value",cond_kind_time:"Time range",cond_kind_workday:"Workday",cond_kind_calendar:"Calendar free",field_entity:"Entity",field_state:"State",field_operator:"Comparison",field_to:"Changes to",field_for_minutes:"For (min)",field_after_minutes:"After (min)",field_above:"Above",field_below:"Below",field_after:"After",field_before:"Before",no_workday_sensor:"No workday sensor: add the Workday integration in Home Assistant.",no_calendar:"No calendar in Home Assistant.",custom_short:"Custom",minutes_short:"{count} min",desc_triggers:"Triggers: {list}",desc_conditions:"Conditions: {list}",desc_or:"or",desc_and:"and",desc_for:"{text} for {duration}",desc_at:"at {times}",desc_sunrise:"sunrise",desc_sunset:"sunset",desc_trigger_state:"when {entity} changes to {state}",desc_trigger_changes:"when {entity} changes",desc_trigger_above:"when {entity} goes above {value}",desc_trigger_below:"when {entity} goes below {value}",desc_trigger_between:"when {entity} is between {above} and {below}",desc_trigger_away:"when the home becomes empty",desc_trigger_template:"when a template becomes true",desc_trigger_sun:"at {event}",desc_trigger_zone_enter:"when {entity} enters {zone}",desc_trigger_zone_leave:"when {entity} leaves {zone}",desc_trigger_ha_start:"when Home Assistant starts",desc_trigger_ha_stop:"when Home Assistant stops",desc_trigger_other:"trigger “{type}”",desc_cond_state:"if {entity} is {state}",desc_cond_above:"if {entity} > {value}",desc_cond_below:"if {entity} < {value}",desc_cond_between:"if {entity} is between {above} and {below}",desc_cond_time_between:"between {after} and {before}",desc_cond_time_after:"after {time}",desc_cond_time_before:"before {time}",desc_cond_sun_after:"after {event}",desc_cond_sun_before:"before {event}",desc_cond_zone:"if {entity} is in {zone}",desc_cond_template:"if a template is true",desc_cond_not:"unless ({text})",desc_cond_other:"condition “{type}”",desc_cond_workday:"if {entity} says it is a workday",desc_cond_calendar:"if {entity} has no event now",desc_cond_map:"if its map is selected",extra_off:"Disabled in Home Assistant: kept as is, not used.",extra_incomplete:"To complete.",desc_cond_state_not:"if {entity} is not {state}",away_custom_presence:"“When everyone leaves” follows the presence rule, which was changed in Home Assistant: choose the presence again or remove this trigger."},wt={fr:()=>import("./chunks/fr-BYxmsjcq.js").then(t=>t.fr),de:()=>import("./chunks/de-B6gJb5Xf.js").then(t=>t.de),es:()=>import("./chunks/es-NOa_IVJ7.js").then(t=>t.es),it:()=>import("./chunks/it-D7Wi4yR1.js").then(t=>t.it),nl:()=>import("./chunks/nl-DQvLDH0S.js").then(t=>t.nl)},xt=globalThis.__dreameControlLanguages??={en:yt},$t=new Set,kt=new Map,Ct=t=>(t?.locale?.language||t?.language||"en").split("-")[0],At=t=>{const e=Ct(t);return!wt[e]||e in xt||$t.has(e)},St=new WeakSet,Mt=(t,e)=>At(e)?(St.add(t),!0):((t=>{const e=Ct(t);if(At(t))return Promise.resolve();let i=kt.get(e);return i||(i=wt[e]().then(t=>{xt[e]=t}).catch(()=>{$t.add(e)}).finally(()=>kt.delete(e)),kt.set(e,i)),i})(e).then(()=>t.requestUpdate()),St.has(t)),Lt=(t,e,i)=>{let o=xt[Ct(t)]?.[e]??yt[e];if(i)for(const[t,e]of Object.entries(i))o=o.replace(`{${t}}`,()=>String(e));return o},Tt="dreame_control",Ht=t=>t.callWS({type:`${Tt}/devices`}),zt=async(t,e)=>{for(;;)try{return await Ht(t)}catch{if(await new Promise(t=>setTimeout(t,1e4)),!e())return}},Et="dc-devices-changed",Dt=(t,e,i)=>!e.length||!!i&&!e.some(t=>t.entry_id===i)||e.some(e=>{const i=jt(e);return!i||!t.states[i]}),Nt=(t,e,i,o)=>t.callWS({type:`${Tt}/local_map/background`,entry_id:e,floor:i,background:o}),Rt=(t,e,i,o)=>t.callWS({type:`${Tt}/local_map/furnitures`,entry_id:e,floor:i,furnitures:o}),Vt=async(t,e,i)=>{if(!t.fetchWithAuth)throw new Error("upload unavailable");const o=new FormData;o.append("file",e,"dreame_control_"+i);const s=await t.fetchWithAuth("/api/image/upload",{method:"POST",body:o});if(!s.ok)throw Object.assign(new Error(`HTTP ${s.status}`),{code:413===s.status?"image_too_large":"upload_failed"});return(await s.json()).id},It=(t,e)=>t.callWS({type:"image/delete",image_id:e}),Pt=(t,e,i,o)=>t.callWS({type:`${Tt}/map/history`,entry_id:e,index:i,...o?{ts:o}:{}}),Ot=(t,e,i,o=!1)=>{const s=t.entities[e];if(s)return i&&s[i]?s[i]:o?Object.values(s)[0]:void 0},jt=t=>Ot(t,"vacuum",void 0,!0),Ut=(t,e)=>{const i=e&&jt(e);return i?t?.states[i]:void 0},Ft=t=>{const e=t?.attributes.rooms,i=Object.entries(e??{}),o=t?.attributes.selected_map,s=i.find(([t])=>t===o)?.[1]??(1===i.length?i[0][1]:[]),r={};for(const t of s??[])r[String(t.id)]=t.name;return r},Wt=(t,e,i)=>{const o=t.saved_map_id||t.map_id,s=i?.attributes.selected_map_id;return null!=o&&null!=s&&Number(s)===Number(o)?{...e,...Ft(i)}:e},qt=(t,e)=>{const i=e?.attributes.selected_map_id;return void 0===t||null==i||""===i||Number(i)===t},Bt=(t,e,i)=>t.callService("vacuum",e,{entity_id:i}),Zt=(t,e,i,o={})=>t.callService(Tt,e,{entity_id:i,...o}),Kt=(t,e,i,o)=>t.callWS({type:`${Tt}/restrictions/save`,entry_id:e,...i,...void 0!==o?{map_id:o}:{}}),Yt=(t,e,i,o,s=!1)=>t.callWS({type:`${Tt}/map_objects/save`,entry_id:e,...i,...void 0!==o?{map_id:o}:{},...s?{skip_backup:!0}:{}}),Gt=(t,e)=>t.callWS({type:`${Tt}/history/list`,entry_id:e}),Xt=(t,e,i)=>t.callWS({type:`${Tt}/history/import`,entry_id:e,snapshots:i}),Jt=(t,e,i)=>t.callWS({type:`${Tt}/history/restore`,entry_id:e,snapshot_id:i}),Qt=(t,e,i,o=!1,s)=>t.callWS({type:`${Tt}/rooms/edit`,entry_id:e,...i,...o?{skip_backup:!0}:{},...void 0!==s?{map_id:s}:{}}),te=(t,e,i,o)=>t.callWS({type:`${Tt}/rooms/settings`,entry_id:e,...i,...void 0!==o?{map_id:o}:{}}),ee={offline:"error_offline",busy:"error_busy",reloaded:"error_reloaded",refused:"error_refused",other_map:"error_other_map",other_floor:"error_other_floor",recovery_gone:"error_recovery_gone",recovery_changed:"error_recovery_changed",running:"error_running",already_running:"error_already_running",map_unavailable:"error_map_unavailable",unauthorized:"admin_only"},ie=t=>!1!==t?.user?.is_admin,oe=new Map,se=(t,e)=>{if(!ie(t))return Promise.resolve(void 0);let i=oe.get(e);return i||(i=t.callWS({type:`${Tt}/settings/get`,entry_id:e}).then(t=>t.settings.consumable_threshold).catch(()=>{oe.delete(e)}),oe.set(e,i)),i},re="dc-wear-threshold-changed",ae=t=>{oe.delete(t),"undefined"!=typeof window&&window.dispatchEvent(new CustomEvent(re,{detail:t}))},ne={backup_failed:"error_backup_failed",partial:"error_partial",failed:"error_failed",invalid_format:"error_invalid_format",not_found:"error_not_found"},le=t=>{const e=t;return"string"==typeof e?.message?e.message:"string"==typeof e?.body?.message?e.body.message:"string"==typeof e?.error?e.error:"string"==typeof t?t:JSON.stringify(t)},ce=(t,e)=>{const i=t?.code??"",o=ee[i];if(o&&e)return Lt(e,o);const s=ne[i];if(s&&e){const o=le(t);return o&&o!==i?`${Lt(e,s)} (${o})`:Lt(e,s)}return le(t)},de=(t,e)=>t.callWS({type:`${Tt}/maps/list`,entry_id:e}),he=(t,e,i,o,s)=>t.callWS({type:`${Tt}/map/recovery`,entry_id:e,map_id:i,index:o,...s?{name:s}:{}}),pe=(t,e,i)=>t.callWS({type:`${Tt}/maps/action`,entry_id:e,...i});class ue{constructor(t,e){this._kind=t,this._onChange=e}get _key(){return`dreame_control.${this._kind}.robot.${this._default??"default"}`}load(t,e=!0){this._default=t,this._chosen=e?localStorage.getItem(this._key)??void 0:void 0}choose(t){this._chosen=t,localStorage.setItem(this._key,t),this._onChange()}pick(t){return t.find(t=>t.entry_id===this._chosen)??((t,e)=>e?t.find(t=>t.entry_id===e):t[0])(t,this._default)}}let _e=!1,me=null,ge=!1;const be=async()=>{const t=await fetch("/dreame_control_static/dreame-control.js",{cache:"no-cache"});return t.body?.cancel().catch(()=>{}),t.headers.get("etag")},fe=t=>{if(_e)return;_e=!0,be().then(t=>me=t).catch(()=>{});const e=async()=>{try{const o=(e=me,(i=await be())?e?{loaded:e,update:i!==e}:{loaded:i,update:!1}:{loaded:e,update:!1});me=o.loaded,o.update&&(t=>{if(ge)return;ge=!0;const e=document.createElement("div");e.setAttribute("role","status"),e.style.cssText=["position:fixed","left:50%","bottom:24px","transform:translateX(-50%)","z-index:10000","display:flex","align-items:center","gap:16px","padding:10px 10px 10px 18px","border-radius:12px","font:14px/1.4 var(--paper-font-body1_-_font-family, Roboto, sans-serif)","color:var(--text-primary-color, #fff)","background:var(--secondary-background-color-dark, #323232)","box-shadow:0 4px 16px rgba(0,0,0,.35)"].join(";");const i=document.createElement("span");i.textContent=Lt(t,"update_available");const o=document.createElement("button");o.textContent=Lt(t,"reload"),o.style.cssText="border:none;border-radius:8px;padding:8px 14px;font:inherit;font-weight:500;cursor:pointer;color:var(--text-primary-color,#fff);background:var(--primary-color,#03a9f4)",o.addEventListener("click",()=>location.reload()),e.append(i,o),document.body.append(e)})(t)}catch{}var e,i};window.setInterval(e,3e5),t.connection.addEventListener("ready",()=>window.setTimeout(e,5e3)),document.addEventListener("visibilitychange",()=>{document.hidden||e()})},ve=15e3;class ye{constructor(t,e){this._host=t,this._wanted=e,this._loading=!1,this._reloadAgain=!1,this._loadedAt=0,this._staleDelay=ve,this._reload=()=>{this._staleDelay=ve,this._loading?this._reloadAgain=!0:this._load()},t.addController(this)}hostConnected(){this._host.addEventListener(Et,this._reload)}hostDisconnected(){this._host.removeEventListener(Et,this._reload),this._conn?.removeEventListener("ready",this._reload),this._conn=void 0}hostUpdate(){const t=this._host.hass;t&&fe(t),t&&this._conn!==t.connection&&(this._conn?.removeEventListener("ready",this._reload),this._conn=t.connection,this._conn.addEventListener("ready",this._reload)),t&&!this._loading&&(!this.devices||Date.now()-this._loadedAt>this._staleDelay&&Dt(t,this.devices,this._wanted?.()))&&this._load()}async _load(){const t=this._host.hass;if(!t)return;this._loading=!0,this._loadedAt=Date.now();const e=await zt(t,()=>this._host.isConnected);var i;this._loading=!1,this._loadedAt=Date.now(),e&&(this.devices=e,this._staleDelay=(i=this._staleDelay,Dt(t,e,this._wanted?.())?Math.min(6e5,2*i):ve),this._host.requestUpdate()),this._reloadAgain&&this._host.isConnected&&(this._reloadAgain=!1,this._staleDelay=ve,await this._load())}}var we="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",xe="M19.36,2.72L20.78,4.14L15.06,9.85C16.13,11.39 16.28,13.24 15.38,14.44L9.06,8.12C10.26,7.22 12.11,7.37 13.65,8.44L19.36,2.72M5.93,17.57C3.92,15.56 2.69,13.16 2.35,10.92L7.23,8.83L14.67,16.27L12.58,21.15C10.34,20.81 7.94,19.58 5.93,17.57Z",$e="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z",ke="M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z",Ce="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Ae="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",Se="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Me="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",Le="M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",Te="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",He="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",ze="M20,2H4C2.89,2 2,2.89 2,4V20C2,21.11 2.89,22 4,22H20C21.11,22 22,21.11 22,20V4C22,2.89 21.11,2 20,2M20,20H4V4H20M13,8V10H11V8H9L12,5L15,8M16,15V13H14V11H16V9L19,12M10,13H8V15L5,12L8,9V11H10M15,16L12,19L9,16H11V14H13V16",Ee="M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",De="M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z",Ne="M18 15V18H15V20H18V23H20V20H23V18H20V15H18M13.3 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V13.3C20.4 13.1 19.7 13 19 13C17.9 13 16.8 13.3 15.9 13.9L14.5 12L11 16.5L8.5 13.5L5 18H13.1C13 18.3 13 18.7 13 19C13 19.7 13.1 20.4 13.3 21Z",Re="M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z",Ve="M18,15A3,3 0 0,1 21,18A3,3 0 0,1 18,21C16.69,21 15.58,20.17 15.17,19H14V17H15.17C15.58,15.83 16.69,15 18,15M18,17A1,1 0 0,0 17,18A1,1 0 0,0 18,19A1,1 0 0,0 19,18A1,1 0 0,0 18,17M18,8A1.43,1.43 0 0,0 19.43,6.57C19.43,5.78 18.79,5.14 18,5.14C17.21,5.14 16.57,5.78 16.57,6.57A1.43,1.43 0 0,0 18,8M18,2.57A4,4 0 0,1 22,6.57C22,9.56 18,14 18,14C18,14 14,9.56 14,6.57A4,4 0 0,1 18,2.57M8.83,17H10V19H8.83C8.42,20.17 7.31,21 6,21A3,3 0 0,1 3,18C3,16.69 3.83,15.58 5,15.17V14H7V15.17C7.85,15.47 8.53,16.15 8.83,17M6,17A1,1 0 0,0 5,18A1,1 0 0,0 6,19A1,1 0 0,0 7,18A1,1 0 0,0 6,17M6,3A3,3 0 0,1 9,6C9,7.31 8.17,8.42 7,8.83V10H5V8.83C3.83,8.42 3,7.31 3,6A3,3 0 0,1 6,3M6,5A1,1 0 0,0 5,6A1,1 0 0,0 6,7A1,1 0 0,0 7,6A1,1 0 0,0 6,5M11,19V17H13V19H11M7,13H5V11H7V13Z",Ie="M19,13H5V11H19V13Z",Pe="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z",Oe="M14,19H18V5H14M6,19H10V5H6V19Z",je="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",Ue="M8,5.14V19.14L19,12.14L8,5.14Z",Fe="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z",We="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",qe="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",Be="M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z",Ze="M13,4.07V1L8.45,5.55L13,10V6.09C15.84,6.57 18,9.03 18,12C18,14.97 15.84,17.43 13,17.91V19.93C16.95,19.44 20,16.08 20,12C20,7.92 16.95,4.56 13,4.07M7.1,18.32C8.26,19.22 9.61,19.76 11,19.93V17.9C10.13,17.75 9.29,17.41 8.54,16.87L7.1,18.32M6.09,13H4.07C4.24,14.39 4.79,15.73 5.69,16.89L7.1,15.47C6.58,14.72 6.23,13.88 6.09,13M7.11,8.53L5.7,7.11C4.8,8.27 4.24,9.61 4.07,11H6.09C6.23,10.13 6.58,9.28 7.11,8.53Z",Ke="M16.89,15.5L18.31,16.89C19.21,15.73 19.76,14.39 19.93,13H17.91C17.77,13.87 17.43,14.72 16.89,15.5M13,17.9V19.92C14.39,19.75 15.74,19.21 16.9,18.31L15.46,16.87C14.71,17.41 13.87,17.76 13,17.9M19.93,11C19.76,9.61 19.21,8.27 18.31,7.11L16.89,8.53C17.43,9.28 17.77,10.13 17.91,11M15.55,5.55L11,1V4.07C7.06,4.56 4,7.92 4,12C4,16.08 7.05,19.44 11,19.93V17.91C8.16,17.43 6,14.97 6,12C6,9.03 8.16,6.57 11,6.09V10L15.55,5.55Z",Ye="M18,18H6V6H18V18Z",Ge="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",Xe="M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z",Je="M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z";const Qe=(t,e=20)=>K`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${t}></path></svg>`,ti=[[0,0,44,54],[47,0,53,34],[47,37,31,63],[0,57,44,43],[81,37,19,30]];function ei(t){return Z`<div class="skeleton-lines" role="status" aria-label=${t}>
    ${[78,56,68].map((t,e)=>Z`<span class="skeleton-block" aria-hidden="true" style="width:${t}%;--i:${e}"></span>`)}
  </div>`}const ii=c`
  .skeleton-map {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    /* Place des puces d'état et du bouton menu, en haut de la carte. */
    padding: 56px 24px 24px;
    box-sizing: border-box;
  }
  .skeleton-plan {
    position: relative;
    height: min(100%, 320px);
    max-width: 100%;
    aspect-ratio: 4 / 3;
  }
  .skeleton-plan .skeleton-block {
    position: absolute;
    box-sizing: border-box;
    border: 3px solid transparent;
    background-clip: padding-box;
    border-radius: 10px;
  }
  .skeleton-lines {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 16px;
  }
  .skeleton-lines .skeleton-block {
    height: 14px;
    border-radius: 7px;
  }
  .skeleton-block {
    display: block;
    background-color: rgba(127, 127, 127, 0.16);
    animation: dc-skeleton-pulse 1.6s ease-in-out infinite;
    animation-delay: calc(var(--i, 0) * 120ms);
  }
  @keyframes dc-skeleton-pulse {
    0%,
    100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
  /* Onglet qui s'affiche : léger fondu montant. */
  .section {
    /* Sans remplissage : aucune transformation ne reste après l'animation (fenêtres fixes). */
    animation: dc-section-in 0.22s ease-out;
  }
  @keyframes dc-section-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton-block,
    .section {
      animation: none;
    }
  }
`,oi=t=>!!t&&!["unavailable","unknown"].includes(t.state),si=t=>{const e=oi(t),i=t?.state,o="cleaning"===i||"returning"===i,s="paused"===i||"error"===i;return{main:o?{service:"pause",label:"pause",icon:Oe,enabled:e}:{service:"start",label:ai(t)?"resume":"start",icon:Ue,enabled:e},stop:{visible:!0,enabled:e&&(o||s)},dock:{visible:"docked"!==i,enabled:e&&"returning"!==i},locate:{visible:!0,enabled:e}}},ri=t=>"cleaning"===t?.state||!0===t?.attributes.started,ai=t=>"paused"===t?.state||"error"===t?.state&&!1!==t.attributes.started,ni={capture:!0};class li{constructor(t,e,i=window){this._onChange=t,this._element=e,this._target=i,this.open=!1,this.outside=t=>{const e=this._element();e&&t.composedPath().includes(e)||this.set(!1)}}set(t){t!==this.open&&(this.open=t,t?this._target.addEventListener("pointerdown",this.outside,ni):this._target.removeEventListener("pointerdown",this.outside,ni),this._onChange())}}const ci=c`
  dc-map-view {
    position: absolute;
    inset: 0;
  }
  .message {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--secondary-text-color);
    padding: 16px;
    text-align: center;
  }
  .top {
    position: absolute;
    top: 8px;
    left: 8px;
    right: 56px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 2;
    pointer-events: none;
  }
  .top.full {
    right: 8px;
  }
  dc-error-banner,
  dc-temp-map-banner {
    pointer-events: auto;
    max-width: 460px;
  }
  .status {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    pointer-events: none;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 16px;
    font-size: 13px;
    background: var(--card-background-color, #fff);
    background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  }
  .chip.state {
    font-weight: 500;
  }
  .chip.stale {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
    color: var(--warning-color, #ffa600);
  }
  .banner {
    position: absolute;
    top: 8px;
    left: 8px;
    right: 56px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding: 6px 6px 6px 12px;
    border-radius: 18px;
    font-size: 13px;
    font-weight: 500;
    background: var(--card-background-color, #fff);
    background: color-mix(in srgb, var(--card-background-color, #fff) 90%, transparent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    z-index: 2;
  }
  .banner span {
    flex: 1;
  }
  .banner-close {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 14px;
    border: none;
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .popup {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    width: min(320px, calc(100% - 24px));
    padding: 10px;
    border-radius: 14px;
    background: var(--card-background-color, #fff);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 3;
  }
  .popup-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .popup img {
    width: 100%;
    border-radius: 10px;
  }
  .obstacle-ignore {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 18px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .obstacle-ignore:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .chip.error {
    color: var(--error-color);
  }
  .hold-backdrop {
    position: absolute;
    inset: 0;
    z-index: 4;
  }
  .hold-menu {
    position: absolute;
    z-index: 5;
    width: 220px;
    padding: 6px;
    border-radius: 14px;
    background: var(--card-background-color, #fff);
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
  }
  .hold-title {
    padding: 6px 10px 4px;
    font-size: 13px;
    font-weight: 600;
    color: var(--secondary-text-color);
  }
  .hold-menu button {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
  }
  .hold-menu button:hover {
    background: rgba(127, 127, 127, 0.12);
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  .hold-menu button[disabled] {
    opacity: 0.4;
    cursor: default;
  }
  .hold-menu .icon {
    color: var(--secondary-text-color);
  }
  .hold-sep {
    height: 1px;
    margin: 4px 6px;
    background: var(--divider-color);
  }
  .section-failed {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px 16px;
    text-align: center;
    color: var(--secondary-text-color);
  }
  .tilt-text {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  ${c`
  .tools {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    /* Cadre transparent : seuls les boutons visibles prennent les appuis, la carte reçoit le reste. */
    pointer-events: none;
    --tools-ease: cubic-bezier(0.2, 0.9, 0.3, 1.2);
  }
  .fab {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: none;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-text-color);
    background: var(--card-background-color, #fff);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
    cursor: pointer;
    transition:
      background-color 0.2s,
      color 0.2s,
      box-shadow 0.2s;
  }
  .fab:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }
  .fab.menu {
    position: relative;
    z-index: 1;
    pointer-events: auto;
  }
  /* Trois barres qui se croisent en « × » à l'ouverture. */
  .bars {
    position: relative;
    width: 18px;
    height: 14px;
  }
  .bars i {
    position: absolute;
    left: 0;
    width: 100%;
    height: 2px;
    border-radius: 1px;
    background: currentColor;
    transition:
      transform 0.28s var(--tools-ease),
      opacity 0.2s;
  }
  .bars i:nth-child(1) {
    top: 0;
  }
  .bars i:nth-child(2) {
    top: 6px;
  }
  .bars i:nth-child(3) {
    top: 12px;
  }
  .open .bars i:nth-child(1) {
    transform: translateY(6px) rotate(45deg);
  }
  .open .bars i:nth-child(2) {
    opacity: 0;
    transform: scaleX(0.2);
  }
  .open .bars i:nth-child(3) {
    transform: translateY(-6px) rotate(-45deg);
  }
  .dot {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-color);
    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
  }
  .tools-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
    visibility: hidden;
    transition: visibility 0s linear 0.3s;
  }
  .open .tools-items {
    visibility: visible;
    transition-delay: 0s;
    pointer-events: auto;
  }
  /* Chaque bouton sort de derrière le bouton menu, en cascade ; il y rentre dans l'ordre inverse. */
  .tool {
    opacity: 0;
    transform: translateY(calc((var(--i) + 1) * -48px)) scale(0.5);
    transition:
      transform 0.26s var(--tools-ease),
      opacity 0.18s;
    transition-delay: calc((var(--n) - 1 - var(--i)) * 25ms);
  }
  .open .tool {
    opacity: 1;
    transform: none;
    transition-delay: calc(var(--i) * 40ms);
  }
  @media (prefers-reduced-motion: reduce) {
    .bars i,
    .tool {
      transition: none;
    }
  }
  .fab.native.on,
  .fab.tilt.on,
  .fab.lock.on {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
`}
  ${ii}
`,di=Object.freeze({}),hi=Object.freeze([]),pi=(t,e,i,o)=>{const s=t.bounds,[r,a]=t.toMm(s.x+s.w/2,s.y+s.h/2),n=Math.min(s.w*t.grid/i,s.h*t.grid/o);return{image_id:e,width:i,height:o,x:r,y:a,scale:ui(n,3),angle:0,opacity:.5}},ui=(t,e=0)=>Math.round(t*10**e)/10**e,_i=t=>{const e=t.angle*Math.PI/180,i=Math.abs(Math.cos(e)),o=Math.abs(Math.sin(e));return[t.width*i+t.height*o,t.width*o+t.height*i]},mi=(t,e="background")=>{const[i,o]=_i(t),s=i*t.scale/2,r=o*t.scale/2;return{id:e,kind:"rect",style:"background",points:[t.x-s,t.y-r,t.x+s,t.y+r].map(t=>Math.round(t))}},gi=(t,e)=>{const[i,o,s,r]=e.points,[a,n]=_i(t),l=Math.sqrt(Math.abs(s-i)/a*(Math.abs(r-o)/n));return{...t,x:Math.round((i+s)/2),y:Math.round((o+r)/2),scale:ui(l,3)||t.scale}},bi=t=>{const e=ui((t%360+540)%360-180,1);return-180===e?180:e},fi=(t,e)=>({...t,angle:bi(t.angle+e)}),vi=(t,e)=>({...t,scale:ui(t.scale*e,3)}),yi=(t,e)=>JSON.stringify(t??null)===JSON.stringify(e??null),wi=(t,e)=>void 0!==e&&t?.[String(e)]||di,xi=(t,e)=>t?.furnituresSupported?hi:e.furnitures??hi;class $i{constructor(t){this._onChange=t}start(t){this.stop();const e={};this._token=e;const i=t(t=>{this._token===e&&(this.floors=t.floors??{},this._onChange())});this._unsub=i,i.catch(()=>{this._token===e&&(this._token=void 0,this._unsub=void 0)})}stop(){const t=this._unsub;this._unsub=void 0,this._token=void 0,t?.then(t=>t()).catch(()=>{})}clear(){this.floors&&(this.floors=void 0,this._onChange())}}const ki=(t=document)=>{let e=t.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e&&"function"==typeof e.focus?e:void 0};function Ci(t,e=window){e.dispatchEvent(new CustomEvent("haptic",{detail:t}))}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let Ai=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Si={},Mi=(t=>(...e)=>({_$litDirective$:t,values:e}))(class extends Ai{constructor(){super(...arguments),this.ot=Si}render(t,e){return e()}update(t,[e,i]){if(Array.isArray(e)){if(Array.isArray(this.ot)&&this.ot.length===e.length&&e.every((t,e)=>t===this.ot[e]))return Y}else if(this.ot===e)return Y;return this.ot=Array.isArray(e)?Array.from(e):e,this.render(e,i)}}),Li=t=>1===t||2===t||3===t,Ti=12e6;let Hi=Ti,zi=-1/0;const Ei=(t,e,i)=>Math.max(1,Math.min(6,Math.floor(Math.sqrt(i/(t*e))))),Di=512,Ni=t=>t>=1&&t<100?t:t>100&&t<200?t-100:0,Ri=t=>t>=1&&t<100?"room":t>100&&t<200?"wall":t>200&&t<232?"none":255===t||251===t?"wall":t===Di?"carpet":254===t||253===t||252===t||t>0&&t<250?"floor":"none",Vi=(t,e=0)=>{if(t.length>=8){const i=[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]]];if(!e)return i;const o=-e*Math.PI/180,s=Math.cos(o),r=Math.sin(o),a=i.reduce((t,e)=>t+e[0],0)/4,n=i.reduce((t,e)=>t+e[1],0)/4;return i.map(([t,e])=>{const i=t-a,o=e-n;return[i*s+o*r+a,-i*r+o*s+n]})}const[i,o,s,r]=t;return[[i,o],[s,o],[s,r],[i,r]]};class Ii{constructor(t,e,i=!1,o=!1){this._raw=t,this._names=e,this._robotAtDock=i;const s=t,r=e,a=i,n=s.size;this.empty=!!s.empty_map||!n||!s.data;const[l,c,,,d,h,p,u,_,m]=n??[0,0,0,0,1,1,50,0,[0,0,0,0],null],g=t=>!1===t[10]||0===t[10],b=new Set((s.segments??[]).filter(g).map(t=>Number(t[0])));this.left=l,this.top=c,this.width=d,this.height=h,this.grid=p||50,this.rotation=u||0;const f=b.size&&4===m?.length?m:_,[v,y,w,x]=4===f?.length?f:[0,0,0,0];this.bounds={x:v,y:y,w:Math.max(1,d-v-w),h:Math.max(1,h-y-x)},this.wifi=o,this.scale=Ei(this.bounds.w,this.bounds.h,Hi),this.mapId=s.map_id??0,this.floorId=s.saved_map_id||s.map_id||0,this.frameId=s.frame_id??0,this.docked=!!s.docked,this.layers=new Map,this.roomGrid=new Uint8Array(d*h);let $=0;for(const[t,e]of Object.entries(s.data??{})){$=31*$+Number(t)|0;for(let t=0;t<e.length;t++)$=31*$+e[t]|0}this.layersKey=`${d}x${h}:${l},${c}:${$}:${[...b].join(",")}`;const k=new Map;for(const[t,e]of Object.entries(s.data??{})){const i=Number(t),s=o?0:Ni(i);if(!b.has(s)&&(this.layers.set(i,e),s))for(let t=0;t+2<e.length;t+=3){k.set(s,(k.get(s)??0)+e[t+2]);const i=h-1-e[t+1];if(i<0||i>=h||e[t]<0||e[t]>=d)continue;const o=i*d+e[t];this.roomGrid.fill(s,o,Math.min(o+e[t+2],(i+1)*d))}}this.rooms=(s.segments??[]).map(t=>{const e=Number(t[0]);return{id:e,name:r[String(e)]??`#${e}`,x:Number(t[1]),y:Number(t[2]),colorIndex:Number(t[6]??e),order:Number(t[12]??0),hidden:g(t),floorMaterial:Number(t[8]??0),floorDirection:null==t[9]?null:Number(t[9]),area:(k.get(e)??0)*this.grid*this.grid/1e6}});const C=t=>t&&t.length>=2?{x:t[0],y:t[1],angle:t[2]??0}:null;this.charger=C(s.charger_position),this.robot=C(s.robot_position)??(a&&this.charger?{...this.charger}:null),this.walls=s.virtual_walls??[];const A=t=>Vi(t.slice(0,8),t.length>=9&&Number(t[8])||0);this.noGo=(s.no_go??[]).map(A),this.noMop=(s.no_mop??[]).map(A),this.noMopHidden=(s.no_mop??[]).map(t=>t.length>=10&&!!Number(t[9])),this.angledZones=[...s.no_go??[],...s.no_mop??[]].some(t=>t.length>=9&&0!==Number(t[8])&&!!t[8]),this.activeAreas=(s.active_areas??[]).map(t=>Vi(t)),this.activeSegments=s.active_segments??[],this.activePoints=(s.active_points??[]).filter(t=>t.length>=2),this.completedSegments=s.completed_segments??[],this.path=(s.path??[]).map(t=>({type:t[0],points:t.slice(1)})),this.obstacles=(s.obstacles??[]).map(t=>({key:String(t[0]),x:Number(t[1]),y:Number(t[2]),type:Number(t[3]),hasPicture:2===Number(t[6]),ignoreStatus:null==t[5]?null:Number(t[5])})),this.carpets=s.carpets?s.carpets.map(t=>Vi(t.slice(0,8))):null,this.carpetEllipses=(s.carpets??[]).map(t=>!!t[9]),this.deletedCarpets=s.deleted_carpets?(t=>{const e=t.filter(t=>Array.isArray(t)&&t.length>=6).map(t=>({rect:[t[0],t[1],t[4],t[5]].map(t=>Math.round(Number(t))),id:t[8]})),i=e.length>0&&e.every(t=>"number"==typeof t.id&&Number.isInteger(t.id)&&t.id>=0);return e.map(t=>i?[...t.rect,t.id]:t.rect)})(s.deleted_carpets):null,this.carpetHidden=(s.carpets??[]).map(t=>!!t[13]);const S=(t,e)=>{if(t.length<9||null==t[8])return null;const i=[0,2,4,6].map(e=>Number(t[e])),o=[1,3,5,7].map(e=>Number(t[e]));return{id:Number(t[8]),objectType:e,type:null==t[12]?null:Number(t[12]),cleaning:null==t[10]?null:Number(t[10]),x:i.reduce((t,e)=>t+e,0)/4,y:o.reduce((t,e)=>t+e,0)/4}};this.carpetInfo=[...(s.carpets??[]).map(t=>S(t,1)),...(s.detected_carpets??[]).filter(t=>!0!==t[13]).map(t=>S(t,0))].filter(t=>!!t),this.detectedCarpets=(s.detected_carpets??[]).filter(t=>!0!==t[13]&&t.length>=8&&t.slice(0,8).every(t=>"number"==typeof t)).map(t=>Vi(t.slice(0,8)));const M=s.router_position;this.router=M&&M.length>=2?{x:Number(M[0]),y:Number(M[1]),angle:0}:null,this.virtualThresholds=s.virtual_thresholds??null,this.passableThresholds=s.passable_thresholds??[],this.impassableThresholds=s.impassable_thresholds??[],this.ramps=(s.ramps??[]).map(A),this.furnitures=(s.furnitures??[]).map(t=>({x:t[0],y:t[1],width:t[2],height:t[3],type:t[4],editType:t[5]??0,angle:t[6]??0,scale:t[7]??1,segmentId:t[8]??0,furnitureId:t[9]??-1})),this.furnituresSupported=null!=s.furnitures,this.curtains=s.curtains??null}rebuilt(){return new Ii(this._raw,this._names,this._robotAtDock,this.wifi)}toScreen(t,e){return[(t-this.left)/this.grid,this.height-(e-this.top)/this.grid]}toMm(t,e){return[Math.round(this.left+t*this.grid),Math.round(this.top+(this.height-e)*this.grid)]}roomAt(t,e){const i=Math.floor(t),o=Math.floor(e);return i<0||o<0||i>=this.width||o>=this.height?0:this.roomGrid[o*this.width+i]}screenAngle(t){return-t}}const Pi=t=>"number"==typeof t&&Number.isFinite(t)?t:null,Oi=t=>{const e=(t=>{if(!Array.isArray(t))return null;const e=[];for(const i of t){const t=Pi(i?.vacuum?.x),o=Pi(i?.vacuum?.y),s=Pi(i?.map?.x),r=Pi(i?.map?.y);if(null===t||null===o||null===s||null===r)return null;if(e.push([t,o,s,r]),3===e.length)return e}return null})(t);if(!e)return null;const[[i,o,s,r],[a,n,l,c],[d,h,p,u]]=e,_=a-i,m=n-o,g=d-i,b=h-o,f=_*b-g*m;if(!f)return null;const v=l-s,y=p-s,w=c-r,x=u-r,$=(v*b-y*m)/f,k=(y*_-v*g)/f,C=(w*b-x*m)/f,A=(x*_-w*g)/f;return[$,C,k,A,s-$*i-k*o,r-C*i-A*o]},ji=([t,e,i,o,s,r])=>{const a=t*o-e*i;return a?[o/a,-e/a,-i/a,t/a,(i*r-o*s)/a,(e*s-t*r)/a]:null};class Ui{constructor(t,e){this._onChange=t,this._onReload=e}sync(t,e){if(!t)return void this.stop();if(this._unsub)return;const i={};this._token=i;const o=e(t=>{if(this._token!==i)return;if(t?.reload)return this._onReload();const e=(t=>{const e=t;if(!e||"string"!=typeof e.image||!e.image)return null;const i=Pi(e.map_id),o=Oi(e.calibration);if(null===i||!o||!ji(o))return null;const s=Array.isArray(e.hidden)?e.hidden:[];return{src:`data:image/png;base64,${e.image}`,toImage:o,mapId:i,hideRobot:s.includes("robot"),hidePath:s.includes("path")}})(t);e&&(this.frame=e,this._onChange())});this._token===i?(this._unsub=o,o.catch(()=>{this._token===i&&(this._token=void 0,this._unsub=void 0)})):o.then(t=>t()).catch(()=>{})}stop(){const t=this._unsub;this._unsub=void 0,this._token=void 0,t?.then(t=>t()).catch(()=>{})}clear(){this.frame&&(this.frame=void 0,this._onChange())}}const Fi=(t,e)=>t===e||!!t&&!!e&&t.src===e.src&&!!t.hideRobot==!!e.hideRobot&&!!t.hidePath==!!e.hidePath&&t.toImage.every((t,i)=>t===e.toImage[i]),Wi=(t,e)=>{const i=new Image;i.onload=()=>e(!0),i.onerror=()=>e(!1),i.src=t};class qi{constructor(t,e=Wi){this._onChange=t,this._load=e}request(t){return t?t.src===this.shown?.src?(this._pending=void 0,void(Fi(t,this.shown)||(this.shown=t,this._onChange()))):void(t.src!==this._failed?t.src!==this._pending?.src?(this._pending=t,this._load(t.src,e=>{if(this._pending?.src!==t.src)return;const i=this._pending;this._pending=void 0,e?this.shown=i:(this._failed=t.src,this.shown=void 0),this._onChange()})):this._pending=t:this._pending=void 0):(this._pending=void 0,void(this.shown&&(this.shown=void 0,this._onChange())))}}class Bi{constructor(t,e){this._onChange=t,this._ms=e}track(t,e=!1){t||e?(this._cancel(),this.leaving=void 0):this._last&&(this.leaving={src:this._last.src,transform:this._last.transform},this._cancel(),this._timer=setTimeout(()=>{this._timer=void 0,this.leaving=void 0,this._onChange()},this._ms)),this._last=t?{src:t.src,transform:t.transform}:void 0}stop(){this._cancel(),this.leaving=this._last=void 0}_cancel(){void 0!==this._timer&&clearTimeout(this._timer),this._timer=void 0}}const Zi=["#b9d4ee","#c4dfc0","#d5c9ee","#f5cdb3","#ecdfb4","#b7e0d6","#f1c4d1","#dbe6b4"],Ki=["#3f6188","#43705a","#5e548c","#85594a","#7a6c44","#3b706d","#7c4c66","#5f7244"],Yi=(t,e,i)=>t.getPropertyValue(e).trim()||i;let Gi=null;const Xi=(t,e)=>{t.fillStyle="#000",t.fillStyle=e;const i=(t=>{if(/^#[0-9a-f]{6}$/i.test(t)){const e=parseInt(t.slice(1),16);return[e>>16&255,e>>8&255,255&e,255]}const e=t.match(/^rgba?\(([^)]+)\)$/);if(!e)return;const i=e[1].split(/[\s,/]+/).filter(Boolean);if(i.length<3)return;const[o,s,r]=i.slice(0,3).map(Number),a=i[3],n=void 0===a?1:a.endsWith("%")?Number(a.slice(0,-1))/100:Number(a);return[o,s,r,n].every(Number.isFinite)?[o,s,r,Math.round(255*n)]:void 0})(String(t.fillStyle));if(i)return i;t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="copy",t.fillRect(0,0,1,1),t.restore();const o=t.getImageData(0,0,1,1).data,s=o[3];return s?[Math.round(255*o[0]/s),Math.round(255*o[1]/s),Math.round(255*o[2]/s),s]:[0,0,0,0]},Ji=(t,e)=>{if(Gi??=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),!Gi)return t;const[i,o,s,r]=Xi(Gi,t);return`rgba(${i}, ${o}, ${s}, ${r/255*e})`},Qi=t=>t?-t:0,to=(t,e,i)=>{const o=-Qi(t)*Math.PI/180,s=Math.cos(o),r=Math.sin(o),a=t=>Math.round(1e6*t)/1e6+0;return[a(e*s-i*r),a(e*r+i*s)]},eo=(t,e,i,o,s)=>{if(e.wifi){return{2:i.wall,10:"#9e9e9e",11:"#e53935",12:"#fb8c00",13:"#c0ca33",14:"#43a047"}[t]??null}switch(Ri(t)){case"room":{if(o.has(t))return i.selected;const e=s.get(t)??t;return i.rooms[e%i.rooms.length]}case"floor":return i.floor;default:return null}},io=t=>{const e=[],i=[];for(const o of t.layers.keys()){if(t.wifi){o!==Di&&e.push(o);continue}const s=Ri(o);"wall"===s?i.push(o):"room"!==s&&"floor"!==s||e.push(o)}return{floors:e,walls:i}};class oo extends Error{}const so=t=>{const{width:e,height:i}=t.canvas;if(e<1||i<1)return!0;const o=e-1,s=i-1;t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="source-over",t.globalAlpha=1,t.filter="none",t.fillStyle="#fff",t.fillRect(o,s,1,1);const r=255===t.getImageData(o,s,1,1).data[3];return t.clearRect(o,s,1,1),t.restore(),r},ro=(t,e)=>{const i=t.getContext("2d",e);if(!i||!so(i))throw new oo;return i};let ao;const no=(t,e,i,o)=>{const{x:s,y:r}=i.bounds;let a=1/0,n=1/0,l=-1/0,c=-1/0;for(const t of e)for(let e=0;e+2<t.length;e+=3){const o=i.height-1-t[e+1]-r,d=t[e]-s;a=Math.min(a,d),l=Math.max(l,d+t[e+2]),n=Math.min(n,o),c=Math.max(c,o+1)}if(a===1/0)return;a-=1,n-=1,l+=1,c+=1;const d=l-a,h=c-n,p=document.createElement("canvas"),u=document.createElement("canvas");try{lo(t,e,i,o,p,u,{x0:a,y0:n,w:d,h:h})}finally{p.width=p.height=0,u.width=u.height=0}},lo=(t,e,i,o,s,r,{x0:a,y0:n,w:l,h:c})=>{const{x:d,y:h}=i.bounds,p=i.scale;s.width=l,s.height=c;const u=ro(s);u.fillStyle="#fff";for(const t of e)for(let e=0;e+2<t.length;e+=3){const o=i.height-1-t[e+1]-h;u.fillRect(t[e]-d-a,o-n,t[e+2],1)}r.width=l*p,r.height=c*p;const _=ro(r,{willReadFrequently:!0});_.imageSmoothingEnabled=!0,_.imageSmoothingQuality="high",_.drawImage(s,0,0,l*p,c*p);const[m,g,b,f]=(t=>{ao||(ao=document.createElement("canvas"),ao.width=ao.height=1);const e=ao.getContext("2d",{willReadFrequently:!0});if(!e)throw new oo;return Xi(e,t)})(o),v=_.getImageData(0,0,r.width,r.height),y=v.data;for(let t=0;t<y.length;t+=4)y[t+3]>=128?(y[t]=m,y[t+1]=g,y[t+2]=b,y[t+3]=f):y[t+3]=0;_.putImageData(v,0,0),t.drawImage(r,a*p,n*p)},co=new Set,ho=(t,e)=>e>0?Math.ceil(e*t.scale)+3*t.scale:0,po=(t,e,i)=>{const{w:o,h:s}=e.bounds,r=ho(e,i);t.width=o*e.scale+2*r,t.height=s*e.scale+2*r;const a=t.getContext("2d");return a&&so(a)?(a.clearRect(0,0,t.width,t.height),a.translate(r,r),a):null},uo=new WeakMap,_o=(t,e,i,o,s=!1)=>{const{structure:r,specks:a}=(t=>{let e=uo.get(t);if(!e){const i=(t.wifi?[255,251]:io(t).walls).map(e=>t.layers.get(e)).filter(t=>!!t);e=bo(i,t),uo.set(t,e)}return e})(e);a.length&&(t.save(),s&&(t.globalCompositeOperation="source-atop"),no(t,[a],e,i.speck),t.restore()),r.length&&o>0?vo(t,[r],e,i,o):r.length&&no(t,[r],e,i.wall)},mo=t=>{try{return t(),!0}catch(t){if(t instanceof oo)return!1;throw t}},go=(t,e,i,o)=>{const s=po(t,e,o);if(!s)throw new oo;const r=co,a=new Map(e.rooms.map(t=>[t.id,t.colorIndex])),n=new Map;for(const t of io(e).floors){const o=e.layers.get(t),s=eo(t,e,i,r,a);s&&(n.has(s)||n.set(s,[]),n.get(s).push(o))}for(const[t,i]of n)no(s,i,e,t);o>0&&fo(s,e,i);const l=e.layers.get(Di);l&&yo(s,l,e,i.carpet),_o(s,e,i,o)},bo=(t,e)=>{const{x:i,y:o,w:s,h:r}=e.bounds,a=new Uint8Array(s*r);for(const n of t)for(let t=0;t+2<n.length;t+=3){const l=e.height-1-n[t+1]-o;if(!(l<0||l>=r))for(let e=0;e<n[t+2];e++){const o=n[t]+e-i;o>=0&&o<s&&(a[l*s+o]=1)}}const n=[],l=[];for(let t=0;t<a.length;t++){if(1!==a[t])continue;for(l.length=0,n.push(t),a[t]=4;n.length;){const t=n.pop();l.push(t);const e=t%s,i=(t-e)/s;for(let t=-1;t<=1;t++)for(let o=-1;o<=1;o++){const l=e+o,c=i+t;if(l<0||c<0||l>=s||c>=r)continue;const d=c*s+l;1===a[d]&&(a[d]=4,n.push(d))}}const e=l.length<=12?3:2;for(const t of l)a[t]=e}const c=t=>{const n=[];for(let l=0;l<r;l++){let r=0;for(;r<s;){if(a[l*s+r]!==t){r++;continue}const c=r;for(;r<s&&a[l*s+r]===t;)r++;n.push(c+i,e.height-1-(l+o),r-c)}}return n};return{structure:c(2),specks:c(3)}},fo=(t,e,i)=>{const o=document.createElement("canvas");try{o.width=t.canvas.width,o.height=t.canvas.height;const s=ro(o);s.drawImage(t.canvas,0,0),s.globalCompositeOperation="source-in",s.fillStyle=i.slab,s.fillRect(0,0,o.width,o.height);const r=Math.max(2,Math.round(1.5*e.scale)),[a,n]=to(e.rotation,0,1);t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="destination-over";for(let e=1;e<=r;e++)t.drawImage(o,a*e,n*e);t.restore()}finally{o.width=o.height=0}},vo=(t,e,i,o,s)=>{const r=document.createElement("canvas"),a=document.createElement("canvas");try{r.width=t.canvas.width,r.height=t.canvas.height;const n=ro(r);no(n,e,i,o.wallSide);const l=Math.round(s*i.scale),[c,d]=to(i.rotation,0,-1),[h,p]=to(i.rotation,i.scale,1.5*i.scale);if(((t=("undefined"==typeof CanvasRenderingContext2D?void 0:CanvasRenderingContext2D.prototype))=>!!t&&"filter"in t)()){t.save(),t.filter=`blur(${Math.max(1,i.scale)}px)`,t.globalAlpha=.35,t.globalCompositeOperation="source-atop",a.width=r.width,a.height=r.height;const e=ro(a);e.drawImage(r,0,0),e.globalCompositeOperation="source-in",e.fillStyle="#000",e.fillRect(0,0,a.width,a.height),t.drawImage(a,h,p),t.restore(),a.width=a.height=0}for(let e=0;e<l;e++)t.drawImage(r,c*e,d*e);n.globalCompositeOperation="source-in",n.fillStyle=o.wall,n.fillRect(0,0,r.width,r.height),t.drawImage(r,c*l,d*l)}finally{r.width=r.height=0,a.width=a.height=0}},yo=(t,e,i,o)=>{const{x:s,y:r}=i.bounds,a=i.scale;t.strokeStyle=o,t.lineWidth=1,t.beginPath();for(let o=0;o+2<e.length;o+=3){const n=(i.height-1-e[o+1]-r)*a;for(let i=0;i<e[o+2];i++){const r=(e[o]+i-s)*a;t.moveTo(r,n+a),t.lineTo(r+a,n)}}t.stroke()},wo=K`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,xo=K`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--info-color, #039be5)" />
    <rect x="-5.5" y="1" width="11" height="4" rx="1" fill="#fff" />
    <path d="M-3 1 V-3 M3 1 V-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
    <path d="M-6 -4.5 A7 7 0 0 1 6 -4.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" />
  </svg>`,$o=K`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`,ko=400;let Co=0;const Ao=()=>`s${Date.now().toString(36)}${(Co++).toString(36)}`,So=(t,e,i,o)=>({id:Ao(),kind:"rect",style:o,points:[Math.round(t-i/2),Math.round(e-i/2),Math.round(t+i/2),Math.round(e+i/2)]}),Mo=(t,e,i,o)=>({id:Ao(),kind:"line",style:o,points:[Math.round(t-i/2),Math.round(e),Math.round(t+i/2),Math.round(e)]}),Lo=t=>{const[e,i,o,s]=t.points.map(Math.round);return"line"===t.kind?[e,i,o,s]:[Math.min(e,o),Math.min(i,s),Math.max(e,o),Math.max(i,s)]},To=c`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    /* Page qui défile ou carte verrouillée : le navigateur garde le défilement à un doigt. */
    :host([cooperative]),
    :host([locked]) {
      touch-action: pan-x pan-y;
    }
    :host([locked]) .viewport {
      cursor: default;
    }
    .shapes .body,
    .shapes .handle,
    .shapes .target,
    .shapes .delete {
      touch-action: none;
    }
    .shapes .delete:focus-visible {
      outline: 2px solid var(--primary-color);
    }
    .hint {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      text-align: center;
      font-size: 16px;
      font-weight: 500;
      color: #fff;
      background: rgba(0, 0, 0, 0.45);
      pointer-events: none;
      z-index: 4;
    }
    .viewport {
      position: absolute;
      inset: 0;
      cursor: grab;
    }
    .viewport.gesture {
      cursor: grabbing;
    }
    .world {
      position: absolute;
      inset: 0;
      transform-origin: 0 0;
      transition: transform 0.35s ease;
    }
    .stage {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
    }
    canvas,
    .overlay {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    /* Carte native : image posée par sa matrice de calage (pixels de l'image → plateau). */
    img.native {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      max-width: none;
      pointer-events: none;
      user-select: none;
    }
    /* Passage carte native ↔ dessin : fondu enchaîné (le dessin passe au-dessus de l'image). */
    canvas.base,
    canvas.selection {
      transition: opacity 0.3s ease;
    }
    canvas.base.under-native {
      opacity: 0;
    }
    /* Pièces choisies : teinte par-dessus l'image, qui reste visible. */
    canvas.selection.over-native {
      opacity: 0.55;
    }
    @media (prefers-reduced-motion: reduce) {
      canvas.base,
      canvas.selection {
        transition: none;
      }
    }
    .overlay {
      overflow: visible;
      pointer-events: none;
    }
    .no-go {
      fill: rgba(var(--rgb-error-color, 219, 68, 55), 0.18);
      stroke: var(--error-color, #db4437);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    .no-mop {
      fill: rgba(var(--rgb-info-color, 3, 155, 229), 0.18);
      stroke: var(--info-color, #039be5);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    .active {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
      stroke: var(--primary-color);
      stroke-width: 1.5;
      stroke-dasharray: 5 4;
      vector-effect: non-scaling-stroke;
    }
    .carpet {
      fill: rgba(127, 127, 127, 0.12);
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 2 2;
      vector-effect: non-scaling-stroke;
    }
    .ramp {
      fill: rgba(var(--rgb-warning-color, 255, 166, 0), 0.15);
      stroke: var(--warning-color, #ffa600);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .furniture {
      fill: rgba(127, 127, 127, 0.18);
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .threshold {
      stroke: var(--warning-color, #ffa600);
      stroke-width: 3;
      stroke-dasharray: 4 3;
      stroke-linecap: round;
      vector-effect: non-scaling-stroke;
    }
    .threshold.passable {
      stroke: var(--success-color, #43a047);
      stroke-dasharray: none;
    }
    .threshold.impassable {
      stroke: var(--error-color, #db4437);
      stroke-dasharray: none;
    }
    .hint-live {
      display: contents;
    }
    .obstacle {
      position: absolute;
      left: 0;
      top: 0;
      width: 14px;
      height: 14px;
      padding: 0;
      border-radius: 50%;
      border: 2px solid var(--card-background-color, #fff);
      background: var(--warning-color, #ffa600);
      pointer-events: auto;
      cursor: pointer;
    }
    .obstacle.photo {
      width: 18px;
      height: 18px;
      background: var(--error-color, #db4437);
    }
    /* Cible tactile d'au moins 24 px (le point reste petit à l'écran). */
    .obstacle::before {
      content: "";
      position: absolute;
      inset: -7px;
      border-radius: 50%;
    }
    .wall {
      stroke: var(--error-color, #db4437);
      stroke-width: 3;
      stroke-linecap: round;
      vector-effect: non-scaling-stroke;
    }
    .markers {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .labels {
      transition: opacity 0.15s ease;
    }
    .labels.tilting {
      opacity: 0;
      transition: none;
    }
    .label,
    .marker {
      position: absolute;
      left: 0;
      top: 0;
      will-change: transform;
    }
    .label {
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
      background: color-mix(in srgb, var(--card-background-color, #fff) 80%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .order {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 16px;
      height: 16px;
      margin-right: 5px;
      border-radius: 8px;
      font-size: 11px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    /* Étiquette sélectionnée (déjà de la couleur principale) : rang en couleurs inversées. */
    .label.selected .order {
      background: var(--text-primary-color, #fff);
      color: var(--primary-color);
      font-weight: 700;
    }
    .label.done .done-mark {
      margin-right: 4px;
      color: var(--success-color, #43a047);
      font-weight: 700;
    }
    .label.current {
      box-shadow: 0 0 0 2px var(--primary-color), 0 1px 3px rgba(0, 0, 0, 0.18);
    }
    .label.out {
      opacity: 0.5;
    }
    .pulse {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 6px;
      border-radius: 50%;
      background: var(--primary-color);
      animation: pulse 1.4s ease-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse {
        animation: none;
      }
    }
    @keyframes pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(3, 169, 244, 0.6);
        box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary-color) 60%, transparent);
      }
      100% {
        box-shadow: 0 0 0 8px transparent;
      }
    }
    .label.selected {
      color: var(--text-primary-color, #fff);
      background: var(--primary-color);
    }
    .marker {
      width: 0;
      height: 0;
    }
    /* Cible discrète : anneau pointillé centré sur le point visé. */
    .marker.target span {
      position: absolute;
      left: -9px;
      top: -9px;
      width: 14px;
      height: 14px;
      border: 2px dashed var(--primary-color, #03a9f4);
      border-radius: 50%;
      pointer-events: none;
    }
    .shapes {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: visible;
    }
    .shapes .body,
    .shapes .handle,
    .shapes .delete {
      pointer-events: auto;
      cursor: move;
    }
    .shapes .body {
      stroke-width: 2;
    }
    .shapes polygon.zone {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.22);
      stroke: var(--primary-color);
    }
    .shapes polygon.no-go {
      fill: rgba(var(--rgb-error-color, 219, 68, 55), 0.22);
      stroke: var(--error-color, #db4437);
    }
    .shapes polygon.no-mop {
      fill: rgba(var(--rgb-info-color, 3, 155, 229), 0.22);
      stroke: var(--info-color, #039be5);
    }
    .shapes line.body {
      stroke: var(--error-color, #db4437);
      stroke-width: 5;
      stroke-linecap: round;
    }
    .shapes polygon.carpet {
      fill: rgba(127, 127, 127, 0.25);
      stroke: var(--secondary-text-color);
    }
    .shapes polygon.frame {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 8 5;
      pointer-events: none;
    }
    .shapes .move-handle {
      pointer-events: auto;
      cursor: move;
      touch-action: none;
    }
    .shapes .move-handle circle {
      fill: var(--primary-color);
      stroke: var(--card-background-color, #fff);
      stroke-width: 2.5;
    }
    .shapes .move-handle path {
      fill: none;
      stroke: var(--text-primary-color, #fff);
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .shapes polygon.furniture {
      fill: rgba(127, 127, 127, 0.3);
      stroke: var(--primary-text-color);
    }
    .shapes line.curtain {
      stroke: var(--info-color, #039be5);
    }
    .shapes line.threshold {
      stroke: var(--warning-color, #ffa600);
    }
    .shapes line.split {
      stroke: var(--primary-color);
      stroke-dasharray: 10 6;
    }
    .shapes .handle {
      fill: var(--card-background-color, #fff);
      stroke: var(--primary-color);
      stroke-width: 2.5;
      cursor: nwse-resize;
    }
    .shapes .delete {
      cursor: pointer;
    }
    .shapes .target {
      pointer-events: auto;
      cursor: move;
    }
    .target-halo {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.22);
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 4 3;
    }
    .target-dot {
      fill: var(--primary-color);
      stroke: var(--card-background-color, #fff);
      stroke-width: 3;
    }
    .shapes .delete circle {
      fill: var(--error-color, #db4437);
    }
    .shapes .delete path {
      stroke: #fff;
      stroke-width: 2;
      stroke-linecap: round;
    }
    .marker svg {
      position: absolute;
      transform: translate(-50%, -50%);
    }
    .robot {
      z-index: 2;
    }
`,Ho=t=>{if(t.length<3)return`M${t.map(t=>t.join(",")).join(" L")}`;let e=`M${t[0][0]},${t[0][1]}`;for(let i=1;i<t.length-1;i++)e+=` Q${t[i][0]},${t[i][1]} ${(t[i][0]+t[i+1][0])/2},${(t[i][1]+t[i+1][1])/2}`;const i=t[t.length-1];return`${e} L${i[0]},${i[1]}`};let zo=class extends pt{constructor(){super(...arguments),this.selected=new Set,this.shapes=[],this.hideRestrictions=!1,this.showOrder=!1,this.cooperative=!1,this.locked=!1,this.tilted=!1,this.insetBottom=0,this.preview=!1,this.native=null,this.background=null,this.localFurnitures=hi,this._nativeLoader=new qi(()=>this.requestUpdate()),this._tilting=!1,this._fade=new Bi(()=>this.requestUpdate(),350),this._held=0,this._located=!1,this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey="",this._selectionKey="",this._selectionRetryAt=0,this._paletteSerial=0,this._interval=2500,this._lastPoseAt=0,this._raf=0,this._pathShown=1/0,this._touchHandler={passive:!1,handleEvent:t=>{const e=t.target;if("touchmove"===t.type&&this._drag&&t.cancelable&&t.touches.length<2&&e?.closest?.(".shapes"))return void t.preventDefault();if(!this.cooperative||this.locked)return;const i=this._mapTouches(t);if("touchend"===t.type||"touchcancel"===t.type||i.length<2)return this._touch=void 0,void(0===i.length&&(this._gesture=!1));t.preventDefault();const o=this._touchInfo(i);this._touch&&(this._gesture=!0,this._located=!1,this._tx+=o.mid.x-this._touch.mid.x,this._ty+=o.mid.y-this._touch.mid.y,this._touch.dist>0&&this._zoomAt(o.dist/this._touch.dist,o.mid.x,o.mid.y),this._userMoved=!0),this._touch=o}},this.hintTouch="Use two fingers to move the map",this.hintWheel="Ctrl + scroll to zoom the map",this.renderFailedLabel="Unable to draw the map",this.obstacleLabel="Obstacle",this.deleteLabel="Delete"}connectedCallback(){super.connectedCallback(),this._anim&&(this._pose={...this._anim.to},this._anim=void 0,this._pathShown=1/0),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this),this._renderGaveUp=void 0,this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._raf),window.clearTimeout(this._hintTimer),window.clearTimeout(this._holdTimer),this._drag=void 0,window.clearTimeout(this._retryTimer),this._retryTimer=void 0,window.clearTimeout(this._selectionTimer),this._selectionTimer=void 0,this._selectionRetryAt=0,window.clearTimeout(this._tiltTimer),this._tilting=!1,this._fade.stop(),window.clearTimeout(this._clearTimer),this._clearTimer=void 0,this._pointers.clear(),this._touch=void 0;for(const t of[this._canvas,this._selectionCanvas])t&&(t.width=t.height=0);this._drawnKey=this._selectionKey=""}locate(){const t=this._pose??this.model?.robot;if(!t||this._located)return this._located=!1,void this.resetView();const e=Math.max(this._scale,2.5*this._fit);this._scale=e;const[i,o]=this._project(this._matrix(),t.x,t.y),s=this._toFlat(this.clientWidth/2,(this.clientHeight+48)/2);this._tx+=s.x-i,this._ty+=s.y-o,this._userMoved=!0,this._located=!0}resetView(){this._userMoved=!1,this._refit(!0)}centerMm(){const t=this._toFlat(this.clientWidth/2,this.clientHeight/2),[e,i]=this._unproject(t.x,t.y);return this.model?this.model.toMm(e,i):[0,0]}get _stageSize(){const t=this.model?.bounds;return t?[t.w*this.model.scale,t.h*this.model.scale]:[1,1]}_computeFit(){const[t,e]=this._stageSize,i=Math.round((this.model?.rotation??0)/90)%2!=0,[o,s]=i?[e,t]:[t,e],r=this.clientWidth||1,a=Math.max(1,(this.clientHeight||1)-48-this.insetBottom);return{fit:.92*Math.min(r/o,a/s),vw:r,vh:a,top:48}}_keepView(t,e){const[i,o]=t.toMm(t.bounds.x,t.bounds.y),s=this._projectWith(t,this._matrixFor(t),i,o);this._scale*=t.scale/e.scale,this._fit=this._computeFit().fit;const r=this._projectWith(e,this._matrixFor(e),i,o);this._tx+=s[0]-r[0],this._ty+=s[1]-r[1]}_refit(t){if(!this.model)return;const{fit:e,vw:i,vh:o,top:s}=this._computeFit(),r={x:i/2,y:s+o/2};if(t)this._scale=e,this._tx=r.x,this._ty=r.y;else{const t=((t,e,i,o)=>({scale:t.scale*e,tx:o.x-(i.x-t.tx)*e,ty:o.y-(i.y-t.ty)*e}))({scale:this._scale,tx:this._tx,ty:this._ty},e/this._fit,this._viewCenter??r,r);this._scale=t.scale,this._tx=t.tx,this._ty=t.ty}this._fit=e,this._viewCenter=r}_matrix(){return this._matrixFor(this.model)}_matrixFor(t){const[e,i]=t?[t.bounds.w*t.scale,t.bounds.h*t.scale]:[1,1];return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(Qi(t?.rotation??0)).translate(-e/2,-i/2)}_project(t,e,i){return this._projectWith(this.model,t,e,i)}_projectWith(t,e,i,o){const[s,r]=t.toScreen(i,o),a=e.transformPoint(new DOMPoint((s-t.bounds.x)*t.scale,(r-t.bounds.y)*t.scale));return[a.x,a.y]}_unproject(t,e){const i=this.model,o=this._matrix().inverse().transformPoint(new DOMPoint(t,e));return[o.x/i.scale+i.bounds.x,o.y/i.scale+i.bounds.y]}_local(t){const e=this.getBoundingClientRect();return this._toFlat(t.clientX-e.left,t.clientY-e.top)}_tiltMatrix(){if(!this.tilted)return;const t=this.clientWidth/2,e=this.clientHeight/2,i=new DOMMatrix;return i.m34=-1/Math.max(600,1.6*this.clientHeight),(new DOMMatrix).translate(t,e-.07*this.clientHeight).multiply(i).rotate(42,0,0).scale(.86,.86).translate(-t,-e)}_toFlat(t,e){const i=this._tiltMatrix();if(!i)return{x:t,y:e};const[o,s,r,a,n,l,c,d,h]=[i.m11,i.m21,i.m41,i.m12,i.m22,i.m42,i.m14,i.m24,i.m44],p=(a*d-n*c)*t-(o*d-s*c)*e+(o*n-s*a);return{x:((n*h-l*d)*t-(s*h-r*d)*e+(s*l-r*n))/p,y:(-(a*h-l*c)*t+(o*h-r*c)*e-(o*l-r*a))/p}}_zoomAt(t,e,i){const o=Math.min(14*this._fit,Math.max(.6*this._fit,this._scale*t)),s=o/this._scale;this._tx=e-(e-this._tx)*s,this._ty=i-(i-this._ty)*s,this._scale=o,this._userMoved=!0}_tapOnly(t){return this.locked||this.cooperative&&("touch"===t.pointerType||"pen"===t.pointerType)}_showHint(t){this._hint=t,window.clearTimeout(this._hintTimer),this._hintTimer=window.setTimeout(()=>this._hint=void 0,1600)}_onPointerDown(t){if("mouse"===t.pointerType&&0!==t.button)return;this._tapOnly(t)||t.currentTarget.setPointerCapture(t.pointerId);const e=this._local(t);if(this._pointers.set(t.pointerId,e),window.clearTimeout(this._holdTimer),this._holdPointer=void 0,1===this._pointers.size){this._tapStart={...e,t:Date.now()};const i=this.getBoundingClientRect(),o={x:t.clientX-i.left,y:t.clientY-i.top};this._holdTimer=window.setTimeout(()=>{this._tapStart&&(this._tapStart=void 0,this._held=Date.now(),this._holdPointer=t.pointerId,this._hold(e,o))},550)}else if(2===this._pointers.size){this._tapStart=void 0;const[t,e]=[...this._pointers.values()];this._pinchDist=Math.hypot(t.x-e.x,t.y-e.y)}}_onPointerMove(t){const e=this._pointers.get(t.pointerId);if(!e)return;const i=this._local(t);if(this._tapStart&&Math.hypot(i.x-this._tapStart.x,i.y-this._tapStart.y)>8&&(this._tapStart=void 0,window.clearTimeout(this._holdTimer)),this._tapOnly(t))return this._pointers.set(t.pointerId,i),void(this._tapStart||!this.cooperative||this.locked||1!==this._pointers.size||this._showHint(this.hintTouch));if(o=this._holdPointer,s=t.pointerId,1!==this._pointers.size||o!==s){var o,s;if(this._gesture=!0,this._located=!1,1===this._pointers.size)this._tx+=i.x-e.x,this._ty+=i.y-e.y,this._userMoved=!0;else if(2===this._pointers.size){const[e,o]=[...this._pointers.values()],s={x:(e.x+o.x)/2,y:(e.y+o.y)/2};this._pointers.set(t.pointerId,i);const[r,a]=[...this._pointers.values()],n={x:(r.x+a.x)/2,y:(r.y+a.y)/2};this._tx+=n.x-s.x,this._ty+=n.y-s.y,this._userMoved=!0;const l=Math.hypot(r.x-a.x,r.y-a.y);return this._pinchDist>0&&this._zoomAt(l/this._pinchDist,n.x,n.y),void(this._pinchDist=l)}this._pointers.set(t.pointerId,i)}else this._pointers.set(t.pointerId,i)}_hold(t,e){if(!this.model)return;const[i,o]=this._unproject(t.x,t.y),s={room:this.model.roomAt(i,o),mm:this.model.toMm(i,o),...e};this.dispatchEvent(new CustomEvent("map-hold",{detail:s,bubbles:!0,composed:!0}))}_onContextMenu(t){if(t.preventDefault(),window.clearTimeout(this._holdTimer),this._tapStart=void 0,Date.now()-this._held<1e3)return;this._held=Date.now();const e=this.getBoundingClientRect();this._hold(this._local(t),{x:t.clientX-e.left,y:t.clientY-e.top})}_onPointerUp(t){if(!this._pointers.has(t.pointerId))return;if(window.clearTimeout(this._holdTimer),this._pointers.delete(t.pointerId),this._holdPointer===t.pointerId&&(this._holdPointer=void 0),0===this._pointers.size&&(this._gesture=!1),2===this._pointers.size){const[t,e]=[...this._pointers.values()];this._pinchDist=Math.hypot(t.x-e.x,t.y-e.y)}const e=this._tapStart;if(this._tapStart=void 0,"pointerup"!==t.type)return;if(!e||!this.model||Date.now()-e.t>600)return;const[i,o]=this._unproject(e.x,e.y),s={room:this.model.roomAt(i,o),mm:this.model.toMm(i,o)};this.dispatchEvent(new CustomEvent("map-tap",{detail:s,bubbles:!0,composed:!0}))}_mapTouches(t){const e=t.currentTarget;return[...t.touches].filter(t=>!e||e.contains(t.target))}_touchInfo(t){const e=this.getBoundingClientRect(),[i,o]=[t[0],t[1]];return{mid:this._toFlat((i.clientX+o.clientX)/2-e.left,(i.clientY+o.clientY)/2-e.top),dist:Math.hypot(i.clientX-o.clientX,i.clientY-o.clientY)}}_mmAt(t){const e=this._local(t),[i,o]=this._unproject(e.x,e.y);return this.model.toMm(i,o)}_onShapeDown(t,e,i){"mouse"===t.pointerType&&0!==t.button||(t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId),this._drag={pointerId:t.pointerId,mode:i,start:this._mmAt(t),startPx:{x:t.clientX,y:t.clientY},slop:"mouse"===t.pointerType?2:8,moved:!1,t:Date.now(),original:e,current:e})}_onShapeMove(t){const e=this._drag;if(!e||e.pointerId!==t.pointerId)return;if(t.stopPropagation(),!e.moved&&Math.hypot(t.clientX-e.startPx.x,t.clientY-e.startPx.y)<e.slop)return;const[i,o]=this._mmAt(t),s="move"===e.mode?((t,e,i)=>({...t,points:[t.points[0]+e,t.points[1]+i,t.points[2]+e,t.points[3]+i]}))(e.original,i-e.start[0],o-e.start[1]):((t,e,i,o)=>{const s=[...t.points];if("rect"===t.kind){const r=0===e?s[2]:s[0],a=0===e?s[3]:s[1],n=Math.abs(i-r)<ko?r+Math.sign(i-r||1)*ko:i,l=Math.abs(o-a)<ko?a+Math.sign(o-a||1)*ko:o;return{...t,points:0===e?[n,l,r,a]:[r,a,n,l]}}return 0===e?(s[0]=i,s[1]=o):(s[2]=i,s[3]=o),{...t,points:s}})(e.original,e.mode,i,o);this._drag={...e,moved:!0,current:s}}_onShapeUp(t){const e=this._drag;if(e&&e.pointerId===t.pointerId&&(t.stopPropagation(),this._drag=void 0,"pointercancel"!==t.type)){if(!e.moved){if(Date.now()-e.t>600)return;const t={shape:e.original,mm:e.start};return void this.dispatchEvent(new CustomEvent("shape-tap",{detail:t,bubbles:!0,composed:!0}))}this.dispatchEvent(new CustomEvent("shape-change",{detail:e.current,bubbles:!0,composed:!0}))}}_deleteShape(t,e){t.stopPropagation(),this.dispatchEvent(new CustomEvent("shape-delete",{detail:e,bubbles:!0,composed:!0}))}_renderShapes(){if(!this.shapes.length)return G;const t=this._matrix(),e=this.shapes.map(t=>this._drag?.original.id===t.id?this._drag.current:t);return Z`<svg class="shapes">
      ${e.map(e=>{const[i,o,s,r]=e.points,a=this._project(t,i,o),n=this._project(t,s,r),l=t=>i=>this._onShapeDown(i,e,t),c=t=>this._onShapeMove(t),d=t=>this._onShapeUp(t),h=(t,e)=>K`
          <circle class="handle" cx=${t[0]} cy=${t[1]} r="11"
            @pointerdown=${l(e)} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`;if("point"===e.kind)return K`<g class="target" transform="translate(${a[0]} ${a[1]})"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d}>
            <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
          </g>`;let p,u;if("rect"===e.kind){const h=this._project(t,s,o),_=this._project(t,i,r);p="background"===e.style?K`<polygon class="frame ${e.style}" points="${a} ${h} ${n} ${_}" />`:K`<polygon class="body ${e.style}" points="${a} ${h} ${n} ${_}"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`,u=h}else p=K`<line class="body ${e.style}" x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]}
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`,u=[(a[0]+n[0])/2,(a[1]+n[1])/2-22];if("background"===e.style){const t=[(a[0]+n[0])/2,(a[1]+n[1])/2];return K`<g>${p}${h(a,0)}${h(n,1)}
            <g class="move-handle" transform="translate(${t[0]} ${t[1]})"
              @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d}>
              <circle r="16" /><path d="M0 -10 L0 10 M-10 0 L10 0 M-3 -7 L0 -10 L3 -7 M-3 7 L0 10 L3 7 M-7 -3 L-10 0 L-7 3 M7 -3 L10 0 L7 3" />
            </g>
          </g>`}return K`<g>
          ${p}${h(a,0)}${h(n,1)}
          <g class="delete" transform="translate(${u[0]} ${u[1]})" role="button" tabindex="0" aria-label=${this.deleteLabel}
            @pointerdown=${t=>t.stopPropagation()} @click=${t=>this._deleteShape(t,e)}
            @keydown=${t=>{["Enter"," ","Delete","Backspace"].includes(t.key)&&(t.preventDefault(),this._deleteShape(t,e))}}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`})}
    </svg>`}_onWheel(t){if(this.locked)return;if(this.cooperative&&!t.ctrlKey)return void this._showHint(this.hintWheel);t.preventDefault(),this._located=!1;const e=this._local(t);this._zoomAt(Math.exp(.0015*-t.deltaY),e.x,e.y)}willUpdate(t){t.has("model")&&(this._renderGaveUp=void 0),t.has("native")&&this._nativeLoader.request(this.native),t.has("tilted")&&void 0!==t.get("tilted")&&this.isConnected&&(this._tilting=!0,window.clearTimeout(this._tiltTimer),this._tiltTimer=window.setTimeout(()=>this._tilting=!1,350)),t.has("insetBottom")&&void 0!==t.get("insetBottom")&&!this._userMoved&&this._refit(!0);const e=t.get("model"),i=!!e&&e.floorId!==this.model?.floorId||t.has("preview");if(this._fade.track(this._nativeActive,i||!this.isConnected),t.has("model")&&this.model){const e=t.get("model"),i=this.model,o=!!e&&e.floorId===i.floorId&&e.rotation===i.rotation,s=e?.bounds,r=!!e&&(s.x!==i.bounds.x||s.y!==i.bounds.y||s.w!==i.bounds.w||s.h!==i.bounds.h||e.left!==i.left||e.top!==i.top||e.height!==i.height||e.scale!==i.scale);o?r&&(this._userMoved?this._keepView(e,i):this._refit(!0)):(this._userMoved=!1,this._located=!1,this._refit(!0));const a=o&&!this.preview&&!t.has("preview");this._onRobot(i,a?e:void 0)}else t.has("preview")&&this.model&&this._onRobot(this.model,void 0)}_onRobot(t,e){const i=t.robot,o=performance.now();if(!i||!this._pose||!e)return this._pose=i??void 0,this._anim=void 0,void(this._pathShown=1/0);if(i.x===this._anim?.to.x&&i.y===this._anim?.to.y&&i.angle===this._anim?.to.angle)return;if(i.x===this._pose.x&&i.y===this._pose.y&&i.angle===this._pose.angle)return;const s=o-this._lastPoseAt;this._lastPoseAt&&s<1e4&&(this._interval=.6*this._interval+.4*s),this._lastPoseAt=o;const r=((i.angle-this._pose.angle)%360+540)%360-180;if(Math.hypot(i.x-this._pose.x,i.y-this._pose.y)>3e3)return this._pose=i,this._anim=void 0,void(this._pathShown=1/0);this._anim={from:{...this._pose},to:{x:i.x,y:i.y,angle:this._pose.angle+r},t0:o,dur:Math.min(6e3,Math.max(800,this._interval))},this._pathShown=e.path.reduce((t,e)=>t+e.points.length/2,0),cancelAnimationFrame(this._raf),this._raf=requestAnimationFrame(()=>this._tick())}_tick(){const t=this._anim;if(!t)return;const e=Math.min(1,(performance.now()-t.t0)/t.dur);if(this._pose={x:t.from.x+(t.to.x-t.from.x)*e,y:t.from.y+(t.to.y-t.from.y)*e,angle:t.from.angle+(t.to.angle-t.from.angle)*e},e>=1)return this._anim=void 0,this._pathShown=1/0,void this.requestUpdate();this._applyRobot(),this._raf=requestAnimationFrame(()=>this._tick())}_applyRobot(){const t=this._pose,e=this.model;if(!t||!e)return;const i=this.renderRoot.querySelector(".robot");i&&(i.style.transform=this._robotTransform(t));const o=this.renderRoot.querySelector(".tail");if(o){const[i,s]=e.toScreen(t.x,t.y);o.setAttribute("x2",String(i-e.bounds.x)),o.setAttribute("y2",String(s-e.bounds.y))}}_robotTransform(t){const e=this.model,[i,o]=this._project(this._matrix(),t.x,t.y);return`translate(${i}px, ${o}px) rotate(${e.screenAngle(t.angle)+Qi(e.rotation)}deg)`}get _nativeActive(){const t=this.native&&this.model?this._nativeLoader.shown:void 0,e=t&&((t,e)=>{const i=ji(e);if(!i)return null;const o=((t,e)=>{const[i,o,s,r,a,n]=t,[l,c,d,h,p,u]=e;return[i*l+s*c,o*l+r*c,i*d+s*h,o*d+r*h,i*p+s*u+a,o*p+r*u+n]})((t=>{const e=t.scale/t.grid;return[e,0,0,-e,(-t.left/t.grid-t.bounds.x)*t.scale,(t.height+t.top/t.grid-t.bounds.y)*t.scale]})(t),i);return o.every(Number.isFinite)?`matrix(${o.map(t=>+t.toFixed(6)).join(",")})`:null})(this.model,t.toImage);return t&&e?{src:t.src,transform:e,hideRobot:!!t.hideRobot,hidePath:!!t.hidePath}:void 0}updated(){if(!this.isConnected)return;if(!this.model||!this.palette||!this._canvas)return;const t=this.tilted?220/this.model.grid:0;this.palette!==this._paletteRef&&(this._paletteRef=this.palette,this._paletteSerial++);const e=`${this.model.layersKey}:${this._paletteSerial}:${this.tilted}:${this.model.rotation}:${this.model.scale}`,i=`${e}:${this.model.rooms.map(t=>t.colorIndex).join(",")}`;if(void 0!==this._retryTimer||this._renderGaveUp===this.model)return;let o=!1,s=!1,r=!1;if(this._nativeActive?this._canvas.width&&void 0===this._clearTimer&&(this._clearTimer=window.setTimeout(()=>{this._clearTimer=void 0,this._nativeActive&&this._canvas&&(this._canvas.width=this._canvas.height=0,this._drawnKey="")},350)):(window.clearTimeout(this._clearTimer),this._clearTimer=void 0),!this._nativeActive&&(i!==this._drawnKey||this._canvas.width<=1)){r=!0;const e=((t,e,i,o=0)=>mo(()=>go(t,e,i,o)))(this._canvas,this.model,this.palette,t);this._drawnKey=e?i:"",o=!e}const a=`${e}:${[...this.selected].join(",")}`;if(this._selectionCanvas&&a!==this._selectionKey&&Date.now()>=this._selectionRetryAt){r=!0;const e=((t,e,i,o,s=0)=>!o.size||e.wifi?(t.width=t.height=0,!0):mo(()=>{const r=po(t,e,s);if(!r)throw new oo;const a=io(e).floors.filter(t=>"room"===Ri(t)&&o.has(t)).map(t=>e.layers.get(t));a.length&&no(r,a,e,i.selected),_o(r,e,i,s,!0)}))(this._selectionCanvas,this.model,this.palette,this.selected,t);this._selectionKey=e?a:"",s=!e,e||(this._selectionCanvas.width=this._selectionCanvas.height=0)}if(o||s){const t=Hi,e=((t,e)=>t||"give-up"!==e?e:"selection-later")(o,((t,e,i)=>t.scale>Ei(t.bounds.w,t.bounds.h,i)?"rebuild":i<e?"retry":"give-up")(this.model,t,((t=Date.now())=>(zi=t,Hi=Math.max(15e5,Math.floor(Hi/2))))()));if("selection-later"===e)return this._selectionRetryAt=Date.now()+3e4,window.clearTimeout(this._selectionTimer),void(this._selectionTimer=window.setTimeout(()=>{this._selectionTimer=void 0,this.requestUpdate()},3e4));if("give-up"===e)return void(this._renderGaveUp=this.model);"rebuild"===e&&this.dispatchEvent(new CustomEvent("map-too-large",{bubbles:!0,composed:!0})),this._retryTimer=window.setTimeout(()=>{this._retryTimer=void 0,this.requestUpdate()},1e3)}else r&&((t=Date.now())=>{Hi<Ti&&t-zi>=6e5&&(zi=t,Hi=Math.min(Ti,2*Hi))})()}_polygon(t){const e=this.model;return t.map(([t,i])=>{const[o,s]=e.toScreen(t,i);return`${o-e.bounds.x},${s-e.bounds.y}`}).join(" ")}_overlay(){const t=this.model,e=this.palette,{bounds:i}=t,o=(e,o)=>{const[s,r]=t.toScreen(e,o);return`${s-i.x},${r-i.y}`},s=this._nativeActive;return K`
      <svg class="overlay" viewBox="0 0 ${i.w} ${i.h}" preserveAspectRatio="none">
        ${this.background?this._renderBackground(this.background):G}
        ${s?.hidePath?G:this._renderPath(o,e.path)}
        ${s?G:Mi([t,this.hideRestrictions],()=>this._staticOverlay(o))}
        ${this.hideRestrictions?G:Mi([t,this.localFurnitures],()=>this.localFurnitures.map(t=>this._furniture(o,t)))}
      </svg>`}_furniture(t,e){const i=this.model.grid,[o,s]=t(e.x,e.y).split(",").map(Number),r=e.width/i,a=e.height/i;return K`<rect class="furniture" x=${o-r/2} y=${s-a/2} width=${r} height=${a} rx="0.6"
      transform="rotate(${-e.angle} ${o} ${s})" />`}_renderBackground(t){const e=((t,e)=>{const[i,o]=t.toScreen(e.x,e.y),s=e.width*e.scale/t.grid,r=e.height*e.scale/t.grid,a=i-t.bounds.x,n=o-t.bounds.y;return{x:a-s/2,y:n-r/2,w:s,h:r,cx:a,cy:n,rotate:-e.angle}})(this.model,t);return K`<image class="background" href=${(t=>`/api/image/serve/${t.image_id}/original`)(t)} x=${e.x} y=${e.y} width=${e.w} height=${e.h}
      preserveAspectRatio="none" opacity=${t.opacity} transform="rotate(${e.rotate} ${e.cx} ${e.cy})" />`}_staticOverlay(t){const e=this.model;return K`
        ${(e.carpets??[]).map((i,o)=>{if(e.carpetHidden[o])return G;if(!e.carpetEllipses[o])return K`<polygon points=${this._polygon(i)} class="carpet" />`;const s=i.map(([e,i])=>t(e,i).split(",").map(Number)),r=s.map(t=>t[0]),a=s.map(t=>t[1]),[n,l,c,d]=[Math.min(...r),Math.max(...r),Math.min(...a),Math.max(...a)];return K`<ellipse cx=${(n+l)/2} cy=${(c+d)/2} rx=${(l-n)/2} ry=${(d-c)/2} class="carpet" />`})}
        ${e.ramps.map(t=>K`<polygon points=${this._polygon(t)} class="ramp" />`)}
        ${e.furnitures.map(e=>this._furniture(t,e))}
        ${this.hideRestrictions?G:e.noGo.map(t=>K`<polygon points=${this._polygon(t)} class="no-go" />`)}
        ${this.hideRestrictions?G:e.noMop.map((t,i)=>e.noMopHidden[i]?G:K`<polygon points=${this._polygon(t)} class="no-mop" />`)}
        ${e.activeAreas.map(t=>K`<polygon points=${this._polygon(t)} class="active" />`)}
        ${[...this.hideRestrictions?[]:(e.virtualThresholds??[]).map(t=>[t,"threshold"]),...e.passableThresholds.map(t=>[t,"threshold passable"]),...e.impassableThresholds.map(t=>[t,"threshold impassable"])].map(([[e,i,o,s],r])=>{const[a,n]=[t(e,i).split(","),t(o,s).split(",")];return K`<line x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]} class=${r} />`})}
        ${(this.hideRestrictions?[]:e.walls).map(([e,i,o,s])=>{const[r,a]=[t(e,i).split(","),t(o,s).split(",")];return K`<line x1=${r[0]} y1=${r[1]} x2=${a[0]} y2=${a[1]} class="wall" />`})}`}_renderPath(t,e){const i=this.palette,o=Mi([this.model,this._pathShown,e,i.cleaned,i.cleanedOpacity],()=>this._pathBody(t,e));return K`${o}${this._pathTail(t,e)}`}_pathLines(t){const e=this.model;let i=this._pathShown;const o=[];for(const s of e.path){const e=[];for(let o=0;o+1<s.points.length&&i>0;o+=2,i--)e.push(t(s.points[o],s.points[o+1]).split(",").map(Number));e.length&&o.push({cleaning:Li(s.type),pts:e})}return o}_lastPathPoint(){let t,e=this._pathShown;for(const i of this.model.path){const o=Math.min(Math.floor(i.points.length/2),e);if(o>0&&(t=[i.points[2*(o-1)],i.points[2*(o-1)+1]]),e-=o,e<=0)break}return t}_pathTail(t,e){const i=this._pose;if(!this._anim||!i)return G;const o=this._lastPathPoint();if(!o)return G;const[s,r]=t(o[0],o[1]).split(","),[a,n]=t(i.x,i.y).split(",");return K`<line class="tail" x1=${s} y1=${r} x2=${a} y2=${n} stroke=${e}
      stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`}_pathBody(t,e){const i=this.model,o=this.palette,s=this._pathLines(t),r=s.reduce((t,e)=>t+e.pts.length,0),a=240/i.grid,n=K`<g opacity=${o.cleanedOpacity}>
      ${s.filter(t=>t.cleaning&&t.pts.length>1).map(t=>K`<path d=${Ho(t.pts)} fill="none" stroke=${o.cleaned} stroke-width=${a}
          stroke-linejoin="round" stroke-linecap="round" />`)}
    </g>`;let l=0;const c=Math.max(8,Math.ceil(r/6)),d=s.flatMap(t=>{const i=[];for(let o=0;o<t.pts.length-1;o+=c){const s=t.pts.slice(o,o+c+1),a=.3+.7*Math.min(1,(l+o+s.length)/Math.max(1,r));i.push(K`<path d=${Ho(s)} fill="none" stroke=${e} stroke-opacity=${a.toFixed(2)}
          stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
          stroke-dasharray=${t.cleaning?"none":"4 3"} />`)}return l+=t.pts.length,i});return K`${n}${d}`}_labels(){const t=this.model,e=this._matrix(),i=this._tiltMatrix(),o=this._nativeActive?(t=>{const e=Math.round(t.rotation/90)%2!=0;return Math.max(3,Math.min(12,.027*(e?t.height:t.width)))})(t)*t.scale*this._scale+14:0;return t.rooms.filter(t=>!t.hidden).map(t=>{let[s,r]=this._project(e,t.x,t.y);if(r+=o,i){const t=i.transformPoint(new DOMPoint(s,r,0,1));[s,r]=[t.x/t.w,t.y/t.w]}const a=this.selected.has(t.id),n=this.orderOverride?this.orderOverride.get(t.id)??0:this.showOrder?t.order:0,l=n>0?Z`<span class="order">${n}</span>`:G,c=this.roomStates?.size?this.roomStates.get(t.id)??"out":"",d="done"===c?Z`<span class="done-mark">✓</span>`:"current"===c?Z`<span class="pulse"></span>`:G;return Z`<div class="label ${a?"selected":""} ${c}" style="transform:translate(${s}px, ${r}px) translate(-50%, -50%)">${d}${l}${t.name}</div>`})}_markers(){const t=this.model,e=this._matrix(),i=this._nativeActive,o=!!i,s=t.charger&&!o?(()=>{const[i,o]=this._project(e,t.charger.x,t.charger.y);return Z`<div class="marker charger" style="transform:translate(${i}px, ${o}px)">${$o}</div>`})():G,r=t.wifi&&t.router&&!o?(()=>{const[i,o]=this._project(e,t.router.x,t.router.y);return Z`<div class="marker charger" style="transform:translate(${i}px, ${o}px)">${xo}</div>`})():G,a=t.activePoints.map(([t,i])=>{const[o,s]=this._project(e,t,i);return Z`<div class="marker target" style="transform:translate(${o}px, ${s}px)"><span></span></div>`}),n=this._pose??t.robot,l=n&&!i?.hideRobot?Z`<div class="marker robot" style="transform:${this._robotTransform(n)}">${wo}</div>`:G,c=t.obstacles.map(t=>{const[i,o]=this._project(e,t.x,t.y);return Z`<button
        class="obstacle ${t.hasPicture?"photo":""}"
        aria-label=${this.obstacleName?.(t.type)??this.obstacleLabel}
        style="transform:translate(${i}px, ${o}px) translate(-50%, -50%)"
        @pointerdown=${t=>t.stopPropagation()}
        @click=${()=>this.dispatchEvent(new CustomEvent("obstacle-tap",{detail:t,bubbles:!0,composed:!0}))}
      ></button>`});return Z`${c}${r}${s}${a}${l}`}render(){if(!this.model||!this.palette)return G;const[t,e]=this._stageSize,i=ho(this.model,this.tilted?220/this.model.grid:0),o=this._nativeActive,s=o??this._fade.leaving,r=i?`inset:-${i}px;width:calc(100% + ${2*i}px);height:calc(100% + ${2*i}px)`:"";return Z`
      <div
        class="viewport ${this._gesture?"gesture":""}"
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @lostpointercapture=${this._onPointerUp}
        @wheel=${this._onWheel}
        @touchstart=${this._touchHandler}
        @touchmove=${this._touchHandler}
        @touchend=${this._touchHandler}
        @touchcancel=${this._touchHandler}
        @contextmenu=${this._onContextMenu}
      >
        <div class="world" style="transform:${this._tiltMatrix()?.toString()??"none"}">
          <div class="stage" style="width:${t}px;height:${e}px;transform:${this._matrix().toString()}">
            ${s?Z`<img class="native" src=${s.src} alt="" draggable="false" style="transform:${s.transform}" />`:G}
            <canvas class="base ${o?"under-native":""}" style=${r}></canvas>
            <canvas class="selection ${o?"over-native":""}" style=${r}></canvas>
            ${this._overlay()}
          </div>
          <div class="markers">${this._markers()}</div>
          ${this._renderShapes()}
        </div>
        <div class="markers labels ${this._tilting?"tilting":""}">${this._labels()}</div>
        <div class="hint-live" aria-live="polite">${this._hint?Z`<div class="hint">${this._hint}</div>`:G}</div>
        ${this._renderGaveUp!==this.model||o?G:Z`<div class="hint" role="status">${this.renderFailedLabel}</div>`}
      </div>
    `}};zo.styles=To,o([bt({attribute:!1})],zo.prototype,"model",void 0),o([bt({attribute:!1})],zo.prototype,"palette",void 0),o([bt({attribute:!1})],zo.prototype,"selected",void 0),o([bt({attribute:!1})],zo.prototype,"shapes",void 0),o([bt({type:Boolean})],zo.prototype,"hideRestrictions",void 0),o([bt({type:Boolean})],zo.prototype,"showOrder",void 0),o([bt({attribute:!1})],zo.prototype,"orderOverride",void 0),o([bt({type:Boolean,reflect:!0})],zo.prototype,"cooperative",void 0),o([bt({type:Boolean,reflect:!0})],zo.prototype,"locked",void 0),o([bt({attribute:!1})],zo.prototype,"roomStates",void 0),o([bt({type:Boolean,reflect:!0})],zo.prototype,"tilted",void 0),o([bt({type:Number})],zo.prototype,"insetBottom",void 0),o([bt({type:Boolean})],zo.prototype,"preview",void 0),o([bt({attribute:!1})],zo.prototype,"native",void 0),o([bt({attribute:!1})],zo.prototype,"background",void 0),o([bt({attribute:!1})],zo.prototype,"localFurnitures",void 0),o([ft()],zo.prototype,"_hint",void 0),o([ft()],zo.prototype,"_tilting",void 0),o([ft()],zo.prototype,"_scale",void 0),o([ft()],zo.prototype,"_tx",void 0),o([ft()],zo.prototype,"_ty",void 0),o([ft()],zo.prototype,"_gesture",void 0),o([ft()],zo.prototype,"_drag",void 0),o([vt("canvas.base")],zo.prototype,"_canvas",void 0),o([vt("canvas.selection")],zo.prototype,"_selectionCanvas",void 0),o([ft()],zo.prototype,"_renderGaveUp",void 0),o([bt({attribute:!1})],zo.prototype,"hintTouch",void 0),o([bt({attribute:!1})],zo.prototype,"hintWheel",void 0),o([bt({attribute:!1})],zo.prototype,"renderFailedLabel",void 0),o([bt({attribute:!1})],zo.prototype,"obstacleLabel",void 0),o([bt({attribute:!1})],zo.prototype,"obstacleName",void 0),o([bt({attribute:!1})],zo.prototype,"deleteLabel",void 0),zo=o([_t("dc-map-view")],zo);const Eo=(t,e)=>t?.key===e.key;class Do{constructor(t){this._onChange=t}model(t){if(t)return this._entry?.source===t?this._entry.model:t}shrink(t){this._entry={source:t,model:(this.model(t)??t).rebuilt()},this._onChange()}forget(t){this._entry&&this._entry.source!==t&&(this._entry=void 0)}}const No=t=>t*Math.PI/180,Ro=t=>{const e=No(t.angle),i=Math.abs(t.width/2*Math.cos(e))+Math.abs(t.height/2*Math.sin(e)),o=Math.abs(t.width/2*Math.sin(e))+Math.abs(t.height/2*Math.cos(e));return[t.x-i,t.y-o,t.x+i,t.y+o]},Vo=t=>{const e=t.map(t=>t[0]),i=t.map(t=>t[1]);return[Math.min(...e),Math.min(...i),Math.max(...e),Math.max(...i)]},Io=([t,e,i,o])=>(i-t)*(o-e),Po=new WeakMap,Oo=(t,e,i)=>{const o=(t=>{let e=Po.get(t);if(e)return e;e=new Set;const i=t.layers.get(Di)??[];for(let o=0;o+2<i.length;o+=3)for(let s=0;s<i[o+2];s++)e.add(i[o+1]*t.width+i[o]+s);return Po.set(t,e),e})(t);if(!o.size)return null;const s=t.width,r=Math.floor((e-t.left)/t.grid),a=Math.floor((i-t.top)/t.grid);let n=-1;for(let e=0;e<=1&&n<0;e++)for(const[i,l]of e?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]:[[0,0]]){const e=r+i,c=a+l;if(e>=0&&e<s&&c>=0&&c<t.height&&o.has(c*s+e)){n=c*s+e;break}}if(n<0)return null;let[l,c,d,h]=[1/0,1/0,-1/0,-1/0];const p=new Set([n]),u=[n];for(;u.length;){const e=u.pop(),i=e%s,r=(e-i)/s;l=Math.min(l,i),d=Math.max(d,i),c=Math.min(c,r),h=Math.max(h,r);for(let e=-1;e<=1;e++)for(let a=-1;a<=1;a++){const n=i+a,l=r+e,c=l*s+n;n<0||n>=s||l<0||l>=t.height||p.has(c)||!o.has(c)||(p.add(c),u.push(c))}}const _=t.grid;return[t.left+l*_,t.top+c*_,t.left+(d+1)*_,t.top+(h+1)*_]},jo=([t,e,i,o])=>{const s=(t,e)=>{if(e-t>=ko)return[Math.round(t),Math.round(e)];const i=(t+e)/2;return[Math.round(i-200),Math.round(i+200)]},[r,a]=s(t,i),[n,l]=s(e,o);return[r,n,a,l]},Uo=(t,e,i,o)=>{const s=[...t.furnitures,...e].filter(t=>((t,e,i)=>{const o=No(t.angle),s=e-t.x,r=i-t.y,a=s*Math.cos(o)+r*Math.sin(o),n=-s*Math.sin(o)+r*Math.cos(o);return Math.abs(a)<=t.width/2&&Math.abs(n)<=t.height/2})(t,i,o)).map(Ro),r=[...(t.carpets??[]).filter((e,i)=>!t.carpetHidden[i]),...t.detectedCarpets].filter(t=>((t,e,i)=>{let o=!1;for(let s=0,r=t.length-1;s<t.length;r=s++){const[a,n]=t[s],[l,c]=t[r];n>i!=c>i&&e<(l-a)*(i-n)/(c-n)+a&&(o=!o)}return o})(t,i,o)).map(Vo),a=s.length?s:r;if(a.length)return jo(a.reduce((t,e)=>Io(e)<Io(t)?e:t));const n=Oo(t,i,o);return n?jo(n):null},Fo=(t,e)=>t.some(t=>t.points.every((t,i)=>Math.round(t)===e[i])),Wo=[{type:1,label:"fur_single_bed",w:900,h:2e3},{type:2,label:"fur_double_bed",w:1600,h:2e3},{type:3,label:"fur_armchair",w:800,h:800},{type:4,label:"fur_sofa2",w:1500,h:900},{type:5,label:"fur_sofa3",w:2100,h:900},{type:6,label:"fur_dining_table",w:1600,h:900},{type:8,label:"fur_coffee_table",w:1100,h:600},{type:9,label:"fur_toilet",w:400,h:700},{type:11,label:"fur_pet_bed",w:700,h:600},{type:12,label:"fur_food_bowl",w:300,h:300},{type:14,label:"fur_fridge",w:700,h:700},{type:15,label:"fur_washing_machine",w:600,h:600},{type:18,label:"fur_tv_cabinet",w:1800,h:450},{type:21,label:"fur_wardrobe",w:1500,h:600},{type:26,label:"fur_table",w:1200,h:700}],qo=new Set,Bo={shapes:[],selected:qo,hideRestrictions:!1};class Zo extends pt{constructor(){super(...arguments),this.localFloor=di,this._busy=!1}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:ce(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}t(t,e){return Lt(this.hass,t,e)}get vacuum(){return Ut(this.hass,this.device)}entity(t,e){const i=this.device&&Ot(this.device,t,e);return i?this.hass?.states[i]:void 0}format(t,e){return this.hass?.formatEntityState?.(t,e)??e??t.state}isDirty(){return!1}mapState(){return Bo}onMapTap(t){}onShapeChange(t){}onShapeDelete(t){}onShapeTap(t,e){}onOverrideClose(){}stableMapState(){const t=this.mapState(),e=this._lastState;return e&&((t,e)=>t===e||t.length===e.length&&t.every((t,i)=>t===e[i]))(e.shapes,t.shapes)&&e.selected===t.selected&&e.hideRestrictions===t.hideRestrictions&&e.override===t.override&&e.order===t.order&&e.background===t.background?e:(this._lastState=t,t)}updated(){const t=this._lastState;this.stableMapState()!==t&&this.dispatchEvent(new CustomEvent("map-state-changed",{bubbles:!0,composed:!0}))}}o([bt({attribute:!1})],Zo.prototype,"hass",void 0),o([bt({attribute:!1})],Zo.prototype,"device",void 0),o([bt({attribute:!1})],Zo.prototype,"model",void 0),o([bt({attribute:!1})],Zo.prototype,"mapView",void 0),o([bt({attribute:!1})],Zo.prototype,"localFloor",void 0),o([ft()],Zo.prototype,"_busy",void 0),o([ft()],Zo.prototype,"_message",void 0);const Ko=c`
  :host {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .hint {
    font-size: 13px;
    color: var(--secondary-text-color);
  }
  .center {
    text-align: center;
  }
  .segmented {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 10px;
    background: rgba(127, 127, 127, 0.07);
    background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    flex-wrap: wrap;
  }
  .segmented button {
    flex: 1 0 auto;
    padding: 8px 10px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    white-space: nowrap;
    cursor: pointer;
  }
  .segmented button.on {
    background: rgba(3, 169, 244, 0.24);
    background: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color, #fff));
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    font-weight: 500;
  }
  .row {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .row-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: var(--secondary-text-color);
  }
  .actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  /* Raccourci et ses boutons renommer / supprimer. */
  .shortcut {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .search {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 18px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 16px;
    border-radius: 20px;
    border: none;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    background: rgba(127, 127, 127, 0.09);
    background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
    color: var(--primary-text-color);
  }
  .btn.primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .btn.danger {
    background: rgba(219, 68, 55, 0.18);
    background: color-mix(in srgb, var(--error-color, #db4437) 18%, transparent);
    color: var(--error-color, #db4437);
  }
  .btn.outline {
    background: transparent;
    border: 1px solid var(--primary-color);
    color: var(--primary-color);
  }
  .btn.big {
    flex: 1;
    min-height: 44px;
    border-radius: 22px;
    font-size: 15px;
  }
  .btn.icon-only {
    width: 44px;
    min-height: 44px;
    padding: 0;
    border-radius: 22px;
  }
  .btn[disabled] {
    opacity: 0.45;
    cursor: default;
  }
  .message {
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 13px;
    background: rgba(3, 169, 244, 0.14);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .message.error {
    background: rgba(219, 68, 55, 0.16);
    background: color-mix(in srgb, var(--error-color, #db4437) 16%, transparent);
    color: var(--error-color, #db4437);
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(127, 127, 127, 0.05);
    background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }
  .item .grow {
    flex: 1;
    min-width: 0;
  }
  .item .title {
    font-weight: 500;
  }
  .item .sub {
    font-size: 13px;
    color: var(--secondary-text-color);
  }
  .icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 18px;
    border: none;
    background: transparent;
    color: var(--secondary-text-color);
    cursor: pointer;
  }
  .icon-button:hover {
    background: rgba(127, 127, 127, 0.08);
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  input[type="text"],
  input[type="time"],
  input[type="number"],
  select {
    font: inherit;
    font-size: 15px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color);
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color);
    color-scheme: light dark;
  }
  .switch {
    position: relative;
    width: 40px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 11px;
    border: none;
    padding: 0;
    cursor: pointer;
    background: rgba(127, 127, 127, 0.25);
    background: color-mix(in srgb, var(--primary-text-color) 25%, transparent);
    transition: background 0.2s;
  }
  .switch::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
  }
  .switch.on {
    background: var(--primary-color);
  }
  .switch.on::after {
    transform: translateX(18px);
  }
  .check {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    cursor: pointer;
  }
  .group {
    margin-top: 4px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-size: 12px;
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--primary-color);
  }
  .bar {
    height: 6px;
    border-radius: 3px;
    background: rgba(127, 127, 127, 0.12);
    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    overflow: hidden;
    margin-top: 6px;
  }
  .bar > div {
    height: 100%;
    border-radius: 3px;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  .stat {
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(127, 127, 127, 0.05);
    background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }
  .stat .value {
    font-size: 20px;
    font-weight: 500;
  }
  .badge {
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 10px;
    white-space: nowrap;
    background: rgba(67, 160, 71, 0.18);
    background: color-mix(in srgb, var(--success-color, #43a047) 18%, transparent);
    color: var(--success-color, #43a047);
  }
  .badge.warn {
    background: rgba(255, 166, 0, 0.18);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 18%, transparent);
    color: var(--warning-color, #ffa600);
  }
  .item.clickable {
    cursor: pointer;
  }
  .item.active {
    outline: 2px solid var(--primary-color);
  }
  /* Blocs : simples groupes dans la carte Lovelace, cartes HA dans la console. */
  .block {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .block-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 12px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--secondary-text-color);
  }
  :host([console]) .block {
    padding: 16px;
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    box-shadow: var(--ha-card-box-shadow, none);
  }
  /* Section repliable : tout le titre est le bouton. */
  .fold {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    text-align: start;
    cursor: pointer;
  }
  .fold:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 4px;
    border-radius: 4px;
  }
  .fold .grow {
    flex: 1;
    min-width: 0;
  }
  .fold .chevron {
    display: inline-flex;
    transition: transform 0.2s;
  }
  .fold .chevron.open {
    transform: rotate(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .fold .chevron {
      transition: none;
    }
  }
  .fold-desc {
    margin-top: -6px;
  }
  /* Déroulé : la hauteur passe de 0 à celle du contenu, avec un fondu. Le corps ne compte pas
     dans l'espacement du bloc quand il est replié (marge négative compensée à l'intérieur). */
  .fold-body {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    margin-top: -12px;
    transition:
      grid-template-rows 0.25s ease,
      opacity 0.2s ease,
      margin-top 0.25s ease;
  }
  .fold-body.open {
    grid-template-rows: 1fr;
    opacity: 1;
    margin-top: 0;
  }
  .fold-inner {
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 12px;
    /* Place pour les contours de focus, que le masquage couperait (sans hauteur une fois replié). */
    padding: 4px;
    margin: -4px;
  }
  @media (prefers-reduced-motion: reduce) {
    .fold-body {
      transition: none;
    }
  }
  :host([console]) .block-title {
    font-size: 16px;
    text-transform: none;
    letter-spacing: normal;
    color: var(--primary-text-color);
  }
  /* Console : lignes de réglages séparées par un trait, sans fond (pages Paramètres de HA). */
  :host([console]) .list {
    gap: 0;
  }
  :host([console]) .list > .item {
    background: transparent;
    border-radius: 0;
    padding: 12px 0;
    border-bottom: 1px solid var(--divider-color);
  }
  :host([console]) .list > .item:last-child {
    border-bottom: none;
  }
  :host([console]) .list > .row {
    padding: 12px 0;
    border-bottom: 1px solid var(--divider-color);
  }
  :host([console]) .list > .row:last-child {
    border-bottom: none;
  }
  .block[hidden] {
    display: none !important;
  }
  /* Pages sans carte du logement (Réglages, Entretien) : grille de blocs. */
  :host([wide]) {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    align-items: start;
  }
`,Yo=(t,e,i,o)=>{const s=t.filter(t=>!t.hidden);return s.length?Z`<div class="actions" role="group" aria-label=${i}>
    ${s.map(t=>{const i=e.has(t.id);return Z`<button class="btn ${i?"primary":"outline"}" aria-pressed=${i?"true":"false"} @click=${()=>o({room:t.id,mm:[t.x,t.y]})}>
        ${t.name}
      </button>`})}
  </div>`:""},Go=(t,e,i,o,s)=>Z`
  <div class="row">
    <span class="row-label">${t} ${e}</span>
    <div class="segmented" role="group" aria-label=${e}>
      ${i.map(t=>Z`<button class=${t.value===o?"on":""} aria-pressed=${t.value===o?"true":"false"} @click=${()=>s(t.value)}>
            ${t.label}
          </button>`)}
    </div>
  </div>
`,Xo=(t,e,i,o)=>Go(t,e,[1,2,3].map(t=>({value:t,label:`${t}×`})),i,o),Jo=(t,e,i,o,s,r)=>Z`<h3 class="block-title fold-title">
      <button class="fold" aria-expanded=${o?"true":"false"} aria-controls=${s} @click=${r}>
        <span class="grow">${void 0===e?t:`${t} (${e})`}</span>
        <span class="chevron ${o?"open":""}">${Qe(Ce,20)}</span>
      </button>
    </h3>
    ${i?Z`<div class="hint fold-desc">${i}</div>`:G}`,Qo=(t,e,i)=>Z`<div id=${e} class="fold-body ${t?"open":""}" ?inert=${!t} aria-hidden=${t?"false":"true"}>
    <div class="fold-inner">${i}</div>
  </div>`,ts=(t,e,i,o)=>Z`<div class="segmented" role="group" aria-label=${i}>
    ${t.map((t,i)=>{const s=e.includes(i);return Z`<button class=${s?"on":""} aria-pressed=${s?"true":"false"} @click=${()=>o(((t,e)=>t.includes(e)?t.filter(t=>t!==e):[...t,e].sort((t,e)=>t-e))(e,i))}>${t}</button>`})}
  </div>`,es=t=>t?.text?Z`<div role="status" aria-live="polite" class="message ${t.error?"error":""}">${t.text}</div>`:G,is=t=>es(t?{text:t,error:!0}:void 0),os=(t,e,i)=>Z`<button class="switch ${t?"on":""}" role="switch" aria-checked=${t?"true":"false"} aria-label=${i??""} @click=${e}></button>`,ss=t=>e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),t())},rs=(t,e,i)=>{const o=t.target;i.catch(()=>{o.value=e})},as=t=>{t.catch(()=>{})},ns=(t,e)=>{const i=t.attributes.friendly_name??t.entity_id;if(e&&i.startsWith(`${e} `)){const t=i.slice(e.length+1);return t.charAt(0).toUpperCase()+t.slice(1)}return i},ls=t=>!(!t||"unavailable"===t.state||Array.isArray(t.attributes.options)&&t.attributes.options.length<2),cs=(t,e,i)=>t.formatEntityState?.(e,i)??i??e.state,ds=(t,e,i,o)=>{const s=e.entity_id.split(".")[0],r=e.entity_id;switch(s){case"switch":return Z`<div class="item">
        <div class="grow title">${i}</div>
        ${os("on"===e.state,()=>as(t.callService("switch","toggle",{entity_id:r})),i)}
      </div>`;case"select":{const o=e.attributes.options??[],s=e=>t.callService("select","select_option",{entity_id:r,option:e});return o.length<=4?Z`<div class="row">
          <span class="row-label">${i}</span>
          <div class="segmented" role="group" aria-label=${i}>
            ${o.map(i=>Z`<button class=${e.state===i?"on":""} aria-pressed=${e.state===i?"true":"false"} @click=${()=>as(s(i))}>
                  ${cs(t,e,i)}
                </button>`)}
          </div>
        </div>`:Z`<div class="item">
        <div class="grow title">${i}</div>
        <select aria-label=${i} @change=${t=>rs(t,e.state,s(t.target.value))}>
          ${o.includes(e.state)?G:Z`<option value="" disabled selected>—</option>`}
          ${o.map(i=>Z`<option value=${i} ?selected=${e.state===i}>${cs(t,e,i)}</option>`)}
        </select>
      </div>`}case"number":{const o=e.attributes,s=o.unit_of_measurement?` ${o.unit_of_measurement}`:"";return Z`<div class="row">
        <span class="row-label">${i} · <b>${e.state}${s}</b></span>
        <input
          type="range"
          min=${o.min??0}
          max=${o.max??100}
          step=${o.step??1}
          aria-label=${i}
          .value=${e.state}
          @change=${i=>rs(i,e.state,t.callService("number","set_value",{entity_id:r,value:Number(i.target.value)}))}
        />
      </div>`}case"time":return Z`<div class="item">
        <div class="grow title">${i}</div>
        <input
          type="time"
          aria-label=${i}
          .value=${e.state.slice(0,5)}
          @change=${i=>rs(i,e.state.slice(0,5),t.callService("time","set_value",{entity_id:r,time:`${i.target.value}:00`}))}
        />
      </div>`;case"button":return Z`<button
        class="btn outline"
        @click=${()=>{o&&!confirm(o(i))||as(t.callService("button","press",{entity_id:r}))}}
      >
        ${i}
      </button>`;default:return G}},hs=["cleangenius","cleangenius_mode","cleaning_mode","water_volume","mop_pad_humidity","cleaning_route","mopping_type"],ps=[...hs,"carpet_cleaning","mop_pressure","mop_temperature","wider_corner_coverage","mop_pad_swing","auto_recleaning","auto_rewashing"],us=["customized_cleaning","cleaning_sequence","carpet_boost","intensive_carpet_cleaning","clean_carpets_first","max_suction_power","ultra_clean_mode","side_reach","mop_extend","gap_cleaning_extension","mopping_under_furnitures","floor_direction_cleaning","pet_focused_cleaning","stain_avoidance","tight_mopping","mopping_with_detergent"],_s=70,ms={ArrowUp:{x:0,y:-70},ArrowDown:{x:0,y:_s},ArrowLeft:{x:-70,y:0},ArrowRight:{x:_s,y:0}},gs={KeyW:ms.ArrowUp,KeyS:ms.ArrowDown,KeyA:ms.ArrowLeft,KeyD:ms.ArrowRight},bs=t=>ms[t.key]??gs[t.code];let fs=class extends pt{constructor(){super(...arguments),this._knob={x:0,y:0},this._active=!1,this._queue=Promise.resolve(),this._pending=!1,this._origin={x:0,y:0},this._onHidden=()=>{document.hidden&&this._stop()}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this._onHidden)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._onHidden),this._stop()}_send(t,e,i=!1){const o=this.hass,s=this.entityId;if(o&&s){if(!i){if(this._pending)return;this._pending=!0}this._queue=this._queue.then(async()=>{i||(this._pending=!1),(i||this._active)&&await Zt(o,"vacuum_remote_control_move_step",s,{velocity:t,rotation:e})}).catch(t=>{i||(this._pending=!1),this._error=Lt(o,"remote_failed",{error:ce(t,o)}),this._active&&this._stop()})}}_command(){const{x:t,y:e}=this._knob;this._send(Math.round(-e/_s*300),Math.round(-t/_s*120))}_start(){this._error=void 0,this._active=!0,this._command(),this._timer=window.setInterval(()=>this._command(),400)}_keyDown(t){const e=(t=>t.ctrlKey||t.altKey||t.metaKey?void 0:bs(t))(t);e&&(t.preventDefault(),this._knob=e,this._active||this._start())}_keyUp(t){bs(t)&&this._stop()}_down(t){if(this._active||!t.isPrimary)return;const e=t.currentTarget;e.setPointerCapture(t.pointerId);const i=e.getBoundingClientRect();this._origin={x:i.left+i.width/2,y:i.top+i.height/2},this._move(t),this._start()}_move(t){if(!this._active)return;let e=t.clientX-this._origin.x,i=t.clientY-this._origin.y;const o=Math.hypot(e,i);o>_s&&(e=e/o*_s,i=i/o*_s),this._knob={x:e,y:i}}_stop(){this._timer&&window.clearInterval(this._timer),this._timer=void 0,this._active&&this._send(0,0,!0),this._active=!1,this._knob={x:0,y:0}}render(){return Z`
      <div
        class="pad ${this._active?"active":""}"
        @pointerdown=${this._down}
        @pointermove=${this._move}
        @pointerup=${this._stop}
        @lostpointercapture=${this._stop}
        @pointercancel=${this._stop}
        @keydown=${this._keyDown}
        @keyup=${this._keyUp}
        @blur=${this._stop}
        tabindex="0"
        role="application"
        aria-label=${Lt(this.hass,"remote_label")}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
      ${this._error?Z`<div class="error" role="alert">${this._error}</div>`:""}
    `}};fs.styles=c`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
    }
    .pad:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .error {
      color: var(--error-color);
      font-size: 13px;
      text-align: center;
    }
    .pad {
      position: relative;
      width: ${180}px;
      height: ${180}px;
      border-radius: 50%;
      background: rgba(127, 127, 127, 0.08);
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      touch-action: none;
      user-select: none;
      cursor: grab;
    }
    .pad.active {
      cursor: grabbing;
    }
    .knob {
      position: absolute;
      left: calc(50% - 28px);
      top: calc(50% - 28px);
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--primary-color);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }
    .pad:not(.active) .knob {
      transition: transform 0.15s;
    }
    .arrow {
      position: absolute;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .up {
      top: 8px;
      left: calc(50% - 6px);
    }
    .down {
      bottom: 8px;
      left: calc(50% - 6px);
    }
    .left {
      left: 10px;
      top: calc(50% - 9px);
    }
    .right {
      right: 10px;
      top: calc(50% - 9px);
    }
  `,o([bt({attribute:!1})],fs.prototype,"hass",void 0),o([bt()],fs.prototype,"entityId",void 0),o([ft()],fs.prototype,"_knob",void 0),o([ft()],fs.prototype,"_active",void 0),o([ft()],fs.prototype,"_error",void 0),fs=o([_t("dc-remote")],fs);const vs=5,ys=1500;let ws=class extends Zo{constructor(){super(...arguments),this._mode="all",this._selected=qo,this._zones=[],this._repeats=1,this._remote=!1,this._pointShapes={shapes:[]},this._sending=!1}willUpdate(t){super.willUpdate?.(t);const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._selected=qo,this._zones=[],this._target=void 0),this._mapId=e)}mapState(){if("point"!==this._mode)return{shapes:this._zones,selected:this._selected,hideRestrictions:!1};const t=this._target;return this._pointShapes.target!==t&&(this._pointShapes={target:t,shapes:t?[t]:[]}),{shapes:this._pointShapes.shapes,selected:this._selected,hideRestrictions:!1}}onMapTap(t){if("point"===this._mode)return void(this._target=((t,e)=>({id:Ao(),kind:"point",style:"target",points:[Math.round(t),Math.round(e),Math.round(t),Math.round(e)]}))(t.mm[0],t.mm[1]));if("zone"===this._mode)return void this._objectTap(t.mm);if("rooms"!==this._mode||!t.room)return;Ci("selection");const e=new Set(this._selected);e.has(t.room)?e.delete(t.room):e.add(t.room),this._selected=e}_objectTap([t,e]){const i=this.model?Uo(this.model,xi(this.model,this.localFloor),t,e):null;i&&this._toggleObjectZone(i)}_toggleObjectZone(t){const e=((t,e,i,o)=>{const s=t.find(t=>Fo([t],e));if(s)return t.filter(t=>t!==s);const r={id:Ao(),kind:"rect",style:"zone",points:[...e]};return 1===t.length&&t[0].id===i?[r]:t.length>=o?t:[...t,r]})(this._zones,t,this._autoZone,5);e!==this._zones&&(Ci("selection"),this._zones=e,this._autoZone=void 0)}_objects(){if(!this.model)return[];const t=this.model,e=((t,e)=>{const i=(e,i)=>t.roomAt(...t.toScreen(e,i)),o=[...t.furnitures,...e].map(t=>({kind:"furniture",type:t.type,room:i(t.x,t.y),zone:jo(Ro(t))})),s=[...(t.carpets??[]).filter((e,i)=>!t.carpetHidden[i]),...t.detectedCarpets].map(t=>{const e=Vo(t);return{kind:"carpet",type:0,room:i((e[0]+e[2])/2,(e[1]+e[3])/2),zone:jo(e)}}),r=new Map(t.rooms.map((t,e)=>[t.id,e])),a=t=>r.get(t.room)??Number.MAX_SAFE_INTEGER;return[...o,...s].sort((t,e)=>a(t)-a(e)||t.zone[0]-e.zone[0]||t.zone[1]-e.zone[1])})(t,xi(t,this.localFloor)).map(e=>{const i=this.t("carpet"===e.kind?"object_carpet":(o=e.type,Wo.find(t=>t.type===o)?.label??"object_furniture"));var o;const s=t.rooms.find(t=>t.id===e.room)?.name;return{object:e,label:s?`${i} · ${s}`:i}}),i=new Map;for(const t of e)i.set(t.label,(i.get(t.label)??0)+1);const o=new Map;return e.map(t=>{if((i.get(t.label)??0)<2)return t;const e=(o.get(t.label)??0)+1;return o.set(t.label,e),{...t,label:`${t.label} ${e}`}})}_renderObjects(){const t=this._objects();if(!t.length)return G;const e=this._zones.length>=5;return Z`<div class="hint">${this.t("zone_objects")}</div>
      <div class="actions" role="group" aria-label=${this.t("zone_objects")}>
      ${t.map(({object:t,label:i})=>{const o=Fo(this._zones,t.zone);return Z`<button class="btn ${o?"primary":"outline"}" aria-pressed=${o?"true":"false"} ?disabled=${!o&&e} @click=${()=>this._toggleObjectZone(t.zone)}>
          ${i}
        </button>`})}
    </div>`}onShapeTap(t,e){"zone"===this._mode&&"zone"===t.style&&this._objectTap(e)}onShapeChange(t){"point"!==t.kind?(this._zones=this._zones.map(e=>e.id===t.id?t:e),t.id===this._autoZone&&(this._autoZone=void 0)):this._target=t}onShapeDelete(t){this._zones=this._zones.filter(e=>e.id!==t.id)}selectRoom(t){"rooms"!==this._mode&&this._setMode("rooms"),this._selected.has(t)||(this._selected=new Set([...this._selected,t]))}_setMode(t){this._mode=t,"rooms"!==t&&(this._selected=qo),"zone"!==t&&(this._zones=[]),"point"!==t&&(this._target=void 0),"zone"!==t||this._zones.length||(this._addZone(),this._autoZone=this._zones[0]?.id)}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[t,e]=this.mapView.centerMm(),i=300*this._zones.length;this._zones=[...this._zones,So(t+i,e-i,1500,"zone")]}async _start(){if(!this._sending){this._sending=!0;try{await this._startNow()}catch{}finally{this._sending=!1}}}async _startNow(){const t=this.vacuum;t&&this.hass&&(ai(t)||"all"===this._mode?await Bt(this.hass,"start",t.entity_id):"zone"===this._mode&&this._zones.length?await Zt(this.hass,"vacuum_clean_zone",t.entity_id,{zone:this._zones.map(Lo),repeats:this._repeats}):"rooms"===this._mode&&this._selected.size&&await Zt(this.hass,"vacuum_clean_segment",t.entity_id,{segments:[...this._selected],repeats:this._repeats}))}async _point(t){const e=this.vacuum,i=this._target;if(!e||!i||!this.hass||this._sending)return;if(ri(e)&&!confirm(this.t("replace_task_confirm")))return;const[o,s]=i.points;this._sending=!0;try{t?await Zt(this.hass,"vacuum_clean_spot",e.entity_id,{points:[[o,s]],repeats:this._repeats}):await Zt(this.hass,"vacuum_goto",e.entity_id,{x:o,y:s})}catch{}finally{this._sending=!1}}_call(t){const e=this.vacuum;e&&this.hass&&Bt(this.hass,t,e.entity_id).catch(()=>{})}_renderModes(){return hs.map(t=>{const e=this.entity("select",t);if(!ls(e))return G;const i=e.attributes.options;return Go(G,ns(e,this.device?.name),i.map(t=>({value:t,label:this.format(e,t)})),e.state,t=>this.hass?.callService("select","select_option",{entity_id:e.entity_id,option:t}))})}_renderSuction(){const t=this.entity("select","suction_level"),e=t?.attributes.options??[];return t&&e.length?Go(Qe(He,18),this.t("suction"),e.map(e=>({value:e,label:this.format(t,e)})),t.state,e=>this.hass?.callService("select","select_option",{entity_id:t.entity_id,option:e})):G}_renderRoomList(){return Yo(this.model?.rooms??[],this._selected,this.t("mode_rooms"),t=>this.onMapTap(t))}_renderShortcuts(){const t=Object.entries(this.device?.entities.button??{}).map(([t,e])=>({id:Number(/^shortcut_(\d+)$/.exec(t)?.[1]),state:this.hass?.states[e]})).filter(t=>Number.isFinite(t.id)&&ls(t.state));if(!t.length)return G;const e=ie(this.hass);return Z`
      <div class="row-label">${this.t("shortcuts")}</div>
      <div class="actions">
        ${t.map(({id:t,state:i})=>{const o=ns(i,this.device?.name);return Z`<span class="shortcut">
            <button class="btn outline" @click=${()=>this.hass?.callService("button","press",{entity_id:i.entity_id}).catch(()=>{})}>${o}</button>
            ${e?Z`<button class="btn icon-only" title=${this.t("rename")} aria-label=${`${this.t("rename")} ${o}`} @click=${()=>this._renameShortcut(t,o)}>
                    ${Qe(je,16)}
                  </button>
                  <button class="btn icon-only" title=${this.t("delete")} aria-label=${`${this.t("delete")} ${o}`} @click=${()=>this._deleteShortcut(t,o)}>
                    ${Qe(Te,16)}
                  </button>`:G}
          </span>`})}
      </div>
      ${is(this._shortcutError)}
    `}async _shortcutCall(t,e){const i=this.vacuum?.entity_id;if(i&&this.hass){this._shortcutError=void 0;try{await Zt(this.hass,t,i,e)}catch(t){this._shortcutError=this.t("error_prefix",{error:ce(t,this.hass)})}}}_renameShortcut(t,e){const i=prompt(this.t("shortcut_rename_prompt",{name:e}),e)?.trim();i&&i!==e&&this._shortcutCall("vacuum_rename_shortcut",{shortcut_id:t,shortcut_name:i})}_deleteShortcut(t,e){confirm(this.t("shortcut_delete_confirm",{name:e}))&&this._shortcutCall("vacuum_delete_shortcut",{shortcut_id:t})}_renderRemote(){const t=this.vacuum;return Z`
      <button class="btn ${this._remote?"primary":""}" @click=${()=>this._remote=!this._remote}>
        ${Qe("M6,9H8V11H10V13H8V15H6V13H4V11H6V9M18.5,9A1.5,1.5 0 0,1 20,10.5A1.5,1.5 0 0,1 18.5,12A1.5,1.5 0 0,1 17,10.5A1.5,1.5 0 0,1 18.5,9M15.5,12A1.5,1.5 0 0,1 17,13.5A1.5,1.5 0 0,1 15.5,15A1.5,1.5 0 0,1 14,13.5A1.5,1.5 0 0,1 15.5,12M17,5A7,7 0 0,1 24,12A7,7 0 0,1 17,19C15.04,19 13.27,18.2 12,16.9C10.73,18.2 8.96,19 7,19A7,7 0 0,1 0,12A7,7 0 0,1 7,5H17M7,7A5,5 0 0,0 2,12A5,5 0 0,0 7,17C8.64,17 10.09,16.21 11,15H13C13.91,16.21 15.36,17 17,17A5,5 0 0,0 22,12A5,5 0 0,0 17,7H7Z",18)} ${this.t("remote_control")}
      </button>
      ${this._remote&&t?Z`<div class="hint center">${this.t("remote_hint")}</div>
            <dc-remote .hass=${this.hass} .entityId=${t.entity_id}></dc-remote>`:G}
    `}render(){const t=this.vacuum;if(!t)return G;const e=si(t),i=ai(t),o="zone"===this._mode?this._zones.length:this._selected.size,s=i||"all"===this._mode||"point"!==this._mode&&o>0,r=i?this.t("resume"):"rooms"===this._mode&&o?this.t("clean_rooms",{count:o}):"zone"===this._mode&&o?this.t("clean_zones",{count:o}):this.t("start"),a=[["all",this.t("mode_all")],["rooms",this.t("mode_rooms")],["zone",this.t("mode_zone")],["point",this.t("mode_point")]],n=[this._renderSuction(),...this._renderModes()].filter(t=>t!==G);return Z`
      <div class="block">
      <h3 class="block-title">${Qe(xe,18)} ${this.t("block_clean")}</h3>
      <div class="segmented">
        ${a.map(([t,e])=>Z`<button class=${this._mode===t?"on":""} aria-pressed=${this._mode===t?"true":"false"} @click=${()=>this._setMode(t)}>${e}</button>`)}
      </div>
      ${"rooms"!==this._mode||o?G:Z`<div class="hint center">${this.t("select_rooms")}</div>`}
      ${"rooms"===this._mode?this._renderRoomList():G}
      ${"zone"===this._mode?Z`<div class="actions" style="align-items:center;justify-content:space-between;flex-wrap:nowrap">
            <span class="hint">${this.t("zone_hint")}</span>
            <button class="btn outline" style="flex-shrink:0;white-space:nowrap" ?disabled=${this._zones.length>=5} @click=${this._addZone}>
              ${Qe(We,18)} ${this.t("add_zone")}
            </button>
          </div>
          ${this._renderObjects()}`:G}
      ${"point"===this._mode?Z`<div class="hint center">${this._target?this.t("point_ready"):this.t("point_hint")}</div>
            <div class="actions" style="flex-wrap:nowrap">
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!oi(t)} @click=${()=>this._point(!1)}>${Qe(Re,18)} ${this.t("go_here")}</button>
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!oi(t)} @click=${()=>this._point(!0)}>${Qe($e,18)} ${this.t("clean_spot")}</button>
            </div>`:G}
      ${"all"!==this._mode?Xo(Qe(qe,18),this.t("passes"),this._repeats,t=>this._repeats=t):G}
      <div class="actions" style="flex-wrap:nowrap">
        ${"pause"===e.main.service?Z`<button class="btn primary big" ?disabled=${!e.main.enabled} @click=${()=>this._call("pause")}>${Qe(Oe)} ${this.t("pause")}</button>`:Z`<button class="btn primary big" ?disabled=${!s||!e.main.enabled||this._sending} @click=${this._start}>${Qe(Ue)} ${r}</button>`}
        <button class="btn icon-only" title=${this.t("stop")} aria-label=${this.t("stop")} ?disabled=${!e.stop.enabled} @click=${()=>this._call("stop")}>${Qe(Ye)}</button>
        ${e.dock.visible?Z`<button class="btn icon-only" title=${this.t("dock")} aria-label=${this.t("dock")} ?disabled=${!e.dock.enabled} @click=${()=>this._call("return_to_base")}>
              ${Qe(De)}
            </button>`:G}
      </div>
      </div>
      ${n.length?Z`<div class="block"><h3 class="block-title">${Qe(He,18)} ${this.t("block_clean_settings")}</h3>${n}</div>`:G}
      ${this._renderShortcuts()!==G?Z`<div class="block">${this._renderShortcuts()}</div>`:G}
      <div class="block">${this._renderRemote()}</div>
    `}};ws.styles=Ko,o([ft()],ws.prototype,"_mode",void 0),o([ft()],ws.prototype,"_selected",void 0),o([ft()],ws.prototype,"_zones",void 0),o([ft()],ws.prototype,"_repeats",void 0),o([ft()],ws.prototype,"_remote",void 0),o([ft()],ws.prototype,"_target",void 0),o([ft()],ws.prototype,"_sending",void 0),o([ft()],ws.prototype,"_shortcutError",void 0),ws=o([_t("dc-clean-section")],ws);let xs=class extends pt{constructor(){super(...arguments),this._open=!1}_t(t){return Lt(this.hass,t)}_entity(t,e){const i=this.device?.entities[t]?.[e];return i?this.hass?.states[i]:void 0}get _error(){const t=this._entity("sensor","error");if(t&&!["no_error","unavailable","unknown"].includes(t.state))return t}willUpdate(){const t=this._error,e=Number(t?.attributes.value??0);if(!t)return this._loadedCode=void 0,this._info=void 0,void(this._open=!1);if(e!==this._loadedCode&&this.hass&&this.device){this._loadedCode=e;const t=this.device.entry_id,i=()=>this._loadedCode===e&&this.device?.entry_id===t;this.hass.callWS({type:`${Tt}/error`,entry_id:t}).then(t=>i()&&(this._info=t)).catch(()=>i()&&(this._info=void 0))}}render(){const t=this._error,e=this.hass;if(!t||!e)return G;const i=this._entity("binary_sensor","problem"),o="warning"===i?.attributes.type,s=e.formatEntityState?.(t)??t.state;let r=t.attributes.description;r?.startsWith(s)&&(r=r.slice(s.length).replace(/^[\s.:]+/,""));const a=this.device&&jt(this.device),n=!!a&&ai(e.states[a]),l=t=>a&&Bt(e,t,a).catch(()=>{}),c=this._entity("button","clear_warning");return Z`
      <div class="banner ${o?"warning":"error"}">
        <button class="head" aria-expanded=${this._open?"true":"false"} @click=${()=>this._open=!this._open}>
          ${Qe(we,20)}
          <span class="title">${s}</span>
          <span class="more">${this._t("how_to_fix")} ${Qe(this._open?"M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z":Ce,18)}</span>
        </button>
        ${this._open?Z`<div class="body">
              ${r?Z`<p>${r}</p>`:G}
              ${this._info?.image?Z`<img src="data:image/png;base64,${this._info.image}" alt="" />`:G}
              <div class="actions">
                ${n?Z`<button class="btn primary" @click=${()=>l("start")}>${this._t("resume")}</button>`:G}
                ${a&&"docked"!==e.states[a]?.state?Z`<button class="btn" @click=${()=>l("return_to_base")}>${this._t("dock")}</button>`:G}
                ${c&&"unavailable"!==c.state?Z`<button class="btn" @click=${()=>e.callService("button","press",{entity_id:c.entity_id}).catch(()=>{})}>
                      ${this._t("clear_warning")}
                    </button>`:G}
              </div>
            </div>`:G}
      </div>
    `}};xs.styles=c`
    .banner {
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      background: var(--card-background-color, #fff);
      border-left: 4px solid var(--error-color, #db4437);
    }
    .banner.warning {
      border-left-color: var(--warning-color, #ffa600);
    }
    .head {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border: none;
      background: rgba(219, 68, 55, 0.14);
      background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      color: var(--primary-text-color);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .warning .head {
      background: rgba(255, 166, 0, 0.14);
      background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
    }
    .head > .icon {
      color: var(--error-color, #db4437);
      flex-shrink: 0;
    }
    .warning .head > .icon {
      color: var(--warning-color, #ffa600);
    }
    .title {
      flex: 1;
      font-weight: 500;
    }
    .more {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 13px;
      color: var(--secondary-text-color);
      white-space: nowrap;
    }
    .body {
      padding: 4px 12px 12px;
      font-size: 14px;
      max-height: 55vh;
      overflow-y: auto;
    }
    .body img {
      display: block;
      width: 100%;
      max-width: 320px;
      margin: 0 auto 8px;
      border-radius: 10px;
      background: #fff;
    }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn {
      min-height: 36px;
      padding: 0 14px;
      border-radius: 18px;
      border: none;
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      background: rgba(127, 127, 127, 0.09);
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .btn.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
  `,o([bt({attribute:!1})],xs.prototype,"hass",void 0),o([bt({attribute:!1})],xs.prototype,"device",void 0),o([ft()],xs.prototype,"_open",void 0),o([ft()],xs.prototype,"_info",void 0),xs=o([_t("dc-error-banner")],xs);const $s=["mon","tue","wed","thu","fri","sat","sun"],ks=[0,1,2,3,4,5,6],Cs=t=>"server"===t?.locale?.time_zone?t.config?.time_zone:void 0,As=t=>t?.locale?.language??t?.language,Ss=t=>ks.map(e=>new Date(2024,0,1+e).toLocaleDateString(As(t),{weekday:"short"})),Ms=(t,e,i)=>("number"==typeof e?new Date(1e3*e):e).toLocaleString(As(t),{...i,timeZone:Cs(t)}),Ls=new Map,Ts=(t,e)=>{const i=Cs(t);let o=Ls.get(i??"");o||(o=new Intl.DateTimeFormat("en-US",{timeZone:i,year:"numeric",month:"2-digit",day:"2-digit"}),Ls.set(i??"",o));const s=o.formatToParts(new Date(1e3*e)),r=t=>s.find(e=>e.type===t)?.value??"";return`${r("year")}-${r("month")}-${r("day")}`},Hs=t=>{const[e,i,o]=t.split("-").map(Number);return new Date(Date.UTC(e,i-1,o-1)).toISOString().slice(0,10)},zs=t=>{const e=Math.round(t);return e<60?`${e} min`:`${Math.floor(e/60)} h ${String(e%60).padStart(2,"0")}`},Es={s:1/60,min:1,h:60,d:1440},Ds=t=>{const e=Number(t?.state);if(t&&Number.isFinite(e))return e*(Es[String(t.attributes.unit_of_measurement??"min")]??1)},Ns=(t,e)=>{const i=t?.config?.time_zone,o=Intl.DateTimeFormat().resolvedOptions().timeZone;return i&&o&&i!==o?i:void 0},Rs=[{key:"total_cleaned_area",label:"total_area",unit:"m²",scale:1},{key:"total_cleaning_time",label:"total_time",unit:"h",scale:1/60},{key:"cleaning_count",label:"total_count",unit:"",scale:1}];let Vs=class extends pt{constructor(){super(...arguments),this._metric="total_cleaned_area",this._period="week",this._key="",this._legacyLoading=!1}_unit(t){if("total_cleaned_area"===t.key){const e=this.device?.entities.sensor?.total_cleaned_area;return e&&this.hass?.states[e]?.attributes.unit_of_measurement||t.unit}return"total_cleaning_time"===t.key?this._t("unit_hours"):t.unit}_statId(){const t=this.device?.entities.sensor?.[this._metric];return this._legacy?.[this._metric]??t}_loadLegacy(){!this._legacyLoading&&this.hass&&this.device&&(this._legacyLoading=!0,ie(this.hass)?this.hass.callWS({type:"dreame_control/migration/plan",entry_id:this.device.entry_id}).then(t=>{return this._legacy=(e=t.renames,Object.fromEntries((e??[]).filter(t=>"string"==typeof t.key&&t.key.startsWith("sensor.")&&"string"==typeof t.to).map(t=>[t.key.slice(7),t.to])));var e}).catch(()=>this._legacy={}):this._legacy={})}_t(t,e){return Lt(this.hass,t,e)}willUpdate(){if(void 0===this._legacy)return void this._loadLegacy();const t=this._statId(),e=`${t}:${this._period}`;if(!this.hass||!t||e===this._key)return;this._key=e,this._points=void 0;const i=new Date;"week"===this._period?i.setDate(i.getDate()-84):i.setMonth(i.getMonth()-12),this.hass.callWS({type:"recorder/statistics_during_period",start_time:i.toISOString(),statistic_ids:[t],period:this._period,types:["change"],units:{duration:"min"}}).then(i=>{if(this._key!==e)return;const o=(i[t]??[]).map(t=>({start:new Date(t.start).getTime(),change:Math.max(0,t.change??0)}));this._points=this._buckets(o)}).catch(()=>this._key===e&&(this._points=[]))}_buckets(t){const e=[],i=new Date;i.setHours(0,0,0,0),"week"===this._period?i.setDate(i.getDate()-(i.getDay()+6)%7):i.setDate(1);for(let t=0;t<12;t++)e.unshift(i.getTime()),"week"===this._period?i.setDate(i.getDate()-7):i.setMonth(i.getMonth()-1);return e.map((i,o)=>({start:i,change:t.filter(t=>t.start>=i-432e5&&t.start<(t=>e[t+1]??1/0)(o)-432e5).reduce((t,e)=>t+e.change,0)}))}_label(t){const e=As(this.hass);return new Date(t).toLocaleDateString(e,"week"===this._period?{day:"numeric",month:"short"}:{month:"short"})}_chart(t){const e=Rs.find(t=>t.key===this._metric),i=this._unit(e),o=t.map(t=>t.change*e.scale),s=Math.max(1,...o),r=o.reduce((t,e)=>t+e,0),a=120,n=320/Math.max(t.length,1),l=t=>"total_cleaning_time"===e.key?t.toFixed(1):String(Math.round(t));return Z`
      <div class="total">${l(r)} ${i} · ${this._t("week"===this._period?"last_12_weeks":"last_12_months")}</div>
      <svg viewBox="0 0 ${320} ${138}" class="chart" role="img" aria-label="${this._t(e.label)} · ${l(r)} ${i}">
        ${o.map((e,o)=>{const r=e/s*a;return K`<g>
            <rect x=${o*n+3} y=${a-r} width=${n-6} height=${Math.max(r,1)} rx="3" class="bar"><title>${this._t("label_value",{label:this._label(t[o].start),value:`${l(e)} ${i}`})}</title></rect>
            ${o%2==0||t.length<=6?K`<text x=${o*n+n/2} y=${133} class="axis">${this._label(t[o].start)}</text>`:G}
          </g>`})}
      </svg>
    `}render(){const t=this._points;return Z`
      <div class="row-label group">${this._t("activity")}</div>
      <div class="controls">
        <div class="segmented">
          ${Rs.map(t=>Z`<button class=${this._metric===t.key?"on":""} aria-pressed=${this._metric===t.key?"true":"false"} @click=${()=>this._metric=t.key}>
                ${this._t(t.label)}
              </button>`)}
        </div>
        <div class="segmented">
          <button class=${"week"===this._period?"on":""} aria-pressed=${"week"===this._period?"true":"false"} @click=${()=>this._period="week"}>
            ${this._t("per_week")}
          </button>
          <button class=${"month"===this._period?"on":""} aria-pressed=${"month"===this._period?"true":"false"} @click=${()=>this._period="month"}>
            ${this._t("per_month")}
          </button>
        </div>
      </div>
      ${void 0===t?Z`<div class="hint">…</div>`:t.some(t=>t.change>0)?this._chart(t):Z`<div class="hint">${this._t("no_stats")}</div>`}
    `}};Vs.styles=c`
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .group {
      font-size: 16px;
      font-weight: 500;
    }
    .controls {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .segmented {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      padding: 2px;
      border-radius: 10px;
      background: rgba(127, 127, 127, 0.07);
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    }
    .segmented button {
      flex: 1 0 auto;
      padding: 6px 8px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }
    .segmented button.on {
      background: rgba(3, 169, 244, 0.24);
      background: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color, #fff));
      font-weight: 500;
    }
    .total {
      font-size: 14px;
      font-weight: 500;
    }
    .chart {
      width: 100%;
      height: auto;
      max-height: 220px;
    }
    .bar {
      fill: var(--primary-color);
    }
    .axis {
      font-size: 8px;
      text-anchor: middle;
      fill: var(--secondary-text-color);
    }
    .hint {
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `,o([bt({attribute:!1})],Vs.prototype,"hass",void 0),o([bt({attribute:!1})],Vs.prototype,"device",void 0),o([ft()],Vs.prototype,"_metric",void 0),o([ft()],Vs.prototype,"_period",void 0),o([ft()],Vs.prototype,"_points",void 0),o([ft()],Vs.prototype,"_legacy",void 0),Vs=o([_t("dc-stats-chart")],Vs);let Is=class extends Zo{constructor(){super(...arguments),this._threshold=10,this._onThreshold=t=>{t.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(re,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(re,this._onThreshold)}willUpdate(t){super.willUpdate?.(t);const e=this.device?.entry_id;this.hass&&e&&e!==this._thresholdFor&&(this._thresholdFor=e,se(this.hass,e).then(t=>{this._thresholdFor===e&&(this._threshold=t??10)}))}_sensor(t){const e=this.device?.entities.sensor?.[t],i=e?this.hass?.states[e]:void 0;return ls(i)&&"unknown"!==i.state?i:void 0}_resetButton(t){const e=this.device?.entities.button??{};return e[`reset_${t}`]??e[`reset_${t.replace(/_dirty$/,"")}`]}_reset(t,e){const i=this._resetButton(t);i&&confirm(this.t("confirm_reset",{name:e}))&&this.hass?.callService("button","press",{entity_id:i}).catch(()=>{})}_renderConsumables(){const t=this.device?.entities.sensor??{},e=Object.keys(t).filter(t=>t.endsWith("_left")&&!t.endsWith("_time_left")).map(t=>t.slice(0,-5)),i=e.map(t=>({prefix:t,pct:this._sensor(`${t}_left`),time:this._sensor(`${t}_time_left`)})).filter(t=>"%"===t.pct?.attributes.unit_of_measurement&&Number.isFinite(Number(t.pct.state)));return i.length?Z`
      <div class="block">
      <h3 class="block-title">${this.t("consumables")}</h3>
      <div class="list">
        ${i.map(({prefix:t,pct:e,time:i})=>{const o=Number(e.state),s=ns(e,this.device?.name),r=!!this._resetButton(t);return Z`<div class="item">
            <div class="grow">
              <div class="title">${s}</div>
              <div class="sub">${o} %${i&&void 0!==Ds(i)?` · ${this.t("hours_left",{hours:Math.round(Ds(i)/60)})}`:""}</div>
              <div class="bar"><div style="width:${Math.max(0,Math.min(100,o))}%;background:${((t,e)=>t>3*e?"var(--success-color, #43a047)":t>e?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)")(o,this._threshold)}"></div></div>
            </div>
            ${r?Z`<button class="btn" @click=${()=>this._reset(t,s)}>${this.t("reset")}</button>`:G}
          </div>`})}
      </div>
      </div>
    `:G}_renderStats(){const t=As(this.hass),e=this._sensor("total_cleaned_area"),i=this._sensor("total_cleaning_time"),o=Ds(i),s=this._sensor("cleaning_count"),r=this._sensor("first_cleaning_date"),a=r?new Date(r.state):void 0,n=a&&!Number.isNaN(a.getTime())?a:void 0,l=Number(e?.state),c=Number(s?.state),d=[e&&Number.isFinite(l)&&{label:this.t("total_area"),value:`${l.toLocaleString(t)} ${e.attributes.unit_of_measurement??"m²"}`},void 0!==o&&{label:this.t("total_time"),value:this.t("hours_short",{count:Math.round(o/60).toLocaleString(t)})},s&&Number.isFinite(c)&&{label:this.t("total_count"),value:c.toLocaleString(t)},n&&{label:this.t("first_clean"),value:Ms(this.hass,n,{dateStyle:"medium"})}].filter(Boolean);return d.length?Z`
      <div class="block">
      <h3 class="block-title">${this.t("statistics")}</h3>
      <div class="stats">
        ${d.map(t=>Z`<div class="stat"><div class="sub hint">${t.label}</div><div class="value">${t.value}</div></div>`)}
      </div>
      </div>
    `:G}render(){return Z`${this._renderConsumables()}${this._renderStats()}
      <div class="block"><dc-stats-chart .hass=${this.hass} .device=${this.device}></dc-stats-chart></div>`}};Is.styles=Ko,o([ft()],Is.prototype,"_threshold",void 0),Is=o([_t("dc-maintenance-section")],Is);const Ps={129:"obs_scale",130:"obs_thread",131:"obs_wire",132:"obs_toy",133:"obs_shoes",134:"obs_sock",135:"obs_pet_waste",136:"obs_trash_can",137:"obs_fabric",138:"obs_power_strip",139:"obs_stain",158:"obs_pet",209:"obs_food_bowl",210:"obs_pet_bed"},Os=(t,e)=>Lt(t,Ps[e]??"obs_other");class js{constructor(){this._done=new Set,this._since=0}update(t,e){if(!(t=>!!t&&["cleaning","paused","error"].includes(t.state))(e)||!t||t.empty)return this._done.clear(),void(this._current=void 0);const i=t.activeAreas.length>0||t.activePoints.length>0,o=t.rooms.filter(t=>!t.hidden),s=i?[]:t.activeSegments.length?o.filter(e=>t.activeSegments.includes(e.id)):o;let r;if(t.robot){const[e,i]=t.toScreen(t.robot.x,t.robot.y);r=t.roomAt(e,i)||void 0}const a=Date.now();r!==this._current&&(void 0!==this._current&&a-this._since>=6e4&&this._done.add(this._current),this._current=r,this._since=a);for(const e of t.completedSegments)this._done.add(e);const n=s.map(t=>({id:t.id,name:t.name,area:t.area,state:t.id===r?"current":this._done.has(t.id)?"done":"todo"})),l=i?0:Math.round(s.reduce((t,e)=>t+e.area,0)),c=Number(e.attributes.cleaned_area??0);return{rooms:n,total:l,cleaned:c,ratio:l>0?Math.min(1,c/l):void 0}}}const Us=[{id:"clean",label:"section_clean",icon:xe,tag:"dc-clean-section"},{id:"edit",label:"section_edit",icon:Ve,tag:"dc-editor-section"},{id:"schedules",label:"section_schedules",icon:ke,tag:"dc-schedules-section"},{id:"settings",label:"section_settings",icon:Me,tag:"dc-settings-section"},{id:"maintenance",label:"section_maintenance",icon:Je,tag:"dc-maintenance-section"},{id:"history",label:"section_history",icon:Ee,tag:"dc-history-section"}];let Fs=class extends pt{constructor(){super(...arguments),this._busy=!1}_t(t,e){return Lt(this.hass,t,e)}async _decide(t,e){if(this.device&&this.hass&&confirm(this._t(e))){this._busy=!0,this._error=void 0;try{await((t,e,i)=>t.callWS({type:`${Tt}/map/temporary`,entry_id:e,op:i}))(this.hass,this.device.entry_id,t)}catch(t){this._error=this._t("error_prefix",{error:ce(t,this.hass)})}finally{this._busy=!1}}}render(){const t=Ut(this.hass,this.device);return t?.attributes.has_temporary_map?Z`
      <div class="banner">
        <div class="head">${Qe(Ve,20)} <b>${this._t("temp_map_title")}</b></div>
        <p>${this._t("temp_map_text")}</p>
        ${this._error?Z`<p class="error">${this._error}</p>`:G}
        ${ie(this.hass)?Z`<div class="actions">
          <button class="btn primary" ?disabled=${this._busy} @click=${()=>this._decide("keep","temp_map_keep_confirm")}>
            ${this._t("temp_map_keep")}
          </button>
          <button class="btn" ?disabled=${this._busy} @click=${()=>this._decide("discard","temp_map_discard_confirm")}>
            ${this._t("temp_map_discard")}
          </button>
        </div>`:Z`<p class="hint">${this._t("temp_map_admin_only")}</p>`}
      </div>
    `:G}};Fs.styles=c`
    .banner {
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--card-background-color, #fff);
      border-left: 4px solid var(--primary-color);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      font-size: 14px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--primary-color);
    }
    .head b {
      color: var(--primary-text-color);
    }
    p {
      margin: 6px 0 10px;
    }
    .error {
      color: var(--error-color, #db4437);
    }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn {
      min-height: 36px;
      padding: 0 14px;
      border-radius: 18px;
      border: none;
      font: inherit;
      font-weight: 500;
      cursor: pointer;
      background: rgba(127, 127, 127, 0.09);
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .btn.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .btn[disabled] {
      opacity: 0.5;
    }
  `,o([bt({attribute:!1})],Fs.prototype,"hass",void 0),o([bt({attribute:!1})],Fs.prototype,"device",void 0),o([ft()],Fs.prototype,"_busy",void 0),o([ft()],Fs.prototype,"_error",void 0),Fs=o([_t("dc-temp-map-banner")],Fs);const Ws={"dc-editor-section":()=>import("./chunks/editor-section-Ce1VPqLl.js"),"dc-schedules-section":()=>import("./chunks/schedules-section-C7itDdXe.js"),"dc-settings-section":()=>import("./chunks/settings-section-D6MsSPsg.js"),"dc-history-section":()=>import("./chunks/history-section-BQKAZ0xy.js")},qs=2e3;class Bs extends pt{constructor(){super(...arguments),this.cooperative=!1,this._error=!1,this._stale=!1,this._obstacleNameOf=t=>Os(this.hass,t),this._section="clean",this._locked=!1,this._tilted=!1,this._native=!1,this._tools=new li(()=>this.requestUpdate(),()=>this.renderRoot?.querySelector(".tools")),this._nativeRef=null,this._nativeFeed=new Ui(()=>this.requestUpdate(),()=>this._onReady()),this._localFeed=new $i(()=>this.requestUpdate()),this._tracker=new js,this._roomStatesKey="",this._gen=0,this._retryDelay=qs,this._onReady=()=>{window.clearTimeout(this._retryTimer),this._retryDelay=qs,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),1e3)},this._themeKey="",this._paused=!1,this._onVisibility=()=>{window.clearTimeout(this._hideTimer),document.hidden?this._hideTimer=window.setTimeout(()=>{document.hidden&&(this._paused=!0,window.clearTimeout(this._retryTimer),this._retryTimer=void 0,this._unsubscribe())},3e4):this._paused&&(this._paused=!1,this._subscribe(!0))},this._onBeforeUnload=t=>{this._sectionEl?.isDirty()&&(t.preventDefault(),t.returnValue="")},this._smallerOverride=new Do(()=>this.requestUpdate()),this._sectionLoads=new Map,this._sectionFailed=new Set,this._obstacleKey=t=>{"Escape"===t.key&&(t.preventDefault(),t.stopPropagation(),this._closeObstacle())},this._closeObstacle=()=>{this._obstacle=void 0},this._obstacleBusy=!1,this._brokenPhoto=!1,this._obstacleFromPreview=!1,this._holdMenuKey=t=>{if("Escape"===t.key)return t.preventDefault(),t.stopPropagation(),void(this._hold=void 0);if("ArrowDown"!==t.key&&"ArrowUp"!==t.key)return;t.preventDefault();const e=[...this.renderRoot.querySelectorAll(".hold-menu button:not([disabled])")],i=(e.indexOf(this.renderRoot.activeElement)+("ArrowDown"===t.key?1:-1)+e.length)%e.length;e[i]?.focus()}}_buildModel(t){return new Ii(t.map,Wt(t.map,t.names,this._vacuum),"docked"===this._vacuum?.state)}_t(t,e){return Lt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),window.addEventListener("beforeunload",this._onBeforeUnload),document.addEventListener("visibilitychange",this._onVisibility),this._subscribe(),document.hidden&&this._onVisibility()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("beforeunload",this._onBeforeUnload),document.removeEventListener("visibilitychange",this._onVisibility),this._tools.set(!1),window.clearTimeout(this._hideTimer),this._paused=!1,this._unsubscribe(),window.clearTimeout(this._retryTimer),this._conn?.removeEventListener("ready",this._onReady),this._conn=void 0}willUpdate(t){(t.has("_model")||t.has("hass"))&&this._updateProgress();const e=t.get("_model");if(e&&this._model&&e.floorId!==this._model.floorId&&(this._hold=void 0,this._obstacle=void 0),t.has("device")?(this._subscribe(),this._syncNative()):t.has("hass")&&!this._unsub&&void 0===this._retryTimer&&this._subscribe(),t.has("hass")&&this.hass){const t=((t,e)=>[t?.darkMode,t?.theme,e?.theme,e?.dark,e?.primaryColor,e?.accentColor].join(":"))(this.hass.themes,this.hass.selectedTheme);t!==this._themeKey&&(this._themeKey=t,this._palette=((t,e)=>{const i=getComputedStyle(t),o=Yi(i,"--primary-text-color",e?"#e1e1e1":"#212121");return{wall:e?"#d5dae1":"#5d6775",wallSide:e?"#454b55":"#8f99a7",speck:e?"rgba(255, 255, 255, 0.28)":"rgba(40, 50, 65, 0.32)",slab:e?"#15181c":"#b9c0ca",cleaned:"#ffffff",cleanedOpacity:e?.14:.45,floor:Ji(Yi(i,"--secondary-text-color","#727272"),.16),carpet:Ji(o,.18),rooms:e?Ki:Zi,selected:Ji(Yi(i,"--primary-color","#03a9f4"),.72),primary:Yi(i,"--primary-color","#03a9f4"),error:Yi(i,"--error-color","#db4437"),info:Yi(i,"--info-color","#039be5"),path:Ji(o,.55),text:o,background:Yi(i,"--card-background-color",e?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}updated(t){this._map!==this._mapView&&(this._mapView=this._map);for(const[e,i]of[["_hold",".hold-menu button:not([disabled])"],["_obstacle",".popup .banner-close"]]){if(!t.has(e))continue;const o=t.get(e);this[e]&&!o?(this._returnFocus=ki(),this.renderRoot.querySelector(i)?.focus()):!this[e]&&o&&(this._returnFocus?.focus?.(),this._returnFocus=void 0)}}_overrideModel(t){const e=t.override?.model;return this._smallerOverride.forget(e),this._smallerOverride.model(e)}_updateProgress(){this._progress=this._tracker.update(this._model,this._vacuum);const t=this._progress?.rooms??[],e=t.map(t=>`${t.id}:${t.state}`).join(",");e!==this._roomStatesKey&&(this._roomStatesKey=e,this._roomStates=t.length?new Map(t.map(t=>[t.id,t.state])):void 0)}_hasSections(){return!0}_goSection(t){return t===this._currentSection||!!this.confirmLeave()&&(this._section=t,!0)}confirmLeave(){return!this._sectionEl?.isDirty()||confirm(this._t("unsaved_confirm"))}async _withSection(t,e){if(!this._goSection(t))return;this.dispatchEvent(new CustomEvent("open-section",{detail:t,bubbles:!0,composed:!0}));const i=Us.find(e=>e.id===t)?.tag;i&&!await this._loadSection(i)||(await this.updateComplete,this._sectionEl&&e(this._sectionEl))}_holdAction(t){const e=this._hold,i=this._vacuum;if(this._hold=void 0,!e||!i||!this.hass)return;const[o,s]=e.mm,r=t=>t.catch(()=>{});if("clean"!==t&&"goto"!==t&&"spot"!==t||!ri(i)||confirm(this._t("replace_task_confirm")))switch(t){case"clean":r(Zt(this.hass,"vacuum_clean_segment",i.entity_id,{segments:[e.room]}));break;case"goto":r(Zt(this.hass,"vacuum_goto",i.entity_id,{x:o,y:s}));break;case"spot":r(Zt(this.hass,"vacuum_clean_spot",i.entity_id,{points:[[o,s]],repeats:1}));break;case"router":r(Zt(this.hass,"vacuum_set_router_position",i.entity_id,{x:o,y:s}));break;case"select":this._withSection("clean",t=>t.selectRoom?.(e.room));break;case"settings":this._withSection("edit",t=>t.openRoom?.(e.room))}}get _lockKey(){return`dreame_control.lock.${this.device?.entry_id}`}_toggleLock(){Ci("selection"),this._locked=!this._locked,localStorage.setItem(this._lockKey,this._locked?"1":"0")}get _tiltKey(){return`dreame_control.tilt.${this.device?.entry_id}`}_toggleTilt(){Ci("selection"),this._tilted=!this._tilted,localStorage.setItem(this._tiltKey,this._tilted?"1":"0"),this._syncNative()}get _nativeKey(){return`dreame_control.native.${this.device?.entry_id}`}_toggleNative(){Ci("selection"),this._native=!this._native,localStorage.setItem(this._nativeKey,this._native?"1":"0"),this._syncNative()}_syncNative(){const t=this._native&&!this._tilted&&!!this._mapCamera&&!!this._unsub&&!!this.hass&&!!this.device,e=this.hass,i=this.device?.entry_id;this._nativeFeed.sync(t,t=>((t,e,i)=>t.connection.subscribeMessage(i,{type:`${Tt}/map/native/subscribe`,entry_id:e}))(e,i,t)),this._native||this._nativeFeed.clear()}get _mapCamera(){return this.device?.entities.camera?.map_map}_nativeImage(t,e){const i=(t=>t.enabled&&!t.tilted&&!t.preview&&!t.editingZones)({enabled:this._native,tilted:this._tilted,preview:!!e.override||t!==this._model,editingZones:e.hideRestrictions}),o=i?((t,e)=>!t||t.empty||t.wifi||!e?null:e.mapId===t.mapId?e:null)(t,this._nativeFeed.frame):null;return Fi(o,this._nativeRef)||(this._nativeRef=o),this._nativeRef}_subscribe(t=!1){if(window.clearTimeout(this._retryTimer),this._retryTimer=void 0,!this.hass||!this.device||!this.isConnected||this._paused)return;const e=this.device.entry_id;if(!t&&this._subscribedTo===e&&this._unsub)return;this._conn!==this.hass.connection&&(this._conn?.removeEventListener("ready",this._onReady),this._conn=this.hass.connection,this._conn.addEventListener("ready",this._onReady));const i=this._subscribedTo===e;this._unsubscribe(),this._subscribedTo=e,i||(this._locked="1"===localStorage.getItem(this._lockKey),this._tilted="1"===localStorage.getItem(this._tiltKey),this._native="1"===localStorage.getItem(this._nativeKey),this._nativeFeed.clear(),this._localFeed.clear(),this._model=void 0,this._lastMap=void 0,this._obstacle=void 0,this._hold=void 0,this._error=!1,this._stale=!1,this._retryDelay=qs);const o=++this._gen,s=((t,e,i,o)=>t.connection.subscribeMessage(o,{type:`${Tt}/map/subscribe`,entry_id:e,map_index:i}))(this.hass,e,0,t=>{if(o===this._gen){if(t.reload)return this._onReady();this._error=!1,this._stale=!1,this._retryDelay=qs,this._lastMap=t,this._model=this._buildModel(t)}});this._unsub=s,this._syncNative();const r=this.hass;this._localFeed.start(t=>((t,e,i)=>t.connection.subscribeMessage(i,{type:`${Tt}/local_map/subscribe`,entry_id:e}))(r,e,t)),s.catch(()=>{o===this._gen&&(this._unsub=void 0,this._nativeFeed.stop(),this._error=!this._model,this._stale=!!this._model,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),this._retryDelay),this._retryDelay=Math.min(2*this._retryDelay,6e4))})}_unsubscribe(){const t=this._unsub;this._unsub=void 0,this._gen++,this._nativeFeed.stop(),this._localFeed.stop(),t?.then(t=>t()).catch(()=>{})}get _vacuum(){return Ut(this.hass,this.device)}get _showOrder(){const t=this.device?.entities.switch?.cleaning_sequence;return!!t&&"on"===this.hass?.states[t]?.state}get _sections(){const t=this.tabs?.length?Us.filter(t=>this.tabs.includes(t.id)):Us;return t.length?t:Us}get _mapState(){return this._sectionEl?.stableMapState()??Bo}_sectionLook(){return{console:!1,wide:!1}}get _currentSection(){const t=this._sections;return t.some(t=>t.id===this._section)?this._section:t[0].id}_loadSection(t){const e=Ws[t];if(!e||customElements.get(t))return Promise.resolve(!0);let i=this._sectionLoads.get(t);return i||(i=e().then(()=>customElements.whenDefined(t)).then(()=>!0).catch(()=>(this._sectionFailed.add(t),!1)).finally(()=>this.requestUpdate()),this._sectionLoads.set(t,i)),i}_sectionReady(t){return!(Ws[t]&&!customElements.get(t))||(this._loadSection(t),!1)}_renderSection(){const t=this._currentSection,{tag:e}=this._sections.find(e=>e.id===t);if(!this._sectionReady(e))return this._sectionFailed.has(e)?Z`<div class="section-failed" role="alert">
            <span>${this._t("tab_load_failed")}</span>
            <button class="banner-close" @click=${()=>location.reload()}>${this._t("reload")}</button>
          </div>`:ei(this._t("loading"));const i=`${e}:${this.device?.entry_id}`;if(this._sectionCache?.key!==i){const t=document.createElement(e);t.classList.add("section"),this._sectionCache={key:i,el:t}}const o=this._sectionCache.el,s=this._sectionLook();return o.toggleAttribute("console",s.console),o.toggleAttribute("wide",s.wide),o.hass=this.hass,o.device=this.device,o.model=this._model,o.mapView=this._mapView,o.localFloor=wi(this._localFeed.floors,this._model?.floorId),o}_renderObstacle(t){const e=((t,e)=>{if(e.preview)return{photo:!1,ignore:!1,autoIgnored:!1};const i=e.aiDetection&&e.admin&&null!=t.ignoreStatus;return{photo:t.hasPicture,ignore:i&&(0===t.ignoreStatus||1===t.ignoreStatus),autoIgnored:i&&2===t.ignoreStatus}})(t,{preview:this._obstacleFromPreview,aiDetection:!!this.device?.capabilities?.ai_detection,admin:ie(this.hass)}),i=this.device?.entities.camera??{},o=i.map_map??Object.entries(i).find(([t])=>!t.includes("data"))?.[1],s=o?this.hass?.states[o]?.attributes.access_token:void 0,r=o&&s&&e.photo?`/api/dreame_control/camera_map_obstacle_proxy/${o}?token=${s}&index=${t.key}`:void 0;return Z`<div class="popup" role="dialog" aria-label=${Os(this.hass,t.type)} @keydown=${this._obstacleKey}>
      <div class="popup-head">
        <b>${Os(this.hass,t.type)}</b>
        <button class="banner-close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._closeObstacle}>
          ${Qe(Se,16)}
        </button>
      </div>
      ${r&&!this._brokenPhoto?Z`<img src=${r} alt=${Os(this.hass,t.type)} @error=${()=>this._brokenPhoto=!0} />`:Z`<div class="chip">${this._t("no_photo")}</div>`}
      ${this._renderObstacleIgnore(t,e)}
    </div>`}_renderObstacleIgnore(t,e){if(e.autoIgnored)return Z`<div class="chip">${this._t("obstacle_ignored_auto")}</div>`;if(!e.ignore)return G;const i=1===t.ignoreStatus;return Z`<button
      class="obstacle-ignore"
      ?disabled=${!oi(this._vacuum)||this._obstacleBusy}
      @click=${()=>this._toggleObstacleIgnore(t,!i)}
    >
      ${Qe(i?"M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z":"M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z",16)} ${this._t(i?"obstacle_unignore":"obstacle_ignore")}
    </button>
    ${this._obstacleError?Z`<div class="chip error">${this._obstacleError}</div>`:G}`}async _toggleObstacleIgnore(t,e){const i=this._vacuum;if(i&&this.hass){this._obstacleBusy=!0,this._obstacleError=void 0;try{await Zt(this.hass,"vacuum_set_obstacle_ignore",i.entity_id,{x:t.x,y:t.y,obstacle_ignored:e}),Eo(this._obstacle,t)&&(this._obstacle=void 0)}catch(e){Eo(this._obstacle,t)&&(this._obstacleError=ce(e,this.hass))}finally{this._obstacleBusy=!1}}}_renderStatus(t){const e=t.attributes,i=e.battery_level??e.battery,o=this.hass?.formatEntityState?.(t)??t.state;return Z`
      <div class="status">
        <span class="chip state">${o}</span>
        ${null!=i?Z`<span class="chip">${Qe("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${i} %</span>`:G}
        ${e.cleaned_area?Z`<span class="chip">${Qe("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${e.cleaned_area} m²</span>`:G}
        ${e.cleaning_time?Z`<span class="chip">${Qe("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${e.cleaning_time} min</span>`:G}
        ${void 0!==this._progress?.ratio?Z`<span class="chip">${Qe(xe,16)} ${Math.round(100*this._progress.ratio)} %</span>`:G}
      </div>
    `}_renderMapLayer(t,e=!0){const i=this._vacuum,o=this._mapState,s=this._overrideModel(o)??this._model,r=wi(this._localFeed.floors,s?.floorId);return Z`
      ${s&&!s.empty?Z`<dc-map-view
            .model=${s}
            .preview=${!!o.override}
            .palette=${this._palette}
            .selected=${o.selected}
            .shapes=${o.shapes}
            .hideRestrictions=${o.hideRestrictions}
            .showOrder=${this._showOrder}
            .orderOverride=${o.order}
            .cooperative=${this.cooperative}
            .locked=${this._locked}
            .tilted=${this._tilted}
            .native=${this._nativeImage(s,o)}
            .background=${o.background??r.background??null}
            .localFurnitures=${xi(s,r)}
            .hintTouch=${this._t("hint_two_fingers")}
            .hintWheel=${this._t("hint_ctrl_wheel")}
            .deleteLabel=${this._t("delete")}
            .obstacleLabel=${this._t("obstacle_label")}
            .renderFailedLabel=${this._t("map_error")}
            .obstacleName=${this._obstacleNameOf}
            @map-tap=${t=>this._sectionEl?.onMapTap(t.detail)}
            @shape-change=${t=>this._sectionEl?.onShapeChange(t.detail)}
            @shape-delete=${t=>this._sectionEl?.onShapeDelete(t.detail)}
            @shape-tap=${t=>this._sectionEl?.onShapeTap(t.detail.shape,t.detail.mm)}
            @map-too-large=${()=>{const t=o.override?.model;t?this._smallerOverride.shrink(t):this._lastMap&&(this._model=this._buildModel(this._lastMap))}}
            @obstacle-tap=${t=>{this._obstacle=t.detail,this._obstacleFromPreview=!!o.override,this._obstacleError=void 0,this._brokenPhoto=!1}}
            @map-hold=${t=>{const e=o.override?.model;e&&!e.wifi||(Ci("medium"),this._hold=t.detail)}}
            .roomStates=${this._roomStates}
          ></dc-map-view>`:this._error||s?Z`<div class="message">${this._error?this._t("map_error"):this._t("empty_map")}</div>`:(l=this._t("loading_map"),Z`<div class="skeleton-map" role="status" aria-label=${l}>
    <div class="skeleton-plan" aria-hidden="true">
      ${ti.map(([t,e,i,o],s)=>Z`<span class="skeleton-block" style="left:${t}%;top:${e}%;width:${i}%;height:${o}%;--i:${s}"></span>`)}
    </div>
  </div>`)}
      ${this._stale&&!o.override?Z`<div class="chip stale" role="status">${this._t("map_stale")}</div>`:G}
      ${o.override?Z`<div class="banner">
            <span>${o.override.label}</span>
            <button class="banner-close" @click=${()=>this._sectionEl?.onOverrideClose()}>${Qe(Se,18)} ${this._t("back_to_live")}</button>
          </div>`:i?Z`<div class="top ${e?"":"full"}">
              ${t?this._renderStatus(i):G}
              <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
              <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
            </div>`:G}
      ${this._obstacle?this._renderObstacle(this._obstacle):G}
      ${this._hold?this._renderHoldMenu(this._hold):G}
      ${e?(a={open:this._tools.open,active:this._locked||this._tilted||this._native&&!!this._mapCamera,label:this._t("map_tools"),onToggle:()=>{Ci("light"),this._tools.set(!this._tools.open)},onClose:()=>{this._tools.set(!1),this.renderRoot.querySelector(".tools .menu")?.focus()}},n=this._mapButtonList("fab"),Z`
    <div class="tools ${a.open?"open":""}" style="--n:${n.length}" @keydown=${t=>{"Escape"===t.key&&a.open&&(t.preventDefault(),t.stopPropagation(),a.onClose())}}>
      <button
        class="fab menu"
        title=${a.label}
        aria-label=${a.label}
        aria-expanded=${a.open?"true":"false"}
        aria-controls="map-tools-items"
        @click=${a.onToggle}
      >
        <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
        ${a.active&&!a.open?Z`<span class="dot" aria-hidden="true"></span>`:G}
      </button>
      <div id="map-tools-items" class="tools-items" ?inert=${!a.open}>
        ${n.map((t,e)=>Z`<div class="tool" style="--i:${e}">${t}</div>`)}
      </div>
    </div>
  `):G}
    `;var a,n,l}_renderHoldMenu(t){const e=!!this._mapState.override?.model.wifi,i=this._mapState.override?.model??this._model,o=e?void 0:i?.rooms.find(e=>e.id===t.room&&!e.hidden),s=this.device?.capabilities?.wifi_map&&ie(this.hass);if(e&&!s)return G;const r=oi(this._vacuum),a=this._map?.clientWidth??300,n=this._map?.clientHeight??300,l=Math.max(8,Math.min(t.x-110,a-228)),c=t.y+230>n?Math.max(8,t.y-230):t.y+12,d=(t,e,i)=>Z`<button role="menuitem" ?disabled=${!r} @click=${()=>this._holdAction(t)}>${Qe(e,18)}<span>${i}</span></button>`;return Z`
      <div class="hold-backdrop" @click=${()=>this._hold=void 0} @contextmenu=${t=>t.preventDefault()}></div>
      <div class="hold-menu" role="menu" style="left:${l}px;top:${c}px" @keydown=${this._holdMenuKey}>
        ${o?Z`<div class="hold-title">${o.name}</div>
              ${d("clean",xe,this._t("clean_this_room"))}
              ${this._hasSections()&&this._sections.some(t=>"clean"===t.id)?d("select",We,this._t("add_to_selection")):G}
              ${this._hasSections()&&this._sections.some(t=>"edit"===t.id)?d("settings",Me,this._t("room_menu_settings")):G}
              <div class="hold-sep"></div>`:G}
        ${e?G:Z`${d("goto",Re,this._t("go_here"))} ${d("spot",$e,this._t("clean_spot"))}`}
        ${s?d("router","M20.2,5.9L21,5.1C19.6,3.7 17.8,3 16,3C14.2,3 12.4,3.7 11,5.1L11.8,5.9C13,4.8 14.5,4.2 16,4.2C17.5,4.2 19,4.8 20.2,5.9M19.3,6.7C18.4,5.8 17.2,5.3 16,5.3C14.8,5.3 13.6,5.8 12.7,6.7L13.5,7.5C14.2,6.8 15.1,6.5 16,6.5C16.9,6.5 17.8,6.8 18.5,7.5L19.3,6.7M19,13H17V9H15V13H5A2,2 0 0,0 3,15V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V15A2,2 0 0,0 19,13M8,18H6V16H8V18M11.5,18H9.5V16H11.5V18M15,18H13V16H15V18Z",this._t("router_here")):G}
      </div>
    `}_renderMapButtons(t){return this._mapButtonList(t)}_mapButtonList(t){const e=[Z`<button class=${t} title=${this._t("locate_robot")} @click=${()=>this._map?.locate()}>${Qe("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>`,Z`<button class="${t} lock ${this._locked?"on":""}" title=${this._t("lock_map")} aria-pressed=${this._locked?"true":"false"} @click=${this._toggleLock}>
        ${Qe(this._locked?"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z":"M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z")}
      </button>`,Z`<button class="${t} tilt ${this._tilted?"on":""}" title=${this._t("view_3d")} aria-pressed=${this._tilted?"true":"false"} @click=${this._toggleTilt}>
        <span class="tilt-text">${this._tilted?"2D":"3D"}</span>
      </button>`];return this._mapCamera&&e.push(Z`<button class="${t} native ${this._native?"on":""}" title=${this._t("map_native")} aria-pressed=${this._native?"true":"false"} @click=${this._toggleNative}>
          ${Qe("M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z")}
        </button>`),e}}o([bt({attribute:!1})],Bs.prototype,"hass",void 0),o([bt({attribute:!1})],Bs.prototype,"device",void 0),o([bt({attribute:!1})],Bs.prototype,"tabs",void 0),o([bt({type:Boolean})],Bs.prototype,"cooperative",void 0),o([ft()],Bs.prototype,"_model",void 0),o([ft()],Bs.prototype,"_error",void 0),o([ft()],Bs.prototype,"_stale",void 0),o([ft()],Bs.prototype,"_palette",void 0),o([ft()],Bs.prototype,"_section",void 0),o([ft()],Bs.prototype,"_mapView",void 0),o([ft()],Bs.prototype,"_obstacle",void 0),o([ft()],Bs.prototype,"_locked",void 0),o([ft()],Bs.prototype,"_tilted",void 0),o([ft()],Bs.prototype,"_native",void 0),o([ft()],Bs.prototype,"_progress",void 0),o([ft()],Bs.prototype,"_hold",void 0),o([vt("dc-map-view")],Bs.prototype,"_map",void 0),o([vt(".section")],Bs.prototype,"_sectionEl",void 0),o([ft()],Bs.prototype,"_obstacleBusy",void 0),o([ft()],Bs.prototype,"_brokenPhoto",void 0),o([ft()],Bs.prototype,"_obstacleError",void 0);const Zs=t=>{const e=t.target?.closest?.('[role="tab"]'),i=e?.parentElement;if(!e||!i)return;const o=Array.from(i.querySelectorAll(':scope > [role="tab"]')),s=((t,e,i)=>{if(i<=0)return-1;switch(t){case"ArrowRight":return(e+1)%i;case"ArrowLeft":return(e-1+i)%i;case"Home":return 0;case"End":return i-1;default:return-1}})(t.key,o.indexOf(e),o.length);s<0||(t.preventDefault(),o[s].focus(),o[s].click())};let Ks=class extends Bs{constructor(){super(...arguments),this.variant="full",this.autoHeight=!1}_hasSections(){return"full"===this.variant}_call(t,e){this.hass&&Bt(this.hass,t,e.entity_id).catch(()=>{})}_renderCompact(t){const e=si(t);return Z`<div class="compact">
      <button class="cbtn main" ?disabled=${!e.main.enabled} @click=${()=>this._call(e.main.service,t)}>
        ${Qe(e.main.icon)} ${this._t(e.main.label)}
      </button>
      <button class="cbtn" title=${this._t("stop")} aria-label=${this._t("stop")} ?disabled=${!e.stop.enabled} @click=${()=>this._call("stop",t)}>${Qe(Ye)}</button>
      ${e.dock.visible?Z`<button class="cbtn" title=${this._t("dock")} aria-label=${this._t("dock")} ?disabled=${!e.dock.enabled} @click=${()=>this._call("return_to_base",t)}>
            ${Qe(De)}
          </button>`:G}
    </div>`}_renderControls(){const t=this._vacuum;return Z`<div class="controls">
      ${this._sections.length>1?Z`<nav class="tabs" role="tablist" @keydown=${Zs}>
            ${this._sections.map(t=>{const e=this._currentSection===t.id;return Z`<button
                role="tab"
                aria-selected=${e?"true":"false"}
                aria-controls="panel"
                tabindex=${e?0:-1}
                class=${e?"on":""}
                @click=${()=>this._goSection(t.id)}
              >
                ${Qe(t.icon,18)}<span>${this._t(t.label)}</span>
              </button>`})}
          </nav>`:G}
      <div class="scroll" id="panel" role="tabpanel">${t?this._renderSection():G}</div>
    </div>`}render(){if(!this.device)return ei(this._t("loading"));const t=this._vacuum,e=this._mapState.override?.model??this._model,i=!!e&&Math.round(e.rotation/90)%2!=0,[o,s]=e?i?[e.bounds.h,e.bounds.w]:[e.bounds.w,e.bounds.h]:[1,1],r=this.autoHeight&&e&&!e.empty?`aspect-ratio:${o} / ${s+12}`:"";return Z`
      <div class="layout" @map-state-changed=${()=>this.requestUpdate()}>
        <div class="map-area" style=${r}>${this._renderMapLayer(!0)}</div>
        ${"map"===this.variant?G:"compact"===this.variant?t?this._renderCompact(t):G:this._renderControls()}
      </div>
    `}};Ks.styles=[ci,c`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
        color: var(--primary-text-color);
        container-type: inline-size;
      }
      .layout {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .map-area {
        position: relative;
        flex: 1;
        min-height: 240px;
      }
      .controls {
        display: flex;
        flex-direction: column;
        border-top: 1px solid var(--divider-color);
        max-height: 55%;
        min-height: 0;
        box-sizing: border-box;
      }
      /* Onglets fixes : seul le contenu de l'onglet défile. */
      .scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 16px 16px;
      }
      /* Hauteur automatique : la carte suit la forme du logement, tout s'affiche. */
      :host([auto-height]) .map-area {
        flex: none;
        min-height: 260px;
        max-height: 70vh;
      }
      :host([auto-height]) .controls {
        max-height: none;
      }
      :host([auto-height]) .scroll {
        overflow: visible;
      }
      .compact {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        border-top: 1px solid var(--divider-color);
      }
      .cbtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 44px;
        height: 40px;
        border-radius: 20px;
        border: none;
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        background: rgba(127, 127, 127, 0.09);
        background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
        color: var(--primary-text-color);
      }
      .cbtn[disabled] {
        opacity: 0.38;
        cursor: default;
      }
      .cbtn.main {
        flex: 1;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .tabs {
        display: flex;
        flex-shrink: 0;
        gap: 4px;
        border-bottom: 1px solid var(--divider-color);
        padding: 0 8px;
      }
      .tabs button {
        flex: 1;
        min-width: 0;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 8px 2px 6px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--secondary-text-color);
        font: inherit;
        font-size: 11px;
        cursor: pointer;
        white-space: nowrap;
      }
      .tabs button span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tabs button.on {
        color: var(--primary-color);
        border-bottom-color: var(--primary-color);
        font-weight: 500;
      }
      /* Écran large (PC, tablette paysage) : commandes en colonne à droite. */
      @container (min-width: 820px) {
        .layout {
          flex-direction: row;
        }
        :host([auto-height]) .layout {
          align-items: flex-start;
        }
        :host([auto-height]) .map-area {
          flex: 1;
          max-height: none;
        }
        .controls {
          width: 400px;
          max-height: none;
          flex-shrink: 0;
          border-top: none;
          border-left: 1px solid var(--divider-color);
        }
      }
    `],o([bt()],Ks.prototype,"variant",void 0),o([bt({type:Boolean,reflect:!0,attribute:"auto-height"})],Ks.prototype,"autoHeight",void 0),Ks=o([_t("dc-vacuum-view")],Ks);class Ys{constructor(t){this._host=t,this.devices=[],this._state="idle"}ensure(t){t&&"idle"===this._state&&(this._state="loading",zt(t,()=>this._host.isConnected).then(t=>{t?(this.devices=t,this._state="done",this._host.requestUpdate()):this._state="idle"}))}}let Gs=class extends pt{constructor(){super(...arguments),this._list=new Ys(this),this._labels=t=>({entry_id:this._t("editor_device"),selector:this._t("editor_selector"),variant:this._t("editor_variant"),tabs:this._t("editor_tabs"),height:this._t("editor_height")}[t.name]??t.name),this._helpers=t=>({tabs:this._t("editor_tabs_help"),height:this._t("editor_height_help"),selector:this._t("editor_selector_help")}[t.name])}get _devices(){return this._list.devices}willUpdate(){this._list.ensure(this.hass)}setConfig(t){this._config=t}_t(t){return Lt(this.hass,t)}_schema(){const t=`${this._devices.map(t=>`${t.entry_id}:${t.name}`).join(",")}|${this.hass?.language}|${this._config?.variant??"full"}`;return this._schemaCache?.key!==t&&(this._schemaCache={key:t,schema:this._buildSchema()}),this._schemaCache.schema}_buildSchema(){return[...this._devices.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:this._devices.map(t=>({value:t.entry_id,label:t.name}))}}},{name:"selector",selector:{boolean:{}}}]:[],{name:"variant",selector:{select:{mode:"list",options:[{value:"full",label:this._t("variant_full")},{value:"compact",label:this._t("variant_compact")},{value:"map",label:this._t("variant_map")}]}}},..."full"===(this._config?.variant??"full")?[{name:"tabs",selector:{select:{multiple:!0,mode:"list",options:Us.map(t=>({value:t.id,label:this._t(t.label)}))}}}]:[],{name:"height",selector:{text:{}}}]}_changed(t){const e={...t.detail.value};for(const t of["entry_id","height"])e[t]||delete e[t];e.tabs?.length&&"full"===e.variant||delete e.tabs,!1!==e.selector&&delete e.selector,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config&&Mt(this,this.hass)?Z`<ha-form
      .hass=${this.hass}
      .data=${{variant:"full",selector:!0,...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      .computeHelper=${this._helpers}
      @value-changed=${this._changed}
    ></ha-form>`:G}};o([bt({attribute:!1})],Gs.prototype,"hass",void 0),o([ft()],Gs.prototype,"_config",void 0),Gs=o([_t("dreame-control-card-editor")],Gs);let Xs=class extends pt{constructor(){super(...arguments),this._list=new ye(this,()=>this._config?.entry_id),this._choice=new ue("card",()=>this.requestUpdate())}get _devices(){return this._list.devices}setConfig(t){if(!t)throw new Error("Invalid configuration");if(t.variant&&!["full","map","compact"].includes(t.variant))throw new Error("variant must be full, map or compact");this._config=t,this._choice.load(t.entry_id,!1!==t.selector)}static getStubConfig(){return{variant:"full"}}static getConfigElement(){return document.createElement("dreame-control-card-editor")}getCardSize(){return"map"===this._config?.variant?5:8}getGridOptions(){const t=this._config?.variant??"full";return this._config?.height?"full"===t?{columns:12,rows:8,min_columns:6,min_rows:5}:{columns:6,rows:"map"===t?4:5,min_columns:3,min_rows:3}:{columns:"full"===t?12:6,rows:"auto",min_columns:3}}_chooseRobot(t){const e=this.renderRoot.querySelector("dc-vacuum-view");e&&!e.confirmLeave()||this._choice.choose(t)}render(){const t=this._config,e=this._devices??[],i=this._choice.pick(e),o=t?.variant??"full",s=!1!==t?.selector&&e.length>1,r=Mt(this,this.hass);return this._devices&&r?i?Z`
      <ha-card style=${t?.height?`height:${t.height}`:""}>
        ${s?Z`<div class="robots" role="tablist" aria-label=${Lt(this.hass,"device")} @keydown=${Zs}>
              ${e.map(t=>Z`<button
                  role="tab"
                  aria-selected=${t===i}
                  aria-controls="robot-panel"
                  tabindex=${t===i?0:-1}
                  class=${t===i?"on":""}
                  @click=${()=>this._chooseRobot(t.entry_id)}
                >
                  ${Qe(Be,18)}<span>${t.name}</span>
                </button>`)}
            </div>`:G}
        <dc-vacuum-view
          id="robot-panel"
          role=${s?"tabpanel":G}
          .hass=${this.hass}
          .device=${i}
          .variant=${o}
          .tabs=${t?.tabs}
          .autoHeight=${!t?.height}
          .cooperative=${!0}
        ></dc-vacuum-view>
      </ha-card>
    `:Z`<ha-card class="missing">${Lt(this.hass,this._devices.length?"device_not_found":"no_device")}</ha-card>`:Z`<ha-card>${ei(Lt(this.hass,"loading"))}</ha-card>`}};Xs.styles=c`
    ${ii}
    .missing {
      padding: 16px;
      color: var(--secondary-text-color);
    }
    ha-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    dc-vacuum-view {
      flex: 1;
    }
    /* Sélecteur de robot : une pastille par robot, défilante si nombreux. */
    .robots {
      display: flex;
      gap: 8px;
      padding: 10px 12px 2px;
      overflow-x: auto;
      scrollbar-width: none;
      flex-shrink: 0;
    }
    .robots button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      height: 34px;
      padding: 0 14px;
      border-radius: 17px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .robots button.on {
      border-color: transparent;
      color: var(--primary-color);
      background: rgba(3, 169, 244, 0.16);
      background: color-mix(in srgb, var(--primary-color) 16%, transparent);
    }
  `,o([bt({attribute:!1})],Xs.prototype,"hass",void 0),o([ft()],Xs.prototype,"_config",void 0),Xs=o([_t("dreame-control-card")],Xs);const Js=2*Math.PI*46;let Qs=class extends pt{constructor(){super(...arguments),this.battery=0,this.activity="idle"}render(){const t=Math.max(0,Math.min(100,this.battery));return Z`<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" r=${46} />
      <circle
        class="level"
        cx="50"
        cy="50"
        r=${46}
        stroke=${t>50?"var(--success-color, #43a047)":t>20?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)"}
        stroke-dasharray="${Js*t/100} ${Js}"
        transform="rotate(-90 50 50)"
      />
      <circle class="spin" cx="50" cy="50" r=${40} />
      ${K`
        <g class="robot">
          <circle cx="50" cy="50" r="30" class="body" />
          <path d="M 28 40 A 24 24 0 0 1 72 40" class="bumper" />
          <circle cx="50" cy="44" r="8" class="lidar" />
          <circle cx="50" cy="44" r="3.5" class="lidar-dot" />
          <rect x="44" y="62" width="12" height="5" rx="2.5" class="button" />
        </g>`}
    </svg>`}};Qs.styles=c`
    :host {
      display: block;
      width: 84px;
      height: 84px;
      flex-shrink: 0;
    }
    svg {
      width: 100%;
      height: 100%;
    }
    circle {
      fill: none;
    }
    .track {
      stroke: rgba(127, 127, 127, 0.12);
      stroke: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
      stroke-width: 5;
    }
    .level {
      stroke-width: 5;
      stroke-linecap: round;
      transition: stroke-dasharray 0.6s;
    }
    .spin {
      stroke: var(--primary-color);
      stroke-width: 2;
      stroke-dasharray: 10 14;
      opacity: 0;
      transform-origin: 50px 50px;
    }
    :host([activity="cleaning"]) .spin {
      opacity: 0.8;
      animation: spin 4s linear infinite;
    }
    :host([activity="charging"]) .level {
      animation: pulse 2s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      :host([activity="cleaning"]) .spin,
      :host([activity="charging"]) .level {
        animation: none;
      }
    }
    .body {
      fill: var(--card-background-color, #fff);
      stroke: rgba(127, 127, 127, 0.35);
      stroke: color-mix(in srgb, var(--primary-text-color) 35%, transparent);
      stroke-width: 2;
    }
    :host([activity="error"]) .body {
      stroke: var(--error-color, #db4437);
    }
    .bumper {
      fill: none;
      stroke: rgba(127, 127, 127, 0.45);
      stroke: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
      stroke-width: 3;
      stroke-linecap: round;
    }
    .lidar {
      fill: rgba(127, 127, 127, 0.12);
      fill: color-mix(in srgb, var(--primary-text-color) 12%, var(--card-background-color, #fff));
      stroke: rgba(127, 127, 127, 0.35);
      stroke: color-mix(in srgb, var(--primary-text-color) 35%, transparent);
      stroke-width: 1.5;
    }
    .lidar-dot {
      fill: var(--primary-color);
    }
    .button {
      fill: rgba(127, 127, 127, 0.3);
      fill: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes pulse {
      50% {
        opacity: 0.45;
      }
    }
  `,o([bt({type:Number})],Qs.prototype,"battery",void 0),o([bt({reflect:!0})],Qs.prototype,"activity",void 0),Qs=o([_t("dc-robot-ring")],Qs);const tr=c`
  :host {
    display: block;
    padding: 16px;
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    box-shadow: var(--ha-card-box-shadow, none);
    color: var(--primary-text-color);
  }
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 500;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 4px;
    border: none;
    border-top: 1px solid var(--divider-color);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row:first-of-type {
    border-top: none;
  }
  .row .icon {
    color: var(--secondary-text-color);
    flex-shrink: 0;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .label {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .value {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`,er=(t,e)=>t.dispatchEvent(new CustomEvent("open-section",{detail:e,bubbles:!0,composed:!0}));let ir=class extends pt{_renderProgress(t){const e=(t,e)=>Lt(this.hass,t,e),i=void 0!==t.ratio?Math.round(100*t.ratio):void 0,o=Math.max(0,Math.round(t.total-t.cleaned));return Z`<div class="progress">
      <div class="progress-head">
        <span>${e("progress_title")}</span>
        <span class="sub">
          ${void 0!==i?Z`<b>${i} %</b> · ${e("progress_remaining",{area:o})}`:Z`${t.cleaned} m²`}
        </span>
      </div>
      ${void 0!==i?Z`<div class="bar"><div style="width:${i}%"></div></div>`:G}
      ${t.rooms.length?Z`<div class="rooms">
            ${t.rooms.map(t=>Z`<span class="room ${t.state}">
                ${"done"===t.state?"✓ ":"current"===t.state?Z`<i class="dot"></i>`:G}${t.name}
              </span>`)}
          </div>`:G}
    </div>`}render(){const t=Ut(this.hass,this.device);if(!t)return G;const e=t.attributes,i=Number(e.battery_level??e.battery??0),o="cleaning"===t.state?"cleaning":"error"===t.state?"error":e.charging||"charging"===e.status?"charging":"idle",s=t=>Lt(this.hass,t);return Z`
      <div class="hero">
        <dc-robot-ring .battery=${i} .activity=${o}></dc-robot-ring>
        <div class="grow">
          <div class="name">${this.device?.name}</div>
          <div class="big">${this.hass?.formatEntityState?.(t)??t.state}</div>
        </div>
      </div>
      <div class="stats">
        <div><span class="num">${i}</span><span class="unit">%</span><div class="label">${s("battery")}</div></div>
        <div><span class="num">${e.cleaned_area??0}</span><span class="unit">m²</span><div class="label">${s("area")}</div></div>
        <div><span class="num">${e.cleaning_time??0}</span><span class="unit">min</span><div class="label">${s("duration")}</div></div>
      </div>
      ${this.progress?this._renderProgress(this.progress):G}
    `}};ir.styles=[tr,c`
      .hero {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .name {
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .big {
        font-size: 22px;
        font-weight: 500;
        line-height: 1.25;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color);
        text-align: center;
      }
      .stats > div + div {
        border-left: 1px solid var(--divider-color);
      }
      .num {
        font-size: 22px;
        font-weight: 500;
      }
      .unit {
        margin-left: 2px;
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .progress {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .progress-head {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
      }
      .progress-head .sub {
        font-weight: 400;
        color: var(--secondary-text-color);
      }
      .bar {
        height: 6px;
        border-radius: 3px;
        background: rgba(3, 169, 244, 0.18);
        background: color-mix(in srgb, var(--primary-color) 18%, transparent);
        overflow: hidden;
      }
      .bar > div {
        height: 100%;
        border-radius: 3px;
        background: var(--primary-color);
        transition: width 0.6s ease;
      }
      .rooms {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .room {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 10px;
        border-radius: 12px;
        font-size: 12px;
        border: 1px solid var(--divider-color);
        color: var(--secondary-text-color);
      }
      .room.done {
        color: var(--success-color, #43a047);
        border-color: rgba(67, 160, 71, 0.4);
        border-color: color-mix(in srgb, var(--success-color, #43a047) 40%, transparent);
      }
      .room.current {
        color: var(--primary-color);
        border-color: var(--primary-color);
        font-weight: 500;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
      }
    `],o([bt({attribute:!1})],ir.prototype,"hass",void 0),o([bt({attribute:!1})],ir.prototype,"device",void 0),o([bt({attribute:!1})],ir.prototype,"progress",void 0),ir=o([_t("dc-status-card")],ir);const or=["home","on","unknown","unavailable"],sr=["person","device_tracker","binary_sensor"],rr=new Set(["presence","occupancy","motion"]),ar=/^[a-z_]+\.[a-z0-9_]+$/,nr="{{ states('zone.home') | int(-1) == 0 }}",lr=or.map(t=>`'${t}'`).join(", "),cr=new RegExp(`^\\{\\{ \\[([^\\]]*)\\] \\| map\\('states'\\) \\| select\\('in', \\[${lr}\\]\\) \\| list \\| count == 0 \\}\\}$`),dr=t=>[...new Set(t.filter(t=>ar.test(t)))],hr=t=>{const e=dr(t);return e.length?`{{ [${e.map(t=>`'${t}'`).join(", ")}] | map('states') | select('in', [${lr}]) | list | count == 0 }}`:nr},pr=t=>{if(t===nr||"{{ states('zone.home') | int(0) == 0 }}"===t)return[];const e="string"==typeof t?cr.exec(t):null;if(!e)return null;const i=e[1].split(",").map(t=>t.trim().replace(/^'(.*)'$/,"$1"));return i.length&&i.every(t=>ar.test(t))?i:null},ur=new Set(["alias","enabled"]),_r=(t,e)=>Object.keys(t).every(t=>ur.has(t)||e.includes(t)),mr=t=>{if("numeric_state"===t.condition&&_r(t,["condition","entity_id","below"]))return"zone.home"===t.entity_id&&1===t.below?[]:null;if("template"===t.condition&&_r(t,["condition","value_template"])){const e=pr(t.value_template);return e&&e.length?e:null}return null},gr=t=>String(t.attributes.friendly_name??t.entity_id),br=t=>Object.values(t.states).filter(t=>{const e=t.entity_id.split(".")[0];return!!sr.includes(e)&&("binary_sensor"!==e||rr.has(String(t.attributes.device_class)))}).map(t=>({id:t.entity_id,name:gr(t)})).sort((t,e)=>sr.indexOf(t.id.split(".")[0])-sr.indexOf(e.id.split(".")[0])||t.name.localeCompare(e.name)),fr=(t,e)=>e.length?e.filter(e=>{return!(i=t.states[e])||or.includes(i.state);var i}).map(e=>t.states[e]?gr(t.states[e]):e):Object.values(t.states).filter(t=>t.entity_id.startsWith("person.")&&"home"===t.state).map(gr),vr=t=>t.off?{enabled:!1}:{},yr=t=>void 0===t.enabled||!0===t.enabled?{}:!1===t.enabled?{off:!0}:void 0,wr=/^[a-z_]+\.[a-z0-9_]+$/,xr=/^([01]\d|2[0-3]):[0-5]\d$/,$r=t=>"string"==typeof t&&wr.test(t),kr=t=>"away"===t.kind?Number.isInteger(t.minutes)&&t.minutes>=0:$r(t.entity)&&""!==t.to.trim()&&Number.isInteger(t.minutes)&&t.minutes>=0,Cr=t=>{switch(t.kind){case"state":return $r(t.entity)&&""!==t.state.trim();case"numeric":return $r(t.entity)&&(null!==t.above||null!==t.below)&&(null===t.above||null===t.below||t.above<t.below);case"time":return xr.test(t.after)&&xr.test(t.before)&&t.after!==t.before;default:return $r(t.entity)}},Ar=t=>t>0?{for:{minutes:t}}:{},Sr=(t,e)=>t.map((t,i)=>"away"===t.kind?{id:"dc:away",trigger:"template",value_template:hr(e),...Ar(t.minutes),...vr(t)}:{id:`dc:state:${i}`,trigger:"state",entity_id:t.entity,to:t.to.trim(),...Ar(t.minutes),...vr(t)}),Mr=t=>t.map((t,e)=>({...Lr(t,`dc:if:${t.kind}:${e}`),...vr(t)})),Lr=(t,e)=>{switch(t.kind){case"state":{const i={condition:"state",entity_id:t.entity,state:t.state.trim()};return t.not?{alias:e,condition:"not",conditions:[i]}:{alias:e,...i}}case"numeric":return{alias:e,condition:"numeric_state",entity_id:t.entity,...null!==t.above?{above:t.above}:{},...null!==t.below?{below:t.below}:{}};case"time":return{alias:e,condition:"time",after:`${t.after}:00`,before:`${t.before}:00`};case"workday":return{alias:e,condition:"state",entity_id:t.entity,state:"on"};case"calendar":return{alias:e,condition:"state",entity_id:t.entity,state:"off"}}},Tr=t=>{const e=t.id,i=t.trigger??t.platform,o=(t=>{if(null==t)return 0;if("object"==typeof t&&!Array.isArray(t)){const e=t;if(Object.keys(e).some(t=>!["hours","minutes","seconds"].includes(t)))return;const i=60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60;return Number.isInteger(i)&&i>=0?i:void 0}if("string"==typeof t&&/^\d{1,2}:\d{2}(:\d{2})?$/.test(t)){const[e,i,o=0]=t.split(":").map(Number),s=60*e+i+o/60;return Number.isInteger(s)?s:void 0}})(t.for),s=yr(t);if(void 0===o||!s)return;const r=e=>Object.keys(t).every(t=>e.includes(t));if("dc:away"===e&&"template"===i&&r(["id","trigger","platform","value_template","for","enabled"])){const e=pr(t.value_template);if(null===e)return;return{trigger:{kind:"away",minutes:o,...s},presence:e}}if("string"==typeof e&&/^dc:state:\d+$/.test(e)&&"state"===i&&r(["id","trigger","platform","entity_id","to","for","enabled"])){if(!$r(t.entity_id)||"string"!=typeof t.to||!t.to)return;return{trigger:{kind:"state",entity:t.entity_id,to:t.to,minutes:o,...s}}}},Hr=t=>{const e=yr(t),i=e&&zr(t);return i&&{...i,...e}},zr=t=>{const e=/^dc:if:([a-z]+):\d+$/.exec(String(t.alias??""));if(!e)return;const i=e=>Object.keys(t).every(t=>["alias","condition","enabled",...e].includes(t));switch(e[1]){case"state":if("not"===t.condition){const e=Array.isArray(t.conditions)&&1===t.conditions.length?t.conditions[0]:void 0;if(!i(["conditions"])||!e||"state"!==e.condition||Object.keys(e).some(t=>!["condition","entity_id","state"].includes(t)))return;if(!$r(e.entity_id)||"string"!=typeof e.state)return;return{kind:"state",entity:e.entity_id,state:e.state,not:!0}}if("state"!==t.condition||!i(["entity_id","state"])||!$r(t.entity_id)||"string"!=typeof t.state)return;return{kind:"state",entity:t.entity_id,state:t.state,not:!1};case"numeric":{const e=t=>void 0===t?null:"number"==typeof t&&Number.isFinite(t)?t:void 0,o=e(t.above),s=e(t.below);if("numeric_state"!==t.condition||!i(["entity_id","above","below"])||!$r(t.entity_id)||void 0===o||void 0===s)return;if(null===o&&null===s)return;return{kind:"numeric",entity:t.entity_id,above:o,below:s}}case"time":{const e=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d:00$/.test(t)?t.slice(0,5):void 0,o=e(t.after),s=e(t.before);if("time"!==t.condition||!i(["after","before"])||!o||!s)return;return{kind:"time",after:o,before:s}}case"workday":case"calendar":{const o="workday"===e[1]?"on":"off";if("state"!==t.condition||!i(["entity_id","state"])||!$r(t.entity_id)||t.state!==o)return;return{kind:e[1],entity:t.entity_id}}}},Er=t=>"string"==typeof t&&("dc:away"===t||/^dc:state:\d+$/.test(t)),Dr=t=>"string"==typeof t&&/^dc:if:[a-z]+:\d+$/.test(t),Nr="Dreame Control",Rr="dc-schedules-changed",Vr=()=>window.dispatchEvent(new Event(Rr)),Ir=(t,e,i)=>null!=t&&e&&e.mapId!==e.floorId&&t===e.mapId&&i?.length&&!i.includes(t)?e.floorId:t,Pr=(t,e)=>`${t} ${e}`,Or=(t,e)=>t?.name?.trim()||e,jr=(t,e)=>[].concat(e).some(e=>t.name===Pr(e,t.time))?"":t.name,Ur=(t,e)=>t.filter(t=>{const i=t.simple??t.editable?.schedule;return!!i&&Br(i)&&i.mapId===e}),Fr=t=>(t?.attributes.maps??[]).map(t=>Number(t?.id)).filter(t=>Number.isFinite(t)),Wr=t=>"string"==typeof t&&/^[a-z0-9_]+$/.test(t),qr=t=>"all"===t.mode&&t.repeats>1,Br=t=>"all"!==t.mode||qr(t),Zr=()=>({name:"",time:"10:00",timeEnabled:!0,extraTimes:[],triggers:[],conditions:[],days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",presenceEntities:[],waitHours:2,notToday:!1,mapId:null,settings:{}}),Kr=(t,e,i)=>{if(e!==t.presence)return null===i?.presenceEntities&&i.presence===e?{presence:e,presenceEntities:null}:{presence:e,presenceEntities:t.presenceEntities??[]}},Yr=(t,e)=>Object.fromEntries(e.filter(e=>t?.[e]).map(e=>[e,t[e]])),Gr=(t,e)=>({vacuum:e,suction:t.entities.select?.suction_level,history:t.entities.sensor?.cleaning_history,selects:Yr(t.entities.select,ps),switches:Yr(t.entities.switch,us)}),Xr="dc:set:",Jr=t=>/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(t),Qr=t=>String(t).padStart(2,"0"),ta=["segments","zone","repeats"],ea=(t,e,i,o)=>{const s=dr(t.presenceEntities??[]),r=t.days.length&&t.days.length<7?[...t.days].sort().map(t=>$s[t]):void 0,a=[];if(t.timeEnabled){const e=[t.time,...t.extraTimes].map(t=>t.length>5?t:`${t}:00`),i={trigger:"time",at:1===e.length?e[0]:e};r&&(i.weekday=r),a.push(i)}a.push(...Sr(t.triggers,s));const n=[];"skip"===t.presence&&n.push(s.length?{alias:"dc:away",condition:"template",value_template:hr(s)}:{alias:"dc:away",condition:"numeric_state",entity_id:"zone.home",below:1}),t.notToday&&e.history&&n.push({alias:"dc:not_today",condition:"template",value_template:`{{ states('${e.history}') in ['unknown', 'unavailable'] or as_local(as_datetime(states('${e.history}'))).date() != now().date() }}`}),Br(t)&&null!=t.mapId&&n.push({alias:"dc:map",condition:"template",value_template:`{{ state_attr('${e.vacuum}', 'selected_map_id') | int(-1) == ${t.mapId} }}`}),t.triggers.length&&r&&n.push({alias:"dc:days",condition:"time",weekday:r}),n.push(...Mr(t.conditions));const l=[];"wait"===t.presence&&l.push({alias:"dc:wait_away",wait_template:hr(s),timeout:`${Qr(t.waitHours)}:00:00`,continue_on_timeout:!1}),l.push(...((t,e)=>{const i=[];for(const o of ps){const s=t[o],r=e.selects?.[o];"string"==typeof s&&r&&i.push({alias:Xr+o,action:"select.select_option",target:{entity_id:r},data:{option:s},continue_on_error:!0})}for(const o of us){const s=t[o],r=e.switches?.[o];"boolean"==typeof s&&r&&i.push({alias:Xr+o,action:s?"switch.turn_on":"switch.turn_off",target:{entity_id:r},continue_on_error:!0})}return i})(t.settings,e)),t.suction&&e.suction&&l.push({alias:"dc:suction",action:"select.select_option",target:{entity_id:e.suction},data:{option:t.suction}});const c={entity_id:e.vacuum};return"rooms"===t.mode&&t.rooms.length?l.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_segment",target:c,data:{segments:t.rooms,repeats:t.repeats}}):"zone"===t.mode&&t.zones.length?l.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_zone",target:c,data:{zone:t.zones,repeats:t.repeats}}):qr(t)&&t.rooms.length?l.push({alias:"dc:clean_all",action:"dreame_control.vacuum_clean_segment",target:c,data:{segments:t.rooms,repeats:t.repeats}}):l.push({alias:"dc:clean",action:"vacuum.start",target:c}),{id:i,alias:t.name.trim()||o,description:Nr,triggers:a,conditions:n,actions:l,mode:"single"}},ia=(t,e,i)=>{if(!t)return e;const o=t=>new Map((t??[]).filter(t=>t?.alias).map(t=>[t.alias,t])),s=(oa(t.triggers??t.trigger)??[]).find(t=>!Er(t?.id)&&"time"===(t?.trigger??t?.platform)),r=sa(t,s),a=e.triggers.map(t=>{if(t.id)return t;const e={...s??{},...t};return delete e.platform,t.weekday||delete e.weekday,e}),n=o(t.conditions??t.condition),l=e.conditions.map(t=>{const e=n.get(t.alias);if("dc:days"===t.alias||Dr(t.alias))return t;if("dc:map"===t.alias||!e)return t;const o=void 0===i?null!==mr(e):!i;return"dc:away"===t.alias&&o?((t,e)=>void 0===t.enabled?e:{...e,enabled:t.enabled})(e,t):e}),c=o(t.actions??t.action),d=e.actions.map(t=>{const e=c.get(t.alias);if(!e)return t;switch(t.alias){case"dc:wait_away":const o=void 0===i?null!==pr(e.wait_template):!i;return{...e,timeout:t.timeout,...o?{wait_template:t.wait_template}:{}};case"dc:suction":return{...e,data:{...e.data,option:t.data.option}};case"dc:clean":case"dc:clean_all":{const i=(e.action??e.service)===t.action&&e.data?{...e.data}:{};for(const t of ta)delete i[t];const o={...e,action:t.action,data:t.data?{...i,...t.data}:void 0};return delete o.service,t.data||delete o.data,o}default:{if(!t.alias.startsWith(Xr))return e;const i={...e,action:t.action,data:t.data};return delete i.service,t.data||delete i.data,i}}}),h={...t,alias:e.alias,triggers:[...a,...r.triggers],conditions:[...l,...r.conditions],actions:d};return delete h.trigger,delete h.condition,delete h.action,h},oa=t=>{const e=null==t?[]:Array.isArray(t)?t:[t];return e.every(t=>!!t&&"object"==typeof t&&!Array.isArray(t))?e:void 0},sa=(t,e)=>({triggers:(oa(t.triggers??t.trigger)??[]).filter(t=>t!==e&&!Er(t.id)),conditions:(oa(t.conditions??t.condition)??[]).filter(t=>!("string"==typeof t.alias&&t.alias.startsWith("dc:")))}),ra=t=>{if(na(t))return;const e={triggers:[],conditions:[]},i=la(t,e);return!i||!e.triggers.length&&!e.conditions.length||[...e.triggers,...e.conditions].some(aa)||e.triggers.some(t=>"time"===(t.trigger??t.platform))?void 0:{schedule:i,foreign:e}},aa=t=>Array.isArray(t)?t.some(aa):!(!t||"object"!=typeof t)&&Object.entries(t).some(([t,e])=>("alias"===t||"id"===t)&&"string"==typeof e&&e.startsWith("dc:")||aa(e)),na=t=>la(t),la=(t,e)=>{if(!t||"object"!=typeof t)return;const i=oa(t.triggers??t.trigger),o=oa(t.conditions??t.condition),s=oa(t.actions??t.action);if(!i||!o||!s)return;if(!i.length)return;if(null!=t.alias&&"string"!=typeof t.alias)return;const r=[...o,...s].map(t=>t.alias).filter(t=>"string"==typeof t&&t.startsWith("dc:"));if(new Set(r).size!==r.length)return;const a={name:"",time:"10:00",timeEnabled:!0,extraTimes:[],triggers:[],conditions:[],days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",presenceEntities:[],waitHours:2,notToday:!1,mapId:null,settings:{}};a.name=t.alias??"";const n=t=>{if(null==t)return[...ks];const e=(Array.isArray(t)?t:[t]).map(t=>$s.indexOf(t));return e.includes(-1)?void 0:e};let l,c,d=!1;a.timeEnabled=!1;const h=new Set;for(const t of i){if("string"==typeof t.id){if(h.has(t.id))return;h.add(t.id)}const i=Er(t.id)||"time"===(t.trigger??t.platform)&&!d;if(e&&!i){e.triggers.push(t);continue}if(!Er(t.id)&&"time"===(t.trigger??t.platform)){const e=Array.isArray(t.at)?t.at:[t.at];if(d||!e.length||!e.every(t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)))return;d=!0,a.timeEnabled=!0;const[i,...o]=e.map(t=>t.length>5&&!t.endsWith(":00")?t:t.slice(0,5));if(a.time=i,a.extraTimes=o,l=n(t.weekday),!l)return;continue}const o=Tr(t);if(!o)return;o.presence&&(c=o.presence),a.triggers.push(o.trigger)}if(a.triggers.filter(t=>"away"===t.kind).length>1)return;a.days=l??[...ks];let p=!1;for(const t of o)if(!e||"string"==typeof t.alias&&t.alias.startsWith("dc:"))if("dc:away"===t.alias)a.presence="skip",a.presenceEntities=mr(t);else if("dc:not_today"===t.alias)a.notToday=!0;else if("dc:days"===t.alias){p=!0;const e="time"===t.condition&&Object.keys(t).every(t=>["alias","condition","weekday"].includes(t))?n(t.weekday):void 0;if(!e||d&&JSON.stringify([...e].sort())!==JSON.stringify([...a.days].sort()))return;a.days=e}else if(Dr(t.alias)){const e=Hr(t);if(!e)return;a.conditions.push(e)}else{if("dc:map"!==t.alias)return;{const e=za(t.value_template);if(void 0===e)return;a.mapId=e}}else e.conditions.push(t);let u=!1;for(const t of s)if("dc:wait_away"===t.alias){a.presence="wait",a.presenceEntities=pr(t.wait_template);const e=ca(t.timeout);if(void 0===e)return;a.waitHours=e}else if("dc:suction"===t.alias){const e=t.data?.option??null;if(null!==e&&"string"!=typeof e)return;a.suction=e}else if("string"==typeof t.alias&&t.alias.startsWith(Xr)){const e=t.alias.slice(7),i=t.action??t.service;if(ps.includes(e)&&"select.select_option"===i&&"string"==typeof t.data?.option)a.settings[e]=t.data.option;else{if(!us.includes(e)||"switch.turn_on"!==i&&"switch.turn_off"!==i)return;a.settings[e]="switch.turn_on"===i}}else if("dc:clean_all"===t.alias){if(u||"dreame_control.vacuum_clean_segment"!==(t.action??t.service))return;u=!0;const e=[].concat(t.data?.segments??[]);if(a.repeats=t.data?.repeats??1,!e.length||!e.every(t=>Number.isInteger(t))||!Number.isInteger(a.repeats)||a.repeats<2)return;a.mode="all",a.rooms=e}else{if("dc:clean"!==t.alias)return;{if(u)return;u=!0;const e=t.action??t.service;if(a.repeats=t.data?.repeats??1,!Number.isInteger(a.repeats))return;if("dreame_control.vacuum_clean_segment"===e){a.mode="rooms";const e=[].concat(t.data?.segments??[]);if(!e.every(t=>Number.isInteger(t)))return;a.rooms=e}else if("dreame_control.vacuum_clean_zone"===e){a.mode="zone";const e=t.data?.zone??[];if(!Array.isArray(e)||!e.every(t=>{return e=t,i=4,Array.isArray(e)&&(void 0===i||e.length===i)&&e.every(t=>"number"==typeof t&&Number.isFinite(t));var e,i}))return;a.zones=e}else if("vacuum.start"!==e)return}}if(!(a.triggers.length&&a.days.length<7)||p){if(c)if("any"===a.presence)a.presenceEntities=c;else if(null===a.presenceEntities||JSON.stringify(a.presenceEntities)!==JSON.stringify(c))return;return u?a:void 0}},ca=t=>{let e;if(null==t)return;if("number"==typeof t)e=t;else if("string"==typeof t){const i=t.split(":").map(Number);if(i.some(t=>!Number.isFinite(t)))return;const[o=0,s=0,r=0]=i;e=3600*o+60*s+r}else{if("object"!=typeof t)return;{const i=t;e=86400*Number(i.days??0)+3600*Number(i.hours??0)+60*Number(i.minutes??0)+Number(i.seconds??0)+Number(i.milliseconds??0)/1e3}}const i=e/3600;return Number.isInteger(i)&&i>=1?i:void 0},da=t=>t.sort((t,e)=>ha(t.simple??t.editable?.schedule).localeCompare(ha(e.simple??e.editable?.schedule))||t.name.localeCompare(e.name)),ha=t=>t?.timeEnabled?[t.time,...t.extraTimes].sort()[0]:"99",pa=async(t,e)=>{if(!ie(t))return(async(t,e)=>{const{automations:i}=await t.callWS({type:`${Tt}/schedules/list`,entry_id:e.entry_id});return da(i.map(e=>{const i=t.states[e.entity_id],o=e.config??void 0;return{entityId:e.entity_id,id:o?.id??e.id??i?.attributes.id,name:i?.attributes.friendly_name??e.name??o?.alias??e.entity_id,enabled:"on"===i?.state,lastTriggered:i?.attributes.last_triggered??void 0,config:o,agenda:e.agenda,simple:o?.id?na(o):void 0}}))})(t,e);const i=await Promise.all((e.device_ids??[]).map(e=>t.callWS({type:"search/related",item_type:"device",item_id:e}))),o=[...new Set(i.flatMap(t=>t.automation??[]))],s=await Promise.all(o.map(e=>_a(t,e))),r=o.map((e,i)=>{const o=t.states[e],{config:r,fromFile:a}=s[i];return{entityId:e,id:r?.id??o?.attributes.id,name:o?.attributes.friendly_name??r?.alias??e,enabled:"on"===o?.state,lastTriggered:o?.attributes.last_triggered??void 0,config:r,simple:r?.id&&a?na(r):void 0,editable:r?.id&&a?ra(r):void 0}});return da(r)},ua=async t=>{const e=Object.keys(t.states).filter(t=>t.startsWith("automation.")),i=await Promise.all(e.map(e=>_a(t,e)));return e.map((e,o)=>{const s=t.states[e],r=i[o].config;return{entityId:e,id:r?.id??s?.attributes.id,name:s?.attributes.friendly_name??r?.alias??e,config:r}})},_a=async(t,e)=>{const i=t.states[e]?.attributes.id;if(Wr(i)&&ie(t))try{const e=await t.callApi("GET",`config/automation/config/${encodeURIComponent(i)}`);if(e&&"object"==typeof e)return{config:{...e,id:e.id??i},fromFile:!0}}catch{}const o=await t.callWS({type:"automation/config",entity_id:e}).then(t=>t.config).catch(()=>{});return{config:o,fromFile:!1}},ma="automation entity not found",ga=async(t,e,i)=>{try{const{label:o,category:s}=await(async t=>{const e=await t.callWS({type:"config/label_registry/list"}),i=e.find(t=>t.name===Nr)?.label_id??(await t.callWS({type:"config/label_registry/create",name:Nr,icon:"mdi:robot-vacuum"})).label_id,o=await t.callWS({type:"config/category_registry/list",scope:"automation"}),s=o.find(t=>t.name===Nr)?.category_id??(await t.callWS({type:"config/category_registry/create",scope:"automation",name:Nr,icon:"mdi:robot-vacuum"})).category_id;return{label:i,category:s}})(t),r=await(async(t,e,i)=>{for(let o=0;o<20;o++){const s=(i?.()??t).states,r=Object.keys(s).find(t=>t.startsWith("automation.")&&s[t].attributes.id===e);if(r)return t.callWS({type:"config/entity_registry/get",entity_id:r});if(10===o||19===o){const i=(await t.callWS({type:"config/entity_registry/list"})).find(t=>"automation"===t.platform&&t.unique_id===e);if(i)return i}await new Promise(t=>setTimeout(t,500))}})(t,e,i);if(!r)return ma;const a=r.labels??[],n={};return a.includes(o)||(n.labels=[...a,o]),r.categories?.automation||(n.categories={...r.categories,automation:s}),void(Object.keys(n).length&&await t.callWS({type:"config/entity_registry/update",entity_id:r.entity_id,...n}))}catch(t){return t?.message??String(t)}},ba=async(t,e,i)=>(await t.callApi("POST",`config/automation/config/${encodeURIComponent(String(e.id))}`,e),ga(t,String(e.id),i)),fa=(t,e)=>t.callApi("DELETE",`config/automation/config/${encodeURIComponent(e)}`);let va=0;const ya=()=>`dreame_control_${Date.now().toString(36)}_${(va++).toString(36)}`,wa=t=>{const e=t?`/config/automation/edit/${encodeURIComponent(t)}`:"/config/automation/dashboard";history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))},xa=(t,e)=>{const i=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:e,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(t).map(t=>[t.type,Number(t.value)]));return Date.UTC(i.year,i.month-1,i.day,i.hour,i.minute)},$a=(t,e)=>{const i=t-(xa(new Date(t),e)-t);return new Date(i-(xa(new Date(i),e)-t))},ka=(t,e,i=new Date,o)=>{if(!e.length)return;const s=o||Intl.DateTimeFormat().resolvedOptions().timeZone,r=new Date(xa(i,s));let a;for(const o of t){const[t,n]=o.split(":").map(Number);for(let o=0;o<8;o++){const l=Date.UTC(r.getUTCFullYear(),r.getUTCMonth(),r.getUTCDate()+o,t,n),c=(new Date(l).getUTCDay()+6)%7,d=$a(l,s);if(d>i&&e.includes(c)){(!a||d<a)&&(a=d);break}}}return a},Ca=t=>null==t?[]:Array.isArray(t)?t:[t],Aa=t=>{const e=Ca(t).map(t=>$s.indexOf(t)).filter(t=>t>=0);return Ca(t).length?e:[...ks]},Sa=t=>{const e="string"==typeof t?/^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(t):null;return e&&Number(e[1])<24?`${e[1].padStart(2,"0")}:${e[2]}:${e[3]??"00"}`:void 0},Ma=new Set(["vacuum.start","dreame_control.vacuum_clean_segment","dreame_control.vacuum_clean_zone","dreame_control.vacuum_clean_spot","dreame_control.vacuum_start_shortcut","dreame_vacuum.vacuum_clean_segment","dreame_vacuum.vacuum_clean_zone","dreame_vacuum.vacuum_clean_spot","dreame_vacuum.vacuum_start_shortcut"]),La=t=>Ca(t).flatMap(t=>t&&"object"==typeof t&&!1!==t.enabled?[t,...La(t.sequence),...La(t.then),...La(t.else),...La(t.default),...La(t.parallel),...Ca(t.choose).flatMap(t=>La(t?.sequence))]:[]),Ta=t=>Ca(t).flatMap(t=>t&&"object"==typeof t&&!1!==t.enabled?"and"===t.condition?Ta(t.conditions):Array.isArray(t.and)?Ta(t.and):[t]:[]),Ha=(t,e=new Date,i)=>{if(!(t=>La(t.actions??t.action).some(t=>Ma.has(t.action??t.service)))(t))return;const o=Ta(t.conditions??t.condition).filter(t=>"time"===t.condition).map(t=>({days:Aa(t.weekday),after:Sa(t.after),before:Sa(t.before)}));let s;for(const r of Ca(t.triggers??t.trigger)){if(!r||!1===r.enabled||"time"!==(r.trigger??r.platform))continue;const t=Ca(r.at).map(Sa).filter(t=>!!t&&o.every(e=>{return i=t,o=e.after,s=e.before,o&&s?o<=s?i>=o&&i<s:i>=o||i<s:o?i>=o:!s||i<s;var i,o,s}));if(!t.length)continue;const a=o.reduce((t,e)=>t.filter(t=>e.days.includes(t)),Aa(r.weekday)),n=ka(t.map(t=>t.slice(0,5)),a,e,i);n&&(!s||n<s)&&(s=n)}return s};function za(t){const e=/==\s*(\d+)/.exec(String(t??""));return e?Number(e[1]):void 0}const Ea=t=>t.trim().toLowerCase().replace(/[\s-]+/g,"_"),Da=new Set(["default_mode","other"]),Na=t=>{if(!t||"object"!=typeof t)return;const e=Object.entries(t).map(([t,e])=>({room:Number(t),reason:"string"==typeof e?Ea(e):""})).filter(t=>Number.isInteger(t.room)&&t.room>0);return e.length?e:void 0},Ra=t=>{const e="string"==typeof t?Ea(t):"";return e&&!Da.has(e)?e:void 0},Va=(t,e)=>void 0===e?{}:{[t]:e},Ia=(t,e)=>{const i=e?.entities.sensor?.cleaning_history,o=i&&t?.states[i]?.attributes||{};return Object.values(o).filter(t=>!!t&&"object"==typeof t&&"timestamp"in t).map((t,e)=>({index:e+1,timestamp:Number(t.timestamp),duration:String(t.cleaning_time??""),area:String(t.cleaned_area??""),status:String(t.status??""),completed:"boolean"==typeof t.completed?t.completed:void 0,..."string"==typeof t.interrupt_reason&&t.interrupt_reason?{reason:t.interrupt_reason}:{},...Va("blocked",Na(t.blocked_rooms)),...Va("method",Ra(t.cleanup_method))}))},Pa=t=>{const e=parseFloat(t);return Number.isFinite(e)?e:0},Oa=t=>Pa(t.duration),ja=t=>Pa(t.area),Ua=t=>!0!==t.completed&&0===Oa(t)&&0===ja(t),Fa=(t,e)=>{const i=[];for(const o of t){const t=e(o.timestamp),s=i[i.length-1];s?.key===t?s.entries.push(o):i.push({key:t,entries:[o]})}return i},Wa=(t,e,i=7)=>{const o=e-86400*i,s=t.filter(t=>t.timestamp>=o&&!Ua(t));return{count:s.length,minutes:s.reduce((t,e)=>t+Oa(e),0),area:Math.round(s.reduce((t,e)=>t+ja(e),0))}},qa=(t,e,i)=>{const o=i.toLowerCase().replace(/\s+/g,"_"),s=e?.entities.sensor?.status,r=s?t?.states[s]:void 0,a=r?t?.formatEntityState?.(r,o):void 0;return a&&a!==o?a:void 0},Ba=["quiet","standard","strong","turbo"],Za=["low","medium","high"],Ka=t=>(t+6)%7,Ya=t=>[...t.padStart(7,"0").slice(-7)].flatMap((t,e)=>"1"===t?[Ka(e)]:[]).sort((t,e)=>t-e),Ga=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);function Xa(t){const e=t?.attributes.schedule;if(!Array.isArray(e))return;const i=[];for(const t of e){const e=Number(t?.id);if(!Number.isInteger(e)||e<1||!Ga(t.time))continue;const o=Array.isArray(t.options)?t.options.map(Number).filter(t=>Number.isInteger(t)&&t>0):[];i.push({id:e,enabled:!!t.enabled,invalid:!!t.invalid,time:t.time,days:t.once?[]:Ya(String(t.repeats??"")),once:!!t.once,mapId:Number(t.map_id)||0,suction:Number(t.suction_level)||0,water:Number(t.water_volume)||0,rooms:o})}return Ja(i)}const Ja=t=>t.sort((t,e)=>t.time.localeCompare(e.time)||(t.id??0)-(e.id??0)),Qa=3e4;function tn(t,e,i){for(const[t,o]of e)o.until<=i&&e.delete(t);if(!e.size)return t;const o=t.filter(t=>!e.has(t.id));return Ja([...o,...[...e.values()].flatMap(t=>t.task?[t.task]:[])])}function en(t,e,i=new Date,o){if(t.enabled&&!t.invalid&&(!t.rooms.length||!t.mapId||null==e||t.mapId===e))return ka([t.time],t.once?ks:t.days,i,o)}const on=(t,e=1)=>{const i=Ba.indexOf(t);return i<0?e:i},sn=(t,e=2)=>{const i=Za.indexOf(String(t??"").toLowerCase());return i<0?e:i+1},rn=(t,e)=>({enabled:!0,invalid:!1,time:"10:00",days:[0,1,2,3,4],once:!1,mapId:0,suction:t,water:e,rooms:[]}),an=(t,e,i)=>{return t.callWS({type:`${Tt}/robot_schedule/save`,entry_id:e.entry_id,task:{...i.id?{id:i.id}:{},enabled:i.enabled,time:i.time,days:(o=i.days,ks.map(t=>o.includes(Ka(t))?"1":"0").join("")),once:i.once,map_id:i.rooms.length?i.mapId:0,suction:i.suction,water:i.water,rooms:i.rooms}});var o},nn=(t,e,i,o)=>t.callWS({type:`${Tt}/robot_schedule/toggle`,entry_id:e.entry_id,schedule_id:i,enabled:o}),ln=(t,e,i)=>t.callWS({type:`${Tt}/robot_schedule/delete`,entry_id:e.entry_id,schedule_id:i});let cn=class extends pt{constructor(){super(...arguments),this._robotAt=0,this._nextAt=0,this._nextSeq=0,this._invalidate=()=>{this._nextAt=0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),window.addEventListener(Rr,this._invalidate)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(Rr,this._invalidate)}willUpdate(){this._updateRobotNext();const t=this.device?.entry_id;if(!this.hass||!this.device||t===this._nextFor&&Date.now()-this._nextAt<3e5)return;this._nextFor=t,this._nextAt=Date.now();const e=++this._nextSeq;pa(this.hass,this.device).then(i=>{if(this.device?.entry_id!==t||e!==this._nextSeq)return;const o=Ut(this.hass,this.device)?.attributes.selected_map_id,s=this.hass?.config?.time_zone,r=t=>{if(t.simple)return(t=>!Br(t)||null==t.mapId||null==o||t.mapId===Number(o))(t.simple)?((t,e=new Date,i)=>t.timeEnabled?ka([t.time,...t.extraTimes],t.days,e,i):void 0)(t.simple,new Date,s):void 0;const e=t.config??t.agenda;if(!e)return;const i=(t=>{const e=Ta(t.conditions??t.condition).find(t=>"dc:map"===t.alias);return e?za(e.value_template):void 0})(e);return null==i||null==o||i===Number(o)?Ha(e,new Date,s):void 0};this._next=i.filter(t=>t.enabled).map(t=>({date:r(t),name:t.name})).filter(t=>!!t.date).sort((t,e)=>t.date.getTime()-e.date.getTime())[0]}).catch(()=>{e===this._nextSeq&&(this._next=void 0)})}_updateRobotNext(){const t=Ut(this.hass,this.device);if(t===this._robotFor&&Date.now()-this._robotAt<6e4&&(!this._robotNext||this._robotNext.date.getTime()>Date.now()))return;this._robotFor=t,this._robotAt=Date.now();const e=Number(t?.attributes.selected_map_id)||void 0,i=(t=>{if("string"==typeof t&&t)try{return new Intl.DateTimeFormat("en-US",{timeZone:t}),t}catch{return}})(t?.attributes.timezone)??this.hass?.config?.time_zone,o=Lt(this.hass,"edit_robot_schedule");this._robotNext=(Xa(t)??[]).map(t=>({date:en(t,e,new Date,i),name:o})).filter(t=>!!t.date).sort((t,e)=>t.date.getTime()-e.date.getTime())[0]}render(){const t=t=>Lt(this.hass,t),e=Ia(this.hass,this.device)[0],i=[this._next,this._robotNext].filter(t=>!!t).sort((t,e)=>t.date.getTime()-e.date.getTime())[0];return Z`
      <h3>${t("agenda")}</h3>
      <button class="row" @click=${()=>er(this,"schedules")}>
        ${Qe(ke)}
        <div class="grow">
          <div class="label">${t("next_clean")}</div>
          <div class="value">
            ${i?`${Ms(this.hass,i.date,{weekday:"long",hour:"2-digit",minute:"2-digit"})} · ${i.name}`:t("none")}
          </div>
        </div>
        ${Qe(Ae)}
      </button>
      <button class="row" @click=${()=>er(this,"history")}>
        ${Qe(Ee)}
        <div class="grow">
          <div class="label">${t("last_clean")}</div>
          <div class="value">
            ${e?`${Ms(this.hass,e.timestamp,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} · ${e.area} · ${e.duration}`:t("none")}
          </div>
        </div>
        ${Qe(Ae)}
      </button>
    `}};cn.styles=tr,o([bt({attribute:!1})],cn.prototype,"hass",void 0),o([bt({attribute:!1})],cn.prototype,"device",void 0),o([ft()],cn.prototype,"_next",void 0),cn=o([_t("dc-agenda-card")],cn);const dn={low_water_warning:["no_water_left","no_water_left_after_clean","no_water_for_clean","low_water","tank_not_installed"],clean_water_tank_status:["not_installed","low_water"],dirty_water_tank_status:["not_installed_or_full"],detergent_status:["low_detergent"],dust_bag_status:["not_installed","check"]};let hn=class extends pt{constructor(){super(...arguments),this._threshold=10,this._onThreshold=t=>{t.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(re,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(re,this._onThreshold)}willUpdate(){const t=this.device?.entry_id;this.hass&&t&&t!==this._thresholdFor&&(this._thresholdFor=t,se(this.hass,t).then(e=>{this._thresholdFor===t&&(this._threshold=e??10)}))}_alerts(){const t=this.device?.entities.sensor??{},e=[],i=t.error?this.hass?.states[t.error]:void 0;i&&!["no_error","unavailable","unknown"].includes(i.state)&&e.push({text:this.hass?.formatEntityState?.(i)??i.state,error:!0});const o=this.device?.entities.switch?.auto_water_refilling,s=!!o&&"on"===this.hass?.states[o]?.state;for(const i of function(t,e,i=!1){return Object.entries(dn).filter(([t])=>!(i&&"low_water_warning"===t)).map(([e,i])=>({id:t[e],states:i})).filter(({id:t,states:i})=>{const o=t?e(t):void 0;return void 0!==o&&i.includes(o)}).map(({id:t})=>t)}(t,t=>this.hass?.states[t]?.state,s)){const t=this.hass.states[i],o=String(t.attributes.friendly_name??i).replace(`${this.device?.name} `,"");e.push({text:`${o} · ${this.hass?.formatEntityState?.(t)??t.state}`,error:!1,section:"settings"})}for(const[i,o]of Object.entries(t)){if(!i.endsWith("_left")||i.endsWith("_time_left"))continue;const t=this.hass?.states[o],s=Number(t?.state);"%"===t?.attributes.unit_of_measurement&&!Number.isNaN(s)&&s<=this._threshold&&e.push({text:`${String(t.attributes.friendly_name??i).replace(`${this.device?.name} `,"")} · ${s} %`,error:!1})}return e}render(){const t=t=>Lt(this.hass,t),e=this._alerts();return Z`
      <h3>${t("section_maintenance")}</h3>
      ${e.length?e.map(t=>Z`<button class="row" @click=${()=>er(this,t.section??(t.error?"clean":"maintenance"))}>
              <span class=${t.error?"err":"warn"}>${Qe(t.error?we:Je)}</span>
              <div class="grow value">${t.text}</div>
              ${Qe(Ae)}
            </button>`):Z`<button class="row" @click=${()=>er(this,"maintenance")}>
            <span class="ok">${Qe("M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z")}</span>
            <div class="grow value">${t("all_good")}</div>
            ${Qe(Ae)}
          </button>`}
    `}};hn.styles=[tr,c`
      .ok .icon {
        color: var(--success-color, #43a047);
      }
      .warn .icon {
        color: var(--warning-color, #ffa600);
      }
      .err .icon {
        color: var(--error-color, #db4437);
      }
    `],o([bt({attribute:!1})],hn.prototype,"hass",void 0),o([bt({attribute:!1})],hn.prototype,"device",void 0),o([ft()],hn.prototype,"_threshold",void 0),hn=o([_t("dc-care-card")],hn);const pn=["settings","maintenance"];let un=class extends Bs{constructor(){super(...arguments),this._narrow=!1,this._resize=new ResizeObserver(()=>{const t=this.clientWidth<=900;this.toggleAttribute("narrow",t),t!==this._narrow&&(this._narrow=t)})}connectedCallback(){super.connectedCallback(),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}willUpdate(t){super.willUpdate(t),this.cooperative=this._narrow}_sectionLook(){return{console:!0,wide:!1}}_open(t){this._goSection(t)&&this.renderRoot.querySelector(".content")?.scrollTo({top:0})}_mapTitle(){const t=this._vacuum?.attributes.selected_map;return t?`${this._t("live_map")} · ${t}`:this._t("live_map")}render(){if(!this.device)return ei(this._t("loading"));const t=this._vacuum,e=this._currentSection,i=!pn.includes(e),o="clean"===e;return Z`
      <div class="console" @map-state-changed=${()=>this.requestUpdate()} @open-section=${t=>this._open(t.detail)}>
        <nav class="page-tabs" role="tablist" @keydown=${Zs}>
          ${this._sections.map(t=>{const i=e===t.id;return Z`<button
              role="tab"
              aria-selected=${i?"true":"false"}
              aria-controls="panel"
              tabindex=${i?0:-1}
              class=${i?"on":""}
              @click=${()=>this._open(t.id)}
            >
              ${Qe(t.icon,18)}<span>${this._t(t.label)}</span>
            </button>`})}
        </nav>
        <div class="content ${i?"with-map":"no-map"}" id="panel" role="tabpanel">
          ${i?Z`<section class="map-card">
                <header class="map-head">
                  <span class="map-title">${this._mapTitle()}</span>
                  ${this._renderMapButtons("hbtn")}
                </header>
                <div class="map-body">${this._renderMapLayer(!1,!1)}</div>
              </section>`:G}
          <div class="side">
            ${o?Z`<dc-status-card .hass=${this.hass} .device=${this.device} .progress=${this._progress}></dc-status-card>`:G}
            ${t?this._renderSection():ei(this._t("loading"))}
            ${o?Z`<dc-agenda-card .hass=${this.hass} .device=${this.device}></dc-agenda-card>
                  <dc-care-card .hass=${this.hass} .device=${this.device}></dc-care-card>`:G}
          </div>
        </div>
      </div>
    `}};var _n;un.styles=[ci,c`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
        min-width: 0;
        /* Largeur indépendante du contenu (comme avant) ; la mise en page étroite suit [narrow]. */
        container-type: inline-size;
        color: var(--primary-text-color);
      }
      .console {
        flex: 1;
        min-height: 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      /* Onglets de pages, comme les pages de Home Assistant. */
      .page-tabs {
        display: flex;
        flex-shrink: 0;
        gap: 4px;
        padding: 0 12px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid var(--divider-color);
        background: var(--app-header-background-color, var(--primary-background-color));
      }
      .page-tabs button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
        height: 48px;
        padding: 0 16px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--app-header-text-color, var(--secondary-text-color));
        opacity: 0.75;
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }
      .page-tabs button.on {
        opacity: 1;
        color: var(--app-header-text-color, var(--primary-color));
        border-bottom-color: var(--app-header-text-color, var(--primary-color));
      }
      /* Contenu : colonne de cartes à gauche, carte du logement à droite. */
      .content {
        flex: 1;
        min-height: 0;
        display: grid;
        gap: 16px;
        padding: 16px;
        box-sizing: border-box;
      }
      .content.with-map {
        grid-template-columns: minmax(340px, 400px) minmax(0, 1fr);
        grid-template-areas: "side map";
      }
      .content.no-map {
        grid-template-columns: minmax(0, 1fr);
        overflow-y: auto;
      }
      .side {
        grid-area: side;
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-height: 0;
        overflow-y: auto;
        padding-bottom: 8px;
      }
      .no-map .side {
        grid-area: auto;
        overflow: visible;
        width: 100%;
        max-width: 820px;
        justify-self: center;
      }
      .side > * {
        flex-shrink: 0;
        min-width: 0;
      }
      /* Les éléments de grille ne doivent pas imposer la largeur de leur contenu. */
      .side,
      .map-card {
        min-width: 0;
      }
      .map-card {
        grid-area: map;
        position: relative;
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow: hidden;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        box-shadow: var(--ha-card-box-shadow, none);
      }
      .map-head {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 52px;
        padding: 0 8px 0 16px;
        flex-shrink: 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .map-title {
        flex: 1;
        font-size: 16px;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hbtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border: none;
        border-radius: 20px;
        background: transparent;
        color: var(--primary-text-color);
        cursor: pointer;
      }
      .hbtn:hover {
        background: rgba(127, 127, 127, 0.12);
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      }
      .hbtn.native.on,
      .hbtn.tilt.on,
      .hbtn.lock.on {
        color: var(--primary-color);
        background: rgba(3, 169, 244, 0.14);
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      }
      .map-body {
        position: relative;
        flex: 1;
        min-height: 0;
      }
      /* Vue étroite (téléphone, tablette avec barre latérale, fenêtre) : une colonne qui défile, la carte d'abord. */
      :host([narrow]) .page-tabs {
        padding: 0 4px;
      }
      :host([narrow]) .page-tabs button {
        padding: 0 12px;
      }
      :host([narrow]) .content.with-map {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "map" "side";
        overflow-y: auto;
        align-content: start;
        padding: 8px;
        gap: 8px;
      }
      :host([narrow]) .content.no-map {
        padding: 8px;
      }
      :host([narrow]) .with-map .map-card {
        height: 55vh;
        min-height: 300px;
      }
      :host([narrow]) .side {
        overflow: visible;
        gap: 8px;
      }
    `],o([ft()],un.prototype,"_narrow",void 0),un=o([_t("dc-console-view")],un);let mn=_n=class extends pt{constructor(){super(...arguments),this.heading="",this._onKey=t=>{if("Escape"!==t.key||t.defaultPrevented)return;const e=document.activeElement;!t.composedPath().includes(this)&&e&&e!==document.body||this._requestClose()},this._onDevicesChanged=async()=>{const t=this.hass,e=this.device?.entry_id;if(!t||!e)return;const i=(await zt(t,()=>this.isConnected))?.find(t=>t.entry_id===e);i&&this.isConnected&&this.device?.entry_id===e&&(this.device=i)},this._focusFirst=()=>this.renderRoot.querySelector(".close")?.focus(),this._focusLast=()=>{const t=this.renderRoot.querySelector(".dialog"),e=t?(t=>{const e=[],i=t=>{for(const o of Array.from(t.children))o.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')&&o.tabIndex>=0&&!o.disabled&&o.getClientRects().length&&e.push(o),o.shadowRoot&&i(o.shadowRoot),i(o)};return i(t),e})(t).filter(t=>!t.classList.contains("sentinel")):[];(e[e.length-1]??this.renderRoot.querySelector(".close"))?.focus()}}confirmClose(){const t=this.renderRoot.querySelector("dc-console-view");return!t||t.confirmLeave()}_requestClose(){this.confirmClose()&&this.close()}connectedCallback(){super.connectedCallback(),this.opener??=ki(),window.addEventListener("keydown",this._onKey),this.addEventListener(Et,this._onDevicesChanged),0===_n._open++&&(document.documentElement.style.overflow="hidden")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.removeEventListener(Et,this._onDevicesChanged),window.clearInterval(this._follow),this._follow=void 0,0===--_n._open&&(document.documentElement.style.overflow="")}followHass(){void 0===this._follow&&(this._follow=window.setInterval(()=>{const t=document.querySelector("home-assistant")?.hass;t&&t!==this.hass&&(this.hass=t)},1e3))}close(){this.isConnected&&(window.clearInterval(this._follow),this._follow=void 0,this.remove(),this.dispatchEvent(new Event("closed")),this.opener?.focus(),this.opener=void 0)}firstUpdated(){this.renderRoot.querySelector(".close")?.focus()}render(){return Z`
      <div class="backdrop" @click=${()=>this._requestClose()}></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-label=${this.heading}>
        <span class="sentinel" tabindex="0" @focus=${this._focusLast}></span>
        <div class="head">
          <button class="close" title=${Lt(this.hass,"close")} aria-label=${Lt(this.hass,"close")} @click=${()=>this._requestClose()}>
            ${Qe(Se)}
          </button>
          <div class="title">${this.heading}</div>
        </div>
        <dc-console-view .hass=${this.hass} .device=${this.device}></dc-console-view>
        <span class="sentinel" tabindex="0" @focus=${this._focusFirst}></span>
      </div>
    `}};mn._open=0,mn.styles=c`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: var(--mdc-dialog-scrim-color, rgba(0, 0, 0, 0.5));
    }
    .dialog {
      position: relative;
      display: flex;
      flex-direction: column;
      width: min(1100px, calc(100vw - 48px));
      height: min(820px, calc(100vh - 48px));
      border-radius: var(--ha-dialog-border-radius, 24px);
      overflow: hidden;
      /* Surface opaque des boîtes de dialogue HA (les cartes peuvent être translucides). */
      background: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--primary-background-color, #fff)));
      --card-background-color: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--primary-background-color, #fff)));
      color: var(--primary-text-color);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-bottom: 1px solid var(--divider-color);
      flex-shrink: 0;
    }
    .title {
      font-size: 18px;
      font-weight: 500;
    }
    .close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 20px;
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .sentinel {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      opacity: 0;
    }
    dc-console-view {
      flex: 1;
      min-height: 0;
    }
    /* Téléphone : plein écran. */
    @media (max-width: 600px) {
      .dialog {
        width: 100vw;
        height: 100dvh;
        border-radius: 0;
        /* iPhone : ni sous l'encoche, ni sous la barre d'accueil. */
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
        box-sizing: border-box;
      }
    }
  `,o([bt({attribute:!1})],mn.prototype,"hass",void 0),o([bt({attribute:!1})],mn.prototype,"device",void 0),o([bt()],mn.prototype,"heading",void 0),mn=_n=o([_t("dc-popup")],mn);const gn=[{id:"start_pause",label:"start"},{id:"stop",label:"stop"},{id:"dock",label:"dock"},{id:"locate",label:"locate_sound"}];let bn=class extends pt{constructor(){super(...arguments),this._list=new Ys(this),this._labels=t=>({entry_id:this._t("editor_device"),selector:this._t("editor_selector"),name:this._t("editor_name"),buttons:this._t("editor_buttons")}[t.name]??t.name)}get _devices(){return this._list.devices}setConfig(t){this._config=t}willUpdate(){this._list.ensure(this.hass)}_t(t){return Lt(this.hass,t)}_schema(){const t=`${this._devices.map(t=>`${t.entry_id}:${t.name}`).join(",")}|${this.hass?.language}|`;return this._schemaCache?.key!==t&&(this._schemaCache={key:t,schema:this._buildSchema()}),this._schemaCache.schema}_buildSchema(){return[...this._devices.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:this._devices.map(t=>({value:t.entry_id,label:t.name}))}}},{name:"selector",selector:{boolean:{}}}]:[],{name:"name",selector:{text:{}}},{name:"buttons",selector:{select:{multiple:!0,mode:"list",options:gn.map(t=>({value:t.id,label:this._t(t.label)}))}}}]}_changed(t){const e={...t.detail.value};e.entry_id||delete e.entry_id,e.name||delete e.name,!1!==e.selector&&delete e.selector,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config&&Mt(this,this.hass)?Z`<ha-form
      .hass=${this.hass}
      .data=${{buttons:["start_pause","stop","dock","locate"],selector:!0,...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      @value-changed=${this._changed}
    ></ha-form>`:G}};o([bt({attribute:!1})],bn.prototype,"hass",void 0),o([ft()],bn.prototype,"_config",void 0),bn=o([_t("dreame-control-tile-card-editor")],bn);let fn=class extends pt{constructor(){super(...arguments),this._list=new ye(this,()=>this._config?.entry_id),this._choice=new ue("tile",()=>this.requestUpdate()),this._sending=!1}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this.isConnected||(!this._popup||this._popup.confirmClose()?(this._popup?.close(),this._popup=void 0):this._popup.followHass())})}setConfig(t){if(!t)throw new Error("Invalid configuration");this._config=t,this._choice.load(t.entry_id,!1!==t.selector)}static getStubConfig(){return{buttons:["start_pause","stop","dock","locate"]}}static getConfigElement(){return document.createElement("dreame-control-tile-card-editor")}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:4,min_rows:2}}willUpdate(t){t.has("hass")&&this._popup?.isConnected&&(this._popup.hass=this.hass)}get _devices(){return this._list.devices}get _device(){return this._choice.pick(this._devices??[])}_t(t){return Lt(this.hass,t)}_open(){const t=this._device;if(this._popup?.isConnected)return;if(!this.hass||!t)return;const e=this.renderRoot.querySelector("button.badge")??void 0,i=((t,e,i,o)=>{const s=[...document.body.querySelectorAll("dc-popup")].find(t=>t.device?.entry_id===e.entry_id);if(s)return s.hass=t,o&&!s.opener?.isConnected&&(s.opener=o),s;const r=document.createElement("dc-popup");return r.opener=o??ki(),r.hass=t,r.device=e,r.heading=i,document.body.append(r),r})(this.hass,t,this._config?.name||t.name,e);i.addEventListener("closed",()=>{this._popup===i&&(this._popup=void 0)}),this._popup=i}_press(t,e,i){t.stopPropagation(),this._sending=!0,window.setTimeout(()=>this._sending=!1,1500),this.hass?.callService("vacuum",e,{entity_id:i}).catch(()=>{})}_renderName(t){const e=this._devices??[],i=this._config?.name&&e.length<2?this._config.name:t.name;if(!1===this._config?.selector||e.length<2)return Z`<div class="name">${i}</div>`;const o=t=>t.stopPropagation();return Z`<label class="name pick" @click=${o} @pointerdown=${o}>
      <span>${i}</span>${Qe(Ce,18)}
      <select
        aria-label=${this._t("device")}
        @change=${t=>this._choice.choose(t.target.value)}
      >
        ${e.map(e=>Z`<option value=${e.entry_id} ?selected=${e===t}>${e.name}</option>`)}
      </select>
    </label>`}_status(t,e){const i=t.attributes,o=[this.hass?.formatEntityState?.(t)??t.state];if("cleaning"===t.state){const t=e.entities.sensor?.current_room,s=t?this.hass?.states[t]?.state:void 0;s&&!["unknown","unavailable","none"].includes(s)&&o.push(s),i.cleaned_area&&o.push(`${i.cleaned_area} m²`)}return null!=i.battery_level&&o.push(`${i.charging||"charging"===i.status?"⚡ ":""}${i.battery_level} %`),o.join(" · ")}render(){const t=this._device,e=Ut(this.hass,t),i=Mt(this,this.hass);if(!this._devices||!i)return Z`<ha-card>${ei(this._t("loading"))}</ha-card>`;if(!e)return Z`<ha-card class="empty">${this._t(this._devices.length&&!t?"device_not_found":"no_device")}</ha-card>`;const o="cleaning"===e.state,s="error"===e.state,r=si(e),a={start_pause:{service:r.main.service,icon:r.main.icon,label:r.main.label,state:{visible:!0,enabled:r.main.enabled}},stop:{service:"stop",icon:Ye,label:"stop",state:r.stop},dock:{service:"return_to_base",icon:De,label:"dock",state:r.dock},locate:{service:"locate",icon:Re,label:"locate_sound",state:r.locate}},n=(this._config?.buttons??["start_pause","stop","dock","locate"]).filter(t=>a[t]?.state.visible);return Z`
      <ha-card @click=${this._open} class=${o?"active":s?"error":""}>
        <div class="head">
          <!-- Ouverture au clavier : un vrai bouton (la tuile contient d'autres boutons et une
               liste ; elle ne peut pas être elle-même un bouton). -->
          <button class="badge" aria-label=${this._config?.name||t.name} aria-haspopup="dialog">
            ${Qe(Be,22)}
          </button>
          <div class="text">
            ${this._renderName(t)}
            <div class="state">${this._status(e,t)}</div>
          </div>
        </div>
        ${n.length?Z`<div class="buttons">
              ${n.map(t=>{const i=a[t];return Z`<button
                  title=${this._t(i.label)}
                  ?disabled=${!i.state.enabled||this._sending}
                  @click=${t=>this._press(t,i.service,e.entity_id)}
                >
                  ${Qe(i.icon,20)}
                </button>`})}
            </div>`:G}
      </ha-card>
    `}};fn.styles=c`
    ${ii}
    .badge:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    ha-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
      height: 100%;
      box-sizing: border-box;
      cursor: pointer;
    }
    .empty {
      cursor: default;
      color: var(--secondary-text-color);
    }
    .head {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge {
      border: none;
      padding: 0;
      cursor: pointer;
      font: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      flex-shrink: 0;
      color: var(--secondary-text-color);
      background: rgba(127, 127, 127, 0.18);
      background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
    }
    .active .badge {
      color: var(--primary-color);
      background: rgba(3, 169, 244, 0.2);
      background: color-mix(in srgb, var(--primary-color) 20%, transparent);
    }
    .error .badge {
      color: var(--error-color, #db4437);
      background: rgba(219, 68, 55, 0.2);
      background: color-mix(in srgb, var(--error-color, #db4437) 20%, transparent);
    }
    .text {
      min-width: 0;
    }
    .name {
      font-weight: 500;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pick {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      max-width: 100%;
      cursor: pointer;
    }
    .pick span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pick select {
      position: absolute;
      inset: 0;
      width: 100%;
      opacity: 0;
      cursor: pointer;
    }
    .state {
      font-size: 12px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .buttons {
      display: flex;
      gap: 8px;
    }
    .buttons button[disabled] {
      opacity: 0.38;
      cursor: default;
    }
    .buttons button {
      flex: 1;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: var(--ha-card-features-border-radius, 12px);
      background: rgba(127, 127, 127, 0.11);
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .buttons button:hover {
      background: rgba(127, 127, 127, 0.18);
      background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    }
  `,o([bt({attribute:!1})],fn.prototype,"hass",void 0),o([ft()],fn.prototype,"_config",void 0),o([ft()],fn.prototype,"_sending",void 0),fn=o([_t("dreame-control-tile-card")],fn);const vn="dreame_control.panel.device";let yn=class extends pt{constructor(){super(...arguments),this.narrow=!1,this._list=new ye(this)}get _devices(){return this._list.devices}willUpdate(){const t=this._devices;if(!t||t.some(t=>t.entry_id===this._current))return;const e=localStorage.getItem(vn);this._current=t.find(t=>t.entry_id===e)?.entry_id??t[0]?.entry_id}_select(t){const e=t.target,i=this.renderRoot.querySelector("dc-console-view");!i||i.confirmLeave()?(this._current=e.value,localStorage.setItem(vn,this._current)):e.value=this._current??""}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._current);return Z`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${e?.name??Lt(this.hass,"title")}</div>
        ${t.length>1?Z`<select aria-label=${Lt(this.hass,"device")} @change=${this._select}>
              ${t.map(t=>Z`<option value=${t.entry_id} ?selected=${t.entry_id===this._current}>${t.name}</option>`)}
            </select>`:G}
      </div>
      <div class="content">
        ${this._devices&&Mt(this,this.hass)?e?Z`<dc-console-view .hass=${this.hass} .device=${e}></dc-console-view>`:Z`<div class="message">${Lt(this.hass,"no_device")}</div>`:ei(Lt(this.hass,"loading"))}
      </div>
    `}};yn.styles=c`
    ${ii}
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
      flex-shrink: 0;
    }
    .title {
      flex: 1;
      font-size: 20px;
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-left: 4px;
    }
    select {
      font: inherit;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      background: transparent;
      color: inherit;
    }
    /* Liste ouverte : couleurs de la carte (en-tête coloré → blanc sur blanc sinon). */
    select option {
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
    }
    .content {
      flex: 1;
      min-height: 0;
      display: flex;
    }
    .message {
      margin: auto;
      padding: 24px;
      color: var(--secondary-text-color);
    }
    dc-console-view {
      flex: 1;
      min-width: 0;
    }
  `,o([bt({attribute:!1})],yn.prototype,"hass",void 0),o([bt({type:Boolean,reflect:!0})],yn.prototype,"narrow",void 0),o([ft()],yn.prototype,"_current",void 0),yn=o([_t("dreame-control-panel")],yn),(()=>{const t=window;t.customCards??=[];const e=[{type:"dreame-control-card",name:Lt(void 0,"card_name"),description:Lt(void 0,"card_description")},{type:"dreame-control-tile-card",name:Lt(void 0,"tile_card_name"),description:Lt(void 0,"tile_card_description")}];for(const i of e)t.customCards.some(t=>t.type===i.type)||t.customCards.push({...i,preview:!1})})();export{Rt as $,Te as A,es as B,fi as C,Ze as D,di as E,Ke as F,vi as G,Ie as H,We as I,de as J,Ut as K,Ms as L,he as M,Ii as N,Wt as O,Ur as P,pa as Q,Xa as R,pe as S,G as T,Zo as U,qo as V,Wo as W,Mo as X,So as Y,Kt as Z,o as _,Ao as a,kr as a$,Yt as a0,Gt as a1,Jt as a2,Qt as a3,Yo as a4,ls as a5,ds as a6,ns as a7,te as a8,qt as a9,Ir as aA,Br as aB,Zr as aC,ya as aD,Or as aE,jr as aF,Pr as aG,fr as aH,br as aI,ps as aJ,us as aK,vs as aL,ys as aM,jt as aN,qr as aO,ea as aP,Gr as aQ,ia as aR,ba as aS,Vr as aT,ma as aU,wa as aV,fa as aW,Sr as aX,Mr as aY,Fe as aZ,Pe as a_,os as aa,Go as ab,Ee as ac,ie as ad,Jo as ae,Qo as af,Qa as ag,tn as ah,Bo as ai,rn as aj,sn as ak,on as al,an as am,nn as an,ln as ao,Ba as ap,Za as aq,Ss as ar,ts as as,He as at,Xe as au,pr as av,$s as aw,Se as ax,Rr as ay,Fr as az,bt as b,Cr as b0,Ns as b1,Xo as b2,qe as b3,Kr as b4,Jr as b5,Tt as b6,ua as b7,Et as b8,Wr as b9,na as ba,Xt as bb,is as bc,ae as bd,Oa as be,Ia as bf,qa as bg,Pt as bh,Ts as bi,Hs as bj,Wa as bk,zs as bl,Ua as bm,Fa as bn,ss as bo,pt as c,yi as d,vt as e,mi as f,Nt as g,ce as h,c as i,pi as j,It as k,Lt as l,Z as m,Lo as n,bi as o,gi as p,Qe as q,ft as r,Ko as s,_t as t,Vt as u,ze as v,Le as w,Ge as x,je as y,Ne as z};
