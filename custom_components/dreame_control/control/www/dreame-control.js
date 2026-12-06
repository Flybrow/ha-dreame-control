function t(t,e,s,i){var o,r=arguments.length,a=r<3?e:null===i?i=Object.getOwnPropertyDescriptor(e,s):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)a=Reflect.decorate(t,e,s,i);else for(var n=t.length-1;n>=0;n--)(o=t[n])&&(a=(r<3?o(a):r>3?o(e,s,a):o(e,s))||a);return r>3&&a&&Object.defineProperty(e,s,a),a}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,s=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),o=new WeakMap;let r=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(s&&void 0===t){const s=void 0!==e&&1===e.length;s&&(t=o.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&o.set(e,t))}return t}toString(){return this.cssText}};const a=(t,...e)=>{const s=1===t.length?t[0]:e.reduce((e,s,i)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[i+1],t[0]);return new r(s,t,i)},n=s?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return(t=>new r("string"==typeof t?t:t+"",void 0,i))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:_}=Object,u=globalThis,m=u.trustedTypes,v=m?m.emptyScript:"",g=u.reactiveElementPolyfillSupport,b=(t,e)=>t,y={toAttribute(t,e){switch(e){case Boolean:t=t?v:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=null!==t;break;case Number:s=null===t?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(t){s=null}}return s}},f=(t,e)=>!l(t,e),$={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:f};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=$){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const s=Symbol(),i=this.getPropertyDescriptor(t,s,e);void 0!==i&&c(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){const{get:i,set:o}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:i,set(e){const r=i?.call(this);o?.call(this,e),this.requestUpdate(t,r,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??$}static _$Ei(){if(this.hasOwnProperty(b("elementProperties")))return;const t=_(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(b("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(b("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const s of e)this.createProperty(s,t[s])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const s=this._$Eu(t,e);void 0!==s&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const s=new Set(t.flat(1/0).reverse());for(const t of s)e.unshift(n(t))}else void 0!==t&&e.push(n(t));return e}static _$Eu(t,e){const s=e.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,i)=>{if(s)t.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const s of i){const i=document.createElement("style"),o=e.litNonce;void 0!==o&&i.setAttribute("nonce",o),i.textContent=s.cssText,t.appendChild(i)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){const s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(void 0!==i&&!0===s.reflect){const o=(void 0!==s.converter?.toAttribute?s.converter:y).toAttribute(e,s.type);this._$Em=t,null==o?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,e){const s=this.constructor,i=s._$Eh.get(t);if(void 0!==i&&this._$Em!==i){const t=s.getPropertyOptions(i),o="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:y;this._$Em=i;const r=o.fromAttribute(e,t.type);this[i]=r??this._$Ej?.get(i)??r,this._$Em=null}}requestUpdate(t,e,s,i=!1,o){if(void 0!==t){const r=this.constructor;if(!1===i&&(o=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??f)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:o},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==o||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),!0===i&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,s]of t){const{wrapped:t}=s,i=this[e];!0!==t||this._$AL.has(e)||void 0===i||this.C(e,void 0,s,i)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[b("elementProperties")]=new Map,x[b("finalized")]=new Map,g?.({ReactiveElement:x}),(u.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,k=t=>t,A=w.trustedTypes,S=A?A.createPolicy("lit-html",{createHTML:t=>t}):void 0,C="$lit$",M=`lit$${Math.random().toFixed(9).slice(2)}$`,z="?"+M,H=`<${z}>`,L=document,E=()=>L.createComment(""),V=t=>null===t||"object"!=typeof t&&"function"!=typeof t,P=Array.isArray,R="[ \t\n\f\r]",D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,T=/-->/g,N=/>/g,O=RegExp(`>|${R}(?:([^\\s"'>=/]+)(${R}*=${R}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),j=/'/g,I=/"/g,U=/^(?:script|style|textarea|title)$/i,W=t=>(e,...s)=>({_$litType$:t,strings:e,values:s}),q=W(1),Z=W(2),B=Symbol.for("lit-noChange"),F=Symbol.for("lit-nothing"),G=new WeakMap,J=L.createTreeWalker(L,129);function K(t,e){if(!P(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(e):e}const Y=(t,e)=>{const s=t.length-1,i=[];let o,r=2===e?"<svg>":3===e?"<math>":"",a=D;for(let e=0;e<s;e++){const s=t[e];let n,l,c=-1,h=0;for(;h<s.length&&(a.lastIndex=h,l=a.exec(s),null!==l);)h=a.lastIndex,a===D?"!--"===l[1]?a=T:void 0!==l[1]?a=N:void 0!==l[2]?(U.test(l[2])&&(o=RegExp("</"+l[2],"g")),a=O):void 0!==l[3]&&(a=O):a===O?">"===l[0]?(a=o??D,c=-1):void 0===l[1]?c=-2:(c=a.lastIndex-l[2].length,n=l[1],a=void 0===l[3]?O:'"'===l[3]?I:j):a===I||a===j?a=O:a===T||a===N?a=D:(a=O,o=void 0);const d=a===O&&t[e+1].startsWith("/>")?" ":"";r+=a===D?s+H:c>=0?(i.push(n),s.slice(0,c)+C+s.slice(c)+M+d):s+M+(-2===c?e:d)}return[K(t,r+(t[s]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),i]};class X{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let o=0,r=0;const a=t.length-1,n=this.parts,[l,c]=Y(t,e);if(this.el=X.createElement(l,s),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(i=J.nextNode())&&n.length<a;){if(1===i.nodeType){if(i.hasAttributes())for(const t of i.getAttributeNames())if(t.endsWith(C)){const e=c[r++],s=i.getAttribute(t).split(M),a=/([.?@])?(.*)/.exec(e);n.push({type:1,index:o,name:a[2],strings:s,ctor:"."===a[1]?it:"?"===a[1]?ot:"@"===a[1]?rt:st}),i.removeAttribute(t)}else t.startsWith(M)&&(n.push({type:6,index:o}),i.removeAttribute(t));if(U.test(i.tagName)){const t=i.textContent.split(M),e=t.length-1;if(e>0){i.textContent=A?A.emptyScript:"";for(let s=0;s<e;s++)i.append(t[s],E()),J.nextNode(),n.push({type:2,index:++o});i.append(t[e],E())}}}else if(8===i.nodeType)if(i.data===z)n.push({type:2,index:o});else{let t=-1;for(;-1!==(t=i.data.indexOf(M,t+1));)n.push({type:7,index:o}),t+=M.length-1}o++}}static createElement(t,e){const s=L.createElement("template");return s.innerHTML=t,s}}function Q(t,e,s=t,i){if(e===B)return e;let o=void 0!==i?s._$Co?.[i]:s._$Cl;const r=V(e)?void 0:e._$litDirective$;return o?.constructor!==r&&(o?._$AO?.(!1),void 0===r?o=void 0:(o=new r(t),o._$AT(t,s,i)),void 0!==i?(s._$Co??=[])[i]=o:s._$Cl=o),void 0!==o&&(e=Q(t,o._$AS(t,e.values),o,i)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??L).importNode(e,!0);J.currentNode=i;let o=J.nextNode(),r=0,a=0,n=s[0];for(;void 0!==n;){if(r===n.index){let e;2===n.type?e=new et(o,o.nextSibling,this,t):1===n.type?e=new n.ctor(o,n.name,n.strings,this,t):6===n.type&&(e=new at(o,this,t)),this._$AV.push(e),n=s[++a]}r!==n?.index&&(o=J.nextNode(),r++)}return J.currentNode=L,i}p(t){let e=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=F,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),V(t)?t===F||null==t||""===t?(this._$AH!==F&&this._$AR(),this._$AH=F):t!==this._$AH&&t!==B&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>P(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==F&&V(this._$AH)?this._$AA.nextSibling.data=t:this.T(L.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,i="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=X.createElement(K(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{const t=new tt(i,this),s=t.u(this.options);t.p(e),this.T(s),this._$AH=t}}_$AC(t){let e=G.get(t.strings);return void 0===e&&G.set(t.strings,e=new X(t)),e}k(t){P(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,i=0;for(const o of t)i===e.length?e.push(s=new et(this.O(E()),this.O(E()),this,this.options)):s=e[i],s._$AI(o),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=k(t).nextSibling;k(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class st{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,o){this.type=1,this._$AH=F,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=o,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=F}_$AI(t,e=this,s,i){const o=this.strings;let r=!1;if(void 0===o)t=Q(this,t,e,0),r=!V(t)||t!==this._$AH&&t!==B,r&&(this._$AH=t);else{const i=t;let a,n;for(t=o[0],a=0;a<o.length-1;a++)n=Q(this,i[s+a],e,a),n===B&&(n=this._$AH[a]),r||=!V(n)||n!==this._$AH[a],n===F?t=F:t!==F&&(t+=(n??"")+o[a+1]),this._$AH[a]=n}r&&!i&&this.j(t)}j(t){t===F?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class it extends st{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===F?void 0:t}}class ot extends st{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==F)}}class rt extends st{constructor(t,e,s,i,o){super(t,e,s,i,o),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??F)===B)return;const s=this._$AH,i=t===F&&s!==F||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==F&&(s===F||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class at{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const nt=w.litHtmlPolyfillSupport;nt?.(X,et),(w.litHtmlVersions??=[]).push("3.3.3");const lt=globalThis;class ct extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,s)=>{const i=s?.renderBefore??e;let o=i._$litPart$;if(void 0===o){const t=s?.renderBefore??null;i._$litPart$=o=new et(e.insertBefore(E(),t),t,void 0,s??{})}return o._$AI(t),o})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}}ct._$litElement$=!0,ct.finalized=!0,lt.litElementHydrateSupport?.({LitElement:ct});const ht=lt.litElementPolyfillSupport;ht?.({LitElement:ct}),(lt.litElementVersions??=[]).push("4.2.2");const dt=t=>(e,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},pt={attribute:!0,type:String,converter:y,reflect:!1,hasChanged:f},_t=(t=pt,e,s)=>{const{kind:i,metadata:o}=s;let r=globalThis.litPropertyMetadata.get(o);if(void 0===r&&globalThis.litPropertyMetadata.set(o,r=new Map),"setter"===i&&((t=Object.create(t)).wrapped=!0),r.set(s.name,t),"accessor"===i){const{name:i}=s;return{set(s){const o=e.get.call(this);e.set.call(this,s),this.requestUpdate(i,o,t,!0,s)},init(e){return void 0!==e&&this.C(i,void 0,t,e),e}}}if("setter"===i){const{name:i}=s;return function(s){const o=this[i];e.call(this,s),this.requestUpdate(i,o,t,!0,s)}}throw Error("Unsupported decorator location: "+i)};function ut(t){return(e,s)=>"object"==typeof s?_t(t,e,s):((t,e,s)=>{const i=e.hasOwnProperty(s);return e.constructor.createProperty(s,t),i?Object.getOwnPropertyDescriptor(e,s):void 0})(t,e,s)}function mt(t){return ut({...t,state:!0,attribute:!1})}function vt(t,e){return(e,s,i)=>((t,e,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,s),s))(e,s,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const gt="dreame_control",bt=t=>t.callWS({type:`${gt}/devices`}),yt=(t,e,s,i=!1)=>{const o=t.entities[e];if(o)return s&&o[s]?o[s]:i?Object.values(o)[0]:void 0},ft=t=>yt(t,"vacuum",void 0,!0),$t=t=>{const e=t?.attributes.rooms,s={};for(const t of Object.values(e??{}))for(const e of t)s[String(e.id)]=e.name;return s},xt=(t,e,s)=>t.callService("vacuum",e,{entity_id:s}),wt=(t,e,s,i={})=>t.callService(gt,e,{entity_id:s,...i}),kt=(t,e,s)=>t.callWS({type:`${gt}/restrictions/save`,entry_id:e,...s}),At=(t,e)=>t.callWS({type:`${gt}/history/list`,entry_id:e}),St=t=>t?.message??String(t),Ct={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",empty_map:"No map available yet.",map_error:"Unable to load the map.",mode_all:"Full clean",mode_rooms:"Rooms",mode_zone:"Zone",add_zone:"Add zone",clean_zones:"Clean {count} zone(s)",zone_hint:"Add a zone, then move and resize it on the map",passes:"Passes",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",reset_view:"Reset view",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum.",section_clean:"Clean",section_edit:"Map",section_schedules:"Schedules",error_prefix:"Error: {error}",saved:"Saved. The map updates within a few seconds.",restored:"Restored. The map updates within a few seconds.",room_sent:"Sent to the robot. The map updates within a few seconds.",tool_no_go:"No-go",tool_no_mop:"No-mop",tool_wall:"Walls",tool_rooms:"Rooms",add_no_go:"No-go zone",add_no_mop:"No-mop zone",add_wall:"Wall",restrictions_count:"{count} on the map",save:"Save",discard:"Discard changes",history:"History",history_title:"Previous versions (saved before each change)",history_counts:"{no_go} no-go · {no_mop} no-mop · {walls} walls",history_empty:"No previous version yet.",restore:"Restore",rooms_hint:"Tap one room to rename or split it, two adjacent rooms to merge them.",rename:"Rename",split:"Split",merge:"Merge",split_hint:"Place the dashed line across the room where it must be split.",merge_hint:"Merge {rooms} into one room?",apply:"Apply",cancel:"Cancel",rooms_safety:"The robot keeps previous copies of its map (recovery maps) to undo a change.",once:"Once",every_day:"Every day",zones_count:"{count} zone(s)",run_now:"Run now",edit:"Edit",delete:"Delete",no_schedule:"No schedule yet.",new_schedule:"New schedule",schedules_hint:"Schedules are run by Home Assistant: nothing is written to the robot.",schedule_name:"Name (optional)",once_hint:"No day selected: runs once, at the next occurrence.",what:"What",rooms_selected:"{count} room(s) selected on the map",unchanged:"Unchanged",only_when_away:"Only when nobody is home",delete_schedule_confirm:"Delete this schedule?",schedule_started:"Schedule started.",section_settings:"Settings",section_maintenance:"Care",section_history:"History",back_to_live:"Live",group_dnd:"Do not disturb",group_station:"Station",group_carpet:"Carpets",group_cleaning:"Cleaning",group_sound:"Sound",group_map:"Map",group_security:"Security & lights",group_other:"Other",confirm_action:"Run “{action}”?",consumables:"Consumables",hours_left:"{hours} h left",reset:"Reset",confirm_reset:"Reset “{name}” after replacing it?",statistics:"Statistics",total_area:"Total area",total_time:"Total time",total_count:"Cleanings",first_clean:"First cleaning",history_none:"No cleaning recorded yet.",history_tap:"Tap a cleaning to see its map and path.",hist_cleaning:"Full clean",hist_room_cleaning:"Rooms",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Spot",hist_fast_mapping:"Mapping",hist_cruising:"Patrol",completed:"Completed",interrupted:"Interrupted",room_settings:"Room settings",room_settings_off:"Turn on custom room settings to set suction and passes per room.",tool_maps:"Maps",map_n:"Map {n}",map_active:"Active map",use_map:"Use",delete_map_confirm:"Delete the map “{name}”? This cannot be undone.",recovery_title:"Previous versions kept by the robot — {name}",recovery_edited:"After an edit",recovery_original:"Original",preview:"Preview",restore_map_confirm:"Replace the current map with this version? Zones, walls and rooms of that version come back.",map_restored:"Map restored. It updates within a few seconds.",maps_running:"Map actions are unavailable while the robot is cleaning.",fast_mapping:"New fast mapping",fast_mapping_confirm:"Start a fast mapping? The robot explores the home to build a new map. Without multi-floor maps, the new map will REPLACE the current one (rooms, zones, walls) once you keep it.",fast_mapping_started:"Fast mapping started.",shortcuts:"Shortcuts",remote_control:"Remote control",remote_hint:"Hold and drag the button: up/down to move, left/right to turn. Release to stop. The robot does not report its position while driven by hand: the map updates again at the next cleaning.",no_photo:"No photo for this obstacle.",tool_carpet:"Carpets",tool_threshold:"Thresholds",add_carpet:"Carpet",add_threshold:"Threshold",obs_scale:"Scale",obs_thread:"Thread",obs_wire:"Cable",obs_toy:"Toy",obs_shoes:"Shoes",obs_sock:"Sock",obs_pet_waste:"Pet waste",obs_trash_can:"Trash can",obs_fabric:"Fabric",obs_power_strip:"Power strip",obs_stain:"Liquid stain",obs_pet:"Pet",obs_food_bowl:"Food bowl",obs_pet_bed:"Pet bed",obs_other:"Obstacle",how_to_fix:"How to fix",clear_warning:"Clear",recovery_auto:"Automatic copy",temp_map_title:"New map created",temp_map_text:"The mapping is finished. The robot is waiting for your choice: keep this new map (shown below) or go back to the previous one.",temp_map_keep:"Keep the new map",temp_map_discard:"Back to the previous map",temp_map_keep_confirm:"Keep the new map? It replaces the previous map for good (rooms, names, zones and walls must be set again).",temp_map_discard_confirm:"Discard the new map and go back to the previous one?",migration_title:"Replace Dreame Vacuum",migration_text:"“{source}” still controls this robot. Switching removes it and gives its {count} entity IDs (with names, icons, areas and labels) to Dreame Control: your automations, scripts and dashboards keep working without any change.",migration_show:"Show the entities",migration_hide:"Hide the entities",migration_run:"Switch to Dreame Control",migration_confirm:"Remove the Dreame Vacuum integration for this robot and give its entity IDs to Dreame Control? To go back, you would have to add Dreame Vacuum again.",migration_done:"Switch done: {count} entities renamed ({failed} failure(s)). You can now uninstall Dreame Vacuum from HACS / the Marketplace.",robot_name:"Robot vacuum",saved_automation:"Saved as a Home Assistant automation.",advanced_automation:"Custom automation: edit it in Home Assistant",open_in_ha:"Open in the Home Assistant editor",schedules_hint_automations:"Schedules are Home Assistant automations (category and label “Dreame Control”): every automation option, traces, and the automation list.",presence:"Presence",presence_any:"Always",presence_skip:"Skip if someone is home",presence_wait:"Wait until home is empty",wait_up_to:"Wait at most",not_today:"Skip if already cleaned today",cond_away:"if nobody is home",cond_wait:"waits until home is empty",cond_not_today:"not twice a day",more_options_in_ha:"More triggers and conditions: save, then open the automation in the Home Assistant editor.",variant_full:"Full: map and every tab",variant_compact:"Compact: map and main buttons",variant_map:"Map only",editor_device:"Robot",editor_variant:"Layout",editor_tabs:"Tabs",editor_tabs_help:"Empty = every tab.",editor_height:"Height",editor_height_help:"For example 600px (empty = automatic).",mode_point:"Point",point_hint:"Tap the map where the robot should go.",point_ready:"Move the marker if needed, then choose.",go_here:"Go here",clean_spot:"Clean around",hide_room:"Hide this room",floor_type:"Floor",floor_none:"Not set",floor_wood:"Wood",floor_tile:"Tile",floor_direction:"Board direction",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Room type",activity:"Activity",per_week:"Per week",per_month:"Per month",last_12_weeks:"last 12 weeks",last_12_months:"last 12 months",no_stats:"No statistics yet: Home Assistant builds them over time.",backup_title:"Backup",backup_hint:"Dreame Control data is already included in Home Assistant backups. You can also export it to a file: zones and walls, saved versions, schedules.",export:"Export",import:"Import",export_done:"File exported ({count} schedule(s)).",import_invalid:"This file is not a Dreame Control backup.",import_summary:"Backup of {date} — {device}",import_zones:"Restore zones and walls ({count})",import_automations:"Restore schedules ({count})",import_zones_confirm:"Replace the robot's zones and walls with those of the file? The current ones are saved in the history first.",import_automations_confirm:"Create or update the schedules of the file as Home Assistant automations?",import_done:"Restored.",notifications_title:"Notifications",notify_targets:"Send to:",notify_none:"No notification service: install the Home Assistant app on your phone.",notify_finished:"Cleaning finished (with the map)",notify_error:"Errors (with Resume / Dock buttons)",notify_consumable:"Worn consumables",todo_list:"Add worn parts to",todo_none:"No list",wear_threshold:"Warn at",assist_title:"Voice commands (Assist)",assist_hint:"Examples: “Clean the kitchen”, “Vacuum the living room and the kitchen twice”, “Start the vacuum”, “Stop the vacuum”, “Send the vacuum home”. In French: « Nettoie la cuisine », « Aspire le salon deux fois », « Renvoie l'aspirateur à la base ».",wifi_map:"Wi-Fi coverage",wifi_legend:"Green = excellent, yellow = average, orange = weak, red = poor, grey = not reached."},Mt={en:Ct,fr:{title:"Dreame Control",no_device:"Aucun appareil Dreame Control configuré.",loading_map:"Chargement de la carte…",empty_map:"Aucune carte disponible pour l'instant.",map_error:"Impossible de charger la carte.",mode_all:"Nettoyage complet",mode_rooms:"Pièces",mode_zone:"Zone",add_zone:"Ajouter une zone",clean_zones:"Nettoyer {count} zone(s)",zone_hint:"Ajoutez une zone, puis déplacez-la et redimensionnez-la sur la carte",passes:"Passages",start:"Démarrer",resume:"Reprendre",pause:"Pause",stop:"Arrêter",dock:"Base",clean_rooms:"Nettoyer {count} pièce(s)",select_rooms:"Touchez les pièces sur la carte",suction:"Aspiration",battery:"Batterie",area:"Surface",duration:"Durée",device:"Appareil",reset_view:"Recentrer",card_name:"Dreame Control",card_description:"Carte en direct et contrôle complet d'un aspirateur robot Dreame.",section_clean:"Nettoyage",section_edit:"Carte",section_schedules:"Planning",error_prefix:"Erreur : {error}",saved:"Enregistré. La carte se met à jour dans quelques secondes.",restored:"Restauré. La carte se met à jour dans quelques secondes.",room_sent:"Envoyé au robot. La carte se met à jour dans quelques secondes.",tool_no_go:"Interdites",tool_no_mop:"Sans serpillière",tool_wall:"Murs",tool_rooms:"Pièces",add_no_go:"Zone interdite",add_no_mop:"Zone sans serpillière",add_wall:"Mur",restrictions_count:"{count} sur la carte",save:"Enregistrer",discard:"Annuler les modifications",history:"Historique",history_title:"Versions précédentes (sauvegardées avant chaque modification)",history_counts:"{no_go} interdite(s) · {no_mop} sans serpillière · {walls} mur(s)",history_empty:"Aucune version précédente pour l'instant.",restore:"Restaurer",rooms_hint:"Touchez une pièce pour la renommer ou la diviser, deux pièces voisines pour les fusionner.",rename:"Renommer",split:"Diviser",merge:"Fusionner",split_hint:"Placez la ligne pointillée en travers de la pièce, là où elle doit être coupée.",merge_hint:"Fusionner {rooms} en une seule pièce ?",apply:"Appliquer",cancel:"Annuler",rooms_safety:"Le robot conserve des copies de sa carte (cartes de récupération) pour annuler une modification.",once:"Une fois",every_day:"Tous les jours",zones_count:"{count} zone(s)",run_now:"Lancer maintenant",edit:"Modifier",delete:"Supprimer",no_schedule:"Aucune programmation pour l'instant.",new_schedule:"Nouvelle programmation",schedules_hint:"Les programmations sont exécutées par Home Assistant : rien n'est écrit dans le robot.",schedule_name:"Nom (facultatif)",once_hint:"Aucun jour choisi : une seule fois, à la prochaine occurrence.",what:"Quoi",rooms_selected:"{count} pièce(s) choisie(s) sur la carte",unchanged:"Inchangée",only_when_away:"Seulement si personne n'est à la maison",delete_schedule_confirm:"Supprimer cette programmation ?",schedule_started:"Programmation lancée.",section_settings:"Réglages",section_maintenance:"Entretien",section_history:"Historique",back_to_live:"Direct",group_dnd:"Ne pas déranger",group_station:"Station",group_carpet:"Tapis",group_cleaning:"Nettoyage",group_sound:"Son",group_map:"Carte",group_security:"Sécurité et voyants",group_other:"Autres",confirm_action:"Lancer « {action} » ?",consumables:"Consommables",hours_left:"{hours} h restantes",reset:"Remettre à zéro",confirm_reset:"Remettre « {name} » à zéro après remplacement ?",statistics:"Statistiques",total_area:"Surface totale",total_time:"Durée totale",total_count:"Nettoyages",first_clean:"Premier nettoyage",history_none:"Aucun nettoyage enregistré pour l'instant.",history_tap:"Touchez un nettoyage pour voir sa carte et son trajet.",hist_cleaning:"Complet",hist_room_cleaning:"Pièces",hist_zone_cleaning:"Zone",hist_spot_cleaning:"Localisé",hist_fast_mapping:"Cartographie",hist_cruising:"Patrouille",completed:"Terminé",interrupted:"Interrompu",room_settings:"Réglages de la pièce",room_settings_off:"Activez les réglages personnalisés pour choisir l'aspiration et les passages de chaque pièce.",tool_maps:"Cartes",map_n:"Carte {n}",map_active:"Carte active",use_map:"Utiliser",delete_map_confirm:"Supprimer la carte « {name} » ? C'est définitif.",recovery_title:"Versions précédentes gardées par le robot — {name}",recovery_edited:"Après une modification",recovery_original:"Originale",preview:"Aperçu",restore_map_confirm:"Remplacer la carte actuelle par cette version ? Les zones, murs et pièces de cette version reviennent.",map_restored:"Carte restaurée. Elle se met à jour dans quelques secondes.",maps_running:"Les actions sur les cartes sont indisponibles pendant un nettoyage.",fast_mapping:"Nouvelle cartographie rapide",fast_mapping_confirm:"Lancer une cartographie rapide ? Le robot explore le logement pour créer une nouvelle carte. Sans cartes multi-étages, la nouvelle carte REMPLACERA l'actuelle (pièces, zones, murs) si vous la gardez.",fast_mapping_started:"Cartographie rapide lancée.",shortcuts:"Raccourcis",remote_control:"Télécommande",remote_hint:"Maintenez et faites glisser le bouton : haut/bas pour avancer/reculer, gauche/droite pour tourner. Relâchez pour arrêter. Le robot n'envoie pas sa position pendant le pilotage manuel : la carte se remet à jour au prochain nettoyage.",no_photo:"Pas de photo pour cet obstacle.",tool_carpet:"Tapis",tool_threshold:"Seuils",add_carpet:"Tapis",add_threshold:"Seuil",obs_scale:"Balance",obs_thread:"Fil",obs_wire:"Câble",obs_toy:"Jouet",obs_shoes:"Chaussures",obs_sock:"Chaussette",obs_pet_waste:"Déjection animale",obs_trash_can:"Poubelle",obs_fabric:"Tissu",obs_power_strip:"Multiprise",obs_stain:"Tache liquide",obs_pet:"Animal",obs_food_bowl:"Gamelle",obs_pet_bed:"Panier pour animal",obs_other:"Obstacle",how_to_fix:"Comment résoudre",clear_warning:"Effacer",recovery_auto:"Copie automatique",temp_map_title:"Nouvelle carte générée",temp_map_text:"La cartographie est terminée. Le robot attend votre choix : garder cette nouvelle carte (affichée dessous) ou revenir à la précédente.",temp_map_keep:"Garder la nouvelle carte",temp_map_discard:"Revenir à l'ancienne carte",temp_map_keep_confirm:"Garder la nouvelle carte ? Elle remplace définitivement la précédente (pièces, noms, zones et murs à refaire).",temp_map_discard_confirm:"Supprimer la nouvelle carte et revenir à la précédente ?",migration_title:"Remplacer Dreame Vacuum",migration_text:"« {source} » pilote encore ce robot. La bascule le supprime et donne ses {count} identifiants d'entités (avec noms, icônes, pièces et étiquettes) à Dreame Control : vos automatisations, scripts et tableaux de bord continuent de fonctionner sans rien modifier.",migration_show:"Voir les entités",migration_hide:"Masquer les entités",migration_run:"Basculer sur Dreame Control",migration_confirm:"Supprimer l'intégration Dreame Vacuum pour ce robot et donner ses identifiants d'entités à Dreame Control ? Pour revenir en arrière, il faudrait rajouter Dreame Vacuum.",migration_done:"Bascule terminée : {count} entités renommées ({failed} échec(s)). Vous pouvez maintenant désinstaller Dreame Vacuum depuis HACS / le Marketplace.",robot_name:"Aspirateur",saved_automation:"Enregistrée comme automatisation Home Assistant.",advanced_automation:"Automatisation personnalisée : à modifier dans Home Assistant",open_in_ha:"Ouvrir dans l'éditeur de Home Assistant",schedules_hint_automations:"Les programmations sont des automatisations Home Assistant (catégorie et étiquette « Dreame Control ») : toutes les options d'automatisation, les traces, et la liste des automatisations.",presence:"Présence",presence_any:"Toujours",presence_skip:"Annuler si quelqu'un est là",presence_wait:"Attendre que la maison soit vide",wait_up_to:"Attendre au plus",not_today:"Ne pas refaire si déjà nettoyé aujourd'hui",cond_away:"si personne n'est là",cond_wait:"attend que la maison soit vide",cond_not_today:"pas deux fois par jour",more_options_in_ha:"Plus de déclencheurs et de conditions : enregistrez, puis ouvrez l'automatisation dans l'éditeur de Home Assistant.",variant_full:"Complète : carte et tous les onglets",variant_compact:"Compacte : carte et boutons principaux",variant_map:"Carte seule",editor_device:"Robot",editor_variant:"Présentation",editor_tabs:"Onglets",editor_tabs_help:"Vide = tous les onglets.",editor_height:"Hauteur",editor_height_help:"Par exemple 600px (vide = automatique).",mode_point:"Point",point_hint:"Touchez la carte là où le robot doit aller.",point_ready:"Déplacez le repère si besoin, puis choisissez.",go_here:"Aller ici",clean_spot:"Nettoyer autour",hide_room:"Masquer cette pièce",floor_type:"Sol",floor_none:"Non défini",floor_wood:"Parquet",floor_tile:"Carrelage",floor_direction:"Sens des lames",floor_horizontal:"Horizontal",floor_vertical:"Vertical",room_type:"Type de pièce",activity:"Activité",per_week:"Par semaine",per_month:"Par mois",last_12_weeks:"12 dernières semaines",last_12_months:"12 derniers mois",no_stats:"Pas encore de statistiques : Home Assistant les construit au fil du temps.",backup_title:"Sauvegarde",backup_hint:"Les données de Dreame Control sont déjà incluses dans les sauvegardes de Home Assistant. Vous pouvez aussi les exporter dans un fichier : zones et murs, versions sauvegardées, programmations.",export:"Exporter",import:"Importer",export_done:"Fichier exporté ({count} programmation(s)).",import_invalid:"Ce fichier n'est pas une sauvegarde Dreame Control.",import_summary:"Sauvegarde du {date} — {device}",import_zones:"Restaurer les zones et murs ({count})",import_automations:"Restaurer les programmations ({count})",import_zones_confirm:"Remplacer les zones et murs du robot par ceux du fichier ? Les actuels sont d'abord sauvegardés dans l'historique.",import_automations_confirm:"Créer ou mettre à jour les programmations du fichier comme automatisations Home Assistant ?",import_done:"Restauré.",notifications_title:"Notifications",notify_targets:"Envoyer à :",notify_none:"Aucun service de notification : installez l'application Home Assistant sur votre téléphone.",notify_finished:"Nettoyage terminé (avec la carte)",notify_error:"Erreurs (avec boutons Reprendre / Base)",notify_consumable:"Consommables usés",todo_list:"Ajouter les pièces usées à",todo_none:"Aucune liste",wear_threshold:"Prévenir à",assist_title:"Commandes vocales (Assist)",assist_hint:"Exemples : « Nettoie la cuisine », « Aspire le salon et la cuisine deux fois », « Lance l'aspirateur », « Arrête l'aspirateur », « Renvoie l'aspirateur à la base ».",wifi_map:"Couverture Wi-Fi",wifi_legend:"Vert = excellent, jaune = moyen, orange = faible, rouge = mauvais, gris = non atteint."}},zt=(t,e,s)=>{const i=(t?.locale?.language||t?.language||"en").split("-")[0];let o=Mt[i]?.[e]??Ct[e];if(s)for(const[t,e]of Object.entries(s))o=o.replace(`{${t}}`,String(e));return o};var Ht="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Lt="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",Et="M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",Vt="M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z",Pt="M18,15A3,3 0 0,1 21,18A3,3 0 0,1 18,21C16.69,21 15.58,20.17 15.17,19H14V17H15.17C15.58,15.83 16.69,15 18,15M18,17A1,1 0 0,0 17,18A1,1 0 0,0 18,19A1,1 0 0,0 19,18A1,1 0 0,0 18,17M18,8A1.43,1.43 0 0,0 19.43,6.57C19.43,5.78 18.79,5.14 18,5.14C17.21,5.14 16.57,5.78 16.57,6.57A1.43,1.43 0 0,0 18,8M18,2.57A4,4 0 0,1 22,6.57C22,9.56 18,14 18,14C18,14 14,9.56 14,6.57A4,4 0 0,1 18,2.57M8.83,17H10V19H8.83C8.42,20.17 7.31,21 6,21A3,3 0 0,1 3,18C3,16.69 3.83,15.58 5,15.17V14H7V15.17C7.85,15.47 8.53,16.15 8.83,17M6,17A1,1 0 0,0 5,18A1,1 0 0,0 6,19A1,1 0 0,0 7,18A1,1 0 0,0 6,17M6,3A3,3 0 0,1 9,6C9,7.31 8.17,8.42 7,8.83V10H5V8.83C3.83,8.42 3,7.31 3,6A3,3 0 0,1 6,3M6,5A1,1 0 0,0 5,6A1,1 0 0,0 6,7A1,1 0 0,0 7,6A1,1 0 0,0 6,5M11,19V17H13V19H11M7,13H5V11H7V13Z",Rt="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z",Dt="M14,19H18V5H14M6,19H10V5H6V19Z",Tt="M8,5.14V19.14L19,12.14L8,5.14Z",Nt="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Ot="M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",jt="M18,18H6V6H18V18Z";const It=(t,e=20)=>Z`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${t}></path></svg>`,Ut=t=>t>=1&&t<100?t:t>100&&t<200?t-100:0,Wt=t=>{if(t.length>=8)return[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]]];const[e,s,i,o]=t;return[[e,s],[i,s],[i,o],[e,o]]};class qt{constructor(t,e,s=!1){const i=t.size;this.empty=!!t.empty_map||!i||!t.data;const[o,r,,,a,n,l,c,h]=i??[0,0,0,0,1,1,50,0,[0,0,0,0]];this.left=o,this.top=r,this.width=a,this.height=n,this.grid=l||50,this.rotation=c||0;const[d,p,_,u]=4===h?.length?h:[0,0,0,0];this.bounds={x:d,y:p,w:Math.max(1,a-d-_),h:Math.max(1,n-p-u)},this.mapId=t.map_id??0,this.frameId=t.frame_id??0,this.docked=!!t.docked,this.layers=new Map,this.roomGrid=new Uint8Array(a*n);let m=0;for(const[e,s]of Object.entries(t.data??{})){m=31*m+Number(e)|0;for(let t=0;t<s.length;t++)m=31*m+s[t]|0}this.layersKey=`${a}x${n}:${o},${r}:${m}`;for(const[e,s]of Object.entries(t.data??{})){const t=Number(e);this.layers.set(t,s);const i=Ut(t);if(i)for(let t=0;t+2<s.length;t+=3){const e=(n-1-s[t+1])*a+s[t];this.roomGrid.fill(i,e,e+s[t+2])}}this.rooms=(t.segments??[]).map(t=>{const s=Number(t[0]);return{id:s,name:e[String(s)]??`#${s}`,x:Number(t[1]),y:Number(t[2]),colorIndex:Number(t[6]??s),order:Number(t[12]??0),hidden:!1===t[10],floorMaterial:Number(t[8]??0),floorDirection:null==t[9]?null:Number(t[9])}});const v=t=>t&&t.length>=2?{x:t[0],y:t[1],angle:t[2]??0}:null;this.charger=v(t.charger_position),this.robot=v(t.robot_position)??(s&&this.charger?{...this.charger}:null),this.walls=t.virtual_walls??[],this.noGo=(t.no_go??[]).map(Wt),this.noMop=(t.no_mop??[]).map(Wt),this.activeAreas=(t.active_areas??[]).map(Wt),this.activeSegments=t.active_segments??[],this.path=(t.path??[]).map(t=>({type:t[0],points:t.slice(1)})),this.obstacles=(t.obstacles??[]).map(t=>({key:String(t[0]),x:Number(t[1]),y:Number(t[2]),type:Number(t[3]),hasPicture:Number(t[6]??0)>0})),this.carpets=t.carpets?t.carpets.map(t=>Wt(t.slice(0,8))):null,this.virtualThresholds=t.virtual_thresholds??null,this.passableThresholds=t.passable_thresholds??[],this.impassableThresholds=t.impassable_thresholds??[],this.ramps=(t.ramps??[]).map(t=>Wt(t.slice(0,8))),this.furnitures=(t.furnitures??[]).map(t=>({x:t[0],y:t[1],width:t[2],height:t[3],angle:t[6]??0}))}toScreen(t,e){return[(t-this.left)/this.grid,this.height-(e-this.top)/this.grid]}toMm(t,e){return[Math.round(this.left+t*this.grid),Math.round(this.top+(this.height-e)*this.grid)]}roomAt(t,e){const s=Math.floor(t),i=Math.floor(e);return s<0||i<0||s>=this.width||i>=this.height?0:this.roomGrid[i*this.width+s]}screenAngle(t){return-t}}const Zt=(t,e,s,i,o)=>{if([10,11,12,13,14].some(t=>e.layers.has(t))){return{2:s.wall,10:"#9e9e9e",11:"#e53935",12:"#fb8c00",13:"#c0ca33",14:"#43a047"}[t]??null}const r=Ut(t);if(r){if(i.has(r))return s.selected;const t=o.get(r)??r;return s.rooms[t%s.rooms.length]}switch(t){case 255:case 251:return s.wall;case 254:case 253:case 252:return s.floor;default:return e.layers.has(t)&&t<250?s.floor:null}};let Bt,Ft;const Gt=(t,e,s,i)=>{const{x:o,y:r}=s.bounds;let a=1/0,n=1/0,l=-1/0,c=-1/0;for(const t of e)for(let e=0;e+2<t.length;e+=3){const i=s.height-1-t[e+1]-r,h=t[e]-o;a=Math.min(a,h),l=Math.max(l,h+t[e+2]),n=Math.min(n,i),c=Math.max(c,i+1)}if(a===1/0)return;a-=1,n-=1,l+=1,c+=1;const h=l-a,d=c-n,p=Bt??=document.createElement("canvas");p.width=h,p.height=d;const _=p.getContext("2d");_.fillStyle="#fff";for(const t of e)for(let e=0;e+2<t.length;e+=3){const i=s.height-1-t[e+1]-r;_.fillRect(t[e]-o-a,i-n,t[e+2],1)}const u=Ft??=document.createElement("canvas");u.width=6*h,u.height=6*d;const m=u.getContext("2d",{willReadFrequently:!0});m.imageSmoothingEnabled=!0,m.imageSmoothingQuality="high",m.drawImage(p,0,0,6*h,6*d);const[v,g,b,y]=(t=>{const e=(Bt??=document.createElement("canvas")).getContext("2d");e.fillStyle="#000",e.fillStyle=t;const s=String(e.fillStyle);if(s.startsWith("#")){const t=parseInt(s.slice(1),16);return[t>>16&255,t>>8&255,255&t,255]}const[i,o,r,a="1"]=(s.match(/rgba?\(([^)]+)\)/)?.[1]??"0,0,0,1").split(",").map(t=>t.trim());return[Number(i),Number(o),Number(r),Math.round(255*Number(a))]})(i),f=m.getImageData(0,0,u.width,u.height),$=f.data;for(let t=0;t<$.length;t+=4)$[t+3]>=128?($[t]=v,$[t+1]=g,$[t+2]=b,$[t+3]=y):$[t+3]=0;m.putImageData(f,0,0),t.drawImage(u,6*a,6*n)},Jt=(t,e,s,i)=>{const{x:o,y:r}=s.bounds;t.strokeStyle=i,t.lineWidth=1,t.beginPath();for(let i=0;i+2<e.length;i+=3){const a=6*(s.height-1-e[i+1]-r);for(let s=0;s<e[i+2];s++){const r=6*(e[i]+s-o);t.moveTo(r,a+6),t.lineTo(r+6,a)}}t.stroke()},Kt=Z`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,Yt=Z`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`,Xt=400;let Qt=0;const te=()=>`s${Date.now().toString(36)}${(Qt++).toString(36)}`,ee=(t,e,s,i)=>({id:te(),kind:"rect",style:i,points:[Math.round(t-s/2),Math.round(e-s/2),Math.round(t+s/2),Math.round(e+s/2)]}),se=(t,e,s,i)=>({id:te(),kind:"line",style:i,points:[Math.round(t-s/2),Math.round(e),Math.round(t+s/2),Math.round(e)]}),ie=t=>{const[e,s,i,o]=t.points.map(Math.round);return"line"===t.kind?[e,s,i,o]:[Math.min(e,i),Math.min(s,o),Math.max(e,i),Math.max(s,o)]};let oe=class extends ct{constructor(){super(...arguments),this.selected=new Set,this.shapes=[],this.hideRestrictions=!1,this.showOrder=!1,this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey="",this._interval=2500,this._lastPoseAt=0,this._raf=0,this._pathShown=1/0}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._raf)}resetView(){this._userMoved=!1,this._refit(!0)}centerMm(){const[t,e]=this._unproject(this.clientWidth/2,this.clientHeight/2);return this.model?this.model.toMm(t,e):[0,0]}get _stageSize(){const t=this.model?.bounds;return t?[6*t.w,6*t.h]:[1,1]}_refit(t){if(!this.model)return;const[e,s]=this._stageSize,i=Math.round(this.model.rotation/90)%2!=0,[o,r]=i?[s,e]:[e,s],a=this.clientWidth||1,n=Math.max(1,(this.clientHeight||1)-48),l=.92*Math.min(a/o,n/r);t?(this._scale=l,this._tx=a/2,this._ty=48+n/2):this._scale*=l/this._fit,this._fit=l}_matrix(){const[t,e]=this._stageSize;return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(this.model?.rotation??0).translate(-t/2,-e/2)}_project(t,e,s){const i=this.model,[o,r]=i.toScreen(e,s),a=t.transformPoint(new DOMPoint(6*(o-i.bounds.x),6*(r-i.bounds.y)));return[a.x,a.y]}_unproject(t,e){const s=this.model,i=this._matrix().inverse().transformPoint(new DOMPoint(t,e));return[i.x/6+s.bounds.x,i.y/6+s.bounds.y]}_local(t){const e=this.getBoundingClientRect();return{x:t.clientX-e.left,y:t.clientY-e.top}}_zoomAt(t,e,s){const i=Math.min(14*this._fit,Math.max(.6*this._fit,this._scale*t)),o=i/this._scale;this._tx=e-(e-this._tx)*o,this._ty=s-(s-this._ty)*o,this._scale=i,this._userMoved=!0}_onPointerDown(t){t.currentTarget.setPointerCapture(t.pointerId);const e=this._local(t);if(this._pointers.set(t.pointerId,e),1===this._pointers.size)this._tapStart={...e,t:Date.now()};else if(2===this._pointers.size){this._tapStart=void 0;const[t,e]=[...this._pointers.values()];this._pinchDist=Math.hypot(t.x-e.x,t.y-e.y)}}_onPointerMove(t){const e=this._pointers.get(t.pointerId);if(!e)return;const s=this._local(t);if(this._tapStart&&Math.hypot(s.x-this._tapStart.x,s.y-this._tapStart.y)>8&&(this._tapStart=void 0),this._gesture=!0,1===this._pointers.size)this._tx+=s.x-e.x,this._ty+=s.y-e.y,this._userMoved=!0;else if(2===this._pointers.size){this._pointers.set(t.pointerId,s);const[e,i]=[...this._pointers.values()],o=Math.hypot(e.x-i.x,e.y-i.y);return this._pinchDist>0&&this._zoomAt(o/this._pinchDist,(e.x+i.x)/2,(e.y+i.y)/2),void(this._pinchDist=o)}this._pointers.set(t.pointerId,s)}_onPointerUp(t){this._pointers.delete(t.pointerId),0===this._pointers.size&&(this._gesture=!1);const e=this._tapStart;if(this._tapStart=void 0,!e||!this.model||Date.now()-e.t>600)return;const[s,i]=this._unproject(e.x,e.y),o={room:this.model.roomAt(s,i),mm:this.model.toMm(s,i)};this.dispatchEvent(new CustomEvent("map-tap",{detail:o,bubbles:!0,composed:!0}))}_mmAt(t){const e=this._local(t),[s,i]=this._unproject(e.x,e.y);return this.model.toMm(s,i)}_onShapeDown(t,e,s){t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId),this._drag={pointerId:t.pointerId,mode:s,start:this._mmAt(t),original:e,current:e}}_onShapeMove(t){const e=this._drag;if(!e||e.pointerId!==t.pointerId)return;t.stopPropagation();const[s,i]=this._mmAt(t),o="move"===e.mode?((t,e,s)=>({...t,points:[t.points[0]+e,t.points[1]+s,t.points[2]+e,t.points[3]+s]}))(e.original,s-e.start[0],i-e.start[1]):((t,e,s,i)=>{const o=[...t.points];if("rect"===t.kind){const r=0===e?o[2]:o[0],a=0===e?o[3]:o[1],n=Math.abs(s-r)<Xt?r+Math.sign(s-r||1)*Xt:s,l=Math.abs(i-a)<Xt?a+Math.sign(i-a||1)*Xt:i;return{...t,points:0===e?[n,l,r,a]:[r,a,n,l]}}return 0===e?(o[0]=s,o[1]=i):(o[2]=s,o[3]=i),{...t,points:o}})(e.original,e.mode,s,i);this._drag={...e,current:o}}_onShapeUp(t){const e=this._drag;e&&e.pointerId===t.pointerId&&(t.stopPropagation(),this._drag=void 0,this.dispatchEvent(new CustomEvent("shape-change",{detail:e.current,bubbles:!0,composed:!0})))}_deleteShape(t,e){t.stopPropagation(),this.dispatchEvent(new CustomEvent("shape-delete",{detail:e,bubbles:!0,composed:!0}))}_renderShapes(){if(!this.shapes.length)return F;const t=this._matrix(),e=this.shapes.map(t=>this._drag?.original.id===t.id?this._drag.current:t);return q`<svg class="shapes">
      ${e.map(e=>{const[s,i,o,r]=e.points,a=this._project(t,s,i),n=this._project(t,o,r),l=t=>s=>this._onShapeDown(s,e,t),c=t=>this._onShapeMove(t),h=t=>this._onShapeUp(t),d=(t,e)=>Z`
          <circle class="handle" cx=${t[0]} cy=${t[1]} r="11"
            @pointerdown=${l(e)} @pointermove=${c} @pointerup=${h} @pointercancel=${h} />`;if("point"===e.kind)return Z`<g class="target" transform="translate(${a[0]} ${a[1]})"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${h} @pointercancel=${h}>
            <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
          </g>`;let p,_;if("rect"===e.kind){const d=this._project(t,o,i),u=this._project(t,s,r);p=Z`<polygon class="body ${e.style}" points="${a} ${d} ${n} ${u}"
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${h} @pointercancel=${h} />`,_=d}else p=Z`<line class="body ${e.style}" x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]}
            @pointerdown=${l("move")} @pointermove=${c} @pointerup=${h} @pointercancel=${h} />`,_=[(a[0]+n[0])/2,(a[1]+n[1])/2-22];return Z`<g>
          ${p}${d(a,0)}${d(n,1)}
          <g class="delete" transform="translate(${_[0]} ${_[1]})" @pointerdown=${t=>this._deleteShape(t,e)}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`})}
    </svg>`}_onWheel(t){t.preventDefault();const e=this._local(t);this._zoomAt(Math.exp(.0015*-t.deltaY),e.x,e.y)}willUpdate(t){if(t.has("model")&&this.model){const e=t.get("model"),s=e&&e.mapId===this.model.mapId&&e.bounds.w===this.model.bounds.w&&e.bounds.h===this.model.bounds.h;s||this._refit(!this._userMoved||!e),this._onRobot(this.model,s?e:void 0)}}_onRobot(t,e){const s=t.robot,i=performance.now();if(!s||!this._pose||!e)return this._pose=s??void 0,this._anim=void 0,void(this._pathShown=1/0);if(s.x===this._anim?.to.x&&s.y===this._anim?.to.y&&s.angle===this._anim?.to.angle)return;if(s.x===this._pose.x&&s.y===this._pose.y&&s.angle===this._pose.angle)return;const o=i-this._lastPoseAt;this._lastPoseAt&&o<1e4&&(this._interval=.6*this._interval+.4*o),this._lastPoseAt=i;const r=((s.angle-this._pose.angle)%360+540)%360-180;if(Math.hypot(s.x-this._pose.x,s.y-this._pose.y)>3e3)return this._pose=s,this._anim=void 0,void(this._pathShown=1/0);this._anim={from:{...this._pose},to:{x:s.x,y:s.y,angle:this._pose.angle+r},t0:i,dur:Math.min(6e3,Math.max(800,this._interval))},this._pathShown=e.path.reduce((t,e)=>t+e.points.length/2,0),cancelAnimationFrame(this._raf),this._raf=requestAnimationFrame(()=>this._tick())}_tick(){const t=this._anim;if(!t)return;const e=Math.min(1,(performance.now()-t.t0)/t.dur);if(this._pose={x:t.from.x+(t.to.x-t.from.x)*e,y:t.from.y+(t.to.y-t.from.y)*e,angle:t.from.angle+(t.to.angle-t.from.angle)*e},e>=1)return this._anim=void 0,this._pathShown=1/0,void this.requestUpdate();this._applyRobot(),this._raf=requestAnimationFrame(()=>this._tick())}_applyRobot(){const t=this._pose,e=this.model;if(!t||!e)return;const s=this.renderRoot.querySelector(".robot");s&&(s.style.transform=this._robotTransform(t));const i=this.renderRoot.querySelector(".tail");if(i){const[s,o]=e.toScreen(t.x,t.y);i.setAttribute("x2",String(s-e.bounds.x)),i.setAttribute("y2",String(o-e.bounds.y))}}_robotTransform(t){const e=this.model,[s,i]=this._project(this._matrix(),t.x,t.y);return`translate(${s}px, ${i}px) rotate(${e.screenAngle(t.angle)+e.rotation}deg)`}updated(){if(!this.model||!this.palette||!this._canvas)return;const t=`${this.model.layersKey}:${this.model.rooms.map(t=>t.colorIndex).join(",")}:${[...this.selected].join(",")}:${this.palette.primary}:${this.palette.text}`;t===this._drawnKey&&this._canvas.width>1||(this._drawnKey=t,((t,e,s,i)=>{const{w:o,h:r}=e.bounds;t.width=6*o,t.height=6*r;const a=t.getContext("2d");if(!a)return;a.clearRect(0,0,t.width,t.height);const n=new Map(e.rooms.map(t=>[t.id,t.colorIndex])),l=new Map,c=[];for(const[t,o]of e.layers){if(512===t)continue;if(255===t||251===t){c.push(o);continue}const r=Zt(t,e,s,i,n);r&&(l.has(r)||l.set(r,[]),l.get(r).push(o))}for(const[t,s]of l)Gt(a,s,e,t);const h=e.layers.get(512);h&&Jt(a,h,e,s.carpet),c.length&&Gt(a,c,e,s.wall)})(this._canvas,this.model,this.palette,this.selected))}_polygon(t){const e=this.model;return t.map(([t,s])=>{const[i,o]=e.toScreen(t,s);return`${i-e.bounds.x},${o-e.bounds.y}`}).join(" ")}_overlay(){const t=this.model,e=this.palette,{bounds:s}=t,i=(e,i)=>{const[o,r]=t.toScreen(e,i);return`${o-s.x},${r-s.y}`};return Z`
      <svg class="overlay" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="none">
        ${this._renderPath(i,e.path)}
        ${(t.carpets??[]).map(t=>Z`<polygon points=${this._polygon(t)} class="carpet" />`)}
        ${t.ramps.map(t=>Z`<polygon points=${this._polygon(t)} class="ramp" />`)}
        ${t.furnitures.map(e=>{const[s,o]=i(e.x,e.y).split(",").map(Number),r=e.width/t.grid,a=e.height/t.grid;return Z`<rect class="furniture" x=${s-r/2} y=${o-a/2} width=${r} height=${a} rx="0.6"
            transform="rotate(${-e.angle} ${s} ${o})" />`})}
        ${this.hideRestrictions?F:t.noGo.map(t=>Z`<polygon points=${this._polygon(t)} class="no-go" />`)}
        ${this.hideRestrictions?F:t.noMop.map(t=>Z`<polygon points=${this._polygon(t)} class="no-mop" />`)}
        ${t.activeAreas.map(t=>Z`<polygon points=${this._polygon(t)} class="active" />`)}
        ${[...this.hideRestrictions?[]:(t.virtualThresholds??[]).map(t=>[t,"threshold"]),...t.passableThresholds.map(t=>[t,"threshold passable"]),...t.impassableThresholds.map(t=>[t,"threshold impassable"])].map(([[t,e,s,o],r])=>{const[a,n]=[i(t,e).split(","),i(s,o).split(",")];return Z`<line x1=${a[0]} y1=${a[1]} x2=${n[0]} y2=${n[1]} class=${r} />`})}
        ${(this.hideRestrictions?[]:t.walls).map(([t,e,s,o])=>{const[r,a]=[i(t,e).split(","),i(s,o).split(",")];return Z`<line x1=${r[0]} y1=${r[1]} x2=${a[0]} y2=${a[1]} class="wall" />`})}
      </svg>`}_renderPath(t,e){const s=this.model;let i,o=this._pathShown;const r=s.path.map(s=>{const r=[];for(let e=0;e+1<s.points.length&&o>0;e+=2,o--)r.push(t(s.points[e],s.points[e+1]));return r.length&&(i=r[r.length-1]),r.length<2?F:Z`<polyline points=${r.join(" ")} fill="none" stroke=${e}
            stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
            stroke-dasharray=${1===s.type?"none":"4 3"} />`}),a=this._pose,n=this._anim&&i&&a?(()=>{const[s,o]=i.split(","),[r,n]=t(a.x,a.y).split(",");return Z`<line class="tail" x1=${s} y1=${o} x2=${r} y2=${n} stroke=${e}
              stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" />`})():F;return Z`${r}${n}`}_markers(){const t=this.model,e=this._matrix(),s=t.rooms.filter(t=>!t.hidden).map(t=>{const[s,i]=this._project(e,t.x,t.y),o=this.selected.has(t.id),r=this.showOrder&&t.order>0?q`<span class="order">${t.order}</span>`:F;return q`<div class="label ${o?"selected":""}" style="transform:translate(${s}px, ${i}px) translate(-50%, -50%)">${r}${t.name}</div>`}),i=t.charger?(()=>{const[s,i]=this._project(e,t.charger.x,t.charger.y);return q`<div class="marker charger" style="transform:translate(${s}px, ${i}px)">${Yt}</div>`})():F,o=this._pose??t.robot,r=o?q`<div class="marker robot" style="transform:${this._robotTransform(o)}">${Kt}</div>`:F,a=t.obstacles.map(t=>{const[s,i]=this._project(e,t.x,t.y);return q`<button
        class="obstacle ${t.hasPicture?"photo":""}"
        style="transform:translate(${s}px, ${i}px) translate(-50%, -50%)"
        @pointerdown=${t=>t.stopPropagation()}
        @click=${()=>this.dispatchEvent(new CustomEvent("obstacle-tap",{detail:t,bubbles:!0,composed:!0}))}
      ></button>`});return q`${s}${a}${i}${r}`}render(){if(!this.model||!this.palette)return F;const[t,e]=this._stageSize;return q`
      <div
        class="viewport ${this._gesture?"gesture":""}"
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @wheel=${this._onWheel}
        @dblclick=${()=>this.resetView()}
      >
        <div class="stage" style="width:${t}px;height:${e}px;transform:${this._matrix().toString()}">
          <canvas></canvas>
          ${this._overlay()}
        </div>
        <div class="markers">${this._markers()}</div>
        ${this._renderShapes()}
      </div>
    `}};oe.styles=a`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .viewport {
      position: absolute;
      inset: 0;
      cursor: grab;
    }
    .viewport.gesture {
      cursor: grabbing;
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
    .label.selected {
      color: var(--text-primary-color, #fff);
      background: var(--primary-color);
    }
    .marker {
      width: 0;
      height: 0;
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
  `,t([ut({attribute:!1})],oe.prototype,"model",void 0),t([ut({attribute:!1})],oe.prototype,"palette",void 0),t([ut({attribute:!1})],oe.prototype,"selected",void 0),t([ut({attribute:!1})],oe.prototype,"shapes",void 0),t([ut({type:Boolean})],oe.prototype,"hideRestrictions",void 0),t([ut({type:Boolean})],oe.prototype,"showOrder",void 0),t([mt()],oe.prototype,"_scale",void 0),t([mt()],oe.prototype,"_tx",void 0),t([mt()],oe.prototype,"_ty",void 0),t([mt()],oe.prototype,"_gesture",void 0),t([mt()],oe.prototype,"_drag",void 0),t([vt("canvas")],oe.prototype,"_canvas",void 0),oe=t([dt("dc-map-view")],oe);const re={129:"obs_scale",130:"obs_thread",131:"obs_wire",132:"obs_toy",133:"obs_shoes",134:"obs_sock",135:"obs_pet_waste",136:"obs_trash_can",137:"obs_fabric",138:"obs_power_strip",139:"obs_stain",158:"obs_pet",209:"obs_food_bowl",210:"obs_pet_bed"};let ae=class extends ct{constructor(){super(...arguments),this._open=!1}_t(t){return zt(this.hass,t)}_entity(t,e){const s=this.device?.entities[t]?.[e];return s?this.hass?.states[s]:void 0}get _error(){const t=this._entity("sensor","error");if(t&&!["no_error","unavailable","unknown"].includes(t.state))return t}willUpdate(){const t=this._error,e=Number(t?.attributes.value??0);if(!t)return this._loadedCode=void 0,this._info=void 0,void(this._open=!1);e!==this._loadedCode&&this.hass&&this.device&&(this._loadedCode=e,this.hass.callWS({type:`${gt}/error`,entry_id:this.device.entry_id}).then(t=>this._info=t).catch(()=>this._info=void 0))}render(){const t=this._error,e=this.hass;if(!t||!e)return F;const s=this._entity("binary_sensor","problem"),i="warning"===s?.attributes.type,o=e.formatEntityState?.(t)??t.state;let r=t.attributes.description;r?.startsWith(o)&&(r=r.slice(o.length).replace(/^[\s.:]+/,""));const a=this.device&&ft(this.device),n=this._entity("button","clear_warning");return q`
      <div class="banner ${i?"warning":"error"}">
        <button class="head" @click=${()=>this._open=!this._open}>
          ${It("M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",20)}
          <span class="title">${o}</span>
          <span class="more">${this._t("how_to_fix")} ${It(this._open?"M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z":"M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",18)}</span>
        </button>
        ${this._open?q`<div class="body">
              ${r?q`<p>${r}</p>`:F}
              ${this._info?.image?q`<img src="data:image/png;base64,${this._info.image}" alt="" />`:F}
              <div class="actions">
                ${a?q`<button class="btn primary" @click=${()=>xt(e,"start",a)}>${this._t("resume")}</button>
                      <button class="btn" @click=${()=>xt(e,"return_to_base",a)}>${this._t("dock")}</button>`:F}
                ${n&&"unavailable"!==n.state?q`<button class="btn" @click=${()=>e.callService("button","press",{entity_id:n.entity_id})}>${this._t("clear_warning")}</button>`:F}
              </div>
            </div>`:F}
      </div>
    `}};ae.styles=a`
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
      background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      color: var(--primary-text-color);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .warning .head {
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
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .btn.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
  `,t([ut({attribute:!1})],ae.prototype,"hass",void 0),t([ut({attribute:!1})],ae.prototype,"device",void 0),t([mt()],ae.prototype,"_open",void 0),t([mt()],ae.prototype,"_info",void 0),ae=t([dt("dc-error-banner")],ae);let ne=class extends ct{constructor(){super(...arguments),this._busy=!1}_t(t,e){return zt(this.hass,t,e)}async _decide(t,e){const s=this.device&&ft(this.device);if(s&&this.hass&&confirm(this._t(e))){this._busy=!0,this._error=void 0;try{await wt(this.hass,t,s)}catch(t){this._error=this._t("error_prefix",{error:St(t)})}finally{this._busy=!1}}}render(){const t=this.device&&ft(this.device),e=t?this.hass?.states[t]:void 0;return e?.attributes.has_temporary_map?q`
      <div class="banner">
        <div class="head">${It(Pt,20)} <b>${this._t("temp_map_title")}</b></div>
        <p>${this._t("temp_map_text")}</p>
        ${this._error?q`<p class="error">${this._error}</p>`:F}
        <div class="actions">
          <button class="btn primary" ?disabled=${this._busy} @click=${()=>this._decide("vacuum_save_temporary_map","temp_map_keep_confirm")}>
            ${this._t("temp_map_keep")}
          </button>
          <button class="btn" ?disabled=${this._busy} @click=${()=>this._decide("vacuum_discard_temporary_map","temp_map_discard_confirm")}>
            ${this._t("temp_map_discard")}
          </button>
        </div>
      </div>
    `:F}};ne.styles=a`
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
  `,t([ut({attribute:!1})],ne.prototype,"hass",void 0),t([ut({attribute:!1})],ne.prototype,"device",void 0),t([mt()],ne.prototype,"_busy",void 0),t([mt()],ne.prototype,"_error",void 0),ne=t([dt("dc-temp-map-banner")],ne);const le=["--blue-color","--green-color","--orange-color","--purple-color","--cyan-color","--pink-color","--lime-color","--indigo-color"],ce=["#2196f3","#4caf50","#ff9800","#9c27b0","#00bcd4","#e91e63","#cddc39","#3f51b5"],he=(t,e,s)=>t.getPropertyValue(e).trim()||s;let de=null;const pe=(t,e)=>{if(de??=document.createElement("canvas").getContext("2d"),!de)return t;de.fillStyle="#000",de.fillStyle=t;const s=String(de.fillStyle);if(s.startsWith("#")){const t=parseInt(s.slice(1),16);return`rgba(${t>>16&255}, ${t>>8&255}, ${255&t}, ${e})`}const i=s.match(/rgba?\(([^)]+)\)/);if(!i)return t;const[o,r,a,n="1"]=i[1].split(",").map(t=>t.trim());return`rgba(${o}, ${r}, ${a}, ${Number(n)*e})`},_e=new Set,ue={shapes:[],selected:_e,hideRestrictions:!1};class me extends ct{t(t,e){return zt(this.hass,t,e)}get vacuum(){const t=this.device&&ft(this.device);return t?this.hass?.states[t]:void 0}entity(t,e){const s=this.device&&yt(this.device,t,e);return s?this.hass?.states[s]:void 0}format(t,e){return this.hass?.formatEntityState?.(t,e)??e??t.state}mapState(){return ue}onMapTap(t){}onShapeChange(t){}onShapeDelete(t){}onOverrideClose(){}updated(){const t=this.mapState(),e=this._lastState;e&&e.shapes===t.shapes&&e.selected===t.selected&&e.hideRestrictions===t.hideRestrictions&&e.override===t.override||(this._lastState=t,this.dispatchEvent(new CustomEvent("map-state-changed",{bubbles:!0,composed:!0})))}}t([ut({attribute:!1})],me.prototype,"hass",void 0),t([ut({attribute:!1})],me.prototype,"device",void 0),t([ut({attribute:!1})],me.prototype,"model",void 0),t([ut({attribute:!1})],me.prototype,"mapView",void 0);const ve=a`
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
    background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
    color: var(--primary-text-color);
  }
  .btn.primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .btn.danger {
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
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .message.error {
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
    background: color-mix(in srgb, var(--success-color, #43a047) 18%, transparent);
    color: var(--success-color, #43a047);
  }
  .badge.warn {
    background: color-mix(in srgb, var(--warning-color, #ffa600) 18%, transparent);
    color: var(--warning-color, #ffa600);
  }
  .item.clickable {
    cursor: pointer;
  }
  .item.active {
    outline: 2px solid var(--primary-color);
  }
`,ge=(t,e,s,i,o)=>q`
  <div class="row">
    <span class="row-label">${t} ${e}</span>
    <div class="segmented">
      ${s.map(t=>q`<button class=${t.value===i?"on":""} @click=${()=>o(t.value)}>${t.label}</button>`)}
    </div>
  </div>
`,be=(t,e,s,i)=>ge(t,e,[1,2,3].map(t=>({value:t,label:`${t}×`})),s,i),ye=(t,e,s)=>q`<button class="switch ${t?"on":""}" role="switch" aria-checked=${t} aria-label=${s??""} @click=${e}></button>`,fe=(t,e)=>{const s=t.attributes.friendly_name??t.entity_id;if(e&&s.startsWith(`${e} `)){const t=s.slice(e.length+1);return t.charAt(0).toUpperCase()+t.slice(1)}return s},$e=t=>!(!t||"unavailable"===t.state||Array.isArray(t.attributes.options)&&t.attributes.options.length<2),xe=(t,e,s)=>t.formatEntityState?.(e,s)??s??e.state,we=(t,e,s,i)=>{const o=e.entity_id.split(".")[0],r=e.entity_id;switch(o){case"switch":return q`<div class="item">
        <div class="grow title">${s}</div>
        ${ye("on"===e.state,()=>t.callService("switch","toggle",{entity_id:r}),s)}
      </div>`;case"select":{const i=e.attributes.options??[],o=e=>t.callService("select","select_option",{entity_id:r,option:e});return i.length<=4?q`<div class="row">
          <span class="row-label">${s}</span>
          <div class="segmented">
            ${i.map(s=>q`<button class=${e.state===s?"on":""} @click=${()=>o(s)}>${xe(t,e,s)}</button>`)}
          </div>
        </div>`:q`<div class="item">
        <div class="grow title">${s}</div>
        <select @change=${t=>o(t.target.value)}>
          ${i.map(s=>q`<option value=${s} ?selected=${e.state===s}>${xe(t,e,s)}</option>`)}
        </select>
      </div>`}case"number":{const i=e.attributes,o=i.unit_of_measurement?` ${i.unit_of_measurement}`:"";return q`<div class="row">
        <span class="row-label">${s} · <b>${e.state}${o}</b></span>
        <input
          type="range"
          min=${i.min??0}
          max=${i.max??100}
          step=${i.step??1}
          .value=${e.state}
          @change=${e=>t.callService("number","set_value",{entity_id:r,value:Number(e.target.value)})}
        />
      </div>`}case"time":return q`<div class="item">
        <div class="grow title">${s}</div>
        <input
          type="time"
          .value=${e.state.slice(0,5)}
          @change=${e=>t.callService("time","set_value",{entity_id:r,time:`${e.target.value}:00`})}
        />
      </div>`;case"button":return q`<button
        class="btn outline"
        @click=${()=>{i&&!confirm(i(s))||t.callService("button","press",{entity_id:r})}}
      >
        ${s}
      </button>`;default:return F}},ke=70;let Ae=class extends ct{constructor(){super(...arguments),this._knob={x:0,y:0},this._active=!1,this._origin={x:0,y:0}}disconnectedCallback(){super.disconnectedCallback(),this._stop()}_send(t,e){this.hass&&this.entityId&&wt(this.hass,"vacuum_remote_control_move_step",this.entityId,{velocity:t,rotation:e}).catch(()=>{})}_command(){const{x:t,y:e}=this._knob;this._send(Math.round(-e/ke*300),Math.round(-t/ke*120))}_down(t){const e=t.currentTarget;e.setPointerCapture(t.pointerId);const s=e.getBoundingClientRect();this._origin={x:s.left+s.width/2,y:s.top+s.height/2},this._active=!0,this._move(t),this._command(),this._timer=window.setInterval(()=>this._command(),400)}_move(t){if(!this._active)return;let e=t.clientX-this._origin.x,s=t.clientY-this._origin.y;const i=Math.hypot(e,s);i>ke&&(e=e/i*ke,s=s/i*ke),this._knob={x:e,y:s}}_stop(){this._timer&&window.clearInterval(this._timer),this._timer=void 0,this._active&&this._send(0,0),this._active=!1,this._knob={x:0,y:0}}render(){return q`
      <div
        class="pad ${this._active?"active":""}"
        @pointerdown=${this._down}
        @pointermove=${this._move}
        @pointerup=${this._stop}
        @pointercancel=${this._stop}
      >
        <span class="arrow up">▲</span><span class="arrow down">▼</span>
        <span class="arrow left">◀</span><span class="arrow right">▶</span>
        <div class="knob" style="transform:translate(${this._knob.x}px, ${this._knob.y}px)"></div>
      </div>
    `}};Ae.styles=a`
    :host {
      display: flex;
      justify-content: center;
      padding: 8px 0;
    }
    .pad {
      position: relative;
      width: ${180}px;
      height: ${180}px;
      border-radius: 50%;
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
  `,t([ut({attribute:!1})],Ae.prototype,"hass",void 0),t([ut()],Ae.prototype,"entityId",void 0),t([mt()],Ae.prototype,"_knob",void 0),t([mt()],Ae.prototype,"_active",void 0),Ae=t([dt("dc-remote")],Ae);let Se=class extends me{constructor(){super(...arguments),this._mode="all",this._selected=_e,this._zones=[],this._repeats=1,this._remote=!1}mapState(){return{shapes:"point"===this._mode?this._target?[this._target]:[]:this._zones,selected:this._selected,hideRestrictions:!1}}onMapTap(t){if("point"===this._mode)return void(this._target=((t,e)=>({id:te(),kind:"point",style:"target",points:[Math.round(t),Math.round(e),Math.round(t),Math.round(e)]}))(t.mm[0],t.mm[1]));if("rooms"!==this._mode||!t.room)return;const e=new Set(this._selected);e.has(t.room)?e.delete(t.room):e.add(t.room),this._selected=e}onShapeChange(t){"point"!==t.kind?this._zones=this._zones.map(e=>e.id===t.id?t:e):this._target=t}onShapeDelete(t){this._zones=this._zones.filter(e=>e.id!==t.id)}_setMode(t){this._mode=t,"rooms"!==t&&(this._selected=_e),"zone"!==t&&(this._zones=[]),"point"!==t&&(this._target=void 0),"zone"!==t||this._zones.length||this._addZone()}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,ee(t+s,e-s,1500,"zone")]}async _start(){const t=this.vacuum;t&&this.hass&&("paused"===t.state||"all"===this._mode?await xt(this.hass,"start",t.entity_id):"zone"===this._mode&&this._zones.length?await wt(this.hass,"vacuum_clean_zone",t.entity_id,{zone:this._zones.map(ie),repeats:this._repeats}):"rooms"===this._mode&&this._selected.size&&await wt(this.hass,"vacuum_clean_segment",t.entity_id,{segments:[...this._selected],repeats:this._repeats}))}_point(t){const e=this.vacuum,s=this._target;if(!e||!s||!this.hass)return;const[i,o]=s.points;t?wt(this.hass,"vacuum_clean_spot",e.entity_id,{points:[[i,o]],repeats:this._repeats}):wt(this.hass,"vacuum_goto",e.entity_id,{x:i,y:o})}_call(t){const e=this.vacuum;e&&this.hass&&xt(this.hass,t,e.entity_id)}_renderModes(){return["cleangenius","cleaning_mode","water_volume","wetness_level","mop_pad_humidity","cleaning_route","mopping_mode"].map(t=>{const e=this.entity("select",t);if(!$e(e))return F;const s=e.attributes.options;return ge(F,fe(e,this.device?.name),s.map(t=>({value:t,label:this.format(e,t)})),e.state,t=>this.hass?.callService("select","select_option",{entity_id:e.entity_id,option:t}))})}_renderSuction(){const t=this.entity("select","suction_level"),e=t?.attributes.options??[];return t&&e.length?ge(It(Lt,18),this.t("suction"),e.map(e=>({value:e,label:this.format(t,e)})),t.state,e=>this.hass?.callService("select","select_option",{entity_id:t.entity_id,option:e})):F}_renderShortcuts(){const t=Object.entries(this.device?.entities.button??{}).filter(([t])=>/^shortcut_\d+$/.test(t)).map(([,t])=>this.hass?.states[t]).filter($e);return t.length?q`
      <div class="row-label">${this.t("shortcuts")}</div>
      <div class="actions">
        ${t.map(t=>q`<button class="btn outline" @click=${()=>this.hass?.callService("button","press",{entity_id:t.entity_id})}>
            ${fe(t,this.device?.name)}
          </button>`)}
      </div>
    `:F}_renderRemote(){const t=this.vacuum;return q`
      <button class="btn ${this._remote?"primary":""}" @click=${()=>this._remote=!this._remote}>
        ${It("M6,9H8V11H10V13H8V15H6V13H4V11H6V9M18.5,9A1.5,1.5 0 0,1 20,10.5A1.5,1.5 0 0,1 18.5,12A1.5,1.5 0 0,1 17,10.5A1.5,1.5 0 0,1 18.5,9M15.5,12A1.5,1.5 0 0,1 17,13.5A1.5,1.5 0 0,1 15.5,15A1.5,1.5 0 0,1 14,13.5A1.5,1.5 0 0,1 15.5,12M17,5A7,7 0 0,1 24,12A7,7 0 0,1 17,19C15.04,19 13.27,18.2 12,16.9C10.73,18.2 8.96,19 7,19A7,7 0 0,1 0,12A7,7 0 0,1 7,5H17M7,7A5,5 0 0,0 2,12A5,5 0 0,0 7,17C8.64,17 10.09,16.21 11,15H13C13.91,16.21 15.36,17 17,17A5,5 0 0,0 22,12A5,5 0 0,0 17,7H7Z",18)} ${this.t("remote_control")}
      </button>
      ${this._remote&&t?q`<div class="hint center">${this.t("remote_hint")}</div>
            <dc-remote .hass=${this.hass} .entityId=${t.entity_id}></dc-remote>`:F}
    `}render(){const t=this.vacuum;if(!t)return F;const e="cleaning"===t.state,s="paused"===t.state,i="zone"===this._mode?this._zones.length:this._selected.size,o=s||"all"===this._mode||"point"!==this._mode&&i>0,r=s?this.t("resume"):"rooms"===this._mode&&i?this.t("clean_rooms",{count:i}):"zone"===this._mode&&i?this.t("clean_zones",{count:i}):this.t("start"),a=[["all",this.t("mode_all")],["rooms",this.t("mode_rooms")],["zone",this.t("mode_zone")],["point",this.t("mode_point")]];return q`
      <div class="segmented">
        ${a.map(([t,e])=>q`<button class=${this._mode===t?"on":""} @click=${()=>this._setMode(t)}>${e}</button>`)}
      </div>
      ${"rooms"!==this._mode||i?F:q`<div class="hint center">${this.t("select_rooms")}</div>`}
      ${"zone"===this._mode?q`<div class="actions" style="align-items:center;justify-content:space-between;flex-wrap:nowrap">
            <span class="hint">${this.t("zone_hint")}</span>
            <button class="btn outline" ?disabled=${this._zones.length>=5} @click=${this._addZone}>
              ${It(Nt,18)} ${this.t("add_zone")}
            </button>
          </div>`:F}
      ${"point"===this._mode?q`<div class="hint center">${this._target?this.t("point_ready"):this.t("point_hint")}</div>
            <div class="actions" style="flex-wrap:nowrap">
              <button class="btn primary big" ?disabled=${!this._target} @click=${()=>this._point(!1)}>${It("M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z",18)} ${this.t("go_here")}</button>
              <button class="btn primary big" ?disabled=${!this._target} @click=${()=>this._point(!0)}>${It("M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z",18)} ${this.t("clean_spot")}</button>
            </div>`:F}
      ${"all"!==this._mode?be(It(Ot,18),this.t("passes"),this._repeats,t=>this._repeats=t):F}
      <div class="actions" style="flex-wrap:nowrap">
        ${e?q`<button class="btn primary big" @click=${()=>this._call("pause")}>${It(Dt)} ${this.t("pause")}</button>`:q`<button class="btn primary big" ?disabled=${!o} @click=${this._start}>${It(Tt)} ${r}</button>`}
        <button class="btn icon-only" title=${this.t("stop")} @click=${()=>this._call("stop")}>${It(jt)}</button>
        <button class="btn icon-only" title=${this.t("dock")} @click=${()=>this._call("return_to_base")}>${It(Vt)}</button>
      </div>
      ${this._renderSuction()} ${this._renderModes()} ${this._renderShortcuts()} ${this._renderRemote()}
    `}};Se.styles=ve,t([mt()],Se.prototype,"_mode",void 0),t([mt()],Se.prototype,"_selected",void 0),t([mt()],Se.prototype,"_zones",void 0),t([mt()],Se.prototype,"_repeats",void 0),t([mt()],Se.prototype,"_remote",void 0),t([mt()],Se.prototype,"_target",void 0),Se=t([dt("dc-clean-section")],Se);let Ce=class extends ct{constructor(){super(...arguments),this._name="",this._busy=!1}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,e){return zt(this.hass,t,e)}async _reload(){var t,e;if(this.hass&&this.device)try{this._info=await(t=this.hass,e=this.device.entry_id,t.callWS({type:`${gt}/maps/list`,entry_id:e}))}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}}_vacuum(){const t=this.device&&ft(this.device);return t?this.hass?.states[t]:void 0}_mapName(t){const e=this._vacuum()?.attributes.maps;return e?.find(e=>e.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){if(!t)return"—";const e=this.hass?.locale?.language??this.hass?.language;return new Date(1e3*t).toLocaleString(e,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,e){if(this._preview?.mapId!==t.map_id||this._preview.index!==e.index){this._preview={mapId:t.map_id,index:e.index},this._busy=!0,this._message=void 0;try{const a=await(s=this.hass,i=this.device.entry_id,o=t.map_id,r=e.index,s.callWS({type:`${gt}/map/recovery`,entry_id:i,map_id:o,index:r}));if(this._preview?.index!==e.index)return;this._emitPreview({model:new qt(a.map,{...a.names,...$t(this._vacuum())}),label:`${this._mapName(t)} · ${this._date(e.ts)}`})}catch(t){this._preview=void 0,this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}var s,i,o,r}else this.clearPreview()}async _wifi(){if(-1!==this._preview?.index){this._preview={mapId:-1,index:-1},this._busy=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});this._emitPreview({model:new qt(t.map,t.names),label:this._t("wifi_map")})}catch(t){this._preview=void 0,this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}}else this.clearPreview()}async _do(t,e,s){if(!e||confirm(e)){this._busy=!0,this._message=void 0;try{await((t,e,s)=>t.callWS({type:`${gt}/maps/action`,entry_id:e,...s}))(this.hass,this.device.entry_id,t),this._message={text:s??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}}}_renderMap(t,e){const s=this._mapName(t);return q`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?q`<input type="text" style="width:100%;box-sizing:border-box" .value=${this._name} @input=${t=>this._name=t.target.value} />`:q`<div class="title">${s}</div>`}
          ${t.selected?q`<div class="sub">${this._t("map_active")}</div>`:F}
        </div>
        ${this._renaming===t.map_id?q`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:q`
              ${e.multi_map&&!t.selected?q`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:F}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=s)}>${this._t("rename")}</button>
              ${e.maps.length>1?q`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._do({op:"delete",map_id:t.map_id},this._t("delete_map_confirm",{name:s}))}>${this._t("delete")}</button>`:F}
            `}
      </div>
      ${e.can_recover&&t.recovery.length?q`<div class="row-label">${this._t("recovery_title",{name:s})}</div>
            <div class="list">
              ${t.recovery.map(s=>{const i=this._preview?.mapId===t.map_id&&this._preview.index===s.index;return q`<div class="item clickable ${i?"active":""}" @click=${()=>this._togglePreview(t,s)}>
                  <div class="grow">
                    <div class="title">${this._date(s.ts)}</div>
                    <div class="sub">${this._t("original"===s.type?"recovery_original":"edited"===s.type?"recovery_edited":"recovery_auto")}</div>
                  </div>
                  ${i?q`<button
                        class="btn primary"
                        ?disabled=${this._busy||e.running}
                        @click=${e=>{e.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:s.index},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:q`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:F}
    `}render(){const t=this._info;return t?q`
      <div class="list">${t.maps.map(e=>this._renderMap(e,t))}</div>
      ${t.running?q`<div class="hint">${this._t("maps_running")}</div>`:F}
      ${this.device?.capabilities?.wifi_map?q`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._busy} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?q`<div class="hint">${this._t("wifi_legend")}</div>`:F}`:F}
      <button
        class="btn outline"
        ?disabled=${this._busy||t.running}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this._message?.text?q`<div class="message ${this._message.error?"error":""}">${this._message.text}</div>`:F}
    `:q`<div class="hint center">…</div>`}};Ce.styles=ve,t([ut({attribute:!1})],Ce.prototype,"hass",void 0),t([ut({attribute:!1})],Ce.prototype,"device",void 0),t([mt()],Ce.prototype,"_info",void 0),t([mt()],Ce.prototype,"_preview",void 0),t([mt()],Ce.prototype,"_renaming",void 0),t([mt()],Ce.prototype,"_name",void 0),t([mt()],Ce.prototype,"_busy",void 0),t([mt()],Ce.prototype,"_message",void 0),Ce=t([dt("dc-maps-panel")],Ce);const Me=t=>{const e=t.map(t=>t[0]),s=t.map(t=>t[1]);return[Math.min(...e),Math.min(...s),Math.max(...e),Math.max(...s)]},ze=t=>[...t.zones.map(t=>({id:te(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:te(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:te(),kind:"line",style:"wall",points:t.slice(0,4)}))],He=t=>[...ze({zones:t.noGo.map(Me),no_mops:t.noMop.map(Me),walls:t.walls}),...(t.carpets??[]).map(t=>({id:te(),kind:"rect",style:"carpet",points:Me(t)})),...(t.virtualThresholds??[]).map(t=>({id:te(),kind:"line",style:"threshold",points:t.slice(0,4)}))],Le=t=>({carpets:t.filter(t=>"carpet"===t.style).map(ie),thresholds:t.filter(t=>"threshold"===t.style).map(ie)}),Ee=t=>{const e=e=>t.filter(t=>t.style===e).map(ie);return{walls:e("wall"),zones:e("no-go"),no_mops:e("no-mop")}},Ve=(t,e)=>JSON.stringify(t)===JSON.stringify(e);let Pe=class extends me{constructor(){super(...arguments),this._tool="no-go",this._shapes=[],this._dirty=!1,this._busy=!1,this._rooms=_e,this._name=""}willUpdate(t){if(t.has("model")&&this.model&&!this._dirty){const t=Ee(He(this.model));if(this._pending&&Date.now()<this._pending.until&&!Ve(t,this._pending.data))return;this._pending=void 0;Ve(t,Ee(this._shapes))&&JSON.stringify(Le(He(this.model)))===JSON.stringify(Le(this._shapes))||(this._shapes=He(this.model))}}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){return"maps"===this._tool?{shapes:[],selected:_e,hideRestrictions:!1,override:this._preview}:"rooms"===this._tool?{shapes:this._splitLine?[this._splitLine]:[],selected:this._rooms,hideRestrictions:!1}:{shapes:this._shapes,selected:_e,hideRestrictions:!0}}onMapTap(t){if("rooms"!==this._tool||!t.room||"split"===this._roomAction)return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):(e.add(t.room),e.size>2&&e.delete(e.values().next().value)),this._rooms=e,this._roomAction=void 0}onShapeChange(t){"split"!==t.style?(this._shapes=this._shapes.map(e=>e.id===t.id?t:e),this._dirty=!0):this._splitLine=t}onShapeDelete(t){if("split"===t.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(e=>e.id!==t.id),this._dirty=!0}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}_setTool(t){this._tool=t,this._preview=void 0,this._rooms=_e,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0}_add(){if(!this.mapView)return;const[t,e]=this.mapView.centerMm(),s="wall"===this._tool||"threshold"===this._tool?se(t,e,1e3,this._tool):ee(t,e,1e3,this._tool);this._shapes=[...this._shapes,s],this._dirty=!0}_discard(){this.model&&(this._shapes=He(this.model)),this._dirty=!1,this._message=void 0}async _run(t,e){this._busy=!0,this._message=void 0;try{return await t(),this._message={text:e},!0}catch(t){return this._message={text:this.t("error_prefix",{error:St(t)}),error:!0},!1}finally{this._busy=!1}}async _save(){if(!this.hass||!this.device)return;const t=Ee(this._shapes),e=this.model?Le(He(this.model)):void 0,s=Le(this._shapes),i=this.vacuum?.entity_id;await this._run(async()=>{await kt(this.hass,this.device.entry_id,t),i&&e&&JSON.stringify(e.carpets)!==JSON.stringify(s.carpets)&&await wt(this.hass,"vacuum_set_carpet_area",i,{carpets:s.carpets}),i&&e&&JSON.stringify(e.thresholds)!==JSON.stringify(s.thresholds)&&await wt(this.hass,"vacuum_set_virtual_threshold",i,{virtual_thresholds:s.thresholds})},this.t("saved"))&&(this._pending={data:t,until:Date.now()+2e4},this._dirty=!1,this._history=void 0)}async _toggleHistory(){this._history?this._history=void 0:this.hass&&this.device&&(await this._run(async()=>{this._history=await At(this.hass,this.device.entry_id)},""),this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;await this._run(()=>{return e=this.hass,s=this.device.entry_id,i=t.id,e.callWS({type:`${gt}/history/restore`,entry_id:s,snapshot_id:i});var e,s,i},this.t("restored"))&&(this._pending={data:t.data,until:Date.now()+2e4},this._dirty=!1,this._history=void 0,this._shapes=ze(t.data))}_room(t){return this.model?.rooms.find(e=>e.id===t)}_startAction(t){this._roomAction=t,this._message=void 0;const[e]=[...this._rooms];if("rename"===t&&(this._name=this._room(e)?.name??""),"split"===t){const t=this._room(e);t&&(this._splitLine={...se(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const t=[...this._rooms];let e;if("rename"===this._roomAction&&this._name.trim()&&(e={op:"rename",segment:t[0],name:this._name.trim()}),"merge"===this._roomAction&&2===t.length&&(e={op:"merge",segments:t}),"split"===this._roomAction&&this._splitLine&&(e={op:"split",segment:t[0],line:ie(this._splitLine)}),!e)return;const s=await this._run(()=>((t,e,s)=>t.callWS({type:`${gt}/rooms/edit`,entry_id:e,...s}))(this.hass,this.device.entry_id,e),this.t("room_sent"));s&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=_e)}_renderRooms(){const t=[...this._rooms],e=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),s=this._roomAction;return q`
      <div class="hint">${t.length?e:this.t("rooms_hint")}</div>
      ${t.length?q`<div class="actions">
            ${1===t.length?q`<button class="btn ${"rename"===s?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===s?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:q`<button class="btn ${"merge"===s?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:F}
      ${"rename"===s?q`<input type="text" .value=${this._name} @input=${t=>this._name=t.target.value} />`:F}
      ${"split"===s?q`<div class="hint">${this.t("split_hint")}</div>`:F}
      ${"merge"===s?q`<div class="hint">${this.t("merge_hint",{rooms:e})}</div>`:F}
      ${s?q`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:F}
      ${1!==t.length||s?F:this._renderRoomSettings(t[0])}
      ${t.length?F:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(t,e,s){const i=this.device?.entities[t]?.[e],o=i?this.hass?.states[i]:void 0;return this.hass&&$e(o)?we(this.hass,o,s??fe(o,this.device?.name)):F}_cap(t){return!!this.device?.capabilities?.[t]}_vacuumCall(t,e){const s=this.vacuum?.entity_id;s&&this.hass&&this._run(()=>wt(this.hass,t,s,e),this.t("room_sent"))}_toggleHidden(t){const e=new Set((this.model?.rooms??[]).filter(t=>t.hidden).map(t=>t.id));e.has(t)?e.delete(t):e.add(t),this._vacuumCall("vacuum_set_hidden_segments",{segments:[...e]})}_setFloor(t,e,s){const i={};for(const o of this.model?.rooms??[]){const[r,a]=o.id===t?[e,s]:[o.floorMaterial,o.floorDirection];r&&(i[String(o.id)]=[r,a??0])}this._vacuumCall("vacuum_set_floor_material",{material:i})}_renderRoomExtras(t){const e=this.model?.rooms.find(e=>e.id===t);if(!e)return F;return q`
      <div class="list">
        ${this._control("select",`room_${t}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?q`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${ye(e.hidden,()=>this._toggleHidden(t))}
            </div>`:F}
      </div>
      ${this._cap("floor_material")?q`${ge(F,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,e])=>({value:t,label:this.t(e)})),e.floorMaterial,s=>this._setFloor(t,s,e.floorDirection))}
          ${1===e.floorMaterial&&this._cap("floor_direction_cleaning")?ge(F,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],e.floorDirection??0,e=>this._setFloor(t,1,e)):F}`:F}
    `}_renderRoomSettings(t){const e=["suction_level","water_volume","cleaning_times","cleaning_mode","cleaning_route","order"].map(e=>this._control("select",`room_${t}_${e}`)).filter(t=>t!==F);return q`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${e.length?q`<div class="list">${e}</div>`:q`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return q`<div class="list">
      ${this._control("switch","customized_cleaning")} ${this._control("switch","cleaning_sequence")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,e={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold")}[this._tool]??this.t("add_no_go");return q`
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${It(Nt,18)} ${e}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy} @click=${this._save}>${It("M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${It("M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z")}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${It(Et)}</button>
      </div>
      ${this._history?this._renderHistory():F}
    `}_renderHistory(){const t=this._history??[],e=this.hass?.locale?.language??this.hass?.language;return q`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length?q`<div class="list">
            ${t.map(t=>q`<div class="item">
                <div class="grow">
                  <div class="title">${new Date(1e3*t.ts).toLocaleString(e)}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:q`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")]];return q`
      <div class="segmented">
        ${t.map(([t,e])=>q`<button class=${this._tool===t?"on":""} @click=${()=>this._setTool(t)}>${e}</button>`)}
      </div>
      ${"maps"===this._tool?q`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():this._renderRestrictions()}
      ${this._message?.text?q`<div class="message ${this._message.error?"error":""}">${this._message.text}</div>`:F}
    `}};Pe.styles=ve,t([mt()],Pe.prototype,"_tool",void 0),t([mt()],Pe.prototype,"_shapes",void 0),t([mt()],Pe.prototype,"_dirty",void 0),t([mt()],Pe.prototype,"_busy",void 0),t([mt()],Pe.prototype,"_message",void 0),t([mt()],Pe.prototype,"_history",void 0),t([mt()],Pe.prototype,"_rooms",void 0),t([mt()],Pe.prototype,"_roomAction",void 0),t([mt()],Pe.prototype,"_name",void 0),t([mt()],Pe.prototype,"_splitLine",void 0),t([mt()],Pe.prototype,"_preview",void 0),Pe=t([dt("dc-editor-section")],Pe);const Re={cleaning:"hist_cleaning",room_cleaning:"hist_room_cleaning",zone_cleaning:"hist_zone_cleaning",spot_cleaning:"hist_spot_cleaning",fast_mapping:"hist_fast_mapping",cruising:"hist_cruising"};let De=class extends me{constructor(){super(...arguments),this._loading=!1}mapState(){return this._override?{...ue,override:this._override}:ue}onOverrideClose(){this._selected=void 0,this._override=void 0}get _entries(){const t=this.device?.entities.sensor?.cleaning_history,e=t&&this.hass?.states[t]?.attributes||{};return Object.values(e).filter(t=>!!t&&"object"==typeof t&&"timestamp"in t).map((t,e)=>({index:e+1,timestamp:Number(t.timestamp),duration:String(t.cleaning_time??""),area:String(t.cleaned_area??""),status:String(t.status??""),completed:!!t.completed}))}_status(t){const e=Re[t.toLowerCase().replace(/\s+/g,"_")];return e?this.t(e):t}_date(t){const e=this.hass?.locale?.language??this.hass?.language;return new Date(1e3*t).toLocaleString(e,{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}async _open(t){if(this.hass&&this.device)if(this._selected!==t.index){this._selected=t.index,this._loading=!0,this._error=void 0;try{const o=await(e=this.hass,s=this.device.entry_id,i=t.index,e.callWS({type:`${gt}/map/history`,entry_id:s,index:i}));if(this._selected!==t.index)return;this._override={model:new qt(o.map,{...o.names,...$t(this.vacuum)}),label:`${this._status(t.status)} · ${this._date(t.timestamp)}`}}catch(t){this._error=this.t("error_prefix",{error:St(t)}),this._selected=void 0}finally{this._loading=!1}var e,s,i}else this.onOverrideClose()}render(){const t=this._entries;return t.length?q`
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error?q`<div class="message error">${this._error}</div>`:F}
      <div class="list">
        ${t.map(t=>q`<div class="item clickable ${this._selected===t.index?"active":""}" @click=${()=>this._open(t)}>
            <div class="grow">
              <div class="title">${this._date(t.timestamp)}</div>
              <div class="sub">${this._status(t.status)} · ${t.duration} · ${t.area}</div>
            </div>
            ${this._selected===t.index&&this._loading?q`<span class="hint">…</span>`:q`<span class="badge ${t.completed?"":"warn"}">${t.completed?this.t("completed"):this.t("interrupted")}</span>`}
          </div>`)}
      </div>
    `:q`<div class="hint center">${this.t("history_none")}</div>`}};De.styles=ve,t([mt()],De.prototype,"_selected",void 0),t([mt()],De.prototype,"_override",void 0),t([mt()],De.prototype,"_error",void 0),t([mt()],De.prototype,"_loading",void 0),De=t([dt("dc-history-section")],De);const Te=[{key:"total_cleaned_area",label:"total_area",unit:"m²",scale:1},{key:"total_cleaning_time",label:"total_time",unit:"h",scale:1/60},{key:"cleaning_count",label:"total_count",unit:"",scale:1}];let Ne=class extends ct{constructor(){super(...arguments),this._metric="total_cleaned_area",this._period="week",this._key="",this._legacyLoading=!1}_statId(){const t=this.device?.entities.sensor?.[this._metric];return this._legacy?.[this._metric]??t}_loadLegacy(){!this._legacyLoading&&this.hass&&this.device&&(this._legacyLoading=!0,this.hass.callWS({type:"dreame_control/migration/plan",entry_id:this.device.entry_id}).then(t=>this._legacy=Object.fromEntries((t.renames??[]).map(t=>[t.key,t.to]))).catch(()=>this._legacy={}))}_t(t){return zt(this.hass,t)}willUpdate(){if(void 0===this._legacy)return void this._loadLegacy();const t=this._statId(),e=`${t}:${this._period}`;if(!this.hass||!t||e===this._key)return;this._key=e,this._points=void 0;const s=new Date;"week"===this._period?s.setDate(s.getDate()-84):s.setMonth(s.getMonth()-12),this.hass.callWS({type:"recorder/statistics_during_period",start_time:s.toISOString(),statistic_ids:[t],period:this._period,types:["change"]}).then(e=>{const s=(e[t]??[]).map(t=>({start:new Date(t.start).getTime(),change:Math.max(0,t.change??0)}));this._points=this._buckets(s)}).catch(()=>this._points=[])}_buckets(t){const e=[],s=new Date;s.setHours(0,0,0,0),"week"===this._period?s.setDate(s.getDate()-(s.getDay()+6)%7):s.setDate(1);for(let t=0;t<12;t++)e.unshift(s.getTime()),"week"===this._period?s.setDate(s.getDate()-7):s.setMonth(s.getMonth()-1);return e.map((s,i)=>({start:s,change:t.filter(t=>t.start>=s-432e5&&t.start<(t=>e[t+1]??1/0)(i)-432e5).reduce((t,e)=>t+e.change,0)}))}_label(t){const e=this.hass?.locale?.language??this.hass?.language;return new Date(t).toLocaleDateString(e,"week"===this._period?{day:"numeric",month:"short"}:{month:"short"})}_chart(t){const e=Te.find(t=>t.key===this._metric),s=t.map(t=>t.change*e.scale),i=Math.max(1,...s),o=s.reduce((t,e)=>t+e,0),r=120,a=320/Math.max(t.length,1),n=t=>"total_cleaning_time"===e.key?t.toFixed(1):String(Math.round(t));return q`
      <div class="total">${n(o)} ${e.unit} · ${this._t("week"===this._period?"last_12_weeks":"last_12_months")}</div>
      <svg viewBox="0 0 ${320} ${138}" class="chart">
        ${s.map((s,o)=>{const l=s/i*r;return Z`<g>
            <rect x=${o*a+3} y=${r-l} width=${a-6} height=${Math.max(l,1)} rx="3" class="bar"><title>${this._label(t[o].start)} : ${n(s)} ${e.unit}</title></rect>
            ${o%2==0||t.length<=6?Z`<text x=${o*a+a/2} y=${133} class="axis">${this._label(t[o].start)}</text>`:F}
          </g>`})}
      </svg>
    `}render(){const t=this._points;return q`
      <div class="row-label group">${this._t("activity")}</div>
      <div class="controls">
        <div class="segmented">
          ${Te.map(t=>q`<button class=${this._metric===t.key?"on":""} @click=${()=>this._metric=t.key}>${this._t(t.label)}</button>`)}
        </div>
        <div class="segmented">
          <button class=${"week"===this._period?"on":""} @click=${()=>this._period="week"}>${this._t("per_week")}</button>
          <button class=${"month"===this._period?"on":""} @click=${()=>this._period="month"}>${this._t("per_month")}</button>
        </div>
      </div>
      ${void 0===t?q`<div class="hint">…</div>`:t.some(t=>t.change>0)?this._chart(t):q`<div class="hint">${this._t("no_stats")}</div>`}
    `}};Ne.styles=a`
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .group {
      margin-top: 4px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-size: 12px;
      color: var(--secondary-text-color);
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
  `,t([ut({attribute:!1})],Ne.prototype,"hass",void 0),t([ut({attribute:!1})],Ne.prototype,"device",void 0),t([mt()],Ne.prototype,"_metric",void 0),t([mt()],Ne.prototype,"_period",void 0),t([mt()],Ne.prototype,"_points",void 0),Ne=t([dt("dc-stats-chart")],Ne);let Oe=class extends me{_sensor(t){const e=this.device?.entities.sensor?.[t],s=e?this.hass?.states[e]:void 0;return $e(s)?s:void 0}_reset(t,e){const s=this.device?.entities.button?.[`reset_${t}`];s&&confirm(this.t("confirm_reset",{name:e}))&&this.hass?.callService("button","press",{entity_id:s})}_renderConsumables(){const t=this.device?.entities.sensor??{},e=Object.keys(t).filter(t=>t.endsWith("_left")&&!t.endsWith("_time_left")).map(t=>t.slice(0,-5)),s=e.map(t=>({prefix:t,pct:this._sensor(`${t}_left`),time:this._sensor(`${t}_time_left`)})).filter(t=>t.pct);return s.length?q`
      <div class="row-label group">${this.t("consumables")}</div>
      <div class="list">
        ${s.map(({prefix:t,pct:e,time:s})=>{const i=Number(e.state),o=fe(e,this.device?.name),r=!!this.device?.entities.button?.[`reset_${t}`];return q`<div class="item">
            <div class="grow">
              <div class="title">${o}</div>
              <div class="sub">${i} %${s?` · ${this.t("hours_left",{hours:s.state})}`:""}</div>
              <div class="bar"><div style="width:${Math.max(0,Math.min(100,i))}%;background:${(t=>t>30?"var(--success-color, #43a047)":t>10?"var(--warning-color, #ffa600)":"var(--error-color, #db4437)")(i)}"></div></div>
            </div>
            ${r?q`<button class="btn" @click=${()=>this._reset(t,o)}>${this.t("reset")}</button>`:F}
          </div>`})}
      </div>
    `:F}_renderStats(){const t=this.hass?.locale?.language??this.hass?.language,e=this._sensor("total_cleaned_area"),s=this._sensor("total_cleaning_time"),i=this._sensor("cleaning_count"),o=this._sensor("first_cleaning_date"),r=[e&&{label:this.t("total_area"),value:`${Number(e.state).toLocaleString(t)} m²`},s&&{label:this.t("total_time"),value:`${Math.round(Number(s.state)/60).toLocaleString(t)} h`},i&&{label:this.t("total_count"),value:Number(i.state).toLocaleString(t)},o&&{label:this.t("first_clean"),value:new Date(o.state).toLocaleDateString(t)}].filter(Boolean);return r.length?q`
      <div class="row-label group">${this.t("statistics")}</div>
      <div class="stats">
        ${r.map(t=>q`<div class="stat"><div class="sub hint">${t.label}</div><div class="value">${t.value}</div></div>`)}
      </div>
    `:F}render(){return q`${this._renderConsumables()}${this._renderStats()}
      <dc-stats-chart .hass=${this.hass} .device=${this.device}></dc-stats-chart>`}};Oe.styles=ve,Oe=t([dt("dc-maintenance-section")],Oe);const je="Dreame Control",Ie=["mon","tue","wed","thu","fri","sat","sun"],Ue=t=>String(t).padStart(2,"0"),We=t=>{const e=t.triggers??t.trigger??[],s=t.conditions??t.condition??[],i=t.actions??t.action??[];if(1!==e.length)return;const o=e[0];if("time"!==(o.trigger??o.platform)||"string"!=typeof o.at||!/^\d{2}:\d{2}(:\d{2})?$/.test(o.at))return;const r={name:"",time:"10:00",days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",waitHours:2,notToday:!1};if(r.name=t.alias??"",r.time=o.at.slice(0,5),r.days=o.weekday?(Array.isArray(o.weekday)?o.weekday:[o.weekday]).map(t=>Ie.indexOf(t)):[0,1,2,3,4,5,6],r.days.includes(-1))return;for(const t of s)if("dc:away"===t.alias)r.presence="skip";else{if("dc:not_today"!==t.alias)return;r.notToday=!0}let a=!1;for(const t of i)if("dc:wait_away"===t.alias)r.presence="wait",r.waitHours=Number(String(t.timeout??"02").split(":")[0])||2;else if("dc:suction"===t.alias)r.suction=t.data?.option??null;else{if("dc:clean"!==t.alias)return;{a=!0;const e=t.action??t.service;if(r.repeats=t.data?.repeats??1,"dreame_control.vacuum_clean_segment"===e)r.mode="rooms",r.rooms=[].concat(t.data?.segments??[]);else if("dreame_control.vacuum_clean_zone"===e)r.mode="zone",r.zones=t.data?.zone??[];else if("vacuum.start"!==e)return}}return a?r:void 0},qe=async(t,e)=>{const s=new Set;for(const i of e.device_ids??[]){const e=await t.callWS({type:"search/related",item_type:"device",item_id:i});for(const t of e.automation??[])s.add(t)}const i=[];for(const e of s){const s=t.states[e];let o;try{o=(await t.callWS({type:"automation/config",entity_id:e})).config}catch{o=void 0}i.push({entityId:e,id:o?.id??s?.attributes.id,name:s?.attributes.friendly_name??o?.alias??e,enabled:"on"===s?.state,lastTriggered:s?.attributes.last_triggered??void 0,config:o,simple:o?We(o):void 0})}return i.sort((t,e)=>(t.simple?.time??"99").localeCompare(e.simple?.time??"99")||t.name.localeCompare(e.name))},Ze=async(t,e,s)=>{if(await t.callApi("POST",`config/automation/config/${e.id}`,e),!s)return;const{label:i,category:o}=await(async t=>{const e=await t.callWS({type:"config/label_registry/list"}),s=e.find(t=>t.name===je)?.label_id??(await t.callWS({type:"config/label_registry/create",name:je,icon:"mdi:robot-vacuum"})).label_id,i=await t.callWS({type:"config/category_registry/list",scope:"automation"}),o=i.find(t=>t.name===je)?.category_id??(await t.callWS({type:"config/category_registry/create",scope:"automation",name:je,icon:"mdi:robot-vacuum"})).category_id;return{label:s,category:o}})(t),r=await(async(t,e)=>{for(let s=0;s<20;s++){const s=Object.values(t.states).find(t=>t.entity_id.startsWith("automation.")&&t.attributes.id===e);if(s)return s.entity_id;await new Promise(t=>setTimeout(t,250))}})(t,String(e.id));r&&await t.callWS({type:"config/entity_registry/update",entity_id:r,labels:[i],categories:{automation:o}})},Be=t=>{const e=t?`/config/automation/edit/${t}`:"/config/automation/dashboard";history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))},Fe=[];let Ge=class extends me{constructor(){super(...arguments),this._zones=Fe,this._rooms=_e,this._busy=!1}willUpdate(){this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._reload())}async _reload(){try{this._items=await qe(this.hass,this.device)}catch(t){this._items=[],this._message={text:this.t("error_prefix",{error:St(t)}),error:!0}}}mapState(){const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:Fe,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:_e,hideRestrictions:!1}:{shapes:Fe,selected:_e,hideRestrictions:!1}}onMapTap(t){if("rooms"!==this._draft?.schedule.mode||!t.room)return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e}onShapeChange(t){this._zones=this._zones.map(e=>e.id===t.id?t:e)}onShapeDelete(t){this._zones=this._zones.filter(e=>e.id!==t.id)}_edit(t){this._message=void 0;const e=t?.simple?{...t.simple,days:[...t.simple.days]}:{name:"",time:"10:00",days:[0,1,2,3,4],mode:"all",rooms:[],zones:[],repeats:1,suction:null,presence:"any",waitHours:2,notToday:!1};this._draft={schedule:e,source:t},this._rooms=new Set(e.rooms),this._zones=e.zones.map(t=>({id:te(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_close(){this._draft=void 0,this._zones=Fe,this._rooms=_e}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}})}_toggleDay(t){const e=this._draft.schedule.days;this._patch({days:e.includes(t)?e.filter(e=>e!==t):[...e,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=5)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,ee(t+s,e-s,1500,"zone")]}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:St(t)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,e=this.device&&ft(this.device);if(!(t&&this.hass&&this.device&&e))return;const s={...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:[],zones:"zone"===t.schedule.mode?this._zones.map(ie):[]},i=t.source?.id??`dreame_control_${Date.now().toString(36)}`,o=((t,e,s,i)=>{const o={trigger:"time",at:`${t.time}:00`};t.days.length&&t.days.length<7&&(o.weekday=[...t.days].sort().map(t=>Ie[t]));const r=[];"skip"===t.presence&&r.push({alias:"dc:away",condition:"numeric_state",entity_id:"zone.home",below:1}),t.notToday&&e.history&&r.push({alias:"dc:not_today",condition:"template",value_template:`{{ states('${e.history}') in ['unknown', 'unavailable'] or as_local(as_datetime(states('${e.history}'))).date() != now().date() }}`});const a=[];"wait"===t.presence&&a.push({alias:"dc:wait_away",wait_template:"{{ states('zone.home') | int(0) == 0 }}",timeout:`${Ue(t.waitHours)}:00:00`,continue_on_timeout:!1}),t.suction&&e.suction&&a.push({alias:"dc:suction",action:"select.select_option",target:{entity_id:e.suction},data:{option:t.suction}});const n={entity_id:e.vacuum};return"rooms"===t.mode&&t.rooms.length?a.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_segment",target:n,data:{segments:t.rooms,repeats:t.repeats}}):"zone"===t.mode&&t.zones.length?a.push({alias:"dc:clean",action:"dreame_control.vacuum_clean_zone",target:n,data:{zone:t.zones,repeats:t.repeats}}):a.push({alias:"dc:clean",action:"vacuum.start",target:n}),{id:s,alias:t.name.trim()||i,description:je,triggers:[o],conditions:r,actions:a,mode:"single"}})(s,((t,e)=>({vacuum:e,suction:t.entities.select?.suction_level,history:t.entities.sensor?.cleaning_history}))(this.device,e),i,`${this.t("robot_name")} ${s.time}`);await this._act(()=>Ze(this.hass,o,!t.source),this.t("saved_automation"))&&(this._close(),await this._reload())}async _toggle(t){await this._act(()=>this.hass.callService("automation",t.enabled?"turn_off":"turn_on",{entity_id:t.entityId})),await this._reload()}async _delete(t){t.id&&confirm(this.t("delete_schedule_confirm"))&&(await this._act(()=>{return e=this.hass,s=t.id,e.callApi("DELETE",`config/automation/config/${s}`);var e,s}),await this._reload())}async _run(t){await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),this.t("schedule_started"))}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(e=>new Date(2024,0,1+e).toLocaleDateString(t,{weekday:"short"}))}_summary(t){const e=this._dayNames(),s=7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i="rooms"===t.mode?t.rooms.map(t=>this.model?.rooms.find(e=>e.id===t)?.name??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all");return[s,i,["skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):""].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const e=t.simple;return q`<div class="item">
      ${ye(t.enabled,()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${e?`${e.time} · `:""}${t.name}</div>
        <div class="sub">${e?this._summary(e):this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} @click=${()=>this._run(t)}>${It("M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z")}</button>
      ${e?q`<button class="icon-button" title=${this.t("edit")} @click=${()=>this._edit(t)}>${It("M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z")}</button>`:t.id?q`<button class="icon-button" title=${this.t("open_in_ha")} @click=${()=>Be(t.id)}>${It(Rt)}</button>`:F}
    </div>`}_renderList(){const t=this._items;return q`
      ${void 0===t?q`<div class="hint center">…</div>`:t.length?q`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:q`<div class="hint center">${this.t("no_schedule")}</div>`}
      <button class="btn outline" @click=${()=>this._edit()}>${It(Nt,18)} ${this.t("new_schedule")}</button>
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const e=t.schedule,s=this._dayNames(),i=this.entity("select","suction_level"),o=i?.attributes.options??[];return q`
      <div class="actions" style="align-items:center">
        <input type="time" .value=${e.time} @change=${t=>this._patch({time:t.target.value})} />
        <input
          type="text"
          style="flex:1;min-width:0"
          placeholder=${this.t("schedule_name")}
          .value=${e.name}
          @input=${t=>this._patch({name:t.target.value})}
        />
      </div>
      <div class="segmented">
        ${s.map((t,s)=>q`<button class=${e.days.includes(s)?"on":""} @click=${()=>this._toggleDay(s)}>${t}</button>`)}
      </div>
      ${ge(F,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],e.mode,t=>this._patch({mode:t}))}
      ${"rooms"===e.mode?q`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>`:F}
      ${"zone"===e.mode?q`<button class="btn outline" ?disabled=${this._zones.length>=5} @click=${this._addZone}>${It(Nt,18)} ${this.t("add_zone")}</button>`:F}
      ${"all"!==e.mode?be(It(Ot,18),this.t("passes"),e.repeats,t=>this._patch({repeats:t})):F}
      ${i&&o.length?ge(It(Lt,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...o.map(t=>({value:t,label:this.format(i,t)}))],e.suction,t=>this._patch({suction:t})):F}
      ${ge(F,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],e.presence,t=>this._patch({presence:t}))}
      ${"wait"===e.presence?q`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[1,2,3,4,6,8,12].map(t=>q`<option value=${t} ?selected=${e.waitHours===t}>${t} h</option>`)}
            </select>
          </label>`:F}
      <label class="check">${ye(e.notToday,()=>this._patch({notToday:!e.notToday}))} ${this.t("not_today")}</label>
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!e.days.length||"rooms"===e.mode&&!this._rooms.size||"zone"===e.mode&&!this._zones.length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?q`<div class="actions">
            <button class="btn" @click=${()=>Be(t.source.id)}>${It(Rt,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(()=>this._close())}>${It("M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",18)} ${this.t("delete")}</button>
          </div>`:F}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `}render(){return q`
      ${this._draft?this._renderEditor(this._draft):this._renderList()}
      ${this._message?.text?q`<div class="message ${this._message.error?"error":""}">${this._message.text}</div>`:F}
    `}};Ge.styles=ve,t([mt()],Ge.prototype,"_items",void 0),t([mt()],Ge.prototype,"_draft",void 0),t([mt()],Ge.prototype,"_zones",void 0),t([mt()],Ge.prototype,"_rooms",void 0),t([mt()],Ge.prototype,"_message",void 0),t([mt()],Ge.prototype,"_busy",void 0),Ge=t([dt("dc-schedules-section")],Ge);let Je=class extends ct{constructor(){super(...arguments),this._details=!1,this._busy=!1}_t(t,e){return zt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this.hass&&this.device&&this.hass.callWS({type:`${gt}/migration/plan`,entry_id:this.device.entry_id}).then(t=>this._plan=t).catch(()=>this._plan={available:!1})}async _run(){if(this.hass&&this.device&&confirm(this._t("migration_confirm"))){this._busy=!0,this._message=void 0;try{const t=await this.hass.callWS({type:`${gt}/migration/run`,entry_id:this.device.entry_id});this._message={text:this._t("migration_done",{count:t.renamed,failed:t.failed.length})},this._plan={available:!1}}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}}}render(){const t=this._plan;if(this._message)return q`<div class="message ${this._message.error?"error":""}">${this._message.text}</div>`;if(!t?.available)return F;const e=t.renames??[];return q`
      <div class="row-label group">${this._t("migration_title")}</div>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">${this._t("migration_text",{source:t.source_title??"Dreame Vacuum",count:e.length})}</div>
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${()=>this._details=!this._details}>
          ${this._t(this._details?"migration_hide":"migration_show")}
        </button>
        ${this._details?q`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${e.map(t=>q`<div>${t.from} → <b>${t.to}</b></div>`)}
            </div>`:F}
        <button class="btn primary" style="margin-top:8px" ?disabled=${this._busy||!e.length} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `}};Je.styles=ve,t([ut({attribute:!1})],Je.prototype,"hass",void 0),t([ut({attribute:!1})],Je.prototype,"device",void 0),t([mt()],Je.prototype,"_plan",void 0),t([mt()],Je.prototype,"_details",void 0),t([mt()],Je.prototype,"_busy",void 0),t([mt()],Je.prototype,"_message",void 0),Je=t([dt("dc-migration-card")],Je);const Ke="dreame-control-backup",Ye=t=>{const e=t.map(t=>t[0]),s=t.map(t=>t[1]);return[Math.min(...e),Math.min(...s),Math.max(...e),Math.max(...s)]};let Xe=class extends ct{constructor(){super(...arguments),this._busy=!1}_t(t,e){return zt(this.hass,t,e)}async _export(){if(this.hass&&this.device){this._busy=!0;try{const t=this.model,e=(await qe(this.hass,this.device)).filter(t=>t.simple&&t.config).map(t=>t.config),s={format:Ke,version:1,created:(new Date).toISOString(),device:this.device.name,restrictions:t?{walls:t.walls.map(t=>t.slice(0,4)),zones:t.noGo.map(Ye),no_mops:t.noMop.map(Ye)}:null,history:await At(this.hass,this.device.entry_id),automations:e},i=new Blob([JSON.stringify(s,null,2)],{type:"application/json"}),o=document.createElement("a");o.href=URL.createObjectURL(i),o.download=`dreame-control-${this.device.name.replace(/\W+/g,"-").toLowerCase()}-${s.created.slice(0,10)}.json`,o.click(),URL.revokeObjectURL(o.href),this._message={text:this._t("export_done",{count:e.length})}}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}}}async _pick(t){const e=t.target.files?.[0];if(e)try{const t=JSON.parse(await e.text());if(t.format!==Ke)throw new Error(this._t("import_invalid"));this._pending=t,this._message=void 0}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}}async _restore(t){const e=this._pending;if(e&&this.hass&&this.device&&confirm(this._t("restrictions"===t?"import_zones_confirm":"import_automations_confirm"))){this._busy=!0;try{if("restrictions"===t&&e.restrictions&&await kt(this.hass,this.device.entry_id,e.restrictions),"automations"===t)for(const t of e.automations)await Ze(this.hass,t,!0);this._message={text:this._t("import_done")}}catch(t){this._message={text:this._t("error_prefix",{error:St(t)}),error:!0}}finally{this._busy=!1}}}render(){const t=this._pending;return q`
      <div class="row-label group">${this._t("backup_title")}</div>
      <div class="hint">${this._t("backup_hint")}</div>
      <div class="actions">
        <button class="btn" ?disabled=${this._busy} @click=${this._export}>${this._t("export")}</button>
        <label class="btn">${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick} /></label>
      </div>
      ${t?q`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
            <div class="sub">${this._t("import_summary",{date:new Date(t.created).toLocaleString(),device:t.device})}</div>
            <div class="actions">
              ${t.restrictions?q`<button class="btn" ?disabled=${this._busy} @click=${()=>this._restore("restrictions")}>
                    ${this._t("import_zones",{count:t.restrictions.zones.length+t.restrictions.no_mops.length+t.restrictions.walls.length})}
                  </button>`:F}
              ${t.automations.length?q`<button class="btn" ?disabled=${this._busy} @click=${()=>this._restore("automations")}>
                    ${this._t("import_automations",{count:t.automations.length})}
                  </button>`:F}
            </div>
          </div>`:F}
      ${this._message?q`<div class="message ${this._message.error?"error":""}">${this._message.text}</div>`:F}
    `}};Xe.styles=ve,t([ut({attribute:!1})],Xe.prototype,"hass",void 0),t([ut({attribute:!1})],Xe.prototype,"device",void 0),t([ut({attribute:!1})],Xe.prototype,"model",void 0),t([mt()],Xe.prototype,"_pending",void 0),t([mt()],Xe.prototype,"_busy",void 0),t([mt()],Xe.prototype,"_message",void 0),Xe=t([dt("dc-backup-card")],Xe);let Qe=class extends ct{_t(t,e){return zt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this.hass&&this.device&&this.hass.callWS({type:`${gt}/settings/get`,entry_id:this.device.entry_id}).then(t=>this._data=t).catch(t=>this._error=St(t))}async _set(t){if(!this._data||!this.hass||!this.device)return;const e={...this._data.settings,...t};this._data={...this._data,settings:e};try{await this.hass.callWS({type:`${gt}/settings/set`,entry_id:this.device.entry_id,settings:e}),this._error=void 0}catch(t){this._error=St(t)}}_toggleTarget(t){const e=this._data.settings.notify_targets;this._set({notify_targets:e.includes(t)?e.filter(e=>e!==t):[...e,t]})}_friendly(t){return this.hass?.states[t]?.attributes.friendly_name??t}render(){const t=this._data;if(!t)return this._error?q`<div class="message error">${this._error}</div>`:F;const e=t.settings,s=(t,s)=>q`<div class="item"><div class="grow title">${this._t(s)}</div>${ye(e[t],()=>this._set({[t]:!e[t]}))}</div>`;return q`
      <div class="row-label group">${this._t("notifications_title")}</div>
      ${t.notify_services.length?q`<div class="hint">${this._t("notify_targets")}</div>
            <div class="list">
              ${t.notify_services.map(t=>q`<div class="item">
                  <div class="grow title">${t.replace(/^mobile_app_/,"").replace(/_/g," ")}</div>
                  ${ye(e.notify_targets.includes(t),()=>this._toggleTarget(t))}
                </div>`)}
            </div>`:q`<div class="hint">${this._t("notify_none")}</div>`}
      ${e.notify_targets.length?q`<div class="list">
            ${s("notify_finished","notify_finished")} ${s("notify_error","notify_error")}
            ${s("notify_consumable","notify_consumable")}
          </div>`:F}
      <div class="item">
        <div class="grow title">${this._t("todo_list")}</div>
        <select @change=${t=>this._set({todo_entity:t.target.value||null})}>
          <option value="" ?selected=${!e.todo_entity}>${this._t("todo_none")}</option>
          ${t.todo_entities.map(t=>q`<option value=${t} ?selected=${e.todo_entity===t}>${this._friendly(t)}</option>`)}
        </select>
      </div>
      <div class="item">
        <div class="grow title">${this._t("wear_threshold")}</div>
        <select @change=${t=>this._set({consumable_threshold:Number(t.target.value)})}>
          ${[5,10,15,20,30].map(t=>q`<option value=${t} ?selected=${e.consumable_threshold===t}>${t} %</option>`)}
        </select>
      </div>
      ${this._error?q`<div class="message error">${this._error}</div>`:F}

      <div class="row-label group">${this._t("assist_title")}</div>
      <div class="hint">${this._t("assist_hint")}</div>
    `}};Qe.styles=ve,t([ut({attribute:!1})],Qe.prototype,"hass",void 0),t([ut({attribute:!1})],Qe.prototype,"device",void 0),t([mt()],Qe.prototype,"_data",void 0),t([mt()],Qe.prototype,"_error",void 0),Qe=t([dt("dc-notifications-card")],Qe);const ts=[{title:"group_dnd",match:/^dnd/},{title:"group_station",match:/(auto_empty|dust_collect|self_clean|drying|auto_water|auto_add_detergent|auto_mount|station|washing|drainage|hot_water|wash)/},{title:"group_carpet",match:/carpet/},{title:"group_cleaning",match:/(suction|water_volume|cleaning_mode|cleaning_route|mop|wetness|resume_cleaning|cleangenius|tight_mopping|cleaning_times|side_reach|intensive|edge|collision|obstacle|pet|stain)/},{title:"group_sound",match:/(volume|voice|sound|audio)/},{title:"group_map",match:/(multi_floor|map_rotation|mapping|map_)/},{title:"group_security",match:/(child_lock|camera|light|led)/},{title:"group_other",match:/./}],es=/^(room_\d+_|selected_map$|reset_|clear_warning$|customized_cleaning$|cleaning_sequence$|start_mapping$|start_fast_mapping$|shortcut_\d+$)/,ss=["switch","select","number","time","button"],is=/(mapping|reset)/;let os=class extends me{render(){const t=this.hass,e=this.device;if(!t||!e)return F;const s=new Map;for(const i of ss)for(const[o,r]of Object.entries(e.entities[i]??{})){if(es.test(o)||!$e(t.states[r]))continue;const e=ts.find(t=>t.match.test(o)).title;s.has(e)||s.set(e,[]),s.get(e).push({key:o,id:r})}return q`
      <dc-migration-card .hass=${t} .device=${e}></dc-migration-card>
      ${ts.filter(t=>s.has(t.title)).map(i=>q`
          <div class="row-label group">${this.t(i.title)}</div>
          <div class="list">
            ${s.get(i.title).map(({key:s,id:i})=>{const o=t.states[i];return we(t,o,fe(o,e.name),is.test(s)?t=>this.t("confirm_action",{action:t}):void 0)})}
          </div>
        `)}
      <dc-notifications-card .hass=${t} .device=${e}></dc-notifications-card>
      <dc-backup-card .hass=${t} .device=${e} .model=${this.model}></dc-backup-card>
    `}};os.styles=ve,os=t([dt("dc-settings-section")],os);const rs=[{id:"clean",label:"section_clean",icon:"M19.36,2.72L20.78,4.14L15.06,9.85C16.13,11.39 16.28,13.24 15.38,14.44L9.06,8.12C10.26,7.22 12.11,7.37 13.65,8.44L19.36,2.72M5.93,17.57C3.92,15.56 2.69,13.16 2.35,10.92L7.23,8.83L14.67,16.27L12.58,21.15C10.34,20.81 7.94,19.58 5.93,17.57Z",tag:"dc-clean-section"},{id:"edit",label:"section_edit",icon:Pt,tag:"dc-editor-section"},{id:"schedules",label:"section_schedules",icon:"M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z",tag:"dc-schedules-section"},{id:"settings",label:"section_settings",icon:"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",tag:"dc-settings-section"},{id:"maintenance",label:"section_maintenance",icon:"M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z",tag:"dc-maintenance-section"},{id:"history",label:"section_history",icon:Et,tag:"dc-history-section"}];let as=class extends ct{constructor(){super(...arguments),this.variant="full",this._error=!1,this._section="clean",this._themeKey=""}_t(t,e){return zt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}willUpdate(t){if((t.has("device")||t.has("hass")&&!this._subscribedTo)&&this._subscribe(),t.has("hass")&&this.hass){const t=`${this.hass.themes?.darkMode}:${this.hass.themes?.theme}`;t!==this._themeKey&&(this._themeKey=t,this._palette=((t,e)=>{const s=getComputedStyle(t),i=he(s,"--primary-text-color",e?"#e1e1e1":"#212121"),o=e?.42:.32;return{wall:pe(i,.8),floor:pe(he(s,"--secondary-text-color","#727272"),.16),carpet:pe(i,.18),rooms:le.map((t,e)=>pe(he(s,t,ce[e]),o)),selected:pe(he(s,"--primary-color","#03a9f4"),.72),primary:he(s,"--primary-color","#03a9f4"),error:he(s,"--error-color","#db4437"),info:he(s,"--info-color","#039be5"),path:pe(i,.55),text:i,background:he(s,"--card-background-color",e?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}updated(){this._map!==this._mapView&&(this._mapView=this._map)}_subscribe(){var t,e,s,i;this.hass&&this.device&&this.isConnected&&(this._subscribedTo!==this.device.entry_id&&(this._unsubscribe(),this._subscribedTo=this.device.entry_id,this._model=void 0,this._error=!1,this._unsub=(t=this.hass,e=this.device.entry_id,s=0,i=t=>{this._model=new qt(t.map,{...t.names,...$t(this._vacuum)},"docked"===this._vacuum?.state)},t.connection.subscribeMessage(i,{type:`${gt}/map/subscribe`,entry_id:e,map_index:s})),this._unsub.catch(()=>{this._error=!0,this._subscribedTo=void 0})))}_unsubscribe(){const t=this._unsub;this._unsub=void 0,this._subscribedTo=void 0,t?.then(t=>t()).catch(()=>{})}get _vacuum(){const t=this.device&&ft(this.device);return t?this.hass?.states[t]:void 0}_renderObstacle(t){const e=this.device?.entities.camera??{},s=e.map_map??Object.entries(e).find(([t])=>!t.includes("data"))?.[1],i=s?this.hass?.states[s]?.attributes.access_token:void 0,o=s&&i&&t.hasPicture?`/api/dreame_control/camera_map_obstacle_proxy/${s}?token=${i}&index=${t.key}`:void 0;return q`<div class="popup">
      <div class="popup-head">
        <b>${r=this.hass,a=t.type,zt(r,re[a]??"obs_other")}</b>
        <button class="banner-close" @click=${()=>this._obstacle=void 0}>${It(Ht,16)}</button>
      </div>
      ${o?q`<img src=${o} alt="" />`:q`<div class="chip">${this._t("no_photo")}</div>`}
    </div>`;var r,a}_renderStatus(t){const e=t.attributes,s=e.battery_level??e.battery,i=this.hass?.formatEntityState?.(t)??t.state;return q`
      <div class="status">
        <span class="chip state">${i}</span>
        ${null!=s?q`<span class="chip">${It("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${s} %</span>`:F}
        ${e.cleaned_area?q`<span class="chip">${It("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${e.cleaned_area} m²</span>`:F}
        ${e.cleaning_time?q`<span class="chip">${It("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${e.cleaning_time} min</span>`:F}
      </div>
    `}get _showOrder(){const t=this.device?.entities.switch?.cleaning_sequence;return!!t&&"on"===this.hass?.states[t]?.state}get _sections(){const t=this.tabs?.length?rs.filter(t=>this.tabs.includes(t.id)):rs;return t.length?t:rs}_renderCompact(t){const e=this.hass,s="cleaning"===t.state;return q`<div class="compact">
      <button class="cbtn main" @click=${()=>xt(e,s?"pause":"start",t.entity_id)}>
        ${It(s?Dt:Tt)} ${this._t(s?"pause":"paused"===t.state?"resume":"start")}
      </button>
      <button class="cbtn" title=${this._t("stop")} @click=${()=>xt(e,"stop",t.entity_id)}>${It(jt)}</button>
      <button class="cbtn" title=${this._t("dock")} @click=${()=>xt(e,"return_to_base",t.entity_id)}>${It(Vt)}</button>
    </div>`}_renderSection(){const t=this._sections;t.some(t=>t.id===this._section)||(this._section=t[0].id);const{tag:e}=t.find(t=>t.id===this._section);if(this._sectionCache?.tag!==e){const t=document.createElement(e);t.classList.add("section"),this._sectionCache={tag:e,el:t}}const s=this._sectionCache.el;return s.hass=this.hass,s.device=this.device,s.model=this._model,s.mapView=this._mapView,s}render(){if(!this.device)return q`<div class="message">${this._t("no_device")}</div>`;const t=this._vacuum,e=this._sectionEl?.mapState()??ue,s=e.override?.model??this._model;return q`
      <div class="layout" @map-state-changed=${()=>this.requestUpdate()}>
        <div class="map-area">
          ${s&&!s.empty?q`<dc-map-view
                .model=${s}
                .palette=${this._palette}
                .selected=${e.selected}
                .shapes=${e.shapes}
                .hideRestrictions=${e.hideRestrictions}
                .showOrder=${this._showOrder}
                @map-tap=${t=>this._sectionEl?.onMapTap(t.detail)}
                @shape-change=${t=>this._sectionEl?.onShapeChange(t.detail)}
                @shape-delete=${t=>this._sectionEl?.onShapeDelete(t.detail)}
                @obstacle-tap=${t=>this._obstacle=t.detail}
              ></dc-map-view>`:q`<div class="message">${this._error?this._t("map_error"):s?this._t("empty_map"):this._t("loading_map")}</div>`}
          ${e.override?q`<div class="banner">
                <span>${e.override.label}</span>
                <button class="banner-close" @click=${()=>this._sectionEl?.onOverrideClose()}>${It(Ht,18)} ${this._t("back_to_live")}</button>
              </div>`:t?q`<div class="top">
                  ${this._renderStatus(t)}
                  <dc-error-banner .hass=${this.hass} .device=${this.device}></dc-error-banner>
                  <dc-temp-map-banner .hass=${this.hass} .device=${this.device}></dc-temp-map-banner>
                </div>`:F}
          ${this._obstacle?this._renderObstacle(this._obstacle):F}
          <button class="fab" title=${this._t("reset_view")} @click=${()=>this._map?.resetView()}>${It("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>
        </div>
        ${"map"===this.variant?F:"compact"===this.variant?t?this._renderCompact(t):F:q`<div class="controls">
          ${this._sections.length>1?q`<nav class="tabs">
            ${this._sections.map(t=>q`<button class=${this._section===t.id?"on":""} @click=${()=>this._section=t.id}>
                ${It(t.icon,18)}<span>${this._t(t.label)}</span>
              </button>`)}
          </nav>`:F}
          ${t?this._renderSection():F}
        </div>`}
      </div>
    `}};as.styles=a`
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
      background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }
    .chip.state {
      font-weight: 500;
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
      background: color-mix(in srgb, var(--card-background-color, #fff) 90%, transparent);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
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
    .fab {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      cursor: pointer;
    }
    .controls {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 16px 16px;
      border-top: 1px solid var(--divider-color);
      max-height: 55%;
      overflow-y: auto;
      box-sizing: border-box;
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
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
    }
    .cbtn.main {
      flex: 1;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .tabs {
      display: flex;
      gap: 4px;
      border-bottom: 1px solid var(--divider-color);
      margin: 0 -16px;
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
      .controls {
        width: 400px;
        max-height: none;
        flex-shrink: 0;
        border-top: none;
        border-left: 1px solid var(--divider-color);
      }
    }
  `,t([ut({attribute:!1})],as.prototype,"hass",void 0),t([ut({attribute:!1})],as.prototype,"device",void 0),t([ut({attribute:!1})],as.prototype,"tabs",void 0),t([ut()],as.prototype,"variant",void 0),t([mt()],as.prototype,"_model",void 0),t([mt()],as.prototype,"_error",void 0),t([mt()],as.prototype,"_palette",void 0),t([mt()],as.prototype,"_section",void 0),t([mt()],as.prototype,"_mapView",void 0),t([mt()],as.prototype,"_obstacle",void 0),t([vt("dc-map-view")],as.prototype,"_map",void 0),t([vt(".section")],as.prototype,"_sectionEl",void 0),as=t([dt("dc-vacuum-view")],as);let ns=class extends ct{constructor(){super(...arguments),this._devices=[],this._loaded=!1,this._labels=t=>({entry_id:this._t("editor_device"),variant:this._t("editor_variant"),tabs:this._t("editor_tabs"),height:this._t("editor_height")}[t.name]??t.name),this._helpers=t=>({tabs:this._t("editor_tabs_help"),height:this._t("editor_height_help")}[t.name])}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,bt(this.hass).then(t=>this._devices=t).catch(()=>{}))}setConfig(t){this._config=t}_t(t){return zt(this.hass,t)}_schema(){return[...this._devices.length>1?[{name:"entry_id",selector:{select:{mode:"dropdown",options:this._devices.map(t=>({value:t.entry_id,label:t.name}))}}}]:[],{name:"variant",selector:{select:{mode:"list",options:[{value:"full",label:this._t("variant_full")},{value:"compact",label:this._t("variant_compact")},{value:"map",label:this._t("variant_map")}]}}},..."full"===(this._config?.variant??"full")?[{name:"tabs",selector:{select:{multiple:!0,mode:"list",options:rs.map(t=>({value:t.id,label:this._t(t.label)}))}}}]:[],{name:"height",selector:{text:{}}}]}_changed(t){const e={...t.detail.value};for(const t of["entry_id","height"])e[t]||delete e[t];e.tabs?.length&&"full"===e.variant||delete e.tabs,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){return this.hass&&this._config?q`<ha-form
      .hass=${this.hass}
      .data=${{variant:"full",...this._config}}
      .schema=${this._schema()}
      .computeLabel=${this._labels}
      .computeHelper=${this._helpers}
      @value-changed=${this._changed}
    ></ha-form>`:F}};t([ut({attribute:!1})],ns.prototype,"hass",void 0),t([mt()],ns.prototype,"_config",void 0),t([mt()],ns.prototype,"_devices",void 0),ns=t([dt("dreame-control-card-editor")],ns);const ls={full:"640px",map:"360px",compact:"420px"};let cs=class extends ct{setConfig(t){if(!t)throw new Error("Invalid configuration");if(t.variant&&!["full","map","compact"].includes(t.variant))throw new Error("variant must be full, map or compact");this._config=t}static getStubConfig(){return{variant:"full"}}static getConfigElement(){return document.createElement("dreame-control-card-editor")}getCardSize(){return"map"===this._config?.variant?5:8}getGridOptions(){const t=this._config?.variant??"full";return"full"===t?{columns:12,rows:8,min_columns:6,min_rows:5}:{columns:6,rows:"map"===t?4:5,min_columns:3,min_rows:3}}willUpdate(){this.hass&&!this._devices&&(this._devices=[],bt(this.hass).then(t=>this._devices=t).catch(()=>this._devices=[]))}render(){const t=this._config,e=this._devices??[],s=e.find(e=>e.entry_id===t?.entry_id)??e[0],i=t?.variant??"full";return q`
      <ha-card style="height:${t?.height||ls[i]}">
        <dc-vacuum-view .hass=${this.hass} .device=${s} .variant=${i} .tabs=${t?.tabs}></dc-vacuum-view>
      </ha-card>
    `}};cs.styles=a`
    ha-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    dc-vacuum-view {
      flex: 1;
    }
  `,t([ut({attribute:!1})],cs.prototype,"hass",void 0),t([mt()],cs.prototype,"_config",void 0),t([mt()],cs.prototype,"_devices",void 0),cs=t([dt("dreame-control-card")],cs);const hs="dreame_control.panel.device";let ds=class extends ct{constructor(){super(...arguments),this.narrow=!1}willUpdate(){this.hass&&!this._devices&&this._load()}async _load(){this._devices=[];try{this._devices=await bt(this.hass)}catch{this._devices=[]}const t=localStorage.getItem(hs);this._current=this._devices.find(e=>e.entry_id===t)?.entry_id??this._devices[0]?.entry_id}_select(t){this._current=t.target.value,localStorage.setItem(hs,this._current)}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._current);return q`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${e?.name??zt(this.hass,"title")}</div>
        ${t.length>1?q`<select aria-label=${zt(this.hass,"device")} @change=${this._select}>
              ${t.map(t=>q`<option value=${t.entry_id} ?selected=${t.entry_id===this._current}>${t.name}</option>`)}
            </select>`:F}
      </div>
      <div class="content">
        ${this._devices?q`<dc-vacuum-view .hass=${this.hass} .device=${e}></dc-vacuum-view>`:F}
      </div>
    `}};ds.styles=a`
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
    .content {
      flex: 1;
      min-height: 0;
      display: flex;
      justify-content: center;
      box-sizing: border-box;
    }
    dc-vacuum-view {
      flex: 1;
      max-width: 1100px;
      background: var(--card-background-color);
    }
    :host(:not([narrow])) .content {
      padding: 16px;
    }
    :host(:not([narrow])) dc-vacuum-view {
      border-radius: var(--ha-card-border-radius, 12px);
      overflow: hidden;
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.12));
    }
  `,t([ut({attribute:!1})],ds.prototype,"hass",void 0),t([ut({type:Boolean,reflect:!0})],ds.prototype,"narrow",void 0),t([mt()],ds.prototype,"_devices",void 0),t([mt()],ds.prototype,"_current",void 0),ds=t([dt("dreame-control-panel")],ds),(()=>{const t=window;t.customCards??=[],t.customCards.some(t=>"dreame-control-card"===t.type)||t.customCards.push({type:"dreame-control-card",name:zt(void 0,"card_name"),description:zt(void 0,"card_description"),preview:!1})})();
