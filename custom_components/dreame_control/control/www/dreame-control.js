const t=/^(dc-|dreame-control-)/,e=window.customElements,o=e.define.bind(e);function i(t,e,o,i){var s,r=arguments.length,a=r<3?e:null===i?i=Object.getOwnPropertyDescriptor(e,o):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(t,e,o,i);else for(var n=t.length-1;n>=0;n--)(s=t[n])&&(a=(r<3?s(a):r>3?s(e,o,a):s(e,o))||a);return r>3&&a&&Object.defineProperty(e,o,a),a}e.define=(i,s,r)=>{t.test(i)&&e.get(i)||o(i,s,r)},"function"==typeof SuppressedError&&SuppressedError;
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const s=globalThis,r=s.ShadowRoot&&(void 0===s.ShadyCSS||s.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,a=Symbol(),n=new WeakMap;let l=class{constructor(t,e,o){if(this._$cssResult$=!0,o!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(r&&void 0===t){const o=void 0!==e&&1===e.length;o&&(t=n.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),o&&n.set(e,t))}return t}toString(){return this.cssText}};const c=(t,...e)=>{const o=1===t.length?t[0]:e.reduce((e,o,i)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+t[i+1],t[0]);return new l(o,t,a)},d=r?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const o of t.cssRules)e+=o.cssText;return(t=>new l("string"==typeof t?t:t+"",void 0,a))(e)})(t):t,{is:h,defineProperty:p,getOwnPropertyDescriptor:u,getOwnPropertyNames:m,getOwnPropertySymbols:_,getPrototypeOf:g}=Object,b=globalThis,f=b.trustedTypes,v=f?f.emptyScript:"",y=b.reactiveElementPolyfillSupport,w=(t,e)=>t,x={toAttribute(t,e){switch(e){case Boolean:t=t?v:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let o=t;switch(e){case Boolean:o=null!==t;break;case Number:o=null===t?null:Number(t);break;case Object:case Array:try{o=JSON.parse(t)}catch(t){o=null}}return o}},$=(t,e)=>!h(t,e),k={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:$};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Symbol.metadata??=Symbol("metadata"),b.litPropertyMetadata??=new WeakMap;let C=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=k){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const o=Symbol(),i=this.getPropertyDescriptor(t,o,e);void 0!==i&&p(this.prototype,t,i)}}static getPropertyDescriptor(t,e,o){const{get:i,set:s}=u(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:i,set(e){const r=i?.call(this);s?.call(this,e),this.requestUpdate(t,r,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??k}static _$Ei(){if(this.hasOwnProperty(w("elementProperties")))return;const t=g(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(w("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(w("properties"))){const t=this.properties,e=[...m(t),..._(t)];for(const o of e)this.createProperty(o,t[o])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,o]of e)this.elementProperties.set(t,o)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const o=this._$Eu(t,e);void 0!==o&&this._$Eh.set(o,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const o=new Set(t.flat(1/0).reverse());for(const t of o)e.unshift(d(t))}else void 0!==t&&e.push(d(t));return e}static _$Eu(t,e){const o=e.attribute;return!1===o?void 0:"string"==typeof o?o:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const o of e.keys())this.hasOwnProperty(o)&&(t.set(o,this[o]),delete this[o]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,e)=>{if(r)t.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const o of e){const e=document.createElement("style"),i=s.litNonce;void 0!==i&&e.setAttribute("nonce",i),e.textContent=o.cssText,t.appendChild(e)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,o){this._$AK(t,o)}_$ET(t,e){const o=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,o);if(void 0!==i&&!0===o.reflect){const s=(void 0!==o.converter?.toAttribute?o.converter:x).toAttribute(e,o.type);this._$Em=t,null==s?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(t,e){const o=this.constructor,i=o._$Eh.get(t);if(void 0!==i&&this._$Em!==i){const t=o.getPropertyOptions(i),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:x;this._$Em=i;const r=s.fromAttribute(e,t.type);this[i]=r??this._$Ej?.get(i)??r,this._$Em=null}}requestUpdate(t,e,o,i=!1,s){if(void 0!==t){const r=this.constructor;if(!1===i&&(s=this[t]),o??=r.getPropertyOptions(t),!((o.hasChanged??$)(s,e)||o.useDefault&&o.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,o))))return;this.C(t,e,o)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:o,reflect:i,wrapped:s},r){o&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==s||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||o||(e=void 0),this._$AL.set(t,e)),!0===i&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,o]of t){const{wrapped:t}=o,i=this[e];!0!==t||this._$AL.has(e)||void 0===i||this.C(e,void 0,o,i)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[w("elementProperties")]=new Map,C[w("finalized")]=new Map,y?.({ReactiveElement:C}),(b.reactiveElementVersions??=[]).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const A=globalThis,M=t=>t,S=A.trustedTypes,z=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,L="$lit$",T=`lit$${Math.random().toFixed(9).slice(2)}$`,H="?"+T,E=`<${H}>`,D=document,N=()=>D.createComment(""),R=t=>null===t||"object"!=typeof t&&"function"!=typeof t,V=Array.isArray,P="[ \t\n\f\r]",I=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,O=/-->/g,j=/>/g,U=RegExp(`>|${P}(?:([^\\s"'>=/]+)(${P}*=${P}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),F=/'/g,W=/"/g,q=/^(?:script|style|textarea|title)$/i,Z=t=>(e,...o)=>({_$litType$:t,strings:e,values:o}),B=Z(1),K=Z(2),G=Symbol.for("lit-noChange"),Y=Symbol.for("lit-nothing"),X=new WeakMap,J=D.createTreeWalker(D,129);function Q(t,e){if(!V(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==z?z.createHTML(e):e}const tt=(t,e)=>{const o=t.length-1,i=[];let s,r=2===e?"<svg>":3===e?"<math>":"",a=I;for(let e=0;e<o;e++){const o=t[e];let n,l,c=-1,d=0;for(;d<o.length&&(a.lastIndex=d,l=a.exec(o),null!==l);)d=a.lastIndex,a===I?"!--"===l[1]?a=O:void 0!==l[1]?a=j:void 0!==l[2]?(q.test(l[2])&&(s=RegExp("</"+l[2],"g")),a=U):void 0!==l[3]&&(a=U):a===U?">"===l[0]?(a=s??I,c=-1):void 0===l[1]?c=-2:(c=a.lastIndex-l[2].length,n=l[1],a=void 0===l[3]?U:'"'===l[3]?W:F):a===W||a===F?a=U:a===O||a===j?a=I:(a=U,s=void 0);const h=a===U&&t[e+1].startsWith("/>")?" ":"";r+=a===I?o+E:c>=0?(i.push(n),o.slice(0,c)+L+o.slice(c)+T+h):o+T+(-2===c?e:h)}return[Q(t,r+(t[o]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),i]};class et{constructor({strings:t,_$litType$:e},o){let i;this.parts=[];let s=0,r=0;const a=t.length-1,n=this.parts,[l,c]=tt(t,e);if(this.el=et.createElement(l,o),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(i=J.nextNode())&&n.length<a;){if(1===i.nodeType){if(i.hasAttributes())for(const t of i.getAttributeNames())if(t.endsWith(L)){const e=c[r++],o=i.getAttribute(t).split(T),a=/([.?@])?(.*)/.exec(e);n.push({type:1,index:s,name:a[2],strings:o,ctor:"."===a[1]?at:"?"===a[1]?nt:"@"===a[1]?lt:rt}),i.removeAttribute(t)}else t.startsWith(T)&&(n.push({type:6,index:s}),i.removeAttribute(t));if(q.test(i.tagName)){const t=i.textContent.split(T),e=t.length-1;if(e>0){i.textContent=S?S.emptyScript:"";for(let o=0;o<e;o++)i.append(t[o],N()),J.nextNode(),n.push({type:2,index:++s});i.append(t[e],N())}}}else if(8===i.nodeType)if(i.data===H)n.push({type:2,index:s});else{let t=-1;for(;-1!==(t=i.data.indexOf(T,t+1));)n.push({type:7,index:s}),t+=T.length-1}s++}}static createElement(t,e){const o=D.createElement("template");return o.innerHTML=t,o}}function ot(t,e,o=t,i){if(e===G)return e;let s=void 0!==i?o._$Co?.[i]:o._$Cl;const r=R(e)?void 0:e._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),void 0===r?s=void 0:(s=new r(t),s._$AT(t,o,i)),void 0!==i?(o._$Co??=[])[i]=s:o._$Cl=s),void 0!==s&&(e=ot(t,s._$AS(t,e.values),s,i)),e}let it=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:o}=this._$AD,i=(t?.creationScope??D).importNode(e,!0);J.currentNode=i;let s=J.nextNode(),r=0,a=0,n=o[0];for(;void 0!==n;){if(r===n.index){let e;2===n.type?e=new st(s,s.nextSibling,this,t):1===n.type?e=new n.ctor(s,n.name,n.strings,this,t):6===n.type&&(e=new ct(s,this,t)),this._$AV.push(e),n=o[++a]}r!==n?.index&&(s=J.nextNode(),r++)}return J.currentNode=D,i}p(t){let e=0;for(const o of this._$AV)void 0!==o&&(void 0!==o.strings?(o._$AI(t,o,e),e+=o.strings.length-2):o._$AI(t[e])),e++}};class st{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,o,i){this.type=2,this._$AH=Y,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=o,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ot(this,t,e),R(t)?t===Y||null==t||""===t?(this._$AH!==Y&&this._$AR(),this._$AH=Y):t!==this._$AH&&t!==G&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>V(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==Y&&R(this._$AH)?this._$AA.nextSibling.data=t:this.T(D.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:o}=t,i="number"==typeof o?this._$AC(t):(void 0===o.el&&(o.el=et.createElement(Q(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===i)this._$AH.p(e);else{const t=new it(i,this),o=t.u(this.options);t.p(e),this.T(o),this._$AH=t}}_$AC(t){let e=X.get(t.strings);return void 0===e&&X.set(t.strings,e=new et(t)),e}k(t){V(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let o,i=0;for(const s of t)i===e.length?e.push(o=new st(this.O(N()),this.O(N()),this,this.options)):o=e[i],o._$AI(s),i++;i<e.length&&(this._$AR(o&&o._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=M(t).nextSibling;M(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class rt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,o,i,s){this.type=1,this._$AH=Y,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=s,o.length>2||""!==o[0]||""!==o[1]?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=Y}_$AI(t,e=this,o,i){const s=this.strings;let r=!1;if(void 0===s)t=ot(this,t,e,0),r=!R(t)||t!==this._$AH&&t!==G,r&&(this._$AH=t);else{const i=t;let a,n;for(t=s[0],a=0;a<s.length-1;a++)n=ot(this,i[o+a],e,a),n===G&&(n=this._$AH[a]),r||=!R(n)||n!==this._$AH[a],n===Y?t=Y:t!==Y&&(t+=(n??"")+s[a+1]),this._$AH[a]=n}r&&!i&&this.j(t)}j(t){t===Y?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class at extends rt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===Y?void 0:t}}class nt extends rt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==Y)}}class lt extends rt{constructor(t,e,o,i,s){super(t,e,o,i,s),this.type=5}_$AI(t,e=this){if((t=ot(this,t,e,0)??Y)===G)return;const o=this._$AH,i=t===Y&&o!==Y||t.capture!==o.capture||t.once!==o.once||t.passive!==o.passive,s=t!==Y&&(o===Y||i);i&&this.element.removeEventListener(this.name,this,o),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class ct{constructor(t,e,o){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(t){ot(this,t)}}const dt=A.litHtmlPolyfillSupport;dt?.(et,st),(A.litHtmlVersions??=[]).push("3.3.3");const ht=globalThis;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let pt=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,o)=>{const i=o?.renderBefore??e;let s=i._$litPart$;if(void 0===s){const t=o?.renderBefore??null;i._$litPart$=s=new st(e.insertBefore(N(),t),t,void 0,o??{})}return s._$AI(t),s})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}};pt._$litElement$=!0,pt.finalized=!0,ht.litElementHydrateSupport?.({LitElement:pt});const ut=ht.litElementPolyfillSupport;ut?.({LitElement:pt}),(ht.litElementVersions??=[]).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const mt=t=>(e,o)=>{void 0!==o?o.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},_t={attribute:!0,type:String,converter:x,reflect:!1,hasChanged:$},gt=(t=_t,e,o)=>{const{kind:i,metadata:s}=o;let r=globalThis.litPropertyMetadata.get(s);if(void 0===r&&globalThis.litPropertyMetadata.set(s,r=new Map),"setter"===i&&((t=Object.create(t)).wrapped=!0),r.set(o.name,t),"accessor"===i){const{name:i}=o;return{set(o){const s=e.get.call(this);e.set.call(this,o),this.requestUpdate(i,s,t,!0,o)},init(e){return void 0!==e&&this.C(i,void 0,t,e),e}}}if("setter"===i){const{name:i}=o;return function(o){const s=this[i];e.call(this,o),this.requestUpdate(i,s,t,!0,o)}}throw Error("Unsupported decorator location: "+i)};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function bt(t){return(e,o)=>"object"==typeof o?gt(t,e,o):((t,e,o)=>{const i=e.hasOwnProperty(o);return e.constructor.createProperty(o,t),i?Object.getOwnPropertyDescriptor(e,o):void 0})(t,e,o)}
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
function vt(t,e){return(e,o,i)=>((t,e,o)=>(o.configurable=!0,o.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,o),o))(e,o,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const yt={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",view_3d:"3D view",map_native:"Native map (image from the vacuum integration)",map_tools:"Map tools",tab_load_failed:"This tab could not be loaded (connection lost, or Dreame Control was updated).",loading:"Loading…",update_available:"Dreame Control has been updated.",reload:"Reload",backup_failed_confirm:"The robot could not back up its map ({error}). Apply the change anyway, without a backup?",empty_map:"No map available yet.",map_error:"Unable to load the map.",map_stale:"Map not up to date: retrying",mode_all:"Full clean",mode_rooms:"Rooms",mode_zone:"Zone",mode_named_zones:"Named zones",select_named_zones:"Named cleaning zones of this floor (up to 5):",named_zone_missing:"“{zone}” no longer exists on this floor (renamed or deleted): remove it, or the cleaning will be refused.",add_zone:"Add zone",clean_zones:"Clean {count} zone(s)",zone_hint:"Add a zone, then move and resize it on the map, or tap a named zone, a piece of furniture or a rug",passes:"Passes",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum.",section_clean:"Control",section_edit:"Map & zones",section_schedules:"Schedules",error_prefix:"Error: {error}",error_running:"Not available while the robot is cleaning.",error_already_running:"The switch is already running.",import_zones_no_map:"This backup does not say which map its zones were drawn on: restore them on the current map anyway?",import_done_skipped:"Imported. {count} schedule(s) skipped (already present, edited in Home Assistant, or rooms/zones of another robot).",angled_zones_confirm:"This map has tilted zones: the robot only accepts straight zones from Home Assistant, so saving will straighten them. Continue?",restore_discard_confirm:"Restoring this version discards your unsaved changes. Continue?",restore_zones_confirm:"Replace the robot's current zones and walls with those of this version?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"This schedule cleans rooms of another map: select that map on the robot first.",admin_only_schedules:"Only an administrator can create or edit schedules.",schedule_time:"Start time",schedule_locked_other_map:"Rooms and zones of this schedule belong to another map: only time, days and options can be changed here.",remote_failed:"The robot did not respond to the remote: {error}",remote_label:"Remote control: hold and drag the button, or use the arrow keys (or W A S D)",error_offline:"The robot is offline.",error_busy:"Another map change is in progress, try again in a moment.",error_reloaded:"The integration was reloaded during the change: nothing was sent, try again.",error_refused:"The robot refused the change.",unsaved_confirm:"You have unsaved changes. Leave this tab anyway?",edit_map_changed:"The map changed while you were editing: your unsaved changes were discarded.",error_other_map:"The map changed while you were editing: check it and try again.",floor_not_selected:"The floor shown is not the one selected on the robot: select it on the robot first.",error_other_floor:"This version belongs to another floor: select that floor on the robot first.",error_recovery_gone:"The robot replaced this version with the new backup: choose another one.",error_recovery_changed:"The robot's list of versions has changed since it was displayed: check the list again, then retry.",error_not_found:"Not found (robot, map or version)",error_duplicate_name:"Zone name already used (here or on another floor)",error_map_unavailable:"The robot's map is not loaded yet: try again in a moment",error_invalid_format:"Incomplete or invalid request",error_failed:"The action failed",error_partial:"Only part of the change was applied",error_backup_failed:"The robot could not back up its map",admin_only:"Only an administrator can change this.",admin_only_settings:"Notifications, backups and the switch from Dreame Vacuum are reserved for administrators.",restore_without_backup_confirm:"Backing up the map before restoring failed ({error}). Restore anyway, without a backup?",migration_resume:"The switch from Dreame Vacuum was interrupted. Finish it now ({count} entities to rename)?",hist_shortcut:"Shortcut",hist_summon_clean:"Summoned clean",import_zones_other_robot:"Zones and walls come from another robot: they cannot be imported here.",import_zones_other_map:"Zones and walls were drawn on another map: select that map first.",import_partial:"Import stopped after {done} of {total} schedule(s): {error}",import_skipped:"{count} schedule(s) of the file cannot be read and will be skipped.",saved:"Saved. The map updates within a few seconds.",saved_unconfirmed:"Sent. The robot has not confirmed it yet: the map will show it once it does.",saved_partial:"Zones and walls were saved, but not everything else: {error}",restored:"Restored. The map updates within a few seconds.",room_sent:"Sent to the robot. The map updates within a few seconds.",tool_no_go:"No-go",tool_no_mop:"No-mop",tool_wall:"Walls",tool_rooms:"Rooms",add_no_go:"No-go zone",add_no_mop:"No-mop zone",add_wall:"Wall",restrictions_count:"{count} on the map",save:"Save",discard:"Discard changes",history:"History",history_title:"Previous versions (saved before each change)",history_counts:"{no_go} no-go · {no_mop} no-mop · {walls} walls",history_empty:"No previous version yet.",restore:"Restore",rooms_hint:"Tap one room to rename or split it, two adjacent rooms to merge them.",rename:"Rename",split:"Split",merge:"Merge",split_hint:"Place the dashed line across the room where it must be split.",merge_hint:"Merge {rooms} into one room?",apply:"Apply",cancel:"Cancel",order_title:"Cleaning order",order_set:"Set the order",order_hint:"Tap the rooms in the order you want. Rooms you skip follow, in their current order.",order_none:"No order set: the robot chooses.",order_saved:"Order sent to the robot.",rooms_safety:"The robot keeps previous copies of its map (recovery maps) to undo a change.",every_day:"Every day",zones_count:"{count} zone(s)",run_now:"Run now",edit:"Edit",delete:"Delete",no_schedule:"No schedule yet.",new_schedule:"New schedule",schedule_name:"Name (optional)",what:"What",rooms_selected:"{count} room(s) selected on the map",unchanged:"Unchanged",delete_schedule_confirm:"Delete this schedule?",schedule_started:"Schedule started.",schedule_started_wait:"Schedule started: it waits until the house is empty (up to {hours} h) before cleaning.",section_settings:"Settings",section_maintenance:"Care",section_history:"History",back_to_live:"Live",group_dnd:"Do not disturb",group_station:"Station",group_carpet:"Carpets",group_cleaning:"Cleaning",group_sound:"Sound",group_map:"Map",group_security:"Security & lights",group_other:"Other",confirm_action:"Run “{action}”?",consumables:"Consumables",hours_left:"{hours} h left",reset:"Reset",confirm_reset:"Reset “{name}” after replacing it?",statistics:"Statistics",total_area:"Total area",total_time:"Total time",total_count:"Cleanings",first_clean:"First cleaning",today:"Today",yesterday:"Yesterday",hist_week:"Last 7 days",hist_count_one:"clean",hist_count:"cleans",hist_cancelled:"cancelled start",hist_show_cancelled:"Show cancelled starts ({count})",hist_hide_cancelled:"Hide cancelled starts",hist_started_by:"Started by {who}",hist_started_robot:"Started outside Home Assistant (robot or Dreame app)",hist_stopped_by:"stopped by {who}",hist_stopped_robot:"stopped by the robot or outside Home Assistant",hist_script:"the script {name}",hist_a_script:"a script",hist_automation:"the automation {name}",hist_user_script:"{who} ({name})",hist_someone:"a user",hist_pauses_one:"1 pause",hist_pauses:"{count} pauses",hist_error:"Error: {error}",hist_reason:"Reason given by the robot: {reason}",history_none:"No cleaning recorded yet.",history_tap:"Tap a cleaning to see its map and path.",hist_cleaning:"Full clean",hist_room_cleaning:"Rooms",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Spot",hist_fast_mapping:"Mapping",hist_cruising:"Patrol",completed:"Completed",interrupted:"Interrupted",room_settings:"Room settings",room_settings_off:"Turn on custom room settings to set suction and passes per room.",tool_maps:"Maps",map_n:"Map {n}",map_active:"Active map",use_map:"Use",delete_map_confirm:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost.",delete_map_confirm_schedules:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost. {count} room or zone schedule(s) of this map will never run again: delete or change them afterwards.",recovery_title:"Previous versions kept by the robot — {name}",recovery_edited:"After an edit",recovery_backup:"Backup",recovery_original:"Original",preview:"Preview",restore_map_confirm:"Replace the current map with this version? Zones, walls and rooms of that version come back.",map_restored:"Map restored. It updates within a few seconds.",maps_running:"Map actions are unavailable while the robot is cleaning.",fast_mapping:"New fast mapping",fast_mapping_confirm:"Start a fast mapping? The robot explores the home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",fast_mapping_started:"Fast mapping started.",shortcuts:"Shortcuts",remote_control:"Remote control",remote_hint:"Hold and drag the button: up/down to move, left/right to turn. Release to stop. The robot does not report its position while driven by hand: the map updates again at the next cleaning.",no_photo:"No photo for this obstacle.",obstacle_ignore:"Ignore this obstacle",obstacle_unignore:"Stop ignoring it",obstacle_ignored_auto:"Ignored automatically by the robot",carpets_title:"Carpets",carpet_n:"Carpet {n}",carpet_detected:"detected",carpet_type_label:"Type",carpet_cleaning_label:"Cleaning",carpet_type_5:"Medium pile",carpet_type_6:"Low pile",carpet_type_7:"Carpet",carpet_type_8:"Thin floor mat",carpet_cleaning_0:"Default",carpet_cleaning_1:"Avoid",carpet_cleaning_2:"Adapt",carpet_cleaning_3:"Remove the mop",carpet_cleaning_4:"Adapt without route",carpet_cleaning_5:"Vacuum and mop",carpet_cleaning_6:"Ignore",shortcut_rename_prompt:"New name for “{name}”:",shortcut_delete_confirm:"Delete the shortcut “{name}”?",full_mapping:"New map (full mapping)",full_mapping_confirm:"Start a full mapping? The robot cleans the whole home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",full_mapping_started:"Full mapping started.",router_here:"The Wi-Fi router is here",settings_search:"Search settings",settings_no_match:"No setting matches “{text}”.",obstacle_label:"Detected obstacle",tool_carpet:"Carpets",tool_threshold:"Thresholds",add_carpet:"Carpet",add_threshold:"Threshold",obs_scale:"Scale",obs_thread:"Thread",obs_wire:"Cable",obs_toy:"Toy",obs_shoes:"Shoes",obs_sock:"Sock",obs_pet_waste:"Pet waste",obs_trash_can:"Trash can",obs_fabric:"Fabric",obs_power_strip:"Power strip",obs_stain:"Liquid stain",obs_pet:"Pet",obs_food_bowl:"Food bowl",obs_pet_bed:"Pet bed",obs_other:"Obstacle",how_to_fix:"How to fix",clear_warning:"Clear",recovery_auto:"Automatic copy",temp_map_title:"New map created",temp_map_text:"The mapping is finished. The robot is waiting for your choice: keep this new map (shown below) or go back to the previous one.",temp_map_keep:"Keep the new map",temp_map_discard:"Back to the previous map",temp_map_keep_confirm:"Keep the new map? It replaces the previous map for good (rooms, names, zones and walls must be set again).",temp_map_discard_confirm:"Discard the new map and go back to the previous one?",migration_title:"Replace Dreame Vacuum",migration_text:"“{source}” still controls this robot. Switching removes it and gives its {count} entity IDs that have an equivalent (with names, icons, areas and labels) to Dreame Control: the states, attributes and services of these entities stay available under the same ID (not the dreame_vacuum_* events). Entities without an equivalent disappear with it. The switch also updates the robot's automations that use the current Dreame Control IDs, dreame_vacuum.* actions (replaced with dreame_control.*) or this robot's dreame_vacuum_* events (replaced with dreame_control_*). To change by hand: automations that go through the Dreame Vacuum device (device triggers, conditions or actions), those written in YAML, and scripts and dashboards that use these actions, these events or the current Dreame Control IDs.",migration_automations:"{count} automation(s) use the current Dreame Control IDs or dreame_vacuum* actions and events: the switch will update them.",migration_automations_manual:"{count} automation(s) must be checked and changed by hand (written in YAML, or going through the Dreame Vacuum device, or through a dreame_vacuum* action or event the switch cannot carry over):",migration_automations_unreadable:"The robot's automations could not be read ({error}): the switch will not be able to fix them.",migration_confirm_without_automations:"The robot's automations could not be read: schedules targeting the renamed entities will not be fixed. Switch anyway?",migration_automations_done:"Automations updated: {count} ({failed} failure(s), {manual} to change by hand).",migration_repair_title:"Automations to fix",migration_repair_text:"Some automations still use Dreame Vacuum (dreame_vacuum.* actions) or the entity IDs from before the switch: they no longer work.",migration_repair_run:"Fix the automations",migration_repair_dismiss:"Dismiss",migration_repair_nothing:"Nothing left to fix in the automations.",automation_not_found_yet:"the automation has not appeared in Home Assistant yet",hist_other:"Other ({status})",schedule_time_server:"Home Assistant time ({zone}), not this device's time.",run_advanced_confirm:"Run “{name}” now? Its conditions will be skipped.",import_versions_failed:"Zones restored, but the saved versions could not be imported: {error}",export_angled_confirm:"This map has angled zones: the file will only keep their straight rectangle. Export anyway?",temp_map_admin_only:"Only an administrator can keep or discard this new map.",migration_unmatched:"{count} entity(ies) of Dreame Vacuum have no equivalent and will disappear: automations, scripts or dashboards that use them will stop working.",migration_show:"Show the entities",migration_hide:"Hide the entities",migration_run:"Switch to Dreame Control",migration_confirm:"Remove the Dreame Vacuum integration for this robot and give its entity IDs to Dreame Control? To go back, you would have to add Dreame Vacuum again.",migration_done:"Switch done: {count} entities renamed ({failed} failure(s)). You can now uninstall Dreame Vacuum from HACS / the Marketplace.",robot_name:"Robot vacuum",saved_automation:"Saved as a Home Assistant automation.",advanced_automation:"Custom automation: edit it in Home Assistant",open_in_ha:"Open in the Home Assistant editor",schedules_hint_automations:"These schedules are stored in Home Assistant and available from the Automations menu, under the “Dreame Control” category and label.",presence:"Presence",presence_any:"Always",presence_skip:"Skip if someone is home",presence_wait:"Wait until home is empty",wait_up_to:"Wait at most",not_today:"Skip if already cleaned today",cond_away:"if nobody is home",cond_wait:"waits until home is empty",cond_not_today:"not twice a day",schedule_other_map:"other map: runs only when it is selected",passes_count:"{count} passes",passes_all_rooms:"Several passes: the rooms of the floor shown when saving are cleaned, in their order (a full cleaning cannot be repeated). Save again after changing the rooms.",schedule_rooms_outdated:"rooms changed since: save again",settings_count:"{count} setting(s)",keep_setting:"Don't change",schedule_settings:"Robot settings",schedule_settings_hint:"Applied just before cleaning, as from the Control tab: they then stay on the robot. Those the robot cannot apply at that moment (mop removed…) are skipped, and cleaning still starts.",object_furniture:"Furniture",object_carpet:"Rug",zone_objects:"Zones, furniture and rugs",variant_full:"Full: map and every tab",variant_compact:"Compact: map and main buttons",variant_map:"Map only",editor_device:"Robot",editor_selector:"Robot selector",editor_selector_help:"Pills at the top of the card to switch robot (shown only with several robots). The robot above is the default one.",editor_variant:"Layout",editor_tabs:"Tabs",editor_tabs_help:"Empty = every tab.",editor_height:"Height",editor_height_help:"For example 600px (empty = automatic).",mode_point:"Point",point_hint:"Tap the map where the robot should go.",point_ready:"Move the marker if needed, then choose.",go_here:"Go here",replace_task_confirm:"A cleaning is in progress: replace it with this action?",clean_spot:"Clean around",clean_this_room:"Clean this room",add_to_selection:"Add to selection",room_menu_settings:"Room settings",progress_title:"Progress",progress_remaining:"{area} m² left",hide_room:"Hide this room",hidden_rooms:"Hidden rooms",show_room:"Show {room}",floor_type:"Floor",floor_none:"Not set",floor_wood:"Wood",floor_tile:"Tile",floor_direction:"Board direction",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Room type",activity:"Activity",per_week:"Per week",per_month:"Per month",last_12_weeks:"last 12 weeks",last_12_months:"last 12 months",no_stats:"No statistics yet: Home Assistant builds them over time.",backup_title:"Backup",backup_hint:"Dreame Control data is already included in Home Assistant backups. You can also export it to a file: zones and walls, saved versions, schedules.",export:"Export",import:"Import",export_done:"File exported ({count} schedule(s)).",import_invalid:"This file is not a Dreame Control backup.",category_not_applied:'Schedule saved, but the "Dreame Control" category could not be applied: {error}',import_other_device:"This backup comes from another robot: only its full-clean schedules can be created for this robot; zones, walls and saved versions are not imported.",import_other_robot_rooms:"{count} room or zone schedule(s) of the other robot will not be imported: its room numbers and zones do not match this robot.",device_not_found:"Robot not found. Check the card settings.",import_summary:"Backup of {date} — {device}",import_zones:"Restore zones and walls ({count})",import_automations:"Restore schedules ({count})",import_zones_confirm:"Replace the robot's zones and walls with those of the file? The current ones are saved in the history first.",import_automations_confirm:"Create or update the schedules of the file as Home Assistant automations?",import_done:"Restored.",import_done_history:"Imported, with {count} saved version(s) added to the history.",notifications_title:"Notifications",notify_targets:"Send to:",notify_none:"No notification service: install the Home Assistant app on your phone.",notify_finished:"Cleaning finished (with the map)",notify_error:"Errors (with Resume / Dock buttons)",notify_consumable:"Worn consumables",todo_list:"Add worn parts to",todo_none:"No list",wear_threshold:"Warn at",assist_title:"Voice commands (Assist)",assist_hint:"Examples: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In French: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Wi-Fi coverage",wifi_legend:"Green = excellent, yellow = average, orange = weak, red = poor, grey = not reached.",tool_cleaning_zone:"Cleaning zone",tool_furniture:"Furniture",cleaning_zone_hint:"Named rectangles kept in Home Assistant (the robot does not know them). Tap one in Zone mode to clean it, or start it with its button, a schedule or Assist (“Clean the … zone”).",zone_name:"Zone name",add_cleaning_zone:"Add",zone_name_empty:"Give every zone a name.",zone_name_taken:"Another zone already has this name.",show_zone_name:"Show the name on the map",hide_zone_name:"Hide the name on the map",cleaning_zones_none:"No cleaning zone on this floor.",zone_tools_title:"Zone management",zone_tools_desc:'No-go zones, no-mop zones, virtual walls and named cleaning zones to draw on the map, then "Save".',map_tools_title:"Map management",map_tools_desc:"Rooms (rename, split, merge, hide, order), floors and map versions, background image (to save). The other actions apply right away.",tool_curtain:"Curtains",add_furniture:"Furniture",add_curtain:"Curtain",furniture_type:"Type to add",experimental_hint:"Experimental: not yet tested on a real robot. Move, resize or delete, then save.",experimental_confirm:"Furniture and curtain editing is experimental and not yet tested on a real robot. Send the changes anyway?",fur_single_bed:"Single bed",fur_double_bed:"Double bed",fur_armchair:"Armchair",fur_sofa2:"Two-seat sofa",fur_sofa3:"Three-seat sofa",fur_dining_table:"Dining table",fur_coffee_table:"Coffee table",fur_toilet:"Toilet",fur_pet_bed:"Pet bed",fur_food_bowl:"Food bowl",fur_fridge:"Fridge",fur_washing_machine:"Washing machine",fur_tv_cabinet:"TV cabinet",fur_wardrobe:"Wardrobe",fur_table:"Table",hint_two_fingers:"Use two fingers to move the map",hint_ctrl_wheel:"Ctrl + scroll to zoom the map",locate_robot:"Locate the robot (tap again: whole map)",lock_map:"Lock the map",close:"Close",locate_sound:"Locate (sound)",editor_name:"Name",editor_buttons:"Buttons",tile_card_name:"Dreame Control (tile)",tile_card_description:"Compact tile with buttons; tap it to open the full view.",next_clean:"Next cleaning",last_clean:"Last cleaning",none:"None",all_good:"Maintenance: all good",block_clean:"Cleaning",block_clean_settings:"Cleaning settings",agenda:"Agenda",live_map:"Live map",label_value:"{label}: {value}",device_info_title:"Device",info_model:"Model",info_firmware:"Firmware",info_wifi:"Wi-Fi network",info_signal:"Wi-Fi signal",info_ip:"IP address",info_timezone:"Time zone",info_voice:"Voice language",signal_excellent:"excellent",signal_good:"good",signal_fair:"fair",signal_weak:"weak",hist_blocked:"Rooms not reached: {rooms}",room_n:"Room {n}",block_virtual_wall:"virtual wall",block_door:"closed door",block_threshold:"threshold",block_obstacle:"obstacle",block_carpet:"carpet",block_low_passage:"passage too low",block_step:"step",method_customized:"Customised cleaning",method_cleangenius:"CleanGenius",method_water_stain:"Water stain cleaning",presence_basis_zone:"Based on Home Assistant's Home zone: the people (person entities) at home, placed there by their tracked devices (Home Assistant app, router…). If presence is unknown, no cleaning.",presence_basis_entities:"Based on the entities below: the home is empty when none of them shows a presence (person or tracker at home, sensor detected). An unavailable entity counts as a presence.",presence_custom:"Presence condition changed in Home Assistant: kept as it is. Edit it in the Home Assistant editor, or choose again here.",presence_reset:"Choose the entities here",presence_now_present:"Right now, presence detected: {names}",presence_now_empty:"Right now: nobody, the home is empty",presence_choose:"Use other entities…",presence_add:"Add an entity…",tool_background:"Background image",bg_intro:"A plan of your home shown on the map, for this floor. It is kept in Home Assistant: the robot does not see it.",bg_choose:"Choose an image",bg_replace:"Change image",bg_remove:"Remove image",bg_remove_confirm:"Remove the background image from this floor?",bg_adjust:"Adjust",bg_align_hint:"Drag the centre handle to move the image, pull a corner to resize it. The map can still be moved and zoomed.",bg_opacity:"Opacity",bg_rotation:"Rotation",bg_rotate_left:"Quarter turn left",bg_rotate_right:"Quarter turn right",bg_size:"Size",bg_smaller:"Smaller",bg_larger:"Larger",bg_fit:"Fit to map",bg_added:"Image added: line it up with the map, then save.",bg_saved:"Background image saved.",bg_discard_confirm:"Discard the changes to the background image?",bg_unreadable:"This image cannot be read. Choose a PNG, JPEG, GIF, WebP or SVG image.",bg_too_large:"This image is too large to send. Choose a smaller or lighter image.",ha_schedules:"Home Assistant schedules",ha_schedules_desc:"Native HA automation, more trigger, condition and cleaning options (passes, zones, presence, settings), but HA must be running.",robot_schedules_desc:"Schedule stored in the robot: it runs even when Home Assistant is off, with the basic options (time, rooms, suction, water).",more_in_ha_hint:"Saves the schedule, then opens its editor in Home Assistant. Triggers and conditions added there stay shown here and are kept; other changes (actions…) make it custom, to edit in Home Assistant.",more_settings:"More settings",added_in_ha:"Added in HA: {list}",robot_schedules:"Robot schedules",new_robot_schedule:"New robot schedule",edit_robot_schedule:"Robot schedule",no_robot_schedule:"No schedule stored in the robot.",once:"Once",weekly:"Every week",repeat:"Repeat",robot_schedule_invalid:"invalid for the robot",robot_schedule_off:"off",robot_time_zone:"Robot time (time zone {zone}).",robot_schedule_saved:"Schedule saved in the robot.",robot_schedule_deleted:"Schedule deleted from the robot.",robot_schedule_other_map:"rooms of another map",triggers_title:"Triggers",conditions_title:"Conditions",fixed_time:"At a set time",days:"Days",days_condition_hint:"The days also apply to the other triggers.",no_trigger:"Add at least one trigger.",trigger_kind_time:"Another time",trigger_kind_away:"When everyone leaves",trigger_kind_state:"When an entity changes state",trigger_away_hint:"Based on the same rule as presence (Home zone or the chosen entities).",cond_kind_state:"Entity state",cond_kind_numeric:"Numeric value",cond_kind_time:"Time range",cond_kind_workday:"Workday",cond_kind_calendar:"Calendar free",field_entity:"Entity",field_state:"State",field_operator:"Comparison",field_to:"Changes to",field_for_minutes:"For (min)",field_after_minutes:"After (min)",field_above:"Above",field_below:"Below",field_after:"After",field_before:"Before",no_workday_sensor:"No workday sensor: add the Workday integration in Home Assistant.",no_calendar:"No calendar in Home Assistant.",custom_short:"Custom",minutes_short:"{count} min",desc_triggers:"Triggers: {list}",desc_conditions:"Conditions: {list}",desc_or:"or",desc_and:"and",desc_for:"{text} for {duration}",desc_at:"at {times}",desc_sunrise:"sunrise",desc_sunset:"sunset",desc_trigger_state:"when {entity} changes to {state}",desc_trigger_changes:"when {entity} changes",desc_trigger_above:"when {entity} goes above {value}",desc_trigger_below:"when {entity} goes below {value}",desc_trigger_between:"when {entity} is between {above} and {below}",desc_trigger_away:"when the home becomes empty",desc_trigger_template:"when a template becomes true",desc_trigger_sun:"at {event}",desc_trigger_zone_enter:"when {entity} enters {zone}",desc_trigger_zone_leave:"when {entity} leaves {zone}",desc_trigger_ha_start:"when Home Assistant starts",desc_trigger_ha_stop:"when Home Assistant stops",desc_trigger_other:"trigger “{type}”",desc_cond_state:"if {entity} is {state}",desc_cond_above:"if {entity} > {value}",desc_cond_below:"if {entity} < {value}",desc_cond_between:"if {entity} is between {above} and {below}",desc_cond_time_between:"between {after} and {before}",desc_cond_time_after:"after {time}",desc_cond_time_before:"before {time}",desc_cond_sun_after:"after {event}",desc_cond_sun_before:"before {event}",desc_cond_zone:"if {entity} is in {zone}",desc_cond_template:"if a template is true",desc_cond_not:"unless ({text})",desc_cond_other:"condition “{type}”",desc_cond_workday:"if {entity} says it is a workday",desc_cond_calendar:"if {entity} has no event now",desc_cond_map:"if its map is selected",extra_off:"Disabled in Home Assistant: kept as is, not used.",extra_incomplete:"To complete.",desc_cond_state_not:"if {entity} is not {state}",away_custom_presence:"“When everyone leaves” follows the presence rule, which was changed in Home Assistant: choose the presence again or remove this trigger."},wt={fr:()=>import("./chunks/fr-DTHA5JDC.js").then(t=>t.fr),de:()=>import("./chunks/de-bfjsGPwl.js").then(t=>t.de),es:()=>import("./chunks/es-iTN95znr.js").then(t=>t.es),it:()=>import("./chunks/it-Cuuz2b6K.js").then(t=>t.it),nl:()=>import("./chunks/nl-D2oruMPh.js").then(t=>t.nl)},xt=globalThis.__dreameControlLanguages??={en:yt},$t=new Set,kt=new Map,Ct=t=>(t?.locale?.language||t?.language||"en").split("-")[0],At=t=>{const e=Ct(t);return!wt[e]||e in xt||$t.has(e)},Mt=new WeakSet,St=(t,e)=>At(e)?(Mt.add(t),!0):((t=>{const e=Ct(t);if(At(t))return Promise.resolve();let o=kt.get(e);return o||(o=wt[e]().then(t=>{xt[e]=t}).catch(()=>{$t.add(e)}).finally(()=>kt.delete(e)),kt.set(e,o)),o})(e).then(()=>t.requestUpdate()),Mt.has(t)),zt=(t,e,o)=>{let i=xt[Ct(t)]?.[e]??yt[e];if(o)for(const[t,e]of Object.entries(o))i=i.replace(`{${t}}`,()=>String(e));return i},Lt="dreame_control",Tt=t=>t.callWS({type:`${Lt}/devices`}),Ht=async(t,e)=>{for(;;)try{return await Tt(t)}catch{if(await new Promise(t=>setTimeout(t,1e4)),!e())return}},Et="dc-devices-changed",Dt=(t,e,o)=>!e.length||!!o&&!e.some(t=>t.entry_id===o)||e.some(e=>{const o=jt(e);return!o||!t.states[o]}),Nt=(t,e,o,i)=>t.callWS({type:`${Lt}/local_map/background`,entry_id:e,floor:o,background:i}),Rt=(t,e,o,i)=>t.callWS({type:`${Lt}/local_map/zones`,entry_id:e,floor:o,zones:i}),Vt=async(t,e,o)=>{if(!t.fetchWithAuth)throw new Error("upload unavailable");const i=new FormData;i.append("file",e,"dreame_control_"+o);const s=await t.fetchWithAuth("/api/image/upload",{method:"POST",body:i});if(!s.ok)throw Object.assign(new Error(`HTTP ${s.status}`),{code:413===s.status?"image_too_large":"upload_failed"});return(await s.json()).id},Pt=(t,e)=>t.callWS({type:"image/delete",image_id:e}),It=(t,e,o,i)=>t.callWS({type:`${Lt}/map/history`,entry_id:e,index:o,...i?{ts:i}:{}}),Ot=(t,e,o,i=!1)=>{const s=t.entities[e];if(s)return o&&s[o]?s[o]:i?Object.values(s)[0]:void 0},jt=t=>Ot(t,"vacuum",void 0,!0),Ut=(t,e)=>{const o=e&&jt(e);return o?t?.states[o]:void 0},Ft=t=>{const e=t?.attributes.rooms,o=Object.entries(e??{}),i=t?.attributes.selected_map,s=o.find(([t])=>t===i)?.[1]??(1===o.length?o[0][1]:[]),r={};for(const t of s??[])r[String(t.id)]=t.name;return r},Wt=(t,e,o)=>{const i=t.saved_map_id||t.map_id,s=o?.attributes.selected_map_id;return null!=i&&null!=s&&Number(s)===Number(i)?{...e,...Ft(o)}:e},qt=(t,e)=>{const o=e?.attributes.selected_map_id;return void 0===t||null==o||""===o||Number(o)===t},Zt=(t,e,o)=>t.callService("vacuum",e,{entity_id:o}),Bt=(t,e,o,i={})=>t.callService(Lt,e,{entity_id:o,...i}),Kt=(t,e,o,i)=>t.callWS({type:`${Lt}/restrictions/save`,entry_id:e,...o,...void 0!==i?{map_id:i}:{}}),Gt=(t,e,o,i,s=!1)=>t.callWS({type:`${Lt}/map_objects/save`,entry_id:e,...o,...void 0!==i?{map_id:i}:{},...s?{skip_backup:!0}:{}}),Yt=(t,e)=>t.callWS({type:`${Lt}/history/list`,entry_id:e}),Xt=(t,e,o)=>t.callWS({type:`${Lt}/history/import`,entry_id:e,snapshots:o}),Jt=(t,e,o)=>t.callWS({type:`${Lt}/history/restore`,entry_id:e,snapshot_id:o}),Qt=(t,e,o,i=!1,s)=>t.callWS({type:`${Lt}/rooms/edit`,entry_id:e,...o,...i?{skip_backup:!0}:{},...void 0!==s?{map_id:s}:{}}),te=(t,e,o,i)=>t.callWS({type:`${Lt}/rooms/settings`,entry_id:e,...o,...void 0!==i?{map_id:i}:{}}),ee={offline:"error_offline",busy:"error_busy",reloaded:"error_reloaded",refused:"error_refused",other_map:"error_other_map",other_floor:"error_other_floor",recovery_gone:"error_recovery_gone",recovery_changed:"error_recovery_changed",running:"error_running",already_running:"error_already_running",map_unavailable:"error_map_unavailable",unauthorized:"admin_only"},oe=t=>!1!==t?.user?.is_admin,ie=new Map,se=(t,e)=>{if(!oe(t))return Promise.resolve(void 0);let o=ie.get(e);return o||(o=t.callWS({type:`${Lt}/settings/get`,entry_id:e}).then(t=>t.settings.consumable_threshold).catch(()=>{ie.delete(e)}),ie.set(e,o)),o},re="dc-wear-threshold-changed",ae=t=>{ie.delete(t),"undefined"!=typeof window&&window.dispatchEvent(new CustomEvent(re,{detail:t}))},ne={backup_failed:"error_backup_failed",partial:"error_partial",failed:"error_failed",invalid_format:"error_invalid_format",not_found:"error_not_found",duplicate_name:"error_duplicate_name"},le=t=>{const e=t;return"string"==typeof e?.message?e.message:"string"==typeof e?.body?.message?e.body.message:"string"==typeof e?.error?e.error:"string"==typeof t?t:JSON.stringify(t)},ce=(t,e)=>{const o=t?.code??"",i=ee[o];if(i&&e)return zt(e,i);const s=ne[o];if(s&&e){const i=le(t);return i&&i!==o?`${zt(e,s)} (${i})`:zt(e,s)}return le(t)},de=(t,e)=>t.callWS({type:`${Lt}/maps/list`,entry_id:e}),he=(t,e,o,i,s)=>t.callWS({type:`${Lt}/map/recovery`,entry_id:e,map_id:o,index:i,...s?{name:s}:{}}),pe=(t,e,o)=>t.callWS({type:`${Lt}/maps/action`,entry_id:e,...o});class ue{constructor(t,e){this._kind=t,this._onChange=e}get _key(){return`dreame_control.${this._kind}.robot.${this._default??"default"}`}load(t,e=!0){this._default=t,this._chosen=e?localStorage.getItem(this._key)??void 0:void 0}choose(t){this._chosen=t,localStorage.setItem(this._key,t),this._onChange()}pick(t){return t.find(t=>t.entry_id===this._chosen)??((t,e)=>e?t.find(t=>t.entry_id===e):t[0])(t,this._default)}}let me=!1,_e=null,ge=!1;const be=async()=>{const t=await fetch("/dreame_control_static/dreame-control.js",{cache:"no-cache"});return t.body?.cancel().catch(()=>{}),t.headers.get("etag")},fe=t=>{if(me)return;me=!0,be().then(t=>_e=t).catch(()=>{});const e=async()=>{try{const i=(e=_e,(o=await be())?e?{loaded:e,update:o!==e}:{loaded:o,update:!1}:{loaded:e,update:!1});_e=i.loaded,i.update&&(t=>{if(ge)return;ge=!0;const e=document.createElement("div");e.setAttribute("role","status"),e.style.cssText=["position:fixed","left:50%","bottom:24px","transform:translateX(-50%)","z-index:10000","display:flex","align-items:center","gap:16px","padding:10px 10px 10px 18px","border-radius:12px","font:14px/1.4 var(--paper-font-body1_-_font-family, Roboto, sans-serif)","color:var(--text-primary-color, #fff)","background:var(--secondary-background-color-dark, #323232)","box-shadow:0 4px 16px rgba(0,0,0,.35)"].join(";");const o=document.createElement("span");o.textContent=zt(t,"update_available");const i=document.createElement("button");i.textContent=zt(t,"reload"),i.style.cssText="border:none;border-radius:8px;padding:8px 14px;font:inherit;font-weight:500;cursor:pointer;color:var(--text-primary-color,#fff);background:var(--primary-color,#03a9f4)",i.addEventListener("click",()=>location.reload()),e.append(o,i),document.body.append(e)})(t)}catch{}var e,o};window.setInterval(e,3e5),t.connection.addEventListener("ready",()=>window.setTimeout(e,5e3)),document.addEventListener("visibilitychange",()=>{document.hidden||e()})},ve=15e3;class ye{constructor(t,e){this._host=t,this._wanted=e,this._loading=!1,this._reloadAgain=!1,this._loadedAt=0,this._staleDelay=ve,this._reload=()=>{this._staleDelay=ve,this._loading?this._reloadAgain=!0:this._load()},t.addController(this)}hostConnected(){this._host.addEventListener(Et,this._reload)}hostDisconnected(){this._host.removeEventListener(Et,this._reload),this._conn?.removeEventListener("ready",this._reload),this._conn=void 0}hostUpdate(){const t=this._host.hass;t&&fe(t),t&&this._conn!==t.connection&&(this._conn?.removeEventListener("ready",this._reload),this._conn=t.connection,this._conn.addEventListener("ready",this._reload)),t&&!this._loading&&(!this.devices||Date.now()-this._loadedAt>this._staleDelay&&Dt(t,this.devices,this._wanted?.()))&&this._load()}async _load(){const t=this._host.hass;if(!t)return;this._loading=!0,this._loadedAt=Date.now();const e=await Ht(t,()=>this._host.isConnected);var o;this._loading=!1,this._loadedAt=Date.now(),e&&(this.devices=e,this._staleDelay=(o=this._staleDelay,Dt(t,e,this._wanted?.())?Math.min(6e5,2*o):ve),this._host.requestUpdate()),this._reloadAgain&&this._host.isConnected&&(this._reloadAgain=!1,this._staleDelay=ve,await this._load())}}var we="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",xe="M19.36,2.72L20.78,4.14L15.06,9.85C16.13,11.39 16.28,13.24 15.38,14.44L9.06,8.12C10.26,7.22 12.11,7.37 13.65,8.44L19.36,2.72M5.93,17.57C3.92,15.56 2.69,13.16 2.35,10.92L7.23,8.83L14.67,16.27L12.58,21.15C10.34,20.81 7.94,19.58 5.93,17.57Z",$e="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z",ke="M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z",Ce="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Ae="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",Me="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Se="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",ze="M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",Le="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",Te="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z",He="M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z",Ee="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",De="M20,2H4C2.89,2 2,2.89 2,4V20C2,21.11 2.89,22 4,22H20C21.11,22 22,21.11 22,20V4C22,2.89 21.11,2 20,2M20,20H4V4H20M13,8V10H11V8H9L12,5L15,8M16,15V13H14V11H16V9L19,12M10,13H8V15L5,12L8,9V11H10M15,16L12,19L9,16H11V14H13V16",Ne="M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",Re="M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z",Ve="M18 15V18H15V20H18V23H20V20H23V18H20V15H18M13.3 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V13.3C20.4 13.1 19.7 13 19 13C17.9 13 16.8 13.3 15.9 13.9L14.5 12L11 16.5L8.5 13.5L5 18H13.1C13 18.3 13 18.7 13 19C13 19.7 13.1 20.4 13.3 21Z",Pe="M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z",Ie="M18,15A3,3 0 0,1 21,18A3,3 0 0,1 18,21C16.69,21 15.58,20.17 15.17,19H14V17H15.17C15.58,15.83 16.69,15 18,15M18,17A1,1 0 0,0 17,18A1,1 0 0,0 18,19A1,1 0 0,0 19,18A1,1 0 0,0 18,17M18,8A1.43,1.43 0 0,0 19.43,6.57C19.43,5.78 18.79,5.14 18,5.14C17.21,5.14 16.57,5.78 16.57,6.57A1.43,1.43 0 0,0 18,8M18,2.57A4,4 0 0,1 22,6.57C22,9.56 18,14 18,14C18,14 14,9.56 14,6.57A4,4 0 0,1 18,2.57M8.83,17H10V19H8.83C8.42,20.17 7.31,21 6,21A3,3 0 0,1 3,18C3,16.69 3.83,15.58 5,15.17V14H7V15.17C7.85,15.47 8.53,16.15 8.83,17M6,17A1,1 0 0,0 5,18A1,1 0 0,0 6,19A1,1 0 0,0 7,18A1,1 0 0,0 6,17M6,3A3,3 0 0,1 9,6C9,7.31 8.17,8.42 7,8.83V10H5V8.83C3.83,8.42 3,7.31 3,6A3,3 0 0,1 6,3M6,5A1,1 0 0,0 5,6A1,1 0 0,0 6,7A1,1 0 0,0 7,6A1,1 0 0,0 6,5M11,19V17H13V19H11M7,13H5V11H7V13Z",Oe="M19,13H5V11H19V13Z",je="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z",Ue="M14,19H18V5H14M6,19H10V5H6V19Z",Fe="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",We="M8,5.14V19.14L19,12.14L8,5.14Z",qe="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z",Ze="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Be="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",Ke="M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z",Ge="M13,4.07V1L8.45,5.55L13,10V6.09C15.84,6.57 18,9.03 18,12C18,14.97 15.84,17.43 13,17.91V19.93C16.95,19.44 20,16.08 20,12C20,7.92 16.95,4.56 13,4.07M7.1,18.32C8.26,19.22 9.61,19.76 11,19.93V17.9C10.13,17.75 9.29,17.41 8.54,16.87L7.1,18.32M6.09,13H4.07C4.24,14.39 4.79,15.73 5.69,16.89L7.1,15.47C6.58,14.72 6.23,13.88 6.09,13M7.11,8.53L5.7,7.11C4.8,8.27 4.24,9.61 4.07,11H6.09C6.23,10.13 6.58,9.28 7.11,8.53Z",Ye="M16.89,15.5L18.31,16.89C19.21,15.73 19.76,14.39 19.93,13H17.91C17.77,13.87 17.43,14.72 16.89,15.5M13,17.9V19.92C14.39,19.75 15.74,19.21 16.9,18.31L15.46,16.87C14.71,17.41 13.87,17.76 13,17.9M19.93,11C19.76,9.61 19.21,8.27 18.31,7.11L16.89,8.53C17.43,9.28 17.77,10.13 17.91,11M15.55,5.55L11,1V4.07C7.06,4.56 4,7.92 4,12C4,16.08 7.05,19.44 11,19.93V17.91C8.16,17.43 6,14.97 6,12C6,9.03 8.16,6.57 11,6.09V10L15.55,5.55Z",Xe="M18,18H6V6H18V18Z",Je="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",Qe="M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z",to="M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z";const eo=(t,e=20)=>K`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${t}></path></svg>`,oo=[[0,0,44,54],[47,0,53,34],[47,37,31,63],[0,57,44,43],[81,37,19,30]];function io(t){return B`<div class="skeleton-lines" role="status" aria-label=${t}>
    ${[78,56,68].map((t,e)=>B`<span class="skeleton-block" aria-hidden="true" style="width:${t}%;--i:${e}"></span>`)}
  </div>`}const so=c`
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
`,ro=t=>!!t&&!["unavailable","unknown"].includes(t.state),ao=t=>{const e=ro(t),o=t?.state,i="cleaning"===o||"returning"===o,s="paused"===o||"error"===o;return{main:i?{service:"pause",label:"pause",icon:Ue,enabled:e}:{service:"start",label:lo(t)?"resume":"start",icon:We,enabled:e},stop:{visible:!0,enabled:e&&(i||s)},dock:{visible:"docked"!==o,enabled:e&&"returning"!==o},locate:{visible:!0,enabled:e}}},no=t=>"cleaning"===t?.state||!0===t?.attributes.started,lo=t=>"paused"===t?.state||"error"===t?.state&&!1!==t.attributes.started,co={capture:!0};class ho{constructor(t,e,o=window){this._onChange=t,this._element=e,this._target=o,this.open=!1,this.outside=t=>{const e=this._element();e&&t.composedPath().includes(e)||this.set(!1)}}set(t){t!==this.open&&(this.open=t,t?this._target.addEventListener("pointerdown",this.outside,co):this._target.removeEventListener("pointerdown",this.outside,co),this._onChange())}}const po=c`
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
  ${so}
`,uo=Object.freeze({}),mo=Object.freeze([]),_o=(t,e,o,i)=>{const s=t.bounds,[r,a]=t.toMm(s.x+s.w/2,s.y+s.h/2),n=Math.min(s.w*t.grid/o,s.h*t.grid/i);return{image_id:e,width:o,height:i,x:r,y:a,scale:go(n,3),angle:0,opacity:.5}},go=(t,e=0)=>Math.round(t*10**e)/10**e,bo=t=>{const e=t.angle*Math.PI/180,o=Math.abs(Math.cos(e)),i=Math.abs(Math.sin(e));return[t.width*o+t.height*i,t.width*i+t.height*o]},fo=(t,e="background")=>{const[o,i]=bo(t),s=o*t.scale/2,r=i*t.scale/2;return{id:e,kind:"rect",style:"background",points:[t.x-s,t.y-r,t.x+s,t.y+r].map(t=>Math.round(t))}},vo=(t,e)=>{const[o,i,s,r]=e.points,[a,n]=bo(t),l=Math.sqrt(Math.abs(s-o)/a*(Math.abs(r-i)/n));return{...t,x:Math.round((o+s)/2),y:Math.round((i+r)/2),scale:go(l,3)||t.scale}},yo=t=>{const e=go((t%360+540)%360-180,1);return-180===e?180:e},wo=(t,e)=>({...t,angle:yo(t.angle+e)}),xo=(t,e)=>({...t,scale:go(t.scale*e,3)}),$o=(t,e)=>JSON.stringify(t??null)===JSON.stringify(e??null),ko=(t,e)=>void 0!==e&&t?.[String(e)]||uo,Co=t=>t.zones??mo,Ao=t=>t.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu,"").replace(/[^\p{L}\p{N}]+/gu," ").trim(),Mo=40;class So{constructor(t){this._onChange=t}start(t){this.stop();const e={};this._token=e;const o=t(t=>{this._token===e&&(this.floors=t.floors??{},this._onChange())});this._unsub=o,o.catch(()=>{this._token===e&&(this._token=void 0,this._unsub=void 0)})}stop(){const t=this._unsub;this._unsub=void 0,this._token=void 0,t?.then(t=>t()).catch(()=>{})}clear(){this.floors&&(this.floors=void 0,this._onChange())}}const zo=(t=document)=>{let e=t.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e&&"function"==typeof e.focus?e:void 0};function Lo(t,e=window){e.dispatchEvent(new CustomEvent("haptic",{detail:t}))}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let To=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,o){this._$Ct=t,this._$AM=e,this._$Ci=o}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ho={},Eo=(t=>(...e)=>({_$litDirective$:t,values:e}))(class extends To{constructor(){super(...arguments),this.ot=Ho}render(t,e){return e()}update(t,[e,o]){if(Array.isArray(e)){if(Array.isArray(this.ot)&&this.ot.length===e.length&&e.every((t,e)=>t===this.ot[e]))return G}else if(this.ot===e)return G;return this.ot=Array.isArray(e)?Array.from(e):e,this.render(e,o)}}),Do=t=>1===t||2===t||3===t,No=12e6;let Ro=No,Vo=-1/0;const Po=(t,e,o)=>Math.max(1,Math.min(6,Math.floor(Math.sqrt(o/(t*e))))),Io=512,Oo=t=>t>=1&&t<100?t:t>100&&t<200?t-100:0,jo=t=>t>=1&&t<100?"room":t>100&&t<200?"wall":t>200&&t<232?"none":255===t||251===t?"wall":t===Io?"carpet":254===t||253===t||252===t||t>0&&t<250?"floor":"none",Uo=(t,e=0)=>{if(t.length>=8){const o=[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]]];if(!e)return o;const i=-e*Math.PI/180,s=Math.cos(i),r=Math.sin(i),a=o.reduce((t,e)=>t+e[0],0)/4,n=o.reduce((t,e)=>t+e[1],0)/4;return o.map(([t,e])=>{const o=t-a,i=e-n;return[o*s+i*r+a,-o*r+i*s+n]})}const[o,i,s,r]=t;return[[o,i],[s,i],[s,r],[o,r]]};class Fo{constructor(t,e,o=!1,i=!1){this._raw=t,this._names=e,this._robotAtDock=o;const s=t,r=e,a=o,n=s.size;this.empty=!!s.empty_map||!n||!s.data;const[l,c,,,d,h,p,u,m,_]=n??[0,0,0,0,1,1,50,0,[0,0,0,0],null],g=t=>!1===t[10]||0===t[10],b=new Set((s.segments??[]).filter(g).map(t=>Number(t[0])));this.left=l,this.top=c,this.width=d,this.height=h,this.grid=p||50,this.rotation=u||0;const f=b.size&&4===_?.length?_:m,[v,y,w,x]=4===f?.length?f:[0,0,0,0];this.bounds={x:v,y:y,w:Math.max(1,d-v-w),h:Math.max(1,h-y-x)},this.wifi=i,this.scale=Po(this.bounds.w,this.bounds.h,Ro),this.mapId=s.map_id??0,this.floorId=s.saved_map_id||s.map_id||0,this.frameId=s.frame_id??0,this.docked=!!s.docked,this.layers=new Map,this.roomGrid=new Uint8Array(d*h);let $=0;for(const[t,e]of Object.entries(s.data??{})){$=31*$+Number(t)|0;for(let t=0;t<e.length;t++)$=31*$+e[t]|0}this.layersKey=`${d}x${h}:${l},${c}:${$}:${[...b].join(",")}`;const k=new Map;for(const[t,e]of Object.entries(s.data??{})){const o=Number(t),s=i?0:Oo(o);if(!b.has(s)&&(this.layers.set(o,e),s))for(let t=0;t+2<e.length;t+=3){k.set(s,(k.get(s)??0)+e[t+2]);const o=h-1-e[t+1];if(o<0||o>=h||e[t]<0||e[t]>=d)continue;const i=o*d+e[t];this.roomGrid.fill(s,i,Math.min(i+e[t+2],(o+1)*d))}}this.rooms=(s.segments??[]).map(t=>{const e=Number(t[0]);return{id:e,name:r[String(e)]??`#${e}`,x:Number(t[1]),y:Number(t[2]),colorIndex:Number(t[6]??e),order:Number(t[12]??0),hidden:g(t),floorMaterial:Number(t[8]??0),floorDirection:null==t[9]?null:Number(t[9]),area:(k.get(e)??0)*this.grid*this.grid/1e6}});const C=t=>t&&t.length>=2?{x:t[0],y:t[1],angle:t[2]??0}:null;this.charger=C(s.charger_position),this.robot=C(s.robot_position)??(a&&this.charger?{...this.charger}:null),this.walls=s.virtual_walls??[];const A=t=>Uo(t.slice(0,8),t.length>=9&&Number(t[8])||0);this.noGo=(s.no_go??[]).map(A),this.noMop=(s.no_mop??[]).map(A),this.noMopHidden=(s.no_mop??[]).map(t=>t.length>=10&&!!Number(t[9])),this.angledZones=[...s.no_go??[],...s.no_mop??[]].some(t=>t.length>=9&&0!==Number(t[8])&&!!t[8]),this.activeAreas=(s.active_areas??[]).map(t=>Uo(t)),this.activeSegments=s.active_segments??[],this.activePoints=(s.active_points??[]).filter(t=>t.length>=2),this.completedSegments=s.completed_segments??[],this.path=(s.path??[]).map(t=>({type:t[0],points:t.slice(1)})),this.obstacles=(s.obstacles??[]).map(t=>({key:String(t[0]),x:Number(t[1]),y:Number(t[2]),type:Number(t[3]),hasPicture:2===Number(t[6]),ignoreStatus:null==t[5]?null:Number(t[5])})),this.carpets=s.carpets?s.carpets.map(t=>Uo(t.slice(0,8))):null,this.carpetEllipses=(s.carpets??[]).map(t=>!!t[9]),this.deletedCarpets=s.deleted_carpets?(t=>{const e=t.filter(t=>Array.isArray(t)&&t.length>=6).map(t=>({rect:[t[0],t[1],t[4],t[5]].map(t=>Math.round(Number(t))),id:t[8]})),o=e.length>0&&e.every(t=>"number"==typeof t.id&&Number.isInteger(t.id)&&t.id>=0);return e.map(t=>o?[...t.rect,t.id]:t.rect)})(s.deleted_carpets):null,this.carpetHidden=(s.carpets??[]).map(t=>!!t[13]);const M=(t,e)=>{if(t.length<9||null==t[8])return null;const o=[0,2,4,6].map(e=>Number(t[e])),i=[1,3,5,7].map(e=>Number(t[e]));return{id:Number(t[8]),objectType:e,type:null==t[12]?null:Number(t[12]),cleaning:null==t[10]?null:Number(t[10]),x:o.reduce((t,e)=>t+e,0)/4,y:i.reduce((t,e)=>t+e,0)/4}};this.carpetInfo=[...(s.carpets??[]).map(t=>M(t,1)),...(s.detected_carpets??[]).filter(t=>!0!==t[13]).map(t=>M(t,0))].filter(t=>!!t),this.detectedCarpets=(s.detected_carpets??[]).filter(t=>!0!==t[13]&&t.length>=8&&t.slice(0,8).every(t=>"number"==typeof t)).map(t=>Uo(t.slice(0,8)));const S=s.router_position;this.router=S&&S.length>=2?{x:Number(S[0]),y:Number(S[1]),angle:0}:null,this.virtualThresholds=s.virtual_thresholds??null,this.passableThresholds=s.passable_thresholds??[],this.impassableThresholds=s.impassable_thresholds??[],this.ramps=(s.ramps??[]).map(A),this.furnitures=(s.furnitures??[]).map(t=>({x:t[0],y:t[1],width:t[2],height:t[3],type:t[4],editType:t[5]??0,angle:t[6]??0,scale:t[7]??1,segmentId:t[8]??0,furnitureId:t[9]??-1})),this.furnituresSupported=null!=s.furnitures,this.curtains=s.curtains??null}rebuilt(){return new Fo(this._raw,this._names,this._robotAtDock,this.wifi)}toScreen(t,e){return[(t-this.left)/this.grid,this.height-(e-this.top)/this.grid]}toMm(t,e){return[Math.round(this.left+t*this.grid),Math.round(this.top+(this.height-e)*this.grid)]}roomAt(t,e){const o=Math.floor(t),i=Math.floor(e);return o<0||i<0||o>=this.width||i>=this.height?0:this.roomGrid[i*this.width+o]}screenAngle(t){return-t}}const Wo=t=>"number"==typeof t&&Number.isFinite(t)?t:null,qo=t=>{const e=(t=>{if(!Array.isArray(t))return null;const e=[];for(const o of t){const t=Wo(o?.vacuum?.x),i=Wo(o?.vacuum?.y),s=Wo(o?.map?.x),r=Wo(o?.map?.y);if(null===t||null===i||null===s||null===r)return null;if(e.push([t,i,s,r]),3===e.length)return e}return null})(t);if(!e)return null;const[[o,i,s,r],[a,n,l,c],[d,h,p,u]]=e,m=a-o,_=n-i,g=d-o,b=h-i,f=m*b-g*_;if(!f)return null;const v=l-s,y=p-s,w=c-r,x=u-r,$=(v*b-y*_)/f,k=(y*m-v*g)/f,C=(w*b-x*_)/f,A=(x*m-w*g)/f;return[$,C,k,A,s-$*o-k*i,r-C*o-A*i]},Zo=([t,e,o,i,s,r])=>{const a=t*i-e*o;return a?[i/a,-e/a,-o/a,t/a,(o*r-i*s)/a,(e*s-t*r)/a]:null};class Bo{constructor(t,e){this._onChange=t,this._onReload=e}sync(t,e){if(!t)return void this.stop();if(this._unsub)return;const o={};this._token=o;const i=e(t=>{if(this._token!==o)return;if(t?.reload)return this._onReload();const e=(t=>{const e=t;if(!e||"string"!=typeof e.image||!e.image)return null;const o=Wo(e.map_id),i=qo(e.calibration);if(null===o||!i||!Zo(i))return null;const s=Array.isArray(e.hidden)?e.hidden:[];return{src:`data:image/png;base64,${e.image}`,toImage:i,mapId:o,hideRobot:s.includes("robot"),hidePath:s.includes("path")}})(t);e&&(this.frame=e,this._onChange())});this._token===o?(this._unsub=i,i.catch(()=>{this._token===o&&(this._token=void 0,this._unsub=void 0)})):i.then(t=>t()).catch(()=>{})}stop(){const t=this._unsub;this._unsub=void 0,this._token=void 0,t?.then(t=>t()).catch(()=>{})}clear(){this.frame&&(this.frame=void 0,this._onChange())}}const Ko=(t,e)=>t===e||!!t&&!!e&&t.src===e.src&&!!t.hideRobot==!!e.hideRobot&&!!t.hidePath==!!e.hidePath&&t.toImage.every((t,o)=>t===e.toImage[o]),Go=(t,e)=>{const o=new Image;o.onload=()=>e(!0),o.onerror=()=>e(!1),o.src=t};class Yo{constructor(t,e=Go){this._onChange=t,this._load=e}request(t){return t?t.src===this.shown?.src?(this._pending=void 0,void(Ko(t,this.shown)||(this.shown=t,this._onChange()))):void(t.src!==this._failed?t.src!==this._pending?.src?(this._pending=t,this._load(t.src,e=>{if(this._pending?.src!==t.src)return;const o=this._pending;this._pending=void 0,e?this.shown=o:(this._failed=t.src,this.shown=void 0),this._onChange()})):this._pending=t:this._pending=void 0):(this._pending=void 0,void(this.shown&&(this.shown=void 0,this._onChange())))}}class Xo{constructor(t,e){this._onChange=t,this._ms=e}track(t,e=!1){t||e?(this._cancel(),this.leaving=void 0):this._last&&(this.leaving={src:this._last.src,transform:this._last.transform},this._cancel(),this._timer=setTimeout(()=>{this._timer=void 0,this.leaving=void 0,this._onChange()},this._ms)),this._last=t?{src:t.src,transform:t.transform}:void 0}stop(){this._cancel(),this.leaving=this._last=void 0}_cancel(){void 0!==this._timer&&clearTimeout(this._timer),this._timer=void 0}}const Jo=["#b9d4ee","#c4dfc0","#d5c9ee","#f5cdb3","#ecdfb4","#b7e0d6","#f1c4d1","#dbe6b4"],Qo=["#3f6188","#43705a","#5e548c","#85594a","#7a6c44","#3b706d","#7c4c66","#5f7244"],ti=(t,e,o)=>t.getPropertyValue(e).trim()||o;let ei=null;const oi=(t,e)=>{t.fillStyle="#000",t.fillStyle=e;const o=(t=>{if(/^#[0-9a-f]{6}$/i.test(t)){const e=parseInt(t.slice(1),16);return[e>>16&255,e>>8&255,255&e,255]}const e=t.match(/^rgba?\(([^)]+)\)$/);if(!e)return;const o=e[1].split(/[\s,/]+/).filter(Boolean);if(o.length<3)return;const[i,s,r]=o.slice(0,3).map(Number),a=o[3],n=void 0===a?1:a.endsWith("%")?Number(a.slice(0,-1))/100:Number(a);return[i,s,r,n].every(Number.isFinite)?[i,s,r,Math.round(255*n)]:void 0})(String(t.fillStyle));if(o)return o;t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="copy",t.fillRect(0,0,1,1),t.restore();const i=t.getImageData(0,0,1,1).data,s=i[3];return s?[Math.round(255*i[0]/s),Math.round(255*i[1]/s),Math.round(255*i[2]/s),s]:[0,0,0,0]},ii=(t,e)=>{if(ei??=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),!ei)return t;const[o,i,s,r]=oi(ei,t);return`rgba(${o}, ${i}, ${s}, ${r/255*e})`},si=t=>t?-t:0,ri=(t,e,o)=>{const i=-si(t)*Math.PI/180,s=Math.cos(i),r=Math.sin(i),a=t=>Math.round(1e6*t)/1e6+0;return[a(e*s-o*r),a(e*r+o*s)]},ai=(t,e,o,i,s)=>{if(e.wifi){return{2:o.wall,10:"#9e9e9e",11:"#e53935",12:"#fb8c00",13:"#c0ca33",14:"#43a047"}[t]??null}switch(jo(t)){case"room":{if(i.has(t))return o.selected;const e=s.get(t)??t;return o.rooms[e%o.rooms.length]}case"floor":return o.floor;default:return null}},ni=t=>{const e=[],o=[];for(const i of t.layers.keys()){if(t.wifi){i!==Io&&e.push(i);continue}const s=jo(i);"wall"===s?o.push(i):"room"!==s&&"floor"!==s||e.push(i)}return{floors:e,walls:o}};class li extends Error{}const ci=t=>{const{width:e,height:o}=t.canvas;if(e<1||o<1)return!0;const i=e-1,s=o-1;t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="source-over",t.globalAlpha=1,t.filter="none",t.fillStyle="#fff",t.fillRect(i,s,1,1);const r=255===t.getImageData(i,s,1,1).data[3];return t.clearRect(i,s,1,1),t.restore(),r},di=(t,e)=>{const o=t.getContext("2d",e);if(!o||!ci(o))throw new li;return o};let hi;const pi=(t,e,o,i)=>{const{x:s,y:r}=o.bounds;let a=1/0,n=1/0,l=-1/0,c=-1/0;for(const t of e)for(let e=0;e+2<t.length;e+=3){const i=o.height-1-t[e+1]-r,d=t[e]-s;a=Math.min(a,d),l=Math.max(l,d+t[e+2]),n=Math.min(n,i),c=Math.max(c,i+1)}if(a===1/0)return;a-=1,n-=1,l+=1,c+=1;const d=l-a,h=c-n,p=document.createElement("canvas"),u=document.createElement("canvas");try{ui(t,e,o,i,p,u,{x0:a,y0:n,w:d,h:h})}finally{p.width=p.height=0,u.width=u.height=0}},ui=(t,e,o,i,s,r,{x0:a,y0:n,w:l,h:c})=>{const{x:d,y:h}=o.bounds,p=o.scale;s.width=l,s.height=c;const u=di(s);u.fillStyle="#fff";for(const t of e)for(let e=0;e+2<t.length;e+=3){const i=o.height-1-t[e+1]-h;u.fillRect(t[e]-d-a,i-n,t[e+2],1)}r.width=l*p,r.height=c*p;const m=di(r,{willReadFrequently:!0});m.imageSmoothingEnabled=!0,m.imageSmoothingQuality="high",m.drawImage(s,0,0,l*p,c*p);const[_,g,b,f]=(t=>{hi||(hi=document.createElement("canvas"),hi.width=hi.height=1);const e=hi.getContext("2d",{willReadFrequently:!0});if(!e)throw new li;return oi(e,t)})(i),v=m.getImageData(0,0,r.width,r.height),y=v.data;for(let t=0;t<y.length;t+=4)y[t+3]>=128?(y[t]=_,y[t+1]=g,y[t+2]=b,y[t+3]=f):y[t+3]=0;m.putImageData(v,0,0),t.drawImage(r,a*p,n*p)},mi=new Set,_i=(t,e)=>e>0?Math.ceil(e*t.scale)+3*t.scale:0,gi=(t,e,o)=>{const{w:i,h:s}=e.bounds,r=_i(e,o);t.width=i*e.scale+2*r,t.height=s*e.scale+2*r;const a=t.getContext("2d");return a&&ci(a)?(a.clearRect(0,0,t.width,t.height),a.translate(r,r),a):null},bi=new WeakMap,fi=(t,e,o,i,s=!1)=>{const{structure:r,specks:a}=(t=>{let e=bi.get(t);if(!e){const o=(t.wifi?[255,251]:ni(t).walls).map(e=>t.layers.get(e)).filter(t=>!!t);e=wi(o,t),bi.set(t,e)}return e})(e);a.length&&(t.save(),s&&(t.globalCompositeOperation="source-atop"),pi(t,[a],e,o.speck),t.restore()),r.length&&i>0?$i(t,[r],e,o,i):r.length&&pi(t,[r],e,o.wall)},vi=t=>{try{return t(),!0}catch(t){if(t instanceof li)return!1;throw t}},yi=(t,e,o,i)=>{const s=gi(t,e,i);if(!s)throw new li;const r=mi,a=new Map(e.rooms.map(t=>[t.id,t.colorIndex])),n=new Map;for(const t of ni(e).floors){const i=e.layers.get(t),s=ai(t,e,o,r,a);s&&(n.has(s)||n.set(s,[]),n.get(s).push(i))}for(const[t,o]of n)pi(s,o,e,t);i>0&&xi(s,e,o);const l=e.layers.get(Io);l&&ki(s,l,e,o.carpet),fi(s,e,o,i)},wi=(t,e)=>{const{x:o,y:i,w:s,h:r}=e.bounds,a=new Uint8Array(s*r);for(const n of t)for(let t=0;t+2<n.length;t+=3){const l=e.height-1-n[t+1]-i;if(!(l<0||l>=r))for(let e=0;e<n[t+2];e++){const i=n[t]+e-o;i>=0&&i<s&&(a[l*s+i]=1)}}const n=[],l=[];for(let t=0;t<a.length;t++){if(1!==a[t])continue;for(l.length=0,n.push(t),a[t]=4;n.length;){const t=n.pop();l.push(t);const e=t%s,o=(t-e)/s;for(let t=-1;t<=1;t++)for(let i=-1;i<=1;i++){const l=e+i,c=o+t;if(l<0||c<0||l>=s||c>=r)continue;const d=c*s+l;1===a[d]&&(a[d]=4,n.push(d))}}const e=l.length<=12?3:2;for(const t of l)a[t]=e}const c=t=>{const n=[];for(let l=0;l<r;l++){let r=0;for(;r<s;){if(a[l*s+r]!==t){r++;continue}const c=r;for(;r<s&&a[l*s+r]===t;)r++;n.push(c+o,e.height-1-(l+i),r-c)}}return n};return{structure:c(2),specks:c(3)}},xi=(t,e,o)=>{const i=document.createElement("canvas");try{i.width=t.canvas.width,i.height=t.canvas.height;const s=di(i);s.drawImage(t.canvas,0,0),s.globalCompositeOperation="source-in",s.fillStyle=o.slab,s.fillRect(0,0,i.width,i.height);const r=Math.max(2,Math.round(1.5*e.scale)),[a,n]=ri(e.rotation,0,1);t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="destination-over";for(let e=1;e<=r;e++)t.drawImage(i,a*e,n*e);t.restore()}finally{i.width=i.height=0}},$i=(t,e,o,i,s)=>{const r=document.createElement("canvas"),a=document.createElement("canvas");try{r.width=t.canvas.width,r.height=t.canvas.height;const n=di(r);pi(n,e,o,i.wallSide);const l=Math.round(s*o.scale),[c,d]=ri(o.rotation,0,-1),[h,p]=ri(o.rotation,o.scale,1.5*o.scale);if(((t=("undefined"==typeof CanvasRenderingContext2D?void 0:CanvasRenderingContext2D.prototype))=>!!t&&"filter"in t)()){t.save(),t.filter=`blur(${Math.max(1,o.scale)}px)`,t.globalAlpha=.35,t.globalCompositeOperation="source-atop",a.width=r.width,a.height=r.height;const e=di(a);e.drawImage(r,0,0),e.globalCompositeOperation="source-in",e.fillStyle="#000",e.fillRect(0,0,a.width,a.height),t.drawImage(a,h,p),t.restore(),a.width=a.height=0}for(let e=0;e<l;e++)t.drawImage(r,c*e,d*e);n.globalCompositeOperation="source-in",n.fillStyle=i.wall,n.fillRect(0,0,r.width,r.height),t.drawImage(r,c*l,d*l)}finally{r.width=r.height=0,a.width=a.height=0}},ki=(t,e,o,i)=>{const{x:s,y:r}=o.bounds,a=o.scale;t.strokeStyle=i,t.lineWidth=1,t.beginPath();for(let i=0;i+2<e.length;i+=3){const n=(o.height-1-e[i+1]-r)*a;for(let o=0;o<e[i+2];o++){const r=(e[i]+o-s)*a;t.moveTo(r,n+a),t.lineTo(r+a,n)}}t.stroke()},Ci=K`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,Ai=K`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--info-color, #039be5)" />
    <rect x="-5.5" y="1" width="11" height="4" rx="1" fill="#fff" />
    <path d="M-3 1 V-3 M3 1 V-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
    <path d="M-6 -4.5 A7 7 0 0 1 6 -4.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" />
  </svg>`,Mi=K`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`,Si=400;let zi=0;const Li=()=>`s${Date.now().toString(36)}${(zi++).toString(36)}`,Ti=(t,e,o,i)=>({id:Li(),kind:"rect",style:i,points:[Math.round(t-o/2),Math.round(e-o/2),Math.round(t+o/2),Math.round(e+o/2)]}),Hi=(t,e,o,i)=>({id:Li(),kind:"line",style:i,points:[Math.round(t-o/2),Math.round(e),Math.round(t+o/2),Math.round(e)]}),Ei=t=>{const[e,o,i,s]=t.points.map(Math.round);return"line"===t.kind?[e,o,i,s]:[Math.min(e,i),Math.min(o,s),Math.max(e,i),Math.max(o,s)]},Di=c`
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
    .cleaning-zone {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      stroke: var(--primary-color);
      stroke-width: 1;
      stroke-dasharray: 3 2;
      vector-effect: non-scaling-stroke;
    }
    .label.zone-name {
      font-style: italic;
      color: var(--primary-color);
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
    .shapes polygon.cleaning-zone {
      fill: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
      stroke: var(--primary-color);
      stroke-dasharray: 6 4;
    }
    .shapes text.shape-label {
      fill: var(--primary-text-color);
      font-size: 12px;
      font-style: italic;
      text-anchor: middle;
      dominant-baseline: middle;
      pointer-events: none;
      paint-order: stroke;
      stroke: var(--card-background-color, #fff);
      stroke-width: 3px;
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
`,Ni=(t,e)=>({x:(t.x+e.x)/2,y:(t.y+e.y)/2}),Ri=(t,e)=>Math.hypot(t.x-e.x,t.y-e.y),Vi=t=>{if(t.length<3)return`M${t.map(t=>t.join(",")).join(" L")}`;let e=`M${t[0][0]},${t[0][1]}`;for(let o=1;o<t.length-1;o++)e+=` Q${t[o][0]},${t[o][1]} ${(t[o][0]+t[o+1][0])/2},${(t[o][1]+t[o+1][1])/2}`;const o=t[t.length-1];return`${e} L${o[0]},${o[1]}`};let Pi=class extends pt{constructor(){super(...arguments),this.selected=new Set,this.shapes=[],this.hideRestrictions=!1,this.showOrder=!1,this.cooperative=!1,this.locked=!1,this.tilted=!1,this.insetBottom=0,this.preview=!1,this.native=null,this.background=null,this.cleaningZones=mo,this._nativeLoader=new Yo(()=>this.requestUpdate()),this._tilting=!1,this._fade=new Xo(()=>this.requestUpdate(),350),this._held=0,this._located=!1,this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey="",this._selectionKey="",this._selectionRetryAt=0,this._paletteSerial=0,this._interval=2500,this._lastPoseAt=0,this._raf=0,this._pathShown=1/0,this._touchHandler={passive:!1,handleEvent:t=>{const e=t.target;if("touchmove"===t.type&&this._drag&&t.cancelable&&t.touches.length<2&&e?.closest?.(".shapes"))return void t.preventDefault();if(!this.cooperative||this.locked)return;const o=this._mapTouches(t);if("touchend"===t.type||"touchcancel"===t.type||o.length<2)return this._touch=void 0,void(0===o.length&&(this._gesture=!1));t.preventDefault();const i=this._touchInfo(o);this._touch&&(this._gesture=!0,this._located=!1,this._tx+=i.mid.x-this._touch.mid.x,this._ty+=i.mid.y-this._touch.mid.y,this._touch.dist>0&&this._zoomAt(i.dist/this._touch.dist,i.mid.x,i.mid.y),this._userMoved=!0),this._touch=i}},this.hintTouch="Use two fingers to move the map",this.hintWheel="Ctrl + scroll to zoom the map",this.renderFailedLabel="Unable to draw the map",this.obstacleLabel="Obstacle",this.deleteLabel="Delete"}connectedCallback(){super.connectedCallback(),this._anim&&(this._pose={...this._anim.to},this._anim=void 0,this._pathShown=1/0),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this),this._renderGaveUp=void 0,this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._raf),window.clearTimeout(this._hintTimer),window.clearTimeout(this._holdTimer),this._drag=void 0,window.clearTimeout(this._retryTimer),this._retryTimer=void 0,window.clearTimeout(this._selectionTimer),this._selectionTimer=void 0,this._selectionRetryAt=0,window.clearTimeout(this._tiltTimer),this._tilting=!1,this._fade.stop(),window.clearTimeout(this._clearTimer),this._clearTimer=void 0,this._pointers.clear(),this._touch=void 0;for(const t of[this._canvas,this._selectionCanvas])t&&(t.width=t.height=0);this._drawnKey=this._selectionKey=""}locate(){const t=this._pose??this.model?.robot;if(!t||this._located)return this._located=!1,void this.resetView();const e=Math.max(this._scale,2.5*this._fit);this._scale=e;const[o,i]=this._project(this._matrix(),t.x,t.y),s=this._toFlat(this.clientWidth/2,(this.clientHeight+48)/2);this._tx+=s.x-o,this._ty+=s.y-i,this._userMoved=!0,this._located=!0}resetView(){this._userMoved=!1,this._refit(!0)}centerMm(){const t=this._toFlat(this.clientWidth/2,this.clientHeight/2),[e,o]=this._unproject(t.x,t.y);return this.model?this.model.toMm(e,o):[0,0]}get _stageSize(){const t=this.model?.bounds;return t?[t.w*this.model.scale,t.h*this.model.scale]:[1,1]}_computeFit(){const[t,e]=this._stageSize,o=Math.round((this.model?.rotation??0)/90)%2!=0,[i,s]=o?[e,t]:[t,e],r=this.clientWidth||1,a=Math.max(1,(this.clientHeight||1)-48-this.insetBottom);return{fit:.92*Math.min(r/i,a/s),vw:r,vh:a,top:48}}_keepView(t,e){const[o,i]=t.toMm(t.bounds.x,t.bounds.y),s=this._projectWith(t,this._matrixFor(t),o,i);this._scale*=t.scale/e.scale,this._fit=this._computeFit().fit;const r=this._projectWith(e,this._matrixFor(e),o,i);this._tx+=s[0]-r[0],this._ty+=s[1]-r[1]}_refit(t){if(!this.model)return;const{fit:e,vw:o,vh:i,top:s}=this._computeFit(),r={x:o/2,y:s+i/2};if(t)this._scale=e,this._tx=r.x,this._ty=r.y;else{const t=((t,e,o,i)=>({scale:t.scale*e,tx:i.x-(o.x-t.tx)*e,ty:i.y-(o.y-t.ty)*e}))({scale:this._scale,tx:this._tx,ty:this._ty},e/this._fit,this._viewCenter??r,r);this._scale=t.scale,this._tx=t.tx,this._ty=t.ty}this._fit=e,this._viewCenter=r}_matrix(){return this._matrixFor(this.model)}_matrixFor(t){const[e,o]=t?[t.bounds.w*t.scale,t.bounds.h*t.scale]:[1,1];return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(si(t?.rotation??0)).translate(-e/2,-o/2)}_project(t,e,o){return this._projectWith(this.model,t,e,o)}_projectWith(t,e,o,i){const[s,r]=t.toScreen(o,i),a=e.transformPoint(new DOMPoint((s-t.bounds.x)*t.scale,(r-t.bounds.y)*t.scale));return[a.x,a.y]}_unproject(t,e){const o=this.model,i=this._matrix().inverse().transformPoint(new DOMPoint(t,e));return[i.x/o.scale+o.bounds.x,i.y/o.scale+o.bounds.y]}_local(t){const e=this.getBoundingClientRect();return this._toFlat(t.clientX-e.left,t.clientY-e.top)}_tiltMatrix(){if(!this.tilted)return;const t=this.clientWidth/2,e=this.clientHeight/2,o=new DOMMatrix;return o.m34=-1/Math.max(600,1.6*this.clientHeight),(new DOMMatrix).translate(t,e-.07*this.clientHeight).multiply(o).rotate(42,0,0).scale(.86,.86).translate(-t,-e)}_toFlat(t,e){const o=this._tiltMatrix();if(!o)return{x:t,y:e};const[i,s,r,a,n,l,c,d,h]=[o.m11,o.m21,o.m41,o.m12,o.m22,o.m42,o.m14,o.m24,o.m44],p=(a*d-n*c)*t-(i*d-s*c)*e+(i*n-s*a);return{x:((n*h-l*d)*t-(s*h-r*d)*e+(s*l-r*n))/p,y:(-(a*h-l*c)*t+(i*h-r*c)*e-(i*l-r*a))/p}}_zoomAt(t,e,o){const i=((t,e,o,i,s,r)=>{const a=Math.min(r,Math.max(s,t.scale*e)),n=a/t.scale;return{scale:a,tx:o-(o-t.tx)*n,ty:i-(i-t.ty)*n}})({scale:this._scale,tx:this._tx,ty:this._ty},t,e,o,.6*this._fit,14*this._fit);this._scale=i.scale,this._tx=i.tx,this._ty=i.ty,this._userMoved=!0}_tapOnly(t){return this.locked||this.cooperative&&("touch"===t.pointerType||"pen"===t.pointerType)}_showHint(t){this._hint=t,window.clearTimeout(this._hintTimer),this._hintTimer=window.setTimeout(()=>this._hint=void 0,1600)}_onPointerDown(t){if("mouse"===t.pointerType&&0!==t.button)return;this._tapOnly(t)||t.currentTarget.setPointerCapture(t.pointerId);const e=this._local(t);if(this._pointers.set(t.pointerId,e),window.clearTimeout(this._holdTimer),this._holdPointer=void 0,1===this._pointers.size){this._tapStart={...e,t:Date.now()};const o=this.getBoundingClientRect(),i={x:t.clientX-o.left,y:t.clientY-o.top};this._holdTimer=window.setTimeout(()=>{this._tapStart&&(this._tapStart=void 0,this._held=Date.now(),this._holdPointer=t.pointerId,this._hold(e,i))},550)}else if(2===this._pointers.size){this._tapStart=void 0;const[t,e]=[...this._pointers.values()];this._pinchDist=Ri(t,e)}}_onPointerMove(t){const e=this._pointers.get(t.pointerId);if(!e)return;const o=this._local(t);if(this._tapStart&&Math.hypot(o.x-this._tapStart.x,o.y-this._tapStart.y)>8&&(this._tapStart=void 0,window.clearTimeout(this._holdTimer)),this._tapOnly(t))return this._pointers.set(t.pointerId,o),void(this._tapStart||!this.cooperative||this.locked||1!==this._pointers.size||this._showHint(this.hintTouch));if(i=this._holdPointer,s=t.pointerId,1!==this._pointers.size||i!==s){var i,s;if(this._gesture=!0,this._located=!1,1===this._pointers.size)this._tx+=o.x-e.x,this._ty+=o.y-e.y,this._userMoved=!0;else if(2===this._pointers.size){const[e,i]=[...this._pointers.values()],s=Ni(e,i);this._pointers.set(t.pointerId,o);const[r,a]=[...this._pointers.values()],n=Ni(r,a);this._tx+=n.x-s.x,this._ty+=n.y-s.y,this._userMoved=!0;const l=Ri(r,a);return this._pinchDist>0&&this._zoomAt(l/this._pinchDist,n.x,n.y),void(this._pinchDist=l)}this._pointers.set(t.pointerId,o)}else this._pointers.set(t.pointerId,o)}_hold(t,e){if(!this.model)return;const[o,i]=this._unproject(t.x,t.y),s={room:this.model.roomAt(o,i),mm:this.model.toMm(o,i),...e};this.dispatchEvent(new CustomEvent("map-hold",{detail:s,bubbles:!0,composed:!0}))}_onContextMenu(t){if(t.preventDefault(),window.clearTimeout(this._holdTimer),this._tapStart=void 0,Date.now()-this._held<1e3)return;this._held=Date.now();const e=this.getBoundingClientRect();this._hold(this._local(t),{x:t.clientX-e.left,y:t.clientY-e.top})}_onPointerUp(t){if(!this._pointers.has(t.pointerId))return;if(window.clearTimeout(this._holdTimer),this._pointers.delete(t.pointerId),this._holdPointer===t.pointerId&&(this._holdPointer=void 0),0===this._pointers.size&&(this._gesture=!1),2===this._pointers.size){const[t,e]=[...this._pointers.values()];this._pinchDist=Ri(t,e)}const e=this._tapStart;if(this._tapStart=void 0,"pointerup"!==t.type)return;if(!e||!this.model||Date.now()-e.t>600)return;const[o,i]=this._unproject(e.x,e.y),s={room:this.model.roomAt(o,i),mm:this.model.toMm(o,i)};this.dispatchEvent(new CustomEvent("map-tap",{detail:s,bubbles:!0,composed:!0}))}_mapTouches(t){const e=t.currentTarget;return[...t.touches].filter(t=>!e||e.contains(t.target))}_touchInfo(t){const e=this.getBoundingClientRect(),[o,i]=[t[0],t[1]].map(t=>({x:t.clientX,y:t.clientY})),s=Ni(o,i);return{mid:this._toFlat(s.x-e.left,s.y-e.top),dist:Ri(o,i)}}_mmAt(t){const e=this._local(t),[o,i]=this._unproject(e.x,e.y);return this.model.toMm(o,i)}_onShapeDown(t,e,o){"mouse"===t.pointerType&&0!==t.button||(t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId),this._drag={pointerId:t.pointerId,mode:o,start:this._mmAt(t),startPx:{x:t.clientX,y:t.clientY},slop:"mouse"===t.pointerType?2:8,moved:!1,t:Date.now(),original:e,current:e})}_onShapeMove(t){const e=this._drag;if(!e||e.pointerId!==t.pointerId)return;if(t.stopPropagation(),!e.moved&&Math.hypot(t.clientX-e.startPx.x,t.clientY-e.startPx.y)<e.slop)return;const[o,i]=this._mmAt(t),s="move"===e.mode?((t,e,o)=>({...t,points:[t.points[0]+e,t.points[1]+o,t.points[2]+e,t.points[3]+o]}))(e.original,o-e.start[0],i-e.start[1]):((t,e,o,i)=>{const s=[...t.points];if("rect"===t.kind){const r=0===e?s[2]:s[0],a=0===e?s[3]:s[1],n=Math.abs(o-r)<Si?r+Math.sign(o-r||1)*Si:o,l=Math.abs(i-a)<Si?a+Math.sign(i-a||1)*Si:i;return{...t,points:0===e?[n,l,r,a]:[r,a,n,l]}}return 0===e?(s[0]=o,s[1]=i):(s[2]=o,s[3]=i),{...t,points:s}})(e.original,e.mode,o,i);this._drag={...e,moved:!0,current:s}}_onShapeUp(t){const e=this._drag;if(e&&e.pointerId===t.pointerId&&(t.stopPropagation(),this._drag=void 0,"pointercancel"!==t.type)){if(!e.moved){if(Date.now()-e.t>600)return;const t={shape:e.original,mm:e.start};return void this.dispatchEvent(new CustomEvent("shape-tap",{detail:t,bubbles:!0,composed:!0}))}this.dispatchEvent(new CustomEvent("shape-change",{detail:e.current,bubbles:!0,composed:!0}))}}_deleteShape(t,e){t.stopPropagation(),this.dispatchEvent(new CustomEvent("shape-delete",{detail:e,bubbles:!0,composed:!0}))}_renderShapes(){if(!this.shapes.length)return Y;const t=this._matrix(),e=this.shapes.map(t=>this._drag?.original.id===t.id?this._drag.current:t);return((t,e)=>B`<svg
    class="shapes"
    @pointermove=${e.onMove}
    @pointerup=${e.onUp}
    @pointercancel=${e.onUp}
  >
    ${t.map(t=>{const[o,i,s,r]=t.points,a=e.project(o,i),n=e.project(s,r),l=o=>i=>e.onDown(i,t,o),c=(t,e)=>K`
        <circle class="handle" cx=${t[0]} cy=${t[1]} r="11" @pointerdown=${l(e)} />`;if("point"===t.kind)return K`<g class="target" transform="translate(${a[0]} ${a[1]})" @pointerdown=${l("move")}>
          <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
        </g>`;let d,h;if("rect"===t.kind){const c=e.project(s,i),p=e.project(o,r);d="background"===t.style?K`<polygon class="frame ${t.style}" points="${a} ${c} ${n} ${p}" />`:K`<polygon class="body ${t.style}" points="${a} ${c} ${n} ${p}" @pointerdown=${l("move")} />`,h=c}else d=K`<line class="body ${t.style}" x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]} @pointerdown=${l("move")} />`,h=[(a[0]+n[0])/2,(a[1]+n[1])/2-22];if("background"===t.style){const t=[(a[0]+n[0])/2,(a[1]+n[1])/2];return K`<g>${d}${c(a,0)}${c(n,1)}
          <g class="move-handle" transform="translate(${t[0]} ${t[1]})" @pointerdown=${l("move")}>
            <circle r="16" /><path d="M0 -10 L0 10 M-10 0 L10 0 M-3 -7 L0 -10 L3 -7 M-3 7 L0 10 L3 7 M-7 -3 L-10 0 L-7 3 M7 -3 L10 0 L7 3" />
          </g>
        </g>`}const p=t.label&&t.meta?.show?K`<text class="shape-label" x=${(a[0]+n[0])/2} y=${(a[1]+n[1])/2}>${t.label}</text>`:Y;return K`<g>
        ${d}${p}${c(a,0)}${c(n,1)}
        <g class="delete" transform="translate(${h[0]} ${h[1]})" role="button" tabindex="0" aria-label=${e.deleteLabel}
          @pointerdown=${t=>t.stopPropagation()} @click=${o=>e.onDelete(o,t)}
          @keydown=${o=>{["Enter"," ","Delete","Backspace"].includes(o.key)&&(o.preventDefault(),e.onDelete(o,t))}}>
          <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
        </g>
      </g>`})}
  </svg>`)(e,{project:(e,o)=>this._project(t,e,o),onDown:(t,e,o)=>this._onShapeDown(t,e,o),onMove:t=>this._onShapeMove(t),onUp:t=>this._onShapeUp(t),onDelete:(t,e)=>this._deleteShape(t,e),deleteLabel:this.deleteLabel})}_onWheel(t){if(this.locked)return;if(this.cooperative&&!t.ctrlKey)return void this._showHint(this.hintWheel);t.preventDefault(),this._located=!1;const e=this._local(t);this._zoomAt(Math.exp(.0015*-t.deltaY),e.x,e.y)}willUpdate(t){t.has("model")&&(this._renderGaveUp=void 0),t.has("native")&&this._nativeLoader.request(this.native),t.has("tilted")&&void 0!==t.get("tilted")&&this.isConnected&&(this._tilting=!0,window.clearTimeout(this._tiltTimer),this._tiltTimer=window.setTimeout(()=>this._tilting=!1,350)),t.has("insetBottom")&&void 0!==t.get("insetBottom")&&!this._userMoved&&this._refit(!0);const e=t.get("model"),o=!!e&&e.floorId!==this.model?.floorId||t.has("preview");if(this._fade.track(this._nativeActive,o||!this.isConnected),t.has("model")&&this.model){const e=t.get("model"),o=this.model,i=!!e&&e.floorId===o.floorId&&e.rotation===o.rotation,s=e?.bounds,r=!!e&&(s.x!==o.bounds.x||s.y!==o.bounds.y||s.w!==o.bounds.w||s.h!==o.bounds.h||e.left!==o.left||e.top!==o.top||e.height!==o.height||e.scale!==o.scale);i?r&&(this._userMoved?this._keepView(e,o):this._refit(!0)):(this._userMoved=!1,this._located=!1,this._refit(!0));const a=i&&!this.preview&&!t.has("preview");this._onRobot(o,a?e:void 0)}else t.has("preview")&&this.model&&this._onRobot(this.model,void 0)}_onRobot(t,e){const o=t.robot,i=performance.now();if(!o||!this._pose||!e)return this._pose=o??void 0,this._anim=void 0,void(this._pathShown=1/0);if(o.x===this._anim?.to.x&&o.y===this._anim?.to.y&&o.angle===this._anim?.to.angle)return;if(o.x===this._pose.x&&o.y===this._pose.y&&o.angle===this._pose.angle)return;const s=i-this._lastPoseAt;this._lastPoseAt&&s<1e4&&(this._interval=.6*this._interval+.4*s),this._lastPoseAt=i;const r=((o.angle-this._pose.angle)%360+540)%360-180;if(Math.hypot(o.x-this._pose.x,o.y-this._pose.y)>3e3)return this._pose=o,this._anim=void 0,void(this._pathShown=1/0);this._anim={from:{...this._pose},to:{x:o.x,y:o.y,angle:this._pose.angle+r},t0:i,dur:Math.min(6e3,Math.max(800,this._interval))},this._pathShown=e.path.reduce((t,e)=>t+e.points.length/2,0),cancelAnimationFrame(this._raf),this._raf=requestAnimationFrame(()=>this._tick())}_tick(){const t=this._anim;if(!t)return;const e=Math.min(1,(performance.now()-t.t0)/t.dur);if(this._pose={x:t.from.x+(t.to.x-t.from.x)*e,y:t.from.y+(t.to.y-t.from.y)*e,angle:t.from.angle+(t.to.angle-t.from.angle)*e},e>=1)return this._anim=void 0,this._pathShown=1/0,void this.requestUpdate();this._applyRobot(),this._raf=requestAnimationFrame(()=>this._tick())}_applyRobot(){const t=this._pose,e=this.model;if(!t||!e)return;const o=this.renderRoot.querySelector(".robot");o&&(o.style.transform=this._robotTransform(t));const i=this.renderRoot.querySelector(".tail");if(i){const[o,s]=e.toScreen(t.x,t.y);i.setAttribute("x2",String(o-e.bounds.x)),i.setAttribute("y2",String(s-e.bounds.y))}}_robotTransform(t){const e=this.model,[o,i]=this._project(this._matrix(),t.x,t.y);return`translate(${o}px, ${i}px) rotate(${e.screenAngle(t.angle)+si(e.rotation)}deg)`}get _nativeActive(){const t=this.native&&this.model?this._nativeLoader.shown:void 0,e=t&&((t,e)=>{const o=Zo(e);if(!o)return null;const i=((t,e)=>{const[o,i,s,r,a,n]=t,[l,c,d,h,p,u]=e;return[o*l+s*c,i*l+r*c,o*d+s*h,i*d+r*h,o*p+s*u+a,i*p+r*u+n]})((t=>{const e=t.scale/t.grid;return[e,0,0,-e,(-t.left/t.grid-t.bounds.x)*t.scale,(t.height+t.top/t.grid-t.bounds.y)*t.scale]})(t),o);return i.every(Number.isFinite)?`matrix(${i.map(t=>+t.toFixed(6)).join(",")})`:null})(this.model,t.toImage);return t&&e?{src:t.src,transform:e,hideRobot:!!t.hideRobot,hidePath:!!t.hidePath}:void 0}updated(){if(!this.isConnected)return;if(!this.model||!this.palette||!this._canvas)return;const t=this.tilted?220/this.model.grid:0;this.palette!==this._paletteRef&&(this._paletteRef=this.palette,this._paletteSerial++);const e=`${this.model.layersKey}:${this._paletteSerial}:${this.tilted}:${this.model.rotation}:${this.model.scale}`,o=`${e}:${this.model.rooms.map(t=>t.colorIndex).join(",")}`;if(void 0!==this._retryTimer||this._renderGaveUp===this.model)return;let i=!1,s=!1,r=!1;if(this._nativeActive?this._canvas.width&&void 0===this._clearTimer&&(this._clearTimer=window.setTimeout(()=>{this._clearTimer=void 0,this._nativeActive&&this._canvas&&(this._canvas.width=this._canvas.height=0,this._drawnKey="")},350)):(window.clearTimeout(this._clearTimer),this._clearTimer=void 0),!this._nativeActive&&(o!==this._drawnKey||this._canvas.width<=1)){r=!0;const e=((t,e,o,i=0)=>vi(()=>yi(t,e,o,i)))(this._canvas,this.model,this.palette,t);this._drawnKey=e?o:"",i=!e}const a=`${e}:${[...this.selected].join(",")}`;if(this._selectionCanvas&&a!==this._selectionKey&&Date.now()>=this._selectionRetryAt){r=!0;const e=((t,e,o,i,s=0)=>!i.size||e.wifi?(t.width=t.height=0,!0):vi(()=>{const r=gi(t,e,s);if(!r)throw new li;const a=ni(e).floors.filter(t=>"room"===jo(t)&&i.has(t)).map(t=>e.layers.get(t));a.length&&pi(r,a,e,o.selected),fi(r,e,o,s,!0)}))(this._selectionCanvas,this.model,this.palette,this.selected,t);this._selectionKey=e?a:"",s=!e,e||(this._selectionCanvas.width=this._selectionCanvas.height=0)}if(i||s){const t=Ro,e=((t,e)=>t||"give-up"!==e?e:"selection-later")(i,((t,e,o)=>t.scale>Po(t.bounds.w,t.bounds.h,o)?"rebuild":o<e?"retry":"give-up")(this.model,t,((t=Date.now())=>(Vo=t,Ro=Math.max(15e5,Math.floor(Ro/2))))()));if("selection-later"===e)return this._selectionRetryAt=Date.now()+3e4,window.clearTimeout(this._selectionTimer),void(this._selectionTimer=window.setTimeout(()=>{this._selectionTimer=void 0,this.requestUpdate()},3e4));if("give-up"===e)return void(this._renderGaveUp=this.model);"rebuild"===e&&this.dispatchEvent(new CustomEvent("map-too-large",{bubbles:!0,composed:!0})),this._retryTimer=window.setTimeout(()=>{this._retryTimer=void 0,this.requestUpdate()},1e3)}else r&&((t=Date.now())=>{Ro<No&&t-Vo>=6e5&&(Vo=t,Ro=Math.min(No,2*Ro))})()}_polygon(t){const e=this.model;return t.map(([t,o])=>{const[i,s]=e.toScreen(t,o);return`${i-e.bounds.x},${s-e.bounds.y}`}).join(" ")}_overlay(){const t=this.model,e=this.palette,{bounds:o}=t,i=(e,i)=>{const[s,r]=t.toScreen(e,i);return`${s-o.x},${r-o.y}`},s=this._nativeActive;return K`
      <svg class="overlay" viewBox="0 0 ${o.w} ${o.h}" preserveAspectRatio="none">
        ${this.background?this._renderBackground(this.background):Y}
        ${s?.hidePath?Y:this._renderPath(i,e.path)}
        ${s?Y:Eo([t,this.hideRestrictions],()=>this._staticOverlay(i))}
        ${this.hideRestrictions?Y:Eo([t,this.cleaningZones],()=>this.cleaningZones.map(t=>this._furniture(i,t,"cleaning-zone")))}
      </svg>`}_furniture(t,e,o="furniture"){const i=this.model.grid,[s,r]=t(e.x,e.y).split(",").map(Number),a=e.width/i,n=e.height/i;return K`<rect class=${o} x=${s-a/2} y=${r-n/2} width=${a} height=${n} rx="0.6"
      transform="rotate(${-e.angle} ${s} ${r})" />`}_renderBackground(t){const e=((t,e)=>{const[o,i]=t.toScreen(e.x,e.y),s=e.width*e.scale/t.grid,r=e.height*e.scale/t.grid,a=o-t.bounds.x,n=i-t.bounds.y;return{x:a-s/2,y:n-r/2,w:s,h:r,cx:a,cy:n,rotate:-e.angle}})(this.model,t);return K`<image class="background" href=${(t=>`/api/image/serve/${t.image_id}/original`)(t)} x=${e.x} y=${e.y} width=${e.w} height=${e.h}
      preserveAspectRatio="none" opacity=${t.opacity} transform="rotate(${e.rotate} ${e.cx} ${e.cy})" />`}_staticOverlay(t){const e=this.model;return K`
        ${(e.carpets??[]).map((o,i)=>{if(e.carpetHidden[i])return Y;if(!e.carpetEllipses[i])return K`<polygon points=${this._polygon(o)} class="carpet" />`;const s=o.map(([e,o])=>t(e,o).split(",").map(Number)),r=s.map(t=>t[0]),a=s.map(t=>t[1]),[n,l,c,d]=[Math.min(...r),Math.max(...r),Math.min(...a),Math.max(...a)];return K`<ellipse cx=${(n+l)/2} cy=${(c+d)/2} rx=${(l-n)/2} ry=${(d-c)/2} class="carpet" />`})}
        ${e.ramps.map(t=>K`<polygon points=${this._polygon(t)} class="ramp" />`)}
        ${e.furnitures.map(e=>this._furniture(t,e))}
        ${this.hideRestrictions?Y:e.noGo.map(t=>K`<polygon points=${this._polygon(t)} class="no-go" />`)}
        ${this.hideRestrictions?Y:e.noMop.map((t,o)=>e.noMopHidden[o]?Y:K`<polygon points=${this._polygon(t)} class="no-mop" />`)}
        ${e.activeAreas.map(t=>K`<polygon points=${this._polygon(t)} class="active" />`)}
        ${[...this.hideRestrictions?[]:(e.virtualThresholds??[]).map(t=>[t,"threshold"]),...e.passableThresholds.map(t=>[t,"threshold passable"]),...e.impassableThresholds.map(t=>[t,"threshold impassable"])].map(([[e,o,i,s],r])=>{const[a,n]=[t(e,o).split(","),t(i,s).split(",")];return K`<line x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]} class=${r} />`})}
        ${(this.hideRestrictions?[]:e.walls).map(([e,o,i,s])=>{const[r,a]=[t(e,o).split(","),t(i,s).split(",")];return K`<line x1=${r[0]} y1=${r[1]} x2=${a[0]} y2=${a[1]} class="wall" />`})}`}_renderPath(t,e){const o=this.palette,i=Eo([this.model,this._pathShown,e,o.cleaned,o.cleanedOpacity],()=>this._pathBody(t,e));return K`${i}${this._pathTail(t,e)}`}_pathLines(t){const e=this.model;let o=this._pathShown;const i=[];for(const s of e.path){const e=[];for(let i=0;i+1<s.points.length&&o>0;i+=2,o--)e.push(t(s.points[i],s.points[i+1]).split(",").map(Number));e.length&&i.push({cleaning:Do(s.type),pts:e})}return i}_lastPathPoint(){let t,e=this._pathShown;for(const o of this.model.path){const i=Math.min(Math.floor(o.points.length/2),e);if(i>0&&(t=[o.points[2*(i-1)],o.points[2*(i-1)+1]]),e-=i,e<=0)break}return t}_pathTail(t,e){const o=this._pose;if(!this._anim||!o)return Y;const i=this._lastPathPoint();if(!i)return Y;const[s,r]=t(i[0],i[1]).split(","),[a,n]=t(o.x,o.y).split(",");return K`<line class="tail" x1=${s} y1=${r} x2=${a} y2=${n} stroke=${e}
      stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`}_pathBody(t,e){const o=this.model,i=this.palette,s=this._pathLines(t),r=s.reduce((t,e)=>t+e.pts.length,0),a=240/o.grid,n=K`<g opacity=${i.cleanedOpacity}>
      ${s.filter(t=>t.cleaning&&t.pts.length>1).map(t=>K`<path d=${Vi(t.pts)} fill="none" stroke=${i.cleaned} stroke-width=${a}
          stroke-linejoin="round" stroke-linecap="round" />`)}
    </g>`;let l=0;const c=Math.max(8,Math.ceil(r/6)),d=s.flatMap(t=>{const o=[];for(let i=0;i<t.pts.length-1;i+=c){const s=t.pts.slice(i,i+c+1),a=.3+.7*Math.min(1,(l+i+s.length)/Math.max(1,r));o.push(K`<path d=${Vi(s)} fill="none" stroke=${e} stroke-opacity=${a.toFixed(2)}
          stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
          stroke-dasharray=${t.cleaning?"none":"4 3"} />`)}return l+=t.pts.length,o});return K`${n}${d}`}_labels(){const t=this.model,e=this._matrix(),o=this._tiltMatrix(),i=this._nativeActive?(t=>{const e=Math.round(t.rotation/90)%2!=0;return Math.max(3,Math.min(12,.027*(e?t.height:t.width)))})(t)*t.scale*this._scale+14:0,s=(t,i)=>{const[s,r]=this._project(e,t,i);if(!o)return[s,r];const a=o.transformPoint(new DOMPoint(s,r,0,1));return[a.x/a.w,a.y/a.w]},r=this.hideRestrictions?[]:this.cleaningZones.filter(t=>t.show_name).map(t=>{const[e,o]=s(t.x,t.y);return B`<div class="label zone-name" style="transform:translate(${e}px, ${o}px) translate(-50%, -50%)">${t.name}</div>`}),a=t.rooms.filter(t=>!t.hidden).map(t=>{let[s,r]=this._project(e,t.x,t.y);if(r+=i,o){const t=o.transformPoint(new DOMPoint(s,r,0,1));[s,r]=[t.x/t.w,t.y/t.w]}const a=this.selected.has(t.id),n=this.orderOverride?this.orderOverride.get(t.id)??0:this.showOrder?t.order:0,l=n>0?B`<span class="order">${n}</span>`:Y,c=this.roomStates?.size?this.roomStates.get(t.id)??"out":"",d="done"===c?B`<span class="done-mark">✓</span>`:"current"===c?B`<span class="pulse"></span>`:Y;return B`<div class="label ${a?"selected":""} ${c}" style="transform:translate(${s}px, ${r}px) translate(-50%, -50%)">${d}${l}${t.name}</div>`});return[...a,...r]}_markers(){const t=this.model,e=this._matrix(),o=this._nativeActive,i=!!o,s=t.charger&&!i?(()=>{const[o,i]=this._project(e,t.charger.x,t.charger.y);return B`<div class="marker charger" style="transform:translate(${o}px, ${i}px)">${Mi}</div>`})():Y,r=t.wifi&&t.router&&!i?(()=>{const[o,i]=this._project(e,t.router.x,t.router.y);return B`<div class="marker charger" style="transform:translate(${o}px, ${i}px)">${Ai}</div>`})():Y,a=t.activePoints.map(([t,o])=>{const[i,s]=this._project(e,t,o);return B`<div class="marker target" style="transform:translate(${i}px, ${s}px)"><span></span></div>`}),n=this._pose??t.robot,l=n&&!o?.hideRobot?B`<div class="marker robot" style="transform:${this._robotTransform(n)}">${Ci}</div>`:Y,c=t.obstacles.map(t=>{const[o,i]=this._project(e,t.x,t.y);return B`<button
        class="obstacle ${t.hasPicture?"photo":""}"
        aria-label=${this.obstacleName?.(t.type)??this.obstacleLabel}
        style="transform:translate(${o}px, ${i}px) translate(-50%, -50%)"
        @pointerdown=${t=>t.stopPropagation()}
        @click=${()=>this.dispatchEvent(new CustomEvent("obstacle-tap",{detail:t,bubbles:!0,composed:!0}))}
      ></button>`});return B`${c}${r}${s}${a}${l}`}render(){if(!this.model||!this.palette)return Y;const[t,e]=this._stageSize,o=_i(this.model,this.tilted?220/this.model.grid:0),i=this._nativeActive,s=i??this._fade.leaving,r=o?`inset:-${o}px;width:calc(100% + ${2*o}px);height:calc(100% + ${2*o}px)`:"";return B`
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
            ${s?B`<img class="native" src=${s.src} alt="" draggable="false" style="transform:${s.transform}" />`:Y}
            <canvas class="base ${i?"under-native":""}" style=${r}></canvas>
            <canvas class="selection ${i?"over-native":""}" style=${r}></canvas>
            ${this._overlay()}
          </div>
          <div class="markers">${this._markers()}</div>
          ${this._renderShapes()}
        </div>
        <div class="markers labels ${this._tilting?"tilting":""}">${this._labels()}</div>
        <div class="hint-live" aria-live="polite">${this._hint?B`<div class="hint">${this._hint}</div>`:Y}</div>
        ${this._renderGaveUp!==this.model||i?Y:B`<div class="hint" role="status">${this.renderFailedLabel}</div>`}
      </div>
    `}};Pi.styles=Di,i([bt({attribute:!1})],Pi.prototype,"model",void 0),i([bt({attribute:!1})],Pi.prototype,"palette",void 0),i([bt({attribute:!1})],Pi.prototype,"selected",void 0),i([bt({attribute:!1})],Pi.prototype,"shapes",void 0),i([bt({type:Boolean})],Pi.prototype,"hideRestrictions",void 0),i([bt({type:Boolean})],Pi.prototype,"showOrder",void 0),i([bt({attribute:!1})],Pi.prototype,"orderOverride",void 0),i([bt({type:Boolean,reflect:!0})],Pi.prototype,"cooperative",void 0),i([bt({type:Boolean,reflect:!0})],Pi.prototype,"locked",void 0),i([bt({attribute:!1})],Pi.prototype,"roomStates",void 0),i([bt({type:Boolean,reflect:!0})],Pi.prototype,"tilted",void 0),i([bt({type:Number})],Pi.prototype,"insetBottom",void 0),i([bt({type:Boolean})],Pi.prototype,"preview",void 0),i([bt({attribute:!1})],Pi.prototype,"native",void 0),i([bt({attribute:!1})],Pi.prototype,"background",void 0),i([bt({attribute:!1})],Pi.prototype,"cleaningZones",void 0),i([ft()],Pi.prototype,"_hint",void 0),i([ft()],Pi.prototype,"_tilting",void 0),i([ft()],Pi.prototype,"_scale",void 0),i([ft()],Pi.prototype,"_tx",void 0),i([ft()],Pi.prototype,"_ty",void 0),i([ft()],Pi.prototype,"_gesture",void 0),i([ft()],Pi.prototype,"_drag",void 0),i([vt("canvas.base")],Pi.prototype,"_canvas",void 0),i([vt("canvas.selection")],Pi.prototype,"_selectionCanvas",void 0),i([ft()],Pi.prototype,"_renderGaveUp",void 0),i([bt({attribute:!1})],Pi.prototype,"hintTouch",void 0),i([bt({attribute:!1})],Pi.prototype,"hintWheel",void 0),i([bt({attribute:!1})],Pi.prototype,"renderFailedLabel",void 0),i([bt({attribute:!1})],Pi.prototype,"obstacleLabel",void 0),i([bt({attribute:!1})],Pi.prototype,"obstacleName",void 0),i([bt({attribute:!1})],Pi.prototype,"deleteLabel",void 0),Pi=i([mt("dc-map-view")],Pi);const Ii=(t,e)=>t?.key===e.key;class Oi{constructor(t){this._onChange=t}model(t){if(t)return this._entry?.source===t?this._entry.model:t}shrink(t){this._entry={source:t,model:(this.model(t)??t).rebuilt()},this._onChange()}forget(t){this._entry&&this._entry.source!==t&&(this._entry=void 0)}}const ji=t=>t*Math.PI/180,Ui=t=>{const e=ji(t.angle),o=Math.abs(t.width/2*Math.cos(e))+Math.abs(t.height/2*Math.sin(e)),i=Math.abs(t.width/2*Math.sin(e))+Math.abs(t.height/2*Math.cos(e));return[t.x-o,t.y-i,t.x+o,t.y+i]},Fi=t=>{const e=t.map(t=>t[0]),o=t.map(t=>t[1]);return[Math.min(...e),Math.min(...o),Math.max(...e),Math.max(...o)]},Wi=([t,e,o,i])=>(o-t)*(i-e),qi=new WeakMap,Zi=(t,e,o)=>{const i=(t=>{let e=qi.get(t);if(e)return e;e=new Set;const o=t.layers.get(Io)??[];for(let i=0;i+2<o.length;i+=3)for(let s=0;s<o[i+2];s++)e.add(o[i+1]*t.width+o[i]+s);return qi.set(t,e),e})(t);if(!i.size)return null;const s=t.width,r=Math.floor((e-t.left)/t.grid),a=Math.floor((o-t.top)/t.grid);let n=-1;for(let e=0;e<=1&&n<0;e++)for(const[o,l]of e?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]:[[0,0]]){const e=r+o,c=a+l;if(e>=0&&e<s&&c>=0&&c<t.height&&i.has(c*s+e)){n=c*s+e;break}}if(n<0)return null;let[l,c,d,h]=[1/0,1/0,-1/0,-1/0];const p=new Set([n]),u=[n];for(;u.length;){const e=u.pop(),o=e%s,r=(e-o)/s;l=Math.min(l,o),d=Math.max(d,o),c=Math.min(c,r),h=Math.max(h,r);for(let e=-1;e<=1;e++)for(let a=-1;a<=1;a++){const n=o+a,l=r+e,c=l*s+n;n<0||n>=s||l<0||l>=t.height||p.has(c)||!i.has(c)||(p.add(c),u.push(c))}}const m=t.grid;return[t.left+l*m,t.top+c*m,t.left+(d+1)*m,t.top+(h+1)*m]},Bi=([t,e,o,i])=>{const s=(t,e)=>{if(e-t>=Si)return[Math.round(t),Math.round(e)];const o=(t+e)/2;return[Math.round(o-200),Math.round(o+200)]},[r,a]=s(t,o),[n,l]=s(e,i);return[r,n,a,l]},Ki=(t,e,o,i)=>{const s=[...t.furnitures,...e].filter(t=>((t,e,o)=>{const i=ji(t.angle),s=e-t.x,r=o-t.y,a=s*Math.cos(i)+r*Math.sin(i),n=-s*Math.sin(i)+r*Math.cos(i);return Math.abs(a)<=t.width/2&&Math.abs(n)<=t.height/2})(t,o,i)).map(Ui),r=[...(t.carpets??[]).filter((e,o)=>!t.carpetHidden[o]),...t.detectedCarpets].filter(t=>((t,e,o)=>{let i=!1;for(let s=0,r=t.length-1;s<t.length;r=s++){const[a,n]=t[s],[l,c]=t[r];n>o!=c>o&&e<(l-a)*(o-n)/(c-n)+a&&(i=!i)}return i})(t,o,i)).map(Fi),a=s.length?s:r;if(a.length)return Bi(a.reduce((t,e)=>Wi(e)<Wi(t)?e:t));const n=Zi(t,o,i);return n?Bi(n):null},Gi=(t,e)=>t.some(t=>t.points.every((t,o)=>Math.round(t)===e[o])),Yi=[{type:1,label:"fur_single_bed",w:900,h:2e3},{type:2,label:"fur_double_bed",w:1600,h:2e3},{type:3,label:"fur_armchair",w:800,h:800},{type:4,label:"fur_sofa2",w:1500,h:900},{type:5,label:"fur_sofa3",w:2100,h:900},{type:6,label:"fur_dining_table",w:1600,h:900},{type:8,label:"fur_coffee_table",w:1100,h:600},{type:9,label:"fur_toilet",w:400,h:700},{type:11,label:"fur_pet_bed",w:700,h:600},{type:12,label:"fur_food_bowl",w:300,h:300},{type:14,label:"fur_fridge",w:700,h:700},{type:15,label:"fur_washing_machine",w:600,h:600},{type:18,label:"fur_tv_cabinet",w:1800,h:450},{type:21,label:"fur_wardrobe",w:1500,h:600},{type:26,label:"fur_table",w:1200,h:700}],Xi=new Set,Ji={shapes:[],selected:Xi,hideRestrictions:!1};class Qi extends pt{constructor(){super(...arguments),this.localFloor=uo,this._busy=!1}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:ce(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}t(t,e){return zt(this.hass,t,e)}get vacuum(){return Ut(this.hass,this.device)}entity(t,e){const o=this.device&&Ot(this.device,t,e);return o?this.hass?.states[o]:void 0}format(t,e){return this.hass?.formatEntityState?.(t,e)??e??t.state}isDirty(){return!1}mapState(){return Ji}onMapTap(t){}onShapeChange(t){}onShapeDelete(t){}onShapeTap(t,e){}onOverrideClose(){}stableMapState(){const t=this.mapState(),e=this._lastState;return e&&((t,e)=>t===e||t.length===e.length&&t.every((t,o)=>t===e[o]))(e.shapes,t.shapes)&&e.selected===t.selected&&e.hideRestrictions===t.hideRestrictions&&e.override===t.override&&e.order===t.order&&e.background===t.background?e:(this._lastState=t,t)}updated(){const t=this._lastState;this.stableMapState()!==t&&this.dispatchEvent(new CustomEvent("map-state-changed",{bubbles:!0,composed:!0}))}}i([bt({attribute:!1})],Qi.prototype,"hass",void 0),i([bt({attribute:!1})],Qi.prototype,"device",void 0),i([bt({attribute:!1})],Qi.prototype,"model",void 0),i([bt({attribute:!1})],Qi.prototype,"mapView",void 0),i([bt({attribute:!1})],Qi.prototype,"localFloor",void 0),i([ft()],Qi.prototype,"_busy",void 0),i([ft()],Qi.prototype,"_message",void 0);const ts=c`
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
`,es=(t,e,o,i)=>{const s=t.filter(t=>!t.hidden);return s.length?B`<div class="actions" role="group" aria-label=${o}>
    ${s.map(t=>{const o=e.has(t.id);return B`<button class="btn ${o?"primary":"outline"}" aria-pressed=${o?"true":"false"} @click=${()=>i({room:t.id,mm:[t.x,t.y]})}>
        ${t.name}
      </button>`})}
  </div>`:""},os=(t,e,o,i,s)=>B`
  <div class="row">
    <span class="row-label">${t} ${e}</span>
    <div class="segmented" role="group" aria-label=${e}>
      ${o.map(t=>B`<button class=${t.value===i?"on":""} aria-pressed=${t.value===i?"true":"false"} @click=${()=>s(t.value)}>
            ${t.label}
          </button>`)}
    </div>
  </div>
`,is=(t,e,o,i)=>os(t,e,[1,2,3].map(t=>({value:t,label:`${t}×`})),o,i),ss=(t,e,o,i,s,r)=>B`<h3 class="block-title fold-title">
      <button class="fold" aria-expanded=${i?"true":"false"} aria-controls=${s} @click=${r}>
        <span class="grow">${void 0===e?t:`${t} (${e})`}</span>
        <span class="chevron ${i?"open":""}">${eo(Ce,20)}</span>
      </button>
    </h3>
    ${o?B`<div class="hint fold-desc">${o}</div>`:Y}`,rs=(t,e,o)=>B`<div id=${e} class="fold-body ${t?"open":""}" ?inert=${!t} aria-hidden=${t?"false":"true"}>
    <div class="fold-inner">${o}</div>
  </div>`,as=(t,e,o,i)=>B`<div class="segmented" role="group" aria-label=${o}>
    ${t.map((t,o)=>{const s=e.includes(o);return B`<button class=${s?"on":""} aria-pressed=${s?"true":"false"} @click=${()=>i(((t,e)=>t.includes(e)?t.filter(t=>t!==e):[...t,e].sort((t,e)=>t-e))(e,o))}>${t}</button>`})}
  </div>`,ns=t=>t?.text?B`<div role="status" aria-live="polite" class="message ${t.error?"error":""}">${t.text}</div>`:Y,ls=t=>ns(t?{text:t,error:!0}:void 0),cs=(t,e,o)=>B`<button class="switch ${t?"on":""}" role="switch" aria-checked=${t?"true":"false"} aria-label=${o??""} @click=${e}></button>`,ds=t=>e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),t())},hs=(t,e,o)=>{const i=t.target;o.catch(()=>{i.value=e})},ps=t=>{t.catch(()=>{})},us=(t,e)=>{const o=t.attributes.friendly_name??t.entity_id;if(e&&o.startsWith(`${e} `)){const t=o.slice(e.length+1);return t.charAt(0).toUpperCase()+t.slice(1)}return o},ms=t=>!(!t||"unavailable"===t.state||Array.isArray(t.attributes.options)&&t.attributes.options.length<2),_s=(t,e,o)=>t.formatEntityState?.(e,o)??o??e.state,gs=(t,e,o,i)=>{const s=e.entity_id.split(".")[0],r=e.entity_id;switch(s){case"switch":return B`<div class="item">
        <div class="grow title">${o}</div>
        ${cs("on"===e.state,()=>ps(t.callService("switch","toggle",{entity_id:r})),o)}
      </div>`;case"select":{const i=e.attributes.options??[],s=e=>t.callService("select","select_option",{entity_id:r,option:e});return i.length<=4?B`<div class="row">
          <span class="row-label">${o}</span>
          <div class="segmented" role="group" aria-label=${o}>
            ${i.map(o=>B`<button class=${e.state===o?"on":""} aria-pressed=${e.state===o?"true":"false"} @click=${()=>ps(s(o))}>
                  ${_s(t,e,o)}
                </button>`)}
          </div>
        </div>`:B`<div class="item">
        <div class="grow title">${o}</div>
        <select aria-label=${o} @change=${t=>hs(t,e.state,s(t.target.value))}>
          ${i.includes(e.state)?Y:B`<option value="" disabled selected>—</option>`}
          ${i.map(o=>B`<option value=${o} ?selected=${e.state===o}>${_s(t,e,o)}</option>`)}
        </select>
      </div>`}case"number":{const i=e.attributes,s=i.unit_of_measurement?` ${i.unit_of_measurement}`:"";return B`<div class="row">
        <span class="row-label">${o} · <b>${e.state}${s}</b></span>
        <input
          type="range"
          min=${i.min??0}
          max=${i.max??100}
          step=${i.step??1}
          aria-label=${o}
          .value=${e.state}
          @change=${o=>hs(o,e.state,t.callService("number","set_value",{entity_id:r,value:Number(o.target.value)}))}
        />
      </div>`}case"time":return B`<div class="item">
        <div class="grow title">${o}</div>
        <input
          type="time"
          aria-label=${o}
          .value=${e.state.slice(0,5)}
          @change=${o=>hs(o,e.state.slice(0,5),t.callService("time","set_value",{entity_id:r,time:`${o.target.value}:00`}))}
        />
      </div>`;case"button":return B`<button
        class="btn outline"
        @click=${()=>{i&&!confirm(i(o))||ps(t.callService("button","press",{entity_id:r}))}}
      >
        ${o}
      </button>`;default:return Y}},bs=["cleangenius","cleangenius_mode","cleaning_mode","water_volume","mop_pad_humidity","cleaning_route","mopping_type"],fs=[...bs,"carpet_cleaning","mop_pressure","mop_temperature","wider_corner_coverage","mop_pad_swing","auto_recleaning","auto_rewashing"],vs=["customized_cleaning","cleaning_sequence","carpet_boost","intensive_carpet_cleaning","clean_carpets_first","max_suction_power","ultra_clean_mode","side_reach","mop_extend","gap_cleaning_extension","mopping_under_furnitures","floor_direction_cleaning","pet_focused_cleaning","stain_avoidance","tight_mopping","mopping_with_detergent"],ys=70,ws={ArrowUp:{x:0,y:-70},ArrowDown:{x:0,y:ys},ArrowLeft:{x:-70,y:0},ArrowRight:{x:ys,y:0}},xs={KeyW:ws.ArrowUp,KeyS:ws.ArrowDown,KeyA:ws.ArrowLeft,KeyD:ws.ArrowRight},$s=t=>ws[t.key]??xs[t.code];let ks=class extends pt{constructor(){super(...arguments),this._knob={x:0,y:0},this._active=!1,this._queue=Promise.resolve(),this._pending=!1,this._origin={x:0,y:0},this._onHidden=()=>{document.hidden&&this._stop()}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this._onHidden)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._onHidden),this._stop()}_send(t,e,o=!1){const i=this.hass,s=this.entityId;if(i&&s){if(!o){if(this._pending)return;this._pending=!0}this._queue=this._queue.then(async()=>{o||(this._pending=!1),(o||this._active)&&await Bt(i,"vacuum_remote_control_move_step",s,{velocity:t,rotation:e})}).catch(t=>{o||(this._pending=!1),this._error=zt(i,"remote_failed",{error:ce(t,i)}),this._active&&this._stop()})}}_command(){const{x:t,y:e}=this._knob;this._send(Math.round(-e/ys*300),Math.round(-t/ys*120))}_start(){this._error=void 0,this._active=!0,this._command(),this._timer=window.setInterval(()=>this._command(),400)}_keyDown(t){const e=(t=>t.ctrlKey||t.altKey||t.metaKey?void 0:$s(t))(t);e&&(t.preventDefault(),this._knob=e,this._active||this._start())}_keyUp(t){$s(t)&&this._stop()}_down(t){if(this._active||!t.isPrimary)return;const e=t.currentTarget;e.setPointerCapture(t.pointerId);const o=e.getBoundingClientRect();this._origin={x:o.left+o.width/2,y:o.top+o.height/2},this._move(t),this._start()}_move(t){if(!this._active)return;let e=t.clientX-this._origin.x,o=t.clientY-this._origin.y;const i=Math.hypot(e,o);i>ys&&(e=e/i*ys,o=o/i*ys),this._knob={x:e,y:o}}_stop(){this._timer&&window.clearInterval(this._timer),this._timer=void 0,this._active&&this._send(0,0,!0),this._active=!1,this._knob={x:0,y:0}}render(){return B`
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
        aria-label=${zt(this.hass,"remote_label")}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
      ${this._error?B`<div class="error" role="alert">${this._error}</div>`:""}
    `}};ks.styles=c`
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
  `,i([bt({attribute:!1})],ks.prototype,"hass",void 0),i([bt()],ks.prototype,"entityId",void 0),i([ft()],ks.prototype,"_knob",void 0),i([ft()],ks.prototype,"_active",void 0),i([ft()],ks.prototype,"_error",void 0),ks=i([mt("dc-remote")],ks);const Cs=5,As=1500;let Ms=class extends Qi{constructor(){super(...arguments),this._mode="all",this._selected=Xi,this._zones=[],this._repeats=1,this._remote=!1,this._pointShapes={shapes:[]},this._sending=!1}willUpdate(t){super.willUpdate?.(t);const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._selected=Xi,this._zones=[],this._target=void 0),this._mapId=e)}mapState(){if("point"!==this._mode)return{shapes:this._zones,selected:this._selected,hideRestrictions:!1};const t=this._target;return this._pointShapes.target!==t&&(this._pointShapes={target:t,shapes:t?[t]:[]}),{shapes:this._pointShapes.shapes,selected:this._selected,hideRestrictions:!1}}onMapTap(t){if("point"===this._mode)return void(this._target=((t,e)=>({id:Li(),kind:"point",style:"target",points:[Math.round(t),Math.round(e),Math.round(t),Math.round(e)]}))(t.mm[0],t.mm[1]));if("zone"===this._mode)return void this._objectTap(t.mm);if("rooms"!==this._mode||!t.room)return;Lo("selection");const e=new Set(this._selected);e.has(t.room)?e.delete(t.room):e.add(t.room),this._selected=e}_objectTap([t,e]){const o=this.model?Ki(this.model,Co(this.localFloor),t,e):null;o&&this._toggleObjectZone(o)}_toggleObjectZone(t){const e=((t,e,o,i)=>{const s=t.find(t=>Gi([t],e));if(s)return t.filter(t=>t!==s);const r={id:Li(),kind:"rect",style:"zone",points:[...e]};return 1===t.length&&t[0].id===o?[r]:t.length>=i?t:[...t,r]})(this._zones,t,this._autoZone,5);e!==this._zones&&(Lo("selection"),this._zones=e,this._autoZone=void 0)}_objects(){if(!this.model)return[];const t=this.model,e=((t,e)=>{const o=(e,o)=>t.roomAt(...t.toScreen(e,o)),i=e.map(t=>({kind:"zone",type:0,name:t.name,room:o(t.x,t.y),zone:Bi(Ui(t))})),s=t.furnitures.map(t=>({kind:"furniture",type:t.type,room:o(t.x,t.y),zone:Bi(Ui(t))})),r=[...(t.carpets??[]).filter((e,o)=>!t.carpetHidden[o]),...t.detectedCarpets].map(t=>{const e=Fi(t);return{kind:"carpet",type:0,room:o((e[0]+e[2])/2,(e[1]+e[3])/2),zone:Bi(e)}}),a=new Map(t.rooms.map((t,e)=>[t.id,e])),n=t=>a.get(t.room)??Number.MAX_SAFE_INTEGER;return[...i,...[...s,...r].sort((t,e)=>n(t)-n(e)||t.zone[0]-e.zone[0]||t.zone[1]-e.zone[1])]})(t,Co(this.localFloor)).map(e=>{if("zone"===e.kind)return{object:e,label:e.name??""};const o=this.t("carpet"===e.kind?"object_carpet":(i=e.type,Yi.find(t=>t.type===i)?.label??"object_furniture"));var i;const s=t.rooms.find(t=>t.id===e.room)?.name;return{object:e,label:s?`${o} · ${s}`:o}}),o=new Map;for(const t of e)o.set(t.label,(o.get(t.label)??0)+1);const i=new Map;return e.map(t=>{if((o.get(t.label)??0)<2)return t;const e=(i.get(t.label)??0)+1;return i.set(t.label,e),{...t,label:`${t.label} ${e}`}})}_renderObjects(){const t=this._objects();if(!t.length)return Y;const e=this._zones.length>=5;return B`<div class="hint">${this.t("zone_objects")}</div>
      <div class="actions" role="group" aria-label=${this.t("zone_objects")}>
      ${t.map(({object:t,label:o})=>{const i=Gi(this._zones,t.zone);return B`<button class="btn ${i?"primary":"outline"}" aria-pressed=${i?"true":"false"} ?disabled=${!i&&e} @click=${()=>this._toggleObjectZone(t.zone)}>
          ${o}
        </button>`})}
    </div>`}onShapeTap(t,e){"zone"===this._mode&&"zone"===t.style&&this._objectTap(e)}onShapeChange(t){"point"!==t.kind?(this._zones=this._zones.map(e=>e.id===t.id?t:e),t.id===this._autoZone&&(this._autoZone=void 0)):this._target=t}onShapeDelete(t){this._zones=this._zones.filter(e=>e.id!==t.id)}selectRoom(t){"rooms"!==this._mode&&this._setMode("rooms"),this._selected.has(t)||(this._selected=new Set([...this._selected,t]))}_setMode(t){this._mode=t,"rooms"!==t&&(this._selected=Xi),"zone"!==t&&(this._zones=[]),"point"!==t&&(this._target=void 0),"zone"!==t||this._zones.length||(this._addZone(),this._autoZone=this._zones[0]?.id)}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[t,e]=this.mapView.centerMm(),o=300*this._zones.length;this._zones=[...this._zones,Ti(t+o,e-o,1500,"zone")]}async _start(){if(!this._sending){this._sending=!0;try{await this._startNow()}catch{}finally{this._sending=!1}}}async _startNow(){const t=this.vacuum;t&&this.hass&&(lo(t)||"all"===this._mode?await Zt(this.hass,"start",t.entity_id):"zone"===this._mode&&this._zones.length?await Bt(this.hass,"vacuum_clean_zone",t.entity_id,{zone:this._zones.map(Ei),repeats:this._repeats}):"rooms"===this._mode&&this._selected.size&&await Bt(this.hass,"vacuum_clean_segment",t.entity_id,{segments:[...this._selected],repeats:this._repeats}))}async _point(t){const e=this.vacuum,o=this._target;if(!e||!o||!this.hass||this._sending)return;if(no(e)&&!confirm(this.t("replace_task_confirm")))return;const[i,s]=o.points;this._sending=!0;try{t?await Bt(this.hass,"vacuum_clean_spot",e.entity_id,{points:[[i,s]],repeats:this._repeats}):await Bt(this.hass,"vacuum_goto",e.entity_id,{x:i,y:s})}catch{}finally{this._sending=!1}}_call(t){const e=this.vacuum;e&&this.hass&&Zt(this.hass,t,e.entity_id).catch(()=>{})}_renderModes(){return bs.map(t=>{const e=this.entity("select",t);if(!ms(e))return Y;const o=e.attributes.options;return os(Y,us(e,this.device?.name),o.map(t=>({value:t,label:this.format(e,t)})),e.state,t=>this.hass?.callService("select","select_option",{entity_id:e.entity_id,option:t}))})}_renderSuction(){const t=this.entity("select","suction_level"),e=t?.attributes.options??[];return t&&e.length?os(eo(Ee,18),this.t("suction"),e.map(e=>({value:e,label:this.format(t,e)})),t.state,e=>this.hass?.callService("select","select_option",{entity_id:t.entity_id,option:e})):Y}_renderRoomList(){return es(this.model?.rooms??[],this._selected,this.t("mode_rooms"),t=>this.onMapTap(t))}_renderShortcuts(){const t=Object.entries(this.device?.entities.button??{}).map(([t,e])=>({id:Number(/^shortcut_(\d+)$/.exec(t)?.[1]),state:this.hass?.states[e]})).filter(t=>Number.isFinite(t.id)&&ms(t.state));if(!t.length)return Y;const e=oe(this.hass);return B`
      <div class="row-label">${this.t("shortcuts")}</div>
      <div class="actions">
        ${t.map(({id:t,state:o})=>{const i=us(o,this.device?.name);return B`<span class="shortcut">
            <button class="btn outline" @click=${()=>this.hass?.callService("button","press",{entity_id:o.entity_id}).catch(()=>{})}>${i}</button>
            ${e?B`<button class="btn icon-only" title=${this.t("rename")} aria-label=${`${this.t("rename")} ${i}`} @click=${()=>this._renameShortcut(t,i)}>
                    ${eo(Fe,16)}
                  </button>
                  <button class="btn icon-only" title=${this.t("delete")} aria-label=${`${this.t("delete")} ${i}`} @click=${()=>this._deleteShortcut(t,i)}>
                    ${eo(Le,16)}
                  </button>`:Y}
          </span>`})}
      </div>
      ${ls(this._shortcutError)}
    `}async _shortcutCall(t,e){const o=this.vacuum?.entity_id;if(o&&this.hass){this._shortcutError=void 0;try{await Bt(this.hass,t,o,e)}catch(t){this._shortcutError=this.t("error_prefix",{error:ce(t,this.hass)})}}}_renameShortcut(t,e){const o=prompt(this.t("shortcut_rename_prompt",{name:e}),e)?.trim();o&&o!==e&&this._shortcutCall("vacuum_rename_shortcut",{shortcut_id:t,shortcut_name:o})}_deleteShortcut(t,e){confirm(this.t("shortcut_delete_confirm",{name:e}))&&this._shortcutCall("vacuum_delete_shortcut",{shortcut_id:t})}_renderRemote(){const t=this.vacuum;return B`
      <button class="btn ${this._remote?"primary":""}" @click=${()=>this._remote=!this._remote}>
        ${eo("M6,9H8V11H10V13H8V15H6V13H4V11H6V9M18.5,9A1.5,1.5 0 0,1 20,10.5A1.5,1.5 0 0,1 18.5,12A1.5,1.5 0 0,1 17,10.5A1.5,1.5 0 0,1 18.5,9M15.5,12A1.5,1.5 0 0,1 17,13.5A1.5,1.5 0 0,1 15.5,15A1.5,1.5 0 0,1 14,13.5A1.5,1.5 0 0,1 15.5,12M17,5A7,7 0 0,1 24,12A7,7 0 0,1 17,19C15.04,19 13.27,18.2 12,16.9C10.73,18.2 8.96,19 7,19A7,7 0 0,1 0,12A7,7 0 0,1 7,5H17M7,7A5,5 0 0,0 2,12A5,5 0 0,0 7,17C8.64,17 10.09,16.21 11,15H13C13.91,16.21 15.36,17 17,17A5,5 0 0,0 22,12A5,5 0 0,0 17,7H7Z",18)} ${this.t("remote_control")}
      </button>
      ${this._remote&&t?B`<div class="hint center">${this.t("remote_hint")}</div>
            <dc-remote .hass=${this.hass} .entityId=${t.entity_id}></dc-remote>`:Y}
    `}render(){const t=this.vacuum;if(!t)return Y;const e=ao(t),o=lo(t),i="zone"===this._mode?this._zones.length:this._selected.size,s=o||"all"===this._mode||"point"!==this._mode&&i>0,r=o?this.t("resume"):"rooms"===this._mode&&i?this.t("clean_rooms",{count:i}):"zone"===this._mode&&i?this.t("clean_zones",{count:i}):this.t("start"),a=[["all",this.t("mode_all")],["rooms",this.t("mode_rooms")],["zone",this.t("mode_zone")],["point",this.t("mode_point")]],n=[this._renderSuction(),...this._renderModes()].filter(t=>t!==Y);return B`
      <div class="block">
      <h3 class="block-title">${eo(xe,18)} ${this.t("block_clean")}</h3>
      <div class="segmented">
        ${a.map(([t,e])=>B`<button class=${this._mode===t?"on":""} aria-pressed=${this._mode===t?"true":"false"} @click=${()=>this._setMode(t)}>${e}</button>`)}
      </div>
      ${"rooms"!==this._mode||i?Y:B`<div class="hint center">${this.t("select_rooms")}</div>`}
      ${"rooms"===this._mode?this._renderRoomList():Y}
      ${"zone"===this._mode?B`<div class="actions" style="align-items:center;justify-content:space-between;flex-wrap:nowrap">
            <span class="hint">${this.t("zone_hint")}</span>
            <button class="btn outline" style="flex-shrink:0;white-space:nowrap" ?disabled=${this._zones.length>=5} @click=${this._addZone}>
              ${eo(Ze,18)} ${this.t("add_zone")}
            </button>
          </div>
          ${this._renderObjects()}`:Y}
      ${"point"===this._mode?B`<div class="hint center">${this._target?this.t("point_ready"):this.t("point_hint")}</div>
            <div class="actions" style="flex-wrap:nowrap">
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!ro(t)} @click=${()=>this._point(!1)}>${eo(Pe,18)} ${this.t("go_here")}</button>
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!ro(t)} @click=${()=>this._point(!0)}>${eo($e,18)} ${this.t("clean_spot")}</button>
            </div>`:Y}
      ${"all"!==this._mode?is(eo(Be,18),this.t("passes"),this._repeats,t=>this._repeats=t):Y}
      <div class="actions" style="flex-wrap:nowrap">
        ${"pause"===e.main.service?B`<button class="btn primary big" ?disabled=${!e.main.enabled} @click=${()=>this._call("pause")}>${eo(Ue)} ${this.t("pause")}</button>`:B`<button class="btn primary big" ?disabled=${!s||!e.main.enabled||this._sending} @click=${this._start}>${eo(We)} ${r}</button>`}
        <button class="btn icon-only" title=${this.t("stop")} aria-label=${this.t("stop")} ?disabled=${!e.stop.enabled} @click=${()=>this._call("stop")}>${eo(Xe)}</button>
        ${e.dock.visible?B`<button class="btn icon-only" title=${this.t("dock")} aria-label=${this.t("dock")} ?disabled=${!e.dock.enabled} @click=${()=>this._call("return_to_base")}>
              ${eo(Re)}
            </button>`:Y}
      </div>
      </div>
      ${n.length?B`<div class="block"><h3 class="block-title">${eo(Ee,18)} ${this.t("block_clean_settings")}</h3>${n}</div>`:Y}
      ${this._renderShortcuts()!==Y?B`<div class="block">${this._renderShortcuts()}</div>`:Y}
      <div class="block">${this._renderRemote()}</div>
    `}};Ms.styles=ts,i([ft()],Ms.prototype,"_mode",void 0),i([ft()],Ms.prototype,"_selected",void 0),i([ft()],Ms.prototype,"_zones",void 0),i([ft()],Ms.prototype,"_repeats",void 0),i([ft()],Ms.prototype,"_remote",void 0),i([ft()],Ms.prototype,"_target",void 0),i([ft()],Ms.prototype,"_sending",void 0),i([ft()],Ms.prototype,"_shortcutError",void 0),Ms=i([mt("dc-clean-section")],Ms);let Ss=class extends pt{constructor(){super(...arguments),this._open=!1}_t(t){return zt(this.hass,t)}_entity(t,e){const o=this.device?.entities[t]?.[e];return o?this.hass?.states[o]:void 0}get _error(){const t=this._entity("sensor","error");if(t&&!["no_error","unavailable","unknown"].includes(t.state))return t}willUpdate(){const t=this._error,e=Number(t?.attributes.value??0);if(!t)return this._loadedCode=void 0,this._info=void 0,void(this._open=!1);if(e!==this._loadedCode&&this.hass&&this.device){this._loadedCode=e;const t=this.device.entry_id,o=()=>this._loadedCode===e&&this.device?.entry_id===t;this.hass.callWS({type:`${Lt}/error`,entry_id:t}).then(t=>o()&&(this._info=t)).catch(()=>o()&&(this._info=void 0))}}render(){const t=this._error,e=this.hass;if(!t||!e)return Y;const o=this._entity("binary_sensor","problem"),i="warning"===o?.attributes.type,s=e.formatEntityState?.(t)??t.state;let r=t.attributes.description;r?.startsWith(s)&&(r=r.slice(s.length).replace(/^[\s.:]+/,""));const a=this.device&&jt(this.device),n=!!a&&lo(e.states[a]),l=t=>a&&Zt(e,t,a).catch(()=>{}),c=this._entity("button","clear_warning");return B`
      <div class="banner ${i?"warning":"error"}">
        <button class="head" aria-expanded=${this._open?"true":"false"} @click=${()=>this._open=!this._open}>
          ${eo(we,20)}
          <span class="title">${s}</span>
          <span class="more">${this._t("how_to_fix")} ${eo(this._open?"M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z":Ce,18)}</span>
        </button>
        ${this._open?B`<div class="body">
              ${r?B`<p>${r}</p>`:Y}
              ${this._info?.image?B`<img src="data:image/png;base64,${this._info.image}" alt="" />`:Y}
              <div class="actions">
                ${n?B`<button class="btn primary" @click=${()=>l("start")}>${this._t("resume")}</button>`:Y}
                ${a&&"docked"!==e.states[a]?.state?B`<button class="btn" @click=${()=>l("return_to_base")}>${this._t("dock")}</button>`:Y}
                ${c&&"unavailable"!==c.state?B`<button class="btn" @click=${()=>e.callService("button","press",{entity_id:c.entity_id}).catch(()=>{})}>
                      ${this._t("clear_warning")}
                    </button>`:Y}
              </div>
            </div>`:Y}
      </div>
    `}};Ss.styles=c`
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
  `,i([bt({attribute:!1})],Ss.prototype,"hass",void 0),i([bt({attribute:!1})],Ss.prototype,"device",void 0),i([ft()],Ss.prototype,"_open",void 0),i([ft()],Ss.prototype,"_info",void 0),Ss=i([mt("dc-error-banner")],Ss);const zs=["mon","tue","wed","thu","fri","sat","sun"],Ls=[0,1,2,3,4,5,6],Ts=t=>"server"===t?.locale?.time_zone?t.config?.time_zone:void 0,Hs=t=>t?.locale?.language??t?.language,Es=t=>Ls.map(e=>new Date(2024,0,1+e).toLocaleDateString(Hs(t),{weekday:"short"})),Ds=(t,e,o)=>("number"==typeof e?new Date(1e3*e):e).toLocaleString(Hs(t),{...o,timeZone:Ts(t)}),Ns=new Map,Rs=(t,e)=>{const o=Ts(t);let i=Ns.get(o??"");i||(i=new Intl.DateTimeFormat("en-US",{timeZone:o,year:"numeric",month:"2-digit",day:"2-digit"}),Ns.set(o??"",i));const s=i.formatToParts(new Date(1e3*e)),r=t=>s.find(e=>e.type===t)?.value??"";return`${r("year")}-${r("month")}-${r("day")}`},Vs=t=>{const[e,o,i]=t.split("-").map(Number);return new Date(Date.UTC(e,o-1,i-1)).toISOString().slice(0,10)},Ps=t=>{const e=Math.round(t);return e<60?`${e} min`:`${Math.floor(e/60)} h ${String(e%60).padStart(2,"0")}`},Is={s:1/60,min:1,h:60,d:1440},Os=t=>{const e=Number(t?.state);if(t&&Number.isFinite(e))return e*(Is[String(t.attributes.unit_of_measurement??"min")]??1)},js=(t,e)=>{const o=t?.config?.time_zone,i=Intl.DateTimeFormat().resolvedOptions().timeZone;return o&&i&&o!==i?o:void 0},Us=[{key:"total_cleaned_area",label:"total_area",unit:"m²",scale:1},{key:"total_cleaning_time",label:"total_time",unit:"h",scale:1/60},{key:"cleaning_count",label:"total_count",unit:"",scale:1}];let Fs=class extends pt{constructor(){super(...arguments),this._metric="total_cleaned_area",this._period="week",this._key="",this._legacyLoading=!1}_unit(t){if("total_cleaned_area"===t.key){const e=this.device?.entities.sensor?.total_cleaned_area;return e&&this.hass?.states[e]?.attributes.unit_of_measurement||t.unit}return"total_cleaning_time"===t.key?this._t("unit_hours"):t.unit}_statId(){const t=this.device?.entities.sensor?.[this._metric];return this._legacy?.[this._metric]??t}_loadLegacy(){!this._legacyLoading&&this.hass&&this.device&&(this._legacyLoading=!0,oe(this.hass)?this.hass.callWS({type:"dreame_control/migration/plan",entry_id:this.device.entry_id}).then(t=>{return this._legacy=(e=t.renames,Object.fromEntries((e??[]).filter(t=>"string"==typeof t.key&&t.key.startsWith("sensor.")&&"string"==typeof t.to).map(t=>[t.key.slice(7),t.to])));var e}).catch(()=>this._legacy={}):this._legacy={})}_t(t,e){return zt(this.hass,t,e)}willUpdate(){if(void 0===this._legacy)return void this._loadLegacy();const t=this._statId(),e=`${t}:${this._period}`;if(!this.hass||!t||e===this._key)return;this._key=e,this._points=void 0;const o=new Date;"week"===this._period?o.setDate(o.getDate()-84):o.setMonth(o.getMonth()-12),this.hass.callWS({type:"recorder/statistics_during_period",start_time:o.toISOString(),statistic_ids:[t],period:this._period,types:["change"],units:{duration:"min"}}).then(o=>{if(this._key!==e)return;const i=(o[t]??[]).map(t=>({start:new Date(t.start).getTime(),change:Math.max(0,t.change??0)}));this._points=this._buckets(i)}).catch(()=>this._key===e&&(this._points=[]))}_buckets(t){const e=[],o=new Date;o.setHours(0,0,0,0),"week"===this._period?o.setDate(o.getDate()-(o.getDay()+6)%7):o.setDate(1);for(let t=0;t<12;t++)e.unshift(o.getTime()),"week"===this._period?o.setDate(o.getDate()-7):o.setMonth(o.getMonth()-1);return e.map((o,i)=>({start:o,change:t.filter(t=>t.start>=o-432e5&&t.start<(t=>e[t+1]??1/0)(i)-432e5).reduce((t,e)=>t+e.change,0)}))}_label(t){const e=Hs(this.hass);return new Date(t).toLocaleDateString(e,"week"===this._period?{day:"numeric",month:"short"}:{month:"short"})}_chart(t){const e=Us.find(t=>t.key===this._metric),o=this._unit(e),i=t.map(t=>t.change*e.scale),s=Math.max(1,...i),r=i.reduce((t,e)=>t+e,0),a=120,n=320/Math.max(t.length,1),l=t=>"total_cleaning_time"===e.key?t.toFixed(1):String(Math.round(t));return B`
      <div class="total">${l(r)} ${o} · ${this._t("week"===this._period?"last_12_weeks":"last_12_months")}</div>
      <svg viewBox="0 0 ${320} ${138}" class="chart" role="img" aria-label="${this._t(e.label)} · ${l(r)} ${o}">
        ${i.map((e,i)=>{const r=e/s*a;return K`<g>
            <rect x=${i*n+3} y=${a-r} width=${n-6} height=${Math.max(r,1)} rx="3" class="bar"><title>${this._t("label_value",{label:this._label(t[i].start),value:`${l(e)} ${o}`})}</title></rect>
            ${i%2==0||t.length<=6?K`<text x=${i*n+n/2} y=${133} class="axis">${this._label(t[i].start)}</text>`:Y}
          </g>`})}
      </svg>
    `}render(){const t=this._points;return B`
      <div class="row-label group">${this._t("activity")}</div>
      <div class="controls">
        <div class="segmented">
          ${Us.map(t=>B`<button class=${this._metric===t.key?"on":""} aria-pressed=${this._metric===t.key?"true":"false"} @click=${()=>this._metric=t.key}>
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
      ${void 0===t?B`<div class="hint">…</div>`:t.some(t=>t.change>0)?this._chart(t):B`<div class="hint">${this._t("no_stats")}</div>`}
    `}};Fs.styles=c`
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
  `,i([bt({attribute:!1})],Fs.prototype,"hass",void 0),i([bt({attribute:!1})],Fs.prototype,"device",void 0),i([ft()],Fs.prototype,"_metric",void 0),i([ft()],Fs.prototype,"_period",void 0),i([ft()],Fs.prototype,"_points",void 0),i([ft()],Fs.prototype,"_legacy",void 0),Fs=i([mt("dc-stats-chart")],Fs);let Ws=class extends Qi{constructor(){super(...arguments),this._threshold=10,this._onThreshold=t=>{t.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(re,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(re,this._onThreshold)}willUpdate(t){super.willUpdate?.(t);const e=this.device?.entry_id;this.hass&&e&&e!==this._thresholdFor&&(this._thresholdFor=e,se(this.hass,e).then(t=>{this._thresholdFor===e&&(this._threshold=t??10)}))}_sensor(t){const e=this.device?.entities.sensor?.[t],o=e?this.hass?.states[e]:void 0;return ms(o)&&"unknown"!==o.state?o:void 0}_resetButton(t){const e=this.device?.entities.button??{};return e[`reset_${t}`]??e[`reset_${t.replace(/_dirty$/,"")}`]}_reset(t,e){const o=this._resetButton(t);o&&confirm(this.t("confirm_reset",{name:e}))&&this.hass?.callService("button","press",{entity_id:o}).catch(()=>{})}_renderConsumables(){const t=this.device?.entities.sensor??{},e=Object.keys(t).filter(t=>t.endsWith("_left")&&!t.endsWith("_time_left")).map(t=>t.slice(0,-5)),o=e.map(t=>({prefix:t,pct:this._sensor(`${t}_left`),time:this._sensor(`${t}_time_left`)})).filter(t=>"%"===t.pct?.attributes.unit_of_measurement&&Number.isFinite(Number(t.pct.state)));return o.length?B`
      <div class="block">
      <h3 class="block-title">${this.t("consumables")}</h3>
      <div class="list">
        ${o.map(({prefix:t,pct:e,time:o})=>{const i=Number(e.state),s=us(e,this.device?.name),r=!!this._resetButton(t);return B`<div class="item">
            <div class="grow">
              <div class="title">${s}</div>
              <div class="sub">${i} %${o&&void 0!==Os(o)?` · ${this.t("hours_left",{hours:Math.round(Os(o)/60)})}`:""}</div>
              <div class="bar"><div style="width:${Math.max(0,Math.min(100,i))}%;background:${((t,e)=>t>3*e?"var(--success-color, #43a047)":t>e?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)")(i,this._threshold)}"></div></div>
            </div>
            ${r?B`<button class="btn" @click=${()=>this._reset(t,s)}>${this.t("reset")}</button>`:Y}
          </div>`})}
      </div>
      </div>
    `:Y}_renderStats(){const t=Hs(this.hass),e=this._sensor("total_cleaned_area"),o=this._sensor("total_cleaning_time"),i=Os(o),s=this._sensor("cleaning_count"),r=this._sensor("first_cleaning_date"),a=r?new Date(r.state):void 0,n=a&&!Number.isNaN(a.getTime())?a:void 0,l=Number(e?.state),c=Number(s?.state),d=[e&&Number.isFinite(l)&&{label:this.t("total_area"),value:`${l.toLocaleString(t)} ${e.attributes.unit_of_measurement??"m²"}`},void 0!==i&&{label:this.t("total_time"),value:this.t("hours_short",{count:Math.round(i/60).toLocaleString(t)})},s&&Number.isFinite(c)&&{label:this.t("total_count"),value:c.toLocaleString(t)},n&&{label:this.t("first_clean"),value:Ds(this.hass,n,{dateStyle:"medium"})}].filter(Boolean);return d.length?B`
      <div class="block">
      <h3 class="block-title">${this.t("statistics")}</h3>
      <div class="stats">
        ${d.map(t=>B`<div class="stat"><div class="sub hint">${t.label}</div><div class="value">${t.value}</div></div>`)}
      </div>
      </div>
    `:Y}render(){return B`${this._renderConsumables()}${this._renderStats()}
      <div class="block"><dc-stats-chart .hass=${this.hass} .device=${this.device}></dc-stats-chart></div>`}};Ws.styles=ts,i([ft()],Ws.prototype,"_threshold",void 0),Ws=i([mt("dc-maintenance-section")],Ws);const qs={129:"obs_scale",130:"obs_thread",131:"obs_wire",132:"obs_toy",133:"obs_shoes",134:"obs_sock",135:"obs_pet_waste",136:"obs_trash_can",137:"obs_fabric",138:"obs_power_strip",139:"obs_stain",158:"obs_pet",209:"obs_food_bowl",210:"obs_pet_bed"},Zs=(t,e)=>zt(t,qs[e]??"obs_other");class Bs{constructor(){this._done=new Set,this._since=0}update(t,e){if(!(t=>!!t&&["cleaning","paused","error"].includes(t.state))(e)||!t||t.empty)return this._done.clear(),void(this._current=void 0);const o=t.activeAreas.length>0||t.activePoints.length>0,i=t.rooms.filter(t=>!t.hidden),s=o?[]:t.activeSegments.length?i.filter(e=>t.activeSegments.includes(e.id)):i;let r;if(t.robot){const[e,o]=t.toScreen(t.robot.x,t.robot.y);r=t.roomAt(e,o)||void 0}const a=Date.now();r!==this._current&&(void 0!==this._current&&a-this._since>=6e4&&this._done.add(this._current),this._current=r,this._since=a);for(const e of t.completedSegments)this._done.add(e);const n=s.map(t=>({id:t.id,name:t.name,area:t.area,state:t.id===r?"current":this._done.has(t.id)?"done":"todo"})),l=o?0:Math.round(s.reduce((t,e)=>t+e.area,0)),c=Number(e.attributes.cleaned_area??0);return{rooms:n,total:l,cleaned:c,ratio:l>0?Math.min(1,c/l):void 0}}}const Ks=[{id:"clean",label:"section_clean",icon:xe,tag:"dc-clean-section"},{id:"edit",label:"section_edit",icon:Ie,tag:"dc-editor-section"},{id:"schedules",label:"section_schedules",icon:ke,tag:"dc-schedules-section"},{id:"settings",label:"section_settings",icon:Se,tag:"dc-settings-section"},{id:"maintenance",label:"section_maintenance",icon:to,tag:"dc-maintenance-section"},{id:"history",label:"section_history",icon:Ne,tag:"dc-history-section"}];let Gs=class extends pt{constructor(){super(...arguments),this._busy=!1}_t(t,e){return zt(this.hass,t,e)}async _decide(t,e){if(this.device&&this.hass&&confirm(this._t(e))){this._busy=!0,this._error=void 0;try{await((t,e,o)=>t.callWS({type:`${Lt}/map/temporary`,entry_id:e,op:o}))(this.hass,this.device.entry_id,t)}catch(t){this._error=this._t("error_prefix",{error:ce(t,this.hass)})}finally{this._busy=!1}}}render(){const t=Ut(this.hass,this.device);return t?.attributes.has_temporary_map?B`
      <div class="banner">
        <div class="head">${eo(Ie,20)} <b>${this._t("temp_map_title")}</b></div>
        <p>${this._t("temp_map_text")}</p>
        ${this._error?B`<p class="error">${this._error}</p>`:Y}
        ${oe(this.hass)?B`<div class="actions">
          <button class="btn primary" ?disabled=${this._busy} @click=${()=>this._decide("keep","temp_map_keep_confirm")}>
            ${this._t("temp_map_keep")}
          </button>
          <button class="btn" ?disabled=${this._busy} @click=${()=>this._decide("discard","temp_map_discard_confirm")}>
            ${this._t("temp_map_discard")}
          </button>
        </div>`:B`<p class="hint">${this._t("temp_map_admin_only")}</p>`}
      </div>
    `:Y}};Gs.styles=c`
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
  `,i([bt({attribute:!1})],Gs.prototype,"hass",void 0),i([bt({attribute:!1})],Gs.prototype,"device",void 0),i([ft()],Gs.prototype,"_busy",void 0),i([ft()],Gs.prototype,"_error",void 0),Gs=i([mt("dc-temp-map-banner")],Gs);const Ys={"dc-editor-section":()=>import("./chunks/editor-section-PkIy4qzU.js"),"dc-schedules-section":()=>import("./chunks/schedules-section-C_2C_Ys0.js"),"dc-settings-section":()=>import("./chunks/settings-section-CiEVO4cW.js"),"dc-history-section":()=>import("./chunks/history-section-DVY8X2N0.js")},Xs=2e3;class Js extends pt{constructor(){super(...arguments),this.cooperative=!1,this._error=!1,this._stale=!1,this._obstacleNameOf=t=>Zs(this.hass,t),this._section="clean",this._locked=!1,this._tilted=!1,this._native=!1,this._tools=new ho(()=>this.requestUpdate(),()=>this.renderRoot?.querySelector(".tools")),this._nativeRef=null,this._nativeFeed=new Bo(()=>this.requestUpdate(),()=>this._onReady()),this._localFeed=new So(()=>this.requestUpdate()),this._tracker=new Bs,this._roomStatesKey="",this._gen=0,this._retryDelay=Xs,this._onReady=()=>{window.clearTimeout(this._retryTimer),this._retryDelay=Xs,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),1e3)},this._themeKey="",this._paused=!1,this._onVisibility=()=>{window.clearTimeout(this._hideTimer),document.hidden?this._hideTimer=window.setTimeout(()=>{document.hidden&&(this._paused=!0,window.clearTimeout(this._retryTimer),this._retryTimer=void 0,this._unsubscribe())},3e4):this._paused&&(this._paused=!1,this._subscribe(!0))},this._onBeforeUnload=t=>{this._sectionEl?.isDirty()&&(t.preventDefault(),t.returnValue="")},this._smallerOverride=new Oi(()=>this.requestUpdate()),this._sectionLoads=new Map,this._sectionFailed=new Set,this._obstacleKey=t=>{"Escape"===t.key&&(t.preventDefault(),t.stopPropagation(),this._closeObstacle())},this._closeObstacle=()=>{this._obstacle=void 0},this._obstacleBusy=!1,this._brokenPhoto=!1,this._obstacleFromPreview=!1,this._holdMenuKey=t=>{if("Escape"===t.key)return t.preventDefault(),t.stopPropagation(),void(this._hold=void 0);if("ArrowDown"!==t.key&&"ArrowUp"!==t.key)return;t.preventDefault();const e=[...this.renderRoot.querySelectorAll(".hold-menu button:not([disabled])")],o=(e.indexOf(this.renderRoot.activeElement)+("ArrowDown"===t.key?1:-1)+e.length)%e.length;e[o]?.focus()}}_buildModel(t){return new Fo(t.map,Wt(t.map,t.names,this._vacuum),"docked"===this._vacuum?.state)}_t(t,e){return zt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),window.addEventListener("beforeunload",this._onBeforeUnload),document.addEventListener("visibilitychange",this._onVisibility),this._subscribe(),document.hidden&&this._onVisibility()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("beforeunload",this._onBeforeUnload),document.removeEventListener("visibilitychange",this._onVisibility),this._tools.set(!1),window.clearTimeout(this._hideTimer),this._paused=!1,this._unsubscribe(),window.clearTimeout(this._retryTimer),this._conn?.removeEventListener("ready",this._onReady),this._conn=void 0}willUpdate(t){(t.has("_model")||t.has("hass"))&&this._updateProgress();const e=t.get("_model");if(e&&this._model&&e.floorId!==this._model.floorId&&(this._hold=void 0,this._obstacle=void 0),t.has("device")?(this._subscribe(),this._syncNative()):t.has("hass")&&!this._unsub&&void 0===this._retryTimer&&this._subscribe(),t.has("hass")&&this.hass){const t=((t,e)=>[t?.darkMode,t?.theme,e?.theme,e?.dark,e?.primaryColor,e?.accentColor].join(":"))(this.hass.themes,this.hass.selectedTheme);t!==this._themeKey&&(this._themeKey=t,this._palette=((t,e)=>{const o=getComputedStyle(t),i=ti(o,"--primary-text-color",e?"#e1e1e1":"#212121");return{wall:e?"#d5dae1":"#5d6775",wallSide:e?"#454b55":"#8f99a7",speck:e?"rgba(255, 255, 255, 0.28)":"rgba(40, 50, 65, 0.32)",slab:e?"#15181c":"#b9c0ca",cleaned:"#ffffff",cleanedOpacity:e?.14:.45,floor:ii(ti(o,"--secondary-text-color","#727272"),.16),carpet:ii(i,.18),rooms:e?Qo:Jo,selected:ii(ti(o,"--primary-color","#03a9f4"),.72),primary:ti(o,"--primary-color","#03a9f4"),error:ti(o,"--error-color","#db4437"),info:ti(o,"--info-color","#039be5"),path:ii(i,.55),text:i,background:ti(o,"--card-background-color",e?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}updated(t){this._map!==this._mapView&&(this._mapView=this._map);for(const[e,o]of[["_hold",".hold-menu button:not([disabled])"],["_obstacle",".popup .banner-close"]]){if(!t.has(e))continue;const i=t.get(e);this[e]&&!i?(this._returnFocus=zo(),this.renderRoot.querySelector(o)?.focus()):!this[e]&&i&&(this._returnFocus?.focus?.(),this._returnFocus=void 0)}}_overrideModel(t){const e=t.override?.model;return this._smallerOverride.forget(e),this._smallerOverride.model(e)}_updateProgress(){this._progress=this._tracker.update(this._model,this._vacuum);const t=this._progress?.rooms??[],e=t.map(t=>`${t.id}:${t.state}`).join(",");e!==this._roomStatesKey&&(this._roomStatesKey=e,this._roomStates=t.length?new Map(t.map(t=>[t.id,t.state])):void 0)}_hasSections(){return!0}_goSection(t){return t===this._currentSection||!!this.confirmLeave()&&(this._section=t,!0)}confirmLeave(){return!this._sectionEl?.isDirty()||confirm(this._t("unsaved_confirm"))}async _withSection(t,e){if(!this._goSection(t))return;this.dispatchEvent(new CustomEvent("open-section",{detail:t,bubbles:!0,composed:!0}));const o=Ks.find(e=>e.id===t)?.tag;o&&!await this._loadSection(o)||(await this.updateComplete,this._sectionEl&&e(this._sectionEl))}_holdAction(t){const e=this._hold,o=this._vacuum;if(this._hold=void 0,!e||!o||!this.hass)return;const[i,s]=e.mm,r=t=>t.catch(()=>{});if("clean"!==t&&"goto"!==t&&"spot"!==t||!no(o)||confirm(this._t("replace_task_confirm")))switch(t){case"clean":r(Bt(this.hass,"vacuum_clean_segment",o.entity_id,{segments:[e.room]}));break;case"goto":r(Bt(this.hass,"vacuum_goto",o.entity_id,{x:i,y:s}));break;case"spot":r(Bt(this.hass,"vacuum_clean_spot",o.entity_id,{points:[[i,s]],repeats:1}));break;case"router":r(Bt(this.hass,"vacuum_set_router_position",o.entity_id,{x:i,y:s}));break;case"select":this._withSection("clean",t=>t.selectRoom?.(e.room));break;case"settings":this._withSection("edit",t=>t.openRoom?.(e.room))}}_flagKey(t){return`dreame_control.${t}.${this.device?.entry_id}`}_readFlag(t){return"1"===localStorage.getItem(this._flagKey(t))}_saveFlag(t,e){Lo("selection"),localStorage.setItem(this._flagKey(t),e?"1":"0")}_toggleLock(){this._locked=!this._locked,this._saveFlag("lock",this._locked)}_toggleTilt(){this._tilted=!this._tilted,this._saveFlag("tilt",this._tilted),this._syncNative()}_toggleNative(){this._native=!this._native,this._saveFlag("native",this._native),this._syncNative()}_syncNative(){const t=this._native&&!this._tilted&&!!this._mapCamera&&!!this._unsub&&!!this.hass&&!!this.device,e=this.hass,o=this.device?.entry_id;this._nativeFeed.sync(t,t=>((t,e,o)=>t.connection.subscribeMessage(o,{type:`${Lt}/map/native/subscribe`,entry_id:e}))(e,o,t)),this._native||this._nativeFeed.clear()}get _mapCamera(){return this.device?.entities.camera?.map_map}_nativeImage(t,e){const o=(t=>t.enabled&&!t.tilted&&!t.preview&&!t.editingZones)({enabled:this._native,tilted:this._tilted,preview:!!e.override||t!==this._model,editingZones:e.hideRestrictions}),i=o?((t,e)=>!t||t.empty||t.wifi||!e?null:e.mapId===t.mapId?e:null)(t,this._nativeFeed.frame):null;return Ko(i,this._nativeRef)||(this._nativeRef=i),this._nativeRef}_subscribe(t=!1){if(window.clearTimeout(this._retryTimer),this._retryTimer=void 0,!this.hass||!this.device||!this.isConnected||this._paused)return;const e=this.device.entry_id;if(!t&&this._subscribedTo===e&&this._unsub)return;this._conn!==this.hass.connection&&(this._conn?.removeEventListener("ready",this._onReady),this._conn=this.hass.connection,this._conn.addEventListener("ready",this._onReady));const o=this._subscribedTo===e;this._unsubscribe(),this._subscribedTo=e,o||(this._locked=this._readFlag("lock"),this._tilted=this._readFlag("tilt"),this._native=this._readFlag("native"),this._nativeFeed.clear(),this._localFeed.clear(),this._model=void 0,this._lastMap=void 0,this._obstacle=void 0,this._hold=void 0,this._error=!1,this._stale=!1,this._retryDelay=Xs);const i=++this._gen,s=((t,e,o,i)=>t.connection.subscribeMessage(i,{type:`${Lt}/map/subscribe`,entry_id:e,map_index:o}))(this.hass,e,0,t=>{if(i===this._gen){if(t.reload)return this._onReady();this._error=!1,this._stale=!1,this._retryDelay=Xs,this._lastMap=t,this._model=this._buildModel(t)}});this._unsub=s,this._syncNative();const r=this.hass;this._localFeed.start(t=>((t,e,o)=>t.connection.subscribeMessage(o,{type:`${Lt}/local_map/subscribe`,entry_id:e}))(r,e,t)),s.catch(()=>{i===this._gen&&(this._unsub=void 0,this._nativeFeed.stop(),this._error=!this._model,this._stale=!!this._model,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),this._retryDelay),this._retryDelay=Math.min(2*this._retryDelay,6e4))})}_unsubscribe(){const t=this._unsub;this._unsub=void 0,this._gen++,this._nativeFeed.stop(),this._localFeed.stop(),t?.then(t=>t()).catch(()=>{})}get _vacuum(){return Ut(this.hass,this.device)}get _showOrder(){const t=this.device?.entities.switch?.cleaning_sequence;return!!t&&"on"===this.hass?.states[t]?.state}get _sections(){const t=this.tabs?.length?Ks.filter(t=>this.tabs.includes(t.id)):Ks;return t.length?t:Ks}get _mapState(){return this._sectionEl?.stableMapState()??Ji}_sectionLook(){return{console:!1,wide:!1}}get _currentSection(){const t=this._sections;return t.some(t=>t.id===this._section)?this._section:t[0].id}_loadSection(t){const e=Ys[t];if(!e||customElements.get(t))return Promise.resolve(!0);let o=this._sectionLoads.get(t);return o||(o=e().then(()=>customElements.whenDefined(t)).then(()=>!0).catch(()=>(this._sectionFailed.add(t),!1)).finally(()=>this.requestUpdate()),this._sectionLoads.set(t,o)),o}_sectionReady(t){return!(Ys[t]&&!customElements.get(t))||(this._loadSection(t),!1)}_renderSection(){const t=this._currentSection,{tag:e}=this._sections.find(e=>e.id===t);if(!this._sectionReady(e))return this._sectionFailed.has(e)?B`<div class="section-failed" role="alert">
            <span>${this._t("tab_load_failed")}</span>
            <button class="banner-close" @click=${()=>location.reload()}>${this._t("reload")}</button>
          </div>`:io(this._t("loading"));const o=`${e}:${this.device?.entry_id}`;if(this._sectionCache?.key!==o){const t=document.createElement(e);t.classList.add("section"),this._sectionCache={key:o,el:t}}const i=this._sectionCache.el,s=this._sectionLook();return i.toggleAttribute("console",s.console),i.toggleAttribute("wide",s.wide),i.hass=this.hass,i.device=this.device,i.model=this._model,i.mapView=this._mapView,i.localFloor=ko(this._localFeed.floors,this._model?.floorId),i}_renderObstacle(t){const e=((t,e)=>{if(e.preview)return{photo:!1,ignore:!1,autoIgnored:!1};const o=e.aiDetection&&e.admin&&null!=t.ignoreStatus;return{photo:t.hasPicture,ignore:o&&(0===t.ignoreStatus||1===t.ignoreStatus),autoIgnored:o&&2===t.ignoreStatus}})(t,{preview:this._obstacleFromPreview,aiDetection:!!this.device?.capabilities?.ai_detection,admin:oe(this.hass)}),o=this.device?.entities.camera??{},i=o.map_map??Object.entries(o).find(([t])=>!t.includes("data"))?.[1],s=i?this.hass?.states[i]?.attributes.access_token:void 0,r=i&&s&&e.photo?`/api/dreame_control/camera_map_obstacle_proxy/${i}?token=${s}&index=${t.key}`:void 0;return B`<div class="popup" role="dialog" aria-label=${Zs(this.hass,t.type)} @keydown=${this._obstacleKey}>
      <div class="popup-head">
        <b>${Zs(this.hass,t.type)}</b>
        <button class="banner-close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._closeObstacle}>
          ${eo(Me,16)}
        </button>
      </div>
      ${r&&!this._brokenPhoto?B`<img src=${r} alt=${Zs(this.hass,t.type)} @error=${()=>this._brokenPhoto=!0} />`:B`<div class="chip">${this._t("no_photo")}</div>`}
      ${this._renderObstacleIgnore(t,e)}
    </div>`}_renderObstacleIgnore(t,e){if(e.autoIgnored)return B`<div class="chip">${this._t("obstacle_ignored_auto")}</div>`;if(!e.ignore)return Y;const o=1===t.ignoreStatus;return B`<button
      class="obstacle-ignore"
      ?disabled=${!ro(this._vacuum)||this._obstacleBusy}
      @click=${()=>this._toggleObstacleIgnore(t,!o)}
    >
      ${eo(o?Te:He,16)} ${this._t(o?"obstacle_unignore":"obstacle_ignore")}
    </button>
    ${this._obstacleError?B`<div class="chip error">${this._obstacleError}</div>`:Y}`}async _toggleObstacleIgnore(t,e){const o=this._vacuum;if(o&&this.hass){this._obstacleBusy=!0,this._obstacleError=void 0;try{await Bt(this.hass,"vacuum_set_obstacle_ignore",o.entity_id,{x:t.x,y:t.y,obstacle_ignored:e}),Ii(this._obstacle,t)&&(this._obstacle=void 0)}catch(e){Ii(this._obstacle,t)&&(this._obstacleError=ce(e,this.hass))}finally{this._obstacleBusy=!1}}}_renderStatus(t){const e=t.attributes,o=e.battery_level??e.battery,i=this.hass?.formatEntityState?.(t)??t.state;return B`
      <div class="status">
        <span class="chip state">${i}</span>
        ${null!=o?B`<span class="chip">${eo("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${o} %</span>`:Y}
        ${e.cleaned_area?B`<span class="chip">${eo("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${e.cleaned_area} m²</span>`:Y}
        ${e.cleaning_time?B`<span class="chip">${eo("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${e.cleaning_time} min</span>`:Y}
        ${void 0!==this._progress?.ratio?B`<span class="chip">${eo(xe,16)} ${Math.round(100*this._progress.ratio)} %</span>`:Y}
      </div>
    `}_renderMapLayer(t,e=!0){const o=this._vacuum,i=this._mapState,s=this._overrideModel(i)??this._model,r=ko(this._localFeed.floors,s?.floorId);return B`
      ${s&&!s.empty?B`<dc-map-view
            .model=${s}
            .preview=${!!i.override}
            .palette=${this._palette}
            .selected=${i.selected}
            .shapes=${i.shapes}
            .hideRestrictions=${i.hideRestrictions}
            .showOrder=${this._showOrder}
            .orderOverride=${i.order}
            .cooperative=${this.cooperative}
            .locked=${this._locked}
            .tilted=${this._tilted}
            .native=${this._nativeImage(s,i)}
            .background=${i.background??r.background??null}
            .cleaningZones=${Co(r)}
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
            @map-too-large=${()=>{const t=i.override?.model;t?this._smallerOverride.shrink(t):this._lastMap&&(this._model=this._buildModel(this._lastMap))}}
            @obstacle-tap=${t=>{this._obstacle=t.detail,this._obstacleFromPreview=!!i.override,this._obstacleError=void 0,this._brokenPhoto=!1}}
            @map-hold=${t=>{const e=i.override?.model;e&&!e.wifi||(Lo("medium"),this._hold=t.detail)}}
            .roomStates=${this._roomStates}
          ></dc-map-view>`:this._error||s?B`<div class="message">${this._error?this._t("map_error"):this._t("empty_map")}</div>`:(l=this._t("loading_map"),B`<div class="skeleton-map" role="status" aria-label=${l}>
    <div class="skeleton-plan" aria-hidden="true">
      ${oo.map(([t,e,o,i],s)=>B`<span class="skeleton-block" style="left:${t}%;top:${e}%;width:${o}%;height:${i}%;--i:${s}"></span>`)}
    </div>
  </div>`)}
      ${this._stale&&!i.override?B`<div class="chip stale" role="status">${this._t("map_stale")}</div>`:Y}
      ${i.override?B`<div class="banner">
            <span>${i.override.label}</span>
            <button class="banner-close" @click=${()=>this._sectionEl?.onOverrideClose()}>${eo(Me,18)} ${this._t("back_to_live")}</button>
          </div>`:o?B`<div class="top ${e?"":"full"}">
              ${t?this._renderStatus(o):Y}
              <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
              <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
            </div>`:Y}
      ${this._obstacle?this._renderObstacle(this._obstacle):Y}
      ${this._hold?this._renderHoldMenu(this._hold):Y}
      ${e?(a={open:this._tools.open,active:this._locked||this._tilted||this._native&&!!this._mapCamera,label:this._t("map_tools"),onToggle:()=>{Lo("light"),this._tools.set(!this._tools.open)},onClose:()=>{this._tools.set(!1),this.renderRoot.querySelector(".tools .menu")?.focus()}},n=this._mapButtonList("fab"),B`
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
        ${a.active&&!a.open?B`<span class="dot" aria-hidden="true"></span>`:Y}
      </button>
      <div id="map-tools-items" class="tools-items" ?inert=${!a.open}>
        ${n.map((t,e)=>B`<div class="tool" style="--i:${e}">${t}</div>`)}
      </div>
    </div>
  `):Y}
    `;var a,n,l}_renderHoldMenu(t){const e=!!this._mapState.override?.model.wifi,o=this._mapState.override?.model??this._model,i=e?void 0:o?.rooms.find(e=>e.id===t.room&&!e.hidden),s=this.device?.capabilities?.wifi_map&&oe(this.hass);if(e&&!s)return Y;const r=ro(this._vacuum),a=this._map?.clientWidth??300,n=this._map?.clientHeight??300,l=Math.max(8,Math.min(t.x-110,a-228)),c=t.y+230>n?Math.max(8,t.y-230):t.y+12,d=(t,e,o)=>B`<button role="menuitem" ?disabled=${!r} @click=${()=>this._holdAction(t)}>${eo(e,18)}<span>${o}</span></button>`;return B`
      <div class="hold-backdrop" @click=${()=>this._hold=void 0} @contextmenu=${t=>t.preventDefault()}></div>
      <div class="hold-menu" role="menu" style="left:${l}px;top:${c}px" @keydown=${this._holdMenuKey}>
        ${i?B`<div class="hold-title">${i.name}</div>
              ${d("clean",xe,this._t("clean_this_room"))}
              ${this._hasSections()&&this._sections.some(t=>"clean"===t.id)?d("select",Ze,this._t("add_to_selection")):Y}
              ${this._hasSections()&&this._sections.some(t=>"edit"===t.id)?d("settings",Se,this._t("room_menu_settings")):Y}
              <div class="hold-sep"></div>`:Y}
        ${e?Y:B`${d("goto",Pe,this._t("go_here"))} ${d("spot",$e,this._t("clean_spot"))}`}
        ${s?d("router","M20.2,5.9L21,5.1C19.6,3.7 17.8,3 16,3C14.2,3 12.4,3.7 11,5.1L11.8,5.9C13,4.8 14.5,4.2 16,4.2C17.5,4.2 19,4.8 20.2,5.9M19.3,6.7C18.4,5.8 17.2,5.3 16,5.3C14.8,5.3 13.6,5.8 12.7,6.7L13.5,7.5C14.2,6.8 15.1,6.5 16,6.5C16.9,6.5 17.8,6.8 18.5,7.5L19.3,6.7M19,13H17V9H15V13H5A2,2 0 0,0 3,15V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V15A2,2 0 0,0 19,13M8,18H6V16H8V18M11.5,18H9.5V16H11.5V18M15,18H13V16H15V18Z",this._t("router_here")):Y}
      </div>
    `}_renderMapButtons(t){return this._mapButtonList(t)}_mapButtonList(t){const e=[B`<button class=${t} title=${this._t("locate_robot")} @click=${()=>this._map?.locate()}>${eo("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>`,B`<button class="${t} lock ${this._locked?"on":""}" title=${this._t("lock_map")} aria-pressed=${this._locked?"true":"false"} @click=${this._toggleLock}>
        ${eo(this._locked?"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z":"M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z")}
      </button>`,B`<button class="${t} tilt ${this._tilted?"on":""}" title=${this._t("view_3d")} aria-pressed=${this._tilted?"true":"false"} @click=${this._toggleTilt}>
        <span class="tilt-text">${this._tilted?"2D":"3D"}</span>
      </button>`];return this._mapCamera&&e.push(B`<button class="${t} native ${this._native?"on":""}" title=${this._t("map_native")} aria-pressed=${this._native?"true":"false"} @click=${this._toggleNative}>
          ${eo("M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z")}
        </button>`),e}}i([bt({attribute:!1})],Js.prototype,"hass",void 0),i([bt({attribute:!1})],Js.prototype,"device",void 0),i([bt({attribute:!1})],Js.prototype,"tabs",void 0),i([bt({type:Boolean})],Js.prototype,"cooperative",void 0),i([ft()],Js.prototype,"_model",void 0),i([ft()],Js.prototype,"_error",void 0),i([ft()],Js.prototype,"_stale",void 0),i([ft()],Js.prototype,"_palette",void 0),i([ft()],Js.prototype,"_section",void 0),i([ft()],Js.prototype,"_mapView",void 0),i([ft()],Js.prototype,"_obstacle",void 0),i([ft()],Js.prototype,"_locked",void 0),i([ft()],Js.prototype,"_tilted",void 0),i([ft()],Js.prototype,"_native",void 0),i([ft()],Js.prototype,"_progress",void 0),i([ft()],Js.prototype,"_hold",void 0),i([vt("dc-map-view")],Js.prototype,"_map",void 0),i([vt(".section")],Js.prototype,"_sectionEl",void 0),i([ft()],Js.prototype,"_obstacleBusy",void 0),i([ft()],Js.prototype,"_brokenPhoto",void 0),i([ft()],Js.prototype,"_obstacleError",void 0);const Qs=t=>{const e=t.target?.closest?.('[role="tab"]'),o=e?.parentElement;if(!e||!o)return;const i=Array.from(o.querySelectorAll(':scope > [role="tab"]')),s=((t,e,o)=>{if(o<=0)return-1;switch(t){case"ArrowRight":return(e+1)%o;case"ArrowLeft":return(e-1+o)%o;case"Home":return 0;case"End":return o-1;default:return-1}})(t.key,i.indexOf(e),i.length);s<0||(t.preventDefault(),i[s].focus(),i[s].click())};let tr=class extends Js{constructor(){super(...arguments),this.variant="full",this.autoHeight=!1}_hasSections(){return"full"===this.variant}_call(t,e){this.hass&&Zt(this.hass,t,e.entity_id).catch(()=>{})}_renderCompact(t){const e=ao(t);return B`<div class="compact">
      <button class="cbtn main" ?disabled=${!e.main.enabled} @click=${()=>this._call(e.main.service,t)}>
        ${eo(e.main.icon)} ${this._t(e.main.label)}
      </button>
      <button class="cbtn" title=${this._t("stop")} aria-label=${this._t("stop")} ?disabled=${!e.stop.enabled} @click=${()=>this._call("stop",t)}>${eo(Xe)}</button>
      ${e.dock.visible?B`<button class="cbtn" title=${this._t("dock")} aria-label=${this._t("dock")} ?disabled=${!e.dock.enabled} @click=${()=>this._call("return_to_base",t)}>
            ${eo(Re)}
          </button>`:Y}
    </div>`}_renderControls(){const t=this._vacuum;return B`<div class="controls">
      ${this._sections.length>1?B`<nav class="tabs" role="tablist" @keydown=${Qs}>
            ${this._sections.map(t=>{const e=this._currentSection===t.id;return B`<button
                role="tab"
                aria-selected=${e?"true":"false"}
                aria-controls="panel"
                tabindex=${e?0:-1}
                class=${e?"on":""}
                @click=${()=>this._goSection(t.id)}
              >
                ${eo(t.icon,18)}<span>${this._t(t.label)}</span>
              </button>`})}
          </nav>`:Y}
      <div class="scroll" id="panel" role="tabpanel">${t?this._renderSection():Y}</div>
    </div>`}render(){if(!this.device)return io(this._t("loading"));const t=this._vacuum,e=this._mapState.override?.model??this._model,o=!!e&&Math.round(e.rotation/90)%2!=0,[i,s]=e?o?[e.bounds.h,e.bounds.w]:[e.bounds.w,e.bounds.h]:[1,1],r=this.autoHeight&&e&&!e.empty?`aspect-ratio:${i} / ${s+12}`:"";return B`
      <div class="layout" @map-state-changed=${()=>this.requestUpdate()}>
        <div class="map-area" style=${r}>${this._renderMapLayer(!0)}</div>
        ${"map"===this.variant?Y:"compact"===this.variant?t?this._renderCompact(t):Y:this._renderControls()}
      </div>
    `}};tr.styles=[po,c`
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
    `],i([bt()],tr.prototype,"variant",void 0),i([bt({type:Boolean,reflect:!0,attribute:"auto-height"})],tr.prototype,"autoHeight",void 0),tr=i([mt("dc-vacuum-view")],tr);class er{constructor(t){this._host=t,this.devices=[],this._state="idle"}ensure(t){t&&"idle"===this._state&&(this._state="loading",Ht(t,()=>this._host.isConnected).then(t=>{t?(this.devices=t,this._state="done",this._host.requestUpdate()):this._state="idle"}))}}class or extends pt{constructor(){super(...arguments),this._list=new er(this),this._label=t=>({entry_id:this._t("editor_device"),selector:this._t("editor_selector"),...this.labels()}[t.name]??t.name),this._helper=t=>this.helpers()[t.name]}helpers(){return{}}schemaKey(){return""}setConfig(t){this._config=t}willUpdate(){this._list.ensure(this.hass)}_t(t){return zt(this.hass,t)}_schema(){const t=this._list.devices,e=`${t.map(t=>`${t.entry_id}:${t.name}`).join(",")}|${this.hass?.language}|${this.schemaKey()}`;if(this._schemaCache?.key!==e){const o=t.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:t.map(t=>({value:t.entry_id,label:t.name}))}}},{name:"selector",selector:{boolean:{}}}]:[];this._schemaCache={key:e,schema:[...o,...this.fields()]}}return this._schemaCache.schema}_changed(t){const e={...t.detail.value};e.entry_id||delete e.entry_id,!1!==e.selector&&delete e.selector,this.clean(e),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config&&St(this,this.hass)?B`<ha-form
      .hass=${this.hass}
      .data=${{selector:!0,...this.defaults,...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._label}
      .computeHelper=${this._helper}
      @value-changed=${this._changed}
    ></ha-form>`:Y}}i([bt({attribute:!1})],or.prototype,"hass",void 0),i([ft()],or.prototype,"_config",void 0);let ir=class extends or{constructor(){super(...arguments),this.defaults={variant:"full"}}schemaKey(){return this._config?.variant??"full"}fields(){return[{name:"variant",selector:{select:{mode:"list",options:[{value:"full",label:this._t("variant_full")},{value:"compact",label:this._t("variant_compact")},{value:"map",label:this._t("variant_map")}]}}},..."full"===(this._config?.variant??"full")?[{name:"tabs",selector:{select:{multiple:!0,mode:"list",options:Ks.map(t=>({value:t.id,label:this._t(t.label)}))}}}]:[],{name:"height",selector:{text:{}}}]}labels(){return{variant:this._t("editor_variant"),tabs:this._t("editor_tabs"),height:this._t("editor_height")}}helpers(){return{tabs:this._t("editor_tabs_help"),height:this._t("editor_height_help"),selector:this._t("editor_selector_help")}}clean(t){t.height||delete t.height,t.tabs?.length&&"full"===t.variant||delete t.tabs}};ir=i([mt("dreame-control-card-editor")],ir);let sr=class extends pt{constructor(){super(...arguments),this._list=new ye(this,()=>this._config?.entry_id),this._choice=new ue("card",()=>this.requestUpdate())}get _devices(){return this._list.devices}setConfig(t){if(!t)throw new Error("Invalid configuration");if(t.variant&&!["full","map","compact"].includes(t.variant))throw new Error("variant must be full, map or compact");this._config=t,this._choice.load(t.entry_id,!1!==t.selector)}static getStubConfig(){return{variant:"full"}}static getConfigElement(){return document.createElement("dreame-control-card-editor")}getCardSize(){return"map"===this._config?.variant?5:8}getGridOptions(){const t=this._config?.variant??"full";return this._config?.height?"full"===t?{columns:12,rows:8,min_columns:6,min_rows:5}:{columns:6,rows:"map"===t?4:5,min_columns:3,min_rows:3}:{columns:"full"===t?12:6,rows:"auto",min_columns:3}}_chooseRobot(t){const e=this.renderRoot.querySelector("dc-vacuum-view");e&&!e.confirmLeave()||this._choice.choose(t)}render(){const t=this._config,e=this._devices??[],o=this._choice.pick(e),i=t?.variant??"full",s=!1!==t?.selector&&e.length>1,r=St(this,this.hass);return this._devices&&r?o?B`
      <ha-card style=${t?.height?`height:${t.height}`:""}>
        ${s?B`<div class="robots" role="tablist" aria-label=${zt(this.hass,"device")} @keydown=${Qs}>
              ${e.map(t=>B`<button
                  role="tab"
                  aria-selected=${t===o}
                  aria-controls="robot-panel"
                  tabindex=${t===o?0:-1}
                  class=${t===o?"on":""}
                  @click=${()=>this._chooseRobot(t.entry_id)}
                >
                  ${eo(Ke,18)}<span>${t.name}</span>
                </button>`)}
            </div>`:Y}
        <dc-vacuum-view
          id="robot-panel"
          role=${s?"tabpanel":Y}
          .hass=${this.hass}
          .device=${o}
          .variant=${i}
          .tabs=${t?.tabs}
          .autoHeight=${!t?.height}
          .cooperative=${!0}
        ></dc-vacuum-view>
      </ha-card>
    `:B`<ha-card class="missing">${zt(this.hass,this._devices.length?"device_not_found":"no_device")}</ha-card>`:B`<ha-card>${io(zt(this.hass,"loading"))}</ha-card>`}};sr.styles=c`
    ${so}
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
  `,i([bt({attribute:!1})],sr.prototype,"hass",void 0),i([ft()],sr.prototype,"_config",void 0),sr=i([mt("dreame-control-card")],sr);const rr=2*Math.PI*46;let ar=class extends pt{constructor(){super(...arguments),this.battery=0,this.activity="idle"}render(){const t=Math.max(0,Math.min(100,this.battery));return B`<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" r=${46} />
      <circle
        class="level"
        cx="50"
        cy="50"
        r=${46}
        stroke=${t>50?"var(--success-color, #43a047)":t>20?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)"}
        stroke-dasharray="${rr*t/100} ${rr}"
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
    </svg>`}};ar.styles=c`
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
  `,i([bt({type:Number})],ar.prototype,"battery",void 0),i([bt({reflect:!0})],ar.prototype,"activity",void 0),ar=i([mt("dc-robot-ring")],ar);const nr=c`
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
`,lr=(t,e)=>t.dispatchEvent(new CustomEvent("open-section",{detail:e,bubbles:!0,composed:!0}));let cr=class extends pt{_renderProgress(t){const e=(t,e)=>zt(this.hass,t,e),o=void 0!==t.ratio?Math.round(100*t.ratio):void 0,i=Math.max(0,Math.round(t.total-t.cleaned));return B`<div class="progress">
      <div class="progress-head">
        <span>${e("progress_title")}</span>
        <span class="sub">
          ${void 0!==o?B`<b>${o} %</b> · ${e("progress_remaining",{area:i})}`:B`${t.cleaned} m²`}
        </span>
      </div>
      ${void 0!==o?B`<div class="bar"><div style="width:${o}%"></div></div>`:Y}
      ${t.rooms.length?B`<div class="rooms">
            ${t.rooms.map(t=>B`<span class="room ${t.state}">
                ${"done"===t.state?"✓ ":"current"===t.state?B`<i class="dot"></i>`:Y}${t.name}
              </span>`)}
          </div>`:Y}
    </div>`}render(){const t=Ut(this.hass,this.device);if(!t)return Y;const e=t.attributes,o=Number(e.battery_level??e.battery??0),i="cleaning"===t.state?"cleaning":"error"===t.state?"error":e.charging||"charging"===e.status?"charging":"idle",s=t=>zt(this.hass,t);return B`
      <div class="hero">
        <dc-robot-ring .battery=${o} .activity=${i}></dc-robot-ring>
        <div class="grow">
          <div class="name">${this.device?.name}</div>
          <div class="big">${this.hass?.formatEntityState?.(t)??t.state}</div>
        </div>
      </div>
      <div class="stats">
        <div><span class="num">${o}</span><span class="unit">%</span><div class="label">${s("battery")}</div></div>
        <div><span class="num">${e.cleaned_area??0}</span><span class="unit">m²</span><div class="label">${s("area")}</div></div>
        <div><span class="num">${e.cleaning_time??0}</span><span class="unit">min</span><div class="label">${s("duration")}</div></div>
      </div>
      ${this.progress?this._renderProgress(this.progress):Y}
    `}};cr.styles=[nr,c`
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
    `],i([bt({attribute:!1})],cr.prototype,"hass",void 0),i([bt({attribute:!1})],cr.prototype,"device",void 0),i([bt({attribute:!1})],cr.prototype,"progress",void 0),cr=i([mt("dc-status-card")],cr);const dr="Dreame Control",hr="dc:set:",pr=t=>{const e=null==t?[]:Array.isArray(t)?t:[t];return e.every(t=>!!t&&"object"==typeof t&&!Array.isArray(t))?e:void 0},ur="dc-schedules-changed",mr=()=>window.dispatchEvent(new Event(ur)),_r=(t,e,o)=>null!=t&&e&&e.mapId!==e.floorId&&t===e.mapId&&o?.length&&!o.includes(t)?e.floorId:t,gr=(t,e)=>`${t} ${e}`,br=(t,e)=>t?.name?.trim()||e,fr=(t,e)=>[].concat(e).some(e=>t.name===gr(e,t.time))?"":t.name,vr=(t,e)=>t.filter(t=>{const o=t.simple??t.editable?.schedule;return!!o&&$r(o)&&o.mapId===e}),yr=t=>(t?.attributes.maps??[]).map(t=>Number(t?.id)).filter(t=>Number.isFinite(t)),wr=t=>"string"==typeof t&&/^[a-z0-9_]+$/.test(t),xr=t=>"all"===t.mode&&t.repeats>1,$r=t=>"all"!==t.mode||xr(t),kr=()=>({name:"",time:"10:00",timeEnabled:!0,extraTimes:[],triggers:[],conditions:[],days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],namedZones:[],repeats:1,suction:null,presence:"any",presenceEntities:[],waitHours:2,notToday:!1,mapId:null,settings:{}}),Cr=(t,e,o)=>{if(e!==t.presence)return null===o?.presenceEntities&&o.presence===e?{presence:e,presenceEntities:null}:{presence:e,presenceEntities:t.presenceEntities??[]}},Ar=["home","on","unknown","unavailable"],Mr=["person","device_tracker","binary_sensor"],Sr=new Set(["presence","occupancy","motion"]),zr=/^[a-z_]+\.[a-z0-9_]+$/,Lr="{{ states('zone.home') | int(-1) == 0 }}",Tr=Ar.map(t=>`'${t}'`).join(", "),Hr=new RegExp(`^\\{\\{ \\[([^\\]]*)\\] \\| map\\('states'\\) \\| select\\('in', \\[${Tr}\\]\\) \\| list \\| count == 0 \\}\\}$`),Er=t=>[...new Set(t.filter(t=>zr.test(t)))],Dr=t=>{const e=Er(t);return e.length?`{{ [${e.map(t=>`'${t}'`).join(", ")}] | map('states') | select('in', [${Tr}]) | list | count == 0 }}`:Lr},Nr=t=>{if(t===Lr||"{{ states('zone.home') | int(0) == 0 }}"===t)return[];const e="string"==typeof t?Hr.exec(t):null;if(!e)return null;const o=e[1].split(",").map(t=>t.trim().replace(/^'(.*)'$/,"$1"));return o.length&&o.every(t=>zr.test(t))?o:null},Rr=new Set(["alias","enabled"]),Vr=(t,e)=>Object.keys(t).every(t=>Rr.has(t)||e.includes(t)),Pr=t=>{if("numeric_state"===t.condition&&Vr(t,["condition","entity_id","below"]))return"zone.home"===t.entity_id&&1===t.below?[]:null;if("template"===t.condition&&Vr(t,["condition","value_template"])){const e=Nr(t.value_template);return e&&e.length?e:null}return null},Ir=(t,e)=>void 0===t.enabled?e:{...e,enabled:t.enabled},Or=t=>String(t.attributes.friendly_name??t.entity_id),jr=t=>Object.values(t.states).filter(t=>{const e=t.entity_id.split(".")[0];return!!Mr.includes(e)&&("binary_sensor"!==e||Sr.has(String(t.attributes.device_class)))}).map(t=>({id:t.entity_id,name:Or(t)})).sort((t,e)=>Mr.indexOf(t.id.split(".")[0])-Mr.indexOf(e.id.split(".")[0])||t.name.localeCompare(e.name)),Ur=(t,e)=>e.length?e.filter(e=>{return!(o=t.states[e])||Ar.includes(o.state);var o}).map(e=>t.states[e]?Or(t.states[e]):e):Object.values(t.states).filter(t=>t.entity_id.startsWith("person.")&&"home"===t.state).map(Or),Fr=t=>t.off?{enabled:!1}:{},Wr=t=>void 0===t.enabled||!0===t.enabled?{}:!1===t.enabled?{off:!0}:void 0,qr=/^[a-z_]+\.[a-z0-9_]+$/,Zr=/^([01]\d|2[0-3]):[0-5]\d$/,Br=t=>"string"==typeof t&&qr.test(t),Kr=t=>"away"===t.kind?Number.isInteger(t.minutes)&&t.minutes>=0:Br(t.entity)&&""!==t.to.trim()&&Number.isInteger(t.minutes)&&t.minutes>=0,Gr=t=>{switch(t.kind){case"state":return Br(t.entity)&&""!==t.state.trim();case"numeric":return Br(t.entity)&&(null!==t.above||null!==t.below)&&(null===t.above||null===t.below||t.above<t.below);case"time":return Zr.test(t.after)&&Zr.test(t.before)&&t.after!==t.before;default:return Br(t.entity)}},Yr=t=>t>0?{for:{minutes:t}}:{},Xr=(t,e)=>t.map((t,o)=>"away"===t.kind?{id:"dc:away",trigger:"template",value_template:Dr(e),...Yr(t.minutes),...Fr(t)}:{id:`dc:state:${o}`,trigger:"state",entity_id:t.entity,to:t.to.trim(),...Yr(t.minutes),...Fr(t)}),Jr=t=>t.map((t,e)=>({...Qr(t,`dc:if:${t.kind}:${e}`),...Fr(t)})),Qr=(t,e)=>{switch(t.kind){case"state":{const o={condition:"state",entity_id:t.entity,state:t.state.trim()};return t.not?{alias:e,condition:"not",conditions:[o]}:{alias:e,...o}}case"numeric":return{alias:e,condition:"numeric_state",entity_id:t.entity,...null!==t.above?{above:t.above}:{},...null!==t.below?{below:t.below}:{}};case"time":return{alias:e,condition:"time",after:`${t.after}:00`,before:`${t.before}:00`};case"workday":return{alias:e,condition:"state",entity_id:t.entity,state:"on"};case"calendar":return{alias:e,condition:"state",entity_id:t.entity,state:"off"}}},ta=t=>{const e=t.id,o=t.trigger??t.platform,i=(t=>{if(null==t)return 0;if("object"==typeof t&&!Array.isArray(t)){const e=t;if(Object.keys(e).some(t=>!["hours","minutes","seconds"].includes(t)))return;const o=60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60;return Number.isInteger(o)&&o>=0?o:void 0}if("string"==typeof t&&/^\d{1,2}:\d{2}(:\d{2})?$/.test(t)){const[e,o,i=0]=t.split(":").map(Number),s=60*e+o+i/60;return Number.isInteger(s)?s:void 0}})(t.for),s=Wr(t);if(void 0===i||!s)return;const r=e=>Object.keys(t).every(t=>e.includes(t));if("dc:away"===e&&"template"===o&&r(["id","trigger","platform","value_template","for","enabled"])){const e=Nr(t.value_template);if(null===e)return;return{trigger:{kind:"away",minutes:i,...s},presence:e}}if("string"==typeof e&&/^dc:state:\d+$/.test(e)&&"state"===o&&r(["id","trigger","platform","entity_id","to","for","enabled"])){if(!Br(t.entity_id)||"string"!=typeof t.to||!t.to)return;return{trigger:{kind:"state",entity:t.entity_id,to:t.to,minutes:i,...s}}}},ea=t=>{const e=Wr(t),o=e&&oa(t);return o&&{...o,...e}},oa=t=>{const e=/^dc:if:([a-z]+):\d+$/.exec(String(t.alias??""));if(!e)return;const o=e=>Object.keys(t).every(t=>["alias","condition","enabled",...e].includes(t));switch(e[1]){case"state":if("not"===t.condition){const e=Array.isArray(t.conditions)&&1===t.conditions.length?t.conditions[0]:void 0;if(!o(["conditions"])||!e||"state"!==e.condition||Object.keys(e).some(t=>!["condition","entity_id","state"].includes(t)))return;if(!Br(e.entity_id)||"string"!=typeof e.state)return;return{kind:"state",entity:e.entity_id,state:e.state,not:!0}}if("state"!==t.condition||!o(["entity_id","state"])||!Br(t.entity_id)||"string"!=typeof t.state)return;return{kind:"state",entity:t.entity_id,state:t.state,not:!1};case"numeric":{const e=t=>void 0===t?null:"number"==typeof t&&Number.isFinite(t)?t:void 0,i=e(t.above),s=e(t.below);if("numeric_state"!==t.condition||!o(["entity_id","above","below"])||!Br(t.entity_id)||void 0===i||void 0===s)return;if(null===i&&null===s)return;return{kind:"numeric",entity:t.entity_id,above:i,below:s}}case"time":{const e=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d:00$/.test(t)?t.slice(0,5):void 0,i=e(t.after),s=e(t.before);if("time"!==t.condition||!o(["after","before"])||!i||!s)return;return{kind:"time",after:i,before:s}}case"workday":case"calendar":{const i="workday"===e[1]?"on":"off";if("state"!==t.condition||!o(["entity_id","state"])||!Br(t.entity_id)||t.state!==i)return;return{kind:e[1],entity:t.entity_id}}}},ia=t=>"string"==typeof t&&("dc:away"===t||/^dc:state:\d+$/.test(t)),sa=t=>"string"==typeof t&&/^dc:if:[a-z]+:\d+$/.test(t),ra=(t,e)=>({triggers:(pr(t.triggers??t.trigger)??[]).filter(t=>t!==e&&!ia(t.id)),conditions:(pr(t.conditions??t.condition)??[]).filter(t=>!("string"==typeof t.alias&&t.alias.startsWith("dc:")))}),aa=t=>{if(la(t))return;const e={triggers:[],conditions:[]},o=ca(t,e);return!o||!e.triggers.length&&!e.conditions.length||[...e.triggers,...e.conditions].some(na)||e.triggers.some(t=>"time"===(t.trigger??t.platform))?void 0:{schedule:o,foreign:e}},na=t=>Array.isArray(t)?t.some(na):!(!t||"object"!=typeof t)&&Object.entries(t).some(([t,e])=>("alias"===t||"id"===t)&&"string"==typeof e&&e.startsWith("dc:")||na(e)),la=t=>ca(t),ca=(t,e)=>{if(!t||"object"!=typeof t)return;const o=pr(t.triggers??t.trigger),i=pr(t.conditions??t.condition),s=pr(t.actions??t.action);if(!o||!i||!s)return;if(!o.length)return;if(null!=t.alias&&"string"!=typeof t.alias)return;const r=[...i,...s].map(t=>t.alias).filter(t=>"string"==typeof t&&t.startsWith("dc:"));if(new Set(r).size!==r.length)return;const a={name:"",time:"10:00",timeEnabled:!0,extraTimes:[],triggers:[],conditions:[],days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],namedZones:[],repeats:1,suction:null,presence:"any",presenceEntities:[],waitHours:2,notToday:!1,mapId:null,settings:{}};a.name=t.alias??"";const n=t=>{if(null==t)return[...Ls];const e=(Array.isArray(t)?t:[t]).map(t=>zs.indexOf(t));return e.includes(-1)?void 0:e};let l,c,d=!1;a.timeEnabled=!1;const h=new Set;for(const t of o){if("string"==typeof t.id){if(h.has(t.id))return;h.add(t.id)}const o=ia(t.id)||"time"===(t.trigger??t.platform)&&!d;if(e&&!o){e.triggers.push(t);continue}if(!ia(t.id)&&"time"===(t.trigger??t.platform)){const e=Array.isArray(t.at)?t.at:[t.at];if(d||!e.length||!e.every(t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)))return;d=!0,a.timeEnabled=!0;const[o,...i]=e.map(t=>t.length>5&&!t.endsWith(":00")?t:t.slice(0,5));if(a.time=o,a.extraTimes=i,l=n(t.weekday),!l)return;continue}const i=ta(t);if(!i)return;i.presence&&(c=i.presence),a.triggers.push(i.trigger)}if(a.triggers.filter(t=>"away"===t.kind).length>1)return;a.days=l??[...Ls];let p=!1;for(const t of i)if(!e||"string"==typeof t.alias&&t.alias.startsWith("dc:"))if("dc:away"===t.alias)a.presence="skip",a.presenceEntities=Pr(t);else if("dc:not_today"===t.alias)a.notToday=!0;else if("dc:days"===t.alias){p=!0;const e="time"===t.condition&&Object.keys(t).every(t=>["alias","condition","weekday"].includes(t))?n(t.weekday):void 0;if(!e||d&&JSON.stringify([...e].sort())!==JSON.stringify([...a.days].sort()))return;a.days=e}else if(sa(t.alias)){const e=ea(t);if(!e)return;a.conditions.push(e)}else{if("dc:map"!==t.alias)return;{const e=ha(t.value_template);if(void 0===e)return;a.mapId=e}}else e.conditions.push(t);let u=!1;for(const t of s)if("dc:wait_away"===t.alias){a.presence="wait",a.presenceEntities=Nr(t.wait_template);const e=da(t.timeout);if(void 0===e)return;a.waitHours=e}else if("dc:suction"===t.alias){const e=t.data?.option??null;if(null!==e&&"string"!=typeof e)return;a.suction=e}else if("string"==typeof t.alias&&t.alias.startsWith(hr)){const e=t.alias.slice(7),o=t.action??t.service;if(fs.includes(e)&&"select.select_option"===o&&"string"==typeof t.data?.option)a.settings[e]=t.data.option;else{if(!vs.includes(e)||"switch.turn_on"!==o&&"switch.turn_off"!==o)return;a.settings[e]="switch.turn_on"===o}}else if("dc:clean_all"===t.alias){if(u||"dreame_control.vacuum_clean_segment"!==(t.action??t.service))return;u=!0;const e=[].concat(t.data?.segments??[]);if(a.repeats=t.data?.repeats??1,!e.length||!e.every(t=>Number.isInteger(t))||!Number.isInteger(a.repeats)||a.repeats<2)return;a.mode="all",a.rooms=e}else{if("dc:clean"!==t.alias)return;{if(u)return;u=!0;const e=t.action??t.service;if(a.repeats=t.data?.repeats??1,!Number.isInteger(a.repeats))return;if("dreame_control.vacuum_clean_segment"===e){a.mode="rooms";const e=[].concat(t.data?.segments??[]);if(!e.every(t=>Number.isInteger(t)))return;a.rooms=e}else if("dreame_control.vacuum_clean_zone"===e){a.mode="zone";const e=t.data?.zone??[];if(!Array.isArray(e)||!e.every(t=>{return e=t,o=4,Array.isArray(e)&&(void 0===o||e.length===o)&&e.every(t=>"number"==typeof t&&Number.isFinite(t));var e,o}))return;a.zones=e}else if("dreame_control.vacuum_clean_named_zone"===e){a.mode="named";const e=[].concat(t.data?.zone??[]);if(!e.length||!e.every(t=>"string"==typeof t&&t.trim()))return;a.namedZones=e}else if("vacuum.start"!==e)return}}if(!(a.triggers.length&&a.days.length<7)||p){if(c)if("any"===a.presence)a.presenceEntities=c;else if(null===a.presenceEntities||JSON.stringify(a.presenceEntities)!==JSON.stringify(c))return;return u?a:void 0}},da=t=>{let e;if(null==t)return;if("number"==typeof t)e=t;else if("string"==typeof t){const o=t.split(":").map(Number);if(o.some(t=>!Number.isFinite(t)))return;const[i=0,s=0,r=0]=o;e=3600*i+60*s+r}else{if("object"!=typeof t)return;{const o=t;e=86400*Number(o.days??0)+3600*Number(o.hours??0)+60*Number(o.minutes??0)+Number(o.seconds??0)+Number(o.milliseconds??0)/1e3}}const o=e/3600;return Number.isInteger(o)&&o>=1?o:void 0};function ha(t){const e=/==\s*(\d+)/.exec(String(t??""));return e?Number(e[1]):void 0}const pa=t=>t.sort((t,e)=>ua(t.simple??t.editable?.schedule).localeCompare(ua(e.simple??e.editable?.schedule))||t.name.localeCompare(e.name)),ua=t=>t?.timeEnabled?[t.time,...t.extraTimes].sort()[0]:"99",ma=async(t,e)=>{if(!oe(t))return(async(t,e)=>{const{automations:o}=await t.callWS({type:`${Lt}/schedules/list`,entry_id:e.entry_id});return pa(o.map(e=>{const o=t.states[e.entity_id],i=e.config??void 0;return{entityId:e.entity_id,id:i?.id??e.id??o?.attributes.id,name:o?.attributes.friendly_name??e.name??i?.alias??e.entity_id,enabled:"on"===o?.state,lastTriggered:o?.attributes.last_triggered??void 0,config:i,agenda:e.agenda,simple:i?.id?la(i):void 0}}))})(t,e);const o=await Promise.all((e.device_ids??[]).map(e=>t.callWS({type:"search/related",item_type:"device",item_id:e}))),i=[...new Set(o.flatMap(t=>t.automation??[]))],s=await Promise.all(i.map(e=>ga(t,e))),r=i.map((e,o)=>{const i=t.states[e],{config:r,fromFile:a}=s[o];return{entityId:e,id:r?.id??i?.attributes.id,name:i?.attributes.friendly_name??r?.alias??e,enabled:"on"===i?.state,lastTriggered:i?.attributes.last_triggered??void 0,config:r,simple:r?.id&&a?la(r):void 0,editable:r?.id&&a?aa(r):void 0}});return pa(r)},_a=async t=>{const e=Object.keys(t.states).filter(t=>t.startsWith("automation.")),o=await Promise.all(e.map(e=>ga(t,e)));return e.map((e,i)=>{const s=t.states[e],r=o[i].config;return{entityId:e,id:r?.id??s?.attributes.id,name:s?.attributes.friendly_name??r?.alias??e,config:r}})},ga=async(t,e)=>{const o=t.states[e]?.attributes.id;if(wr(o)&&oe(t))try{const e=await t.callApi("GET",`config/automation/config/${encodeURIComponent(o)}`);if(e&&"object"==typeof e)return{config:{...e,id:e.id??o},fromFile:!0}}catch{}const i=await t.callWS({type:"automation/config",entity_id:e}).then(t=>t.config).catch(()=>{});return{config:i,fromFile:!1}},ba="automation entity not found",fa=async(t,e,o)=>{try{const{label:i,category:s}=await(async t=>{const e=await t.callWS({type:"config/label_registry/list"}),o=e.find(t=>t.name===dr)?.label_id??(await t.callWS({type:"config/label_registry/create",name:dr,icon:"mdi:robot-vacuum"})).label_id,i=await t.callWS({type:"config/category_registry/list",scope:"automation"}),s=i.find(t=>t.name===dr)?.category_id??(await t.callWS({type:"config/category_registry/create",scope:"automation",name:dr,icon:"mdi:robot-vacuum"})).category_id;return{label:o,category:s}})(t),r=await(async(t,e,o)=>{for(let i=0;i<20;i++){const s=(o?.()??t).states,r=Object.keys(s).find(t=>t.startsWith("automation.")&&s[t].attributes.id===e);if(r)return t.callWS({type:"config/entity_registry/get",entity_id:r});if(10===i||19===i){const o=(await t.callWS({type:"config/entity_registry/list"})).find(t=>"automation"===t.platform&&t.unique_id===e);if(o)return o}await new Promise(t=>setTimeout(t,500))}})(t,e,o);if(!r)return ba;const a=r.labels??[],n={};return a.includes(i)||(n.labels=[...a,i]),r.categories?.automation||(n.categories={...r.categories,automation:s}),void(Object.keys(n).length&&await t.callWS({type:"config/entity_registry/update",entity_id:r.entity_id,...n}))}catch(t){return t?.message??String(t)}},va=async(t,e,o)=>(await t.callApi("POST",`config/automation/config/${encodeURIComponent(String(e.id))}`,e),fa(t,String(e.id),o)),ya=(t,e)=>t.callApi("DELETE",`config/automation/config/${encodeURIComponent(e)}`);let wa=0;const xa=()=>`dreame_control_${Date.now().toString(36)}_${(wa++).toString(36)}`,$a=t=>{const e=t?`/config/automation/edit/${encodeURIComponent(t)}`:"/config/automation/dashboard";history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))},ka=(t,e)=>{const o=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:e,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(t).map(t=>[t.type,Number(t.value)]));return Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute)},Ca=(t,e)=>{const o=t-(ka(new Date(t),e)-t);return new Date(o-(ka(new Date(o),e)-t))},Aa=(t,e,o=new Date,i)=>{if(!e.length)return;const s=i||Intl.DateTimeFormat().resolvedOptions().timeZone,r=new Date(ka(o,s));let a;for(const i of t){const[t,n]=i.split(":").map(Number);for(let i=0;i<8;i++){const l=Date.UTC(r.getUTCFullYear(),r.getUTCMonth(),r.getUTCDate()+i,t,n),c=(new Date(l).getUTCDay()+6)%7,d=Ca(l,s);if(d>o&&e.includes(c)){(!a||d<a)&&(a=d);break}}}return a},Ma=t=>null==t?[]:Array.isArray(t)?t:[t],Sa=t=>{const e=Ma(t).map(t=>zs.indexOf(t)).filter(t=>t>=0);return Ma(t).length?e:[...Ls]},za=t=>{const e="string"==typeof t?/^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(t):null;return e&&Number(e[1])<24?`${e[1].padStart(2,"0")}:${e[2]}:${e[3]??"00"}`:void 0},La=new Set(["vacuum.start","dreame_control.vacuum_clean_segment","dreame_control.vacuum_clean_zone","dreame_control.vacuum_clean_spot","dreame_control.vacuum_start_shortcut","dreame_control.vacuum_clean_named_zone","dreame_vacuum.vacuum_clean_segment","dreame_vacuum.vacuum_clean_zone","dreame_vacuum.vacuum_clean_spot","dreame_vacuum.vacuum_start_shortcut"]),Ta=t=>Ma(t).flatMap(t=>t&&"object"==typeof t&&!1!==t.enabled?[t,...Ta(t.sequence),...Ta(t.then),...Ta(t.else),...Ta(t.default),...Ta(t.parallel),...Ma(t.choose).flatMap(t=>Ta(t?.sequence))]:[]),Ha=t=>Ma(t).flatMap(t=>t&&"object"==typeof t&&!1!==t.enabled?"and"===t.condition?Ha(t.conditions):Array.isArray(t.and)?Ha(t.and):[t]:[]),Ea=(t,e=new Date,o)=>{if(!(t=>Ta(t.actions??t.action).some(t=>La.has(t.action??t.service)))(t))return;const i=Ha(t.conditions??t.condition).filter(t=>"time"===t.condition).map(t=>({days:Sa(t.weekday),after:za(t.after),before:za(t.before)}));let s;for(const r of Ma(t.triggers??t.trigger)){if(!r||!1===r.enabled||"time"!==(r.trigger??r.platform))continue;const t=Ma(r.at).map(za).filter(t=>!!t&&i.every(e=>{return o=t,i=e.after,s=e.before,i&&s?i<=s?o>=i&&o<s:o>=i||o<s:i?o>=i:!s||o<s;var o,i,s}));if(!t.length)continue;const a=i.reduce((t,e)=>t.filter(t=>e.days.includes(t)),Sa(r.weekday)),n=Aa(t.map(t=>t.slice(0,5)),a,e,o);n&&(!s||n<s)&&(s=n)}return s},Da=t=>t.trim().toLowerCase().replace(/[\s-]+/g,"_"),Na=new Set(["default_mode","other"]),Ra=t=>{if(!t||"object"!=typeof t)return;const e=Object.entries(t).map(([t,e])=>({room:Number(t),reason:"string"==typeof e?Da(e):""})).filter(t=>Number.isInteger(t.room)&&t.room>0);return e.length?e:void 0},Va=t=>{const e="string"==typeof t?Da(t):"";return e&&!Na.has(e)?e:void 0},Pa=(t,e)=>void 0===e?{}:{[t]:e},Ia=(t,e)=>{const o=e?.entities.sensor?.cleaning_history,i=o&&t?.states[o]?.attributes||{};return Object.values(i).filter(t=>!!t&&"object"==typeof t&&"timestamp"in t).map((t,e)=>({index:e+1,timestamp:Number(t.timestamp),duration:String(t.cleaning_time??""),area:String(t.cleaned_area??""),status:String(t.status??""),completed:"boolean"==typeof t.completed?t.completed:void 0,..."string"==typeof t.interrupt_reason&&t.interrupt_reason?{reason:t.interrupt_reason}:{},...Pa("blocked",Ra(t.blocked_rooms)),...Pa("method",Va(t.cleanup_method))}))},Oa=t=>{const e=parseFloat(t);return Number.isFinite(e)?e:0},ja=t=>Oa(t.duration),Ua=t=>Oa(t.area),Fa=t=>!0!==t.completed&&0===ja(t)&&0===Ua(t),Wa=(t,e)=>{const o=[];for(const i of t){const t=e(i.timestamp),s=o[o.length-1];s?.key===t?s.entries.push(i):o.push({key:t,entries:[i]})}return o},qa=(t,e,o=7)=>{const i=e-86400*o,s=t.filter(t=>t.timestamp>=i&&!Fa(t));return{count:s.length,minutes:s.reduce((t,e)=>t+ja(e),0),area:Math.round(s.reduce((t,e)=>t+Ua(e),0))}},Za=(t,e,o)=>{const i=o.toLowerCase().replace(/\s+/g,"_"),s=e?.entities.sensor?.status,r=s?t?.states[s]:void 0,a=r?t?.formatEntityState?.(r,i):void 0;return a&&a!==i?a:void 0},Ba=["quiet","standard","strong","turbo"],Ka=["low","medium","high"],Ga=t=>(t+6)%7,Ya=t=>[...t.padStart(7,"0").slice(-7)].flatMap((t,e)=>"1"===t?[Ga(e)]:[]).sort((t,e)=>t-e),Xa=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);function Ja(t){const e=t?.attributes.schedule;if(!Array.isArray(e))return;const o=[];for(const t of e){const e=Number(t?.id);if(!Number.isInteger(e)||e<1||!Xa(t.time))continue;const i=Array.isArray(t.options)?t.options.map(Number).filter(t=>Number.isInteger(t)&&t>0):[];o.push({id:e,enabled:!!t.enabled,invalid:!!t.invalid,time:t.time,days:t.once?[]:Ya(String(t.repeats??"")),once:!!t.once,mapId:Number(t.map_id)||0,suction:Number(t.suction_level)||0,water:Number(t.water_volume)||0,rooms:i})}return Qa(o)}const Qa=t=>t.sort((t,e)=>t.time.localeCompare(e.time)||(t.id??0)-(e.id??0)),tn=3e4;function en(t,e,o){for(const[t,i]of e)i.until<=o&&e.delete(t);if(!e.size)return t;const i=t.filter(t=>!e.has(t.id));return Qa([...i,...[...e.values()].flatMap(t=>t.task?[t.task]:[])])}function on(t,e,o=new Date,i){if(t.enabled&&!t.invalid&&(!t.rooms.length||!t.mapId||null==e||t.mapId===e))return Aa([t.time],t.once?Ls:t.days,o,i)}const sn=(t,e=1)=>{const o=Ba.indexOf(t);return o<0?e:o},rn=(t,e=2)=>{const o=Ka.indexOf(String(t??"").toLowerCase());return o<0?e:o+1},an=(t,e)=>({enabled:!0,invalid:!1,time:"10:00",days:[0,1,2,3,4],once:!1,mapId:0,suction:t,water:e,rooms:[]}),nn=(t,e,o)=>{return t.callWS({type:`${Lt}/robot_schedule/save`,entry_id:e.entry_id,task:{...o.id?{id:o.id}:{},enabled:o.enabled,time:o.time,days:(i=o.days,Ls.map(t=>i.includes(Ga(t))?"1":"0").join("")),once:o.once,map_id:o.rooms.length?o.mapId:0,suction:o.suction,water:o.water,rooms:o.rooms}});var i},ln=(t,e,o,i)=>t.callWS({type:`${Lt}/robot_schedule/toggle`,entry_id:e.entry_id,schedule_id:o,enabled:i}),cn=(t,e,o)=>t.callWS({type:`${Lt}/robot_schedule/delete`,entry_id:e.entry_id,schedule_id:o});let dn=class extends pt{constructor(){super(...arguments),this._robotAt=0,this._nextAt=0,this._nextSeq=0,this._invalidate=()=>{this._nextAt=0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),window.addEventListener(ur,this._invalidate)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(ur,this._invalidate)}willUpdate(){this._updateRobotNext();const t=this.device?.entry_id;if(!this.hass||!this.device||t===this._nextFor&&Date.now()-this._nextAt<3e5)return;this._nextFor=t,this._nextAt=Date.now();const e=++this._nextSeq;ma(this.hass,this.device).then(o=>{if(this.device?.entry_id!==t||e!==this._nextSeq)return;const i=Ut(this.hass,this.device)?.attributes.selected_map_id,s=this.hass?.config?.time_zone,r=t=>{if(t.simple)return(t=>!$r(t)||null==t.mapId||null==i||t.mapId===Number(i))(t.simple)?((t,e=new Date,o)=>t.timeEnabled?Aa([t.time,...t.extraTimes],t.days,e,o):void 0)(t.simple,new Date,s):void 0;const e=t.config??t.agenda;if(!e)return;const o=(t=>{const e=Ha(t.conditions??t.condition).find(t=>"dc:map"===t.alias);return e?ha(e.value_template):void 0})(e);return null==o||null==i||o===Number(i)?Ea(e,new Date,s):void 0};this._next=o.filter(t=>t.enabled).map(t=>({date:r(t),name:t.name})).filter(t=>!!t.date).sort((t,e)=>t.date.getTime()-e.date.getTime())[0]}).catch(()=>{e===this._nextSeq&&(this._next=void 0)})}_updateRobotNext(){const t=Ut(this.hass,this.device);if(t===this._robotFor&&Date.now()-this._robotAt<6e4&&(!this._robotNext||this._robotNext.date.getTime()>Date.now()))return;this._robotFor=t,this._robotAt=Date.now();const e=Number(t?.attributes.selected_map_id)||void 0,o=(t=>{if("string"==typeof t&&t)try{return new Intl.DateTimeFormat("en-US",{timeZone:t}),t}catch{return}})(t?.attributes.timezone)??this.hass?.config?.time_zone,i=zt(this.hass,"edit_robot_schedule");this._robotNext=(Ja(t)??[]).map(t=>({date:on(t,e,new Date,o),name:i})).filter(t=>!!t.date).sort((t,e)=>t.date.getTime()-e.date.getTime())[0]}render(){const t=t=>zt(this.hass,t),e=Ia(this.hass,this.device)[0],o=[this._next,this._robotNext].filter(t=>!!t).sort((t,e)=>t.date.getTime()-e.date.getTime())[0];return B`
      <h3>${t("agenda")}</h3>
      <button class="row" @click=${()=>lr(this,"schedules")}>
        ${eo(ke)}
        <div class="grow">
          <div class="label">${t("next_clean")}</div>
          <div class="value">
            ${o?`${Ds(this.hass,o.date,{weekday:"long",hour:"2-digit",minute:"2-digit"})} · ${o.name}`:t("none")}
          </div>
        </div>
        ${eo(Ae)}
      </button>
      <button class="row" @click=${()=>lr(this,"history")}>
        ${eo(Ne)}
        <div class="grow">
          <div class="label">${t("last_clean")}</div>
          <div class="value">
            ${e?`${Ds(this.hass,e.timestamp,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} · ${e.area} · ${e.duration}`:t("none")}
          </div>
        </div>
        ${eo(Ae)}
      </button>
    `}};dn.styles=nr,i([bt({attribute:!1})],dn.prototype,"hass",void 0),i([bt({attribute:!1})],dn.prototype,"device",void 0),i([ft()],dn.prototype,"_next",void 0),dn=i([mt("dc-agenda-card")],dn);const hn={low_water_warning:["no_water_left","no_water_left_after_clean","no_water_for_clean","low_water","tank_not_installed"],clean_water_tank_status:["not_installed","low_water"],dirty_water_tank_status:["not_installed_or_full"],detergent_status:["low_detergent"],dust_bag_status:["not_installed","check"]};let pn=class extends pt{constructor(){super(...arguments),this._threshold=10,this._onThreshold=t=>{t.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(re,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(re,this._onThreshold)}willUpdate(){const t=this.device?.entry_id;this.hass&&t&&t!==this._thresholdFor&&(this._thresholdFor=t,se(this.hass,t).then(e=>{this._thresholdFor===t&&(this._threshold=e??10)}))}_alerts(){const t=this.device?.entities.sensor??{},e=[],o=t.error?this.hass?.states[t.error]:void 0;o&&!["no_error","unavailable","unknown"].includes(o.state)&&e.push({text:this.hass?.formatEntityState?.(o)??o.state,error:!0});const i=this.device?.entities.switch?.auto_water_refilling,s=!!i&&"on"===this.hass?.states[i]?.state;for(const o of function(t,e,o=!1){return Object.entries(hn).filter(([t])=>!(o&&"low_water_warning"===t)).map(([e,o])=>({id:t[e],states:o})).filter(({id:t,states:o})=>{const i=t?e(t):void 0;return void 0!==i&&o.includes(i)}).map(({id:t})=>t)}(t,t=>this.hass?.states[t]?.state,s)){const t=this.hass.states[o],i=String(t.attributes.friendly_name??o).replace(`${this.device?.name} `,"");e.push({text:`${i} · ${this.hass?.formatEntityState?.(t)??t.state}`,error:!1,section:"settings"})}for(const[o,i]of Object.entries(t)){if(!o.endsWith("_left")||o.endsWith("_time_left"))continue;const t=this.hass?.states[i],s=Number(t?.state);"%"===t?.attributes.unit_of_measurement&&!Number.isNaN(s)&&s<=this._threshold&&e.push({text:`${String(t.attributes.friendly_name??o).replace(`${this.device?.name} `,"")} · ${s} %`,error:!1})}return e}render(){const t=t=>zt(this.hass,t),e=this._alerts();return B`
      <h3>${t("section_maintenance")}</h3>
      ${e.length?e.map(t=>B`<button class="row" @click=${()=>lr(this,t.section??(t.error?"clean":"maintenance"))}>
              <span class=${t.error?"err":"warn"}>${eo(t.error?we:to)}</span>
              <div class="grow value">${t.text}</div>
              ${eo(Ae)}
            </button>`):B`<button class="row" @click=${()=>lr(this,"maintenance")}>
            <span class="ok">${eo("M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z")}</span>
            <div class="grow value">${t("all_good")}</div>
            ${eo(Ae)}
          </button>`}
    `}};pn.styles=[nr,c`
      .ok .icon {
        color: var(--success-color, #43a047);
      }
      .warn .icon {
        color: var(--warning-color, #ffa600);
      }
      .err .icon {
        color: var(--error-color, #db4437);
      }
    `],i([bt({attribute:!1})],pn.prototype,"hass",void 0),i([bt({attribute:!1})],pn.prototype,"device",void 0),i([ft()],pn.prototype,"_threshold",void 0),pn=i([mt("dc-care-card")],pn);const un=["settings","maintenance"];let mn=class extends Js{constructor(){super(...arguments),this._narrow=!1,this._resize=new ResizeObserver(()=>{const t=this.clientWidth<=900;this.toggleAttribute("narrow",t),t!==this._narrow&&(this._narrow=t)})}connectedCallback(){super.connectedCallback(),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}willUpdate(t){super.willUpdate(t),this.cooperative=this._narrow}_sectionLook(){return{console:!0,wide:!1}}_open(t){this._goSection(t)&&this.renderRoot.querySelector(".content")?.scrollTo({top:0})}_mapTitle(){const t=this._vacuum?.attributes.selected_map;return t?`${this._t("live_map")} · ${t}`:this._t("live_map")}render(){if(!this.device)return io(this._t("loading"));const t=this._vacuum,e=this._currentSection,o=!un.includes(e),i="clean"===e;return B`
      <div class="console" @map-state-changed=${()=>this.requestUpdate()} @open-section=${t=>this._open(t.detail)}>
        <nav class="page-tabs" role="tablist" @keydown=${Qs}>
          ${this._sections.map(t=>{const o=e===t.id;return B`<button
              role="tab"
              aria-selected=${o?"true":"false"}
              aria-controls="panel"
              tabindex=${o?0:-1}
              class=${o?"on":""}
              @click=${()=>this._open(t.id)}
            >
              ${eo(t.icon,18)}<span>${this._t(t.label)}</span>
            </button>`})}
        </nav>
        <div class="content ${o?"with-map":"no-map"}" id="panel" role="tabpanel">
          ${o?B`<section class="map-card">
                <header class="map-head">
                  <span class="map-title">${this._mapTitle()}</span>
                  ${this._renderMapButtons("hbtn")}
                </header>
                <div class="map-body">${this._renderMapLayer(!1,!1)}</div>
              </section>`:Y}
          <div class="side">
            ${i?B`<dc-status-card .hass=${this.hass} .device=${this.device} .progress=${this._progress}></dc-status-card>`:Y}
            ${t?this._renderSection():io(this._t("loading"))}
            ${i?B`<dc-agenda-card .hass=${this.hass} .device=${this.device}></dc-agenda-card>
                  <dc-care-card .hass=${this.hass} .device=${this.device}></dc-care-card>`:Y}
          </div>
        </div>
      </div>
    `}};var _n;mn.styles=[po,c`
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
    `],i([ft()],mn.prototype,"_narrow",void 0),mn=i([mt("dc-console-view")],mn);let gn=_n=class extends pt{constructor(){super(...arguments),this.heading="",this._onKey=t=>{if("Escape"!==t.key||t.defaultPrevented)return;const e=document.activeElement;!t.composedPath().includes(this)&&e&&e!==document.body||this._requestClose()},this._onDevicesChanged=async()=>{const t=this.hass,e=this.device?.entry_id;if(!t||!e)return;const o=(await Ht(t,()=>this.isConnected))?.find(t=>t.entry_id===e);o&&this.isConnected&&this.device?.entry_id===e&&(this.device=o)},this._focusFirst=()=>this.renderRoot.querySelector(".close")?.focus(),this._focusLast=()=>{const t=this.renderRoot.querySelector(".dialog"),e=t?(t=>{const e=[],o=t=>{for(const i of Array.from(t.children))i.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')&&i.tabIndex>=0&&!i.disabled&&i.getClientRects().length&&e.push(i),i.shadowRoot&&o(i.shadowRoot),o(i)};return o(t),e})(t).filter(t=>!t.classList.contains("sentinel")):[];(e[e.length-1]??this.renderRoot.querySelector(".close"))?.focus()}}confirmClose(){const t=this.renderRoot.querySelector("dc-console-view");return!t||t.confirmLeave()}_requestClose(){this.confirmClose()&&this.close()}connectedCallback(){super.connectedCallback(),this.opener??=zo(),window.addEventListener("keydown",this._onKey),this.addEventListener(Et,this._onDevicesChanged),0===_n._open++&&(document.documentElement.style.overflow="hidden")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.removeEventListener(Et,this._onDevicesChanged),window.clearInterval(this._follow),this._follow=void 0,0===--_n._open&&(document.documentElement.style.overflow="")}followHass(){void 0===this._follow&&(this._follow=window.setInterval(()=>{const t=document.querySelector("home-assistant")?.hass;t&&t!==this.hass&&(this.hass=t)},1e3))}close(){this.isConnected&&(window.clearInterval(this._follow),this._follow=void 0,this.remove(),this.dispatchEvent(new Event("closed")),this.opener?.focus(),this.opener=void 0)}firstUpdated(){this.renderRoot.querySelector(".close")?.focus()}render(){return B`
      <div class="backdrop" @click=${()=>this._requestClose()}></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-label=${this.heading}>
        <span class="sentinel" tabindex="0" @focus=${this._focusLast}></span>
        <div class="head">
          <button class="close" title=${zt(this.hass,"close")} aria-label=${zt(this.hass,"close")} @click=${()=>this._requestClose()}>
            ${eo(Me)}
          </button>
          <div class="title">${this.heading}</div>
        </div>
        <dc-console-view .hass=${this.hass} .device=${this.device}></dc-console-view>
        <span class="sentinel" tabindex="0" @focus=${this._focusFirst}></span>
      </div>
    `}};gn._open=0,gn.styles=c`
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
  `,i([bt({attribute:!1})],gn.prototype,"hass",void 0),i([bt({attribute:!1})],gn.prototype,"device",void 0),i([bt()],gn.prototype,"heading",void 0),gn=_n=i([mt("dc-popup")],gn);const bn=[{id:"start_pause",label:"start"},{id:"stop",label:"stop"},{id:"dock",label:"dock"},{id:"locate",label:"locate_sound"}];let fn=class extends or{constructor(){super(...arguments),this.defaults={buttons:["start_pause","stop","dock","locate"]}}fields(){return[{name:"name",selector:{text:{}}},{name:"buttons",selector:{select:{multiple:!0,mode:"list",options:bn.map(t=>({value:t.id,label:this._t(t.label)}))}}}]}labels(){return{name:this._t("editor_name"),buttons:this._t("editor_buttons")}}clean(t){t.name||delete t.name}};fn=i([mt("dreame-control-tile-card-editor")],fn);let vn=class extends pt{constructor(){super(...arguments),this._list=new ye(this,()=>this._config?.entry_id),this._choice=new ue("tile",()=>this.requestUpdate()),this._sending=!1}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this.isConnected||(!this._popup||this._popup.confirmClose()?(this._popup?.close(),this._popup=void 0):this._popup.followHass())})}setConfig(t){if(!t)throw new Error("Invalid configuration");this._config=t,this._choice.load(t.entry_id,!1!==t.selector)}static getStubConfig(){return{buttons:["start_pause","stop","dock","locate"]}}static getConfigElement(){return document.createElement("dreame-control-tile-card-editor")}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:4,min_rows:2}}willUpdate(t){t.has("hass")&&this._popup?.isConnected&&(this._popup.hass=this.hass)}get _devices(){return this._list.devices}get _device(){return this._choice.pick(this._devices??[])}_t(t){return zt(this.hass,t)}_open(){const t=this._device;if(this._popup?.isConnected)return;if(!this.hass||!t)return;const e=this.renderRoot.querySelector("button.badge")??void 0,o=((t,e,o,i)=>{const s=[...document.body.querySelectorAll("dc-popup")].find(t=>t.device?.entry_id===e.entry_id);if(s)return s.hass=t,i&&!s.opener?.isConnected&&(s.opener=i),s;const r=document.createElement("dc-popup");return r.opener=i??zo(),r.hass=t,r.device=e,r.heading=o,document.body.append(r),r})(this.hass,t,this._config?.name||t.name,e);o.addEventListener("closed",()=>{this._popup===o&&(this._popup=void 0)}),this._popup=o}_press(t,e,o){t.stopPropagation(),this._sending=!0,window.setTimeout(()=>this._sending=!1,1500),this.hass?.callService("vacuum",e,{entity_id:o}).catch(()=>{})}_renderName(t){const e=this._devices??[],o=this._config?.name&&e.length<2?this._config.name:t.name;if(!1===this._config?.selector||e.length<2)return B`<div class="name">${o}</div>`;const i=t=>t.stopPropagation();return B`<label class="name pick" @click=${i} @pointerdown=${i}>
      <span>${o}</span>${eo(Ce,18)}
      <select
        aria-label=${this._t("device")}
        @change=${t=>this._choice.choose(t.target.value)}
      >
        ${e.map(e=>B`<option value=${e.entry_id} ?selected=${e===t}>${e.name}</option>`)}
      </select>
    </label>`}_status(t,e){const o=t.attributes,i=[this.hass?.formatEntityState?.(t)??t.state];if("cleaning"===t.state){const t=e.entities.sensor?.current_room,s=t?this.hass?.states[t]?.state:void 0;s&&!["unknown","unavailable","none"].includes(s)&&i.push(s),o.cleaned_area&&i.push(`${o.cleaned_area} m²`)}return null!=o.battery_level&&i.push(`${o.charging||"charging"===o.status?"⚡ ":""}${o.battery_level} %`),i.join(" · ")}render(){const t=this._device,e=Ut(this.hass,t),o=St(this,this.hass);if(!this._devices||!o)return B`<ha-card>${io(this._t("loading"))}</ha-card>`;if(!e)return B`<ha-card class="empty">${this._t(this._devices.length&&!t?"device_not_found":"no_device")}</ha-card>`;const i="cleaning"===e.state,s="error"===e.state,r=ao(e),a={start_pause:{service:r.main.service,icon:r.main.icon,label:r.main.label,state:{visible:!0,enabled:r.main.enabled}},stop:{service:"stop",icon:Xe,label:"stop",state:r.stop},dock:{service:"return_to_base",icon:Re,label:"dock",state:r.dock},locate:{service:"locate",icon:Pe,label:"locate_sound",state:r.locate}},n=(this._config?.buttons??["start_pause","stop","dock","locate"]).filter(t=>a[t]?.state.visible);return B`
      <ha-card @click=${this._open} class=${i?"active":s?"error":""}>
        <div class="head">
          <!-- Ouverture au clavier : un vrai bouton (la tuile contient d'autres boutons et une
               liste ; elle ne peut pas être elle-même un bouton). -->
          <button class="badge" aria-label=${this._config?.name||t.name} aria-haspopup="dialog">
            ${eo(Ke,22)}
          </button>
          <div class="text">
            ${this._renderName(t)}
            <div class="state">${this._status(e,t)}</div>
          </div>
        </div>
        ${n.length?B`<div class="buttons">
              ${n.map(t=>{const o=a[t];return B`<button
                  title=${this._t(o.label)}
                  ?disabled=${!o.state.enabled||this._sending}
                  @click=${t=>this._press(t,o.service,e.entity_id)}
                >
                  ${eo(o.icon,20)}
                </button>`})}
            </div>`:Y}
      </ha-card>
    `}};vn.styles=c`
    ${so}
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
  `,i([bt({attribute:!1})],vn.prototype,"hass",void 0),i([ft()],vn.prototype,"_config",void 0),i([ft()],vn.prototype,"_sending",void 0),vn=i([mt("dreame-control-tile-card")],vn);const yn="dreame_control.panel.device";let wn=class extends pt{constructor(){super(...arguments),this.narrow=!1,this._list=new ye(this)}get _devices(){return this._list.devices}willUpdate(){const t=this._devices;if(!t||t.some(t=>t.entry_id===this._current))return;const e=localStorage.getItem(yn);this._current=t.find(t=>t.entry_id===e)?.entry_id??t[0]?.entry_id}_select(t){const e=t.target,o=this.renderRoot.querySelector("dc-console-view");!o||o.confirmLeave()?(this._current=e.value,localStorage.setItem(yn,this._current)):e.value=this._current??""}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._current);return B`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${e?.name??zt(this.hass,"title")}</div>
        ${t.length>1?B`<select aria-label=${zt(this.hass,"device")} @change=${this._select}>
              ${t.map(t=>B`<option value=${t.entry_id} ?selected=${t.entry_id===this._current}>${t.name}</option>`)}
            </select>`:Y}
      </div>
      <div class="content">
        ${this._devices&&St(this,this.hass)?e?B`<dc-console-view .hass=${this.hass} .device=${e}></dc-console-view>`:B`<div class="message">${zt(this.hass,"no_device")}</div>`:io(zt(this.hass,"loading"))}
      </div>
    `}};wn.styles=c`
    ${so}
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
  `,i([bt({attribute:!1})],wn.prototype,"hass",void 0),i([bt({type:Boolean,reflect:!0})],wn.prototype,"narrow",void 0),i([ft()],wn.prototype,"_current",void 0),wn=i([mt("dreame-control-panel")],wn),(()=>{const t=window;t.customCards??=[];const e=[{type:"dreame-control-card",name:zt(void 0,"card_name"),description:zt(void 0,"card_description")},{type:"dreame-control-tile-card",name:zt(void 0,"tile_card_name"),description:zt(void 0,"tile_card_description")}];for(const o of e)t.customCards.some(t=>t.type===o.type)||t.customCards.push({...o,preview:!1})})();export{Qi as $,Le as A,ns as B,wo as C,Ge as D,uo as E,Ye as F,xo as G,Oe as H,Ze as I,de as J,Ut as K,Ds as L,he as M,Fo as N,Wt as O,vr as P,ma as Q,Ja as R,pe as S,Y as T,Xi as U,Hi as V,Qt as W,es as X,cs as Y,os as Z,i as _,Li as a,qe as a$,Co as a0,Ti as a1,Yi as a2,Kt as a3,Rt as a4,Gt as a5,Yt as a6,Jt as a7,ms as a8,gs as a9,Cs as aA,fs as aB,vs as aC,Ur as aD,jr as aE,Me as aF,Nr as aG,zs as aH,ur as aI,yr as aJ,_r as aK,$r as aL,kr as aM,xa as aN,br as aO,fr as aP,gr as aQ,As as aR,jt as aS,xr as aT,va as aU,mr as aV,ba as aW,$a as aX,ya as aY,Xr as aZ,Jr as a_,us as aa,te as ab,qt as ac,Ne as ad,Ao as ae,Mo as af,Te as ag,He as ah,oe as ai,ss as aj,rs as ak,tn as al,en as am,Ji as an,an as ao,rn as ap,sn as aq,nn as ar,ln as as,cn as at,Ba as au,Ka as av,Es as aw,as as ax,Ee as ay,Qe as az,bt as b,je as b0,Kr as b1,Gr as b2,js as b3,is as b4,Be as b5,Cr as b6,Lt as b7,_a as b8,Et as b9,wr as ba,la as bb,Xt as bc,ls as bd,ae as be,Er as bf,Dr as bg,dr as bh,pr as bi,ia as bj,ra as bk,sa as bl,Pr as bm,Ir as bn,hr as bo,ja as bp,Ia as bq,Za as br,It as bs,Rs as bt,Vs as bu,qa as bv,Ps as bw,Fa as bx,Wa as by,ds as bz,pt as c,$o as d,vt as e,fo as f,Nt as g,ce as h,c as i,_o as j,Pt as k,zt as l,B as m,Ei as n,yo as o,vo as p,eo as q,ft as r,ts as s,mt as t,Vt as u,De as v,ze as w,Je as x,Fe as y,Ve as z};
