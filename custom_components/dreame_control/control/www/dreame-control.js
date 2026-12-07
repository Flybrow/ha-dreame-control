const e=/^(dc-|dreame-control-)/,t=window.customElements,i=t.define.bind(t);function o(e,t,i,o){var a,r=arguments.length,s=r<3?t:null===o?o=Object.getOwnPropertyDescriptor(t,i):o;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)s=Reflect.decorate(e,t,i,o);else for(var n=e.length-1;n>=0;n--)(a=e[n])&&(s=(r<3?a(s):r>3?a(t,i,s):a(t,i))||s);return r>3&&s&&Object.defineProperty(t,i,s),s}t.define=(o,a,r)=>{e.test(o)&&t.get(o)||i(o,a,r)},"function"==typeof SuppressedError&&SuppressedError;
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const a=globalThis,r=a.ShadowRoot&&(void 0===a.ShadyCSS||a.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),n=new WeakMap;let l=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(r&&void 0===e){const i=void 0!==t&&1===t.length;i&&(e=n.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&n.set(t,e))}return e}toString(){return this.cssText}};const c=(e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,i,o)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[o+1],e[0]);return new l(i,e,s)},d=r?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new l("string"==typeof e?e:e+"",void 0,s))(t)})(e):e,{is:h,defineProperty:p,getOwnPropertyDescriptor:u,getOwnPropertyNames:_,getOwnPropertySymbols:m,getPrototypeOf:g}=Object,v=globalThis,b=v.trustedTypes,f=b?b.emptyScript:"",y=v.reactiveElementPolyfillSupport,w=(e,t)=>e,x={toAttribute(e,t){switch(t){case Boolean:e=e?f:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},$=(e,t)=>!h(e,t),k={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:$};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Symbol.metadata??=Symbol("metadata"),v.litPropertyMetadata??=new WeakMap;let z=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=k){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),o=this.getPropertyDescriptor(e,i,t);void 0!==o&&p(this.prototype,e,o)}}static getPropertyDescriptor(e,t,i){const{get:o,set:a}=u(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:o,set(t){const r=o?.call(this);a?.call(this,t),this.requestUpdate(e,r,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??k}static _$Ei(){if(this.hasOwnProperty(w("elementProperties")))return;const e=g(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(w("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(w("properties"))){const e=this.properties,t=[..._(e),...m(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(d(e))}else void 0!==e&&t.push(d(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,t)=>{if(r)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const i of t){const t=document.createElement("style"),o=a.litNonce;void 0!==o&&t.setAttribute("nonce",o),t.textContent=i.cssText,e.appendChild(t)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),o=this.constructor._$Eu(e,i);if(void 0!==o&&!0===i.reflect){const a=(void 0!==i.converter?.toAttribute?i.converter:x).toAttribute(t,i.type);this._$Em=e,null==a?this.removeAttribute(o):this.setAttribute(o,a),this._$Em=null}}_$AK(e,t){const i=this.constructor,o=i._$Eh.get(e);if(void 0!==o&&this._$Em!==o){const e=i.getPropertyOptions(o),a="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:x;this._$Em=o;const r=a.fromAttribute(t,e.type);this[o]=r??this._$Ej?.get(o)??r,this._$Em=null}}requestUpdate(e,t,i,o=!1,a){if(void 0!==e){const r=this.constructor;if(!1===o&&(a=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??$)(a,t)||i.useDefault&&i.reflect&&a===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:o,wrapped:a},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),!0!==a||void 0!==r)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===o&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,o=this[t];!0!==e||this._$AL.has(t)||void 0===o||this.C(t,void 0,i,o)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};z.elementStyles=[],z.shadowRootOptions={mode:"open"},z[w("elementProperties")]=new Map,z[w("finalized")]=new Map,y?.({ReactiveElement:z}),(v.reactiveElementVersions??=[]).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const A=globalThis,S=e=>e,C=A.trustedTypes,D=C?C.createPolicy("lit-html",{createHTML:e=>e}):void 0,M="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,E="?"+R,T=`<${E}>`,L=document,I=()=>L.createComment(""),H=e=>null===e||"object"!=typeof e&&"function"!=typeof e,V=Array.isArray,N="[ \t\n\f\r]",j=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,P=/-->/g,q=/>/g,O=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Z=/'/g,W=/"/g,K=/^(?:script|style|textarea|title)$/i,U=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),F=U(1),B=U(2),G=Symbol.for("lit-noChange"),Y=Symbol.for("lit-nothing"),J=new WeakMap,Q=L.createTreeWalker(L,129);function X(e,t){if(!V(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==D?D.createHTML(t):t}const ee=(e,t)=>{const i=e.length-1,o=[];let a,r=2===t?"<svg>":3===t?"<math>":"",s=j;for(let t=0;t<i;t++){const i=e[t];let n,l,c=-1,d=0;for(;d<i.length&&(s.lastIndex=d,l=s.exec(i),null!==l);)d=s.lastIndex,s===j?"!--"===l[1]?s=P:void 0!==l[1]?s=q:void 0!==l[2]?(K.test(l[2])&&(a=RegExp("</"+l[2],"g")),s=O):void 0!==l[3]&&(s=O):s===O?">"===l[0]?(s=a??j,c=-1):void 0===l[1]?c=-2:(c=s.lastIndex-l[2].length,n=l[1],s=void 0===l[3]?O:'"'===l[3]?W:Z):s===W||s===Z?s=O:s===P||s===q?s=j:(s=O,a=void 0);const h=s===O&&e[t+1].startsWith("/>")?" ":"";r+=s===j?i+T:c>=0?(o.push(n),i.slice(0,c)+M+i.slice(c)+R+h):i+R+(-2===c?t:h)}return[X(e,r+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),o]};class te{constructor({strings:e,_$litType$:t},i){let o;this.parts=[];let a=0,r=0;const s=e.length-1,n=this.parts,[l,c]=ee(e,t);if(this.el=te.createElement(l,i),Q.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(o=Q.nextNode())&&n.length<s;){if(1===o.nodeType){if(o.hasAttributes())for(const e of o.getAttributeNames())if(e.endsWith(M)){const t=c[r++],i=o.getAttribute(e).split(R),s=/([.?@])?(.*)/.exec(t);n.push({type:1,index:a,name:s[2],strings:i,ctor:"."===s[1]?se:"?"===s[1]?ne:"@"===s[1]?le:re}),o.removeAttribute(e)}else e.startsWith(R)&&(n.push({type:6,index:a}),o.removeAttribute(e));if(K.test(o.tagName)){const e=o.textContent.split(R),t=e.length-1;if(t>0){o.textContent=C?C.emptyScript:"";for(let i=0;i<t;i++)o.append(e[i],I()),Q.nextNode(),n.push({type:2,index:++a});o.append(e[t],I())}}}else if(8===o.nodeType)if(o.data===E)n.push({type:2,index:a});else{let e=-1;for(;-1!==(e=o.data.indexOf(R,e+1));)n.push({type:7,index:a}),e+=R.length-1}a++}}static createElement(e,t){const i=L.createElement("template");return i.innerHTML=e,i}}function ie(e,t,i=e,o){if(t===G)return t;let a=void 0!==o?i._$Co?.[o]:i._$Cl;const r=H(t)?void 0:t._$litDirective$;return a?.constructor!==r&&(a?._$AO?.(!1),void 0===r?a=void 0:(a=new r(e),a._$AT(e,i,o)),void 0!==o?(i._$Co??=[])[o]=a:i._$Cl=a),void 0!==a&&(t=ie(e,a._$AS(e,t.values),a,o)),t}let oe=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,o=(e?.creationScope??L).importNode(t,!0);Q.currentNode=o;let a=Q.nextNode(),r=0,s=0,n=i[0];for(;void 0!==n;){if(r===n.index){let t;2===n.type?t=new ae(a,a.nextSibling,this,e):1===n.type?t=new n.ctor(a,n.name,n.strings,this,e):6===n.type&&(t=new ce(a,this,e)),this._$AV.push(t),n=i[++s]}r!==n?.index&&(a=Q.nextNode(),r++)}return Q.currentNode=L,o}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}};class ae{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,o){this.type=2,this._$AH=Y,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ie(this,e,t),H(e)?e===Y||null==e||""===e?(this._$AH!==Y&&this._$AR(),this._$AH=Y):e!==this._$AH&&e!==G&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>V(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Y&&H(this._$AH)?this._$AA.nextSibling.data=e:this.T(L.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,o="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=te.createElement(X(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===o)this._$AH.p(t);else{const e=new oe(o,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=J.get(e.strings);return void 0===t&&J.set(e.strings,t=new te(e)),t}k(e){V(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,o=0;for(const a of e)o===t.length?t.push(i=new ae(this.O(I()),this.O(I()),this,this.options)):i=t[o],i._$AI(a),o++;o<t.length&&(this._$AR(i&&i._$AB.nextSibling,o),t.length=o)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=S(e).nextSibling;S(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class re{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,o,a){this.type=1,this._$AH=Y,this._$AN=void 0,this.element=e,this.name=t,this._$AM=o,this.options=a,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=Y}_$AI(e,t=this,i,o){const a=this.strings;let r=!1;if(void 0===a)e=ie(this,e,t,0),r=!H(e)||e!==this._$AH&&e!==G,r&&(this._$AH=e);else{const o=e;let s,n;for(e=a[0],s=0;s<a.length-1;s++)n=ie(this,o[i+s],t,s),n===G&&(n=this._$AH[s]),r||=!H(n)||n!==this._$AH[s],n===Y?e=Y:e!==Y&&(e+=(n??"")+a[s+1]),this._$AH[s]=n}r&&!o&&this.j(e)}j(e){e===Y?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class se extends re{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Y?void 0:e}}class ne extends re{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Y)}}class le extends re{constructor(e,t,i,o,a){super(e,t,i,o,a),this.type=5}_$AI(e,t=this){if((e=ie(this,e,t,0)??Y)===G)return;const i=this._$AH,o=e===Y&&i!==Y||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,a=e!==Y&&(i===Y||o);o&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ce{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){ie(this,e)}}const de=A.litHtmlPolyfillSupport;de?.(te,ae),(A.litHtmlVersions??=[]).push("3.3.3");const he=globalThis;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let pe=class extends z{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const o=i?.renderBefore??t;let a=o._$litPart$;if(void 0===a){const e=i?.renderBefore??null;o._$litPart$=a=new ae(t.insertBefore(I(),e),e,void 0,i??{})}return a._$AI(e),a})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}};pe._$litElement$=!0,pe.finalized=!0,he.litElementHydrateSupport?.({LitElement:pe});const ue=he.litElementPolyfillSupport;ue?.({LitElement:pe}),(he.litElementVersions??=[]).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e=e=>(t,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},me={attribute:!0,type:String,converter:x,reflect:!1,hasChanged:$},ge=(e=me,t,i)=>{const{kind:o,metadata:a}=i;let r=globalThis.litPropertyMetadata.get(a);if(void 0===r&&globalThis.litPropertyMetadata.set(a,r=new Map),"setter"===o&&((e=Object.create(e)).wrapped=!0),r.set(i.name,e),"accessor"===o){const{name:o}=i;return{set(i){const a=t.get.call(this);t.set.call(this,i),this.requestUpdate(o,a,e,!0,i)},init(t){return void 0!==t&&this.C(o,void 0,e,t),t}}}if("setter"===o){const{name:o}=i;return function(i){const a=this[o];t.call(this,i),this.requestUpdate(o,a,e,!0,i)}}throw Error("Unsupported decorator location: "+o)};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function ve(e){return(t,i)=>"object"==typeof i?ge(e,t,i):((e,t,i)=>{const o=t.hasOwnProperty(i);return t.constructor.createProperty(i,e),o?Object.getOwnPropertyDescriptor(t,i):void 0})(e,t,i)}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function be(e){return ve({...e,state:!0,attribute:!1})}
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
function fe(e,t){return(t,i,o)=>((e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,i),i))(t,i,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}const ye={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",view_3d:"3D view",map_native:"Native map (image from the vacuum integration)",map_tools:"Map tools",loading:"Loading…",update_available:"Dreame Control has been updated.",reload:"Reload",backup_failed_confirm:"The robot could not back up its map ({error}). Apply the change anyway, without a backup?",empty_map:"No map available yet.",map_error:"Unable to load the map.",map_stale:"Map not up to date: retrying",mode_all:"Full clean",mode_rooms:"Rooms",mode_zone:"Zone",add_zone:"Add zone",clean_zones:"Clean {count} zone(s)",zone_hint:"Add a zone, then move and resize it on the map",passes:"Passes",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum.",section_clean:"Control",section_edit:"Map & zones",section_schedules:"Schedules",error_prefix:"Error: {error}",error_running:"Not available while the robot is cleaning.",error_already_running:"The switch is already running.",import_zones_no_map:"This backup does not say which map its zones were drawn on: restore them on the current map anyway?",import_done_skipped:"Imported. {count} schedule(s) skipped (already present, edited in Home Assistant, or rooms/zones of another robot).",angled_zones_confirm:"This map has tilted zones: the robot only accepts straight zones from Home Assistant, so saving will straighten them. Continue?",restore_discard_confirm:"Restoring this version discards your unsaved changes. Continue?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"This schedule cleans rooms of another map: select that map on the robot first.",admin_only_schedules:"Only an administrator can create or edit schedules.",schedule_time:"Start time",schedule_locked_other_map:"Rooms and zones of this schedule belong to another map: only time, days and options can be changed here.",remote_failed:"The robot did not respond to the remote: {error}",remote_label:"Remote control: hold and drag the button, or use the arrow keys",error_offline:"The robot is offline.",error_busy:"Another map change is in progress, try again in a moment.",error_refused:"The robot refused the change.",unsaved_confirm:"You have unsaved changes. Leave this tab anyway?",edit_map_changed:"The map changed while you were editing: your unsaved changes were discarded.",error_other_map:"The map changed while you were editing: check it and try again.",floor_not_selected:"The floor shown is not the one selected on the robot: select it on the robot first.",error_other_floor:"This version belongs to another floor: select that floor on the robot first.",error_recovery_gone:"The robot replaced this version with the new backup: choose another one.",error_recovery_changed:"The robot's list of versions has changed since it was displayed: check the list again, then retry.",error_not_found:"Not found (robot, map or version)",error_map_unavailable:"The robot's map is not loaded yet: try again in a moment",error_invalid_format:"Incomplete or invalid request",error_failed:"The action failed",error_partial:"Only part of the change was applied",error_backup_failed:"The robot could not back up its map",admin_only:"Only an administrator can change this.",admin_only_settings:"Notifications, backups and the switch from Dreame Vacuum are reserved for administrators.",restore_without_backup_confirm:"Backing up the map before restoring failed ({error}). Restore anyway, without a backup?",migration_resume:"The switch from Dreame Vacuum was interrupted. Finish it now ({count} entities to rename)?",hist_shortcut:"Shortcut",hist_summon_clean:"Summoned clean",import_zones_other_robot:"Zones and walls come from another robot: they cannot be imported here.",import_zones_other_map:"Zones and walls were drawn on another map: select that map first.",import_partial:"Import stopped after {done} of {total} schedule(s): {error}",import_skipped:"{count} schedule(s) of the file cannot be read and will be skipped.",saved:"Saved. The map updates within a few seconds.",saved_unconfirmed:"Sent. The robot has not confirmed it yet: the map will show it once it does.",saved_partial:"Zones and walls were saved, but not everything else: {error}",restored:"Restored. The map updates within a few seconds.",room_sent:"Sent to the robot. The map updates within a few seconds.",tool_no_go:"No-go",tool_no_mop:"No-mop",tool_wall:"Walls",tool_rooms:"Rooms",add_no_go:"No-go zone",add_no_mop:"No-mop zone",add_wall:"Wall",restrictions_count:"{count} on the map",save:"Save",discard:"Discard changes",history:"History",history_title:"Previous versions (saved before each change)",history_counts:"{no_go} no-go · {no_mop} no-mop · {walls} walls",history_empty:"No previous version yet.",restore:"Restore",rooms_hint:"Tap one room to rename or split it, two adjacent rooms to merge them.",rename:"Rename",split:"Split",merge:"Merge",split_hint:"Place the dashed line across the room where it must be split.",merge_hint:"Merge {rooms} into one room?",apply:"Apply",cancel:"Cancel",rooms_safety:"The robot keeps previous copies of its map (recovery maps) to undo a change.",every_day:"Every day",zones_count:"{count} zone(s)",run_now:"Run now",edit:"Edit",delete:"Delete",no_schedule:"No schedule yet.",new_schedule:"New schedule",schedule_name:"Name (optional)",what:"What",rooms_selected:"{count} room(s) selected on the map",unchanged:"Unchanged",delete_schedule_confirm:"Delete this schedule?",schedule_started:"Schedule started.",schedule_started_wait:"Schedule started: it waits until the house is empty (up to {hours} h) before cleaning.",section_settings:"Settings",section_maintenance:"Care",section_history:"History",back_to_live:"Live",group_dnd:"Do not disturb",group_station:"Station",group_carpet:"Carpets",group_cleaning:"Cleaning",group_sound:"Sound",group_map:"Map",group_security:"Security & lights",group_other:"Other",confirm_action:"Run “{action}”?",consumables:"Consumables",hours_left:"{hours} h left",reset:"Reset",confirm_reset:"Reset “{name}” after replacing it?",statistics:"Statistics",total_area:"Total area",total_time:"Total time",total_count:"Cleanings",first_clean:"First cleaning",history_none:"No cleaning recorded yet.",history_tap:"Tap a cleaning to see its map and path.",hist_cleaning:"Full clean",hist_room_cleaning:"Rooms",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Spot",hist_fast_mapping:"Mapping",hist_cruising:"Patrol",completed:"Completed",interrupted:"Interrupted",room_settings:"Room settings",room_settings_off:"Turn on custom room settings to set suction and passes per room.",tool_maps:"Maps",map_n:"Map {n}",map_active:"Active map",use_map:"Use",delete_map_confirm:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost.",delete_map_confirm_schedules:"Delete the map “{name}”? This cannot be undone: its rooms, zones, walls and recovery versions will be lost. {count} room or zone schedule(s) of this map will never run again: delete or change them afterwards.",recovery_title:"Previous versions kept by the robot — {name}",recovery_edited:"After an edit",recovery_backup:"Backup",recovery_original:"Original",preview:"Preview",restore_map_confirm:"Replace the current map with this version? Zones, walls and rooms of that version come back.",map_restored:"Map restored. It updates within a few seconds.",maps_running:"Map actions are unavailable while the robot is cleaning.",fast_mapping:"New fast mapping",fast_mapping_confirm:"Start a fast mapping? The robot explores the home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",fast_mapping_started:"Fast mapping started.",shortcuts:"Shortcuts",remote_control:"Remote control",remote_hint:"Hold and drag the button: up/down to move, left/right to turn. Release to stop. The robot does not report its position while driven by hand: the map updates again at the next cleaning.",no_photo:"No photo for this obstacle.",obstacle_ignore:"Ignore this obstacle",obstacle_unignore:"Stop ignoring it",obstacle_ignored_auto:"Ignored automatically by the robot",carpets_title:"Carpets",carpet_n:"Carpet {n}",carpet_detected:"detected",carpet_type_label:"Type",carpet_cleaning_label:"Cleaning",carpet_type_5:"Medium pile",carpet_type_6:"Low pile",carpet_type_7:"Carpet",carpet_type_8:"Thin floor mat",carpet_cleaning_0:"Default",carpet_cleaning_1:"Avoid",carpet_cleaning_2:"Adapt",carpet_cleaning_3:"Remove the mop",carpet_cleaning_4:"Adapt without route",carpet_cleaning_5:"Vacuum and mop",carpet_cleaning_6:"Ignore",shortcut_rename_prompt:"New name for “{name}”:",shortcut_delete_confirm:"Delete the shortcut “{name}”?",full_mapping:"New map (full mapping)",full_mapping_confirm:"Start a full mapping? The robot cleans the whole home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it: this cannot be undone, and the old map's recovery versions will be lost.",full_mapping_started:"Full mapping started.",router_here:"The Wi-Fi router is here",settings_search:"Search settings",settings_no_match:"No setting matches “{text}”.",obstacle_label:"Detected obstacle",tool_carpet:"Carpets",tool_threshold:"Thresholds",add_carpet:"Carpet",add_threshold:"Threshold",obs_scale:"Scale",obs_thread:"Thread",obs_wire:"Cable",obs_toy:"Toy",obs_shoes:"Shoes",obs_sock:"Sock",obs_pet_waste:"Pet waste",obs_trash_can:"Trash can",obs_fabric:"Fabric",obs_power_strip:"Power strip",obs_stain:"Liquid stain",obs_pet:"Pet",obs_food_bowl:"Food bowl",obs_pet_bed:"Pet bed",obs_other:"Obstacle",how_to_fix:"How to fix",clear_warning:"Clear",recovery_auto:"Automatic copy",temp_map_title:"New map created",temp_map_text:"The mapping is finished. The robot is waiting for your choice: keep this new map (shown below) or go back to the previous one.",temp_map_keep:"Keep the new map",temp_map_discard:"Back to the previous map",temp_map_keep_confirm:"Keep the new map? It replaces the previous map for good (rooms, names, zones and walls must be set again).",temp_map_discard_confirm:"Discard the new map and go back to the previous one?",migration_title:"Replace Dreame Vacuum",migration_text:"“{source}” still controls this robot. Switching removes it and gives its {count} entity IDs that have an equivalent (with names, icons, areas and labels) to Dreame Control: the states, attributes and services of these entities stay available under the same ID (not the dreame_vacuum_* events). Entities without an equivalent disappear with it. The switch also updates the robot's automations that use the current Dreame Control IDs, dreame_vacuum.* actions (replaced with dreame_control.*) or this robot's dreame_vacuum_* events (replaced with dreame_control_*). To change by hand: automations that go through the Dreame Vacuum device (device triggers, conditions or actions), those written in YAML, and scripts and dashboards that use these actions, these events or the current Dreame Control IDs.",migration_automations:"{count} automation(s) use the current Dreame Control IDs or dreame_vacuum* actions and events: the switch will update them.",migration_automations_manual:"{count} automation(s) must be checked and changed by hand (written in YAML, or going through the Dreame Vacuum device, or through a dreame_vacuum* action or event the switch cannot carry over):",migration_automations_unreadable:"The robot's automations could not be read ({error}): the switch will not be able to fix them.",migration_confirm_without_automations:"The robot's automations could not be read: schedules targeting the renamed entities will not be fixed. Switch anyway?",migration_automations_done:"Automations updated: {count} ({failed} failure(s), {manual} to change by hand).",migration_repair_title:"Automations to fix",migration_repair_text:"Some automations still use Dreame Vacuum (dreame_vacuum.* actions) or the entity IDs from before the switch: they no longer work.",migration_repair_run:"Fix the automations",migration_repair_dismiss:"Dismiss",migration_repair_nothing:"Nothing left to fix in the automations.",automation_not_found_yet:"the automation has not appeared in Home Assistant yet",hist_other:"Other ({status})",schedule_time_server:"Home Assistant time ({zone}), not this device's time.",run_advanced_confirm:"Run “{name}” now? Its conditions will be skipped.",import_versions_failed:"Zones restored, but the saved versions could not be imported: {error}",export_angled_confirm:"This map has angled zones: the file will only keep their straight rectangle. Export anyway?",temp_map_admin_only:"Only an administrator can keep or discard this new map.",migration_unmatched:"{count} entity(ies) of Dreame Vacuum have no equivalent and will disappear: automations, scripts or dashboards that use them will stop working.",migration_show:"Show the entities",migration_hide:"Hide the entities",migration_run:"Switch to Dreame Control",migration_confirm:"Remove the Dreame Vacuum integration for this robot and give its entity IDs to Dreame Control? To go back, you would have to add Dreame Vacuum again.",migration_done:"Switch done: {count} entities renamed ({failed} failure(s)). You can now uninstall Dreame Vacuum from HACS / the Marketplace.",robot_name:"Robot vacuum",saved_automation:"Saved as a Home Assistant automation.",advanced_automation:"Custom automation: edit it in Home Assistant",open_in_ha:"Open in the Home Assistant editor",schedules_hint_automations:"Schedules are Home Assistant automations (category and label “Dreame Control”): every automation option, traces, and the automation list.",presence:"Presence",presence_any:"Always",presence_skip:"Skip if someone is home",presence_wait:"Wait until home is empty",wait_up_to:"Wait at most",not_today:"Skip if already cleaned today",cond_away:"if nobody is home",cond_wait:"waits until home is empty",cond_not_today:"not twice a day",schedule_other_map:"other map: runs only when it is selected",schedule_legacy_floor:"This schedule cannot run: it was saved by a previous version. Save it again.",schedule_legacy_wait:"Saved by a previous version: it starts even when presence is unknown. Save it again.",schedule_resave:"Save again",more_options_in_ha:"More triggers and conditions: save, then open the automation in the Home Assistant editor.",variant_full:"Full: map and every tab",variant_compact:"Compact: map and main buttons",variant_map:"Map only",editor_device:"Robot",editor_selector:"Robot selector",editor_selector_help:"Pills at the top of the card to switch robot (shown only with several robots). The robot above is the default one.",editor_variant:"Layout",editor_tabs:"Tabs",editor_tabs_help:"Empty = every tab.",editor_height:"Height",editor_height_help:"For example 600px (empty = automatic).",mode_point:"Point",point_hint:"Tap the map where the robot should go.",point_ready:"Move the marker if needed, then choose.",go_here:"Go here",replace_task_confirm:"A cleaning is in progress: replace it with this action?",clean_spot:"Clean around",clean_this_room:"Clean this room",add_to_selection:"Add to selection",room_menu_settings:"Room settings",progress_title:"Progress",progress_remaining:"{area} m² left",hide_room:"Hide this room",floor_type:"Floor",floor_none:"Not set",floor_wood:"Wood",floor_tile:"Tile",floor_direction:"Board direction",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Room type",activity:"Activity",per_week:"Per week",per_month:"Per month",last_12_weeks:"last 12 weeks",last_12_months:"last 12 months",no_stats:"No statistics yet: Home Assistant builds them over time.",backup_title:"Backup",backup_hint:"Dreame Control data is already included in Home Assistant backups. You can also export it to a file: zones and walls, saved versions, schedules.",export:"Export",import:"Import",export_done:"File exported ({count} schedule(s)).",import_invalid:"This file is not a Dreame Control backup.",category_not_applied:'Schedule saved, but the "Dreame Control" category could not be applied: {error}',import_other_device:"This backup comes from another robot: only its full-clean schedules can be created for this robot; zones, walls and saved versions are not imported.",import_other_robot_rooms:"{count} room or zone schedule(s) of the other robot will not be imported: its room numbers and zones do not match this robot.",device_not_found:"Robot not found. Check the card settings.",import_summary:"Backup of {date} — {device}",import_zones:"Restore zones and walls ({count})",import_automations:"Restore schedules ({count})",import_zones_confirm:"Replace the robot's zones and walls with those of the file? The current ones are saved in the history first.",import_automations_confirm:"Create or update the schedules of the file as Home Assistant automations?",import_done:"Restored.",import_done_history:"Imported, with {count} saved version(s) added to the history.",notifications_title:"Notifications",notify_targets:"Send to:",notify_none:"No notification service: install the Home Assistant app on your phone.",notify_finished:"Cleaning finished (with the map)",notify_error:"Errors (with Resume / Dock buttons)",notify_consumable:"Worn consumables",todo_list:"Add worn parts to",todo_none:"No list",wear_threshold:"Warn at",assist_title:"Voice commands (Assist)",assist_hint:"Examples: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In French: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Wi-Fi coverage",wifi_legend:"Green = excellent, yellow = average, orange = weak, red = poor, grey = not reached.",tool_furniture:"Furniture",tool_curtain:"Curtains",add_furniture:"Furniture",add_curtain:"Curtain",furniture_type:"Type to add",experimental_hint:"Experimental: not yet tested on a real robot. Move, resize or delete, then save.",experimental_confirm:"Furniture and curtain editing is experimental and not yet tested on a real robot. Send the changes anyway?",fur_single_bed:"Single bed",fur_double_bed:"Double bed",fur_armchair:"Armchair",fur_sofa2:"Two-seat sofa",fur_sofa3:"Three-seat sofa",fur_dining_table:"Dining table",fur_coffee_table:"Coffee table",fur_toilet:"Toilet",fur_pet_bed:"Pet bed",fur_food_bowl:"Food bowl",fur_fridge:"Fridge",fur_washing_machine:"Washing machine",fur_tv_cabinet:"TV cabinet",fur_wardrobe:"Wardrobe",fur_table:"Table",hint_two_fingers:"Use two fingers to move the map",hint_ctrl_wheel:"Ctrl + scroll to zoom the map",locate_robot:"Locate the robot (tap again: whole map)",lock_map:"Lock the map",close:"Close",locate_sound:"Locate (sound)",editor_name:"Name",editor_buttons:"Buttons",tile_card_name:"Dreame Control (tile)",tile_card_description:"Compact tile with buttons; tap it to open the full view.",next_clean:"Next cleaning",last_clean:"Last cleaning",none:"None",all_good:"Maintenance: all good",block_clean:"Cleaning",block_clean_settings:"Cleaning settings",agenda:"Agenda",live_map:"Live map",label_value:"{label}: {value}"},we={en:ye,fr:{title:"Dreame Control",no_device:"Aucun appareil Dreame Control configuré.",loading_map:"Chargement de la carte…",view_3d:"Vue 3D",map_native:"Carte native (image de l'intégration du robot)",map_tools:"Outils de la carte",loading:"Chargement…",update_available:"Dreame Control a été mis à jour.",reload:"Recharger",backup_failed_confirm:"Le robot n'a pas pu sauvegarder sa carte ({error}). Appliquer quand même la modification, sans sauvegarde ?",empty_map:"Aucune carte disponible pour l'instant.",map_error:"Impossible de charger la carte.",map_stale:"Carte non actualisée : nouvel essai en cours",mode_all:"Nettoyage complet",mode_rooms:"Pièces",mode_zone:"Zone",add_zone:"Ajouter une zone",clean_zones:"Nettoyer {count} zone(s)",zone_hint:"Ajoutez une zone, puis déplacez-la et redimensionnez-la sur la carte",passes:"Passages",start:"Démarrer",resume:"Reprendre",pause:"Pause",stop:"Arrêter",dock:"Base",clean_rooms:"Nettoyer {count} pièce(s)",select_rooms:"Touchez les pièces sur la carte",suction:"Aspiration",battery:"Batterie",area:"Surface",duration:"Durée",device:"Appareil",card_name:"Dreame Control",card_description:"Carte en direct et contrôle complet d'un aspirateur robot Dreame.",section_clean:"Contrôle",section_edit:"Carte & zones",section_schedules:"Planning",error_prefix:"Erreur : {error}",error_running:"Indisponible pendant un nettoyage.",error_already_running:"La bascule est déjà en cours.",import_zones_no_map:"Cette sauvegarde ne précise pas sur quelle carte les zones ont été dessinées : les restaurer quand même sur la carte actuelle ?",import_done_skipped:"Importé. {count} programmation(s) ignorée(s) (déjà présentes, modifiées dans Home Assistant, ou pièces/zones d'un autre robot).",angled_zones_confirm:"Cette carte contient des zones en biais : le robot n'accepte que des zones droites depuis Home Assistant, l'enregistrement les redressera. Continuer ?",restore_discard_confirm:"Restaurer cette version abandonne vos modifications non enregistrées. Continuer ?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"Cette programmation nettoie des pièces d'une autre carte : sélectionnez d'abord cette carte sur le robot.",admin_only_schedules:"Seul un administrateur peut créer ou modifier les programmations.",schedule_time:"Heure de départ",schedule_locked_other_map:"Les pièces et zones de cette programmation appartiennent à une autre carte : seuls l'heure, les jours et les options sont modifiables ici.",remote_failed:"Le robot ne répond pas à la télécommande : {error}",remote_label:"Télécommande : maintenir et faire glisser le bouton, ou utiliser les flèches du clavier",error_offline:"Le robot est hors ligne.",error_busy:"Une autre modification de carte est en cours, réessayez dans un instant.",error_refused:"Le robot a refusé la modification.",unsaved_confirm:"Des modifications ne sont pas enregistrées. Quitter cet onglet quand même ?",edit_map_changed:"La carte a changé pendant l'édition : vos modifications non enregistrées ont été abandonnées.",error_other_map:"La carte a changé pendant l'édition : vérifiez-la et réessayez.",floor_not_selected:"L'étage affiché n'est pas celui sélectionné sur le robot : sélectionnez-le d'abord sur le robot.",error_other_floor:"Cette version appartient à un autre étage : sélectionnez d'abord cet étage sur le robot.",error_recovery_gone:"Le robot a remplacé cette version par la nouvelle sauvegarde : choisissez-en une autre.",error_recovery_changed:"La liste des versions du robot a changé depuis son affichage : vérifiez la liste, puis réessayez.",error_not_found:"Introuvable (robot, carte ou version)",error_map_unavailable:"La carte du robot n'est pas encore chargée : réessayez dans un instant",error_invalid_format:"Demande incomplète ou invalide",error_failed:"L'action a échoué",error_partial:"La modification n'a été appliquée qu'en partie",error_backup_failed:"Le robot n'a pas pu sauvegarder sa carte",admin_only:"Seul un administrateur peut modifier ceci.",admin_only_settings:"Les notifications, les sauvegardes et la bascule depuis Dreame Vacuum sont réservées aux administrateurs.",restore_without_backup_confirm:"La sauvegarde de la carte avant restauration a échoué ({error}). Restaurer quand même, sans sauvegarde ?",migration_resume:"La bascule depuis Dreame Vacuum a été interrompue. La terminer maintenant ({count} entités à renommer) ?",hist_shortcut:"Raccourci",hist_summon_clean:"Nettoyage à la demande",import_zones_other_robot:"Les zones et murs viennent d'un autre robot : impossible de les importer ici.",import_zones_other_map:"Les zones et murs ont été dessinés sur une autre carte : sélectionnez d'abord cette carte.",import_partial:"Import arrêté après {done} programmation(s) sur {total} : {error}",import_skipped:"{count} programmation(s) du fichier illisible(s), ignorée(s).",saved:"Enregistré. La carte se met à jour dans quelques secondes.",saved_unconfirmed:"Envoyé. Le robot ne l'a pas encore confirmé : la carte l'affichera dès qu'il l'aura pris en compte.",saved_partial:"Zones et murs enregistrés, mais pas tout le reste : {error}",restored:"Restauré. La carte se met à jour dans quelques secondes.",room_sent:"Envoyé au robot. La carte se met à jour dans quelques secondes.",tool_no_go:"Interdites",tool_no_mop:"Sans serpillière",tool_wall:"Murs",tool_rooms:"Pièces",add_no_go:"Zone interdite",add_no_mop:"Zone sans serpillière",add_wall:"Mur",restrictions_count:"{count} sur la carte",save:"Enregistrer",discard:"Annuler les modifications",history:"Historique",history_title:"Versions précédentes (sauvegardées avant chaque modification)",history_counts:"{no_go} interdite(s) · {no_mop} sans serpillière · {walls} mur(s)",history_empty:"Aucune version précédente pour l'instant.",restore:"Restaurer",rooms_hint:"Touchez une pièce pour la renommer ou la diviser, deux pièces voisines pour les fusionner.",rename:"Renommer",split:"Diviser",merge:"Fusionner",split_hint:"Placez la ligne pointillée en travers de la pièce, là où elle doit être coupée.",merge_hint:"Fusionner {rooms} en une seule pièce ?",apply:"Appliquer",cancel:"Annuler",rooms_safety:"Le robot conserve des copies de sa carte (cartes de récupération) pour annuler une modification.",every_day:"Tous les jours",zones_count:"{count} zone(s)",run_now:"Lancer maintenant",edit:"Modifier",delete:"Supprimer",no_schedule:"Aucune programmation pour l'instant.",new_schedule:"Nouvelle programmation",schedule_name:"Nom (facultatif)",what:"Quoi",rooms_selected:"{count} pièce(s) choisie(s) sur la carte",unchanged:"Inchangée",delete_schedule_confirm:"Supprimer cette programmation ?",schedule_started:"Programmation lancée.",schedule_started_wait:"Programmation lancée : elle attend que la maison soit vide (jusqu'à {hours} h) avant de nettoyer.",section_settings:"Réglages",section_maintenance:"Entretien",section_history:"Historique",back_to_live:"Direct",group_dnd:"Ne pas déranger",group_station:"Station",group_carpet:"Tapis",group_cleaning:"Nettoyage",group_sound:"Son",group_map:"Carte",group_security:"Sécurité et voyants",group_other:"Autres",confirm_action:"Lancer « {action} » ?",consumables:"Consommables",hours_left:"{hours} h restantes",reset:"Remettre à zéro",confirm_reset:"Remettre « {name} » à zéro après remplacement ?",statistics:"Statistiques",total_area:"Surface totale",total_time:"Durée totale",total_count:"Nettoyages",first_clean:"Premier nettoyage",history_none:"Aucun nettoyage enregistré pour l'instant.",history_tap:"Touchez un nettoyage pour voir sa carte et son trajet.",hist_cleaning:"Complet",hist_room_cleaning:"Pièces",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Localisé",hist_fast_mapping:"Cartographie",hist_cruising:"Patrouille",completed:"Terminé",interrupted:"Interrompu",room_settings:"Réglages de la pièce",room_settings_off:"Activez les réglages personnalisés pour choisir l'aspiration et les passages de chaque pièce.",tool_maps:"Cartes",map_n:"Carte {n}",map_active:"Carte active",use_map:"Utiliser",delete_map_confirm:"Supprimer la carte « {name} » ? C'est irréversible : ses pièces, zones, murs et ses versions de récupération seront perdus.",delete_map_confirm_schedules:"Supprimer la carte « {name} » ? C'est irréversible : ses pièces, zones, murs et ses versions de récupération seront perdus. {count} programmation(s) de pièces ou de zones de cette carte ne partiront plus jamais : supprimez-les ou modifiez-les ensuite.",recovery_title:"Versions précédentes gardées par le robot — {name}",recovery_edited:"Après une modification",recovery_backup:"Sauvegarde",recovery_original:"Originale",preview:"Aperçu",restore_map_confirm:"Remplacer la carte actuelle par cette version ? Les zones, murs et pièces de cette version reviennent.",map_restored:"Carte restaurée. Elle se met à jour dans quelques secondes.",maps_running:"Les actions sur les cartes sont indisponibles pendant un nettoyage.",fast_mapping:"Nouvelle cartographie rapide",fast_mapping_confirm:"Lancer une cartographie rapide ? Le robot explore le logement pour créer une nouvelle carte. Sans cartes multi-étages, la nouvelle carte REMPLACERA l'actuelle (pièces, zones, murs) si vous la gardez : c'est irréversible, et les versions de récupération de l'ancienne carte seront perdues.",fast_mapping_started:"Cartographie rapide lancée.",shortcuts:"Raccourcis",remote_control:"Télécommande",remote_hint:"Maintenez et faites glisser le bouton : haut/bas pour avancer/reculer, gauche/droite pour tourner. Relâchez pour arrêter. Le robot n'envoie pas sa position pendant le pilotage manuel : la carte se remet à jour au prochain nettoyage.",no_photo:"Pas de photo pour cet obstacle.",obstacle_ignore:"Ignorer cet obstacle",obstacle_unignore:"Ne plus l'ignorer",obstacle_ignored_auto:"Ignoré automatiquement par le robot",carpets_title:"Tapis",carpet_n:"Tapis {n}",carpet_detected:"détecté",carpet_type_label:"Type",carpet_cleaning_label:"Nettoyage",carpet_type_5:"Poils moyens",carpet_type_6:"Poils ras",carpet_type_7:"Tapis",carpet_type_8:"Tapis de sol fin",carpet_cleaning_0:"Par défaut",carpet_cleaning_1:"Éviter",carpet_cleaning_2:"Adapter",carpet_cleaning_3:"Retirer la serpillière",carpet_cleaning_4:"Adapter sans trajet",carpet_cleaning_5:"Aspirer et laver",carpet_cleaning_6:"Ignorer",shortcut_rename_prompt:"Nouveau nom pour « {name} » :",shortcut_delete_confirm:"Supprimer le raccourci « {name} » ?",full_mapping:"Nouvelle carte (cartographie complète)",full_mapping_confirm:"Lancer une cartographie complète ? Le robot nettoie toute la maison pour créer une nouvelle carte. Sans multi-étages, la nouvelle carte REMPLACERA l'actuelle (pièces, zones, murs) une fois conservée : c'est irréversible, et les versions de récupération de l'ancienne carte seront perdues.",full_mapping_started:"Cartographie complète lancée.",router_here:"Le routeur Wi-Fi est ici",settings_search:"Rechercher un réglage",settings_no_match:"Aucun réglage ne correspond à « {text} ».",obstacle_label:"Obstacle détecté",tool_carpet:"Tapis",tool_threshold:"Seuils",add_carpet:"Tapis",add_threshold:"Seuil",obs_scale:"Balance",obs_thread:"Fil",obs_wire:"Câble",obs_toy:"Jouet",obs_shoes:"Chaussures",obs_sock:"Chaussette",obs_pet_waste:"Déjection animale",obs_trash_can:"Poubelle",obs_fabric:"Tissu",obs_power_strip:"Multiprise",obs_stain:"Tache liquide",obs_pet:"Animal",obs_food_bowl:"Gamelle",obs_pet_bed:"Panier pour animal",obs_other:"Obstacle",how_to_fix:"Comment résoudre",clear_warning:"Effacer",recovery_auto:"Copie automatique",temp_map_title:"Nouvelle carte générée",temp_map_text:"La cartographie est terminée. Le robot attend votre choix : garder cette nouvelle carte (affichée dessous) ou revenir à la précédente.",temp_map_keep:"Garder la nouvelle carte",temp_map_discard:"Revenir à l'ancienne carte",temp_map_keep_confirm:"Garder la nouvelle carte ? Elle remplace définitivement la précédente (pièces, noms, zones et murs à refaire).",temp_map_discard_confirm:"Supprimer la nouvelle carte et revenir à la précédente ?",migration_title:"Remplacer Dreame Vacuum",migration_text:"« {source} » pilote encore ce robot. La bascule le supprime et donne ses {count} identifiants d'entités qui ont un équivalent (avec noms, icônes, pièces et étiquettes) à Dreame Control : les états, attributs et services de ces entités restent accessibles sous le même identifiant (pas les événements dreame_vacuum_*). Les entités sans équivalent disparaissent avec lui. La bascule met aussi à jour les automatisations du robot qui utilisent les identifiants actuels de Dreame Control, les actions dreame_vacuum.* (remplacées par dreame_control.*) ou les événements dreame_vacuum_* de ce robot (remplacés par dreame_control_*). Sont à modifier à la main : les automatisations qui passent par l'appareil Dreame Vacuum (déclencheurs, conditions ou actions d'appareil), celles écrites en YAML, et les scripts et tableaux de bord qui utilisent ces actions, ces événements ou les identifiants actuels de Dreame Control.",migration_automations:"{count} automatisation(s) utilisent les identifiants actuels de Dreame Control ou des actions et événements dreame_vacuum* : la bascule les mettra à jour.",migration_automations_manual:"{count} automatisation(s) sont à vérifier et modifier à la main (écrites en YAML, ou qui passent par l'appareil Dreame Vacuum, ou par une action ou un événement dreame_vacuum* que la bascule ne peut pas reprendre) :",migration_automations_unreadable:"Impossible de lire les automatisations du robot ({error}) : la bascule ne pourra pas les corriger.",migration_confirm_without_automations:"Les automatisations du robot n'ont pas pu être lues : les programmations qui visent les entités renommées ne seront pas corrigées. Basculer quand même ?",migration_automations_done:"Automatisations mises à jour : {count} ({failed} échec(s), {manual} à modifier à la main).",migration_repair_title:"Automatisations à corriger",migration_repair_text:"Des automatisations utilisent encore Dreame Vacuum (actions dreame_vacuum.*) ou les identifiants d'entités d'avant la bascule : elles ne fonctionnent plus.",migration_repair_run:"Corriger les automatisations",migration_repair_dismiss:"Ignorer",migration_repair_nothing:"Plus rien à corriger dans les automatisations.",automation_not_found_yet:"l'automatisation n'est pas encore apparue dans Home Assistant",hist_other:"Autre ({status})",schedule_time_server:"Heure de Home Assistant ({zone}), pas celle de cet appareil.",run_advanced_confirm:"Lancer « {name} » maintenant ? Ses conditions seront ignorées.",import_versions_failed:"Zones restaurées, mais les versions sauvegardées n'ont pas pu être importées : {error}",export_angled_confirm:"Cette carte a des zones en biais : le fichier ne gardera que leur rectangle droit. Exporter quand même ?",temp_map_admin_only:"Seul un administrateur peut garder ou abandonner cette nouvelle carte.",migration_unmatched:"{count} entité(s) de Dreame Vacuum n'ont pas d'équivalent et vont disparaître : les automatisations, scripts ou tableaux de bord qui les utilisent ne fonctionneront plus.",migration_show:"Voir les entités",migration_hide:"Masquer les entités",migration_run:"Basculer sur Dreame Control",migration_confirm:"Supprimer l'intégration Dreame Vacuum pour ce robot et donner ses identifiants d'entités à Dreame Control ? Pour revenir en arrière, il faudrait rajouter Dreame Vacuum.",migration_done:"Bascule terminée : {count} entités renommées ({failed} échec(s)). Vous pouvez maintenant désinstaller Dreame Vacuum depuis HACS / le Marketplace.",robot_name:"Aspirateur",saved_automation:"Enregistrée comme automatisation Home Assistant.",advanced_automation:"Automatisation personnalisée : à modifier dans Home Assistant",open_in_ha:"Ouvrir dans l'éditeur de Home Assistant",schedules_hint_automations:"Les programmations sont des automatisations Home Assistant (catégorie et étiquette « Dreame Control ») : toutes les options d'automatisation, les traces, et la liste des automatisations.",presence:"Présence",presence_any:"Toujours",presence_skip:"Annuler si quelqu'un est là",presence_wait:"Attendre que la maison soit vide",wait_up_to:"Attendre au plus",not_today:"Ne pas refaire si déjà nettoyé aujourd'hui",cond_away:"si personne n'est là",cond_wait:"attend que la maison soit vide",cond_not_today:"pas deux fois par jour",schedule_other_map:"autre carte : ne part que si elle est sélectionnée",schedule_legacy_floor:"Cette programmation ne peut pas partir : elle a été enregistrée avec une version précédente. Réenregistrez-la.",schedule_legacy_wait:"Enregistrée par une version précédente : elle démarre même si la présence est inconnue. Réenregistrez-la.",schedule_resave:"Réenregistrer",more_options_in_ha:"Plus de déclencheurs et de conditions : enregistrez, puis ouvrez l'automatisation dans l'éditeur de Home Assistant.",variant_full:"Complète : carte et tous les onglets",variant_compact:"Compacte : carte et boutons principaux",variant_map:"Carte seule",editor_device:"Robot",editor_selector:"Sélecteur de robot",editor_selector_help:"Pastilles en haut de la carte pour changer de robot (affichées seulement s'il y en a plusieurs). Le robot ci-dessus est celui par défaut.",editor_variant:"Présentation",editor_tabs:"Onglets",editor_tabs_help:"Vide = tous les onglets.",editor_height:"Hauteur",editor_height_help:"Par exemple 600px (vide = automatique).",mode_point:"Point",point_hint:"Touchez la carte là où le robot doit aller.",point_ready:"Déplacez le repère si besoin, puis choisissez.",go_here:"Aller ici",replace_task_confirm:"Un nettoyage est en cours : le remplacer par cette action ?",clean_spot:"Nettoyer autour",clean_this_room:"Nettoyer cette pièce",add_to_selection:"Ajouter à la sélection",room_menu_settings:"Réglages de la pièce",progress_title:"Progression",progress_remaining:"reste ≈ {area} m²",hide_room:"Masquer cette pièce",floor_type:"Sol",floor_none:"Non défini",floor_wood:"Parquet",floor_tile:"Carrelage",floor_direction:"Sens des lames",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Type de pièce",activity:"Activité",per_week:"Par semaine",per_month:"Par mois",last_12_weeks:"12 dernières semaines",last_12_months:"12 derniers mois",no_stats:"Pas encore de statistiques : Home Assistant les construit au fil du temps.",backup_title:"Sauvegarde",backup_hint:"Les données de Dreame Control sont déjà incluses dans les sauvegardes de Home Assistant. Vous pouvez aussi les exporter dans un fichier : zones et murs, versions sauvegardées, programmations.",export:"Exporter",import:"Importer",export_done:"Fichier exporté ({count} programmation(s)).",import_invalid:"Ce fichier n'est pas une sauvegarde Dreame Control.",category_not_applied:"Programmation enregistrée, mais la catégorie « Dreame Control » n'a pas pu être appliquée : {error}",import_other_device:"Cette sauvegarde vient d'un autre robot : seules ses programmations de nettoyage complet peuvent être créées pour ce robot-ci ; zones, murs et versions sauvegardées ne sont pas importés.",import_other_robot_rooms:"{count} programmation(s) par pièces ou zones de l'autre robot ne seront pas importées : ses numéros de pièce et ses zones ne correspondent pas à ce robot.",device_not_found:"Robot introuvable. Vérifiez les réglages de la carte.",import_summary:"Sauvegarde du {date} — {device}",import_zones:"Restaurer les zones et murs ({count})",import_automations:"Restaurer les programmations ({count})",import_zones_confirm:"Remplacer les zones et murs du robot par ceux du fichier ? Les actuels sont d'abord sauvegardés dans l'historique.",import_automations_confirm:"Créer ou mettre à jour les programmations du fichier comme automatisations Home Assistant ?",import_done:"Restauré.",import_done_history:"Importé, avec {count} version(s) sauvegardée(s) ajoutée(s) à l’historique.",notifications_title:"Notifications",notify_targets:"Envoyer à :",notify_none:"Aucun service de notification : installez l'application Home Assistant sur votre téléphone.",notify_finished:"Nettoyage terminé (avec la carte)",notify_error:"Erreurs (avec boutons Reprendre / Base)",notify_consumable:"Consommables usés",todo_list:"Ajouter les pièces usées à",todo_none:"Aucune liste",wear_threshold:"Prévenir à",assist_title:"Commandes vocales (Assist)",assist_hint:"Exemples : « Nettoie la cuisine », « Aspire le salon et la cuisine deux fois », « Lance l'aspirateur », « Arrête l'aspirateur », « Renvoie l'aspirateur à la base ».",wifi_map:"Couverture Wi-Fi",wifi_legend:"Vert = excellent, jaune = moyen, orange = faible, rouge = mauvais, gris = non atteint.",tool_furniture:"Meubles",tool_curtain:"Rideaux",add_furniture:"Meuble",add_curtain:"Rideau",furniture_type:"Type à ajouter",experimental_hint:"Expérimental : pas encore testé sur un vrai robot. Déplacez, redimensionnez ou supprimez, puis enregistrez.",experimental_confirm:"L'édition des meubles et rideaux est expérimentale et pas encore testée sur un vrai robot. Envoyer quand même ?",fur_single_bed:"Lit simple",fur_double_bed:"Lit double",fur_armchair:"Fauteuil",fur_sofa2:"Canapé 2 places",fur_sofa3:"Canapé 3 places",fur_dining_table:"Table à manger",fur_coffee_table:"Table basse",fur_toilet:"Toilettes",fur_pet_bed:"Panier pour animal",fur_food_bowl:"Gamelle",fur_fridge:"Réfrigérateur",fur_washing_machine:"Lave-linge",fur_tv_cabinet:"Meuble TV",fur_wardrobe:"Armoire",fur_table:"Table",hint_two_fingers:"Utilisez deux doigts pour déplacer la carte",hint_ctrl_wheel:"Ctrl + molette pour zoomer sur la carte",locate_robot:"Localiser le robot (nouvel appui : toute la carte)",lock_map:"Verrouiller la carte",close:"Fermer",locate_sound:"Localiser (son)",editor_name:"Nom",editor_buttons:"Boutons",tile_card_name:"Dreame Control (tuile)",tile_card_description:"Tuile compacte avec boutons ; un appui ouvre la vue complète.",next_clean:"Prochain nettoyage",last_clean:"Dernier nettoyage",none:"Aucun",all_good:"Entretien : tout va bien",block_clean:"Nettoyage",block_clean_settings:"Réglages du nettoyage",agenda:"Agenda",live_map:"Carte en direct",label_value:"{label} : {value}"},de:{title:"Dreame Control",no_device:"Kein Dreame Control-Gerät eingerichtet.",loading_map:"Karte wird geladen…",view_3d:"3D-Ansicht",map_native:"Native Karte (Bild der Saugroboter-Integration)",map_tools:"Kartenwerkzeuge",loading:"Wird geladen…",update_available:"Dreame Control wurde aktualisiert.",reload:"Neu laden",backup_failed_confirm:"Der Roboter konnte seine Karte nicht sichern ({error}). Änderung trotzdem ohne Sicherung anwenden?",empty_map:"Noch keine Karte verfügbar.",map_error:"Karte konnte nicht geladen werden.",map_stale:"Karte nicht aktuell: neuer Versuch läuft",mode_all:"Komplettreinigung",mode_rooms:"Räume",mode_zone:"Zone",add_zone:"Zone hinzufügen",clean_zones:"{count} Zone(n) reinigen",zone_hint:"Zone hinzufügen, dann auf der Karte verschieben und Größe anpassen",passes:"Durchgänge",start:"Starten",resume:"Fortsetzen",pause:"Pause",stop:"Stoppen",dock:"Zur Station",clean_rooms:"{count} Raum/Räume reinigen",select_rooms:"Räume auf der Karte antippen",suction:"Saugkraft",battery:"Akku",area:"Fläche",duration:"Dauer",device:"Gerät",card_name:"Dreame Control",card_description:"Live-Karte und volle Steuerung eines Dreame-Saugroboters.",section_clean:"Reinigen",section_edit:"Karte",section_schedules:"Zeitpläne",error_prefix:"Fehler: {error}",error_running:"Während einer Reinigung nicht verfügbar.",error_already_running:"Der Wechsel läuft bereits.",import_zones_no_map:"Diese Sicherung gibt nicht an, auf welcher Karte die Zonen gezeichnet wurden. Trotzdem auf der aktuellen Karte wiederherstellen?",import_done_skipped:"Importiert. {count} Zeitplan/Zeitpläne übersprungen (bereits vorhanden, in Home Assistant bearbeitet oder Räume/Zonen eines anderen Roboters).",angled_zones_confirm:"Diese Karte enthält schräge Zonen: Der Roboter akzeptiert aus Home Assistant nur gerade Zonen, beim Speichern werden sie begradigt. Fortfahren?",restore_discard_confirm:"Beim Wiederherstellen dieser Version gehen Ihre nicht gespeicherten Änderungen verloren. Fortfahren?",hours_short:"{count} Std.",unit_hours:"Std.",schedule_run_other_map:"Dieser Zeitplan reinigt Räume einer anderen Karte: Wählen Sie zuerst diese Karte am Roboter aus.",admin_only_schedules:"Nur ein Administrator kann Zeitpläne erstellen oder bearbeiten.",schedule_time:"Startzeit",schedule_locked_other_map:"Räume und Zonen dieses Zeitplans gehören zu einer anderen Karte: Hier lassen sich nur Uhrzeit, Tage und Optionen ändern.",remote_failed:"Der Roboter reagiert nicht auf die Fernbedienung: {error}",remote_label:"Fernbedienung: Knopf gedrückt halten und ziehen oder die Pfeiltasten verwenden",error_offline:"Der Roboter ist offline.",error_busy:"Eine andere Kartenänderung läuft gerade, bitte gleich erneut versuchen.",error_refused:"Der Roboter hat die Änderung abgelehnt.",unsaved_confirm:"Es gibt ungespeicherte Änderungen. Diesen Tab trotzdem verlassen?",edit_map_changed:"Die Karte hat sich während der Bearbeitung geändert: Ihre ungespeicherten Änderungen wurden verworfen.",error_other_map:"Die Karte hat sich während der Bearbeitung geändert: bitte prüfen und erneut versuchen.",floor_not_selected:"Die angezeigte Etage ist nicht die am Roboter ausgewählte: Wählen Sie sie zuerst am Roboter aus.",error_other_floor:"Diese Version gehört zu einer anderen Etage: Wählen Sie zuerst diese Etage am Roboter aus.",error_recovery_gone:"Der Roboter hat diese Version durch die neue Sicherung ersetzt: bitte eine andere wählen.",error_recovery_changed:"Die Versionsliste des Roboters hat sich seit der Anzeige geändert: Prüfen Sie die Liste und versuchen Sie es erneut.",error_not_found:"Nicht gefunden (Roboter, Karte oder Version)",error_map_unavailable:"Die Karte des Roboters ist noch nicht geladen: Versuchen Sie es gleich noch einmal",error_invalid_format:"Unvollständige oder ungültige Anfrage",error_failed:"Die Aktion ist fehlgeschlagen",error_partial:"Die Änderung wurde nur teilweise übernommen",error_backup_failed:"Der Roboter konnte seine Karte nicht sichern",admin_only:"Nur ein Administrator kann dies ändern.",admin_only_settings:"Benachrichtigungen, Backups und der Wechsel von Dreame Vacuum sind Administratoren vorbehalten.",restore_without_backup_confirm:"Die Sicherung der Karte vor dem Wiederherstellen ist fehlgeschlagen ({error}). Trotzdem ohne Sicherung wiederherstellen?",migration_resume:"Der Wechsel von Dreame Vacuum wurde unterbrochen. Jetzt abschließen ({count} Entitäten umzubenennen)?",hist_shortcut:"Kurzbefehl",hist_summon_clean:"Reinigung auf Abruf",import_zones_other_robot:"Zonen und Wände stammen von einem anderen Roboter: Import hier nicht möglich.",import_zones_other_map:"Zonen und Wände wurden auf einer anderen Karte gezeichnet: zuerst diese Karte auswählen.",import_partial:"Import nach {done} von {total} Zeitplan/Zeitplänen abgebrochen: {error}",import_skipped:"{count} Zeitplan/Zeitpläne der Datei nicht lesbar, werden übersprungen.",saved:"Gespeichert. Die Karte aktualisiert sich in wenigen Sekunden.",saved_unconfirmed:"Gesendet. Der Roboter hat es noch nicht bestätigt: Die Karte zeigt es an, sobald er es übernommen hat.",saved_partial:"Zonen und Wände wurden gespeichert, aber nicht alles andere: {error}",restored:"Wiederhergestellt. Die Karte aktualisiert sich in wenigen Sekunden.",room_sent:"An den Roboter gesendet. Die Karte aktualisiert sich in wenigen Sekunden.",tool_no_go:"Sperrzonen",tool_no_mop:"Wischsperrzonen",tool_wall:"Wände",tool_rooms:"Räume",add_no_go:"Sperrzone",add_no_mop:"Wischsperrzone",add_wall:"Virtuelle Wand",restrictions_count:"{count} auf der Karte",save:"Speichern",discard:"Änderungen verwerfen",history:"Verlauf",history_title:"Frühere Versionen (vor jeder Änderung gespeichert)",history_counts:"{no_go} Sperrzone(n) · {no_mop} Wischsperrzone(n) · {walls} Wand/Wände",history_empty:"Noch keine frühere Version.",restore:"Wiederherstellen",rooms_hint:"Einen Raum antippen, um ihn umzubenennen oder zu teilen, zwei benachbarte Räume, um sie zusammenzuführen.",rename:"Umbenennen",split:"Teilen",merge:"Zusammenführen",split_hint:"Die gestrichelte Linie dort über den Raum legen, wo er geteilt werden soll.",merge_hint:"{rooms} zu einem Raum zusammenführen?",apply:"Anwenden",cancel:"Abbrechen",rooms_safety:"Der Roboter bewahrt frühere Kopien seiner Karte (Wiederherstellungskarten) auf, um eine Änderung rückgängig zu machen.",every_day:"Täglich",zones_count:"{count} Zone(n)",run_now:"Jetzt ausführen",edit:"Bearbeiten",delete:"Löschen",no_schedule:"Noch kein Zeitplan.",new_schedule:"Neuer Zeitplan",schedule_name:"Name (optional)",what:"Was",rooms_selected:"{count} Raum/Räume auf der Karte ausgewählt",unchanged:"Unverändert",delete_schedule_confirm:"Diesen Zeitplan löschen?",schedule_started:"Zeitplan gestartet.",schedule_started_wait:"Zeitplan gestartet: Er wartet, bis niemand zu Hause ist (bis zu {hours} h), bevor er reinigt.",section_settings:"Einstellungen",section_maintenance:"Wartung",section_history:"Verlauf",back_to_live:"Live",group_dnd:"Nicht stören",group_station:"Station",group_carpet:"Teppiche",group_cleaning:"Reinigung",group_sound:"Ton",group_map:"Karte",group_security:"Sicherheit & Beleuchtung",group_other:"Sonstiges",confirm_action:"„{action}“ ausführen?",consumables:"Verbrauchsmaterial",hours_left:"Noch {hours} h",reset:"Zurücksetzen",confirm_reset:"„{name}“ nach dem Austausch zurücksetzen?",statistics:"Statistik",total_area:"Gesamtfläche",total_time:"Gesamtdauer",total_count:"Reinigungen",first_clean:"Erste Reinigung",history_none:"Noch keine Reinigung aufgezeichnet.",history_tap:"Eine Reinigung antippen, um Karte und Fahrweg zu sehen.",hist_cleaning:"Komplettreinigung",hist_room_cleaning:"Räume",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Punktreinigung",hist_fast_mapping:"Kartierung",hist_cruising:"Patrouille",completed:"Abgeschlossen",interrupted:"Unterbrochen",room_settings:"Raumeinstellungen",room_settings_off:"Individuelle Raumeinstellungen aktivieren, um Saugkraft und Durchgänge pro Raum festzulegen.",tool_maps:"Karten",map_n:"Karte {n}",map_active:"Aktive Karte",use_map:"Verwenden",delete_map_confirm:"Karte „{name}“ löschen? Dies kann nicht rückgängig gemacht werden: Räume, Zonen, Wände und Wiederherstellungsversionen gehen verloren.",delete_map_confirm_schedules:"Karte „{name}“ löschen? Dies kann nicht rückgängig gemacht werden: Räume, Zonen, Wände und Wiederherstellungsversionen gehen verloren. {count} Raum- oder Zonen-Zeitplan/-pläne dieser Karte laufen nie mehr: Löschen oder ändern Sie sie anschließend.",recovery_title:"Vom Roboter gespeicherte frühere Versionen – {name}",recovery_edited:"Nach einer Bearbeitung",recovery_backup:"Sicherung",recovery_original:"Original",preview:"Vorschau",restore_map_confirm:"Aktuelle Karte durch diese Version ersetzen? Zonen, Wände und Räume dieser Version werden wiederhergestellt.",map_restored:"Karte wiederhergestellt. Sie aktualisiert sich in wenigen Sekunden.",maps_running:"Kartenaktionen sind während einer Reinigung nicht verfügbar.",fast_mapping:"Neue Schnellkartierung",fast_mapping_confirm:"Schnellkartierung starten? Der Roboter erkundet die Wohnung, um eine neue Karte zu erstellen. Ohne Mehretagenkarten ERSETZT die neue Karte die aktuelle (Räume, Zonen, Wände), sobald Sie sie behalten: Dies kann nicht rückgängig gemacht werden, und die Wiederherstellungsversionen der alten Karte gehen verloren.",fast_mapping_started:"Schnellkartierung gestartet.",shortcuts:"Verknüpfungen",remote_control:"Fernsteuerung",remote_hint:"Den Knopf gedrückt halten und ziehen: hoch/runter zum Fahren, links/rechts zum Drehen. Loslassen zum Anhalten. Bei manueller Steuerung meldet der Roboter seine Position nicht: Die Karte aktualisiert sich erst bei der nächsten Reinigung wieder.",no_photo:"Kein Foto für dieses Hindernis.",obstacle_ignore:"Dieses Hindernis ignorieren",obstacle_unignore:"Nicht mehr ignorieren",obstacle_ignored_auto:"Vom Roboter automatisch ignoriert",carpets_title:"Teppiche",carpet_n:"Teppich {n}",carpet_detected:"erkannt",carpet_type_label:"Typ",carpet_cleaning_label:"Reinigung",carpet_type_5:"Mittelflor",carpet_type_6:"Kurzflor",carpet_type_7:"Teppich",carpet_type_8:"Dünne Bodenmatte",carpet_cleaning_0:"Standard",carpet_cleaning_1:"Meiden",carpet_cleaning_2:"Anpassen",carpet_cleaning_3:"Wischmopp abnehmen",carpet_cleaning_4:"Ohne Route anpassen",carpet_cleaning_5:"Saugen und wischen",carpet_cleaning_6:"Ignorieren",shortcut_rename_prompt:"Neuer Name für „{name}“:",shortcut_delete_confirm:"Verknüpfung „{name}“ löschen?",full_mapping:"Neue Karte (vollständige Kartierung)",full_mapping_confirm:"Vollständige Kartierung starten? Der Roboter reinigt die ganze Wohnung, um eine neue Karte zu erstellen. Ohne Mehretagenkarten ERSETZT die neue Karte die aktuelle (Räume, Zonen, Wände), sobald Sie sie behalten: Dies kann nicht rückgängig gemacht werden, und die Wiederherstellungsversionen der alten Karte gehen verloren.",full_mapping_started:"Vollständige Kartierung gestartet.",router_here:"Der WLAN-Router ist hier",settings_search:"Einstellungen durchsuchen",settings_no_match:"Keine Einstellung passt zu „{text}“.",obstacle_label:"Erkanntes Hindernis",tool_carpet:"Teppiche",tool_threshold:"Schwellen",add_carpet:"Teppich",add_threshold:"Schwelle",obs_scale:"Waage",obs_thread:"Faden",obs_wire:"Kabel",obs_toy:"Spielzeug",obs_shoes:"Schuhe",obs_sock:"Socke",obs_pet_waste:"Tierkot",obs_trash_can:"Mülleimer",obs_fabric:"Stoff",obs_power_strip:"Steckdosenleiste",obs_stain:"Flüssigkeitsfleck",obs_pet:"Haustier",obs_food_bowl:"Futternapf",obs_pet_bed:"Tierbett",obs_other:"Hindernis",how_to_fix:"So beheben",clear_warning:"Löschen",recovery_auto:"Automatische Kopie",temp_map_title:"Neue Karte erstellt",temp_map_text:"Die Kartierung ist abgeschlossen. Der Roboter wartet auf Ihre Entscheidung: diese neue Karte (unten angezeigt) behalten oder zur vorherigen zurückkehren.",temp_map_keep:"Neue Karte behalten",temp_map_discard:"Zurück zur vorherigen Karte",temp_map_keep_confirm:"Neue Karte behalten? Sie ersetzt die vorherige Karte endgültig (Räume, Namen, Zonen und Wände müssen neu eingerichtet werden).",temp_map_discard_confirm:"Neue Karte verwerfen und zur vorherigen zurückkehren?",migration_title:"Dreame Vacuum ersetzen",migration_text:"„{source}“ steuert diesen Roboter noch. Der Wechsel entfernt es und überträgt seine {count} Entitäts-IDs mit Entsprechung (mit Namen, Symbolen, Bereichen und Labels) an Dreame Control: Zustände, Attribute und Dienste dieser Entitäten bleiben unter derselben ID erreichbar (nicht die Ereignisse dreame_vacuum_*). Entitäten ohne Entsprechung verschwinden mit ihm. Der Wechsel aktualisiert außerdem die Automatisierungen des Roboters, die die aktuellen Dreame-Control-IDs, Aktionen dreame_vacuum.* (ersetzt durch dreame_control.*) oder Ereignisse dreame_vacuum_* dieses Roboters (ersetzt durch dreame_control_*) verwenden. Von Hand anzupassen: Automatisierungen, die über das Gerät Dreame Vacuum laufen (Geräte-Auslöser, -Bedingungen oder -Aktionen), in YAML geschriebene Automatisierungen sowie Skripte und Dashboards, die diese Aktionen, diese Ereignisse oder die aktuellen Dreame-Control-IDs verwenden.",migration_automations:"{count} Automatisierung(en) verwenden die aktuellen Dreame-Control-IDs oder Aktionen und Ereignisse dreame_vacuum*: Der Wechsel aktualisiert sie.",migration_automations_manual:"{count} Automatisierung(en) müssen Sie prüfen und von Hand anpassen (in YAML geschrieben, über das Gerät Dreame Vacuum oder über eine Aktion oder ein Ereignis dreame_vacuum*, das der Wechsel nicht übernehmen kann):",migration_automations_unreadable:"Die Automatisierungen des Roboters konnten nicht gelesen werden ({error}): Der Wechsel kann sie nicht korrigieren.",migration_confirm_without_automations:"Die Automatisierungen des Roboters konnten nicht gelesen werden: Zeitpläne, die umbenannte Entitäten verwenden, werden nicht korrigiert. Trotzdem wechseln?",migration_automations_done:"Automatisierungen aktualisiert: {count} ({failed} Fehler, {manual} von Hand anzupassen).",migration_repair_title:"Zu korrigierende Automatisierungen",migration_repair_text:"Einige Automatisierungen verwenden noch Dreame Vacuum (Aktionen dreame_vacuum.*) oder die Entitäts-IDs von vor dem Wechsel: Sie funktionieren nicht mehr.",migration_repair_run:"Automatisierungen korrigieren",migration_repair_dismiss:"Ignorieren",migration_repair_nothing:"In den Automatisierungen gibt es nichts mehr zu korrigieren.",automation_not_found_yet:"die Automatisierung ist in Home Assistant noch nicht erschienen",hist_other:"Sonstiges ({status})",schedule_time_server:"Uhrzeit von Home Assistant ({zone}), nicht die dieses Geräts.",run_advanced_confirm:"„{name}“ jetzt starten? Ihre Bedingungen werden übersprungen.",import_versions_failed:"Zonen wiederhergestellt, aber die gespeicherten Versionen konnten nicht importiert werden: {error}",export_angled_confirm:"Diese Karte hat schräge Zonen: Die Datei speichert nur ihr gerades Rechteck. Trotzdem exportieren?",temp_map_admin_only:"Nur ein Administrator kann diese neue Karte behalten oder verwerfen.",migration_unmatched:"{count} Entität(en) von Dreame Vacuum haben keine Entsprechung und verschwinden: Automatisierungen, Skripte oder Dashboards, die sie verwenden, funktionieren nicht mehr.",migration_show:"Entitäten anzeigen",migration_hide:"Entitäten ausblenden",migration_run:"Zu Dreame Control wechseln",migration_confirm:"Die Dreame Vacuum-Integration für diesen Roboter entfernen und ihre Entitäts-IDs an Dreame Control übertragen? Um zurückzuwechseln, müssten Sie Dreame Vacuum erneut hinzufügen.",migration_done:"Wechsel abgeschlossen: {count} Entitäten umbenannt ({failed} Fehler). Sie können Dreame Vacuum jetzt über HACS / den Marketplace deinstallieren.",robot_name:"Saugroboter",saved_automation:"Als Home Assistant-Automatisierung gespeichert.",advanced_automation:"Benutzerdefinierte Automatisierung: in Home Assistant bearbeiten",open_in_ha:"Im Home Assistant-Editor öffnen",schedules_hint_automations:"Zeitpläne sind Home Assistant-Automatisierungen (Kategorie und Label „Dreame Control“): alle Automatisierungsoptionen, Traces und die Automatisierungsliste.",presence:"Anwesenheit",presence_any:"Immer",presence_skip:"Überspringen, wenn jemand zu Hause ist",presence_wait:"Warten, bis niemand zu Hause ist",wait_up_to:"Höchstens warten",not_today:"Überspringen, wenn heute schon gereinigt",cond_away:"wenn niemand zu Hause ist",cond_wait:"wartet, bis niemand zu Hause ist",cond_not_today:"nicht zweimal am Tag",schedule_other_map:"andere Karte: läuft nur, wenn sie ausgewählt ist",schedule_legacy_floor:"Dieser Zeitplan kann nicht starten: Er wurde mit einer früheren Version gespeichert. Speichern Sie ihn erneut.",schedule_legacy_wait:"Von einer früheren Version gespeichert: Sie startet auch, wenn die Anwesenheit unbekannt ist. Speichern Sie sie erneut.",schedule_resave:"Erneut speichern",more_options_in_ha:"Weitere Auslöser und Bedingungen: speichern, dann die Automatisierung im Home Assistant-Editor öffnen.",variant_full:"Vollständig: Karte und alle Tabs",variant_compact:"Kompakt: Karte und Haupttasten",variant_map:"Nur Karte",editor_device:"Roboter",editor_selector:"Roboterauswahl",editor_selector_help:"Schaltflächen oben in der Karte zum Wechseln des Roboters (nur bei mehreren Robotern). Der Roboter oben ist der Standard.",editor_variant:"Layout",editor_tabs:"Tabs",editor_tabs_help:"Leer = alle Tabs.",editor_height:"Höhe",editor_height_help:"Zum Beispiel 600px (leer = automatisch).",mode_point:"Punkt",point_hint:"Auf die Karte tippen, wohin der Roboter fahren soll.",point_ready:"Markierung bei Bedarf verschieben, dann auswählen.",go_here:"Hierhin fahren",replace_task_confirm:"Eine Reinigung läuft: durch diese Aktion ersetzen?",clean_spot:"Umgebung reinigen",clean_this_room:"Diesen Raum reinigen",add_to_selection:"Zur Auswahl hinzufügen",room_menu_settings:"Raumeinstellungen",progress_title:"Fortschritt",progress_remaining:"noch ≈ {area} m²",hide_room:"Diesen Raum ausblenden",floor_type:"Boden",floor_none:"Nicht festgelegt",floor_wood:"Holz",floor_tile:"Fliesen",floor_direction:"Dielenrichtung",floor_horizontal:"Horizontal",floor_vertical:"Vertikal",room_type:"Raumtyp",activity:"Aktivität",per_week:"Pro Woche",per_month:"Pro Monat",last_12_weeks:"letzte 12 Wochen",last_12_months:"letzte 12 Monate",no_stats:"Noch keine Statistik: Home Assistant erstellt sie mit der Zeit.",backup_title:"Backup",backup_hint:"Die Daten von Dreame Control sind bereits in den Home Assistant-Backups enthalten. Sie können sie auch in eine Datei exportieren: Zonen und Wände, gespeicherte Versionen, Zeitpläne.",export:"Exportieren",import:"Importieren",export_done:"Datei exportiert ({count} Zeitplan/Zeitpläne).",import_invalid:"Diese Datei ist kein Dreame Control-Backup.",category_not_applied:"Zeitplan gespeichert, aber die Kategorie „Dreame Control“ konnte nicht zugewiesen werden: {error}",import_other_device:"Dieses Backup stammt von einem anderen Roboter: Nur seine Zeitpläne für die Komplettreinigung können für diesen Roboter erstellt werden; Zonen, Wände und gespeicherte Versionen werden nicht importiert.",import_other_robot_rooms:"{count} Raum- oder Zonenzeitplan/-pläne des anderen Roboters werden nicht importiert: Seine Raumnummern und Zonen passen nicht zu diesem Roboter.",device_not_found:"Roboter nicht gefunden. Prüfen Sie die Karteneinstellungen.",import_summary:"Backup vom {date} – {device}",import_zones:"Zonen und Wände wiederherstellen ({count})",import_automations:"Zeitpläne wiederherstellen ({count})",import_zones_confirm:"Zonen und Wände des Roboters durch die aus der Datei ersetzen? Die aktuellen werden vorher im Verlauf gespeichert.",import_automations_confirm:"Zeitpläne aus der Datei als Home Assistant-Automatisierungen erstellen oder aktualisieren?",import_done:"Wiederhergestellt.",import_done_history:"Importiert, {count} gespeicherte Version(en) zum Verlauf hinzugefügt.",notifications_title:"Benachrichtigungen",notify_targets:"Senden an:",notify_none:"Kein Benachrichtigungsdienst: Installieren Sie die Home Assistant-App auf Ihrem Smartphone.",notify_finished:"Reinigung beendet (mit Karte)",notify_error:"Fehler (mit Tasten Fortsetzen / Zur Station)",notify_consumable:"Abgenutztes Verbrauchsmaterial",todo_list:"Abgenutzte Teile hinzufügen zu",todo_none:"Keine Liste",wear_threshold:"Warnen bei",assist_title:"Sprachbefehle (Assist)",assist_hint:"Beispiele auf Englisch: „Clean the kitchen“, „Vacuum the living room and the kitchen twice“, „Start the vacuum“, „Stop the vacuum“, „Send the vacuum home“. Auf Französisch: „Nettoie la cuisine“, „Aspire le salon deux fois“, „Renvoie l'aspirateur à la base“.",wifi_map:"WLAN-Abdeckung",wifi_legend:"Grün = ausgezeichnet, Gelb = mittel, Orange = schwach, Rot = schlecht, Grau = nicht erreicht.",tool_furniture:"Möbel",tool_curtain:"Vorhänge",add_furniture:"Möbelstück",add_curtain:"Vorhang",furniture_type:"Hinzuzufügender Typ",experimental_hint:"Experimentell: noch nicht an einem echten Roboter getestet. Verschieben, Größe ändern oder löschen, dann speichern.",experimental_confirm:"Die Bearbeitung von Möbeln und Vorhängen ist experimentell und noch nicht an einem echten Roboter getestet. Trotzdem senden?",fur_single_bed:"Einzelbett",fur_double_bed:"Doppelbett",fur_armchair:"Sessel",fur_sofa2:"Zweisitzer-Sofa",fur_sofa3:"Dreisitzer-Sofa",fur_dining_table:"Esstisch",fur_coffee_table:"Couchtisch",fur_toilet:"Toilette",fur_pet_bed:"Haustierbett",fur_food_bowl:"Futternapf",fur_fridge:"Kühlschrank",fur_washing_machine:"Waschmaschine",fur_tv_cabinet:"TV-Schrank",fur_wardrobe:"Kleiderschrank",fur_table:"Tisch",hint_two_fingers:"Karte mit zwei Fingern verschieben",hint_ctrl_wheel:"Strg + Mausrad zum Zoomen der Karte",locate_robot:"Roboter finden (erneut tippen: ganze Karte)",lock_map:"Karte sperren",close:"Schließen",locate_sound:"Orten (Ton)",editor_name:"Name",editor_buttons:"Schaltflächen",tile_card_name:"Dreame Control (Kachel)",tile_card_description:"Kompakte Kachel mit Schaltflächen; Antippen öffnet die vollständige Ansicht.",next_clean:"Nächste Reinigung",last_clean:"Letzte Reinigung",none:"Keine",all_good:"Wartung: alles in Ordnung",block_clean:"Reinigung",block_clean_settings:"Reinigungseinstellungen",agenda:"Termine",live_map:"Live-Karte",label_value:"{label}: {value}"},es:{title:"Dreame Control",no_device:"No hay ningún dispositivo Dreame Control configurado.",loading_map:"Cargando mapa…",view_3d:"Vista 3D",map_native:"Mapa nativo (imagen de la integración del robot)",map_tools:"Herramientas del mapa",loading:"Cargando…",update_available:"Dreame Control se ha actualizado.",reload:"Recargar",backup_failed_confirm:"El robot no pudo guardar una copia de su mapa ({error}). ¿Aplicar el cambio igualmente, sin copia?",empty_map:"Todavía no hay ningún mapa disponible.",map_error:"No se puede cargar el mapa.",map_stale:"Mapa no actualizado: reintentando",mode_all:"Limpieza completa",mode_rooms:"Habitaciones",mode_zone:"Zona",add_zone:"Añadir zona",clean_zones:"Limpiar {count} zona(s)",zone_hint:"Añade una zona y luego muévela y ajusta su tamaño en el mapa",passes:"Pasadas",start:"Iniciar",resume:"Reanudar",pause:"Pausa",stop:"Detener",dock:"Base",clean_rooms:"Limpiar {count} habitación(es)",select_rooms:"Toca las habitaciones en el mapa",suction:"Succión",battery:"Batería",area:"Superficie",duration:"Tiempo",device:"Dispositivo",card_name:"Dreame Control",card_description:"Mapa en directo y control completo de un robot aspirador Dreame.",section_clean:"Limpieza",section_edit:"Mapa",section_schedules:"Programación",error_prefix:"Error: {error}",error_running:"No disponible durante una limpieza.",error_already_running:"El cambio ya está en curso.",import_zones_no_map:"Esta copia no indica en qué mapa se dibujaron las zonas: ¿restaurarlas igualmente en el mapa actual?",import_done_skipped:"Importado. {count} programación(es) omitida(s) (ya presentes, editadas en Home Assistant, o habitaciones/zonas de otro robot).",angled_zones_confirm:"Este mapa tiene zonas inclinadas: el robot solo acepta zonas rectas desde Home Assistant, al guardar se enderezarán. ¿Continuar?",restore_discard_confirm:"Restaurar esta versión descarta tus cambios sin guardar. ¿Continuar?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"Esta programación limpia habitaciones de otro mapa: selecciona primero ese mapa en el robot.",admin_only_schedules:"Solo un administrador puede crear o editar programaciones.",schedule_time:"Hora de inicio",schedule_locked_other_map:"Las habitaciones y zonas de esta programación pertenecen a otro mapa: aquí solo puedes cambiar la hora, los días y las opciones.",remote_failed:"El robot no responde al mando: {error}",remote_label:"Mando: mantén pulsado y arrastra el botón, o usa las flechas del teclado",error_offline:"El robot está desconectado.",error_busy:"Ya hay otro cambio de mapa en curso, inténtalo de nuevo en un momento.",error_refused:"El robot rechazó el cambio.",unsaved_confirm:"Hay cambios sin guardar. ¿Salir de esta pestaña de todos modos?",edit_map_changed:"El mapa cambió durante la edición: se descartaron los cambios sin guardar.",error_other_map:"El mapa cambió durante la edición: revísalo e inténtalo de nuevo.",floor_not_selected:"La planta mostrada no es la seleccionada en el robot: selecciónala primero en el robot.",error_other_floor:"Esta versión pertenece a otra planta: selecciona primero esa planta en el robot.",error_recovery_gone:"El robot sustituyó esta versión por la nueva copia: elige otra.",error_recovery_changed:"La lista de versiones del robot ha cambiado desde que se mostró: revisa la lista y vuelve a intentarlo.",error_not_found:"No encontrado (robot, mapa o versión)",error_map_unavailable:"El mapa del robot aún no está cargado: vuelve a intentarlo en un momento",error_invalid_format:"Solicitud incompleta o no válida",error_failed:"La acción ha fallado",error_partial:"El cambio solo se ha aplicado en parte",error_backup_failed:"El robot no ha podido guardar una copia de su mapa",admin_only:"Solo un administrador puede cambiar esto.",admin_only_settings:"Las notificaciones, las copias de seguridad y el cambio desde Dreame Vacuum están reservados a los administradores.",restore_without_backup_confirm:"La copia del mapa antes de restaurar ha fallado ({error}). ¿Restaurar de todos modos, sin copia?",migration_resume:"El cambio desde Dreame Vacuum se interrumpió. ¿Terminarlo ahora ({count} entidades por renombrar)?",hist_shortcut:"Atajo",hist_summon_clean:"Limpieza a demanda",import_zones_other_robot:"Las zonas y paredes proceden de otro robot: no se pueden importar aquí.",import_zones_other_map:"Las zonas y paredes se dibujaron en otro mapa: selecciona primero ese mapa.",import_partial:"Importación detenida tras {done} de {total} programación(es): {error}",import_skipped:"{count} programación(es) del archivo no se pueden leer y se omitirán.",saved:"Guardado. El mapa se actualiza en unos segundos.",saved_unconfirmed:"Enviado. El robot aún no lo ha confirmado: el mapa lo mostrará en cuanto lo aplique.",saved_partial:"Zonas y paredes guardadas, pero no todo lo demás: {error}",restored:"Restaurado. El mapa se actualiza en unos segundos.",room_sent:"Enviado al robot. El mapa se actualiza en unos segundos.",tool_no_go:"Prohibidas",tool_no_mop:"Sin fregar",tool_wall:"Paredes",tool_rooms:"Habitaciones",add_no_go:"Zona prohibida",add_no_mop:"Zona sin fregar",add_wall:"Pared virtual",restrictions_count:"{count} en el mapa",save:"Guardar",discard:"Descartar cambios",history:"Historial",history_title:"Versiones anteriores (guardadas antes de cada cambio)",history_counts:"{no_go} prohibida(s) · {no_mop} sin fregar · {walls} pared(es)",history_empty:"Todavía no hay versiones anteriores.",restore:"Restaurar",rooms_hint:"Toca una habitación para renombrarla o dividirla, o dos habitaciones contiguas para unirlas.",rename:"Renombrar",split:"Dividir",merge:"Unir",split_hint:"Coloca la línea discontinua sobre la habitación, donde deba dividirse.",merge_hint:"¿Unir {rooms} en una sola habitación?",apply:"Aplicar",cancel:"Cancelar",rooms_safety:"El robot conserva copias anteriores de su mapa (mapas de recuperación) para deshacer un cambio.",every_day:"Todos los días",zones_count:"{count} zona(s)",run_now:"Ejecutar ahora",edit:"Editar",delete:"Eliminar",no_schedule:"Todavía no hay ninguna programación.",new_schedule:"Nueva programación",schedule_name:"Nombre (opcional)",what:"Qué",rooms_selected:"{count} habitación(es) seleccionada(s) en el mapa",unchanged:"Sin cambios",delete_schedule_confirm:"¿Eliminar esta programación?",schedule_started:"Programación iniciada.",schedule_started_wait:"Programación iniciada: espera a que la casa esté vacía (hasta {hours} h) antes de limpiar.",section_settings:"Ajustes",section_maintenance:"Mantenimiento",section_history:"Historial",back_to_live:"En directo",group_dnd:"No molestar",group_station:"Estación",group_carpet:"Alfombras",group_cleaning:"Limpieza",group_sound:"Sonido",group_map:"Mapa",group_security:"Seguridad y luces",group_other:"Otros",confirm_action:"¿Ejecutar “{action}”?",consumables:"Consumibles",hours_left:"Quedan {hours} h",reset:"Restablecer",confirm_reset:"¿Restablecer “{name}” tras sustituirlo?",statistics:"Estadísticas",total_area:"Superficie total",total_time:"Tiempo total",total_count:"Limpiezas",first_clean:"Primera limpieza",history_none:"Todavía no hay ninguna limpieza registrada.",history_tap:"Toca una limpieza para ver su mapa y su recorrido.",hist_cleaning:"Completa",hist_room_cleaning:"Habitaciones",hist_zone_cleaning:"Zona",hist_spot_cleaning:"Puntual",hist_fast_mapping:"Mapeo",hist_cruising:"Patrulla",completed:"Completada",interrupted:"Interrumpida",room_settings:"Ajustes de la habitación",room_settings_off:"Activa los ajustes personalizados de habitación para elegir la succión y las pasadas de cada habitación.",tool_maps:"Mapas",map_n:"Mapa {n}",map_active:"Mapa activo",use_map:"Usar",delete_map_confirm:"¿Eliminar el mapa “{name}”? No se puede deshacer: se perderán sus habitaciones, zonas, paredes y versiones de recuperación.",delete_map_confirm_schedules:"¿Eliminar el mapa “{name}”? No se puede deshacer: se perderán sus habitaciones, zonas, paredes y versiones de recuperación. {count} programación(es) de habitaciones o zonas de este mapa no volverán a ejecutarse: elimínalas o cámbialas después.",recovery_title:"Versiones anteriores guardadas por el robot — {name}",recovery_edited:"Tras una edición",recovery_backup:"Copia de seguridad",recovery_original:"Original",preview:"Vista previa",restore_map_confirm:"¿Sustituir el mapa actual por esta versión? Vuelven las zonas, paredes y habitaciones de esa versión.",map_restored:"Mapa restaurado. Se actualiza en unos segundos.",maps_running:"Las acciones de mapa no están disponibles mientras el robot limpia.",fast_mapping:"Nuevo mapeo rápido",fast_mapping_confirm:"¿Iniciar un mapeo rápido? El robot explora la casa para crear un mapa nuevo. Sin mapas multiplanta, el nuevo mapa SUSTITUIRÁ al actual (habitaciones, zonas, paredes) si decides conservarlo: no se puede deshacer y se perderán las versiones de recuperación del mapa antiguo.",fast_mapping_started:"Mapeo rápido iniciado.",shortcuts:"Accesos directos",remote_control:"Control remoto",remote_hint:"Mantén pulsado y arrastra el botón: arriba/abajo para avanzar/retroceder, izquierda/derecha para girar. Suelta para detener. El robot no informa de su posición mientras se maneja a mano: el mapa se actualiza de nuevo en la próxima limpieza.",no_photo:"No hay foto de este obstáculo.",obstacle_ignore:"Ignorar este obstáculo",obstacle_unignore:"Dejar de ignorarlo",obstacle_ignored_auto:"Ignorado automáticamente por el robot",carpets_title:"Alfombras",carpet_n:"Alfombra {n}",carpet_detected:"detectada",carpet_type_label:"Tipo",carpet_cleaning_label:"Limpieza",carpet_type_5:"Pelo medio",carpet_type_6:"Pelo corto",carpet_type_7:"Alfombra",carpet_type_8:"Alfombrilla fina",carpet_cleaning_0:"Predeterminado",carpet_cleaning_1:"Evitar",carpet_cleaning_2:"Adaptar",carpet_cleaning_3:"Quitar la mopa",carpet_cleaning_4:"Adaptar sin ruta",carpet_cleaning_5:"Aspirar y fregar",carpet_cleaning_6:"Ignorar",shortcut_rename_prompt:"Nuevo nombre para «{name}»:",shortcut_delete_confirm:"¿Eliminar el atajo «{name}»?",full_mapping:"Nuevo mapa (mapeo completo)",full_mapping_confirm:"¿Iniciar un mapeo completo? El robot limpia toda la casa para crear un mapa nuevo. Sin mapas de varias plantas, el nuevo mapa SUSTITUIRÁ al actual (habitaciones, zonas, paredes) cuando lo conserves: no se puede deshacer y se perderán las versiones de recuperación del mapa antiguo.",full_mapping_started:"Mapeo completo iniciado.",router_here:"El router Wi-Fi está aquí",settings_search:"Buscar un ajuste",settings_no_match:"Ningún ajuste coincide con «{text}».",obstacle_label:"Obstáculo detectado",tool_carpet:"Alfombras",tool_threshold:"Umbrales",add_carpet:"Alfombra",add_threshold:"Umbral",obs_scale:"Báscula",obs_thread:"Hilo",obs_wire:"Cable",obs_toy:"Juguete",obs_shoes:"Zapatos",obs_sock:"Calcetín",obs_pet_waste:"Excrementos de mascota",obs_trash_can:"Papelera",obs_fabric:"Tela",obs_power_strip:"Regleta",obs_stain:"Mancha líquida",obs_pet:"Mascota",obs_food_bowl:"Comedero",obs_pet_bed:"Cama de mascota",obs_other:"Obstáculo",how_to_fix:"Cómo solucionarlo",clear_warning:"Borrar",recovery_auto:"Copia automática",temp_map_title:"Nuevo mapa creado",temp_map_text:"El mapeo ha terminado. El robot espera tu decisión: conservar este nuevo mapa (mostrado abajo) o volver al anterior.",temp_map_keep:"Conservar el nuevo mapa",temp_map_discard:"Volver al mapa anterior",temp_map_keep_confirm:"¿Conservar el nuevo mapa? Sustituye definitivamente al anterior (habrá que volver a configurar habitaciones, nombres, zonas y paredes).",temp_map_discard_confirm:"¿Descartar el nuevo mapa y volver al anterior?",migration_title:"Sustituir Dreame Vacuum",migration_text:"“{source}” todavía controla este robot. El cambio lo elimina y cede a Dreame Control sus {count} ID de entidad que tienen equivalente (con nombres, iconos, áreas y etiquetas): los estados, atributos y servicios de estas entidades siguen disponibles con el mismo ID (no los eventos dreame_vacuum_*). Las entidades sin equivalente desaparecen con él. El cambio también actualiza las automatizaciones del robot que usan los ID actuales de Dreame Control, acciones dreame_vacuum.* (sustituidas por dreame_control.*) o eventos dreame_vacuum_* de este robot (sustituidos por dreame_control_*). Hay que cambiar a mano: las automatizaciones que pasan por el dispositivo Dreame Vacuum (disparadores, condiciones o acciones de dispositivo), las escritas en YAML, y los scripts y paneles que usan estas acciones, estos eventos o los ID actuales de Dreame Control.",migration_automations:"{count} automatización(es) usan los ID actuales de Dreame Control o acciones y eventos dreame_vacuum*: el cambio las actualizará.",migration_automations_manual:"{count} automatización(es) hay que revisarlas y cambiarlas a mano (escritas en YAML, o que pasan por el dispositivo Dreame Vacuum o por una acción o un evento dreame_vacuum* que el cambio no puede trasladar):",migration_automations_unreadable:"No se pudieron leer las automatizaciones del robot ({error}): el cambio no podrá corregirlas.",migration_confirm_without_automations:"No se pudieron leer las automatizaciones del robot: las programaciones que usan las entidades renombradas no se corregirán. ¿Cambiar de todos modos?",migration_automations_done:"Automatizaciones actualizadas: {count} ({failed} fallo(s), {manual} para cambiar a mano).",migration_repair_title:"Automatizaciones por corregir",migration_repair_text:"Algunas automatizaciones todavía usan Dreame Vacuum (acciones dreame_vacuum.*) o los ID de entidad de antes del cambio: ya no funcionan.",migration_repair_run:"Corregir las automatizaciones",migration_repair_dismiss:"Ignorar",migration_repair_nothing:"No queda nada por corregir en las automatizaciones.",automation_not_found_yet:"la automatización todavía no aparece en Home Assistant",hist_other:"Otro ({status})",schedule_time_server:"Hora de Home Assistant ({zone}), no la de este dispositivo.",run_advanced_confirm:"¿Ejecutar «{name}» ahora? Se omitirán sus condiciones.",import_versions_failed:"Zonas restauradas, pero no se pudieron importar las versiones guardadas: {error}",export_angled_confirm:"Este mapa tiene zonas inclinadas: el archivo solo guardará su rectángulo recto. ¿Exportar de todos modos?",temp_map_admin_only:"Solo un administrador puede conservar o descartar este nuevo mapa.",migration_unmatched:"{count} entidad(es) de Dreame Vacuum no tienen equivalente y van a desaparecer: las automatizaciones, scripts o paneles que las usan dejarán de funcionar.",migration_show:"Mostrar las entidades",migration_hide:"Ocultar las entidades",migration_run:"Cambiar a Dreame Control",migration_confirm:"¿Eliminar la integración Dreame Vacuum de este robot y ceder sus ID de entidad a Dreame Control? Para volver atrás, tendrías que añadir Dreame Vacuum de nuevo.",migration_done:"Cambio completado: {count} entidades renombradas ({failed} fallo(s)). Ya puedes desinstalar Dreame Vacuum desde HACS / el Marketplace.",robot_name:"Robot aspirador",saved_automation:"Guardada como automatización de Home Assistant.",advanced_automation:"Automatización personalizada: edítala en Home Assistant",open_in_ha:"Abrir en el editor de Home Assistant",schedules_hint_automations:"Las programaciones son automatizaciones de Home Assistant (categoría y etiqueta “Dreame Control”): todas las opciones de automatización, las trazas y la lista de automatizaciones.",presence:"Presencia",presence_any:"Siempre",presence_skip:"Omitir si hay alguien en casa",presence_wait:"Esperar a que la casa esté vacía",wait_up_to:"Esperar como máximo",not_today:"Omitir si ya se ha limpiado hoy",cond_away:"si no hay nadie en casa",cond_wait:"espera a que la casa esté vacía",cond_not_today:"no dos veces al día",schedule_other_map:"otro mapa: solo se ejecuta si está seleccionado",schedule_legacy_floor:"Esta programación no puede iniciarse: se guardó con una versión anterior. Vuelve a guardarla.",schedule_legacy_wait:"Guardada por una versión anterior: se inicia aunque la presencia sea desconocida. Vuelve a guardarla.",schedule_resave:"Volver a guardar",more_options_in_ha:"Más desencadenantes y condiciones: guarda y luego abre la automatización en el editor de Home Assistant.",variant_full:"Completa: mapa y todas las pestañas",variant_compact:"Compacta: mapa y botones principales",variant_map:"Solo mapa",editor_device:"Robot",editor_selector:"Selector de robot",editor_selector_help:"Botones en la parte superior de la tarjeta para cambiar de robot (solo con varios robots). El robot de arriba es el predeterminado.",editor_variant:"Diseño",editor_tabs:"Pestañas",editor_tabs_help:"Vacío = todas las pestañas.",editor_height:"Altura",editor_height_help:"Por ejemplo 600px (vacío = automático).",mode_point:"Punto",point_hint:"Toca el mapa donde debe ir el robot.",point_ready:"Mueve el marcador si hace falta y luego elige.",go_here:"Ir aquí",replace_task_confirm:"Hay una limpieza en curso: ¿sustituirla por esta acción?",clean_spot:"Limpiar alrededor",clean_this_room:"Limpiar esta habitación",add_to_selection:"Añadir a la selección",room_menu_settings:"Ajustes de la habitación",progress_title:"Progreso",progress_remaining:"quedan ≈ {area} m²",hide_room:"Ocultar esta habitación",floor_type:"Suelo",floor_none:"Sin definir",floor_wood:"Madera",floor_tile:"Baldosa",floor_direction:"Dirección de las lamas",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Tipo de habitación",activity:"Actividad",per_week:"Por semana",per_month:"Por mes",last_12_weeks:"últimas 12 semanas",last_12_months:"últimos 12 meses",no_stats:"Todavía no hay estadísticas: Home Assistant las genera con el tiempo.",backup_title:"Copia de seguridad",backup_hint:"Los datos de Dreame Control ya se incluyen en las copias de seguridad de Home Assistant. También puedes exportarlos a un archivo: zonas y paredes, versiones guardadas, programaciones.",export:"Exportar",import:"Importar",export_done:"Archivo exportado ({count} programación(es)).",import_invalid:"Este archivo no es una copia de seguridad de Dreame Control.",category_not_applied:"Programación guardada, pero no se pudo aplicar la categoría «Dreame Control»: {error}",import_other_device:"Esta copia procede de otro robot: solo sus programaciones de limpieza completa se pueden crear para este robot; las zonas, paredes y versiones guardadas no se importan.",import_other_robot_rooms:"{count} programación(es) por habitaciones o zonas del otro robot no se importarán: sus números de habitación y sus zonas no corresponden a este robot.",device_not_found:"Robot no encontrado. Revisa la configuración de la tarjeta.",import_summary:"Copia de seguridad del {date} — {device}",import_zones:"Restaurar zonas y paredes ({count})",import_automations:"Restaurar programaciones ({count})",import_zones_confirm:"¿Sustituir las zonas y paredes del robot por las del archivo? Las actuales se guardan antes en el historial.",import_automations_confirm:"¿Crear o actualizar las programaciones del archivo como automatizaciones de Home Assistant?",import_done:"Restaurado.",import_done_history:"Importado, con {count} versión(es) guardada(s) añadida(s) al historial.",notifications_title:"Notificaciones",notify_targets:"Enviar a:",notify_none:"No hay ningún servicio de notificaciones: instala la aplicación de Home Assistant en tu teléfono.",notify_finished:"Limpieza terminada (con el mapa)",notify_error:"Errores (con botones Reanudar / Base)",notify_consumable:"Consumibles desgastados",todo_list:"Añadir piezas desgastadas a",todo_none:"Ninguna lista",wear_threshold:"Avisar al",assist_title:"Comandos de voz (Assist)",assist_hint:"Los comandos de voz solo funcionan en inglés o francés. Ejemplos: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. En francés: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Cobertura Wi-Fi",wifi_legend:"Verde = excelente, amarillo = media, naranja = débil, rojo = mala, gris = sin alcance.",tool_furniture:"Muebles",tool_curtain:"Cortinas",add_furniture:"Mueble",add_curtain:"Cortina",furniture_type:"Tipo a añadir",experimental_hint:"Experimental: aún no probado en un robot real. Mueve, redimensiona o elimina y luego guarda.",experimental_confirm:"La edición de muebles y cortinas es experimental y aún no se ha probado en un robot real. ¿Enviar de todos modos?",fur_single_bed:"Cama individual",fur_double_bed:"Cama doble",fur_armchair:"Sillón",fur_sofa2:"Sofá de dos plazas",fur_sofa3:"Sofá de tres plazas",fur_dining_table:"Mesa de comedor",fur_coffee_table:"Mesa de centro",fur_toilet:"Inodoro",fur_pet_bed:"Cama para mascota",fur_food_bowl:"Comedero",fur_fridge:"Frigorífico",fur_washing_machine:"Lavadora",fur_tv_cabinet:"Mueble de TV",fur_wardrobe:"Armario",fur_table:"Mesa",hint_two_fingers:"Usa dos dedos para mover el mapa",hint_ctrl_wheel:"Ctrl + rueda para ampliar el mapa",locate_robot:"Localizar el robot (otra pulsación: mapa completo)",lock_map:"Bloquear el mapa",close:"Cerrar",locate_sound:"Localizar (sonido)",editor_name:"Nombre",editor_buttons:"Botones",tile_card_name:"Dreame Control (mosaico)",tile_card_description:"Mosaico compacto con botones; al tocarlo se abre la vista completa.",next_clean:"Próxima limpieza",last_clean:"Última limpieza",none:"Ninguna",all_good:"Mantenimiento: todo bien",block_clean:"Limpieza",block_clean_settings:"Ajustes de limpieza",agenda:"Agenda",live_map:"Mapa en directo",label_value:"{label}: {value}"},it:{title:"Dreame Control",no_device:"Nessun dispositivo Dreame Control configurato.",loading_map:"Caricamento mappa…",view_3d:"Vista 3D",map_native:"Mappa nativa (immagine dell'integrazione del robot)",map_tools:"Strumenti della mappa",loading:"Caricamento…",update_available:"Dreame Control è stato aggiornato.",reload:"Ricarica",backup_failed_confirm:"Il robot non è riuscito a salvare la mappa ({error}). Applicare comunque la modifica, senza backup?",empty_map:"Nessuna mappa ancora disponibile.",map_error:"Impossibile caricare la mappa.",map_stale:"Mappa non aggiornata: nuovo tentativo in corso",mode_all:"Pulizia completa",mode_rooms:"Stanze",mode_zone:"Zona",add_zone:"Aggiungi zona",clean_zones:"Pulisci {count} zona/e",zone_hint:"Aggiungi una zona, poi spostala e ridimensionala sulla mappa",passes:"Passaggi",start:"Avvia",resume:"Riprendi",pause:"Pausa",stop:"Ferma",dock:"Base",clean_rooms:"Pulisci {count} stanza/e",select_rooms:"Tocca le stanze sulla mappa",suction:"Aspirazione",battery:"Batteria",area:"Superficie",duration:"Durata",device:"Dispositivo",card_name:"Dreame Control",card_description:"Mappa in tempo reale e controllo completo di un robot aspirapolvere Dreame.",section_clean:"Pulizia",section_edit:"Mappa",section_schedules:"Programmi",error_prefix:"Errore: {error}",error_running:"Non disponibile durante una pulizia.",error_already_running:"Il passaggio è già in corso.",import_zones_no_map:"Questo backup non indica su quale mappa sono state disegnate le zone: ripristinarle comunque sulla mappa attuale?",import_done_skipped:"Importato. {count} programmazione/i saltata/e (già presenti, modificate in Home Assistant, o stanze/zone di un altro robot).",angled_zones_confirm:"Questa mappa contiene zone inclinate: il robot accetta solo zone dritte da Home Assistant, il salvataggio le raddrizzerà. Continuare?",restore_discard_confirm:"Ripristinare questa versione annulla le modifiche non salvate. Continuare?",hours_short:"{count} h",unit_hours:"h",schedule_run_other_map:"Questa programmazione pulisce stanze di un'altra mappa: seleziona prima quella mappa sul robot.",admin_only_schedules:"Solo un amministratore può creare o modificare le programmazioni.",schedule_time:"Ora di avvio",schedule_locked_other_map:"Stanze e zone di questa programmazione appartengono a un'altra mappa: qui si possono modificare solo ora, giorni e opzioni.",remote_failed:"Il robot non risponde al telecomando: {error}",remote_label:"Telecomando: tieni premuto e trascina il pulsante, oppure usa le frecce della tastiera",error_offline:"Il robot è offline.",error_busy:"È già in corso un'altra modifica della mappa, riprova tra un momento.",error_refused:"Il robot ha rifiutato la modifica.",unsaved_confirm:"Ci sono modifiche non salvate. Uscire comunque da questa scheda?",edit_map_changed:"La mappa è cambiata durante la modifica: le modifiche non salvate sono state annullate.",error_other_map:"La mappa è cambiata durante la modifica: controllala e riprova.",floor_not_selected:"Il piano mostrato non è quello selezionato sul robot: selezionalo prima sul robot.",error_other_floor:"Questa versione appartiene a un altro piano: seleziona prima quel piano sul robot.",error_recovery_gone:"Il robot ha sostituito questa versione con il nuovo backup: scegline un'altra.",error_recovery_changed:"L'elenco delle versioni del robot è cambiato da quando è stato mostrato: controlla l'elenco, poi riprova.",error_not_found:"Non trovato (robot, mappa o versione)",error_map_unavailable:"La mappa del robot non è ancora caricata: riprova tra un momento",error_invalid_format:"Richiesta incompleta o non valida",error_failed:"L'azione non è riuscita",error_partial:"La modifica è stata applicata solo in parte",error_backup_failed:"Il robot non è riuscito a salvare la sua mappa",admin_only:"Solo un amministratore può modificare questa impostazione.",admin_only_settings:"Notifiche, backup e passaggio da Dreame Vacuum sono riservati agli amministratori.",restore_without_backup_confirm:"Il backup della mappa prima del ripristino non è riuscito ({error}). Ripristinare comunque, senza backup?",migration_resume:"Il passaggio da Dreame Vacuum è stato interrotto. Completarlo ora ({count} entità da rinominare)?",hist_shortcut:"Scorciatoia",hist_summon_clean:"Pulizia su richiesta",import_zones_other_robot:"Zone e muri provengono da un altro robot: non possono essere importati qui.",import_zones_other_map:"Zone e muri sono stati disegnati su un'altra mappa: seleziona prima quella mappa.",import_partial:"Importazione interrotta dopo {done} programmazione/i su {total}: {error}",import_skipped:"{count} programmazione/i del file illeggibile/i, verrà/verranno ignorata/e.",saved:"Salvato. La mappa si aggiorna entro pochi secondi.",saved_unconfirmed:"Inviato. Il robot non l'ha ancora confermato: la mappa lo mostrerà non appena lo avrà applicato.",saved_partial:"Zone e muri salvati, ma non tutto il resto: {error}",restored:"Ripristinato. La mappa si aggiorna entro pochi secondi.",room_sent:"Inviato al robot. La mappa si aggiorna entro pochi secondi.",tool_no_go:"Vietate",tool_no_mop:"No lavaggio",tool_wall:"Muri",tool_rooms:"Stanze",add_no_go:"Zona vietata",add_no_mop:"Zona senza lavaggio",add_wall:"Muro virtuale",restrictions_count:"{count} sulla mappa",save:"Salva",discard:"Annulla modifiche",history:"Cronologia",history_title:"Versioni precedenti (salvate prima di ogni modifica)",history_counts:"{no_go} vietate · {no_mop} senza lavaggio · {walls} muri",history_empty:"Nessuna versione precedente.",restore:"Ripristina",rooms_hint:"Tocca una stanza per rinominarla o dividerla, due stanze adiacenti per unirle.",rename:"Rinomina",split:"Dividi",merge:"Unisci",split_hint:"Posiziona la linea tratteggiata attraverso la stanza, nel punto in cui va divisa.",merge_hint:"Unire {rooms} in un'unica stanza?",apply:"Applica",cancel:"Annulla",rooms_safety:"Il robot conserva copie precedenti della mappa (mappe di ripristino) per annullare una modifica.",every_day:"Ogni giorno",zones_count:"{count} zona/e",run_now:"Esegui ora",edit:"Modifica",delete:"Elimina",no_schedule:"Nessuna programmazione.",new_schedule:"Nuova programmazione",schedule_name:"Nome (facoltativo)",what:"Cosa",rooms_selected:"{count} stanza/e selezionata/e sulla mappa",unchanged:"Invariato",delete_schedule_confirm:"Eliminare questa programmazione?",schedule_started:"Programmazione avviata.",schedule_started_wait:"Programmazione avviata: attende che la casa sia vuota (fino a {hours} h) prima di pulire.",section_settings:"Impostazioni",section_maintenance:"Manutenzione",section_history:"Cronologia",back_to_live:"Live",group_dnd:"Non disturbare",group_station:"Stazione",group_carpet:"Tappeti",group_cleaning:"Pulizia",group_sound:"Suono",group_map:"Mappa",group_security:"Sicurezza e luci",group_other:"Altro",confirm_action:"Eseguire “{action}”?",consumables:"Materiali di consumo",hours_left:"{hours} h rimanenti",reset:"Azzera",confirm_reset:"Azzerare “{name}” dopo averlo sostituito?",statistics:"Statistiche",total_area:"Superficie totale",total_time:"Tempo totale",total_count:"Pulizie",first_clean:"Prima pulizia",history_none:"Nessuna pulizia registrata.",history_tap:"Tocca una pulizia per vederne la mappa e il percorso.",hist_cleaning:"Completa",hist_room_cleaning:"Stanze",hist_zone_cleaning:"Zona",hist_spot_cleaning:"Spot",hist_fast_mapping:"Mappatura",hist_cruising:"Pattuglia",completed:"Completata",interrupted:"Interrotta",room_settings:"Impostazioni stanza",room_settings_off:"Attiva le impostazioni personalizzate per stanza per scegliere aspirazione e passaggi di ogni stanza.",tool_maps:"Mappe",map_n:"Mappa {n}",map_active:"Mappa attiva",use_map:"Usa",delete_map_confirm:"Eliminare la mappa “{name}”? L'operazione è irreversibile: stanze, zone, muri e versioni di ripristino andranno persi.",delete_map_confirm_schedules:"Eliminare la mappa “{name}”? L'operazione è irreversibile: stanze, zone, muri e versioni di ripristino andranno persi. {count} programmazione/i di stanze o zone di questa mappa non partiranno mai più: eliminale o modificale dopo.",recovery_title:"Versioni precedenti conservate dal robot — {name}",recovery_edited:"Dopo una modifica",recovery_backup:"Backup",recovery_original:"Originale",preview:"Anteprima",restore_map_confirm:"Sostituire la mappa attuale con questa versione? Tornano le zone, i muri e le stanze di quella versione.",map_restored:"Mappa ripristinata. Si aggiorna entro pochi secondi.",maps_running:"Le azioni sulle mappe non sono disponibili mentre il robot pulisce.",fast_mapping:"Nuova mappatura rapida",fast_mapping_confirm:"Avviare una mappatura rapida? Il robot esplora la casa per creare una nuova mappa. Senza mappe multipiano, la nuova mappa SOSTITUIRÀ quella attuale (stanze, zone, muri) se decidi di tenerla: l'operazione è irreversibile e le versioni di ripristino della vecchia mappa andranno perse.",fast_mapping_started:"Mappatura rapida avviata.",shortcuts:"Scorciatoie",remote_control:"Telecomando",remote_hint:"Tieni premuto e trascina il pulsante: su/giù per avanzare/indietreggiare, sinistra/destra per girare. Rilascia per fermarlo. Il robot non invia la sua posizione durante la guida manuale: la mappa si aggiorna alla pulizia successiva.",no_photo:"Nessuna foto per questo ostacolo.",obstacle_ignore:"Ignora questo ostacolo",obstacle_unignore:"Non ignorarlo più",obstacle_ignored_auto:"Ignorato automaticamente dal robot",carpets_title:"Tappeti",carpet_n:"Tappeto {n}",carpet_detected:"rilevato",carpet_type_label:"Tipo",carpet_cleaning_label:"Pulizia",carpet_type_5:"Pelo medio",carpet_type_6:"Pelo corto",carpet_type_7:"Tappeto",carpet_type_8:"Tappetino sottile",carpet_cleaning_0:"Predefinito",carpet_cleaning_1:"Evitare",carpet_cleaning_2:"Adattare",carpet_cleaning_3:"Rimuovere il panno",carpet_cleaning_4:"Adattare senza percorso",carpet_cleaning_5:"Aspirare e lavare",carpet_cleaning_6:"Ignorare",shortcut_rename_prompt:"Nuovo nome per «{name}»:",shortcut_delete_confirm:"Eliminare la scorciatoia «{name}»?",full_mapping:"Nuova mappa (mappatura completa)",full_mapping_confirm:"Avviare una mappatura completa? Il robot pulisce tutta la casa per creare una nuova mappa. Senza mappe multipiano, la nuova mappa SOSTITUIRÀ quella attuale (stanze, zone, muri) quando la conservi: l'operazione è irreversibile e le versioni di ripristino della vecchia mappa andranno perse.",full_mapping_started:"Mappatura completa avviata.",router_here:"Il router Wi-Fi è qui",settings_search:"Cerca un'impostazione",settings_no_match:"Nessuna impostazione corrisponde a «{text}».",obstacle_label:"Ostacolo rilevato",tool_carpet:"Tappeti",tool_threshold:"Soglie",add_carpet:"Tappeto",add_threshold:"Soglia",obs_scale:"Bilancia",obs_thread:"Filo",obs_wire:"Cavo",obs_toy:"Giocattolo",obs_shoes:"Scarpe",obs_sock:"Calzino",obs_pet_waste:"Escrementi di animali",obs_trash_can:"Pattumiera",obs_fabric:"Tessuto",obs_power_strip:"Multipresa",obs_stain:"Macchia liquida",obs_pet:"Animale",obs_food_bowl:"Ciotola",obs_pet_bed:"Cuccia",obs_other:"Ostacolo",how_to_fix:"Come risolvere",clear_warning:"Cancella",recovery_auto:"Copia automatica",temp_map_title:"Nuova mappa creata",temp_map_text:"La mappatura è terminata. Il robot attende la tua scelta: tenere questa nuova mappa (mostrata sotto) o tornare a quella precedente.",temp_map_keep:"Tieni la nuova mappa",temp_map_discard:"Torna alla mappa precedente",temp_map_keep_confirm:"Tenere la nuova mappa? Sostituisce definitivamente quella precedente (stanze, nomi, zone e muri vanno reimpostati).",temp_map_discard_confirm:"Scartare la nuova mappa e tornare a quella precedente?",migration_title:"Sostituisci Dreame Vacuum",migration_text:"“{source}” controlla ancora questo robot. Il passaggio lo rimuove e assegna a Dreame Control i suoi {count} ID entità che hanno un equivalente (con nomi, icone, aree ed etichette): stati, attributi e servizi di queste entità restano disponibili con lo stesso ID (non gli eventi dreame_vacuum_*). Le entità senza equivalente scompaiono con lui. Il passaggio aggiorna anche le automazioni del robot che usano gli ID attuali di Dreame Control, azioni dreame_vacuum.* (sostituite da dreame_control.*) o eventi dreame_vacuum_* di questo robot (sostituiti da dreame_control_*). Da modificare a mano: le automazioni che passano dal dispositivo Dreame Vacuum (trigger, condizioni o azioni di dispositivo), quelle scritte in YAML, e script e plance che usano queste azioni, questi eventi o gli ID attuali di Dreame Control.",migration_automations:"{count} automazione/i usano gli ID attuali di Dreame Control o azioni ed eventi dreame_vacuum*: il passaggio le aggiornerà.",migration_automations_manual:"{count} automazione/i vanno verificate e modificate a mano (scritte in YAML, o che passano dal dispositivo Dreame Vacuum o da un'azione o un evento dreame_vacuum* che il passaggio non può riprendere):",migration_automations_unreadable:"Impossibile leggere le automazioni del robot ({error}): il passaggio non potrà correggerle.",migration_confirm_without_automations:"Impossibile leggere le automazioni del robot: le programmazioni che usano le entità rinominate non verranno corrette. Passare comunque?",migration_automations_done:"Automazioni aggiornate: {count} ({failed} errore/i, {manual} da modificare a mano).",migration_repair_title:"Automazioni da correggere",migration_repair_text:"Alcune automazioni usano ancora Dreame Vacuum (azioni dreame_vacuum.*) o gli ID entità precedenti al passaggio: non funzionano più.",migration_repair_run:"Correggi le automazioni",migration_repair_dismiss:"Ignora",migration_repair_nothing:"Nelle automazioni non c'è più nulla da correggere.",automation_not_found_yet:"l'automazione non è ancora comparsa in Home Assistant",hist_other:"Altro ({status})",schedule_time_server:"Ora di Home Assistant ({zone}), non quella di questo dispositivo.",run_advanced_confirm:"Avviare «{name}» ora? Le sue condizioni verranno ignorate.",import_versions_failed:"Zone ripristinate, ma non è stato possibile importare le versioni salvate: {error}",export_angled_confirm:"Questa mappa ha zone inclinate: il file conserverà solo il loro rettangolo dritto. Esportare comunque?",temp_map_admin_only:"Solo un amministratore può tenere o scartare questa nuova mappa.",migration_unmatched:"{count} entità di Dreame Vacuum non hanno un equivalente e scompariranno: automazioni, script o plance che le usano smetteranno di funzionare.",migration_show:"Mostra le entità",migration_hide:"Nascondi le entità",migration_run:"Passa a Dreame Control",migration_confirm:"Rimuovere l'integrazione Dreame Vacuum per questo robot e assegnare i suoi ID entità a Dreame Control? Per tornare indietro dovresti aggiungere di nuovo Dreame Vacuum.",migration_done:"Passaggio completato: {count} entità rinominate ({failed} errore/i). Ora puoi disinstallare Dreame Vacuum da HACS / dal Marketplace.",robot_name:"Robot aspirapolvere",saved_automation:"Salvata come automazione di Home Assistant.",advanced_automation:"Automazione personalizzata: modificala in Home Assistant",open_in_ha:"Apri nell'editor di Home Assistant",schedules_hint_automations:"Le programmazioni sono automazioni di Home Assistant (categoria ed etichetta “Dreame Control”): tutte le opzioni delle automazioni, le tracce e l'elenco delle automazioni.",presence:"Presenza",presence_any:"Sempre",presence_skip:"Salta se c'è qualcuno in casa",presence_wait:"Attendi che la casa sia vuota",wait_up_to:"Attendi al massimo",not_today:"Salta se già pulito oggi",cond_away:"se non c'è nessuno in casa",cond_wait:"attende che la casa sia vuota",cond_not_today:"non due volte al giorno",schedule_other_map:"altra mappa: parte solo se è selezionata",schedule_legacy_floor:"Questa programmazione non può partire: è stata salvata con una versione precedente. Salvala di nuovo.",schedule_legacy_wait:"Salvata da una versione precedente: parte anche se la presenza è sconosciuta. Salvala di nuovo.",schedule_resave:"Salva di nuovo",more_options_in_ha:"Altri attivatori e condizioni: salva, poi apri l'automazione nell'editor di Home Assistant.",variant_full:"Completa: mappa e tutte le schede",variant_compact:"Compatta: mappa e pulsanti principali",variant_map:"Solo mappa",editor_device:"Robot",editor_selector:"Selettore del robot",editor_selector_help:"Pulsanti in alto nella scheda per cambiare robot (solo con più robot). Il robot sopra è quello predefinito.",editor_variant:"Layout",editor_tabs:"Schede",editor_tabs_help:"Vuoto = tutte le schede.",editor_height:"Altezza",editor_height_help:"Ad esempio 600px (vuoto = automatica).",mode_point:"Punto",point_hint:"Tocca la mappa dove deve andare il robot.",point_ready:"Sposta l'indicatore se necessario, poi scegli.",go_here:"Vai qui",replace_task_confirm:"È in corso una pulizia: sostituirla con questa azione?",clean_spot:"Pulisci intorno",clean_this_room:"Pulisci questa stanza",add_to_selection:"Aggiungi alla selezione",room_menu_settings:"Impostazioni della stanza",progress_title:"Avanzamento",progress_remaining:"restano ≈ {area} m²",hide_room:"Nascondi questa stanza",floor_type:"Pavimento",floor_none:"Non impostato",floor_wood:"Legno",floor_tile:"Piastrelle",floor_direction:"Direzione delle doghe",floor_horizontal:"Orizzontale",floor_vertical:"Verticale",room_type:"Tipo di stanza",activity:"Attività",per_week:"Per settimana",per_month:"Per mese",last_12_weeks:"ultime 12 settimane",last_12_months:"ultimi 12 mesi",no_stats:"Ancora nessuna statistica: Home Assistant le raccoglie nel tempo.",backup_title:"Backup",backup_hint:"I dati di Dreame Control sono già inclusi nei backup di Home Assistant. Puoi anche esportarli in un file: zone e muri, versioni salvate, programmazioni.",export:"Esporta",import:"Importa",export_done:"File esportato ({count} programmazione/i).",import_invalid:"Questo file non è un backup di Dreame Control.",category_not_applied:"Programmazione salvata, ma non è stato possibile applicare la categoria «Dreame Control»: {error}",import_other_device:"Questo backup proviene da un altro robot: solo le sue programmazioni di pulizia completa possono essere create per questo robot; zone, muri e versioni salvate non vengono importati.",import_other_robot_rooms:"{count} programmazione/i per stanze o zone dell'altro robot non verranno importate: i suoi numeri di stanza e le sue zone non corrispondono a questo robot.",device_not_found:"Robot non trovato. Controlla le impostazioni della scheda.",import_summary:"Backup del {date} — {device}",import_zones:"Ripristina zone e muri ({count})",import_automations:"Ripristina programmazioni ({count})",import_zones_confirm:"Sostituire le zone e i muri del robot con quelli del file? Quelli attuali vengono prima salvati nella cronologia.",import_automations_confirm:"Creare o aggiornare le programmazioni del file come automazioni di Home Assistant?",import_done:"Ripristinato.",import_done_history:"Importato, con {count} versione/i salvata/e aggiunta/e alla cronologia.",notifications_title:"Notifiche",notify_targets:"Invia a:",notify_none:"Nessun servizio di notifica: installa l'app Home Assistant sul telefono.",notify_finished:"Pulizia terminata (con la mappa)",notify_error:"Errori (con pulsanti Riprendi / Base)",notify_consumable:"Materiali di consumo usurati",todo_list:"Aggiungi i pezzi usurati a",todo_none:"Nessuna lista",wear_threshold:"Avvisa a",assist_title:"Comandi vocali (Assist)",assist_hint:"Esempi in inglese: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In francese: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Copertura Wi-Fi",wifi_legend:"Verde = ottima, giallo = media, arancione = debole, rosso = scarsa, grigio = non raggiunta.",tool_furniture:"Mobili",tool_curtain:"Tende",add_furniture:"Mobile",add_curtain:"Tenda",furniture_type:"Tipo da aggiungere",experimental_hint:"Sperimentale: non ancora testato su un robot reale. Sposta, ridimensiona o elimina, poi salva.",experimental_confirm:"La modifica di mobili e tende è sperimentale e non ancora testata su un robot reale. Inviare comunque?",fur_single_bed:"Letto singolo",fur_double_bed:"Letto matrimoniale",fur_armchair:"Poltrona",fur_sofa2:"Divano a due posti",fur_sofa3:"Divano a tre posti",fur_dining_table:"Tavolo da pranzo",fur_coffee_table:"Tavolino",fur_toilet:"WC",fur_pet_bed:"Cuccia",fur_food_bowl:"Ciotola",fur_fridge:"Frigorifero",fur_washing_machine:"Lavatrice",fur_tv_cabinet:"Mobile TV",fur_wardrobe:"Armadio",fur_table:"Tavolo",hint_two_fingers:"Usa due dita per spostare la mappa",hint_ctrl_wheel:"Ctrl + rotella per ingrandire la mappa",locate_robot:"Trova il robot (di nuovo: mappa intera)",lock_map:"Blocca la mappa",close:"Chiudi",locate_sound:"Localizza (suono)",editor_name:"Nome",editor_buttons:"Pulsanti",tile_card_name:"Dreame Control (riquadro)",tile_card_description:"Riquadro compatto con pulsanti; toccalo per aprire la vista completa.",next_clean:"Prossima pulizia",last_clean:"Ultima pulizia",none:"Nessuna",all_good:"Manutenzione: tutto ok",block_clean:"Pulizia",block_clean_settings:"Impostazioni di pulizia",agenda:"Agenda",live_map:"Mappa in tempo reale",label_value:"{label}: {value}"},nl:{title:"Dreame Control",no_device:"Geen Dreame Control-apparaat geconfigureerd.",loading_map:"Kaart laden…",view_3d:"3D-weergave",map_native:"Eigen kaart (afbeelding van de robotintegratie)",map_tools:"Kaarthulpmiddelen",loading:"Laden…",update_available:"Dreame Control is bijgewerkt.",reload:"Herladen",backup_failed_confirm:"De robot kon zijn kaart niet back-uppen ({error}). Wijziging toch toepassen, zonder back-up?",empty_map:"Nog geen kaart beschikbaar.",map_error:"Kan de kaart niet laden.",map_stale:"Kaart niet bijgewerkt: nieuwe poging bezig",mode_all:"Volledig reinigen",mode_rooms:"Ruimtes",mode_zone:"Zone",add_zone:"Zone toevoegen",clean_zones:"{count} zone(s) reinigen",zone_hint:"Voeg een zone toe en verplaats en schaal deze daarna op de kaart",passes:"Rondes",start:"Starten",resume:"Hervatten",pause:"Pauzeren",stop:"Stoppen",dock:"Laadstation",clean_rooms:"{count} ruimte(s) reinigen",select_rooms:"Tik op ruimtes op de kaart",suction:"Zuigkracht",battery:"Batterij",area:"Oppervlakte",duration:"Tijd",device:"Apparaat",card_name:"Dreame Control",card_description:"Live kaart en volledige bediening van een Dreame-robotstofzuiger.",section_clean:"Reinigen",section_edit:"Kaart",section_schedules:"Planningen",error_prefix:"Fout: {error}",error_running:"Niet beschikbaar tijdens het schoonmaken.",error_already_running:"De overstap is al bezig.",import_zones_no_map:"Deze back-up vermeldt niet op welke kaart de zones zijn getekend: toch herstellen op de huidige kaart?",import_done_skipped:"Geïmporteerd. {count} planning(en) overgeslagen (al aanwezig, bewerkt in Home Assistant, of kamers/zones van een andere robot).",angled_zones_confirm:"Deze kaart heeft schuine zones: de robot accepteert vanuit Home Assistant alleen rechte zones, opslaan maakt ze recht. Doorgaan?",restore_discard_confirm:"Deze versie herstellen verwijdert je niet-opgeslagen wijzigingen. Doorgaan?",hours_short:"{count} u",unit_hours:"u",schedule_run_other_map:"Deze planning reinigt kamers van een andere kaart: selecteer eerst die kaart op de robot.",admin_only_schedules:"Alleen een beheerder kan planningen maken of bewerken.",schedule_time:"Starttijd",schedule_locked_other_map:"Kamers en zones van deze planning horen bij een andere kaart: hier zijn alleen tijd, dagen en opties te wijzigen.",remote_failed:"De robot reageert niet op de afstandsbediening: {error}",remote_label:"Afstandsbediening: houd de knop vast en sleep, of gebruik de pijltjestoetsen",error_offline:"De robot is offline.",error_busy:"Er loopt al een andere kaartwijziging, probeer het zo opnieuw.",error_refused:"De robot heeft de wijziging geweigerd.",unsaved_confirm:"Er zijn niet-opgeslagen wijzigingen. Dit tabblad toch verlaten?",edit_map_changed:"De kaart is tijdens het bewerken gewijzigd: je niet-opgeslagen wijzigingen zijn verworpen.",error_other_map:"De kaart is tijdens het bewerken gewijzigd: controleer haar en probeer het opnieuw.",floor_not_selected:"De getoonde verdieping is niet de verdieping die op de robot is geselecteerd: selecteer die eerst op de robot.",error_other_floor:"Deze versie hoort bij een andere verdieping: selecteer eerst die verdieping op de robot.",error_recovery_gone:"De robot heeft deze versie vervangen door de nieuwe back-up: kies een andere.",error_recovery_changed:"De lijst met versies van de robot is gewijzigd sinds deze werd getoond: controleer de lijst en probeer het opnieuw.",error_not_found:"Niet gevonden (robot, kaart of versie)",error_map_unavailable:"De kaart van de robot is nog niet geladen: probeer het zo opnieuw",error_invalid_format:"Onvolledig of ongeldig verzoek",error_failed:"De actie is mislukt",error_partial:"De wijziging is maar gedeeltelijk toegepast",error_backup_failed:"De robot kon zijn kaart niet back-uppen",admin_only:"Alleen een beheerder kan dit wijzigen.",admin_only_settings:"Meldingen, back-ups en de overstap van Dreame Vacuum zijn voorbehouden aan beheerders.",restore_without_backup_confirm:"De back-up van de kaart vóór het herstellen is mislukt ({error}). Toch herstellen, zonder back-up?",migration_resume:"De overstap van Dreame Vacuum is onderbroken. Nu afronden ({count} entiteiten te hernoemen)?",hist_shortcut:"Snelkoppeling",hist_summon_clean:"Reiniging op afroep",import_zones_other_robot:"Zones en muren komen van een andere robot: ze kunnen hier niet worden geïmporteerd.",import_zones_other_map:"Zones en muren zijn op een andere kaart getekend: selecteer eerst die kaart.",import_partial:"Import gestopt na {done} van {total} schema('s): {error}",import_skipped:"{count} schema('s) uit het bestand onleesbaar, worden overgeslagen.",saved:"Opgeslagen. De kaart wordt binnen enkele seconden bijgewerkt.",saved_unconfirmed:"Verzonden. De robot heeft het nog niet bevestigd: de kaart toont het zodra hij het heeft verwerkt.",saved_partial:"Zones en muren opgeslagen, maar niet al het andere: {error}",restored:"Hersteld. De kaart wordt binnen enkele seconden bijgewerkt.",room_sent:"Naar de robot verzonden. De kaart wordt binnen enkele seconden bijgewerkt.",tool_no_go:"Verboden",tool_no_mop:"Niet dweilen",tool_wall:"Muren",tool_rooms:"Ruimtes",add_no_go:"Verboden zone",add_no_mop:"Niet-dweilen-zone",add_wall:"Virtuele muur",restrictions_count:"{count} op de kaart",save:"Opslaan",discard:"Wijzigingen negeren",history:"Geschiedenis",history_title:"Vorige versies (opgeslagen vóór elke wijziging)",history_counts:"{no_go} verboden · {no_mop} niet dweilen · {walls} muren",history_empty:"Nog geen vorige versie.",restore:"Herstellen",rooms_hint:"Tik op één ruimte om deze te hernoemen of te splitsen, op twee aangrenzende ruimtes om ze samen te voegen.",rename:"Hernoemen",split:"Splitsen",merge:"Samenvoegen",split_hint:"Plaats de stippellijn over de ruimte, op de plek waar deze gesplitst moet worden.",merge_hint:"{rooms} samenvoegen tot één ruimte?",apply:"Toepassen",cancel:"Annuleren",rooms_safety:"De robot bewaart eerdere kopieën van zijn kaart (herstelkaarten) om een wijziging ongedaan te maken.",every_day:"Elke dag",zones_count:"{count} zone(s)",run_now:"Nu uitvoeren",edit:"Bewerken",delete:"Verwijderen",no_schedule:"Nog geen planning.",new_schedule:"Nieuwe planning",schedule_name:"Naam (optioneel)",what:"Wat",rooms_selected:"{count} ruimte(s) geselecteerd op de kaart",unchanged:"Ongewijzigd",delete_schedule_confirm:"Deze planning verwijderen?",schedule_started:"Planning gestart.",schedule_started_wait:"Planning gestart: hij wacht tot er niemand thuis is (tot {hours} u) voordat hij schoonmaakt.",section_settings:"Instellingen",section_maintenance:"Onderhoud",section_history:"Geschiedenis",back_to_live:"Live",group_dnd:"Niet storen",group_station:"Station",group_carpet:"Tapijten",group_cleaning:"Reinigen",group_sound:"Geluid",group_map:"Kaart",group_security:"Beveiliging en lampjes",group_other:"Overig",confirm_action:"“{action}” uitvoeren?",consumables:"Verbruiksartikelen",hours_left:"Nog {hours} u",reset:"Resetten",confirm_reset:"“{name}” resetten na vervanging?",statistics:"Statistieken",total_area:"Totale oppervlakte",total_time:"Totale tijd",total_count:"Reinigingen",first_clean:"Eerste reiniging",history_none:"Nog geen reiniging geregistreerd.",history_tap:"Tik op een reiniging om de kaart en de route te zien.",hist_cleaning:"Volledig",hist_room_cleaning:"Ruimtes",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Plek",hist_fast_mapping:"Kaart maken",hist_cruising:"Patrouille",completed:"Voltooid",interrupted:"Onderbroken",room_settings:"Ruimte-instellingen",room_settings_off:"Schakel aangepaste ruimte-instellingen in om zuigkracht en rondes per ruimte in te stellen.",tool_maps:"Kaarten",map_n:"Kaart {n}",map_active:"Actieve kaart",use_map:"Gebruiken",delete_map_confirm:"De kaart “{name}” verwijderen? Dit kan niet ongedaan worden gemaakt: ruimtes, zones, muren en herstelversies gaan verloren.",delete_map_confirm_schedules:"De kaart “{name}” verwijderen? Dit kan niet ongedaan worden gemaakt: ruimtes, zones, muren en herstelversies gaan verloren. {count} planning(en) voor ruimtes of zones van deze kaart starten nooit meer: verwijder of wijzig ze daarna.",recovery_title:"Vorige versies bewaard door de robot — {name}",recovery_edited:"Na een bewerking",recovery_backup:"Back-up",recovery_original:"Origineel",preview:"Voorbeeld",restore_map_confirm:"De huidige kaart vervangen door deze versie? Zones, muren en ruimtes van die versie komen terug.",map_restored:"Kaart hersteld. Deze wordt binnen enkele seconden bijgewerkt.",maps_running:"Kaartacties zijn niet beschikbaar terwijl de robot reinigt.",fast_mapping:"Snel nieuwe kaart maken",fast_mapping_confirm:"Snel een nieuwe kaart maken? De robot verkent de woning om een nieuwe kaart op te bouwen. Zonder kaarten voor meerdere verdiepingen VERVANGT de nieuwe kaart de huidige (ruimtes, zones, muren) zodra je deze behoudt: dit kan niet ongedaan worden gemaakt en de herstelversies van de oude kaart gaan verloren.",fast_mapping_started:"Snelle kaartopbouw gestart.",shortcuts:"Snelkoppelingen",remote_control:"Afstandsbediening",remote_hint:"Houd de knop vast en sleep: omhoog/omlaag om te rijden, links/rechts om te draaien. Laat los om te stoppen. De robot meldt zijn positie niet tijdens handmatige besturing: de kaart wordt bij de volgende reiniging weer bijgewerkt.",no_photo:"Geen foto van dit obstakel.",obstacle_ignore:"Dit obstakel negeren",obstacle_unignore:"Niet meer negeren",obstacle_ignored_auto:"Automatisch genegeerd door de robot",carpets_title:"Tapijten",carpet_n:"Tapijt {n}",carpet_detected:"gedetecteerd",carpet_type_label:"Type",carpet_cleaning_label:"Reiniging",carpet_type_5:"Middellange pool",carpet_type_6:"Korte pool",carpet_type_7:"Tapijt",carpet_type_8:"Dunne vloermat",carpet_cleaning_0:"Standaard",carpet_cleaning_1:"Vermijden",carpet_cleaning_2:"Aanpassen",carpet_cleaning_3:"Dweil verwijderen",carpet_cleaning_4:"Aanpassen zonder route",carpet_cleaning_5:"Zuigen en dweilen",carpet_cleaning_6:"Negeren",shortcut_rename_prompt:"Nieuwe naam voor ‘{name}’:",shortcut_delete_confirm:"Snelkoppeling ‘{name}’ verwijderen?",full_mapping:"Nieuwe kaart (volledige kartering)",full_mapping_confirm:"Volledige kartering starten? De robot reinigt het hele huis om een nieuwe kaart te maken. Zonder kaarten voor meerdere verdiepingen VERVANGT de nieuwe kaart de huidige (kamers, zones, muren) zodra je hem bewaart: dit kan niet ongedaan worden gemaakt en de herstelversies van de oude kaart gaan verloren.",full_mapping_started:"Volledige kartering gestart.",router_here:"De wifi-router staat hier",settings_search:"Instellingen zoeken",settings_no_match:"Geen instelling komt overeen met ‘{text}’.",obstacle_label:"Gedetecteerd obstakel",tool_carpet:"Tapijten",tool_threshold:"Drempels",add_carpet:"Tapijt",add_threshold:"Drempel",obs_scale:"Weegschaal",obs_thread:"Draad",obs_wire:"Kabel",obs_toy:"Speelgoed",obs_shoes:"Schoenen",obs_sock:"Sok",obs_pet_waste:"Uitwerpselen huisdier",obs_trash_can:"Prullenbak",obs_fabric:"Textiel",obs_power_strip:"Stekkerdoos",obs_stain:"Vloeistofvlek",obs_pet:"Huisdier",obs_food_bowl:"Voerbak",obs_pet_bed:"Huisdiermand",obs_other:"Obstakel",how_to_fix:"Zo los je het op",clear_warning:"Wissen",recovery_auto:"Automatische kopie",temp_map_title:"Nieuwe kaart gemaakt",temp_map_text:"De kaart is klaar. De robot wacht op je keuze: deze nieuwe kaart behouden (hieronder weergegeven) of teruggaan naar de vorige.",temp_map_keep:"Nieuwe kaart behouden",temp_map_discard:"Terug naar de vorige kaart",temp_map_keep_confirm:"De nieuwe kaart behouden? Deze vervangt de vorige kaart definitief (ruimtes, namen, zones en muren moeten opnieuw worden ingesteld).",temp_map_discard_confirm:"De nieuwe kaart verwijderen en teruggaan naar de vorige?",migration_title:"Dreame Vacuum vervangen",migration_text:"“{source}” bestuurt deze robot nog. Bij het overschakelen wordt deze verwijderd en gaan de {count} entiteit-ID's met een tegenhanger (met namen, pictogrammen, ruimtes en labels) naar Dreame Control: de statussen, attributen en services van deze entiteiten blijven onder dezelfde ID beschikbaar (niet de gebeurtenissen dreame_vacuum_*). Entiteiten zonder tegenhanger verdwijnen ermee. Het overschakelen werkt ook de automatiseringen van de robot bij die de huidige Dreame Control-ID's, acties dreame_vacuum.* (vervangen door dreame_control.*) of gebeurtenissen dreame_vacuum_* van deze robot (vervangen door dreame_control_*) gebruiken. Met de hand aan te passen: automatiseringen die via het apparaat Dreame Vacuum lopen (apparaattriggers, -voorwaarden of -acties), in YAML geschreven automatiseringen, en scripts en dashboards die deze acties, deze gebeurtenissen of de huidige Dreame Control-ID's gebruiken.",migration_automations:"{count} automatisering(en) gebruiken de huidige Dreame Control-ID's of acties en gebeurtenissen dreame_vacuum*: het overschakelen werkt ze bij.",migration_automations_manual:"{count} automatisering(en) moet je controleren en met de hand aanpassen (in YAML geschreven, of via het apparaat Dreame Vacuum of via een actie of gebeurtenis dreame_vacuum* die het overschakelen niet kan overnemen):",migration_automations_unreadable:"De automatiseringen van de robot konden niet worden gelezen ({error}): de overstap kan ze niet corrigeren.",migration_confirm_without_automations:"De automatiseringen van de robot konden niet worden gelezen: schema's die de hernoemde entiteiten gebruiken, worden niet gecorrigeerd. Toch overstappen?",migration_automations_done:"Automatiseringen bijgewerkt: {count} ({failed} mislukt, {manual} met de hand aan te passen).",migration_repair_title:"Te corrigeren automatiseringen",migration_repair_text:"Sommige automatiseringen gebruiken nog Dreame Vacuum (acties dreame_vacuum.*) of de entiteit-ID's van vóór het overschakelen: ze werken niet meer.",migration_repair_run:"Automatiseringen corrigeren",migration_repair_dismiss:"Negeren",migration_repair_nothing:"Er valt niets meer te corrigeren in de automatiseringen.",automation_not_found_yet:"de automatisering is nog niet in Home Assistant verschenen",hist_other:"Overig ({status})",schedule_time_server:"Tijd van Home Assistant ({zone}), niet die van dit apparaat.",run_advanced_confirm:"“{name}” nu starten? De voorwaarden worden overgeslagen.",import_versions_failed:"Zones hersteld, maar de opgeslagen versies konden niet worden geïmporteerd: {error}",export_angled_confirm:"Deze kaart heeft schuine zones: het bestand bewaart alleen hun rechte rechthoek. Toch exporteren?",temp_map_admin_only:"Alleen een beheerder kan deze nieuwe kaart behouden of verwerpen.",migration_unmatched:"{count} entiteit(en) van Dreame Vacuum hebben geen tegenhanger en verdwijnen: automatiseringen, scripts of dashboards die ze gebruiken werken niet meer.",migration_show:"Entiteiten tonen",migration_hide:"Entiteiten verbergen",migration_run:"Overschakelen naar Dreame Control",migration_confirm:"De Dreame Vacuum-integratie voor deze robot verwijderen en de entiteit-ID's aan Dreame Control geven? Om terug te gaan moet je Dreame Vacuum opnieuw toevoegen.",migration_done:"Overgeschakeld: {count} entiteiten hernoemd ({failed} mislukt). Je kunt Dreame Vacuum nu verwijderen via HACS / de Marketplace.",robot_name:"Robotstofzuiger",saved_automation:"Opgeslagen als Home Assistant-automatisering.",advanced_automation:"Aangepaste automatisering: bewerk deze in Home Assistant",open_in_ha:"Openen in de Home Assistant-editor",schedules_hint_automations:"Planningen zijn Home Assistant-automatiseringen (categorie en label “Dreame Control”): alle automatiseringsopties, traces en de lijst met automatiseringen.",presence:"Aanwezigheid",presence_any:"Altijd",presence_skip:"Overslaan als er iemand thuis is",presence_wait:"Wachten tot niemand thuis is",wait_up_to:"Maximaal wachten",not_today:"Overslaan als vandaag al gereinigd",cond_away:"als niemand thuis is",cond_wait:"wacht tot niemand thuis is",cond_not_today:"niet twee keer per dag",schedule_other_map:"andere kaart: start alleen als die geselecteerd is",schedule_legacy_floor:"Deze planning kan niet starten: hij is met een eerdere versie opgeslagen. Sla hem opnieuw op.",schedule_legacy_wait:"Opgeslagen door een eerdere versie: start ook als de aanwezigheid onbekend is. Sla opnieuw op.",schedule_resave:"Opnieuw opslaan",more_options_in_ha:"Meer triggers en voorwaarden: sla op en open de automatisering daarna in de Home Assistant-editor.",variant_full:"Volledig: kaart en alle tabbladen",variant_compact:"Compact: kaart en hoofdknoppen",variant_map:"Alleen kaart",editor_device:"Robot",editor_selector:"Robotkeuze",editor_selector_help:"Knoppen bovenaan de kaart om van robot te wisselen (alleen bij meerdere robots). De robot hierboven is de standaard.",editor_variant:"Indeling",editor_tabs:"Tabbladen",editor_tabs_help:"Leeg = alle tabbladen.",editor_height:"Hoogte",editor_height_help:"Bijvoorbeeld 600px (leeg = automatisch).",mode_point:"Punt",point_hint:"Tik op de kaart waar de robot naartoe moet.",point_ready:"Verplaats de markering indien nodig en maak dan een keuze.",go_here:"Ga hierheen",replace_task_confirm:"Er loopt een schoonmaakbeurt: vervangen door deze actie?",clean_spot:"Rondom reinigen",clean_this_room:"Deze kamer reinigen",add_to_selection:"Aan selectie toevoegen",room_menu_settings:"Kamerinstellingen",progress_title:"Voortgang",progress_remaining:"nog ≈ {area} m²",hide_room:"Deze ruimte verbergen",floor_type:"Vloer",floor_none:"Niet ingesteld",floor_wood:"Hout",floor_tile:"Tegels",floor_direction:"Richting planken",floor_horizontal:"Horizontaal",floor_vertical:"Verticaal",room_type:"Type ruimte",activity:"Activiteit",per_week:"Per week",per_month:"Per maand",last_12_weeks:"afgelopen 12 weken",last_12_months:"afgelopen 12 maanden",no_stats:"Nog geen statistieken: Home Assistant bouwt ze in de loop van de tijd op.",backup_title:"Back-up",backup_hint:"Gegevens van Dreame Control zitten al in de back-ups van Home Assistant. Je kunt ze ook naar een bestand exporteren: zones en muren, opgeslagen versies, planningen.",export:"Exporteren",import:"Importeren",export_done:"Bestand geëxporteerd ({count} planning(en)).",import_invalid:"Dit bestand is geen Dreame Control-back-up.",category_not_applied:'Schema opgeslagen, maar de categorie "Dreame Control" kon niet worden toegepast: {error}',import_other_device:"Deze back-up komt van een andere robot: alleen de schema's voor volledige reiniging kunnen voor deze robot worden aangemaakt; zones, muren en opgeslagen versies worden niet geïmporteerd.",import_other_robot_rooms:"{count} schema('s) per kamer of zone van de andere robot worden niet geïmporteerd: de kamernummers en zones passen niet bij deze robot.",device_not_found:"Robot niet gevonden. Controleer de kaartinstellingen.",import_summary:"Back-up van {date} — {device}",import_zones:"Zones en muren herstellen ({count})",import_automations:"Planningen herstellen ({count})",import_zones_confirm:"De zones en muren van de robot vervangen door die uit het bestand? De huidige worden eerst in de geschiedenis opgeslagen.",import_automations_confirm:"De planningen uit het bestand aanmaken of bijwerken als Home Assistant-automatiseringen?",import_done:"Hersteld.",import_done_history:"Geïmporteerd, met {count} opgeslagen versie(s) toegevoegd aan de geschiedenis.",notifications_title:"Meldingen",notify_targets:"Verzenden naar:",notify_none:"Geen meldingsdienst: installeer de Home Assistant-app op je telefoon.",notify_finished:"Reiniging voltooid (met de kaart)",notify_error:"Fouten (met knoppen Hervatten / Laadstation)",notify_consumable:"Versleten verbruiksartikelen",todo_list:"Versleten onderdelen toevoegen aan",todo_none:"Geen lijst",wear_threshold:"Waarschuwen bij",assist_title:"Spraakopdrachten (Assist)",assist_hint:"Voorbeelden (alleen Engels of Frans): “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In het Frans: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Wifi-dekking",wifi_legend:"Groen = uitstekend, geel = gemiddeld, oranje = zwak, rood = slecht, grijs = niet bereikt.",tool_furniture:"Meubels",tool_curtain:"Gordijnen",add_furniture:"Meubel",add_curtain:"Gordijn",furniture_type:"Toe te voegen type",experimental_hint:"Experimenteel: nog niet getest op een echte robot. Verplaats, wijzig de grootte of verwijder en sla daarna op.",experimental_confirm:"Het bewerken van meubels en gordijnen is experimenteel en nog niet getest op een echte robot. Toch verzenden?",fur_single_bed:"Eenpersoonsbed",fur_double_bed:"Tweepersoonsbed",fur_armchair:"Fauteuil",fur_sofa2:"Tweezitsbank",fur_sofa3:"Driezitsbank",fur_dining_table:"Eettafel",fur_coffee_table:"Salontafel",fur_toilet:"Toilet",fur_pet_bed:"Dierenmand",fur_food_bowl:"Voerbak",fur_fridge:"Koelkast",fur_washing_machine:"Wasmachine",fur_tv_cabinet:"Tv-meubel",fur_wardrobe:"Kledingkast",fur_table:"Tafel",hint_two_fingers:"Gebruik twee vingers om de kaart te verplaatsen",hint_ctrl_wheel:"Ctrl + scrollen om in te zoomen",locate_robot:"Robot zoeken (nogmaals tikken: hele kaart)",lock_map:"Kaart vergrendelen",close:"Sluiten",locate_sound:"Lokaliseren (geluid)",editor_name:"Naam",editor_buttons:"Knoppen",tile_card_name:"Dreame Control (tegel)",tile_card_description:"Compacte tegel met knoppen; tik erop om de volledige weergave te openen.",next_clean:"Volgende reiniging",last_clean:"Laatste reiniging",none:"Geen",all_good:"Onderhoud: alles in orde",block_clean:"Reiniging",block_clean_settings:"Reinigingsinstellingen",agenda:"Agenda",live_map:"Live kaart",label_value:"{label}: {value}"}},xe=(e,t,i)=>{const o=(e?.locale?.language||e?.language||"en").split("-")[0];let a=we[o]?.[t]??ye[t];if(i)for(const[e,t]of Object.entries(i))a=a.replace(`{${e}}`,()=>String(t));return a},$e="dreame_control",ke=e=>e.callWS({type:`${$e}/devices`}),ze=async(e,t)=>{for(;;)try{return await ke(e)}catch{if(await new Promise(e=>setTimeout(e,1e4)),!t())return}},Ae="dc-devices-changed",Se=(e,t,i)=>!t.length||!!i&&!t.some(e=>e.entry_id===i)||t.some(t=>{const i=De(t);return!i||!e.states[i]}),Ce=(e,t,i,o=!1)=>{const a=e.entities[t];if(a)return i&&a[i]?a[i]:o?Object.values(a)[0]:void 0},De=e=>Ce(e,"vacuum",void 0,!0),Me=e=>{const t=e?.attributes.rooms,i=Object.entries(t??{}),o=e?.attributes.selected_map,a=i.find(([e])=>e===o)?.[1]??(1===i.length?i[0][1]:[]),r={};for(const e of a??[])r[String(e.id)]=e.name;return r},Re=(e,t,i)=>{const o=e.saved_map_id||e.map_id,a=i?.attributes.selected_map_id;return null!=o&&null!=a&&Number(a)===Number(o)?{...t,...Me(i)}:t},Ee=(e,t,i)=>e.callService("vacuum",t,{entity_id:i}),Te=(e,t,i,o={})=>e.callService($e,t,{entity_id:i,...o}),Le=(e,t,i,o)=>e.callWS({type:`${$e}/restrictions/save`,entry_id:t,...i,...void 0!==o?{map_id:o}:{}}),Ie=(e,t,i,o,a=!1)=>e.callWS({type:`${$e}/map_objects/save`,entry_id:t,...i,...void 0!==o?{map_id:o}:{},...a?{skip_backup:!0}:{}}),He=(e,t)=>e.callWS({type:`${$e}/history/list`,entry_id:t}),Ve=(e,t,i,o=!1,a)=>e.callWS({type:`${$e}/rooms/edit`,entry_id:t,...i,...o?{skip_backup:!0}:{},...void 0!==a?{map_id:a}:{}}),Ne={offline:"error_offline",busy:"error_busy",refused:"error_refused",other_map:"error_other_map",other_floor:"error_other_floor",recovery_gone:"error_recovery_gone",recovery_changed:"error_recovery_changed",running:"error_running",already_running:"error_already_running",map_unavailable:"error_map_unavailable",unauthorized:"admin_only"},je=e=>!1!==e?.user?.is_admin,Pe=new Map,qe=(e,t)=>{if(!je(e))return Promise.resolve(void 0);let i=Pe.get(t);return i||(i=e.callWS({type:`${$e}/settings/get`,entry_id:t}).then(e=>e.settings.consumable_threshold).catch(()=>{Pe.delete(t)}),Pe.set(t,i)),i},Oe="dc-wear-threshold-changed",Ze={backup_failed:"error_backup_failed",partial:"error_partial",failed:"error_failed",invalid_format:"error_invalid_format",not_found:"error_not_found"},We=e=>{const t=e;return"string"==typeof t?.message?t.message:"string"==typeof t?.body?.message?t.body.message:"string"==typeof t?.error?t.error:"string"==typeof e?e:JSON.stringify(e)},Ke=(e,t)=>{const i=e?.code??"",o=Ne[i];if(o&&t)return xe(t,o);const a=Ze[i];if(a&&t){const o=We(e);return o&&o!==i?`${xe(t,a)} (${o})`:xe(t,a)}return We(e)},Ue=(e,t,i)=>e.callWS({type:`${$e}/maps/action`,entry_id:t,...i});class Fe{constructor(e,t){this._kind=e,this._onChange=t}get _key(){return`dreame_control.${this._kind}.robot.${this._default??"default"}`}load(e,t=!0){this._default=e,this._chosen=t?localStorage.getItem(this._key)??void 0:void 0}choose(e){this._chosen=e,localStorage.setItem(this._key,e),this._onChange()}pick(e){return e.find(e=>e.entry_id===this._chosen)??((e,t)=>t?e.find(e=>e.entry_id===t):e[0])(e,this._default)}}let Be=!1,Ge=null,Ye=!1;const Je=async()=>{const e=await fetch("/dreame_control_static/dreame-control.js",{cache:"no-cache"});return e.body?.cancel().catch(()=>{}),e.headers.get("etag")},Qe=e=>{if(Be)return;Be=!0,Je().then(e=>Ge=e).catch(()=>{});const t=async()=>{try{const o=(t=Ge,(i=await Je())?t?{loaded:t,update:i!==t}:{loaded:i,update:!1}:{loaded:t,update:!1});Ge=o.loaded,o.update&&(e=>{if(Ye)return;Ye=!0;const t=document.createElement("div");t.setAttribute("role","status"),t.style.cssText=["position:fixed","left:50%","bottom:24px","transform:translateX(-50%)","z-index:10000","display:flex","align-items:center","gap:16px","padding:10px 10px 10px 18px","border-radius:12px","font:14px/1.4 var(--paper-font-body1_-_font-family, Roboto, sans-serif)","color:var(--text-primary-color, #fff)","background:var(--secondary-background-color-dark, #323232)","box-shadow:0 4px 16px rgba(0,0,0,.35)"].join(";");const i=document.createElement("span");i.textContent=xe(e,"update_available");const o=document.createElement("button");o.textContent=xe(e,"reload"),o.style.cssText="border:none;border-radius:8px;padding:8px 14px;font:inherit;font-weight:500;cursor:pointer;color:var(--text-primary-color,#fff);background:var(--primary-color,#03a9f4)",o.addEventListener("click",()=>location.reload()),t.append(i,o),document.body.append(t)})(e)}catch{}var t,i};window.setInterval(t,3e5),e.connection.addEventListener("ready",()=>window.setTimeout(t,5e3)),document.addEventListener("visibilitychange",()=>{document.hidden||t()})},Xe=15e3;class et{constructor(e,t){this._host=e,this._wanted=t,this._loading=!1,this._reloadAgain=!1,this._loadedAt=0,this._staleDelay=Xe,this._reload=()=>{this._staleDelay=Xe,this._loading?this._reloadAgain=!0:this._load()},e.addController(this)}hostConnected(){this._host.addEventListener(Ae,this._reload)}hostDisconnected(){this._host.removeEventListener(Ae,this._reload),this._conn?.removeEventListener("ready",this._reload),this._conn=void 0}hostUpdate(){const e=this._host.hass;e&&Qe(e),e&&this._conn!==e.connection&&(this._conn?.removeEventListener("ready",this._reload),this._conn=e.connection,this._conn.addEventListener("ready",this._reload)),e&&!this._loading&&(!this.devices||Date.now()-this._loadedAt>this._staleDelay&&Se(e,this.devices,this._wanted?.()))&&this._load()}async _load(){const e=this._host.hass;if(!e)return;this._loading=!0,this._loadedAt=Date.now();const t=await ze(e,()=>this._host.isConnected);var i;this._loading=!1,this._loadedAt=Date.now(),t&&(this.devices=t,this._staleDelay=(i=this._staleDelay,Se(e,t,this._wanted?.())?Math.min(6e5,2*i):Xe),this._host.requestUpdate()),this._reloadAgain&&this._host.isConnected&&(this._reloadAgain=!1,this._staleDelay=Xe,await this._load())}}var tt="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",it="M19.36,2.72L20.78,4.14L15.06,9.85C16.13,11.39 16.28,13.24 15.38,14.44L9.06,8.12C10.26,7.22 12.11,7.37 13.65,8.44L19.36,2.72M5.93,17.57C3.92,15.56 2.69,13.16 2.35,10.92L7.23,8.83L14.67,16.27L12.58,21.15C10.34,20.81 7.94,19.58 5.93,17.57Z",ot="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z",at="M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z",rt="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",st="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",nt="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",lt="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",ct="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",dt="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",ht="M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",pt="M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z",ut="M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z",_t="M18,15A3,3 0 0,1 21,18A3,3 0 0,1 18,21C16.69,21 15.58,20.17 15.17,19H14V17H15.17C15.58,15.83 16.69,15 18,15M18,17A1,1 0 0,0 17,18A1,1 0 0,0 18,19A1,1 0 0,0 19,18A1,1 0 0,0 18,17M18,8A1.43,1.43 0 0,0 19.43,6.57C19.43,5.78 18.79,5.14 18,5.14C17.21,5.14 16.57,5.78 16.57,6.57A1.43,1.43 0 0,0 18,8M18,2.57A4,4 0 0,1 22,6.57C22,9.56 18,14 18,14C18,14 14,9.56 14,6.57A4,4 0 0,1 18,2.57M8.83,17H10V19H8.83C8.42,20.17 7.31,21 6,21A3,3 0 0,1 3,18C3,16.69 3.83,15.58 5,15.17V14H7V15.17C7.85,15.47 8.53,16.15 8.83,17M6,17A1,1 0 0,0 5,18A1,1 0 0,0 6,19A1,1 0 0,0 7,18A1,1 0 0,0 6,17M6,3A3,3 0 0,1 9,6C9,7.31 8.17,8.42 7,8.83V10H5V8.83C3.83,8.42 3,7.31 3,6A3,3 0 0,1 6,3M6,5A1,1 0 0,0 5,6A1,1 0 0,0 6,7A1,1 0 0,0 7,6A1,1 0 0,0 6,5M11,19V17H13V19H11M7,13H5V11H7V13Z",mt="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z",gt="M14,19H18V5H14M6,19H10V5H6V19Z",vt="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",bt="M8,5.14V19.14L19,12.14L8,5.14Z",ft="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",yt="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",wt="M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z",xt="M18,18H6V6H18V18Z",$t="M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z";const kt=(e,t=20)=>B`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${e}></path></svg>`,zt=e=>!!e&&!["unavailable","unknown"].includes(e.state),At=e=>{const t=zt(e),i=e?.state,o="cleaning"===i||"returning"===i,a="paused"===i||"error"===i;return{main:o?{service:"pause",label:"pause",icon:gt,enabled:t}:{service:"start",label:St(e)?"resume":"start",icon:bt,enabled:t},stop:{visible:!0,enabled:t&&(o||a)},dock:{visible:"docked"!==i,enabled:t&&"returning"!==i},locate:{visible:!0,enabled:t}}},St=e=>"paused"===e?.state||"error"===e?.state&&!1!==e.attributes.started,Ct=(e=document)=>{let t=e.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t&&"function"==typeof t.focus?t:void 0};let Dt=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Mt={},Rt=(e=>(...t)=>({_$litDirective$:e,values:t}))(class extends Dt{constructor(){super(...arguments),this.ot=Mt}render(e,t){return t()}update(e,[t,i]){if(Array.isArray(t)){if(Array.isArray(this.ot)&&this.ot.length===t.length&&t.every((e,t)=>e===this.ot[t]))return G}else if(this.ot===t)return G;return this.ot=Array.isArray(t)?Array.from(t):t,this.render(t,i)}}),Et=e=>1===e||2===e||3===e,Tt=12e6;let Lt=Tt,It=-1/0;const Ht=(e,t,i)=>Math.max(1,Math.min(6,Math.floor(Math.sqrt(i/(e*t))))),Vt=e=>e>=1&&e<100?e:e>100&&e<200?e-100:0,Nt=e=>e>=1&&e<100?"room":e>100&&e<200?"wall":e>200&&e<232?"none":255===e||251===e?"wall":512===e?"carpet":254===e||253===e||252===e||e>0&&e<250?"floor":"none",jt=(e,t=0)=>{if(e.length>=8){const i=[[e[0],e[1]],[e[2],e[3]],[e[4],e[5]],[e[6],e[7]]];if(!t)return i;const o=-t*Math.PI/180,a=Math.cos(o),r=Math.sin(o),s=i.reduce((e,t)=>e+t[0],0)/4,n=i.reduce((e,t)=>e+t[1],0)/4;return i.map(([e,t])=>{const i=e-s,o=t-n;return[i*a+o*r+s,-i*r+o*a+n]})}const[i,o,a,r]=e;return[[i,o],[a,o],[a,r],[i,r]]};class Pt{constructor(e,t,i=!1,o=!1){this._raw=e,this._names=t,this._robotAtDock=i;const a=e,r=t,s=i,n=a.size;this.empty=!!a.empty_map||!n||!a.data;const[l,c,,,d,h,p,u,_,m]=n??[0,0,0,0,1,1,50,0,[0,0,0,0],null],g=e=>!1===e[10]||0===e[10],v=new Set((a.segments??[]).filter(g).map(e=>Number(e[0])));this.left=l,this.top=c,this.width=d,this.height=h,this.grid=p||50,this.rotation=u||0;const b=v.size&&4===m?.length?m:_,[f,y,w,x]=4===b?.length?b:[0,0,0,0];this.bounds={x:f,y:y,w:Math.max(1,d-f-w),h:Math.max(1,h-y-x)},this.wifi=o,this.scale=Ht(this.bounds.w,this.bounds.h,Lt),this.mapId=a.map_id??0,this.floorId=a.saved_map_id||a.map_id||0,this.frameId=a.frame_id??0,this.docked=!!a.docked,this.layers=new Map,this.roomGrid=new Uint8Array(d*h);let $=0;for(const[e,t]of Object.entries(a.data??{})){$=31*$+Number(e)|0;for(let e=0;e<t.length;e++)$=31*$+t[e]|0}this.layersKey=`${d}x${h}:${l},${c}:${$}:${[...v].join(",")}`;const k=new Map;for(const[e,t]of Object.entries(a.data??{})){const i=Number(e),a=o?0:Vt(i);if(!v.has(a)&&(this.layers.set(i,t),a))for(let e=0;e+2<t.length;e+=3){k.set(a,(k.get(a)??0)+t[e+2]);const i=h-1-t[e+1];if(i<0||i>=h||t[e]<0||t[e]>=d)continue;const o=i*d+t[e];this.roomGrid.fill(a,o,Math.min(o+t[e+2],(i+1)*d))}}this.rooms=(a.segments??[]).map(e=>{const t=Number(e[0]);return{id:t,name:r[String(t)]??`#${t}`,x:Number(e[1]),y:Number(e[2]),colorIndex:Number(e[6]??t),order:Number(e[12]??0),hidden:g(e),floorMaterial:Number(e[8]??0),floorDirection:null==e[9]?null:Number(e[9]),area:(k.get(t)??0)*this.grid*this.grid/1e6}});const z=e=>e&&e.length>=2?{x:e[0],y:e[1],angle:e[2]??0}:null;this.charger=z(a.charger_position),this.robot=z(a.robot_position)??(s&&this.charger?{...this.charger}:null),this.walls=a.virtual_walls??[];const A=e=>jt(e.slice(0,8),e.length>=9&&Number(e[8])||0);this.noGo=(a.no_go??[]).map(A),this.noMop=(a.no_mop??[]).map(A),this.noMopHidden=(a.no_mop??[]).map(e=>e.length>=10&&!!Number(e[9])),this.angledZones=[...a.no_go??[],...a.no_mop??[]].some(e=>e.length>=9&&0!==Number(e[8])&&!!e[8]),this.activeAreas=(a.active_areas??[]).map(e=>jt(e)),this.activeSegments=a.active_segments??[],this.activePoints=(a.active_points??[]).filter(e=>e.length>=2),this.completedSegments=a.completed_segments??[],this.path=(a.path??[]).map(e=>({type:e[0],points:e.slice(1)})),this.obstacles=(a.obstacles??[]).map(e=>({key:String(e[0]),x:Number(e[1]),y:Number(e[2]),type:Number(e[3]),hasPicture:2===Number(e[6]),ignoreStatus:null==e[5]?null:Number(e[5])})),this.carpets=a.carpets?a.carpets.map(e=>jt(e.slice(0,8))):null,this.carpetEllipses=(a.carpets??[]).map(e=>!!e[9]),this.deletedCarpets=a.deleted_carpets?(e=>{const t=e.filter(e=>Array.isArray(e)&&e.length>=6).map(e=>({rect:[e[0],e[1],e[4],e[5]].map(e=>Math.round(Number(e))),id:e[8]})),i=t.length>0&&t.every(e=>"number"==typeof e.id&&Number.isInteger(e.id)&&e.id>=0);return t.map(e=>i?[...e.rect,e.id]:e.rect)})(a.deleted_carpets):null,this.carpetHidden=(a.carpets??[]).map(e=>!!e[13]);const S=(e,t)=>{if(e.length<9||null==e[8])return null;const i=[0,2,4,6].map(t=>Number(e[t])),o=[1,3,5,7].map(t=>Number(e[t]));return{id:Number(e[8]),objectType:t,type:null==e[12]?null:Number(e[12]),cleaning:null==e[10]?null:Number(e[10]),x:i.reduce((e,t)=>e+t,0)/4,y:o.reduce((e,t)=>e+t,0)/4}};this.carpetInfo=[...(a.carpets??[]).map(e=>S(e,1)),...(a.detected_carpets??[]).filter(e=>!0!==e[13]).map(e=>S(e,0))].filter(e=>!!e);const C=a.router_position;this.router=C&&C.length>=2?{x:Number(C[0]),y:Number(C[1]),angle:0}:null,this.virtualThresholds=a.virtual_thresholds??null,this.passableThresholds=a.passable_thresholds??[],this.impassableThresholds=a.impassable_thresholds??[],this.ramps=(a.ramps??[]).map(A),this.furnitures=(a.furnitures??[]).map(e=>({x:e[0],y:e[1],width:e[2],height:e[3],type:e[4],editType:e[5]??0,angle:e[6]??0,scale:e[7]??1,segmentId:e[8]??0,furnitureId:e[9]??-1})),this.furnituresSupported=null!=a.furnitures,this.curtains=a.curtains??null}rebuilt(){return new Pt(this._raw,this._names,this._robotAtDock,this.wifi)}toScreen(e,t){return[(e-this.left)/this.grid,this.height-(t-this.top)/this.grid]}toMm(e,t){return[Math.round(this.left+e*this.grid),Math.round(this.top+(this.height-t)*this.grid)]}roomAt(e,t){const i=Math.floor(e),o=Math.floor(t);return i<0||o<0||i>=this.width||o>=this.height?0:this.roomGrid[o*this.width+i]}screenAngle(e){return-e}}const qt=e=>"number"==typeof e&&Number.isFinite(e)?e:null,Ot=e=>{const t=(e=>{if(!Array.isArray(e))return null;const t=[];for(const i of e){const e=qt(i?.vacuum?.x),o=qt(i?.vacuum?.y),a=qt(i?.map?.x),r=qt(i?.map?.y);if(null===e||null===o||null===a||null===r)return null;if(t.push([e,o,a,r]),3===t.length)return t}return null})(e);if(!t)return null;const[[i,o,a,r],[s,n,l,c],[d,h,p,u]]=t,_=s-i,m=n-o,g=d-i,v=h-o,b=_*v-g*m;if(!b)return null;const f=l-a,y=p-a,w=c-r,x=u-r,$=(f*v-y*m)/b,k=(y*_-f*g)/b,z=(w*v-x*m)/b,A=(x*_-w*g)/b;return[$,z,k,A,a-$*i-k*o,r-z*i-A*o]},Zt=([e,t,i,o,a,r])=>{const s=e*o-t*i;return s?[o/s,-t/s,-i/s,e/s,(i*r-o*a)/s,(t*a-e*r)/s]:null};class Wt{constructor(e,t){this._onChange=e,this._onReload=t}sync(e,t){if(!e)return void this.stop();if(this._unsub)return;const i={};this._token=i;const o=t(e=>{if(this._token!==i)return;if(e?.reload)return this._onReload();const t=(e=>{const t=e;if(!t||"string"!=typeof t.image||!t.image)return null;const i=qt(t.map_id),o=Ot(t.calibration);if(null===i||!o||!Zt(o))return null;const a=Array.isArray(t.hidden)?t.hidden:[];return{src:`data:image/png;base64,${t.image}`,toImage:o,mapId:i,hideRobot:a.includes("robot"),hidePath:a.includes("path")}})(e);t&&(this.frame=t,this._onChange())});this._token===i?(this._unsub=o,o.catch(()=>{this._token===i&&(this._token=void 0,this._unsub=void 0)})):o.then(e=>e()).catch(()=>{})}stop(){const e=this._unsub;this._unsub=void 0,this._token=void 0,e?.then(e=>e()).catch(()=>{})}clear(){this.frame&&(this.frame=void 0,this._onChange())}}const Kt=(e,t)=>e===t||!!e&&!!t&&e.src===t.src&&!!e.hideRobot==!!t.hideRobot&&!!e.hidePath==!!t.hidePath&&e.toImage.every((e,i)=>e===t.toImage[i]),Ut=(e,t)=>{const i=new Image;i.onload=()=>t(!0),i.onerror=()=>t(!1),i.src=e};class Ft{constructor(e,t=Ut){this._onChange=e,this._load=t}request(e){return e?e.src===this.shown?.src?(this._pending=void 0,void(Kt(e,this.shown)||(this.shown=e,this._onChange()))):void(e.src!==this._failed?e.src!==this._pending?.src?(this._pending=e,this._load(e.src,t=>{if(this._pending?.src!==e.src)return;const i=this._pending;this._pending=void 0,t?this.shown=i:(this._failed=e.src,this.shown=void 0),this._onChange()})):this._pending=e:this._pending=void 0):(this._pending=void 0,void(this.shown&&(this.shown=void 0,this._onChange())))}}const Bt=["#b9d4ee","#c4dfc0","#d5c9ee","#f5cdb3","#ecdfb4","#b7e0d6","#f1c4d1","#dbe6b4"],Gt=["#3f6188","#43705a","#5e548c","#85594a","#7a6c44","#3b706d","#7c4c66","#5f7244"],Yt=(e,t,i)=>e.getPropertyValue(t).trim()||i;let Jt=null;const Qt=(e,t)=>{e.fillStyle="#000",e.fillStyle=t;const i=(e=>{if(/^#[0-9a-f]{6}$/i.test(e)){const t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,255&t,255]}const t=e.match(/^rgba?\(([^)]+)\)$/);if(!t)return;const i=t[1].split(/[\s,/]+/).filter(Boolean);if(i.length<3)return;const[o,a,r]=i.slice(0,3).map(Number),s=i[3],n=void 0===s?1:s.endsWith("%")?Number(s.slice(0,-1))/100:Number(s);return[o,a,r,n].every(Number.isFinite)?[o,a,r,Math.round(255*n)]:void 0})(String(e.fillStyle));if(i)return i;e.save(),e.setTransform(1,0,0,1,0,0),e.globalCompositeOperation="copy",e.fillRect(0,0,1,1),e.restore();const o=e.getImageData(0,0,1,1).data,a=o[3];return a?[Math.round(255*o[0]/a),Math.round(255*o[1]/a),Math.round(255*o[2]/a),a]:[0,0,0,0]},Xt=(e,t)=>{if(Jt??=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),!Jt)return e;const[i,o,a,r]=Qt(Jt,e);return`rgba(${i}, ${o}, ${a}, ${r/255*t})`},ei=e=>e?-e:0,ti=(e,t,i)=>{const o=-ei(e)*Math.PI/180,a=Math.cos(o),r=Math.sin(o),s=e=>Math.round(1e6*e)/1e6+0;return[s(t*a-i*r),s(t*r+i*a)]},ii=(e,t,i,o,a)=>{if(t.wifi){return{2:i.wall,10:"#9e9e9e",11:"#e53935",12:"#fb8c00",13:"#c0ca33",14:"#43a047"}[e]??null}switch(Nt(e)){case"room":{if(o.has(e))return i.selected;const t=a.get(e)??e;return i.rooms[t%i.rooms.length]}case"floor":return i.floor;default:return null}},oi=e=>{const t=[],i=[];for(const o of e.layers.keys()){if(e.wifi){512!==o&&t.push(o);continue}const a=Nt(o);"wall"===a?i.push(o):"room"!==a&&"floor"!==a||t.push(o)}return{floors:t,walls:i}};class ai extends Error{}const ri=e=>{const{width:t,height:i}=e.canvas;if(t<1||i<1)return!0;const o=t-1,a=i-1;e.save(),e.setTransform(1,0,0,1,0,0),e.globalCompositeOperation="source-over",e.globalAlpha=1,e.filter="none",e.fillStyle="#fff",e.fillRect(o,a,1,1);const r=255===e.getImageData(o,a,1,1).data[3];return e.clearRect(o,a,1,1),e.restore(),r},si=(e,t)=>{const i=e.getContext("2d",t);if(!i||!ri(i))throw new ai;return i};let ni;const li=(e,t,i,o)=>{const{x:a,y:r}=i.bounds;let s=1/0,n=1/0,l=-1/0,c=-1/0;for(const e of t)for(let t=0;t+2<e.length;t+=3){const o=i.height-1-e[t+1]-r,d=e[t]-a;s=Math.min(s,d),l=Math.max(l,d+e[t+2]),n=Math.min(n,o),c=Math.max(c,o+1)}if(s===1/0)return;s-=1,n-=1,l+=1,c+=1;const d=l-s,h=c-n,p=document.createElement("canvas"),u=document.createElement("canvas");try{ci(e,t,i,o,p,u,{x0:s,y0:n,w:d,h:h})}finally{p.width=p.height=0,u.width=u.height=0}},ci=(e,t,i,o,a,r,{x0:s,y0:n,w:l,h:c})=>{const{x:d,y:h}=i.bounds,p=i.scale;a.width=l,a.height=c;const u=si(a);u.fillStyle="#fff";for(const e of t)for(let t=0;t+2<e.length;t+=3){const o=i.height-1-e[t+1]-h;u.fillRect(e[t]-d-s,o-n,e[t+2],1)}r.width=l*p,r.height=c*p;const _=si(r,{willReadFrequently:!0});_.imageSmoothingEnabled=!0,_.imageSmoothingQuality="high",_.drawImage(a,0,0,l*p,c*p);const[m,g,v,b]=(e=>{ni||(ni=document.createElement("canvas"),ni.width=ni.height=1);const t=ni.getContext("2d",{willReadFrequently:!0});if(!t)throw new ai;return Qt(t,e)})(o),f=_.getImageData(0,0,r.width,r.height),y=f.data;for(let e=0;e<y.length;e+=4)y[e+3]>=128?(y[e]=m,y[e+1]=g,y[e+2]=v,y[e+3]=b):y[e+3]=0;_.putImageData(f,0,0),e.drawImage(r,s*p,n*p)},di=new Set,hi=(e,t)=>t>0?Math.ceil(t*e.scale)+3*e.scale:0,pi=(e,t,i)=>{const{w:o,h:a}=t.bounds,r=hi(t,i);e.width=o*t.scale+2*r,e.height=a*t.scale+2*r;const s=e.getContext("2d");return s&&ri(s)?(s.clearRect(0,0,e.width,e.height),s.translate(r,r),s):null},ui=new WeakMap,_i=(e,t,i,o,a=!1)=>{const{structure:r,specks:s}=(e=>{let t=ui.get(e);if(!t){const i=(e.wifi?[255,251]:oi(e).walls).map(t=>e.layers.get(t)).filter(e=>!!e);t=vi(i,e),ui.set(e,t)}return t})(t);s.length&&(e.save(),a&&(e.globalCompositeOperation="source-atop"),li(e,[s],t,i.speck),e.restore()),r.length&&o>0?fi(e,[r],t,i,o):r.length&&li(e,[r],t,i.wall)},mi=e=>{try{return e(),!0}catch(e){if(e instanceof ai)return!1;throw e}},gi=(e,t,i,o)=>{const a=pi(e,t,o);if(!a)throw new ai;const r=di,s=new Map(t.rooms.map(e=>[e.id,e.colorIndex])),n=new Map;for(const e of oi(t).floors){const o=t.layers.get(e),a=ii(e,t,i,r,s);a&&(n.has(a)||n.set(a,[]),n.get(a).push(o))}for(const[e,i]of n)li(a,i,t,e);o>0&&bi(a,t,i);const l=t.layers.get(512);l&&yi(a,l,t,i.carpet),_i(a,t,i,o)},vi=(e,t)=>{const{x:i,y:o,w:a,h:r}=t.bounds,s=new Uint8Array(a*r);for(const n of e)for(let e=0;e+2<n.length;e+=3){const l=t.height-1-n[e+1]-o;if(!(l<0||l>=r))for(let t=0;t<n[e+2];t++){const o=n[e]+t-i;o>=0&&o<a&&(s[l*a+o]=1)}}const n=[],l=[];for(let e=0;e<s.length;e++){if(1!==s[e])continue;for(l.length=0,n.push(e),s[e]=4;n.length;){const e=n.pop();l.push(e);const t=e%a,i=(e-t)/a;for(let e=-1;e<=1;e++)for(let o=-1;o<=1;o++){const l=t+o,c=i+e;if(l<0||c<0||l>=a||c>=r)continue;const d=c*a+l;1===s[d]&&(s[d]=4,n.push(d))}}const t=l.length<=12?3:2;for(const e of l)s[e]=t}const c=e=>{const n=[];for(let l=0;l<r;l++){let r=0;for(;r<a;){if(s[l*a+r]!==e){r++;continue}const c=r;for(;r<a&&s[l*a+r]===e;)r++;n.push(c+i,t.height-1-(l+o),r-c)}}return n};return{structure:c(2),specks:c(3)}},bi=(e,t,i)=>{const o=document.createElement("canvas");try{o.width=e.canvas.width,o.height=e.canvas.height;const a=si(o);a.drawImage(e.canvas,0,0),a.globalCompositeOperation="source-in",a.fillStyle=i.slab,a.fillRect(0,0,o.width,o.height);const r=Math.max(2,Math.round(1.5*t.scale)),[s,n]=ti(t.rotation,0,1);e.save(),e.setTransform(1,0,0,1,0,0),e.globalCompositeOperation="destination-over";for(let t=1;t<=r;t++)e.drawImage(o,s*t,n*t);e.restore()}finally{o.width=o.height=0}},fi=(e,t,i,o,a)=>{const r=document.createElement("canvas"),s=document.createElement("canvas");try{r.width=e.canvas.width,r.height=e.canvas.height;const n=si(r);li(n,t,i,o.wallSide);const l=Math.round(a*i.scale),[c,d]=ti(i.rotation,0,-1),[h,p]=ti(i.rotation,i.scale,1.5*i.scale);if(((e=("undefined"==typeof CanvasRenderingContext2D?void 0:CanvasRenderingContext2D.prototype))=>!!e&&"filter"in e)()){e.save(),e.filter=`blur(${Math.max(1,i.scale)}px)`,e.globalAlpha=.35,e.globalCompositeOperation="source-atop",s.width=r.width,s.height=r.height;const t=si(s);t.drawImage(r,0,0),t.globalCompositeOperation="source-in",t.fillStyle="#000",t.fillRect(0,0,s.width,s.height),e.drawImage(s,h,p),e.restore(),s.width=s.height=0}for(let t=0;t<l;t++)e.drawImage(r,c*t,d*t);n.globalCompositeOperation="source-in",n.fillStyle=o.wall,n.fillRect(0,0,r.width,r.height),e.drawImage(r,c*l,d*l)}finally{r.width=r.height=0,s.width=s.height=0}},yi=(e,t,i,o)=>{const{x:a,y:r}=i.bounds,s=i.scale;e.strokeStyle=o,e.lineWidth=1,e.beginPath();for(let o=0;o+2<t.length;o+=3){const n=(i.height-1-t[o+1]-r)*s;for(let i=0;i<t[o+2];i++){const r=(t[o]+i-a)*s;e.moveTo(r,n+s),e.lineTo(r+s,n)}}e.stroke()},wi=B`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,xi=B`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--info-color, #039be5)" />
    <rect x="-5.5" y="1" width="11" height="4" rx="1" fill="#fff" />
    <path d="M-3 1 V-3 M3 1 V-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
    <path d="M-6 -4.5 A7 7 0 0 1 6 -4.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" />
  </svg>`,$i=B`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`,ki=400;let zi=0;const Ai=()=>`s${Date.now().toString(36)}${(zi++).toString(36)}`,Si=(e,t,i,o)=>({id:Ai(),kind:"rect",style:o,points:[Math.round(e-i/2),Math.round(t-i/2),Math.round(e+i/2),Math.round(t+i/2)]}),Ci=(e,t,i,o)=>({id:Ai(),kind:"line",style:o,points:[Math.round(e-i/2),Math.round(t),Math.round(e+i/2),Math.round(t)]}),Di=e=>{const[t,i,o,a]=e.points.map(Math.round);return"line"===e.kind?[t,i,o,a]:[Math.min(t,o),Math.min(i,a),Math.max(t,o),Math.max(i,a)]},Mi=e=>{if(e.length<3)return`M${e.map(e=>e.join(",")).join(" L")}`;let t=`M${e[0][0]},${e[0][1]}`;for(let i=1;i<e.length-1;i++)t+=` Q${e[i][0]},${e[i][1]} ${(e[i][0]+e[i+1][0])/2},${(e[i][1]+e[i+1][1])/2}`;const i=e[e.length-1];return`${t} L${i[0]},${i[1]}`};let Ri=class extends pe{constructor(){super(...arguments),this.selected=new Set,this.shapes=[],this.hideRestrictions=!1,this.showOrder=!1,this.cooperative=!1,this.locked=!1,this.tilted=!1,this.insetBottom=0,this.preview=!1,this.native=null,this._nativeLoader=new Ft(()=>this.requestUpdate()),this._tilting=!1,this._held=0,this._located=!1,this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey="",this._selectionKey="",this._selectionRetryAt=0,this._paletteSerial=0,this._interval=2500,this._lastPoseAt=0,this._raf=0,this._pathShown=1/0,this._touchHandler={passive:!1,handleEvent:e=>{if(!this.cooperative||this.locked)return;const t=this._mapTouches(e);if("touchend"===e.type||"touchcancel"===e.type||t.length<2)return this._touch=void 0,void(0===t.length&&(this._gesture=!1));e.preventDefault();const i=this._touchInfo(t);this._touch&&(this._gesture=!0,this._located=!1,this._tx+=i.mid.x-this._touch.mid.x,this._ty+=i.mid.y-this._touch.mid.y,this._touch.dist>0&&this._zoomAt(i.dist/this._touch.dist,i.mid.x,i.mid.y),this._userMoved=!0),this._touch=i}},this.hintTouch="Use two fingers to move the map",this.hintWheel="Ctrl + scroll to zoom the map",this.renderFailedLabel="Unable to draw the map",this.obstacleLabel="Obstacle",this.deleteLabel="Delete"}connectedCallback(){super.connectedCallback(),this._anim&&(this._pose={...this._anim.to},this._anim=void 0,this._pathShown=1/0),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this),this._renderGaveUp=void 0,this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._raf),window.clearTimeout(this._hintTimer),window.clearTimeout(this._holdTimer),window.clearTimeout(this._retryTimer),this._retryTimer=void 0,window.clearTimeout(this._selectionTimer),this._selectionTimer=void 0,this._selectionRetryAt=0,window.clearTimeout(this._tiltTimer),this._tilting=!1,this._pointers.clear(),this._touch=void 0;for(const e of[this._canvas,this._selectionCanvas])e&&(e.width=e.height=0);this._drawnKey=this._selectionKey=""}locate(){const e=this._pose??this.model?.robot;if(!e||this._located)return this._located=!1,void this.resetView();const t=Math.max(this._scale,2.5*this._fit);this._scale=t;const[i,o]=this._project(this._matrix(),e.x,e.y),a=this._toFlat(this.clientWidth/2,(this.clientHeight+48)/2);this._tx+=a.x-i,this._ty+=a.y-o,this._userMoved=!0,this._located=!0}resetView(){this._userMoved=!1,this._refit(!0)}centerMm(){const e=this._toFlat(this.clientWidth/2,this.clientHeight/2),[t,i]=this._unproject(e.x,e.y);return this.model?this.model.toMm(t,i):[0,0]}get _stageSize(){const e=this.model?.bounds;return e?[e.w*this.model.scale,e.h*this.model.scale]:[1,1]}_computeFit(){const[e,t]=this._stageSize,i=Math.round((this.model?.rotation??0)/90)%2!=0,[o,a]=i?[t,e]:[e,t],r=this.clientWidth||1,s=Math.max(1,(this.clientHeight||1)-48-this.insetBottom);return{fit:.92*Math.min(r/o,s/a),vw:r,vh:s,top:48}}_keepView(e,t){const[i,o]=e.toMm(e.bounds.x,e.bounds.y),a=this._projectWith(e,this._matrixFor(e),i,o);this._scale*=e.scale/t.scale,this._fit=this._computeFit().fit;const r=this._projectWith(t,this._matrixFor(t),i,o);this._tx+=a[0]-r[0],this._ty+=a[1]-r[1]}_refit(e){if(!this.model)return;const{fit:t,vw:i,vh:o,top:a}=this._computeFit(),r={x:i/2,y:a+o/2};if(e)this._scale=t,this._tx=r.x,this._ty=r.y;else{const e=((e,t,i,o)=>({scale:e.scale*t,tx:o.x-(i.x-e.tx)*t,ty:o.y-(i.y-e.ty)*t}))({scale:this._scale,tx:this._tx,ty:this._ty},t/this._fit,this._viewCenter??r,r);this._scale=e.scale,this._tx=e.tx,this._ty=e.ty}this._fit=t,this._viewCenter=r}_matrix(){return this._matrixFor(this.model)}_matrixFor(e){const[t,i]=e?[e.bounds.w*e.scale,e.bounds.h*e.scale]:[1,1];return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(ei(e?.rotation??0)).translate(-t/2,-i/2)}_project(e,t,i){return this._projectWith(this.model,e,t,i)}_projectWith(e,t,i,o){const[a,r]=e.toScreen(i,o),s=t.transformPoint(new DOMPoint((a-e.bounds.x)*e.scale,(r-e.bounds.y)*e.scale));return[s.x,s.y]}_unproject(e,t){const i=this.model,o=this._matrix().inverse().transformPoint(new DOMPoint(e,t));return[o.x/i.scale+i.bounds.x,o.y/i.scale+i.bounds.y]}_local(e){const t=this.getBoundingClientRect();return this._toFlat(e.clientX-t.left,e.clientY-t.top)}_tiltMatrix(){if(!this.tilted)return;const e=this.clientWidth/2,t=this.clientHeight/2,i=new DOMMatrix;return i.m34=-1/Math.max(600,1.6*this.clientHeight),(new DOMMatrix).translate(e,t-.07*this.clientHeight).multiply(i).rotate(42,0,0).scale(.86,.86).translate(-e,-t)}_toFlat(e,t){const i=this._tiltMatrix();if(!i)return{x:e,y:t};const[o,a,r,s,n,l,c,d,h]=[i.m11,i.m21,i.m41,i.m12,i.m22,i.m42,i.m14,i.m24,i.m44],p=(s*d-n*c)*e-(o*d-a*c)*t+(o*n-a*s);return{x:((n*h-l*d)*e-(a*h-r*d)*t+(a*l-r*n))/p,y:(-(s*h-l*c)*e+(o*h-r*c)*t-(o*l-r*s))/p}}_zoomAt(e,t,i){const o=Math.min(14*this._fit,Math.max(.6*this._fit,this._scale*e)),a=o/this._scale;this._tx=t-(t-this._tx)*a,this._ty=i-(i-this._ty)*a,this._scale=o,this._userMoved=!0}_tapOnly(e){return this.locked||this.cooperative&&("touch"===e.pointerType||"pen"===e.pointerType)}_showHint(e){this._hint=e,window.clearTimeout(this._hintTimer),this._hintTimer=window.setTimeout(()=>this._hint=void 0,1600)}_onPointerDown(e){if("mouse"===e.pointerType&&0!==e.button)return;this._tapOnly(e)||e.currentTarget.setPointerCapture(e.pointerId);const t=this._local(e);if(this._pointers.set(e.pointerId,t),window.clearTimeout(this._holdTimer),this._holdPointer=void 0,1===this._pointers.size){this._tapStart={...t,t:Date.now()};const i=this.getBoundingClientRect(),o={x:e.clientX-i.left,y:e.clientY-i.top};this._holdTimer=window.setTimeout(()=>{this._tapStart&&(this._tapStart=void 0,this._held=Date.now(),this._holdPointer=e.pointerId,this._hold(t,o))},550)}else if(2===this._pointers.size){this._tapStart=void 0;const[e,t]=[...this._pointers.values()];this._pinchDist=Math.hypot(e.x-t.x,e.y-t.y)}}_onPointerMove(e){const t=this._pointers.get(e.pointerId);if(!t)return;const i=this._local(e);if(this._tapStart&&Math.hypot(i.x-this._tapStart.x,i.y-this._tapStart.y)>8&&(this._tapStart=void 0,window.clearTimeout(this._holdTimer)),this._tapOnly(e))return this._pointers.set(e.pointerId,i),void(this._tapStart||!this.cooperative||this.locked||1!==this._pointers.size||this._showHint(this.hintTouch));if(o=this._holdPointer,a=e.pointerId,1!==this._pointers.size||o!==a){var o,a;if(this._gesture=!0,this._located=!1,1===this._pointers.size)this._tx+=i.x-t.x,this._ty+=i.y-t.y,this._userMoved=!0;else if(2===this._pointers.size){const[t,o]=[...this._pointers.values()],a={x:(t.x+o.x)/2,y:(t.y+o.y)/2};this._pointers.set(e.pointerId,i);const[r,s]=[...this._pointers.values()],n={x:(r.x+s.x)/2,y:(r.y+s.y)/2};this._tx+=n.x-a.x,this._ty+=n.y-a.y,this._userMoved=!0;const l=Math.hypot(r.x-s.x,r.y-s.y);return this._pinchDist>0&&this._zoomAt(l/this._pinchDist,n.x,n.y),void(this._pinchDist=l)}this._pointers.set(e.pointerId,i)}else this._pointers.set(e.pointerId,i)}_hold(e,t){if(!this.model)return;const[i,o]=this._unproject(e.x,e.y),a={room:this.model.roomAt(i,o),mm:this.model.toMm(i,o),...t};this.dispatchEvent(new CustomEvent("map-hold",{detail:a,bubbles:!0,composed:!0}))}_onContextMenu(e){if(e.preventDefault(),window.clearTimeout(this._holdTimer),this._tapStart=void 0,Date.now()-this._held<1e3)return;this._held=Date.now();const t=this.getBoundingClientRect();this._hold(this._local(e),{x:e.clientX-t.left,y:e.clientY-t.top})}_onPointerUp(e){if(!this._pointers.has(e.pointerId))return;if(window.clearTimeout(this._holdTimer),this._pointers.delete(e.pointerId),this._holdPointer===e.pointerId&&(this._holdPointer=void 0),0===this._pointers.size&&(this._gesture=!1),2===this._pointers.size){const[e,t]=[...this._pointers.values()];this._pinchDist=Math.hypot(e.x-t.x,e.y-t.y)}const t=this._tapStart;if(this._tapStart=void 0,"pointerup"!==e.type)return;if(!t||!this.model||Date.now()-t.t>600)return;const[i,o]=this._unproject(t.x,t.y),a={room:this.model.roomAt(i,o),mm:this.model.toMm(i,o)};this.dispatchEvent(new CustomEvent("map-tap",{detail:a,bubbles:!0,composed:!0}))}_mapTouches(e){const t=e.currentTarget;return[...e.touches].filter(e=>!t||t.contains(e.target))}_touchInfo(e){const t=this.getBoundingClientRect(),[i,o]=[e[0],e[1]];return{mid:this._toFlat((i.clientX+o.clientX)/2-t.left,(i.clientY+o.clientY)/2-t.top),dist:Math.hypot(i.clientX-o.clientX,i.clientY-o.clientY)}}_mmAt(e){const t=this._local(e),[i,o]=this._unproject(t.x,t.y);return this.model.toMm(i,o)}_onShapeDown(e,t,i){e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId),this._drag={pointerId:e.pointerId,mode:i,start:this._mmAt(e),original:t,current:t}}_onShapeMove(e){const t=this._drag;if(!t||t.pointerId!==e.pointerId)return;e.stopPropagation();const[i,o]=this._mmAt(e),a="move"===t.mode?((e,t,i)=>({...e,points:[e.points[0]+t,e.points[1]+i,e.points[2]+t,e.points[3]+i]}))(t.original,i-t.start[0],o-t.start[1]):((e,t,i,o)=>{const a=[...e.points];if("rect"===e.kind){const r=0===t?a[2]:a[0],s=0===t?a[3]:a[1],n=Math.abs(i-r)<ki?r+Math.sign(i-r||1)*ki:i,l=Math.abs(o-s)<ki?s+Math.sign(o-s||1)*ki:o;return{...e,points:0===t?[n,l,r,s]:[r,s,n,l]}}return 0===t?(a[0]=i,a[1]=o):(a[2]=i,a[3]=o),{...e,points:a}})(t.original,t.mode,i,o);this._drag={...t,current:a}}_onShapeUp(e){const t=this._drag;t&&t.pointerId===e.pointerId&&(e.stopPropagation(),this._drag=void 0,"pointercancel"!==e.type&&this.dispatchEvent(new CustomEvent("shape-change",{detail:t.current,bubbles:!0,composed:!0})))}_deleteShape(e,t){e.stopPropagation(),this.dispatchEvent(new CustomEvent("shape-delete",{detail:t,bubbles:!0,composed:!0}))}_renderShapes(){if(!this.shapes.length)return Y;const e=this._matrix(),t=this.shapes.map(e=>this._drag?.original.id===e.id?this._drag.current:e);return F`<svg class="shapes">
      ${t.map(t=>{const[i,o,a,r]=t.points,s=this._project(e,i,o),n=this._project(e,a,r),l=e=>i=>this._onShapeDown(i,t,e),c=e=>this._onShapeMove(e),d=e=>this._onShapeUp(e),h=(e,t)=>B`
          <circle class="handle" cx=${e[0]} cy=${e[1]} r="11"
            @pointerdown=${l(t)} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`;if("point"===t.kind)return B`<g class="target" transform="translate(${s[0]} ${s[1]})"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d}>
            <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
          </g>`;let p,u;if("rect"===t.kind){const h=this._project(e,a,o),_=this._project(e,i,r);p=B`<polygon class="body ${t.style}" points="${s} ${h} ${n} ${_}"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`,u=h}else p=B`<line class="body ${t.style}" x1=${s[0]} y1=${s[1]} x2=${n[0]} y2=${n[1]}
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${d} @pointercancel=${d} />`,u=[(s[0]+n[0])/2,(s[1]+n[1])/2-22];return B`<g>
          ${p}${h(s,0)}${h(n,1)}
          <g class="delete" transform="translate(${u[0]} ${u[1]})" role="button" tabindex="0" aria-label=${this.deleteLabel}
            @pointerdown=${e=>e.stopPropagation()} @click=${e=>this._deleteShape(e,t)}
            @keydown=${e=>{["Enter"," ","Delete","Backspace"].includes(e.key)&&(e.preventDefault(),this._deleteShape(e,t))}}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`})}
    </svg>`}_onWheel(e){if(this.locked)return;if(this.cooperative&&!e.ctrlKey)return void this._showHint(this.hintWheel);e.preventDefault(),this._located=!1;const t=this._local(e);this._zoomAt(Math.exp(.0015*-e.deltaY),t.x,t.y)}willUpdate(e){if(e.has("model")&&(this._renderGaveUp=void 0),e.has("native")&&this._nativeLoader.request(this.native),e.has("tilted")&&void 0!==e.get("tilted")&&this.isConnected&&(this._tilting=!0,window.clearTimeout(this._tiltTimer),this._tiltTimer=window.setTimeout(()=>this._tilting=!1,350)),e.has("insetBottom")&&void 0!==e.get("insetBottom")&&!this._userMoved&&this._refit(!0),e.has("model")&&this.model){const t=e.get("model"),i=this.model,o=!!t&&t.floorId===i.floorId&&t.rotation===i.rotation,a=t?.bounds,r=!!t&&(a.x!==i.bounds.x||a.y!==i.bounds.y||a.w!==i.bounds.w||a.h!==i.bounds.h||t.left!==i.left||t.top!==i.top||t.height!==i.height||t.scale!==i.scale);o?r&&(this._userMoved?this._keepView(t,i):this._refit(!0)):(this._userMoved=!1,this._located=!1,this._refit(!0));const s=o&&!this.preview&&!e.has("preview");this._onRobot(i,s?t:void 0)}else e.has("preview")&&this.model&&this._onRobot(this.model,void 0)}_onRobot(e,t){const i=e.robot,o=performance.now();if(!i||!this._pose||!t)return this._pose=i??void 0,this._anim=void 0,void(this._pathShown=1/0);if(i.x===this._anim?.to.x&&i.y===this._anim?.to.y&&i.angle===this._anim?.to.angle)return;if(i.x===this._pose.x&&i.y===this._pose.y&&i.angle===this._pose.angle)return;const a=o-this._lastPoseAt;this._lastPoseAt&&a<1e4&&(this._interval=.6*this._interval+.4*a),this._lastPoseAt=o;const r=((i.angle-this._pose.angle)%360+540)%360-180;if(Math.hypot(i.x-this._pose.x,i.y-this._pose.y)>3e3)return this._pose=i,this._anim=void 0,void(this._pathShown=1/0);this._anim={from:{...this._pose},to:{x:i.x,y:i.y,angle:this._pose.angle+r},t0:o,dur:Math.min(6e3,Math.max(800,this._interval))},this._pathShown=t.path.reduce((e,t)=>e+t.points.length/2,0),cancelAnimationFrame(this._raf),this._raf=requestAnimationFrame(()=>this._tick())}_tick(){const e=this._anim;if(!e)return;const t=Math.min(1,(performance.now()-e.t0)/e.dur);if(this._pose={x:e.from.x+(e.to.x-e.from.x)*t,y:e.from.y+(e.to.y-e.from.y)*t,angle:e.from.angle+(e.to.angle-e.from.angle)*t},t>=1)return this._anim=void 0,this._pathShown=1/0,void this.requestUpdate();this._applyRobot(),this._raf=requestAnimationFrame(()=>this._tick())}_applyRobot(){const e=this._pose,t=this.model;if(!e||!t)return;const i=this.renderRoot.querySelector(".robot");i&&(i.style.transform=this._robotTransform(e));const o=this.renderRoot.querySelector(".tail");if(o){const[i,a]=t.toScreen(e.x,e.y);o.setAttribute("x2",String(i-t.bounds.x)),o.setAttribute("y2",String(a-t.bounds.y))}}_robotTransform(e){const t=this.model,[i,o]=this._project(this._matrix(),e.x,e.y);return`translate(${i}px, ${o}px) rotate(${t.screenAngle(e.angle)+ei(t.rotation)}deg)`}get _nativeActive(){const e=this.native&&this.model?this._nativeLoader.shown:void 0,t=e&&((e,t)=>{const i=Zt(t);if(!i)return null;const o=((e,t)=>{const[i,o,a,r,s,n]=e,[l,c,d,h,p,u]=t;return[i*l+a*c,o*l+r*c,i*d+a*h,o*d+r*h,i*p+a*u+s,o*p+r*u+n]})((e=>{const t=e.scale/e.grid;return[t,0,0,-t,(-e.left/e.grid-e.bounds.x)*e.scale,(e.height+e.top/e.grid-e.bounds.y)*e.scale]})(e),i);return o.every(Number.isFinite)?`matrix(${o.map(e=>+e.toFixed(6)).join(",")})`:null})(this.model,e.toImage);return e&&t?{src:e.src,transform:t,hideRobot:!!e.hideRobot,hidePath:!!e.hidePath}:void 0}updated(){if(!this.isConnected)return;if(!this.model||!this.palette||!this._canvas)return;const e=this.tilted?220/this.model.grid:0;this.palette!==this._paletteRef&&(this._paletteRef=this.palette,this._paletteSerial++);const t=`${this.model.layersKey}:${this._paletteSerial}:${this.tilted}:${this.model.rotation}:${this.model.scale}`,i=`${t}:${this.model.rooms.map(e=>e.colorIndex).join(",")}`;if(void 0!==this._retryTimer||this._renderGaveUp===this.model)return;let o=!1,a=!1,r=!1;if(this._nativeActive)this._canvas.width&&(this._canvas.width=this._canvas.height=0),this._drawnKey="";else if(i!==this._drawnKey||this._canvas.width<=1){r=!0;const t=((e,t,i,o=0)=>mi(()=>gi(e,t,i,o)))(this._canvas,this.model,this.palette,e);this._drawnKey=t?i:"",o=!t}const s=`${t}:${[...this.selected].join(",")}`;if(this._selectionCanvas&&s!==this._selectionKey&&Date.now()>=this._selectionRetryAt){r=!0;const t=((e,t,i,o,a=0)=>!o.size||t.wifi?(e.width=e.height=0,!0):mi(()=>{const r=pi(e,t,a);if(!r)throw new ai;const s=oi(t).floors.filter(e=>"room"===Nt(e)&&o.has(e)).map(e=>t.layers.get(e));s.length&&li(r,s,t,i.selected),_i(r,t,i,a,!0)}))(this._selectionCanvas,this.model,this.palette,this.selected,e);this._selectionKey=t?s:"",a=!t,t||(this._selectionCanvas.width=this._selectionCanvas.height=0)}if(o||a){const e=Lt,t=((e,t)=>e||"give-up"!==t?t:"selection-later")(o,((e,t,i)=>e.scale>Ht(e.bounds.w,e.bounds.h,i)?"rebuild":i<t?"retry":"give-up")(this.model,e,((e=Date.now())=>(It=e,Lt=Math.max(15e5,Math.floor(Lt/2))))()));if("selection-later"===t)return this._selectionRetryAt=Date.now()+3e4,window.clearTimeout(this._selectionTimer),void(this._selectionTimer=window.setTimeout(()=>{this._selectionTimer=void 0,this.requestUpdate()},3e4));if("give-up"===t)return void(this._renderGaveUp=this.model);"rebuild"===t&&this.dispatchEvent(new CustomEvent("map-too-large",{bubbles:!0,composed:!0})),this._retryTimer=window.setTimeout(()=>{this._retryTimer=void 0,this.requestUpdate()},1e3)}else r&&((e=Date.now())=>{Lt<Tt&&e-It>=6e5&&(It=e,Lt=Math.min(Tt,2*Lt))})()}_polygon(e){const t=this.model;return e.map(([e,i])=>{const[o,a]=t.toScreen(e,i);return`${o-t.bounds.x},${a-t.bounds.y}`}).join(" ")}_overlay(){const e=this.model,t=this.palette,{bounds:i}=e,o=(t,o)=>{const[a,r]=e.toScreen(t,o);return`${a-i.x},${r-i.y}`},a=this._nativeActive;return B`
      <svg class="overlay" viewBox="0 0 ${i.w} ${i.h}" preserveAspectRatio="none">
        ${a?.hidePath?Y:this._renderPath(o,t.path)}
        ${a?Y:Rt([e,this.hideRestrictions],()=>this._staticOverlay(o))}
      </svg>`}_staticOverlay(e){const t=this.model;return B`
        ${(t.carpets??[]).map((i,o)=>{if(t.carpetHidden[o])return Y;if(!t.carpetEllipses[o])return B`<polygon points=${this._polygon(i)} class="carpet" />`;const a=i.map(([t,i])=>e(t,i).split(",").map(Number)),r=a.map(e=>e[0]),s=a.map(e=>e[1]),[n,l,c,d]=[Math.min(...r),Math.max(...r),Math.min(...s),Math.max(...s)];return B`<ellipse cx=${(n+l)/2} cy=${(c+d)/2} rx=${(l-n)/2} ry=${(d-c)/2} class="carpet" />`})}
        ${t.ramps.map(e=>B`<polygon points=${this._polygon(e)} class="ramp" />`)}
        ${t.furnitures.map(i=>{const[o,a]=e(i.x,i.y).split(",").map(Number),r=i.width/t.grid,s=i.height/t.grid;return B`<rect class="furniture" x=${o-r/2} y=${a-s/2} width=${r} height=${s} rx="0.6"
            transform="rotate(${-i.angle} ${o} ${a})" />`})}
        ${this.hideRestrictions?Y:t.noGo.map(e=>B`<polygon points=${this._polygon(e)} class="no-go" />`)}
        ${this.hideRestrictions?Y:t.noMop.map((e,i)=>t.noMopHidden[i]?Y:B`<polygon points=${this._polygon(e)} class="no-mop" />`)}
        ${t.activeAreas.map(e=>B`<polygon points=${this._polygon(e)} class="active" />`)}
        ${[...this.hideRestrictions?[]:(t.virtualThresholds??[]).map(e=>[e,"threshold"]),...t.passableThresholds.map(e=>[e,"threshold passable"]),...t.impassableThresholds.map(e=>[e,"threshold impassable"])].map(([[t,i,o,a],r])=>{const[s,n]=[e(t,i).split(","),e(o,a).split(",")];return B`<line x1=${s[0]} y1=${s[1]} x2=${n[0]} y2=${n[1]} class=${r} />`})}
        ${(this.hideRestrictions?[]:t.walls).map(([t,i,o,a])=>{const[r,s]=[e(t,i).split(","),e(o,a).split(",")];return B`<line x1=${r[0]} y1=${r[1]} x2=${s[0]} y2=${s[1]} class="wall" />`})}`}_renderPath(e,t){const i=this.palette,o=Rt([this.model,this._pathShown,t,i.cleaned,i.cleanedOpacity],()=>this._pathBody(e,t));return B`${o}${this._pathTail(e,t)}`}_pathLines(e){const t=this.model;let i=this._pathShown;const o=[];for(const a of t.path){const t=[];for(let o=0;o+1<a.points.length&&i>0;o+=2,i--)t.push(e(a.points[o],a.points[o+1]).split(",").map(Number));t.length&&o.push({cleaning:Et(a.type),pts:t})}return o}_lastPathPoint(){let e,t=this._pathShown;for(const i of this.model.path){const o=Math.min(Math.floor(i.points.length/2),t);if(o>0&&(e=[i.points[2*(o-1)],i.points[2*(o-1)+1]]),t-=o,t<=0)break}return e}_pathTail(e,t){const i=this._pose;if(!this._anim||!i)return Y;const o=this._lastPathPoint();if(!o)return Y;const[a,r]=e(o[0],o[1]).split(","),[s,n]=e(i.x,i.y).split(",");return B`<line class="tail" x1=${a} y1=${r} x2=${s} y2=${n} stroke=${t}
      stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`}_pathBody(e,t){const i=this.model,o=this.palette,a=this._pathLines(e),r=a.reduce((e,t)=>e+t.pts.length,0),s=240/i.grid,n=B`<g opacity=${o.cleanedOpacity}>
      ${a.filter(e=>e.cleaning&&e.pts.length>1).map(e=>B`<path d=${Mi(e.pts)} fill="none" stroke=${o.cleaned} stroke-width=${s}
          stroke-linejoin="round" stroke-linecap="round" />`)}
    </g>`;let l=0;const c=Math.max(8,Math.ceil(r/6)),d=a.flatMap(e=>{const i=[];for(let o=0;o<e.pts.length-1;o+=c){const a=e.pts.slice(o,o+c+1),s=.3+.7*Math.min(1,(l+o+a.length)/Math.max(1,r));i.push(B`<path d=${Mi(a)} fill="none" stroke=${t} stroke-opacity=${s.toFixed(2)}
          stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
          stroke-dasharray=${e.cleaning?"none":"4 3"} />`)}return l+=e.pts.length,i});return B`${n}${d}`}_labels(){const e=this.model,t=this._matrix(),i=this._tiltMatrix(),o=this._nativeActive?(e=>{const t=Math.round(e.rotation/90)%2!=0;return Math.max(3,Math.min(12,.027*(t?e.height:e.width)))})(e)*e.scale*this._scale+14:0;return e.rooms.filter(e=>!e.hidden).map(e=>{let[a,r]=this._project(t,e.x,e.y);if(r+=o,i){const e=i.transformPoint(new DOMPoint(a,r,0,1));[a,r]=[e.x/e.w,e.y/e.w]}const s=this.selected.has(e.id),n=this.showOrder&&e.order>0?F`<span class="order">${e.order}</span>`:Y,l=this.roomStates?.size?this.roomStates.get(e.id)??"out":"",c="done"===l?F`<span class="done-mark">✓</span>`:"current"===l?F`<span class="pulse"></span>`:Y;return F`<div class="label ${s?"selected":""} ${l}" style="transform:translate(${a}px, ${r}px) translate(-50%, -50%)">${c}${n}${e.name}</div>`})}_markers(){const e=this.model,t=this._matrix(),i=this._nativeActive,o=!!i,a=e.charger&&!o?(()=>{const[i,o]=this._project(t,e.charger.x,e.charger.y);return F`<div class="marker charger" style="transform:translate(${i}px, ${o}px)">${$i}</div>`})():Y,r=e.wifi&&e.router&&!o?(()=>{const[i,o]=this._project(t,e.router.x,e.router.y);return F`<div class="marker charger" style="transform:translate(${i}px, ${o}px)">${xi}</div>`})():Y,s=e.activePoints.map(([e,i])=>{const[o,a]=this._project(t,e,i);return F`<div class="marker target" style="transform:translate(${o}px, ${a}px)"><span></span></div>`}),n=this._pose??e.robot,l=n&&!i?.hideRobot?F`<div class="marker robot" style="transform:${this._robotTransform(n)}">${wi}</div>`:Y,c=e.obstacles.map(e=>{const[i,o]=this._project(t,e.x,e.y);return F`<button
        class="obstacle ${e.hasPicture?"photo":""}"
        aria-label=${this.obstacleName?.(e.type)??this.obstacleLabel}
        style="transform:translate(${i}px, ${o}px) translate(-50%, -50%)"
        @pointerdown=${e=>e.stopPropagation()}
        @click=${()=>this.dispatchEvent(new CustomEvent("obstacle-tap",{detail:e,bubbles:!0,composed:!0}))}
      ></button>`});return F`${c}${r}${a}${s}${l}`}render(){if(!this.model||!this.palette)return Y;const[e,t]=this._stageSize,i=hi(this.model,this.tilted?220/this.model.grid:0),o=this._nativeActive,a=i?`inset:-${i}px;width:calc(100% + ${2*i}px);height:calc(100% + ${2*i}px)`:"";return F`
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
          <div class="stage" style="width:${e}px;height:${t}px;transform:${this._matrix().toString()}">
            ${o?F`<img class="native" src=${o.src} alt="" draggable="false" style="transform:${o.transform}" />`:Y}
            <canvas class="base" style=${a}></canvas>
            <canvas class="selection ${o?"over-native":""}" style=${a}></canvas>
            ${this._overlay()}
          </div>
          <div class="markers">${this._markers()}</div>
          ${this._renderShapes()}
        </div>
        <div class="markers labels ${this._tilting?"tilting":""}">${this._labels()}</div>
        <div class="hint-live" aria-live="polite">${this._hint?F`<div class="hint">${this._hint}</div>`:Y}</div>
        ${this._renderGaveUp!==this.model||o?Y:F`<div class="hint" role="status">${this.renderFailedLabel}</div>`}
      </div>
    `}};Ri.styles=c`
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
    /* Pièces choisies : teinte par-dessus l'image, qui reste visible. */
    canvas.selection.over-native {
      opacity: 0.55;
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
  `,o([ve({attribute:!1})],Ri.prototype,"model",void 0),o([ve({attribute:!1})],Ri.prototype,"palette",void 0),o([ve({attribute:!1})],Ri.prototype,"selected",void 0),o([ve({attribute:!1})],Ri.prototype,"shapes",void 0),o([ve({type:Boolean})],Ri.prototype,"hideRestrictions",void 0),o([ve({type:Boolean})],Ri.prototype,"showOrder",void 0),o([ve({type:Boolean,reflect:!0})],Ri.prototype,"cooperative",void 0),o([ve({type:Boolean,reflect:!0})],Ri.prototype,"locked",void 0),o([ve({attribute:!1})],Ri.prototype,"roomStates",void 0),o([ve({type:Boolean,reflect:!0})],Ri.prototype,"tilted",void 0),o([ve({type:Number})],Ri.prototype,"insetBottom",void 0),o([ve({type:Boolean})],Ri.prototype,"preview",void 0),o([ve({attribute:!1})],Ri.prototype,"native",void 0),o([be()],Ri.prototype,"_hint",void 0),o([be()],Ri.prototype,"_tilting",void 0),o([be()],Ri.prototype,"_scale",void 0),o([be()],Ri.prototype,"_tx",void 0),o([be()],Ri.prototype,"_ty",void 0),o([be()],Ri.prototype,"_gesture",void 0),o([be()],Ri.prototype,"_drag",void 0),o([fe("canvas.base")],Ri.prototype,"_canvas",void 0),o([fe("canvas.selection")],Ri.prototype,"_selectionCanvas",void 0),o([be()],Ri.prototype,"_renderGaveUp",void 0),o([ve({attribute:!1})],Ri.prototype,"hintTouch",void 0),o([ve({attribute:!1})],Ri.prototype,"hintWheel",void 0),o([ve({attribute:!1})],Ri.prototype,"renderFailedLabel",void 0),o([ve({attribute:!1})],Ri.prototype,"obstacleLabel",void 0),o([ve({attribute:!1})],Ri.prototype,"obstacleName",void 0),o([ve({attribute:!1})],Ri.prototype,"deleteLabel",void 0),Ri=o([_e("dc-map-view")],Ri);const Ei=(e,t)=>e?.key===t.key;class Ti{constructor(e){this._onChange=e}model(e){if(e)return this._entry?.source===e?this._entry.model:e}shrink(e){this._entry={source:e,model:(this.model(e)??e).rebuilt()},this._onChange()}forget(e){this._entry&&this._entry.source!==e&&(this._entry=void 0)}}const Li=new Set,Ii={shapes:[],selected:Li,hideRestrictions:!1};class Hi extends pe{t(e,t){return xe(this.hass,e,t)}get vacuum(){const e=this.device&&De(this.device);return e?this.hass?.states[e]:void 0}entity(e,t){const i=this.device&&Ce(this.device,e,t);return i?this.hass?.states[i]:void 0}format(e,t){return this.hass?.formatEntityState?.(e,t)??t??e.state}isDirty(){return!1}mapState(){return Ii}onMapTap(e){}onShapeChange(e){}onShapeDelete(e){}onOverrideClose(){}stableMapState(){const e=this.mapState(),t=this._lastState;return t&&((e,t)=>e===t||e.length===t.length&&e.every((e,i)=>e===t[i]))(t.shapes,e.shapes)&&t.selected===e.selected&&t.hideRestrictions===e.hideRestrictions&&t.override===e.override?t:(this._lastState=e,e)}updated(){const e=this._lastState;this.stableMapState()!==e&&this.dispatchEvent(new CustomEvent("map-state-changed",{bubbles:!0,composed:!0}))}}o([ve({attribute:!1})],Hi.prototype,"hass",void 0),o([ve({attribute:!1})],Hi.prototype,"device",void 0),o([ve({attribute:!1})],Hi.prototype,"model",void 0),o([ve({attribute:!1})],Hi.prototype,"mapView",void 0);const Vi=c`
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
`,Ni=(e,t,i,o)=>{const a=e.filter(e=>!e.hidden);return a.length?F`<div class="actions" role="group" aria-label=${i}>
    ${a.map(e=>{const i=t.has(e.id);return F`<button class="btn ${i?"primary":"outline"}" aria-pressed=${i?"true":"false"} @click=${()=>o({room:e.id,mm:[e.x,e.y]})}>
        ${e.name}
      </button>`})}
  </div>`:""},ji=(e,t,i,o,a)=>F`
  <div class="row">
    <span class="row-label">${e} ${t}</span>
    <div class="segmented" role="group" aria-label=${t}>
      ${i.map(e=>F`<button class=${e.value===o?"on":""} aria-pressed=${e.value===o?"true":"false"} @click=${()=>a(e.value)}>
            ${e.label}
          </button>`)}
    </div>
  </div>
`,Pi=(e,t,i,o)=>ji(e,t,[1,2,3].map(e=>({value:e,label:`${e}×`})),i,o),qi=(e,t,i)=>F`<button class="switch ${e?"on":""}" role="switch" aria-checked=${e?"true":"false"} aria-label=${i??""} @click=${t}></button>`,Oi=(e,t,i)=>{const o=e.target;i.catch(()=>{o.value=t})},Zi=(e,t)=>{const i=e.attributes.friendly_name??e.entity_id;if(t&&i.startsWith(`${t} `)){const e=i.slice(t.length+1);return e.charAt(0).toUpperCase()+e.slice(1)}return i},Wi=e=>!(!e||"unavailable"===e.state||Array.isArray(e.attributes.options)&&e.attributes.options.length<2),Ki=(e,t,i)=>e.formatEntityState?.(t,i)??i??t.state,Ui=(e,t,i,o)=>{const a=t.entity_id.split(".")[0],r=t.entity_id;switch(a){case"switch":return F`<div class="item">
        <div class="grow title">${i}</div>
        ${qi("on"===t.state,()=>e.callService("switch","toggle",{entity_id:r}),i)}
      </div>`;case"select":{const o=t.attributes.options??[],a=t=>e.callService("select","select_option",{entity_id:r,option:t});return o.length<=4?F`<div class="row">
          <span class="row-label">${i}</span>
          <div class="segmented" role="group" aria-label=${i}>
            ${o.map(i=>F`<button class=${t.state===i?"on":""} aria-pressed=${t.state===i?"true":"false"} @click=${()=>a(i)}>
                  ${Ki(e,t,i)}
                </button>`)}
          </div>
        </div>`:F`<div class="item">
        <div class="grow title">${i}</div>
        <select aria-label=${i} @change=${e=>Oi(e,t.state,a(e.target.value))}>
          ${o.includes(t.state)?Y:F`<option value="" disabled selected>—</option>`}
          ${o.map(i=>F`<option value=${i} ?selected=${t.state===i}>${Ki(e,t,i)}</option>`)}
        </select>
      </div>`}case"number":{const o=t.attributes,a=o.unit_of_measurement?` ${o.unit_of_measurement}`:"";return F`<div class="row">
        <span class="row-label">${i} · <b>${t.state}${a}</b></span>
        <input
          type="range"
          min=${o.min??0}
          max=${o.max??100}
          step=${o.step??1}
          aria-label=${i}
          .value=${t.state}
          @change=${i=>Oi(i,t.state,e.callService("number","set_value",{entity_id:r,value:Number(i.target.value)}))}
        />
      </div>`}case"time":return F`<div class="item">
        <div class="grow title">${i}</div>
        <input
          type="time"
          aria-label=${i}
          .value=${t.state.slice(0,5)}
          @change=${i=>Oi(i,t.state.slice(0,5),e.callService("time","set_value",{entity_id:r,time:`${i.target.value}:00`}))}
        />
      </div>`;case"button":return F`<button
        class="btn outline"
        @click=${()=>{o&&!confirm(o(i))||e.callService("button","press",{entity_id:r})}}
      >
        ${i}
      </button>`;default:return Y}};var Fi;const Bi=70;let Gi=Fi=class extends pe{constructor(){super(...arguments),this._knob={x:0,y:0},this._active=!1,this._queue=Promise.resolve(),this._pending=!1,this._origin={x:0,y:0},this._onHidden=()=>{document.hidden&&this._stop()}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this._onHidden)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._onHidden),this._stop()}_send(e,t,i=!1){const o=this.hass,a=this.entityId;if(o&&a){if(!i){if(this._pending)return;this._pending=!0}this._queue=this._queue.then(async()=>{i||(this._pending=!1),(i||this._active)&&await Te(o,"vacuum_remote_control_move_step",a,{velocity:e,rotation:t})}).catch(e=>{i||(this._pending=!1),this._error=xe(o,"remote_failed",{error:Ke(e,o)}),this._active&&this._stop()})}}_command(){const{x:e,y:t}=this._knob;this._send(Math.round(-t/Bi*300),Math.round(-e/Bi*120))}_start(){this._error=void 0,this._active=!0,this._command(),this._timer=window.setInterval(()=>this._command(),400)}_keyDown(e){const t=Fi.KEYS[e.key];t&&(e.preventDefault(),this._knob=t,this._active||this._start())}_keyUp(e){Fi.KEYS[e.key]&&this._stop()}_down(e){if(this._active||!e.isPrimary)return;const t=e.currentTarget;t.setPointerCapture(e.pointerId);const i=t.getBoundingClientRect();this._origin={x:i.left+i.width/2,y:i.top+i.height/2},this._move(e),this._start()}_move(e){if(!this._active)return;let t=e.clientX-this._origin.x,i=e.clientY-this._origin.y;const o=Math.hypot(t,i);o>Bi&&(t=t/o*Bi,i=i/o*Bi),this._knob={x:t,y:i}}_stop(){this._timer&&window.clearInterval(this._timer),this._timer=void 0,this._active&&this._send(0,0,!0),this._active=!1,this._knob={x:0,y:0}}render(){return F`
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
        aria-label=${xe(this.hass,"remote_label")}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
      ${this._error?F`<div class="error" role="alert">${this._error}</div>`:""}
    `}};Gi.KEYS={ArrowUp:{x:0,y:-70},ArrowDown:{x:0,y:Bi},ArrowLeft:{x:-70,y:0},ArrowRight:{x:Bi,y:0}},Gi.styles=c`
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
  `,o([ve({attribute:!1})],Gi.prototype,"hass",void 0),o([ve()],Gi.prototype,"entityId",void 0),o([be()],Gi.prototype,"_knob",void 0),o([be()],Gi.prototype,"_active",void 0),o([be()],Gi.prototype,"_error",void 0),Gi=Fi=o([_e("dc-remote")],Gi);let Yi=class extends Hi{constructor(){super(...arguments),this._mode="all",this._selected=Li,this._zones=[],this._repeats=1,this._remote=!1,this._pointShapes={shapes:[]},this._sending=!1}willUpdate(e){super.willUpdate?.(e);const t=this.model?.floorId;e.has("model")&&void 0!==t&&(void 0!==this._mapId&&t!==this._mapId&&(this._selected=Li,this._zones=[],this._target=void 0),this._mapId=t)}mapState(){if("point"!==this._mode)return{shapes:this._zones,selected:this._selected,hideRestrictions:!1};const e=this._target;return this._pointShapes.target!==e&&(this._pointShapes={target:e,shapes:e?[e]:[]}),{shapes:this._pointShapes.shapes,selected:this._selected,hideRestrictions:!1}}onMapTap(e){if("point"===this._mode)return void(this._target=((e,t)=>({id:Ai(),kind:"point",style:"target",points:[Math.round(e),Math.round(t),Math.round(e),Math.round(t)]}))(e.mm[0],e.mm[1]));if("rooms"!==this._mode||!e.room)return;const t=new Set(this._selected);t.has(e.room)?t.delete(e.room):t.add(e.room),this._selected=t}onShapeChange(e){"point"!==e.kind?this._zones=this._zones.map(t=>t.id===e.id?e:t):this._target=e}onShapeDelete(e){this._zones=this._zones.filter(t=>t.id!==e.id)}selectRoom(e){"rooms"!==this._mode&&this._setMode("rooms"),this._selected.has(e)||(this._selected=new Set([...this._selected,e]))}_setMode(e){this._mode=e,"rooms"!==e&&(this._selected=Li),"zone"!==e&&(this._zones=[]),"point"!==e&&(this._target=void 0),"zone"!==e||this._zones.length||this._addZone()}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[e,t]=this.mapView.centerMm(),i=300*this._zones.length;this._zones=[...this._zones,Si(e+i,t-i,1500,"zone")]}async _start(){const e=this.vacuum;e&&this.hass&&(St(e)||"all"===this._mode?await Ee(this.hass,"start",e.entity_id):"zone"===this._mode&&this._zones.length?await Te(this.hass,"vacuum_clean_zone",e.entity_id,{zone:this._zones.map(Di),repeats:this._repeats}):"rooms"===this._mode&&this._selected.size&&await Te(this.hass,"vacuum_clean_segment",e.entity_id,{segments:[...this._selected],repeats:this._repeats}))}async _point(e){const t=this.vacuum,i=this._target;if(!t||!i||!this.hass||this._sending)return;const[o,a]=i.points;this._sending=!0;try{e?await Te(this.hass,"vacuum_clean_spot",t.entity_id,{points:[[o,a]],repeats:this._repeats}):await Te(this.hass,"vacuum_goto",t.entity_id,{x:o,y:a})}catch{}finally{this._sending=!1}}_call(e){const t=this.vacuum;t&&this.hass&&Ee(this.hass,e,t.entity_id).catch(()=>{})}_renderModes(){return["cleangenius","cleaning_mode","water_volume","wetness_level","mop_pad_humidity","cleaning_route","mopping_mode"].map(e=>{const t=this.entity("select",e);if(!Wi(t))return Y;const i=t.attributes.options;return ji(Y,Zi(t,this.device?.name),i.map(e=>({value:e,label:this.format(t,e)})),t.state,e=>this.hass?.callService("select","select_option",{entity_id:t.entity_id,option:e}))})}_renderSuction(){const e=this.entity("select","suction_level"),t=e?.attributes.options??[];return e&&t.length?ji(kt(dt,18),this.t("suction"),t.map(t=>({value:t,label:this.format(e,t)})),e.state,t=>this.hass?.callService("select","select_option",{entity_id:e.entity_id,option:t})):Y}_renderRoomList(){return Ni(this.model?.rooms??[],this._selected,this.t("mode_rooms"),e=>this.onMapTap(e))}_renderShortcuts(){const e=Object.entries(this.device?.entities.button??{}).map(([e,t])=>({id:Number(/^shortcut_(\d+)$/.exec(e)?.[1]),state:this.hass?.states[t]})).filter(e=>Number.isFinite(e.id)&&Wi(e.state));if(!e.length)return Y;const t=je(this.hass);return F`
      <div class="row-label">${this.t("shortcuts")}</div>
      <div class="actions">
        ${e.map(({id:e,state:i})=>{const o=Zi(i,this.device?.name);return F`<span class="shortcut">
            <button class="btn outline" @click=${()=>this.hass?.callService("button","press",{entity_id:i.entity_id})}>${o}</button>
            ${t?F`<button class="btn icon-only" title=${this.t("rename")} aria-label=${`${this.t("rename")} ${o}`} @click=${()=>this._renameShortcut(e,o)}>
                    ${kt(vt,16)}
                  </button>
                  <button class="btn icon-only" title=${this.t("delete")} aria-label=${`${this.t("delete")} ${o}`} @click=${()=>this._deleteShortcut(e,o)}>
                    ${kt(ct,16)}
                  </button>`:Y}
          </span>`})}
      </div>
      ${this._shortcutError?F`<div role="status" aria-live="polite" class="message error">${this._shortcutError}</div>`:Y}
    `}async _shortcutCall(e,t){const i=this.vacuum?.entity_id;if(i&&this.hass){this._shortcutError=void 0;try{await Te(this.hass,e,i,t)}catch(e){this._shortcutError=this.t("error_prefix",{error:Ke(e,this.hass)})}}}_renameShortcut(e,t){const i=prompt(this.t("shortcut_rename_prompt",{name:t}),t)?.trim();i&&i!==t&&this._shortcutCall("vacuum_rename_shortcut",{shortcut_id:e,shortcut_name:i})}_deleteShortcut(e,t){confirm(this.t("shortcut_delete_confirm",{name:t}))&&this._shortcutCall("vacuum_delete_shortcut",{shortcut_id:e})}_renderRemote(){const e=this.vacuum;return F`
      <button class="btn ${this._remote?"primary":""}" @click=${()=>this._remote=!this._remote}>
        ${kt("M6,9H8V11H10V13H8V15H6V13H4V11H6V9M18.5,9A1.5,1.5 0 0,1 20,10.5A1.5,1.5 0 0,1 18.5,12A1.5,1.5 0 0,1 17,10.5A1.5,1.5 0 0,1 18.5,9M15.5,12A1.5,1.5 0 0,1 17,13.5A1.5,1.5 0 0,1 15.5,15A1.5,1.5 0 0,1 14,13.5A1.5,1.5 0 0,1 15.5,12M17,5A7,7 0 0,1 24,12A7,7 0 0,1 17,19C15.04,19 13.27,18.2 12,16.9C10.73,18.2 8.96,19 7,19A7,7 0 0,1 0,12A7,7 0 0,1 7,5H17M7,7A5,5 0 0,0 2,12A5,5 0 0,0 7,17C8.64,17 10.09,16.21 11,15H13C13.91,16.21 15.36,17 17,17A5,5 0 0,0 22,12A5,5 0 0,0 17,7H7Z",18)} ${this.t("remote_control")}
      </button>
      ${this._remote&&e?F`<div class="hint center">${this.t("remote_hint")}</div>
            <dc-remote .hass=${this.hass} .entityId=${e.entity_id}></dc-remote>`:Y}
    `}render(){const e=this.vacuum;if(!e)return Y;const t=At(e),i=St(e),o="zone"===this._mode?this._zones.length:this._selected.size,a=i||"all"===this._mode||"point"!==this._mode&&o>0,r=i?this.t("resume"):"rooms"===this._mode&&o?this.t("clean_rooms",{count:o}):"zone"===this._mode&&o?this.t("clean_zones",{count:o}):this.t("start"),s=[["all",this.t("mode_all")],["rooms",this.t("mode_rooms")],["zone",this.t("mode_zone")],["point",this.t("mode_point")]],n=[this._renderSuction(),...this._renderModes()].filter(e=>e!==Y);return F`
      <div class="block">
      <h3 class="block-title">${kt(it,18)} ${this.t("block_clean")}</h3>
      <div class="segmented">
        ${s.map(([e,t])=>F`<button class=${this._mode===e?"on":""} aria-pressed=${this._mode===e?"true":"false"} @click=${()=>this._setMode(e)}>${t}</button>`)}
      </div>
      ${"rooms"!==this._mode||o?Y:F`<div class="hint center">${this.t("select_rooms")}</div>`}
      ${"rooms"===this._mode?this._renderRoomList():Y}
      ${"zone"===this._mode?F`<div class="actions" style="align-items:center;justify-content:space-between;flex-wrap:nowrap">
            <span class="hint">${this.t("zone_hint")}</span>
            <button class="btn outline" ?disabled=${this._zones.length>=5} @click=${this._addZone}>
              ${kt(ft,18)} ${this.t("add_zone")}
            </button>
          </div>`:Y}
      ${"point"===this._mode?F`<div class="hint center">${this._target?this.t("point_ready"):this.t("point_hint")}</div>
            <div class="actions" style="flex-wrap:nowrap">
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!zt(e)} @click=${()=>this._point(!1)}>${kt(ut,18)} ${this.t("go_here")}</button>
              <button class="btn primary big" ?disabled=${!this._target||this._sending||!zt(e)} @click=${()=>this._point(!0)}>${kt(ot,18)} ${this.t("clean_spot")}</button>
            </div>`:Y}
      ${"all"!==this._mode?Pi(kt(yt,18),this.t("passes"),this._repeats,e=>this._repeats=e):Y}
      <div class="actions" style="flex-wrap:nowrap">
        ${"pause"===t.main.service?F`<button class="btn primary big" ?disabled=${!t.main.enabled} @click=${()=>this._call("pause")}>${kt(gt)} ${this.t("pause")}</button>`:F`<button class="btn primary big" ?disabled=${!a||!t.main.enabled} @click=${()=>this._start().catch(()=>{})}>${kt(bt)} ${r}</button>`}
        <button class="btn icon-only" title=${this.t("stop")} aria-label=${this.t("stop")} ?disabled=${!t.stop.enabled} @click=${()=>this._call("stop")}>${kt(xt)}</button>
        ${t.dock.visible?F`<button class="btn icon-only" title=${this.t("dock")} aria-label=${this.t("dock")} ?disabled=${!t.dock.enabled} @click=${()=>this._call("return_to_base")}>
              ${kt(pt)}
            </button>`:Y}
      </div>
      </div>
      ${n.length?F`<div class="block"><h3 class="block-title">${kt(dt,18)} ${this.t("block_clean_settings")}</h3>${n}</div>`:Y}
      ${this._renderShortcuts()!==Y?F`<div class="block">${this._renderShortcuts()}</div>`:Y}
      <div class="block">${this._renderRemote()}</div>
    `}};Yi.styles=Vi,o([be()],Yi.prototype,"_mode",void 0),o([be()],Yi.prototype,"_selected",void 0),o([be()],Yi.prototype,"_zones",void 0),o([be()],Yi.prototype,"_repeats",void 0),o([be()],Yi.prototype,"_remote",void 0),o([be()],Yi.prototype,"_target",void 0),o([be()],Yi.prototype,"_sending",void 0),o([be()],Yi.prototype,"_shortcutError",void 0),Yi=o([_e("dc-clean-section")],Yi);const Ji=(e,t)=>{const i=e.carpets?.[t],o=e.carpetEllipses[t]?1:0;if(!i)return{ellipse:o};const[a,r]=(e=>[e.reduce((e,t)=>e+t[0],0)/e.length,e.reduce((e,t)=>e+t[1],0)/e.length])(i),s=e.carpetInfo.find(e=>1===e.objectType&&e.x===a&&e.y===r);return s?null==s.type?{carpetId:s.id,ellipse:o}:{carpetId:s.id,ellipse:o,carpetType:s.type}:{ellipse:o}},Qi=(e,t)=>{const i=e.meta?.carpetId,o=null!=i&&-1!==i?t?.carpetInfo.find(e=>1===e.objectType&&e.id===i)?.type:void 0;return o??e.meta?.carpetType??7},Xi=(e,t)=>e.filter(e=>"carpet"===e.style).map(e=>[...Di(e),e.meta?.carpetId??-1,e.meta?.ellipse??0,Qi(e,t)]),eo=e=>{const t=e.map(e=>e[0]),i=e.map(e=>e[1]);return[Math.min(...t),Math.min(...i),Math.max(...t),Math.max(...i)]},to=e=>[...e.zones.map(e=>({id:Ai(),kind:"rect",style:"no-go",points:e.slice(0,4)})),...e.no_mops.map(e=>({id:Ai(),kind:"rect",style:"no-mop",points:e.slice(0,4)})),...e.walls.map(e=>({id:Ai(),kind:"line",style:"wall",points:e.slice(0,4)}))],io=e=>[...to({zones:e.noGo.map(eo),no_mops:e.noMop.map(eo),walls:e.walls}),...(e.carpets??[]).map((t,i)=>({id:Ai(),kind:"rect",style:"carpet",points:eo(t),meta:Ji(e,i)})),...(e.virtualThresholds??[]).map(e=>({id:Ai(),kind:"line",style:"threshold",points:e.slice(0,4)})),...(e.curtains??[]).map(e=>({id:Ai(),kind:"line",style:"curtain",points:e.slice(0,4)})),...e.furnitures.map(e=>({id:Ai(),kind:"rect",style:"furniture",points:[e.x-e.width/2,e.y-e.height/2,e.x+e.width/2,e.y+e.height/2].map(Math.round),meta:{type:e.type,angle:e.angle,scale:e.scale,segmentId:e.segmentId,furnitureId:e.furnitureId,editType:e.editType}}))],oo=e=>e.filter(e=>"furniture"===e.style).map(e=>{const[t,i,o,a]=Di(e),r=e.meta??{};return[r.furnitureId??-1,r.type??4,r.segmentId??0,o-t,a-i,Math.round((t+o)/2),Math.round((i+a)/2),r.angle??0,r.scale??1,r.editType??0,1]}),ao=(e,t)=>({carpets:Xi(e,t),thresholds:e.filter(e=>"threshold"===e.style).map(Di),curtains:e.filter(e=>"curtain"===e.style).map(Di),furnitures:oo(e)}),ro=e=>{const t=t=>e.filter(e=>e.style===t).map(Di);return{walls:t("wall"),zones:t("no-go"),no_mops:t("no-mop")}},so=["no-go","no-mop","wall"],no=(e,t)=>JSON.stringify(e)===JSON.stringify(t),lo="Dreame Control",co="dc-schedules-changed",ho=()=>window.dispatchEvent(new Event(co)),po=(e,t,i)=>null!=e&&t&&t.mapId!==t.floorId&&e===t.mapId&&i?.length&&!i.includes(e)?t.floorId:e,uo=(e,t,i)=>"all"!==e.mode&&po(e.mapId,t,i)!==e.mapId,_o=(e,t,i)=>!!e.simple&&(uo(e.simple,t,i)||(e=>{const t=e?.actions??e?.action??[];return Array.isArray(t)&&t.some(e=>"dc:wait_away"===e?.alias&&e.wait_template===xo)})(e.config)),mo=(e,t)=>`${e} ${t}`,go=(e,t)=>e?.name?.trim()||t,vo=(e,t)=>[].concat(t).some(t=>e.name===mo(t,e.time))?"":e.name,bo=e=>(e?.attributes.maps??[]).map(e=>Number(e?.id)).filter(e=>Number.isFinite(e)),fo=e=>"string"==typeof e&&/^[a-z0-9_]+$/.test(e),yo=["mon","tue","wed","thu","fri","sat","sun"],wo=(e,t)=>({vacuum:t,suction:e.entities.select?.suction_level,history:e.entities.sensor?.cleaning_history}),xo="{{ states('zone.home') | int(0) == 0 }}",$o=e=>String(e).padStart(2,"0"),ko=["segments","zone","repeats"],zo=(e,t,i,o)=>{const a={trigger:"time",at:e.time.length>5?e.time:`${e.time}:00`};e.days.length&&e.days.length<7&&(a.weekday=[...e.days].sort().map(e=>yo[e]));const r=[];"skip"===e.presence&&r.push({alias:"dc:away",condition:"numeric_state",entity_id:"zone.home",below:1}),e.notToday&&t.history&&r.push({alias:"dc:not_today",condition:"template",value_template:`{{ states('${t.history}') in ['unknown', 'unavailable'] or as_local(as_datetime(states('${t.history}'))).date() != now().date() }}`}),"all"!==e.mode&&null!=e.mapId&&r.push({alias:"dc:map",condition:"template",value_template:`{{ state_attr('${t.vacuum}', 'selected_map_id') | int(-1) == ${e.mapId} }}`});const s=[];"wait"===e.presence&&s.push({alias:"dc:wait_away",wait_template:"{{ states('zone.home') | int(-1) == 0 }}",timeout:`${$o(e.waitHours)}:00:00`,continue_on_timeout:!1}),e.suction&&t.suction&&s.push({alias:"dc:suction",action:"select.select_option",target:{entity_id:t.suction},data:{option:e.suction}});const n={entity_id:t.vacuum};return"rooms"===e.mode&&e.rooms.length?s.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_segment",target:n,data:{segments:e.rooms,repeats:e.repeats}}):"zone"===e.mode&&e.zones.length?s.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_zone",target:n,data:{zone:e.zones,repeats:e.repeats}}):s.push({alias:"dc:clean",action:"vacuum.start",target:n}),{id:i,alias:e.name.trim()||o,description:lo,triggers:[a],conditions:r,actions:s,mode:"single"}},Ao=(e,t)=>{if(!e)return t;const i=e=>new Map((e??[]).filter(e=>e?.alias).map(e=>[e.alias,e])),o=t.triggers[0],a={...(e.triggers??e.trigger??[])[0]??{},...o};delete a.platform,o.weekday||delete a.weekday;const r=i(e.conditions??e.condition),s=t.conditions.map(e=>"dc:map"===e.alias?e:r.get(e.alias)??e),n=i(e.actions??e.action),l=t.actions.map(e=>{const t=n.get(e.alias);if(!t)return e;switch(e.alias){case"dc:wait_away":return{...t,timeout:e.timeout,...t.wait_template===xo?{wait_template:e.wait_template}:{}};case"dc:suction":return{...t,data:{...t.data,option:e.data.option}};case"dc:clean":{const i=(t.action??t.service)===e.action&&t.data?{...t.data}:{};for(const e of ko)delete i[e];const o={...t,action:e.action,data:e.data?{...i,...e.data}:void 0};return delete o.service,e.data||delete o.data,o}default:return t}}),c={...e,alias:t.alias,triggers:[a],conditions:s,actions:l};return delete c.trigger,delete c.condition,delete c.action,c},So=e=>{const t=null==e?[]:Array.isArray(e)?e:[e];return t.every(e=>!!e&&"object"==typeof e&&!Array.isArray(e))?t:void 0},Co=e=>{if(!e||"object"!=typeof e)return;const t=So(e.triggers??e.trigger),i=So(e.conditions??e.condition),o=So(e.actions??e.action);if(!t||!i||!o)return;if(1!==t.length)return;const a=t[0];if("time"!==(a.trigger??a.platform)||"string"!=typeof a.at||!/^\d{2}:\d{2}(:\d{2})?$/.test(a.at))return;if(null!=e.alias&&"string"!=typeof e.alias)return;const r=[...i,...o].map(e=>e.alias).filter(e=>"string"==typeof e&&e.startsWith("dc:"));if(new Set(r).size!==r.length)return;const s={name:"",time:"10:00",days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",waitHours:2,notToday:!1,mapId:null};if(s.name=e.alias??"",s.time=a.at.length>5&&!a.at.endsWith(":00")?a.at:a.at.slice(0,5),s.days=a.weekday?(Array.isArray(a.weekday)?a.weekday:[a.weekday]).map(e=>yo.indexOf(e)):[0,1,2,3,4,5,6],s.days.includes(-1))return;for(const e of i)if("dc:away"===e.alias)s.presence="skip";else if("dc:not_today"===e.alias)s.notToday=!0;else{if("dc:map"!==e.alias)return;{const t=/==\s*(\d+)/.exec(String(e.value_template??""));if(!t)return;s.mapId=Number(t[1])}}let n=!1;for(const e of o)if("dc:wait_away"===e.alias){s.presence="wait";const t=Do(e.timeout);if(void 0===t)return;s.waitHours=t}else if("dc:suction"===e.alias){const t=e.data?.option??null;if(null!==t&&"string"!=typeof t)return;s.suction=t}else{if("dc:clean"!==e.alias)return;{n=!0;const t=e.action??e.service;if(s.repeats=e.data?.repeats??1,!Number.isInteger(s.repeats))return;if("dreame_control.vacuum_clean_segment"===t){s.mode="rooms";const t=[].concat(e.data?.segments??[]);if(!t.every(e=>Number.isInteger(e)))return;s.rooms=t}else if("dreame_control.vacuum_clean_zone"===t){s.mode="zone";const t=e.data?.zone??[];if(!Array.isArray(t)||!t.every(e=>{return t=e,i=4,Array.isArray(t)&&(void 0===i||t.length===i)&&t.every(e=>"number"==typeof e&&Number.isFinite(e));var t,i}))return;s.zones=t}else if("vacuum.start"!==t)return}}return n?s:void 0},Do=e=>{let t;if(null==e)return;if("number"==typeof e)t=e;else if("string"==typeof e){const i=e.split(":").map(Number);if(i.some(e=>!Number.isFinite(e)))return;const[o=0,a=0,r=0]=i;t=3600*o+60*a+r}else{if("object"!=typeof e)return;{const i=e;t=86400*Number(i.days??0)+3600*Number(i.hours??0)+60*Number(i.minutes??0)+Number(i.seconds??0)+Number(i.milliseconds??0)/1e3}}const i=t/3600;return Number.isInteger(i)&&i>=1?i:void 0},Mo=e=>e.sort((e,t)=>(e.simple?.time??"99").localeCompare(t.simple?.time??"99")||e.name.localeCompare(t.name)),Ro=async(e,t)=>{if(!je(e))return(async(e,t)=>{const{automations:i}=await e.callWS({type:`${$e}/schedules/list`,entry_id:t.entry_id});return Mo(i.map(t=>{const i=e.states[t.entity_id],o=t.config??void 0;return{entityId:t.entity_id,id:o?.id??t.id??i?.attributes.id,name:i?.attributes.friendly_name??t.name??o?.alias??t.entity_id,enabled:"on"===i?.state,lastTriggered:i?.attributes.last_triggered??void 0,config:o,simple:o?.id?Co(o):void 0}}))})(e,t);const i=await Promise.all((t.device_ids??[]).map(t=>e.callWS({type:"search/related",item_type:"device",item_id:t}))),o=[...new Set(i.flatMap(e=>e.automation??[]))],a=await Promise.all(o.map(t=>Eo(e,t))),r=o.map((t,i)=>{const o=e.states[t],{config:r,fromFile:s}=a[i];return{entityId:t,id:r?.id??o?.attributes.id,name:o?.attributes.friendly_name??r?.alias??t,enabled:"on"===o?.state,lastTriggered:o?.attributes.last_triggered??void 0,config:r,simple:r?.id&&s?Co(r):void 0}});return Mo(r)},Eo=async(e,t)=>{const i=e.states[t]?.attributes.id;if(fo(i)&&je(e))try{const t=await e.callApi("GET",`config/automation/config/${encodeURIComponent(i)}`);if(t&&"object"==typeof t)return{config:{...t,id:t.id??i},fromFile:!0}}catch{}const o=await e.callWS({type:"automation/config",entity_id:t}).then(e=>e.config).catch(()=>{});return{config:o,fromFile:!1}},To="automation entity not found",Lo=async(e,t,i)=>{try{const{label:o,category:a}=await(async e=>{const t=await e.callWS({type:"config/label_registry/list"}),i=t.find(e=>e.name===lo)?.label_id??(await e.callWS({type:"config/label_registry/create",name:lo,icon:"mdi:robot-vacuum"})).label_id,o=await e.callWS({type:"config/category_registry/list",scope:"automation"}),a=o.find(e=>e.name===lo)?.category_id??(await e.callWS({type:"config/category_registry/create",scope:"automation",name:lo,icon:"mdi:robot-vacuum"})).category_id;return{label:i,category:a}})(e),r=await(async(e,t,i)=>{for(let o=0;o<20;o++){const a=(i?.()??e).states,r=Object.keys(a).find(e=>e.startsWith("automation.")&&a[e].attributes.id===t);if(r)return e.callWS({type:"config/entity_registry/get",entity_id:r});if(10===o||19===o){const i=(await e.callWS({type:"config/entity_registry/list"})).find(e=>"automation"===e.platform&&e.unique_id===t);if(i)return i}await new Promise(e=>setTimeout(e,500))}})(e,t,i);if(!r)return To;const s=r.labels??[],n={};return s.includes(o)||(n.labels=[...s,o]),r.categories?.automation||(n.categories={...r.categories,automation:a}),void(Object.keys(n).length&&await e.callWS({type:"config/entity_registry/update",entity_id:r.entity_id,...n}))}catch(e){return e?.message??String(e)}},Io=async(e,t,i)=>(await e.callApi("POST",`config/automation/config/${encodeURIComponent(String(t.id))}`,t),Lo(e,String(t.id),i));let Ho=0;const Vo=()=>`dreame_control_${Date.now().toString(36)}_${(Ho++).toString(36)}`,No=e=>{const t=e?`/config/automation/edit/${e}`:"/config/automation/dashboard";history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))},jo=(e,t)=>{const i=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:t,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(e).map(e=>[e.type,Number(e.value)]));return Date.UTC(i.year,i.month-1,i.day,i.hour,i.minute)},Po=(e,t)=>{const i=e-(jo(new Date(e),t)-e);return new Date(i-(jo(new Date(i),t)-e))},qo=(e,t=new Date,i)=>{if(!e.days.length)return;const o=i||Intl.DateTimeFormat().resolvedOptions().timeZone,[a,r]=e.time.split(":").map(Number),s=new Date(jo(t,o));for(let i=0;i<8;i++){const n=Date.UTC(s.getUTCFullYear(),s.getUTCMonth(),s.getUTCDate()+i,a,r),l=(new Date(n).getUTCDay()+6)%7,c=Po(n,o);if(c>t&&e.days.includes(l))return c}},Oo=e=>"server"===e?.locale?.time_zone?e.config?.time_zone:void 0,Zo=(e,t,i)=>("number"==typeof t?new Date(1e3*t):t).toLocaleString((e=>e?.locale?.language??e?.language)(e),{...i,timeZone:Oo(e)}),Wo={s:1/60,min:1,h:60,d:1440},Ko=e=>{const t=Number(e?.state);if(e&&Number.isFinite(t))return t*(Wo[String(e.attributes.unit_of_measurement??"min")]??1)},Uo=(e,t)=>{const i=e?.config?.time_zone,o=Intl.DateTimeFormat().resolvedOptions().timeZone;return i&&o&&i!==o?i:void 0},Fo={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},Bo=["cleaning","paused","returning"];let Go=class extends pe{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(e,t){return xe(this.hass,e,t)}async _reload(){var e,t;if(this.hass&&this.device)try{this._info=await(e=this.hass,t=this.device.entry_id,e.callWS({type:`${$e}/maps/list`,entry_id:t}))}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}}_vacuum(){const e=this.device&&De(this.device);return e?this.hass?.states[e]:void 0}_mapName(e){const t=this._vacuum()?.attributes.maps;return t?.find(t=>t.id===e.map_id)?.name??e.custom_name??this._t("map_n",{n:e.map_index})}_date(e){return e?Zo(this.hass,e,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(e){const t=this._vacuum();return t&&"unavailable"!==t.state?Bo.includes(t.state):e.running}_emitPreview(e){this.dispatchEvent(new CustomEvent("preview",{detail:e,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(e,t){if(this._preview?.mapId===e.map_id&&this._preview.index===t.index)return void this.clearPreview();this._preview={mapId:e.map_id,index:t.index};const i=++this._previewSeq;this._busy=!0,this._message=void 0;try{const i=await(o=this.hass,a=this.device.entry_id,r=e.map_id,s=t.index,n=t.name,o.callWS({type:`${$e}/map/recovery`,entry_id:a,map_id:r,index:s,...n?{name:n}:{}}));if(this._preview?.mapId!==e.map_id||this._preview.index!==t.index)return;this._emitPreview({model:new Pt(i.map,Re(i.map,i.names,this._vacuum())),label:`${this._mapName(e)} · ${this._date(t.ts)}`})}catch(i){if(this._preview?.mapId!==e.map_id||this._preview.index!==t.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:Ke(i,this.hass)}),error:!0},"recovery_changed"===i.code&&await this._reload()}finally{i===this._previewSeq&&(this._busy=!1)}var o,a,r,s,n}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const e=++this._previewSeq;this._busy=!0;try{const e=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new Pt(e.map,e.names,!1,!0),label:this._t("wifi_map")})}catch(e){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}finally{e===this._previewSeq&&(this._busy=!1)}}async _deleteMap(e,t){let i=0;try{i=(o=await Ro(this.hass,this.device),a=e.map_id,o.filter(e=>e.simple&&"all"!==e.simple.mode&&e.simple.mapId===a)).length}catch{}var o,a;await this._do({op:"delete",map_id:e.map_id},i?this._t("delete_map_confirm_schedules",{name:t,count:i}):this._t("delete_map_confirm",{name:t}))}async _fullMapping(){const e=this.device?.entities.button?.start_mapping;if(e&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:e}),this._message={text:this._t("full_mapping_started")}}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(e,t,i){if(!t||confirm(t)){this._busy=!0,this._message=void 0;try{let t=null;try{t=await Ue(this.hass,this.device.entry_id,e)}catch(t){const i=t.code;if("restore"!==e.op||"backup_failed"!==i)throw t;if(!confirm(this._t("restore_without_backup_confirm",{error:Ke(t)})))return;await Ue(this.hass,this.device.entry_id,{...e,skip_backup:!0})}this._message={text:!1===t?.confirmed?this._t("saved_unconfirmed"):i??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0},"recovery_changed"===e.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}_renderMap(e,t){const i=this._mapName(e),o=this._running(t);return F`
      <div class="item">
        <div class="grow">
          ${this._renaming===e.map_id?F`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${e=>this._name=e.target.value}
              />`:F`<div class="title">${i}</div>`}
          ${e.selected?F`<div class="sub">${this._t("map_active")}</div>`:Y}
        </div>
        ${this._renaming===e.map_id?F`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:e.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:F`
              ${t.multi_map&&!e.selected?F`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:e.map_id})}>${this._t("use_map")}</button>`:Y}
              <button class="btn" @click=${()=>(this._renaming=e.map_id,this._name=i)}>${this._t("rename")}</button>
              ${t.maps.length>1?F`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._deleteMap(e,i)}>${this._t("delete")}</button>`:Y}
            `}
      </div>
      ${t.can_recover&&e.recovery.length?F`<div class="row-label">${this._t("recovery_title",{name:i})}</div>
            <div class="list">
              ${e.recovery.map(t=>{const i=this._preview?.mapId===e.map_id&&this._preview.index===t.index;return F`<div class="item ${i?"active":""}">
                  <button class="grow row-button" aria-pressed=${i?"true":"false"} @click=${()=>this._togglePreview(e,t)}>
                    <div class="title">${this._date(t.ts)}</div>
                    <div class="sub">${this._t(Fo[t.type]??"recovery_auto")}</div>
                  </button>
                  ${i?F`<button
                        class="btn primary"
                        ?disabled=${this._busy||o}
                        @click=${i=>{i.stopPropagation(),this._do({op:"restore",map_id:e.map_id,index:t.index,...t.name?{name:t.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:F`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:Y}
    `}render(){const e=this._info;if(!e)return F`<div class="hint center">…</div>`;const t=this._running(e);return F`
      <div class="list">${e.maps.map(t=>this._renderMap(t,e))}</div>
      ${t?F`<div class="hint">${this._t("maps_running")}</div>`:Y}
      ${this.device?.capabilities?.wifi_map?F`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._busy} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?F`<div class="hint">${this._t("wifi_legend")}</div>`:Y}`:Y}
      <button
        class="btn outline"
        ?disabled=${this._busy||t}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping?F`<button class="btn outline" ?disabled=${this._busy||t} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`:Y}
      ${this._message?.text?F`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:Y}
    `}};Go.styles=[Vi,c`
      .row-button {
        background: none;
        border: none;
        padding: 0;
        margin: 0;
        text-align: start;
        color: inherit;
        font: inherit;
        cursor: pointer;
        border-radius: 8px;
      }
      .row-button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
    `],o([ve({attribute:!1})],Go.prototype,"hass",void 0),o([ve({attribute:!1})],Go.prototype,"device",void 0),o([be()],Go.prototype,"_info",void 0),o([be()],Go.prototype,"_preview",void 0),o([be()],Go.prototype,"_renaming",void 0),o([be()],Go.prototype,"_name",void 0),o([be()],Go.prototype,"_busy",void 0),o([be()],Go.prototype,"_message",void 0),Go=o([_e("dc-maps-panel")],Go);const Yo=[{type:1,label:"fur_single_bed",w:900,h:2e3},{type:2,label:"fur_double_bed",w:1600,h:2e3},{type:3,label:"fur_armchair",w:800,h:800},{type:4,label:"fur_sofa2",w:1500,h:900},{type:5,label:"fur_sofa3",w:2100,h:900},{type:6,label:"fur_dining_table",w:1600,h:900},{type:8,label:"fur_coffee_table",w:1100,h:600},{type:9,label:"fur_toilet",w:400,h:700},{type:11,label:"fur_pet_bed",w:700,h:600},{type:12,label:"fur_food_bowl",w:300,h:300},{type:14,label:"fur_fridge",w:700,h:700},{type:15,label:"fur_washing_machine",w:600,h:600},{type:18,label:"fur_tv_cabinet",w:1800,h:450},{type:21,label:"fur_wardrobe",w:1500,h:600},{type:26,label:"fur_table",w:1200,h:700}],Jo=2e4,Qo=[];let Xo=class extends Hi{constructor(){super(...arguments),this._tool="no-go",this._shapes=[],this._dirty=!1,this._busy=!1,this._rooms=Li,this._name="",this._splitShapes={shapes:[]},this._furnitureType=4}isDirty(){return this._dirty}willUpdate(e){if(e.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._rooms=Li,this._roomAction=void 0,this._splitLine=void 0,this._roomPending=void 0),e.has("model")&&this.model&&(this._mapId=this.model.floorId),e.has("model")&&this.model&&!this._dirty){const e=ro(io(this.model));if(this._pending&&Date.now()<this._pending.until&&!no(e,this._pending.data))return;this._pending=void 0;no(e,ro(this._shapes))&&JSON.stringify(ao(io(this.model),this.model))===JSON.stringify(ao(this._shapes,this.model))||(this._shapes=io(this.model))}}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if("maps"===this._tool)return{shapes:Qo,selected:Li,hideRestrictions:!1,override:this._preview};if("rooms"===this._tool){const e=this._splitLine;return this._splitShapes.line!==e&&(this._splitShapes={line:e,shapes:e?[e]:Qo}),{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1}}return{shapes:this._shapes,selected:Li,hideRestrictions:!0}}onMapTap(e){if("rooms"!==this._tool||!e.room||"split"===this._roomAction)return;const t=new Set(this._rooms);t.has(e.room)?t.delete(e.room):(t.add(e.room),t.size>2&&t.delete(t.values().next().value)),this._rooms=t,this._roomAction=void 0}onShapeChange(e){"split"!==e.style?(this._shapes=this._shapes.map(t=>t.id===e.id?e:t),this._dirty=!0):this._splitLine=e}onShapeDelete(e){if("split"===e.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(t=>t.id!==e.id),this._dirty=!0}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(e){this._setTool("rooms"),this._rooms=new Set([e])}_setTool(e){this._tool=e,this._preview=void 0,this._rooms=Li,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0}_add(){if(!this.mapView)return;const[e,t]=this.mapView.centerMm();if("furniture"===this._tool){const i=Yo.find(e=>e.type===this._furnitureType),[o,a]=this.model?this.model.toScreen(e,t):[0,0],r=this.model?.roomAt(o,a)??0;return this._shapes=[...this._shapes,{id:Ai(),kind:"rect",style:"furniture",points:[e-i.w/2,t-i.h/2,e+i.w/2,t+i.h/2].map(Math.round),meta:{type:i.type,angle:0,scale:1,segmentId:r,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const i="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?Ci(e,t,1e3,this._tool):Si(e,t,1e3,this._tool);this._shapes=[...this._shapes,i],this._dirty=!0}_discard(){this.model&&(this._shapes=io(this.model)),this._dirty=!1,this._message=void 0}async _run(e,t){this._busy=!0,this._message=void 0;try{return await e(),this._message={text:t},!0}catch(e){return this._message={text:this.t("error_prefix",{error:Ke(e,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const e=ro(this._shapes),t=((e,t)=>!e||!no(ro(io(e)),t))(this.model,e);if(t&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const i=this.model?ao(io(this.model),this.model):void 0,o=ao(this._shapes,this.model),a=e=>!!i&&JSON.stringify(i[e])!==JSON.stringify(o[e]);if((a("furnitures")||a("curtains"))&&!confirm(this.t("experimental_confirm")))return;const r={...a("furnitures")?{furnitures:o.furnitures}:{},...a("curtains")?{curtains:o.curtains}:{},...a("carpets")?{carpets:o.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...a("thresholds")?{virtual_thresholds:o.thresholds}:{}};this._busy=!0,this._message=void 0;let s=!1;try{const i=t?await Le(this.hass,this.device.entry_id,e,this._mapId):void 0;s=t,Object.keys(r).length&&await this._saveObjects(r),this._message={text:!1===i?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},t&&(this._pending={data:e,until:Date.now()+Jo}),this._dirty=!1,this._history=void 0}catch(t){const i=Ke(t,this.hass);this._message={text:s?this.t("saved_partial",{error:i}):this.t("error_prefix",{error:i}),error:!0},s&&(this._pending={data:e,until:Date.now()+Jo})}finally{this._busy=!1}}async _saveObjects(e){try{await Ie(this.hass,this.device.entry_id,e,this._mapId)}catch(t){if("backup_failed"!==t.code||!confirm(this.t("backup_failed_confirm",{error:Ke(t)})))throw t;await Ie(this.hass,this.device.entry_id,e,this._mapId,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._run(async()=>{this._history=await He(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(e){if(!this.hass||!this.device)return;if(this._dirty&&!confirm(this.t("restore_discard_confirm")))return;let t=!0;if(await this._run(async()=>{var i,o,a;t=!1!==(await(i=this.hass,o=this.device.entry_id,a=e.id,i.callWS({type:`${$e}/history/restore`,entry_id:o,snapshot_id:a})))?.confirmed},this.t("restored"))){t||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:e.data,until:Date.now()+Jo},this._dirty=!1,this._history=void 0;const i=(this.model?io(this.model):this._shapes).filter(e=>!so.includes(e.style));this._shapes=[...to(e.data),...i]}}_room(e){return this.model?.rooms.find(t=>t.id===e)}_startAction(e){this._roomAction=e,this._message=void 0;const[t]=[...this._rooms];if("rename"===e&&(this._name=this._room(t)?.name??""),"split"===e){const e=this._room(t);e&&(this._splitLine={...Ci(e.x,e.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const e=[...this._rooms];let t;if("rename"===this._roomAction&&this._name.trim()&&(t={op:"rename",segment:e[0],name:this._name.trim()}),"merge"===this._roomAction&&2===e.length&&(t={op:"merge",segments:e}),"split"===this._roomAction&&this._splitLine&&(t={op:"split",segment:e[0],line:Di(this._splitLine)}),!t)return;let i=!0;const o=await this._run(async()=>{let e;try{e=await Ve(this.hass,this.device.entry_id,t,!1,this._mapId)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:Ke(i)})))throw i;e=await Ve(this.hass,this.device.entry_id,t,!0,this._mapId)}i=!1!==e?.confirmed},this.t("room_sent"));o&&!i&&(this._message={text:this.t("saved_unconfirmed")}),o&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=Li)}_renderRooms(){const e=[...this._rooms],t=e.map(e=>this._room(e)?.name??`#${e}`).join(" + "),i=this._roomAction;return F`
      <div class="hint">${e.length?t:this.t("rooms_hint")}</div>
      ${"split"===i?Y:Ni(this.model?.rooms??[],this._rooms,this.t("tool_rooms"),e=>this.onMapTap(e))}
      ${e.length?F`<div class="actions">
            ${1===e.length?F`<button class="btn ${"rename"===i?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===i?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:F`<button class="btn ${"merge"===i?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:Y}
      ${"rename"===i?F`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${e=>this._name=e.target.value} />`:Y}
      ${"split"===i?F`<div class="hint">${this.t("split_hint")}</div>`:Y}
      ${"merge"===i?F`<div class="hint">${this.t("merge_hint",{rooms:t})}</div>`:Y}
      ${i?F`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy||"rename"===i&&(!this._name.trim()||this._name.trim()===this._room(e[0])?.name)} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:Y}
      ${1!==e.length||i?Y:this._renderRoomSettings(e[0])}
      ${e.length?Y:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(e,t,i){const o=this.device?.entities[e]?.[t],a=o?this.hass?.states[o]:void 0;return this.hass&&Wi(a)?Ui(this.hass,a,i??Zi(a,this.device?.name)):Y}_cap(e){return!!this.device?.capabilities?.[e]}async _settingCall(e){return!(!this.hass||!this.device)&&this._run(()=>((e,t,i,o)=>e.callWS({type:`${$e}/rooms/settings`,entry_id:t,...i,...void 0!==o?{map_id:o}:{}}))(this.hass,this.device.entry_id,e,this.model?.floorId),this.t("room_sent"))}_sendRoomSetting(e,t){this._roomPending=e,this._settingCall(t).then(t=>{t||this._roomPending!==e||(this._roomPending=void 0)})}_roomState(){const e=this._roomPending;if(e&&Date.now()<e.until)return e;const t=this.model?.rooms??[];return{hidden:new Set(t.filter(e=>e.hidden).map(e=>e.id)),floors:new Map(t.map(e=>[e.id,[e.floorMaterial,e.floorDirection]])),until:0}}_floorSelected(){return!!((e,t)=>{const i=t?.attributes.selected_map_id;return void 0===e||null==i||""===i||Number(i)===e})(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_toggleHidden(e){if(!this._floorSelected())return;const t=this._roomState(),i=new Set(t.hidden);i.has(e)?i.delete(e):i.add(e),this._sendRoomSetting({...t,hidden:i,until:Date.now()+Jo},{setting:"hidden_segments",segments:[...i]})}_setFloor(e,t,i){if(!this._floorSelected())return;const o=this._roomState(),a=new Map(o.floors);a.set(e,[t,i]);const r={};for(const[e,[t,i]]of a)t&&(r[String(e)]=[t,i??0]);this._sendRoomSetting({...o,floors:a,until:Date.now()+Jo},{setting:"floor_material",material:r})}_renderRoomExtras(e){const t=this.model?.rooms.find(t=>t.id===e);if(!t)return Y;const i=this._roomState(),o=i.hidden.has(e),[a,r]=i.floors.get(e)??[t.floorMaterial,t.floorDirection];return F`
      <div class="list">
        ${this._control("select",`room_${e}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?F`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${qi(o,()=>this._toggleHidden(e),this.t("hide_room"))}
            </div>`:Y}
      </div>
      ${this._cap("floor_material")?F`${ji(Y,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([e,t])=>({value:e,label:this.t(t)})),a,t=>this._setFloor(e,t,r))}
          ${1===a&&this._cap("floor_direction_cleaning")?ji(Y,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],r??0,t=>this._setFloor(e,1,t)):Y}`:Y}
    `}_renderRoomSettings(e){const t=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","order"].map(t=>this._control("select",`room_${e}_${t}`)).filter(e=>e!==Y);return F`
      ${this._renderRoomExtras(e)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${t.length?F`<div class="list">${t}</div>`:F`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return F`<div class="list">
      ${this._control("switch","customized_cleaning")} ${this._control("switch","cleaning_sequence")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const e=this._shapes.filter(e=>e.style===this._tool).length,t={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),i="furniture"===this._tool||"curtain"===this._tool;return F`
      ${i?F`<div class="message">${this.t("experimental_hint")}</div>`:Y}
      ${"furniture"===this._tool?F`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${e=>this._furnitureType=Number(e.target.value)}>
              ${Yo.map(e=>F`<option value=${e.type} ?selected=${e.type===this._furnitureType}>${this.t(e.label)}</option>`)}
            </select>
          </div>`:Y}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:e})}</span>
        <button class="btn outline" @click=${this._add}>${kt(ft,18)} ${t}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy} @click=${this._save}>${kt("M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${kt("M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z")}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${kt(ht)}</button>
      </div>
      ${this._history?this._renderHistory():Y}
      ${"carpet"===this._tool?this._renderCarpets():Y}
    `}_carpetRoom(e){const t=this.model;if(!t)return"";const[i,o]=t.toScreen(e.x,e.y),a=t.rooms.find(e=>e.id===t.roomAt(i,o));return a?` · ${a.name}`:""}_carpetSetting(e,t,i){return!!this._floorSelected()&&(this._settingCall({setting:e,carpet_id:t.id,object_type:t.objectType,value:i}),!0)}_renderCarpets(){const e=this.model?.carpetInfo??[],t=this._cap("carpet_type"),i=this._cap("carpet_recognition");if(!e.length||!t&&!i)return Y;const o=[5,6,7,...this._cap("floor_mats")?[8]:[]],a=[0,1,2,3,4,5,6],r=(e,t,i,o,a)=>F`<label class="item">
        <span class="grow sub">${e}</span>
        <select
          ?disabled=${this._busy}
          @change=${e=>{const t=e.target;a(Number(t.value))||(t.value=null==i?"":String(i))}}
        >
          ${null!=i&&t.includes(i)?Y:F`<option value="" selected disabled>—</option>`}
          ${t.map(e=>F`<option value=${e} ?selected=${e===i}>${this.t(`${o}${e}`)}</option>`)}
        </select>
      </label>`;return F`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${e.map((e,s)=>F`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:s+1})}${this._carpetRoom(e)}${0===e.objectType?F` <span class="sub">(${this.t("carpet_detected")})</span>`:Y}</div>
          </div>
          ${t?r(this.t("carpet_type_label"),o,e.type,"carpet_type_",t=>this._carpetSetting("carpet_type",e,t)):Y}
          ${i?r(this.t("carpet_cleaning_label"),a,e.cleaning,"carpet_cleaning_",t=>this._carpetSetting("carpet_cleaning",e,t)):Y}
        </div>`)}
    `}_renderHistory(){const e=this._history??[];return F`
      <div class="row-label">${this.t("history_title")}</div>
      ${e.length?F`<div class="list">
            ${e.map(e=>F`<div class="item">
                <div class="grow">
                  <div class="title">${Zo(this.hass,e.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:e.data.zones.length,no_mop:e.data.no_mops.length,walls:e.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy} @click=${()=>this._restore(e)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:F`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!je(this.hass))return F`<div class="hint center">${this.t("admin_only")}</div>`;const e=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?.furnituresSupported?[["furniture",this.t("tool_furniture")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")]];return F`<div class="block">
      <div class="segmented">
        ${e.map(([e,t])=>F`<button class=${this._tool===e?"on":""} aria-pressed=${this._tool===e?"true":"false"} @click=${()=>this._setTool(e)}>${t}</button>`)}
      </div>
      ${"maps"===this._tool?F`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${e=>this._preview=e.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():this._renderRestrictions()}
      ${this._message?.text?F`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:Y}
    </div>`}};Xo.styles=Vi,o([be()],Xo.prototype,"_tool",void 0),o([be()],Xo.prototype,"_shapes",void 0),o([be()],Xo.prototype,"_dirty",void 0),o([be()],Xo.prototype,"_busy",void 0),o([be()],Xo.prototype,"_message",void 0),o([be()],Xo.prototype,"_history",void 0),o([be()],Xo.prototype,"_rooms",void 0),o([be()],Xo.prototype,"_roomAction",void 0),o([be()],Xo.prototype,"_name",void 0),o([be()],Xo.prototype,"_splitLine",void 0),o([be()],Xo.prototype,"_preview",void 0),o([be()],Xo.prototype,"_furnitureType",void 0),Xo=o([_e("dc-editor-section")],Xo);let ea=class extends pe{constructor(){super(...arguments),this._open=!1}_t(e){return xe(this.hass,e)}_entity(e,t){const i=this.device?.entities[e]?.[t];return i?this.hass?.states[i]:void 0}get _error(){const e=this._entity("sensor","error");if(e&&!["no_error","unavailable","unknown"].includes(e.state))return e}willUpdate(){const e=this._error,t=Number(e?.attributes.value??0);if(!e)return this._loadedCode=void 0,this._info=void 0,void(this._open=!1);if(t!==this._loadedCode&&this.hass&&this.device){this._loadedCode=t;const e=this.device.entry_id,i=()=>this._loadedCode===t&&this.device?.entry_id===e;this.hass.callWS({type:`${$e}/error`,entry_id:e}).then(e=>i()&&(this._info=e)).catch(()=>i()&&(this._info=void 0))}}render(){const e=this._error,t=this.hass;if(!e||!t)return Y;const i=this._entity("binary_sensor","problem"),o="warning"===i?.attributes.type,a=t.formatEntityState?.(e)??e.state;let r=e.attributes.description;r?.startsWith(a)&&(r=r.slice(a.length).replace(/^[\s.:]+/,""));const s=this.device&&De(this.device),n=!!s&&St(t.states[s]),l=e=>s&&Ee(t,e,s).catch(()=>{}),c=this._entity("button","clear_warning");return F`
      <div class="banner ${o?"warning":"error"}">
        <button class="head" aria-expanded=${this._open?"true":"false"} @click=${()=>this._open=!this._open}>
          ${kt(tt,20)}
          <span class="title">${a}</span>
          <span class="more">${this._t("how_to_fix")} ${kt(this._open?"M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z":rt,18)}</span>
        </button>
        ${this._open?F`<div class="body">
              ${r?F`<p>${r}</p>`:Y}
              ${this._info?.image?F`<img src="data:image/png;base64,${this._info.image}" alt="" />`:Y}
              <div class="actions">
                ${n?F`<button class="btn primary" @click=${()=>l("start")}>${this._t("resume")}</button>`:Y}
                ${s&&"docked"!==t.states[s]?.state?F`<button class="btn" @click=${()=>l("return_to_base")}>${this._t("dock")}</button>`:Y}
                ${c&&"unavailable"!==c.state?F`<button class="btn" @click=${()=>t.callService("button","press",{entity_id:c.entity_id}).catch(()=>{})}>
                      ${this._t("clear_warning")}
                    </button>`:Y}
              </div>
            </div>`:Y}
      </div>
    `}};ea.styles=c`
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
  `,o([ve({attribute:!1})],ea.prototype,"hass",void 0),o([ve({attribute:!1})],ea.prototype,"device",void 0),o([be()],ea.prototype,"_open",void 0),o([be()],ea.prototype,"_info",void 0),ea=o([_e("dc-error-banner")],ea);const ta=(e,t)=>{const i=t?.entities.sensor?.cleaning_history,o=i&&e?.states[i]?.attributes||{};return Object.values(o).filter(e=>!!e&&"object"==typeof e&&"timestamp"in e).map((e,t)=>({index:t+1,timestamp:Number(e.timestamp),duration:String(e.cleaning_time??""),area:String(e.cleaned_area??""),status:String(e.status??""),completed:"boolean"==typeof e.completed?e.completed:void 0}))},ia={cleaning:"hist_cleaning",room_cleaning:"hist_room_cleaning",zone_cleaning:"hist_zone_cleaning",spot_cleaning:"hist_spot_cleaning",fast_mapping:"hist_fast_mapping",cruising:"hist_cruising",cruising_path:"hist_cruising",cruising_point:"hist_cruising",shortcut:"hist_shortcut",summon_clean:"hist_summon_clean"};let oa=class extends Hi{constructor(){super(...arguments),this._loading=!1}mapState(){return this._override?{...Ii,override:this._override}:Ii}onOverrideClose(){this._selected=void 0,this._override=void 0}get _entries(){return ta(this.hass,this.device)}_status(e){const t=ia[e.toLowerCase().replace(/\s+/g,"_")];return t?this.t(t):e?((e,t,i)=>{const o=i.toLowerCase().replace(/\s+/g,"_"),a=t?.entities.sensor?.status,r=a?e?.states[a]:void 0,s=r?e?.formatEntityState?.(r,o):void 0;return s&&s!==o?s:void 0})(this.hass,this.device,e)??this.t("hist_other",{status:e}):""}_date(e){return Zo(this.hass,e,{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}async _open(e){if(this.hass&&this.device)if(this._selected!==e.timestamp){this._selected=e.timestamp,this._loading=!0,this._error=void 0;try{const r=await(t=this.hass,i=this.device.entry_id,o=e.index,a=e.timestamp,t.callWS({type:`${$e}/map/history`,entry_id:i,index:o,...a?{ts:a}:{}}));if(this._selected!==e.timestamp)return;this._override={model:new Pt(r.map,Re(r.map,r.names,this.vacuum)),label:`${this._status(e.status)} · ${this._date(e.timestamp)}`}}catch(t){if(this._selected!==e.timestamp)return;this._error=this.t("error_prefix",{error:Ke(t,this.hass)}),this._selected=void 0}finally{this._selected!==e.timestamp&&void 0!==this._selected||(this._loading=!1)}var t,i,o,a}else this.onOverrideClose()}render(){const e=this._entries;return e.length?F`<div class="block">
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error?F`<div role="status" aria-live="polite" class="message error">${this._error}</div>`:Y}
      <div class="list">
        ${e.map(e=>{return F`<div
            class="item clickable ${this._selected===e.timestamp?"active":""}"
            role="button"
            tabindex="0"
            aria-pressed=${this._selected===e.timestamp?"true":"false"}
            @click=${()=>this._open(e)}
            @keydown=${t=()=>this._open(e),e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),t())}}
          >
            <div class="grow">
              <div class="title">${this._date(e.timestamp)}</div>
              <div class="sub">${this._status(e.status)} · ${e.duration} · ${e.area}</div>
            </div>
            ${this._selected===e.timestamp&&this._loading?F`<span class="hint">…</span>`:void 0===e.completed?Y:F`<span class="badge ${e.completed?"":"warn"}">${e.completed?this.t("completed"):this.t("interrupted")}</span>`}
          </div>`;var t})}
      </div>
    </div>`:F`<div class="hint center">${this.t("history_none")}</div>`}};oa.styles=Vi,o([be()],oa.prototype,"_selected",void 0),o([be()],oa.prototype,"_override",void 0),o([be()],oa.prototype,"_error",void 0),o([be()],oa.prototype,"_loading",void 0),oa=o([_e("dc-history-section")],oa);const aa=[{key:"total_cleaned_area",label:"total_area",unit:"m²",scale:1},{key:"total_cleaning_time",label:"total_time",unit:"h",scale:1/60},{key:"cleaning_count",label:"total_count",unit:"",scale:1}];let ra=class extends pe{constructor(){super(...arguments),this._metric="total_cleaned_area",this._period="week",this._key="",this._legacyLoading=!1}_unit(e){if("total_cleaned_area"===e.key){const t=this.device?.entities.sensor?.total_cleaned_area;return t&&this.hass?.states[t]?.attributes.unit_of_measurement||e.unit}return"total_cleaning_time"===e.key?this._t("unit_hours"):e.unit}_statId(){const e=this.device?.entities.sensor?.[this._metric];return this._legacy?.[this._metric]??e}_loadLegacy(){!this._legacyLoading&&this.hass&&this.device&&(this._legacyLoading=!0,je(this.hass)?this.hass.callWS({type:"dreame_control/migration/plan",entry_id:this.device.entry_id}).then(e=>{return this._legacy=(t=e.renames,Object.fromEntries((t??[]).filter(e=>"string"==typeof e.key&&e.key.startsWith("sensor.")&&"string"==typeof e.to).map(e=>[e.key.slice(7),e.to])));var t}).catch(()=>this._legacy={}):this._legacy={})}_t(e,t){return xe(this.hass,e,t)}willUpdate(){if(void 0===this._legacy)return void this._loadLegacy();const e=this._statId(),t=`${e}:${this._period}`;if(!this.hass||!e||t===this._key)return;this._key=t,this._points=void 0;const i=new Date;"week"===this._period?i.setDate(i.getDate()-84):i.setMonth(i.getMonth()-12),this.hass.callWS({type:"recorder/statistics_during_period",start_time:i.toISOString(),statistic_ids:[e],period:this._period,types:["change"],units:{duration:"min"}}).then(i=>{if(this._key!==t)return;const o=(i[e]??[]).map(e=>({start:new Date(e.start).getTime(),change:Math.max(0,e.change??0)}));this._points=this._buckets(o)}).catch(()=>this._key===t&&(this._points=[]))}_buckets(e){const t=[],i=new Date;i.setHours(0,0,0,0),"week"===this._period?i.setDate(i.getDate()-(i.getDay()+6)%7):i.setDate(1);for(let e=0;e<12;e++)t.unshift(i.getTime()),"week"===this._period?i.setDate(i.getDate()-7):i.setMonth(i.getMonth()-1);return t.map((i,o)=>({start:i,change:e.filter(e=>e.start>=i-432e5&&e.start<(e=>t[e+1]??1/0)(o)-432e5).reduce((e,t)=>e+t.change,0)}))}_label(e){const t=this.hass?.locale?.language??this.hass?.language;return new Date(e).toLocaleDateString(t,"week"===this._period?{day:"numeric",month:"short"}:{month:"short"})}_chart(e){const t=aa.find(e=>e.key===this._metric),i=this._unit(t),o=e.map(e=>e.change*t.scale),a=Math.max(1,...o),r=o.reduce((e,t)=>e+t,0),s=120,n=320/Math.max(e.length,1),l=e=>"total_cleaning_time"===t.key?e.toFixed(1):String(Math.round(e));return F`
      <div class="total">${l(r)} ${i} · ${this._t("week"===this._period?"last_12_weeks":"last_12_months")}</div>
      <svg viewBox="0 0 ${320} ${138}" class="chart" role="img" aria-label="${this._t(t.label)} · ${l(r)} ${i}">
        ${o.map((t,o)=>{const r=t/a*s;return B`<g>
            <rect x=${o*n+3} y=${s-r} width=${n-6} height=${Math.max(r,1)} rx="3" class="bar"><title>${this._t("label_value",{label:this._label(e[o].start),value:`${l(t)} ${i}`})}</title></rect>
            ${o%2==0||e.length<=6?B`<text x=${o*n+n/2} y=${133} class="axis">${this._label(e[o].start)}</text>`:Y}
          </g>`})}
      </svg>
    `}render(){const e=this._points;return F`
      <div class="row-label group">${this._t("activity")}</div>
      <div class="controls">
        <div class="segmented">
          ${aa.map(e=>F`<button class=${this._metric===e.key?"on":""} aria-pressed=${this._metric===e.key?"true":"false"} @click=${()=>this._metric=e.key}>
                ${this._t(e.label)}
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
      ${void 0===e?F`<div class="hint">…</div>`:e.some(e=>e.change>0)?this._chart(e):F`<div class="hint">${this._t("no_stats")}</div>`}
    `}};ra.styles=c`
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
  `,o([ve({attribute:!1})],ra.prototype,"hass",void 0),o([ve({attribute:!1})],ra.prototype,"device",void 0),o([be()],ra.prototype,"_metric",void 0),o([be()],ra.prototype,"_period",void 0),o([be()],ra.prototype,"_points",void 0),o([be()],ra.prototype,"_legacy",void 0),ra=o([_e("dc-stats-chart")],ra);let sa=class extends Hi{constructor(){super(...arguments),this._threshold=10,this._onThreshold=e=>{e.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(Oe,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(Oe,this._onThreshold)}willUpdate(e){super.willUpdate?.(e);const t=this.device?.entry_id;this.hass&&t&&t!==this._thresholdFor&&(this._thresholdFor=t,qe(this.hass,t).then(e=>{this._thresholdFor===t&&(this._threshold=e??10)}))}_sensor(e){const t=this.device?.entities.sensor?.[e],i=t?this.hass?.states[t]:void 0;return Wi(i)&&"unknown"!==i.state?i:void 0}_resetButton(e){const t=this.device?.entities.button??{};return t[`reset_${e}`]??t[`reset_${e.replace(/_dirty$/,"")}`]}_reset(e,t){const i=this._resetButton(e);i&&confirm(this.t("confirm_reset",{name:t}))&&this.hass?.callService("button","press",{entity_id:i}).catch(()=>{})}_renderConsumables(){const e=this.device?.entities.sensor??{},t=Object.keys(e).filter(e=>e.endsWith("_left")&&!e.endsWith("_time_left")).map(e=>e.slice(0,-5)),i=t.map(e=>({prefix:e,pct:this._sensor(`${e}_left`),time:this._sensor(`${e}_time_left`)})).filter(e=>"%"===e.pct?.attributes.unit_of_measurement&&Number.isFinite(Number(e.pct.state)));return i.length?F`
      <div class="block">
      <h3 class="block-title">${this.t("consumables")}</h3>
      <div class="list">
        ${i.map(({prefix:e,pct:t,time:i})=>{const o=Number(t.state),a=Zi(t,this.device?.name),r=!!this._resetButton(e);return F`<div class="item">
            <div class="grow">
              <div class="title">${a}</div>
              <div class="sub">${o} %${i&&void 0!==Ko(i)?` · ${this.t("hours_left",{hours:Math.round(Ko(i)/60)})}`:""}</div>
              <div class="bar"><div style="width:${Math.max(0,Math.min(100,o))}%;background:${((e,t)=>e>3*t?"var(--success-color, #43a047)":e>t?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)")(o,this._threshold)}"></div></div>
            </div>
            ${r?F`<button class="btn" @click=${()=>this._reset(e,a)}>${this.t("reset")}</button>`:Y}
          </div>`})}
      </div>
      </div>
    `:Y}_renderStats(){const e=this.hass?.locale?.language??this.hass?.language,t=this._sensor("total_cleaned_area"),i=this._sensor("total_cleaning_time"),o=Ko(i),a=this._sensor("cleaning_count"),r=this._sensor("first_cleaning_date"),s=r?new Date(r.state):void 0,n=s&&!Number.isNaN(s.getTime())?s:void 0,l=Number(t?.state),c=Number(a?.state),d=[t&&Number.isFinite(l)&&{label:this.t("total_area"),value:`${l.toLocaleString(e)} ${t.attributes.unit_of_measurement??"m²"}`},void 0!==o&&{label:this.t("total_time"),value:this.t("hours_short",{count:Math.round(o/60).toLocaleString(e)})},a&&Number.isFinite(c)&&{label:this.t("total_count"),value:c.toLocaleString(e)},n&&{label:this.t("first_clean"),value:Zo(this.hass,n,{dateStyle:"medium"})}].filter(Boolean);return d.length?F`
      <div class="block">
      <h3 class="block-title">${this.t("statistics")}</h3>
      <div class="stats">
        ${d.map(e=>F`<div class="stat"><div class="sub hint">${e.label}</div><div class="value">${e.value}</div></div>`)}
      </div>
      </div>
    `:Y}render(){return F`${this._renderConsumables()}${this._renderStats()}
      <div class="block"><dc-stats-chart .hass=${this.hass} .device=${this.device}></dc-stats-chart></div>`}};sa.styles=Vi,o([be()],sa.prototype,"_threshold",void 0),sa=o([_e("dc-maintenance-section")],sa);const na={129:"obs_scale",130:"obs_thread",131:"obs_wire",132:"obs_toy",133:"obs_shoes",134:"obs_sock",135:"obs_pet_waste",136:"obs_trash_can",137:"obs_fabric",138:"obs_power_strip",139:"obs_stain",158:"obs_pet",209:"obs_food_bowl",210:"obs_pet_bed"},la=(e,t)=>xe(e,na[t]??"obs_other");class ca{constructor(){this._done=new Set,this._since=0}update(e,t){if(!(e=>!!e&&["cleaning","paused","error"].includes(e.state))(t)||!e||e.empty)return this._done.clear(),void(this._current=void 0);const i=e.activeAreas.length>0||e.activePoints.length>0,o=e.rooms.filter(e=>!e.hidden),a=i?[]:e.activeSegments.length?o.filter(t=>e.activeSegments.includes(t.id)):o;let r;if(e.robot){const[t,i]=e.toScreen(e.robot.x,e.robot.y);r=e.roomAt(t,i)||void 0}const s=Date.now();r!==this._current&&(void 0!==this._current&&s-this._since>=6e4&&this._done.add(this._current),this._current=r,this._since=s);for(const t of e.completedSegments)this._done.add(t);const n=a.map(e=>({id:e.id,name:e.name,area:e.area,state:e.id===r?"current":this._done.has(e.id)?"done":"todo"})),l=i?0:Math.round(a.reduce((e,t)=>e+t.area,0)),c=Number(t.attributes.cleaned_area??0);return{rooms:n,total:l,cleaned:c,ratio:l>0?Math.min(1,c/l):void 0}}}const da=[];let ha=class extends Hi{constructor(){super(...arguments),this._zones=da,this._rooms=Li,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(e){super.willUpdate?.(e),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const t=this.model?.floorId;e.has("model")&&void 0!==t&&(void 0!==this._mapId&&t!==this._mapId&&(this._rooms=Li,this._zones=da),this._mapId=t)}isDirty(){return!!this._draft&&this._changed}_enabled(e){const t=this.hass?.states[e.entityId];return t?"on"===t.state:e.enabled}async _reload(){const e=++this._reloadSeq;try{const t=await Ro(this.hass,this.device);e===this._reloadSeq&&(this._items=t)}catch(t){if(e!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:Ke(t,this.hass)}),error:!0}}}get _floors(){return bo(this.vacuum)}_selectedFloor(){const e=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(e)&&null!=this.vacuum?.attributes.selected_map_id?e:this.model?.floorId}_locked(e){const t=e?po(e.mapId,this.model,this._floors):null;return!!e&&"all"!==e.mode&&null!=t&&void 0!==this.model?.floorId&&t!==this.model.floorId}mapState(){if(this._locked(this._draft?.schedule))return{shapes:da,selected:Li,hideRestrictions:!1};const e=this._draft?.schedule.mode;return"rooms"===e?{shapes:da,selected:this._rooms,hideRestrictions:!1}:"zone"===e?{shapes:this._zones,selected:Li,hideRestrictions:!1}:{shapes:da,selected:Li,hideRestrictions:!1}}onMapTap(e){if("rooms"!==this._draft?.schedule.mode||!e.room||this._locked(this._draft.schedule))return;const t=new Set(this._rooms);t.has(e.room)?t.delete(e.room):t.add(e.room),this._rooms=t,this._changed=!0}onShapeChange(e){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(t=>t.id===e.id?e:t),this._changed=!0)}onShapeDelete(e){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(t=>t.id!==e.id),this._changed=!0)}_edit(e){this._message=void 0;const t=e?.simple?{...e.simple,name:vo(e.simple,[go(this.device,this.t("robot_name")),this.t("robot_name")]),days:[...e.simple.days]}:{name:"",time:"10:00",days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",waitHours:2,notToday:!1,mapId:null};this._draft={schedule:t,source:e,id:e?.id??Vo()},this._changed=!1,this._rooms=new Set(t.rooms),this._zones=t.zones.map(e=>({id:Ai(),kind:"rect",style:"zone",points:e.slice(0,4)}))}_close(){this._draft=void 0,this._changed=!1,this._zones=da,this._rooms=Li}_patch(e){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...e}},this._changed=!0)}_toggleDay(e){const t=this._draft.schedule.days;this._patch({days:t.includes(e)?t.filter(t=>t!==e):[...t,e].sort()})}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[e,t]=this.mapView.centerMm(),i=300*this._zones.length;this._zones=[...this._zones,Si(e+i,t-i,1500,"zone")],this._changed=!0}async _act(e,t){this._busy=!0,this._message=void 0;try{return await e(),t&&(this._message={text:t}),!0}catch(e){return this._message={text:this.t("error_prefix",{error:Ke(e,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const e=this._draft,t=this.device&&De(this.device);if(!(e&&this.hass&&this.device&&t))return;const i=this._locked(e.schedule)?{...e.schedule,mapId:po(e.schedule.mapId,this.model,this._floors)}:{...e.schedule,rooms:"rooms"===e.schedule.mode?[...this._rooms]:[],zones:"zone"===e.schedule.mode?this._zones.map(Di):[],mapId:"all"===e.schedule.mode?null:this.model?.floorId??e.schedule.mapId},o=e.id,a=zo(i,wo(this.device,t),o,mo(go(this.device,this.t("robot_name")),i.time)),r=Ao(e.source?.config,a);let s;if(await this._act(async()=>{s=await Io(this.hass,r,()=>this.hass)},this.t("saved_automation"))&&(ho(),this._close(),await this._reload(),s)){const e=s===To?this.t("automation_not_found_yet"):s;this._message={text:this.t("category_not_applied",{error:e}),error:!0}}}async _resave(e){const t=this.device&&De(this.device);if(!(this.hass&&this.device&&t&&e.id&&e.simple))return;const i=((e,t,i,o,a,r,s)=>Ao(e,zo({...t,mapId:po(t.mapId,r,s)},i,o,a)))(e.config,e.simple,wo(this.device,t),e.id,e.name,this.model,this._floors);await this._act(()=>Io(this.hass,i,()=>this.hass),this.t("saved_automation"))&&ho(),await this._reload()}async _toggle(e){await this._act(()=>this.hass.callService("automation",this._enabled(e)?"turn_off":"turn_on",{entity_id:e.entityId})),ho(),await this._reload()}async _delete(e){if(!e.id||!confirm(this.t("delete_schedule_confirm")))return!1;const t=await this._act(()=>{return t=this.hass,i=e.id,t.callApi("DELETE",`config/automation/config/${encodeURIComponent(i)}`);var t,i});return t&&ho(),await this._reload(),t}async _run(e){if(!e.simple&&!confirm(this.t("run_advanced_confirm",{name:e.name})))return;const t=e.simple&&"all"!==e.simple.mode?po(e.simple.mapId,this.model,this._floors):null,i=this._selectedFloor();null==t||void 0===i||t===i?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:e.entityId,skip_condition:!0}),"wait"===e.simple?.presence?this.t("schedule_started_wait",{hours:e.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const e=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(t=>new Date(2024,0,1+t).toLocaleDateString(e,{weekday:"short"}))}_summary(e){const t=this._dayNames(),i=7===e.days.length?this.t("every_day"):e.days.map(e=>t[e]).join(", "),o=po(e.mapId,this.model,this._floors),a="all"!==e.mode&&null!=o&&!!this.model&&o!==this.model.floorId,r=a?this.t("schedule_other_map"):"",s="rooms"===e.mode?e.rooms.map(e=>(a?void 0:this.model?.rooms.find(t=>t.id===e)?.name)??`#${e}`).join(", "):"zone"===e.mode?this.t("zones_count",{count:e.zones.length}):this.t("mode_all");return[i,s,["skip"===e.presence?this.t("cond_away"):"wait"===e.presence?this.t("cond_wait"):"",e.notToday?this.t("cond_not_today"):"",r].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(e){const t=e.simple,i=je(this.hass);return F`<div class="item">
      ${qi(this._enabled(e),()=>this._toggle(e),e.name)}
      <div class="grow">
        <div class="title">${t?`${t.time} · `:""}${e.name}</div>
        <div class="sub">${t?this._summary(t):this.t("advanced_automation")}</div>
        ${t&&_o(e,this.model,this._floors)?F`<div class="sub legacy" role="alert">
              ${this.t(uo(t,this.model,this._floors)?"schedule_legacy_floor":"schedule_legacy_wait")}
              ${i?F`<button class="btn outline" ?disabled=${this._busy} @click=${()=>this._resave(e)}>${this.t("schedule_resave")}</button>`:Y}
            </div>`:Y}
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:e.name})} @click=${()=>this._run(e)}>${kt("M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z")}</button>
      ${i?t?F`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:e.name})} @click=${()=>this._edit(e)}>${kt(vt)}</button>`:e.id?F`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:e.name})} @click=${()=>No(e.id)}>${kt(mt)}</button>`:Y:Y}
    </div>`}_renderList(){const e=this._items;return F`
      ${void 0===e?F`<div class="hint center">…</div>`:e.length?F`<div class="list">${e.map(e=>this._renderItem(e))}</div>`:F`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${je(this.hass)?F`<button class="btn outline" @click=${()=>this._edit()}>${kt(ft,18)} ${this.t("new_schedule")}</button>`:F`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(e){const t=e.schedule,i=this._dayNames(),o=this.entity("select","suction_level"),a=o?.attributes.options??[],r=this._locked(t);return F`
      <div class="actions" style="align-items:center">
        <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${e=>this._patch({time:e.target.value})} />
        <input
          type="text"
          style="flex:1;min-width:0"
          placeholder=${this.t("schedule_name")}
          aria-label=${this.t("schedule_name")}
          .value=${t.name}
          @input=${e=>this._patch({name:e.target.value})}
        />
      </div>
      ${Uo(this.hass)?F`<div class="hint">${this.t("schedule_time_server",{zone:Uo(this.hass)})}</div>`:Y}
      <div class="segmented">
        ${i.map((e,i)=>F`<button class=${t.days.includes(i)?"on":""} aria-pressed=${t.days.includes(i)?"true":"false"} @click=${()=>this._toggleDay(i)}>${e}</button>`)}
      </div>
      ${r?F`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:ji(Y,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],t.mode,e=>this._patch({mode:e}))}
      ${"rooms"!==t.mode||r?Y:F`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${Ni(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),e=>this.onMapTap(e))}`}
      ${"zone"!==t.mode||r?Y:F`<button class="btn outline" ?disabled=${this._zones.length>=5} @click=${this._addZone}>${kt(ft,18)} ${this.t("add_zone")}</button>`}
      ${"all"!==t.mode?Pi(kt(yt,18),this.t("passes"),t.repeats,e=>this._patch({repeats:e})):Y}
      ${o&&a.length?ji(kt(dt,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(e=>({value:e,label:this.format(o,e)}))],t.suction,e=>this._patch({suction:e})):Y}
      ${ji(Y,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],t.presence,e=>this._patch({presence:e}))}
      ${"wait"===t.presence?F`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${e=>this._patch({waitHours:Number(e.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,t.waitHours])].sort((e,t)=>e-t).map(e=>F`<option value=${e} ?selected=${t.waitHours===e}>${this.t("hours_short",{count:e})}</option>`)}
            </select>
          </label>`:Y}
      ${this.device?.entities.sensor?.cleaning_history?F`<label class="check">${qi(t.notToday,()=>this._patch({notToday:!t.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:Y}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||(s=t.time,!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(s))||!t.days.length||!r&&"rooms"===t.mode&&!this._rooms.size||!r&&"zone"===t.mode&&!this._zones.length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${e.source?.id?F`<div class="actions">
            <button class="btn" @click=${()=>No(e.source.id)}>${kt(mt,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(e.source).then(e=>e&&this._close())}>${kt(ct,18)} ${this.t("delete")}</button>
          </div>`:Y}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `;var s}render(){return F`<div class="block">
      ${this._draft?this._renderEditor(this._draft):this._renderList()}
      ${this._message?.text?F`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:Y}
    </div>`}};ha.styles=[Vi,c`
      .legacy {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-top: 4px;
        color: var(--warning-color, #ffa600);
      }
    `],o([be()],ha.prototype,"_items",void 0),o([be()],ha.prototype,"_draft",void 0),o([be()],ha.prototype,"_zones",void 0),o([be()],ha.prototype,"_rooms",void 0),o([be()],ha.prototype,"_message",void 0),o([be()],ha.prototype,"_busy",void 0),ha=o([_e("dc-schedules-section")],ha);const pa=[{id:"clean",label:"section_clean",icon:it,tag:"dc-clean-section"},{id:"edit",label:"section_edit",icon:_t,tag:"dc-editor-section"},{id:"schedules",label:"section_schedules",icon:at,tag:"dc-schedules-section"},{id:"settings",label:"section_settings",icon:lt,tag:"dc-settings-section"},{id:"maintenance",label:"section_maintenance",icon:$t,tag:"dc-maintenance-section"},{id:"history",label:"section_history",icon:ht,tag:"dc-history-section"}],ua=e=>e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),_a=(e,t)=>{const i=(e=>{const t=[...new Set(e.map(e=>e.from))].sort((e,t)=>t.length-e.length);return t.length?new RegExp(`(^|(?:^|[^\\w.])states\\.|[^\\w.])(${t.map(ua).join("|")})(?![\\w])`,"g"):void 0})(t);if(!i)return{config:e,changed:!1};const o=new Map(t.map(e=>[e.from,e.to]));let a=!1;const r=e=>{if("string"==typeof e){const t=e.replace(i,(e,t,i)=>t+(o.get(i)??i));return t!==e&&(a=!0),t}return Array.isArray(e)?e.map(r):e&&"object"==typeof e?Object.fromEntries(Object.entries(e).map(([e,t])=>[e,r(t)])):e},s=r(e);return{config:a?s:e,changed:a}},ma=/^dreame_vacuum\.([a-z0-9_]+)$/,ga=["device_id","area_id","floor_id","label_id"],va=e=>{if(null==e)return[];const t="string"==typeof e?e.split(","):Array.isArray(e)?e:void 0;return t&&t.every(e=>"string"==typeof e&&!e.includes("{"))?t.map(e=>e.trim()).filter(Boolean):void 0},ba=(e,t,i)=>{const o=ma.exec(e[t]);if(!o||!i.services.has(o[1]))return;const a=[e,e.target,e.data].filter(e=>e&&"object"==typeof e);if(a.some(e=>ga.some(t=>null!=e[t])))return;const r=a.map(e=>va(e.entity_id));if(r.some(e=>void 0===e))return;const s=r.flat();return s.length&&s.every(e=>i.robotEntities.has(e))?`dreame_control.${o[1]}`:void 0},fa=new Set(["consumable","drainage_status","error","information","low_water","task_status","warning"]),ya=/^dreame_vacuum_([a-z_]+)$/,wa=(e,t)=>{const i=(e=>Array.isArray(e)?{renames:e,robotEntities:new Set,services:new Set}:e)(t),o=_a(e,i.renames);let a=o.changed,r=!1;const s=i.source,n=e=>{if("string"==typeof e)return s&&"unknown"!==s&&(s.deviceIds.has(e)||s.registryIds.has(e))&&(r=!0),e;if(Array.isArray(e))return e.map(n);if(e&&"object"==typeof e){const t=e;"unknown"===s&&null!=t.device_id&&(r=!0);const o=Object.fromEntries(Object.entries(t).map(([e,t])=>[e,n(t)]));if(null!=t.event_type){const e=((e,t)=>{const i=Array.isArray(e.event_type)?e.event_type:[e.event_type];if(!i.some(e=>"string"==typeof e&&ya.test(e)))return;const o=va(e.event_data?.entity_id);if(void 0===o||!o.every(e=>t.robotEntities.has(e)))return null;if(0===o.length&&("unknown"===t.source||!1!==t.source?.otherRobots))return null;const a=[];for(const e of i){const t="string"==typeof e?ya.exec(e):null;if(t){if(!fa.has(t[1]))return null;a.push(`dreame_control_${t[1]}`)}else a.push(e)}return Array.isArray(e.event_type)?a:a[0]})(t,i);null===e?r=!0:void 0!==e&&(o.event_type=e,a=!0)}for(const e of["action","service"]){if("string"!=typeof t[e]||!ma.test(t[e]))continue;const s=ba(t,e,i);s?(o[e]=s,a=!0):r=!0}return o}return e},l=n(o.config);return{config:a?l:e,changed:a,manual:r}},xa=(e,t)=>{const i=[],o=[];for(const a of e){if(!a.config)continue;const{config:e,changed:r,manual:s}=wa(a.config,t);r&&a.id&&i.push({automation:a,config:e}),(s||r&&!a.id)&&o.push(a)}return{editable:i,manual:o}},$a=async(e,t,i)=>{let o;try{o=await i.get(e)}catch(e){return(e=>404===e?.status_code)(e)?"manual":"failed"}const{config:a,changed:r}=wa(o,t);if(!r)return"unchanged";try{return await i.save(e,a),"updated"}catch{return"failed"}},ka=e=>`dreame_control.migration_fix.${e}`,za=e=>Array.isArray(e)&&e.every(e=>"string"==typeof e),Aa=(e,t)=>{try{e?.removeItem(ka(t))}catch{}},Sa=e=>`dreame_control.migration_fix_dismissed.${e}`,Ca=e=>e.map(e=>e.id??e.name),Da=(e,t)=>{try{const i=JSON.parse(e?.getItem(Sa(t))??"[]");return new Set(za(i)?i:[])}catch{return new Set}},Ma=()=>{try{return window.localStorage}catch{return}};let Ra=class extends pe{constructor(){super(...arguments),this._details=!1,this._busy=!1}_t(e,t){return xe(this.hass,e,t)}connectedCallback(){if(super.connectedCallback(),this.hass&&this.device&&je(this.hass)){const e=this.hass,t=this.device,i=Ro(e,t);i.then(e=>this._automations=e).catch(e=>this._automationsError=Ke(e,this.hass)),e.callWS({type:`${$e}/migration/plan`,entry_id:t.entry_id}).then(e=>this._plan=e).catch(()=>this._plan={available:!1}).then(async()=>{if(!this._plan?.available)return this._loadRepair(i);try{this._source=((e,t)=>{const i=new Set(t),o=e.filter(e=>"dreame_vacuum"===e.platform&&!!e.device_id&&i.has(e.device_id)),a=e.some(e=>"dreame_vacuum"===e.platform&&!!e.device_id&&!i.has(e.device_id));return{deviceIds:[...new Set(o.map(e=>e.device_id))],registryIds:o.map(e=>e.id),otherRobots:a}})(await e.callWS({type:"config/entity_registry/list"}),t.device_ids??[])}catch{this._source="unknown"}})}}_robotEntities(){return Object.values(this.device?.entities??{}).flatMap(e=>Object.values(e))}_context(e,t){return{renames:(i={renames:e,robotEntities:this._robotEntities(),services:this.hass?.services?.[$e],source:t}).renames,robotEntities:new Set([...i.robotEntities,...i.renames.map(e=>e.to)]),services:new Set(Object.keys(i.services??{})),source:i.source&&"unknown"!==i.source?{deviceIds:new Set(i.source.deviceIds),registryIds:new Set(i.source.registryIds),otherRobots:i.source.otherRobots}:i.source};var i}async _loadRepair(e){const t=this.hass,i=this.device;if(!t||!i)return;const o=((e,t)=>{try{const i=JSON.parse(e?.getItem(ka(t))??"null"),o=i?.renames;if(!(Array.isArray(o)&&o.every(e=>"string"==typeof e?.from&&"string"==typeof e?.to)&&za(i.deviceIds)&&za(i.registryIds)))return;return{renames:o.map(e=>({from:e.from,to:e.to})),deviceIds:i.deviceIds,registryIds:i.registryIds,..."boolean"==typeof i.otherRobots?{otherRobots:i.otherRobots}:{}}}catch{return}})(Ma(),i.entry_id);try{const s=o?await(async e=>{const t=Object.keys(e.states).filter(e=>e.startsWith("automation.")),i=await Promise.all(t.map(t=>Eo(e,t)));return t.map((t,o)=>{const a=e.states[t],r=i[o].config;return{entityId:t,id:r?.id??a?.attributes.id,name:a?.attributes.friendly_name??r?.alias??t,config:r}})})(t):await(e??Ro(t,i)),n=this._context(o?(a=o.renames,r=await(async e=>{const t=new Set(Object.keys(e.states));try{for(const i of await e.callWS({type:"config/entity_registry/list"}))t.add(i.entity_id)}catch{}return t})(t),a.filter(e=>!r.has(e.from))):[],o??void 0),{editable:l,manual:c}=xa(s,n);!o||l.length||c.length?(l.length||o&&c.length)&&!((e,t,i)=>{const o=Da(e,t);return i.every(e=>o.has(e))})(Ma(),i.entry_id,Ca([...l.map(e=>e.automation),...c]))?this._repair={pending:o,automations:s,context:n}:this._repair=void 0:(Aa(Ma(),i.entry_id),this._repair=void 0)}catch{this._repair=void 0}var a,r}async _fixAutomations(e,t){const i=this.hass,{editable:o,manual:a}=xa(e,t);let r=0,s=0;const n=new Set(a.map(e=>e.name)),l={get:e=>i.callApi("GET",`config/automation/config/${encodeURIComponent(e)}`),save:(e,t)=>i.callApi("POST",`config/automation/config/${encodeURIComponent(e)}`,t)};for(const{automation:e}of o){const i=await $a(e.id,t,l);"updated"===i?r+=1:"manual"===i?n.add(e.name):"failed"===i&&(s+=1)}return o.length||a.length?(ho(),{text:this._t("migration_automations_done",{count:r,failed:s,manual:n.size}),problem:s>0||n.size>0,failed:s}):{problem:!1,failed:s}}async _run(){if(!this.hass||!this.device||!this._plan)return;const e=this._state();if("loading"===e||"busy"===e||"nothing"===e)return;if("without_automations"===e&&!confirm(this._t("migration_confirm_without_automations")))return;if(!confirm(this._t("migration_confirm")))return;const t=this.device.entry_id,i=(this._plan.renames??[]).map(e=>({from:e.from,to:e.to})),o=this._source;((e,t,i)=>{try{e?.setItem(ka(t),JSON.stringify(i))}catch{}})(Ma(),t,{renames:i,deviceIds:o&&"unknown"!==o?o.deviceIds:[],registryIds:o&&"unknown"!==o?o.registryIds:[],otherRobots:"unknown"===o||void 0===o||!!o.otherRobots}),this._busy=!0,this._message=void 0;try{const e=await this.hass.callWS({type:`${$e}/migration/run`,entry_id:t});let a=this._t("migration_done",{count:e.renamed,failed:e.failed.length});const r=((e,t)=>{const i=new Set(t.map(e=>e.entity));return e.filter(e=>!i.has(e.from))})(i,e.failed),s=await this._fixAutomations(this._automations??[],this._context(r,o));s.text&&(a+=" "+s.text),this._automationsError&&(a+=" "+this._t("migration_automations_unreadable",{error:this._automationsError})),s.failed||this._automationsError||Aa(Ma(),t),this._message={text:a,error:s.problem||!!this._automationsError},this._plan={available:!1},this.dispatchEvent(new CustomEvent(Ae,{bubbles:!0,composed:!0}))}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}finally{this._busy=!1}}async _runRepair(){const e=this._repair;if(e&&this.hass&&this.device&&!this._busy){this._busy=!0,this._message=void 0;try{const t=await this._fixAutomations(e.automations,e.context);t.failed||Aa(Ma(),this.device.entry_id),this._message={text:t.text??this._t("migration_repair_nothing"),error:t.problem},this._repair=void 0}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}finally{this._busy=!1}}}_dismissRepair(){if(this.device&&this._repair){const{editable:e,manual:t}=xa(this._repair.automations,this._repair.context);((e,t,i)=>{try{e?.setItem(Sa(t),JSON.stringify([...new Set([...Da(e,t),...i])]))}catch{}})(Ma(),this.device.entry_id,Ca([...e.map(e=>e.automation),...t])),Aa(Ma(),this.device.entry_id)}this._repair=void 0}_state(){return(e={busy:this._busy,renames:this._plan?.renames?.length??0,automationsLoaded:void 0!==this._automations&&void 0!==this._source,automationsError:!!this._automationsError}).renames?e.busy?"busy":e.automationsError?"without_automations":e.automationsLoaded?"ready":"loading":"nothing";var e}updated(){this.toggleAttribute("hidden",!(this._plan?.available||this._message||this._repair))}render(){const e=this._plan;if(this._message)return F`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`;if(!e?.available)return this._repair?this._renderRepair(this._repair):Y;const t=e.renames??[],i=e.unmatched??[];return F`
      <h3 class="block-title">${this._t("migration_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">
          ${e.resume?this._t("migration_resume",{count:t.length}):this._t("migration_text",{source:e.source_title??"Dreame Vacuum",count:t.length})}
        </div>
        ${i.length?F`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_unmatched",{count:i.length})}</div>
              <div class="sub" style="max-height:120px;overflow:auto;font-family:monospace;font-size:12px">
                ${i.map(e=>F`<div>${e}</div>`)}
              </div>`:Y}
        ${this._automationsError?F`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">
              ${this._t("migration_automations_unreadable",{error:this._automationsError})}
            </div>`:void 0===this._automations&&t.length?F`<div class="hint" style="margin-top:8px">${this._t("loading")}</div>`:this._renderAutomations(t)}
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${()=>this._details=!this._details}>
          ${this._t(this._details?"migration_hide":"migration_show")}
        </button>
        ${this._details?F`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${t.map(e=>F`<div>${e.from} → <b>${e.to}</b></div>`)}
            </div>`:Y}
        <button class="btn primary" style="margin-top:8px" ?disabled=${["nothing","busy","loading"].includes(this._state())} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `}_renderRepair(e){const{editable:t,manual:i}=xa(e.automations,e.context);return F`
      <h3 class="block-title">${this._t("migration_repair_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">${this._t("migration_repair_text")}</div>
        ${this._renderAffected(t,i)}
        <div class="actions" style="margin-top:8px">
          ${t.length?F`<button class="btn primary" ?disabled=${this._busy} @click=${this._runRepair}>${this._t("migration_repair_run")}</button>`:Y}
          <button class="btn" ?disabled=${this._busy} @click=${this._dismissRepair}>${this._t("migration_repair_dismiss")}</button>
        </div>
      </div>
    `}_renderAutomations(e){if(!this._automations||void 0===this._source)return Y;const{editable:t,manual:i}=xa(this._automations,this._context(e,this._source));return this._renderAffected(t,i)}_renderAffected(e,t){return e.length||t.length?F`
      ${e.length?F`<div class="hint" style="margin-top:8px">${this._t("migration_automations",{count:e.length})}</div>
            <div class="sub" style="max-height:120px;overflow:auto;font-size:12px">
              ${e.map(({automation:e})=>F`<div>${e.name}</div>`)}
            </div>`:Y}
      ${t.length?F`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_automations_manual",{count:t.length})}</div>
            <div class="sub" style="font-size:12px">${t.map(e=>F`<div>${e.name}</div>`)}</div>`:Y}
    `:Y}};Ra.styles=Vi,o([ve({attribute:!1})],Ra.prototype,"hass",void 0),o([ve({attribute:!1})],Ra.prototype,"device",void 0),o([be()],Ra.prototype,"_plan",void 0),o([be()],Ra.prototype,"_details",void 0),o([be()],Ra.prototype,"_busy",void 0),o([be()],Ra.prototype,"_message",void 0),o([be()],Ra.prototype,"_automations",void 0),o([be()],Ra.prototype,"_automationsError",void 0),o([be()],Ra.prototype,"_source",void 0),o([be()],Ra.prototype,"_repair",void 0),Ra=o([_e("dc-migration-card")],Ra);const Ea=(e,t)=>e.robot_id&&t.robot_id?e.robot_id!==t.robot_id:e.entry_id?e.entry_id!==t.entry_id:e.device!==t.name,Ta=(e,t,i)=>null==e?t?.floorId:po(e,t,i)??void 0,La=e=>e.flatMap(e=>{if(!e||"object"!=typeof e)return[];const t=e;let i;try{i=fo(t.id)?Co(t):void 0}catch{i=void 0}return i?[{id:t.id,schedule:i}]:[]}),Ia=e=>JSON.stringify([e.time.slice(0,5),[...e.days].sort(),e.mode,[...e.rooms].sort((e,t)=>e-t),e.zones,e.mapId,e.suction,"all"===e.mode?1:e.repeats,e.presence,"wait"===e.presence?e.waitHours:null,e.notToday]),Ha=(e,t)=>{const i=new Set(t.map(e=>e.id).filter(e=>!!e)),o=Object.entries(e).filter(([e])=>e.startsWith("automation.")).map(([,e])=>e.attributes.id).filter(e=>"string"==typeof e&&!i.has(e));return new Set(o)},Va="dreame-control-backup",Na=e=>Array.isArray(e),ja=e=>{const t=e.map(e=>e[0]),i=e.map(e=>e[1]);return[Math.min(...t),Math.min(...i),Math.max(...t),Math.max(...i)]};let Pa=class extends pe{constructor(){super(...arguments),this._busy=!1}_t(e,t){return xe(this.hass,e,t)}async _export(){if(this.hass&&this.device&&(!this.model?.angledZones||confirm(this._t("export_angled_confirm")))){this._busy=!0;try{const e=this.model,t=(await Ro(this.hass,this.device)).filter(e=>e.simple&&e.config).map(e=>e.config),i={format:Va,version:1,created:(new Date).toISOString(),device:this.device.name,robot_id:this.device.robot_id,entry_id:this.device.entry_id,map_id:e?.floorId??null,restrictions:e?{walls:e.walls.map(e=>e.slice(0,4)),zones:e.noGo.map(ja),no_mops:e.noMop.map(ja)}:null,history:await He(this.hass,this.device.entry_id),automations:t},o=new Blob([JSON.stringify(i,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(o),a.download=`dreame-control-${this.device.name.replace(/\W+/g,"-").toLowerCase()}-${i.created.slice(0,10)}.json`,a.click(),window.setTimeout(()=>URL.revokeObjectURL(a.href),1e4),this._message={text:this._t("export_done",{count:t.length})}}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}finally{this._busy=!1}}}async _pick(e){const t=e.target,i=t.files?.[0];if(t.value="",i)try{const e=JSON.parse(await i.text());if(!(e=>!!e&&e.format===Va&&Na(e.automations)&&Na(e.history??[])&&(null==e.restrictions||Na(e.restrictions.walls)&&Na(e.restrictions.zones)&&Na(e.restrictions.no_mops)))(e))throw new Error(this._t("import_invalid"));this._pending=e,this._message=void 0}catch(e){this._message={text:this._t("error_prefix",{error:Ke(e,this.hass)}),error:!0}}}get _floors(){const e=this.device&&De(this.device);return bo(e?this.hass?.states[e]:void 0)}_otherRobot(e){return!this.device||Ea(e,this.device)}_zonesBlocked(e){return this.device?((e,t,i,o)=>Ea(e,t)?"import_zones_other_robot":null!=e.map_id&&i&&Ta(e.map_id,i,o)!==i.floorId?"import_zones_other_map":void 0)(e,this.device,this.model,this._floors):"import_zones_other_robot"}async _restoreZones(){const e=this._pending;if(e?.restrictions&&this.hass&&this.device&&!this._zonesBlocked(e)&&(null!=e.map_id||confirm(this._t("import_zones_no_map")))&&confirm(this._t("import_zones_confirm"))){this._busy=!0;try{const a=await Le(this.hass,this.device.entry_id,e.restrictions,Ta(e.map_id,this.model,this._floors)),r=!1===a?.confirmed?` ${this._t("saved_unconfirmed")}`:"";let s=0;try{s=e.history?.length?(await(t=this.hass,i=this.device.entry_id,o=e.history,t.callWS({type:`${$e}/history/import`,entry_id:i,snapshots:o}))).added:0}catch(e){return void(this._message={text:this._t("import_versions_failed",{error:Ke(e,this.hass)})+r,error:!0})}const n=s?this._t("import_done_history",{count:s}):this._t("import_done");this._message={text:n+r}}catch(e){const t="other_map"===e.code?this._t("error_other_floor"):Ke(e,this.hass);this._message={text:this._t("error_prefix",{error:t}),error:!0}}finally{this._busy=!1}var t,i,o}}async _restoreAutomations(){const e=this._pending,t=this.device&&De(this.device);if(!(e&&this.hass&&this.device&&t&&confirm(this._t("import_automations_confirm"))))return;const i=La(e.automations),o=wo(this.device,t),a=o.suction?this.hass.states[o.suction]:void 0,r=a?.attributes.options??[];this._busy=!0;let s=0,n=0;const l=[];try{const t=await Ro(this.hass,this.device),a=((e,t)=>{const i=new Set(t.existing.filter(e=>e.simple).map(e=>Ia(e.simple)));return e.map(({id:e,schedule:o})=>{if(t.otherRobot&&"all"!==o.mode)return{action:"skip",reason:"other_robot_rooms"};const a={...o,suction:(r=o.suction,s=t.suctions,!r||s.length&&!s.includes(r)?null:r),mapId:t.otherRobot?null:po(o.mapId,t.live,t.knownFloors)};var r,s;const n=t.otherRobot?void 0:t.existing.find(t=>t.id===e);return n&&!n.simple?{action:"skip",reason:"advanced"}:t.otherRobot||n||!t.foreignIds?.has(e)?!n&&i.has(Ia(a))?{action:"skip",reason:"duplicate"}:(i.add(Ia(a)),{action:"save",id:t.otherRobot?t.newId():e,schedule:a,current:n}):{action:"skip",reason:"foreign"}})})(i,{otherRobot:this._otherRobot(e),existing:t,suctions:r,live:this.model,knownFloors:this._floors,newId:Vo,foreignIds:Ha(this.hass.states,t)});for(const e of a){if("skip"===e.action){n++;continue}const t=zo(e.schedule,o,e.id,mo(go(this.device,this._t("robot_name")),e.schedule.time)),i=Ao(e.current?.config,t),a=await Io(this.hass,i,()=>this.hass);a&&l.push(a),s++}this._message=l.length?{text:this._t("category_not_applied",{error:l[0]===To?this._t("automation_not_found_yet"):l[0]}),error:!0}:{text:n?this._t("import_done_skipped",{count:n}):this._t("import_done")}}catch(e){this._message={text:this._t("import_partial",{done:s,total:i.length,error:Ke(e,this.hass)}),error:!0}}finally{this._busy=!1,s&&ho()}}render(){const e=this._pending,t=e?La(e.automations):[],i=e?e.automations.length-t.length:0,o=e?this._zonesBlocked(e):void 0,a=e&&this._otherRobot(e)?t.filter(e=>"all"!==e.schedule.mode).length:0;return F`
      <h3 class="block-title">${this._t("backup_title")}</h3>
      <div class="hint">${this._t("backup_hint")}</div>
      <div class="actions">
        <button class="btn" ?disabled=${this._busy} @click=${this._export}>${this._t("export")}</button>
        <label
          class="btn"
          tabindex="0"
          role="button"
          @keydown=${e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),e.currentTarget.querySelector("input")?.click())}}
          >${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick}
        /></label>
      </div>
      ${e?F`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
            <div class="sub">${this._t("import_summary",{date:Zo(this.hass,new Date(e.created),{dateStyle:"medium",timeStyle:"short"}),device:e.device})}</div>
            ${this._otherRobot(e)?F`<div role="status" aria-live="polite" class="message error">${this._t("import_other_device")}</div>`:Y}
            ${a?F`<div class="hint">${this._t("import_other_robot_rooms",{count:a})}</div>`:Y}
            ${t.length?F`<div class="list">
                  ${t.map(({schedule:e})=>F`<div class="item"><div class="grow title">${e.time} · ${e.name||this._t("robot_name")}</div></div>`)}
                </div>`:Y}
            ${i?F`<div class="hint">${this._t("import_skipped",{count:i})}</div>`:Y}
            ${e.restrictions&&o?F`<div class="hint">${this._t(o)}</div>`:Y}
            <div class="actions">
              ${e.restrictions?F`<button class="btn" ?disabled=${this._busy||!!o} @click=${this._restoreZones}>
                    ${this._t("import_zones",{count:e.restrictions.zones.length+e.restrictions.no_mops.length+e.restrictions.walls.length})}
                  </button>`:Y}
              ${t.length?F`<button class="btn" ?disabled=${this._busy} @click=${this._restoreAutomations}>
                    ${this._t("import_automations",{count:t.length})}
                  </button>`:Y}
            </div>
          </div>`:Y}
      ${this._message?F`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:Y}
    `}};Pa.styles=Vi,o([ve({attribute:!1})],Pa.prototype,"hass",void 0),o([ve({attribute:!1})],Pa.prototype,"device",void 0),o([ve({attribute:!1})],Pa.prototype,"model",void 0),o([be()],Pa.prototype,"_pending",void 0),o([be()],Pa.prototype,"_busy",void 0),o([be()],Pa.prototype,"_message",void 0),Pa=o([_e("dc-backup-card")],Pa);let qa=class extends pe{_t(e,t){return xe(this.hass,e,t)}connectedCallback(){super.connectedCallback(),this._load().catch(e=>this._error=Ke(e,this.hass))}async _load(){this.hass&&this.device&&(this._data=await this.hass.callWS({type:`${$e}/settings/get`,entry_id:this.device.entry_id}))}async _set(e){if(!this._data||!this.hass||!this.device)return;const t=this._data,i={...t.settings,...e};this._data={...t,settings:i};try{const e=await this.hass.callWS({type:`${$e}/settings/set`,entry_id:this.device.entry_id,settings:i});o=this.device.entry_id,Pe.delete(o),"undefined"!=typeof window&&window.dispatchEvent(new CustomEvent(Oe,{detail:o})),e&&this._data&&(this._data={...this._data,settings:{...this._data.settings,...e}}),this._error=void 0}catch(e){this._error=Ke(e,this.hass);try{await this._load()}catch{this._data=t}this.requestUpdate()}var o}_toggleTarget(e){const t=this._data.settings.notify_targets;this._set({notify_targets:t.includes(e)?t.filter(t=>t!==e):[...t,e]})}_friendly(e){return this.hass?.states[e]?.attributes.friendly_name??e}render(){const e=this._data;if(!e)return this._error?F`<div role="status" aria-live="polite" class="message error">${this._error}</div>`:Y;const t=e.settings,i=(e,i)=>F`<div class="item"><div class="grow title">${this._t(i)}</div>${qi(t[e],()=>this._set({[e]:!t[e]}),this._t(i))}</div>`;return F`
      <h3 class="block-title">${this._t("notifications_title")}</h3>
      ${e.notify_services.length?F`<div class="hint">${this._t("notify_targets")}</div>
            <div class="list">
              ${e.notify_services.map(e=>F`<div class="item">
                  <div class="grow title">${e.replace(/^mobile_app_/,"").replace(/_/g," ")}</div>
                  ${qi(t.notify_targets.includes(e),()=>this._toggleTarget(e),e.replace(/^mobile_app_/,"").replace(/_/g," "))}
                </div>`)}
            </div>`:F`<div class="hint">${this._t("notify_none")}</div>`}
      ${t.notify_targets.length?F`<div class="list">
            ${i("notify_finished","notify_finished")} ${i("notify_error","notify_error")}
            ${i("notify_consumable","notify_consumable")}
          </div>`:Y}
      <div class="item">
        <div class="grow title">${this._t("todo_list")}</div>
        <select
          aria-label=${this._t("todo_list")}
          .value=${t.todo_entity??""}
          @change=${e=>this._set({todo_entity:e.target.value||null})}
        >
          <option value="" ?selected=${!t.todo_entity}>${this._t("todo_none")}</option>
          ${e.todo_entities.map(e=>F`<option value=${e} ?selected=${t.todo_entity===e}>${this._friendly(e)}</option>`)}
        </select>
      </div>
      <div class="item">
        <div class="grow title">${this._t("wear_threshold")}</div>
        <select
          aria-label=${this._t("wear_threshold")}
          .value=${String(t.consumable_threshold)}
          @change=${e=>this._set({consumable_threshold:Number(e.target.value)})}
        >
          ${[...new Set([5,10,15,20,30,t.consumable_threshold])].sort((e,t)=>e-t).map(e=>F`<option value=${e} ?selected=${t.consumable_threshold===e}>${e} %</option>`)}
        </select>
      </div>
      ${this._error?F`<div role="status" aria-live="polite" class="message error">${this._error}</div>`:Y}

      <h3 class="block-title">${this._t("assist_title")}</h3>
      <div class="hint">${this._t("assist_hint")}</div>
    `}};qa.styles=Vi,o([ve({attribute:!1})],qa.prototype,"hass",void 0),o([ve({attribute:!1})],qa.prototype,"device",void 0),o([be()],qa.prototype,"_data",void 0),o([be()],qa.prototype,"_error",void 0),qa=o([_e("dc-notifications-card")],qa);const Oa=[{title:"group_dnd",match:/^dnd/},{title:"group_station",match:/(auto_empty|dust_collect|self_clean|drying|auto_water|auto_add_detergent|auto_mount|station|washing|drainage|hot_water|wash)/},{title:"group_carpet",match:/carpet/},{title:"group_cleaning",match:/(suction|water_volume|cleaning_mode|cleaning_route|mop|wetness|resume_cleaning|cleangenius|tight_mopping|cleaning_times|side_reach|intensive|edge|collision|obstacle|pet|stain)/},{title:"group_sound",match:/(volume|voice|sound|audio)/},{title:"group_map",match:/(multi_floor|map_rotation|mapping|map_)/},{title:"group_security",match:/(child_lock|camera|light|led)/},{title:"group_other",match:/./}],Za=/^(room_\d+_|selected_map$|reset_|clear_warning$|customized_cleaning$|cleaning_sequence$|start_mapping$|start_fast_mapping$|shortcut_\d+$)/,Wa=["switch","select","number","time","button"],Ka=/^(water_tank_draining|empty_water_tank|base_station_self_repair|backup_saved_map)$/,Ua=e=>e.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();let Fa=class extends Hi{constructor(){super(...arguments),this._query=""}render(){const e=this.hass,t=this.device;if(!e||!t)return Y;const i=Ua(this._query),o=new Map;for(const a of Wa)for(const[r,s]of Object.entries(t.entities[a]??{})){if(Za.test(r)||!Wi(e.states[s]))continue;const a=Oa.find(e=>e.match.test(r)).title;i&&!Ua(`${Zi(e.states[s],t.name)} ${this.t(a)}`).includes(i)||(o.has(a)||o.set(a,[]),o.get(a).push({key:r,id:s}))}return F`
      <div class="block">
        <input
          class="search"
          type="search"
          .value=${this._query}
          placeholder=${this.t("settings_search")}
          aria-label=${this.t("settings_search")}
          @input=${e=>this._query=e.target.value}
        />
        ${i&&!o.size?F`<div class="hint">${this.t("settings_no_match",{text:this._query.trim()})}</div>`:Y}
      </div>
      <dc-migration-card class="block" ?console=${this.hasAttribute("console")} .hass=${e} .device=${t}></dc-migration-card>
      ${Oa.filter(e=>o.has(e.title)).map(i=>F`
          <div class="block">
          <h3 class="block-title">${this.t(i.title)}</h3>
          <div class="list">
            ${o.get(i.title).map(({key:i,id:o})=>{const a=e.states[o];return Ui(e,a,Zi(a,t.name),Ka.test(i)?e=>this.t("confirm_action",{action:e}):void 0)})}
          </div>
          </div>
        `)}
      ${je(e)?F`<div class="block"><dc-notifications-card ?console=${this.hasAttribute("console")} .hass=${e} .device=${t}></dc-notifications-card></div>
            <div class="block"><dc-backup-card ?console=${this.hasAttribute("console")} .hass=${e} .device=${t} .model=${this.model}></dc-backup-card></div>`:F`<div class="block"><div class="hint">${this.t("admin_only_settings")}</div></div>`}
    `}};Fa.styles=Vi,o([be()],Fa.prototype,"_query",void 0),Fa=o([_e("dc-settings-section")],Fa);let Ba=class extends pe{constructor(){super(...arguments),this._busy=!1}_t(e,t){return xe(this.hass,e,t)}async _decide(e,t){if(this.device&&this.hass&&confirm(this._t(t))){this._busy=!0,this._error=void 0;try{await((e,t,i)=>e.callWS({type:`${$e}/map/temporary`,entry_id:t,op:i}))(this.hass,this.device.entry_id,e)}catch(e){this._error=this._t("error_prefix",{error:Ke(e,this.hass)})}finally{this._busy=!1}}}render(){const e=this.device&&De(this.device),t=e?this.hass?.states[e]:void 0;return t?.attributes.has_temporary_map?F`
      <div class="banner">
        <div class="head">${kt(_t,20)} <b>${this._t("temp_map_title")}</b></div>
        <p>${this._t("temp_map_text")}</p>
        ${this._error?F`<p class="error">${this._error}</p>`:Y}
        ${je(this.hass)?F`<div class="actions">
          <button class="btn primary" ?disabled=${this._busy} @click=${()=>this._decide("keep","temp_map_keep_confirm")}>
            ${this._t("temp_map_keep")}
          </button>
          <button class="btn" ?disabled=${this._busy} @click=${()=>this._decide("discard","temp_map_discard_confirm")}>
            ${this._t("temp_map_discard")}
          </button>
        </div>`:F`<p class="hint">${this._t("temp_map_admin_only")}</p>`}
      </div>
    `:Y}};Ba.styles=c`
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
  `,o([ve({attribute:!1})],Ba.prototype,"hass",void 0),o([ve({attribute:!1})],Ba.prototype,"device",void 0),o([be()],Ba.prototype,"_busy",void 0),o([be()],Ba.prototype,"_error",void 0),Ba=o([_e("dc-temp-map-banner")],Ba);const Ga={capture:!0};class Ya{constructor(e,t,i=window){this._onChange=e,this._element=t,this._target=i,this.open=!1,this.outside=e=>{const t=this._element();t&&e.composedPath().includes(t)||this.set(!1)}}set(e){e!==this.open&&(this.open=e,e?this._target.addEventListener("pointerdown",this.outside,Ga):this._target.removeEventListener("pointerdown",this.outside,Ga),this._onChange())}}const Ja=c`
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
`,Qa=2e3;class Xa extends pe{constructor(){super(...arguments),this.cooperative=!1,this._error=!1,this._stale=!1,this._obstacleNameOf=e=>la(this.hass,e),this._section="clean",this._locked=!1,this._tilted=!1,this._native=!1,this._tools=new Ya(()=>this.requestUpdate(),()=>this.renderRoot?.querySelector(".tools")),this._nativeRef=null,this._nativeFeed=new Wt(()=>this.requestUpdate(),()=>this._onReady()),this._tracker=new ca,this._roomStatesKey="",this._gen=0,this._retryDelay=Qa,this._onReady=()=>{window.clearTimeout(this._retryTimer),this._retryDelay=Qa,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),1e3)},this._themeKey="",this._paused=!1,this._onVisibility=()=>{window.clearTimeout(this._hideTimer),document.hidden?this._hideTimer=window.setTimeout(()=>{document.hidden&&(this._paused=!0,window.clearTimeout(this._retryTimer),this._retryTimer=void 0,this._unsubscribe())},3e4):this._paused&&(this._paused=!1,this._subscribe(!0))},this._smallerOverride=new Ti(()=>this.requestUpdate()),this._obstacleKey=e=>{"Escape"===e.key&&(e.preventDefault(),e.stopPropagation(),this._closeObstacle())},this._closeObstacle=()=>{this._obstacle=void 0},this._obstacleBusy=!1,this._brokenPhoto=!1,this._obstacleFromPreview=!1,this._holdMenuKey=e=>{if("Escape"===e.key)return e.preventDefault(),e.stopPropagation(),void(this._hold=void 0);if("ArrowDown"!==e.key&&"ArrowUp"!==e.key)return;e.preventDefault();const t=[...this.renderRoot.querySelectorAll(".hold-menu button:not([disabled])")],i=(t.indexOf(this.renderRoot.activeElement)+("ArrowDown"===e.key?1:-1)+t.length)%t.length;t[i]?.focus()}}_buildModel(e){return new Pt(e.map,Re(e.map,e.names,this._vacuum),"docked"===this._vacuum?.state)}_t(e,t){return xe(this.hass,e,t)}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this._onVisibility),this._subscribe(),document.hidden&&this._onVisibility()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._onVisibility),this._tools.set(!1),window.clearTimeout(this._hideTimer),this._paused=!1,this._unsubscribe(),window.clearTimeout(this._retryTimer),this._conn?.removeEventListener("ready",this._onReady),this._conn=void 0}willUpdate(e){if((e.has("_model")||e.has("hass"))&&this._updateProgress(),e.has("device")?(this._subscribe(),this._syncNative()):e.has("hass")&&!this._unsub&&void 0===this._retryTimer&&this._subscribe(),e.has("hass")&&this.hass){const e=((e,t)=>[e?.darkMode,e?.theme,t?.theme,t?.dark,t?.primaryColor,t?.accentColor].join(":"))(this.hass.themes,this.hass.selectedTheme);e!==this._themeKey&&(this._themeKey=e,this._palette=((e,t)=>{const i=getComputedStyle(e),o=Yt(i,"--primary-text-color",t?"#e1e1e1":"#212121");return{wall:t?"#d5dae1":"#5d6775",wallSide:t?"#454b55":"#8f99a7",speck:t?"rgba(255, 255, 255, 0.28)":"rgba(40, 50, 65, 0.32)",slab:t?"#15181c":"#b9c0ca",cleaned:"#ffffff",cleanedOpacity:t?.14:.45,floor:Xt(Yt(i,"--secondary-text-color","#727272"),.16),carpet:Xt(o,.18),rooms:t?Gt:Bt,selected:Xt(Yt(i,"--primary-color","#03a9f4"),.72),primary:Yt(i,"--primary-color","#03a9f4"),error:Yt(i,"--error-color","#db4437"),info:Yt(i,"--info-color","#039be5"),path:Xt(o,.55),text:o,background:Yt(i,"--card-background-color",t?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}updated(e){this._map!==this._mapView&&(this._mapView=this._map);for(const[t,i]of[["_hold",".hold-menu button:not([disabled])"],["_obstacle",".popup .banner-close"]]){if(!e.has(t))continue;const o=e.get(t);this[t]&&!o?(this._returnFocus=Ct(),this.renderRoot.querySelector(i)?.focus()):!this[t]&&o&&(this._returnFocus?.focus?.(),this._returnFocus=void 0)}}_overrideModel(e){const t=e.override?.model;return this._smallerOverride.forget(t),this._smallerOverride.model(t)}_updateProgress(){this._progress=this._tracker.update(this._model,this._vacuum);const e=this._progress?.rooms??[],t=e.map(e=>`${e.id}:${e.state}`).join(",");t!==this._roomStatesKey&&(this._roomStatesKey=t,this._roomStates=e.length?new Map(e.map(e=>[e.id,e.state])):void 0)}_hasSections(){return!0}_goSection(e){return e===this._currentSection||!!this.confirmLeave()&&(this._section=e,!0)}confirmLeave(){return!this._sectionEl?.isDirty()||confirm(this._t("unsaved_confirm"))}async _withSection(e,t){this._goSection(e)&&(this.dispatchEvent(new CustomEvent("open-section",{detail:e,bubbles:!0,composed:!0})),await this.updateComplete,this._sectionEl&&t(this._sectionEl))}_holdAction(e){const t=this._hold,i=this._vacuum;if(this._hold=void 0,!t||!i||!this.hass)return;const[o,a]=t.mm,r=e=>e.catch(()=>{});if("clean"!==e&&"goto"!==e&&"spot"!==e||!(e=>"cleaning"===e?.state||!0===e?.attributes.started)(i)||confirm(this._t("replace_task_confirm")))switch(e){case"clean":r(Te(this.hass,"vacuum_clean_segment",i.entity_id,{segments:[t.room]}));break;case"goto":r(Te(this.hass,"vacuum_goto",i.entity_id,{x:o,y:a}));break;case"spot":r(Te(this.hass,"vacuum_clean_spot",i.entity_id,{points:[[o,a]],repeats:1}));break;case"router":r(Te(this.hass,"vacuum_set_router_position",i.entity_id,{x:o,y:a}));break;case"select":this._withSection("clean",e=>e.selectRoom?.(t.room));break;case"settings":this._withSection("edit",e=>e.openRoom?.(t.room))}}get _lockKey(){return`dreame_control.lock.${this.device?.entry_id}`}_toggleLock(){this._locked=!this._locked,localStorage.setItem(this._lockKey,this._locked?"1":"0")}get _tiltKey(){return`dreame_control.tilt.${this.device?.entry_id}`}_toggleTilt(){this._tilted=!this._tilted,localStorage.setItem(this._tiltKey,this._tilted?"1":"0"),this._syncNative()}get _nativeKey(){return`dreame_control.native.${this.device?.entry_id}`}_toggleNative(){this._native=!this._native,localStorage.setItem(this._nativeKey,this._native?"1":"0"),this._syncNative()}_syncNative(){const e=this._native&&!this._tilted&&!!this._mapCamera&&!!this._unsub&&!!this.hass&&!!this.device,t=this.hass,i=this.device?.entry_id;this._nativeFeed.sync(e,e=>((e,t,i)=>e.connection.subscribeMessage(i,{type:`${$e}/map/native/subscribe`,entry_id:t}))(t,i,e)),this._native||this._nativeFeed.clear()}get _mapCamera(){return this.device?.entities.camera?.map_map}_nativeImage(e,t){const i=(e=>e.enabled&&!e.tilted&&!e.preview&&!e.editingZones)({enabled:this._native,tilted:this._tilted,preview:!!t.override||e!==this._model,editingZones:t.hideRestrictions}),o=i?((e,t)=>!e||e.empty||e.wifi||!t?null:t.mapId===e.mapId?t:null)(e,this._nativeFeed.frame):null;return Kt(o,this._nativeRef)||(this._nativeRef=o),this._nativeRef}_subscribe(e=!1){if(window.clearTimeout(this._retryTimer),this._retryTimer=void 0,!this.hass||!this.device||!this.isConnected||this._paused)return;const t=this.device.entry_id;if(!e&&this._subscribedTo===t&&this._unsub)return;this._conn!==this.hass.connection&&(this._conn?.removeEventListener("ready",this._onReady),this._conn=this.hass.connection,this._conn.addEventListener("ready",this._onReady));const i=this._subscribedTo===t;this._unsubscribe(),this._subscribedTo=t,i||(this._locked="1"===localStorage.getItem(this._lockKey),this._tilted="1"===localStorage.getItem(this._tiltKey),this._native="1"===localStorage.getItem(this._nativeKey),this._nativeFeed.clear(),this._model=void 0,this._lastMap=void 0,this._obstacle=void 0,this._hold=void 0,this._error=!1,this._stale=!1,this._retryDelay=Qa);const o=++this._gen,a=(r=this.hass,s=t,n=0,l=e=>{if(o===this._gen){if(e.reload)return this._onReady();this._error=!1,this._stale=!1,this._retryDelay=Qa,this._lastMap=e,this._model=this._buildModel(e)}},r.connection.subscribeMessage(l,{type:`${$e}/map/subscribe`,entry_id:s,map_index:n}));var r,s,n,l;this._unsub=a,this._syncNative(),a.catch(()=>{o===this._gen&&(this._unsub=void 0,this._nativeFeed.stop(),this._error=!this._model,this._stale=!!this._model,this._retryTimer=window.setTimeout(()=>this._subscribe(!0),this._retryDelay),this._retryDelay=Math.min(2*this._retryDelay,6e4))})}_unsubscribe(){const e=this._unsub;this._unsub=void 0,this._gen++,this._nativeFeed.stop(),e?.then(e=>e()).catch(()=>{})}get _vacuum(){const e=this.device&&De(this.device);return e?this.hass?.states[e]:void 0}get _showOrder(){const e=this.device?.entities.switch?.cleaning_sequence;return!!e&&"on"===this.hass?.states[e]?.state}get _sections(){const e=this.tabs?.length?pa.filter(e=>this.tabs.includes(e.id)):pa;return e.length?e:pa}get _mapState(){return this._sectionEl?.stableMapState()??Ii}_sectionLook(){return{console:!1,wide:!1}}get _currentSection(){const e=this._sections;return e.some(e=>e.id===this._section)?this._section:e[0].id}_renderSection(){const e=this._currentSection,{tag:t}=this._sections.find(t=>t.id===e),i=`${t}:${this.device?.entry_id}`;if(this._sectionCache?.key!==i){const e=document.createElement(t);e.classList.add("section"),this._sectionCache={key:i,el:e}}const o=this._sectionCache.el,a=this._sectionLook();return o.toggleAttribute("console",a.console),o.toggleAttribute("wide",a.wide),o.hass=this.hass,o.device=this.device,o.model=this._model,o.mapView=this._mapView,o}_renderObstacle(e){const t=((e,t)=>{if(t.preview)return{photo:!1,ignore:!1,autoIgnored:!1};const i=t.aiDetection&&t.admin&&null!=e.ignoreStatus;return{photo:e.hasPicture,ignore:i&&(0===e.ignoreStatus||1===e.ignoreStatus),autoIgnored:i&&2===e.ignoreStatus}})(e,{preview:this._obstacleFromPreview,aiDetection:!!this.device?.capabilities?.ai_detection,admin:je(this.hass)}),i=this.device?.entities.camera??{},o=i.map_map??Object.entries(i).find(([e])=>!e.includes("data"))?.[1],a=o?this.hass?.states[o]?.attributes.access_token:void 0,r=o&&a&&t.photo?`/api/dreame_control/camera_map_obstacle_proxy/${o}?token=${a}&index=${e.key}`:void 0;return F`<div class="popup" role="dialog" aria-label=${la(this.hass,e.type)} @keydown=${this._obstacleKey}>
      <div class="popup-head">
        <b>${la(this.hass,e.type)}</b>
        <button class="banner-close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._closeObstacle}>
          ${kt(nt,16)}
        </button>
      </div>
      ${r&&!this._brokenPhoto?F`<img src=${r} alt=${la(this.hass,e.type)} @error=${()=>this._brokenPhoto=!0} />`:F`<div class="chip">${this._t("no_photo")}</div>`}
      ${this._renderObstacleIgnore(e,t)}
    </div>`}_renderObstacleIgnore(e,t){if(t.autoIgnored)return F`<div class="chip">${this._t("obstacle_ignored_auto")}</div>`;if(!t.ignore)return Y;const i=1===e.ignoreStatus;return F`<button
      class="obstacle-ignore"
      ?disabled=${!zt(this._vacuum)||this._obstacleBusy}
      @click=${()=>this._toggleObstacleIgnore(e,!i)}
    >
      ${kt(i?"M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z":"M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z",16)} ${this._t(i?"obstacle_unignore":"obstacle_ignore")}
    </button>
    ${this._obstacleError?F`<div class="chip error">${this._obstacleError}</div>`:Y}`}async _toggleObstacleIgnore(e,t){const i=this._vacuum;if(i&&this.hass){this._obstacleBusy=!0,this._obstacleError=void 0;try{await Te(this.hass,"vacuum_set_obstacle_ignore",i.entity_id,{x:e.x,y:e.y,obstacle_ignored:t}),Ei(this._obstacle,e)&&(this._obstacle=void 0)}catch(t){Ei(this._obstacle,e)&&(this._obstacleError=Ke(t,this.hass))}finally{this._obstacleBusy=!1}}}_renderStatus(e){const t=e.attributes,i=t.battery_level??t.battery,o=this.hass?.formatEntityState?.(e)??e.state;return F`
      <div class="status">
        <span class="chip state">${o}</span>
        ${null!=i?F`<span class="chip">${kt("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${i} %</span>`:Y}
        ${t.cleaned_area?F`<span class="chip">${kt("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${t.cleaned_area} m²</span>`:Y}
        ${t.cleaning_time?F`<span class="chip">${kt("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${t.cleaning_time} min</span>`:Y}
        ${void 0!==this._progress?.ratio?F`<span class="chip">${kt(it,16)} ${Math.round(100*this._progress.ratio)} %</span>`:Y}
      </div>
    `}_renderMapLayer(e,t=!0){const i=this._vacuum,o=this._mapState,a=this._overrideModel(o)??this._model;return F`
      ${a&&!a.empty?F`<dc-map-view
            .model=${a}
            .preview=${!!o.override}
            .palette=${this._palette}
            .selected=${o.selected}
            .shapes=${o.shapes}
            .hideRestrictions=${o.hideRestrictions}
            .showOrder=${this._showOrder}
            .cooperative=${this.cooperative}
            .locked=${this._locked}
            .tilted=${this._tilted}
            .native=${this._nativeImage(a,o)}
            .hintTouch=${this._t("hint_two_fingers")}
            .hintWheel=${this._t("hint_ctrl_wheel")}
            .deleteLabel=${this._t("delete")}
            .obstacleLabel=${this._t("obstacle_label")}
            .renderFailedLabel=${this._t("map_error")}
            .obstacleName=${this._obstacleNameOf}
            @map-tap=${e=>this._sectionEl?.onMapTap(e.detail)}
            @shape-change=${e=>this._sectionEl?.onShapeChange(e.detail)}
            @shape-delete=${e=>this._sectionEl?.onShapeDelete(e.detail)}
            @map-too-large=${()=>{const e=o.override?.model;e?this._smallerOverride.shrink(e):this._lastMap&&(this._model=this._buildModel(this._lastMap))}}
            @obstacle-tap=${e=>{this._obstacle=e.detail,this._obstacleFromPreview=!!o.override,this._obstacleError=void 0,this._brokenPhoto=!1}}
            @map-hold=${e=>{const t=o.override?.model;t&&!t.wifi||(this._hold=e.detail)}}
            .roomStates=${this._roomStates}
          ></dc-map-view>`:F`<div class="message">${this._error?this._t("map_error"):a?this._t("empty_map"):this._t("loading_map")}</div>`}
      ${this._stale&&!o.override?F`<div class="chip stale" role="status">${this._t("map_stale")}</div>`:Y}
      ${o.override?F`<div class="banner">
            <span>${o.override.label}</span>
            <button class="banner-close" @click=${()=>this._sectionEl?.onOverrideClose()}>${kt(nt,18)} ${this._t("back_to_live")}</button>
          </div>`:i?F`<div class="top ${t?"":"full"}">
              ${e?this._renderStatus(i):Y}
              <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
              <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
            </div>`:Y}
      ${this._obstacle?this._renderObstacle(this._obstacle):Y}
      ${this._hold?this._renderHoldMenu(this._hold):Y}
      ${t?(r={open:this._tools.open,active:this._locked||this._tilted||this._native&&!!this._mapCamera,label:this._t("map_tools"),onToggle:()=>this._tools.set(!this._tools.open),onClose:()=>{this._tools.set(!1),this.renderRoot.querySelector(".tools .menu")?.focus()}},s=this._mapButtonList("fab"),F`
    <div class="tools ${r.open?"open":""}" style="--n:${s.length}" @keydown=${e=>{"Escape"===e.key&&r.open&&(e.preventDefault(),e.stopPropagation(),r.onClose())}}>
      <button
        class="fab menu"
        title=${r.label}
        aria-label=${r.label}
        aria-expanded=${r.open?"true":"false"}
        aria-controls="map-tools-items"
        @click=${r.onToggle}
      >
        <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
        ${r.active&&!r.open?F`<span class="dot" aria-hidden="true"></span>`:Y}
      </button>
      <div id="map-tools-items" class="tools-items" ?inert=${!r.open}>
        ${s.map((e,t)=>F`<div class="tool" style="--i:${t}">${e}</div>`)}
      </div>
    </div>
  `):Y}
    `;var r,s}_renderHoldMenu(e){const t=!!this._mapState.override?.model.wifi,i=this._mapState.override?.model??this._model,o=t?void 0:i?.rooms.find(t=>t.id===e.room&&!t.hidden),a=this.device?.capabilities?.wifi_map&&je(this.hass);if(t&&!a)return Y;const r=zt(this._vacuum),s=this._map?.clientWidth??300,n=this._map?.clientHeight??300,l=Math.max(8,Math.min(e.x-110,s-228)),c=e.y+230>n?Math.max(8,e.y-230):e.y+12,d=(e,t,i)=>F`<button role="menuitem" ?disabled=${!r} @click=${()=>this._holdAction(e)}>${kt(t,18)}<span>${i}</span></button>`;return F`
      <div class="hold-backdrop" @click=${()=>this._hold=void 0} @contextmenu=${e=>e.preventDefault()}></div>
      <div class="hold-menu" role="menu" style="left:${l}px;top:${c}px" @keydown=${this._holdMenuKey}>
        ${o?F`<div class="hold-title">${o.name}</div>
              ${d("clean",it,this._t("clean_this_room"))}
              ${this._hasSections()&&this._sections.some(e=>"clean"===e.id)?d("select",ft,this._t("add_to_selection")):Y}
              ${this._hasSections()&&this._sections.some(e=>"edit"===e.id)?d("settings",lt,this._t("room_menu_settings")):Y}
              <div class="hold-sep"></div>`:Y}
        ${t?Y:F`${d("goto",ut,this._t("go_here"))} ${d("spot",ot,this._t("clean_spot"))}`}
        ${a?d("router","M20.2,5.9L21,5.1C19.6,3.7 17.8,3 16,3C14.2,3 12.4,3.7 11,5.1L11.8,5.9C13,4.8 14.5,4.2 16,4.2C17.5,4.2 19,4.8 20.2,5.9M19.3,6.7C18.4,5.8 17.2,5.3 16,5.3C14.8,5.3 13.6,5.8 12.7,6.7L13.5,7.5C14.2,6.8 15.1,6.5 16,6.5C16.9,6.5 17.8,6.8 18.5,7.5L19.3,6.7M19,13H17V9H15V13H5A2,2 0 0,0 3,15V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V15A2,2 0 0,0 19,13M8,18H6V16H8V18M11.5,18H9.5V16H11.5V18M15,18H13V16H15V18Z",this._t("router_here")):Y}
      </div>
    `}_renderMapButtons(e){return this._mapButtonList(e)}_mapButtonList(e){const t=[F`<button class=${e} title=${this._t("locate_robot")} @click=${()=>this._map?.locate()}>${kt("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>`,F`<button class="${e} lock ${this._locked?"on":""}" title=${this._t("lock_map")} aria-pressed=${this._locked?"true":"false"} @click=${this._toggleLock}>
        ${kt(this._locked?"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z":"M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z")}
      </button>`,F`<button class="${e} tilt ${this._tilted?"on":""}" title=${this._t("view_3d")} aria-pressed=${this._tilted?"true":"false"} @click=${this._toggleTilt}>
        <span class="tilt-text">${this._tilted?"2D":"3D"}</span>
      </button>`];return this._mapCamera&&t.push(F`<button class="${e} native ${this._native?"on":""}" title=${this._t("map_native")} aria-pressed=${this._native?"true":"false"} @click=${this._toggleNative}>
          ${kt("M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z")}
        </button>`),t}}o([ve({attribute:!1})],Xa.prototype,"hass",void 0),o([ve({attribute:!1})],Xa.prototype,"device",void 0),o([ve({attribute:!1})],Xa.prototype,"tabs",void 0),o([ve({type:Boolean})],Xa.prototype,"cooperative",void 0),o([be()],Xa.prototype,"_model",void 0),o([be()],Xa.prototype,"_error",void 0),o([be()],Xa.prototype,"_stale",void 0),o([be()],Xa.prototype,"_palette",void 0),o([be()],Xa.prototype,"_section",void 0),o([be()],Xa.prototype,"_mapView",void 0),o([be()],Xa.prototype,"_obstacle",void 0),o([be()],Xa.prototype,"_locked",void 0),o([be()],Xa.prototype,"_tilted",void 0),o([be()],Xa.prototype,"_native",void 0),o([be()],Xa.prototype,"_progress",void 0),o([be()],Xa.prototype,"_hold",void 0),o([fe("dc-map-view")],Xa.prototype,"_map",void 0),o([fe(".section")],Xa.prototype,"_sectionEl",void 0),o([be()],Xa.prototype,"_obstacleBusy",void 0),o([be()],Xa.prototype,"_brokenPhoto",void 0),o([be()],Xa.prototype,"_obstacleError",void 0);const er=c`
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
  .tilt-text {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  ${Ja}
`,tr=e=>{const t=e.target?.closest?.('[role="tab"]'),i=t?.parentElement;if(!t||!i)return;const o=Array.from(i.querySelectorAll(':scope > [role="tab"]')),a=((e,t,i)=>{if(i<=0)return-1;switch(e){case"ArrowRight":return(t+1)%i;case"ArrowLeft":return(t-1+i)%i;case"Home":return 0;case"End":return i-1;default:return-1}})(e.key,o.indexOf(t),o.length);a<0||(e.preventDefault(),o[a].focus(),o[a].click())};let ir=class extends Xa{constructor(){super(...arguments),this.variant="full",this.autoHeight=!1}_hasSections(){return"full"===this.variant}_call(e,t){this.hass&&Ee(this.hass,e,t.entity_id).catch(()=>{})}_renderCompact(e){const t=At(e);return F`<div class="compact">
      <button class="cbtn main" ?disabled=${!t.main.enabled} @click=${()=>this._call(t.main.service,e)}>
        ${kt(t.main.icon)} ${this._t(t.main.label)}
      </button>
      <button class="cbtn" title=${this._t("stop")} aria-label=${this._t("stop")} ?disabled=${!t.stop.enabled} @click=${()=>this._call("stop",e)}>${kt(xt)}</button>
      ${t.dock.visible?F`<button class="cbtn" title=${this._t("dock")} aria-label=${this._t("dock")} ?disabled=${!t.dock.enabled} @click=${()=>this._call("return_to_base",e)}>
            ${kt(pt)}
          </button>`:Y}
    </div>`}_renderControls(){const e=this._vacuum;return F`<div class="controls">
      ${this._sections.length>1?F`<nav class="tabs" role="tablist" @keydown=${tr}>
            ${this._sections.map(e=>{const t=this._currentSection===e.id;return F`<button
                role="tab"
                aria-selected=${t?"true":"false"}
                aria-controls="panel"
                tabindex=${t?0:-1}
                class=${t?"on":""}
                @click=${()=>this._goSection(e.id)}
              >
                ${kt(e.icon,18)}<span>${this._t(e.label)}</span>
              </button>`})}
          </nav>`:Y}
      <div class="scroll" id="panel" role="tabpanel">${e?this._renderSection():Y}</div>
    </div>`}render(){if(!this.device)return F`<div class="message">${this._t("loading")}</div>`;const e=this._vacuum,t=this._mapState.override?.model??this._model,i=!!t&&Math.round(t.rotation/90)%2!=0,[o,a]=t?i?[t.bounds.h,t.bounds.w]:[t.bounds.w,t.bounds.h]:[1,1],r=this.autoHeight&&t&&!t.empty?`aspect-ratio:${o} / ${a+12}`:"";return F`
      <div class="layout" @map-state-changed=${()=>this.requestUpdate()}>
        <div class="map-area" style=${r}>${this._renderMapLayer(!0)}</div>
        ${"map"===this.variant?Y:"compact"===this.variant?e?this._renderCompact(e):Y:this._renderControls()}
      </div>
    `}};ir.styles=[er,c`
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
    `],o([ve()],ir.prototype,"variant",void 0),o([ve({type:Boolean,reflect:!0,attribute:"auto-height"})],ir.prototype,"autoHeight",void 0),ir=o([_e("dc-vacuum-view")],ir);class or{constructor(e){this._host=e,this.devices=[],this._state="idle"}ensure(e){e&&"idle"===this._state&&(this._state="loading",ze(e,()=>this._host.isConnected).then(e=>{e?(this.devices=e,this._state="done",this._host.requestUpdate()):this._state="idle"}))}}let ar=class extends pe{constructor(){super(...arguments),this._list=new or(this),this._labels=e=>({entry_id:this._t("editor_device"),selector:this._t("editor_selector"),variant:this._t("editor_variant"),tabs:this._t("editor_tabs"),height:this._t("editor_height")}[e.name]??e.name),this._helpers=e=>({tabs:this._t("editor_tabs_help"),height:this._t("editor_height_help"),selector:this._t("editor_selector_help")}[e.name])}get _devices(){return this._list.devices}willUpdate(){this._list.ensure(this.hass)}setConfig(e){this._config=e}_t(e){return xe(this.hass,e)}_schema(){const e=`${this._devices.map(e=>`${e.entry_id}:${e.name}`).join(",")}|${this.hass?.language}|${this._config?.variant??"full"}`;return this._schemaCache?.key!==e&&(this._schemaCache={key:e,schema:this._buildSchema()}),this._schemaCache.schema}_buildSchema(){return[...this._devices.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:this._devices.map(e=>({value:e.entry_id,label:e.name}))}}},{name:"selector",selector:{boolean:{}}}]:[],{name:"variant",selector:{select:{mode:"list",options:[{value:"full",label:this._t("variant_full")},{value:"compact",label:this._t("variant_compact")},{value:"map",label:this._t("variant_map")}]}}},..."full"===(this._config?.variant??"full")?[{name:"tabs",selector:{select:{multiple:!0,mode:"list",options:pa.map(e=>({value:e.id,label:this._t(e.label)}))}}}]:[],{name:"height",selector:{text:{}}}]}_changed(e){const t={...e.detail.value};for(const e of["entry_id","height"])t[e]||delete t[e];t.tabs?.length&&"full"===t.variant||delete t.tabs,!1!==t.selector&&delete t.selector,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config?F`<ha-form
      .hass=${this.hass}
      .data=${{variant:"full",selector:!0,...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      .computeHelper=${this._helpers}
      @value-changed=${this._changed}
    ></ha-form>`:Y}};o([ve({attribute:!1})],ar.prototype,"hass",void 0),o([be()],ar.prototype,"_config",void 0),ar=o([_e("dreame-control-card-editor")],ar);let rr=class extends pe{constructor(){super(...arguments),this._list=new et(this,()=>this._config?.entry_id),this._choice=new Fe("card",()=>this.requestUpdate())}get _devices(){return this._list.devices}setConfig(e){if(!e)throw new Error("Invalid configuration");if(e.variant&&!["full","map","compact"].includes(e.variant))throw new Error("variant must be full, map or compact");this._config=e,this._choice.load(e.entry_id,!1!==e.selector)}static getStubConfig(){return{variant:"full"}}static getConfigElement(){return document.createElement("dreame-control-card-editor")}getCardSize(){return"map"===this._config?.variant?5:8}getGridOptions(){const e=this._config?.variant??"full";return this._config?.height?"full"===e?{columns:12,rows:8,min_columns:6,min_rows:5}:{columns:6,rows:"map"===e?4:5,min_columns:3,min_rows:3}:{columns:"full"===e?12:6,rows:"auto",min_columns:3}}_chooseRobot(e){const t=this.renderRoot.querySelector("dc-vacuum-view");t&&!t.confirmLeave()||this._choice.choose(e)}render(){const e=this._config,t=this._devices??[],i=this._choice.pick(t),o=e?.variant??"full",a=!1!==e?.selector&&t.length>1;return this._devices?i?F`
      <ha-card style=${e?.height?`height:${e.height}`:""}>
        ${a?F`<div class="robots" role="tablist" aria-label=${xe(this.hass,"device")} @keydown=${tr}>
              ${t.map(e=>F`<button
                  role="tab"
                  aria-selected=${e===i}
                  aria-controls="robot-panel"
                  tabindex=${e===i?0:-1}
                  class=${e===i?"on":""}
                  @click=${()=>this._chooseRobot(e.entry_id)}
                >
                  ${kt(wt,18)}<span>${e.name}</span>
                </button>`)}
            </div>`:Y}
        <dc-vacuum-view
          id="robot-panel"
          role=${a?"tabpanel":Y}
          .hass=${this.hass}
          .device=${i}
          .variant=${o}
          .tabs=${e?.tabs}
          .autoHeight=${!e?.height}
          .cooperative=${!0}
        ></dc-vacuum-view>
      </ha-card>
    `:F`<ha-card class="missing">${xe(this.hass,this._devices.length?"device_not_found":"no_device")}</ha-card>`:F`<ha-card class="missing">${xe(this.hass,"loading")}</ha-card>`}};rr.styles=c`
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
  `,o([ve({attribute:!1})],rr.prototype,"hass",void 0),o([be()],rr.prototype,"_config",void 0),rr=o([_e("dreame-control-card")],rr);const sr=2*Math.PI*46;let nr=class extends pe{constructor(){super(...arguments),this.battery=0,this.activity="idle"}render(){const e=Math.max(0,Math.min(100,this.battery));return F`<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" r=${46} />
      <circle
        class="level"
        cx="50"
        cy="50"
        r=${46}
        stroke=${e>50?"var(--success-color, #43a047)":e>20?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)"}
        stroke-dasharray="${sr*e/100} ${sr}"
        transform="rotate(-90 50 50)"
      />
      <circle class="spin" cx="50" cy="50" r=${40} />
      ${B`
        <g class="robot">
          <circle cx="50" cy="50" r="30" class="body" />
          <path d="M 28 40 A 24 24 0 0 1 72 40" class="bumper" />
          <circle cx="50" cy="44" r="8" class="lidar" />
          <circle cx="50" cy="44" r="3.5" class="lidar-dot" />
          <rect x="44" y="62" width="12" height="5" rx="2.5" class="button" />
        </g>`}
    </svg>`}};nr.styles=c`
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
  `,o([ve({type:Number})],nr.prototype,"battery",void 0),o([ve({reflect:!0})],nr.prototype,"activity",void 0),nr=o([_e("dc-robot-ring")],nr);const lr=c`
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
`,cr=(e,t)=>e.dispatchEvent(new CustomEvent("open-section",{detail:t,bubbles:!0,composed:!0}));let dr=class extends pe{_renderProgress(e){const t=(e,t)=>xe(this.hass,e,t),i=void 0!==e.ratio?Math.round(100*e.ratio):void 0,o=Math.max(0,Math.round(e.total-e.cleaned));return F`<div class="progress">
      <div class="progress-head">
        <span>${t("progress_title")}</span>
        <span class="sub">
          ${void 0!==i?F`<b>${i} %</b> · ${t("progress_remaining",{area:o})}`:F`${e.cleaned} m²`}
        </span>
      </div>
      ${void 0!==i?F`<div class="bar"><div style="width:${i}%"></div></div>`:Y}
      ${e.rooms.length?F`<div class="rooms">
            ${e.rooms.map(e=>F`<span class="room ${e.state}">
                ${"done"===e.state?"✓ ":"current"===e.state?F`<i class="dot"></i>`:Y}${e.name}
              </span>`)}
          </div>`:Y}
    </div>`}render(){const e=((e,t)=>{const i=t&&De(t);return i?e?.states[i]:void 0})(this.hass,this.device);if(!e)return Y;const t=e.attributes,i=Number(t.battery_level??t.battery??0),o="cleaning"===e.state?"cleaning":"error"===e.state?"error":t.charging||"charging"===t.status?"charging":"idle",a=e=>xe(this.hass,e);return F`
      <div class="hero">
        <dc-robot-ring .battery=${i} .activity=${o}></dc-robot-ring>
        <div class="grow">
          <div class="name">${this.device?.name}</div>
          <div class="big">${this.hass?.formatEntityState?.(e)??e.state}</div>
        </div>
      </div>
      <div class="stats">
        <div><span class="num">${i}</span><span class="unit">%</span><div class="label">${a("battery")}</div></div>
        <div><span class="num">${t.cleaned_area??0}</span><span class="unit">m²</span><div class="label">${a("area")}</div></div>
        <div><span class="num">${t.cleaning_time??0}</span><span class="unit">min</span><div class="label">${a("duration")}</div></div>
      </div>
      ${this.progress?this._renderProgress(this.progress):Y}
    `}};dr.styles=[lr,c`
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
    `],o([ve({attribute:!1})],dr.prototype,"hass",void 0),o([ve({attribute:!1})],dr.prototype,"device",void 0),o([ve({attribute:!1})],dr.prototype,"progress",void 0),dr=o([_e("dc-status-card")],dr);let hr=class extends pe{constructor(){super(...arguments),this._nextAt=0,this._nextSeq=0,this._invalidate=()=>{this._nextAt=0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),window.addEventListener(co,this._invalidate)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(co,this._invalidate)}willUpdate(){const e=this.device?.entry_id;if(!this.hass||!this.device||e===this._nextFor&&Date.now()-this._nextAt<3e5)return;this._nextFor=e,this._nextAt=Date.now();const t=++this._nextSeq;Ro(this.hass,this.device).then(i=>{if(this.device?.entry_id!==e||t!==this._nextSeq)return;const o=this.device&&De(this.device),a=o?this.hass?.states[o]?.attributes.selected_map_id:void 0;this._next=i.filter(e=>e.enabled&&e.simple&&(e=>"all"===e.mode||null==e.mapId||null==a||e.mapId===Number(a))(e.simple)).map(e=>({date:qo(e.simple,new Date,this.hass?.config?.time_zone),name:e.name})).filter(e=>!!e.date).sort((e,t)=>e.date.getTime()-t.date.getTime())[0]}).catch(()=>{t===this._nextSeq&&(this._next=void 0)})}render(){const e=e=>xe(this.hass,e),t=ta(this.hass,this.device)[0];return F`
      <h3>${e("agenda")}</h3>
      <button class="row" @click=${()=>cr(this,"schedules")}>
        ${kt(at)}
        <div class="grow">
          <div class="label">${e("next_clean")}</div>
          <div class="value">
            ${this._next?`${Zo(this.hass,this._next.date,{weekday:"long",hour:"2-digit",minute:"2-digit"})} · ${this._next.name}`:e("none")}
          </div>
        </div>
        ${kt(st)}
      </button>
      <button class="row" @click=${()=>cr(this,"history")}>
        ${kt(ht)}
        <div class="grow">
          <div class="label">${e("last_clean")}</div>
          <div class="value">
            ${t?`${Zo(this.hass,t.timestamp,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} · ${t.area} · ${t.duration}`:e("none")}
          </div>
        </div>
        ${kt(st)}
      </button>
    `}};hr.styles=lr,o([ve({attribute:!1})],hr.prototype,"hass",void 0),o([ve({attribute:!1})],hr.prototype,"device",void 0),o([be()],hr.prototype,"_next",void 0),hr=o([_e("dc-agenda-card")],hr);let pr=class extends pe{constructor(){super(...arguments),this._threshold=10,this._onThreshold=e=>{e.detail===this.device?.entry_id&&(this._thresholdFor=void 0,this.requestUpdate())}}connectedCallback(){super.connectedCallback(),window.addEventListener(Oe,this._onThreshold)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(Oe,this._onThreshold)}willUpdate(){const e=this.device?.entry_id;this.hass&&e&&e!==this._thresholdFor&&(this._thresholdFor=e,qe(this.hass,e).then(t=>{this._thresholdFor===e&&(this._threshold=t??10)}))}_alerts(){const e=this.device?.entities.sensor??{},t=[],i=e.error?this.hass?.states[e.error]:void 0;i&&!["no_error","unavailable","unknown"].includes(i.state)&&t.push({text:this.hass?.formatEntityState?.(i)??i.state,error:!0});for(const[i,o]of Object.entries(e)){if(!i.endsWith("_left")||i.endsWith("_time_left"))continue;const e=this.hass?.states[o],a=Number(e?.state);"%"===e?.attributes.unit_of_measurement&&!Number.isNaN(a)&&a<=this._threshold&&t.push({text:`${String(e.attributes.friendly_name??i).replace(`${this.device?.name} `,"")} · ${a} %`,error:!1})}return t}render(){const e=e=>xe(this.hass,e),t=this._alerts();return F`
      <h3>${e("section_maintenance")}</h3>
      ${t.length?t.map(e=>F`<button class="row" @click=${()=>cr(this,e.error?"clean":"maintenance")}>
              <span class=${e.error?"err":"warn"}>${kt(e.error?tt:$t)}</span>
              <div class="grow value">${e.text}</div>
              ${kt(st)}
            </button>`):F`<button class="row" @click=${()=>cr(this,"maintenance")}>
            <span class="ok">${kt("M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z")}</span>
            <div class="grow value">${e("all_good")}</div>
            ${kt(st)}
          </button>`}
    `}};pr.styles=[lr,c`
      .ok .icon {
        color: var(--success-color, #43a047);
      }
      .warn .icon {
        color: var(--warning-color, #ffa600);
      }
      .err .icon {
        color: var(--error-color, #db4437);
      }
    `],o([ve({attribute:!1})],pr.prototype,"hass",void 0),o([ve({attribute:!1})],pr.prototype,"device",void 0),o([be()],pr.prototype,"_threshold",void 0),pr=o([_e("dc-care-card")],pr);const ur=["settings","maintenance"];let _r=class extends Xa{constructor(){super(...arguments),this._narrow=!1,this._resize=new ResizeObserver(()=>{const e=this.clientWidth<=900;this.toggleAttribute("narrow",e),e!==this._narrow&&(this._narrow=e)})}connectedCallback(){super.connectedCallback(),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}willUpdate(e){super.willUpdate(e),this.cooperative=this._narrow}_sectionLook(){return{console:!0,wide:!1}}_open(e){this._goSection(e)&&this.renderRoot.querySelector(".content")?.scrollTo({top:0})}_mapTitle(){const e=this._vacuum?.attributes.selected_map;return e?`${this._t("live_map")} · ${e}`:this._t("live_map")}render(){if(!this.device)return F`<div class="message">${this._t("loading")}</div>`;const e=this._vacuum,t=this._currentSection,i=!ur.includes(t),o="clean"===t;return F`
      <div class="console" @map-state-changed=${()=>this.requestUpdate()} @open-section=${e=>this._open(e.detail)}>
        <nav class="page-tabs" role="tablist" @keydown=${tr}>
          ${this._sections.map(e=>{const i=t===e.id;return F`<button
              role="tab"
              aria-selected=${i?"true":"false"}
              aria-controls="panel"
              tabindex=${i?0:-1}
              class=${i?"on":""}
              @click=${()=>this._open(e.id)}
            >
              ${kt(e.icon,18)}<span>${this._t(e.label)}</span>
            </button>`})}
        </nav>
        <div class="content ${i?"with-map":"no-map"}" id="panel" role="tabpanel">
          ${i?F`<section class="map-card">
                <header class="map-head">
                  <span class="map-title">${this._mapTitle()}</span>
                  ${this._renderMapButtons("hbtn")}
                </header>
                <div class="map-body">${this._renderMapLayer(!1,!1)}</div>
              </section>`:Y}
          <div class="side">
            ${o?F`<dc-status-card .hass=${this.hass} .device=${this.device} .progress=${this._progress}></dc-status-card>`:Y}
            ${e?this._renderSection():F`<div class="waiting">${this._t("loading")}</div>`}
            ${o?F`<dc-agenda-card .hass=${this.hass} .device=${this.device}></dc-agenda-card>
                  <dc-care-card .hass=${this.hass} .device=${this.device}></dc-care-card>`:Y}
          </div>
        </div>
      </div>
    `}};var mr;_r.styles=[er,c`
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
      .waiting {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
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
    `],o([be()],_r.prototype,"_narrow",void 0),_r=o([_e("dc-console-view")],_r);let gr=mr=class extends pe{constructor(){super(...arguments),this.heading="",this._onKey=e=>{if("Escape"!==e.key||e.defaultPrevented)return;const t=document.activeElement;!e.composedPath().includes(this)&&t&&t!==document.body||this._requestClose()},this._onDevicesChanged=async()=>{const e=this.hass,t=this.device?.entry_id;if(!e||!t)return;const i=(await ze(e,()=>this.isConnected))?.find(e=>e.entry_id===t);i&&this.isConnected&&this.device?.entry_id===t&&(this.device=i)},this._focusFirst=()=>this.renderRoot.querySelector(".close")?.focus(),this._focusLast=()=>{const e=this.renderRoot.querySelector(".dialog"),t=e?(e=>{const t=[],i=e=>{for(const o of Array.from(e.children))o.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')&&o.tabIndex>=0&&!o.disabled&&o.getClientRects().length&&t.push(o),o.shadowRoot&&i(o.shadowRoot),i(o)};return i(e),t})(e).filter(e=>!e.classList.contains("sentinel")):[];(t[t.length-1]??this.renderRoot.querySelector(".close"))?.focus()}}_requestClose(){const e=this.renderRoot.querySelector("dc-console-view");e&&!e.confirmLeave()||this.close()}connectedCallback(){super.connectedCallback(),this.opener??=Ct(),window.addEventListener("keydown",this._onKey),this.addEventListener(Ae,this._onDevicesChanged),0===mr._open++&&(document.documentElement.style.overflow="hidden")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.removeEventListener(Ae,this._onDevicesChanged),0===--mr._open&&(document.documentElement.style.overflow="")}close(){this.isConnected&&(this.remove(),this.dispatchEvent(new Event("closed")),this.opener?.focus(),this.opener=void 0)}firstUpdated(){this.renderRoot.querySelector(".close")?.focus()}render(){return F`
      <div class="backdrop" @click=${()=>this._requestClose()}></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-label=${this.heading}>
        <span class="sentinel" tabindex="0" @focus=${this._focusLast}></span>
        <div class="head">
          <button class="close" title=${xe(this.hass,"close")} aria-label=${xe(this.hass,"close")} @click=${()=>this._requestClose()}>
            ${kt(nt)}
          </button>
          <div class="title">${this.heading}</div>
        </div>
        <dc-console-view .hass=${this.hass} .device=${this.device}></dc-console-view>
        <span class="sentinel" tabindex="0" @focus=${this._focusFirst}></span>
      </div>
    `}};gr._open=0,gr.styles=c`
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
  `,o([ve({attribute:!1})],gr.prototype,"hass",void 0),o([ve({attribute:!1})],gr.prototype,"device",void 0),o([ve()],gr.prototype,"heading",void 0),gr=mr=o([_e("dc-popup")],gr);let vr=class extends pe{constructor(){super(...arguments),this._list=new or(this),this._labels=e=>({entry_id:this._t("editor_device"),selector:this._t("editor_selector"),name:this._t("editor_name"),buttons:this._t("editor_buttons")}[e.name]??e.name)}get _devices(){return this._list.devices}setConfig(e){this._config=e}willUpdate(){this._list.ensure(this.hass)}_t(e){return xe(this.hass,e)}_schema(){const e=`${this._devices.map(e=>`${e.entry_id}:${e.name}`).join(",")}|${this.hass?.language}|`;return this._schemaCache?.key!==e&&(this._schemaCache={key:e,schema:this._buildSchema()}),this._schemaCache.schema}_buildSchema(){return[...this._devices.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:this._devices.map(e=>({value:e.entry_id,label:e.name}))}}},{name:"selector",selector:{boolean:{}}}]:[],{name:"name",selector:{text:{}}},{name:"buttons",selector:{select:{multiple:!0,mode:"list",options:br.map(e=>({value:e.id,label:this._t(e.label)}))}}}]}_changed(e){const t={...e.detail.value};t.entry_id||delete t.entry_id,t.name||delete t.name,!1!==t.selector&&delete t.selector,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config?F`<ha-form
      .hass=${this.hass}
      .data=${{buttons:["start_pause","stop","dock","locate"],selector:!0,...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      @value-changed=${this._changed}
    ></ha-form>`:Y}};o([ve({attribute:!1})],vr.prototype,"hass",void 0),o([be()],vr.prototype,"_config",void 0),vr=o([_e("dreame-control-tile-card-editor")],vr);const br=[{id:"start_pause",label:"start"},{id:"stop",label:"stop"},{id:"dock",label:"dock"},{id:"locate",label:"locate_sound"}];let fr=class extends pe{constructor(){super(...arguments),this._list=new et(this,()=>this._config?.entry_id),this._choice=new Fe("tile",()=>this.requestUpdate()),this._sending=!1}disconnectedCallback(){super.disconnectedCallback(),requestAnimationFrame(()=>{this.isConnected||(this._popup?.close(),this._popup=void 0)})}setConfig(e){if(!e)throw new Error("Invalid configuration");this._config=e,this._choice.load(e.entry_id,!1!==e.selector)}static getStubConfig(){return{buttons:["start_pause","stop","dock","locate"]}}static getConfigElement(){return document.createElement("dreame-control-tile-card-editor")}getCardSize(){return 2}getGridOptions(){return{columns:6,rows:2,min_columns:4,min_rows:2}}willUpdate(e){e.has("hass")&&this._popup?.isConnected&&(this._popup.hass=this.hass)}get _devices(){return this._list.devices}get _device(){return this._choice.pick(this._devices??[])}_t(e){return xe(this.hass,e)}_open(){const e=this._device;if(this._popup?.isConnected)return;if(!this.hass||!e)return;const t=this.renderRoot.querySelector("button.badge")??void 0,i=((e,t,i,o)=>{const a=document.createElement("dc-popup");return a.opener=o??Ct(),a.hass=e,a.device=t,a.heading=i,document.body.append(a),a})(this.hass,e,this._config?.name||e.name,t);i.addEventListener("closed",()=>{this._popup===i&&(this._popup=void 0)}),this._popup=i}_press(e,t,i){e.stopPropagation(),this._sending=!0,window.setTimeout(()=>this._sending=!1,1500),this.hass?.callService("vacuum",t,{entity_id:i}).catch(()=>{})}_renderName(e){const t=this._devices??[],i=this._config?.name&&t.length<2?this._config.name:e.name;if(!1===this._config?.selector||t.length<2)return F`<div class="name">${i}</div>`;const o=e=>e.stopPropagation();return F`<label class="name pick" @click=${o} @pointerdown=${o}>
      <span>${i}</span>${kt(rt,18)}
      <select
        aria-label=${this._t("device")}
        @change=${e=>this._choice.choose(e.target.value)}
      >
        ${t.map(t=>F`<option value=${t.entry_id} ?selected=${t===e}>${t.name}</option>`)}
      </select>
    </label>`}_status(e,t){const i=e.attributes,o=[this.hass?.formatEntityState?.(e)??e.state];if("cleaning"===e.state){const e=t.entities.sensor?.current_room,a=e?this.hass?.states[e]?.state:void 0;a&&!["unknown","unavailable","none"].includes(a)&&o.push(a),i.cleaned_area&&o.push(`${i.cleaned_area} m²`)}return null!=i.battery_level&&o.push(`${i.charging||"charging"===i.status?"⚡ ":""}${i.battery_level} %`),o.join(" · ")}render(){const e=this._device,t=e&&De(e),i=t?this.hass?.states[t]:void 0;if(!this._devices)return F`<ha-card class="empty">${this._t("loading")}</ha-card>`;if(!i)return F`<ha-card class="empty">${this._t(this._devices.length&&!e?"device_not_found":"no_device")}</ha-card>`;const o="cleaning"===i.state,a="error"===i.state,r=At(i),s={start_pause:{service:r.main.service,icon:r.main.icon,label:r.main.label,state:{visible:!0,enabled:r.main.enabled}},stop:{service:"stop",icon:xt,label:"stop",state:r.stop},dock:{service:"return_to_base",icon:pt,label:"dock",state:r.dock},locate:{service:"locate",icon:ut,label:"locate_sound",state:r.locate}},n=(this._config?.buttons??["start_pause","stop","dock","locate"]).filter(e=>s[e]?.state.visible);return F`
      <ha-card @click=${this._open} class=${o?"active":a?"error":""}>
        <div class="head">
          <!-- Ouverture au clavier : un vrai bouton (la tuile contient d'autres boutons et une
               liste ; elle ne peut pas être elle-même un bouton). -->
          <button class="badge" aria-label=${this._config?.name||e.name} aria-haspopup="dialog">
            ${kt(wt,22)}
          </button>
          <div class="text">
            ${this._renderName(e)}
            <div class="state">${this._status(i,e)}</div>
          </div>
        </div>
        ${n.length?F`<div class="buttons">
              ${n.map(e=>{const t=s[e];return F`<button
                  title=${this._t(t.label)}
                  ?disabled=${!t.state.enabled||this._sending}
                  @click=${e=>this._press(e,t.service,i.entity_id)}
                >
                  ${kt(t.icon,20)}
                </button>`})}
            </div>`:Y}
      </ha-card>
    `}};fr.styles=c`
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
  `,o([ve({attribute:!1})],fr.prototype,"hass",void 0),o([be()],fr.prototype,"_config",void 0),o([be()],fr.prototype,"_sending",void 0),fr=o([_e("dreame-control-tile-card")],fr);const yr="dreame_control.panel.device";let wr=class extends pe{constructor(){super(...arguments),this.narrow=!1,this._list=new et(this)}get _devices(){return this._list.devices}willUpdate(){const e=this._devices;if(!e||e.some(e=>e.entry_id===this._current))return;const t=localStorage.getItem(yr);this._current=e.find(e=>e.entry_id===t)?.entry_id??e[0]?.entry_id}_select(e){const t=e.target,i=this.renderRoot.querySelector("dc-console-view");!i||i.confirmLeave()?(this._current=t.value,localStorage.setItem(yr,this._current)):t.value=this._current??""}render(){const e=this._devices??[],t=e.find(e=>e.entry_id===this._current);return F`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${t?.name??xe(this.hass,"title")}</div>
        ${e.length>1?F`<select aria-label=${xe(this.hass,"device")} @change=${this._select}>
              ${e.map(e=>F`<option value=${e.entry_id} ?selected=${e.entry_id===this._current}>${e.name}</option>`)}
            </select>`:Y}
      </div>
      <div class="content">
        ${this._devices?t?F`<dc-console-view .hass=${this.hass} .device=${t}></dc-console-view>`:F`<div class="message">${xe(this.hass,"no_device")}</div>`:F`<div class="message">${xe(this.hass,"loading")}</div>`}
      </div>
    `}};wr.styles=c`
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
  `,o([ve({attribute:!1})],wr.prototype,"hass",void 0),o([ve({type:Boolean,reflect:!0})],wr.prototype,"narrow",void 0),o([be()],wr.prototype,"_current",void 0),wr=o([_e("dreame-control-panel")],wr),(()=>{const e=window;e.customCards??=[];const t=[{type:"dreame-control-card",name:xe(void 0,"card_name"),description:xe(void 0,"card_description")},{type:"dreame-control-tile-card",name:xe(void 0,"tile_card_name"),description:xe(void 0,"tile_card_description")}];for(const i of t)e.customCards.some(e=>e.type===i.type)||e.customCards.push({...i,preview:!1})})();
