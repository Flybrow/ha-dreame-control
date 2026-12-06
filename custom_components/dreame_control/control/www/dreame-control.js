function t(t,e,s,i){var o,r=arguments.length,n=r<3?e:null===i?i=Object.getOwnPropertyDescriptor(e,s):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)n=Reflect.decorate(t,e,s,i);else for(var a=t.length-1;a>=0;a--)(o=t[a])&&(n=(r<3?o(n):r>3?o(e,s,n):o(e,s))||n);return r>3&&n&&Object.defineProperty(e,s,n),n}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,s=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),o=new WeakMap;let r=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(s&&void 0===t){const s=void 0!==e&&1===e.length;s&&(t=o.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&o.set(e,t))}return t}toString(){return this.cssText}};const n=(t,...e)=>{const s=1===t.length?t[0]:e.reduce((e,s,i)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[i+1],t[0]);return new r(s,t,i)},a=s?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return(t=>new r("string"==typeof t?t:t+"",void 0,i))(e)})(t):t,{is:c,defineProperty:l,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,_=globalThis,m=_.trustedTypes,f=m?m.emptyScript:"",v=_.reactiveElementPolyfillSupport,g=(t,e)=>t,y={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=null!==t;break;case Number:s=null===t?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(t){s=null}}return s}},$=(t,e)=>!c(t,e),b={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:$};Symbol.metadata??=Symbol("metadata"),_.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=b){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const s=Symbol(),i=this.getPropertyDescriptor(t,s,e);void 0!==i&&l(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){const{get:i,set:o}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:i,set(e){const r=i?.call(this);o?.call(this,e),this.requestUpdate(t,r,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??b}static _$Ei(){if(this.hasOwnProperty(g("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(g("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(g("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const s of e)this.createProperty(s,t[s])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const s=this._$Eu(t,e);void 0!==s&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const s=new Set(t.flat(1/0).reverse());for(const t of s)e.unshift(a(t))}else void 0!==t&&e.push(a(t));return e}static _$Eu(t,e){const s=e.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,i)=>{if(s)t.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const s of i){const i=document.createElement("style"),o=e.litNonce;void 0!==o&&i.setAttribute("nonce",o),i.textContent=s.cssText,t.appendChild(i)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){const s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(void 0!==i&&!0===s.reflect){const o=(void 0!==s.converter?.toAttribute?s.converter:y).toAttribute(e,s.type);this._$Em=t,null==o?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,e){const s=this.constructor,i=s._$Eh.get(t);if(void 0!==i&&this._$Em!==i){const t=s.getPropertyOptions(i),o="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:y;this._$Em=i;const r=o.fromAttribute(e,t.type);this[i]=r??this._$Ej?.get(i)??r,this._$Em=null}}requestUpdate(t,e,s,i=!1,o){if(void 0!==t){const r=this.constructor;if(!1===i&&(o=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??$)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:o},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==o||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),!0===i&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,s]of t){const{wrapped:t}=s,i=this[e];!0!==t||this._$AL.has(e)||void 0===i||this.C(e,void 0,s,i)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[g("elementProperties")]=new Map,x[g("finalized")]=new Map,v?.({ReactiveElement:x}),(_.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,A=t=>t,S=w.trustedTypes,C=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,k="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,M="?"+E,H=`<${M}>`,P=document,O=()=>P.createComment(""),U=t=>null===t||"object"!=typeof t&&"function"!=typeof t,V=Array.isArray,T="[ \t\n\f\r]",z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,N=/-->/g,R=/>/g,D=RegExp(`>|${T}(?:([^\\s"'>=/]+)(${T}*=${T}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),j=/'/g,I=/"/g,L=/^(?:script|style|textarea|title)$/i,B=t=>(e,...s)=>({_$litType$:t,strings:e,values:s}),W=B(1),Z=B(2),q=Symbol.for("lit-noChange"),K=Symbol.for("lit-nothing"),G=new WeakMap,F=P.createTreeWalker(P,129);function J(t,e){if(!V(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==C?C.createHTML(e):e}const Y=(t,e)=>{const s=t.length-1,i=[];let o,r=2===e?"<svg>":3===e?"<math>":"",n=z;for(let e=0;e<s;e++){const s=t[e];let a,c,l=-1,h=0;for(;h<s.length&&(n.lastIndex=h,c=n.exec(s),null!==c);)h=n.lastIndex,n===z?"!--"===c[1]?n=N:void 0!==c[1]?n=R:void 0!==c[2]?(L.test(c[2])&&(o=RegExp("</"+c[2],"g")),n=D):void 0!==c[3]&&(n=D):n===D?">"===c[0]?(n=o??z,l=-1):void 0===c[1]?l=-2:(l=n.lastIndex-c[2].length,a=c[1],n=void 0===c[3]?D:'"'===c[3]?I:j):n===I||n===j?n=D:n===N||n===R?n=z:(n=D,o=void 0);const d=n===D&&t[e+1].startsWith("/>")?" ":"";r+=n===z?s+H:l>=0?(i.push(a),s.slice(0,l)+k+s.slice(l)+E+d):s+E+(-2===l?e:d)}return[J(t,r+(t[s]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),i]};class X{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let o=0,r=0;const n=t.length-1,a=this.parts,[c,l]=Y(t,e);if(this.el=X.createElement(c,s),F.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(i=F.nextNode())&&a.length<n;){if(1===i.nodeType){if(i.hasAttributes())for(const t of i.getAttributeNames())if(t.endsWith(k)){const e=l[r++],s=i.getAttribute(t).split(E),n=/([.?@])?(.*)/.exec(e);a.push({type:1,index:o,name:n[2],strings:s,ctor:"."===n[1]?it:"?"===n[1]?ot:"@"===n[1]?rt:st}),i.removeAttribute(t)}else t.startsWith(E)&&(a.push({type:6,index:o}),i.removeAttribute(t));if(L.test(i.tagName)){const t=i.textContent.split(E),e=t.length-1;if(e>0){i.textContent=S?S.emptyScript:"";for(let s=0;s<e;s++)i.append(t[s],O()),F.nextNode(),a.push({type:2,index:++o});i.append(t[e],O())}}}else if(8===i.nodeType)if(i.data===M)a.push({type:2,index:o});else{let t=-1;for(;-1!==(t=i.data.indexOf(E,t+1));)a.push({type:7,index:o}),t+=E.length-1}o++}}static createElement(t,e){const s=P.createElement("template");return s.innerHTML=t,s}}function Q(t,e,s=t,i){if(e===q)return e;let o=void 0!==i?s._$Co?.[i]:s._$Cl;const r=U(e)?void 0:e._$litDirective$;return o?.constructor!==r&&(o?._$AO?.(!1),void 0===r?o=void 0:(o=new r(t),o._$AT(t,s,i)),void 0!==i?(s._$Co??=[])[i]=o:s._$Cl=o),void 0!==o&&(e=Q(t,o._$AS(t,e.values),o,i)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??P).importNode(e,!0);F.currentNode=i;let o=F.nextNode(),r=0,n=0,a=s[0];for(;void 0!==a;){if(r===a.index){let e;2===a.type?e=new et(o,o.nextSibling,this,t):1===a.type?e=new a.ctor(o,a.name,a.strings,this,t):6===a.type&&(e=new nt(o,this,t)),this._$AV.push(e),a=s[++n]}r!==a?.index&&(o=F.nextNode(),r++)}return F.currentNode=P,i}p(t){let e=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=K,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),U(t)?t===K||null==t||""===t?(this._$AH!==K&&this._$AR(),this._$AH=K):t!==this._$AH&&t!==q&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>V(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==K&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(P.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,i="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=X.createElement(J(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{const t=new tt(i,this),s=t.u(this.options);t.p(e),this.T(s),this._$AH=t}}_$AC(t){let e=G.get(t.strings);return void 0===e&&G.set(t.strings,e=new X(t)),e}k(t){V(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,i=0;for(const o of t)i===e.length?e.push(s=new et(this.O(O()),this.O(O()),this,this.options)):s=e[i],s._$AI(o),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=A(t).nextSibling;A(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class st{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,o){this.type=1,this._$AH=K,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=o,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=K}_$AI(t,e=this,s,i){const o=this.strings;let r=!1;if(void 0===o)t=Q(this,t,e,0),r=!U(t)||t!==this._$AH&&t!==q,r&&(this._$AH=t);else{const i=t;let n,a;for(t=o[0],n=0;n<o.length-1;n++)a=Q(this,i[s+n],e,n),a===q&&(a=this._$AH[n]),r||=!U(a)||a!==this._$AH[n],a===K?t=K:t!==K&&(t+=(a??"")+o[n+1]),this._$AH[n]=a}r&&!i&&this.j(t)}j(t){t===K?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class it extends st{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===K?void 0:t}}class ot extends st{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==K)}}class rt extends st{constructor(t,e,s,i,o){super(t,e,s,i,o),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??K)===q)return;const s=this._$AH,i=t===K&&s!==K||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==K&&(s===K||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class nt{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const at=w.litHtmlPolyfillSupport;at?.(X,et),(w.litHtmlVersions??=[]).push("3.3.3");const ct=globalThis;class lt extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,s)=>{const i=s?.renderBefore??e;let o=i._$litPart$;if(void 0===o){const t=s?.renderBefore??null;i._$litPart$=o=new et(e.insertBefore(O(),t),t,void 0,s??{})}return o._$AI(t),o})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}}lt._$litElement$=!0,lt.finalized=!0,ct.litElementHydrateSupport?.({LitElement:lt});const ht=ct.litElementPolyfillSupport;ht?.({LitElement:lt}),(ct.litElementVersions??=[]).push("4.2.2");const dt=t=>(e,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},pt={attribute:!0,type:String,converter:y,reflect:!1,hasChanged:$},ut=(t=pt,e,s)=>{const{kind:i,metadata:o}=s;let r=globalThis.litPropertyMetadata.get(o);if(void 0===r&&globalThis.litPropertyMetadata.set(o,r=new Map),"setter"===i&&((t=Object.create(t)).wrapped=!0),r.set(s.name,t),"accessor"===i){const{name:i}=s;return{set(s){const o=e.get.call(this);e.set.call(this,s),this.requestUpdate(i,o,t,!0,s)},init(e){return void 0!==e&&this.C(i,void 0,t,e),e}}}if("setter"===i){const{name:i}=s;return function(s){const o=this[i];e.call(this,s),this.requestUpdate(i,o,t,!0,s)}}throw Error("Unsupported decorator location: "+i)};function _t(t){return(e,s)=>"object"==typeof s?ut(t,e,s):((t,e,s)=>{const i=e.hasOwnProperty(s);return e.constructor.createProperty(s,t),i?Object.getOwnPropertyDescriptor(e,s):void 0})(t,e,s)}function mt(t){return _t({...t,state:!0,attribute:!1})}function ft(t,e){return(e,s,i)=>((t,e,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,s),s))(e,s,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const vt="dreame_control",gt=t=>t.callWS({type:`${vt}/devices`}),yt=(t,e,s,i=!1)=>{const o=t.entities[e];if(o)return s&&o[s]?o[s]:i?Object.values(o)[0]:void 0},$t=(t,e,s)=>t.callService("vacuum",e,{entity_id:s}),bt={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",empty_map:"No map available yet.",map_error:"Unable to load the map.",mode_all:"Full clean",mode_rooms:"Rooms",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",reset_view:"Reset view",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum."},xt={en:bt,fr:{title:"Dreame Control",no_device:"Aucun appareil Dreame Control configuré.",loading_map:"Chargement de la carte…",empty_map:"Aucune carte disponible pour l'instant.",map_error:"Impossible de charger la carte.",mode_all:"Nettoyage complet",mode_rooms:"Pièces",start:"Démarrer",resume:"Reprendre",pause:"Pause",stop:"Arrêter",dock:"Base",clean_rooms:"Nettoyer {count} pièce(s)",select_rooms:"Touchez les pièces sur la carte",suction:"Aspiration",battery:"Batterie",area:"Surface",duration:"Durée",device:"Appareil",reset_view:"Recentrer",card_name:"Dreame Control",card_description:"Carte en direct et contrôle complet d'un aspirateur robot Dreame."}},wt=(t,e,s)=>{const i=(t?.locale?.language||t?.language||"en").split("-")[0];let o=xt[i]?.[e]??bt[e];if(s)for(const[t,e]of Object.entries(s))o=o.replace(`{${t}}`,String(e));return o};const At=(t,e=20)=>Z`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${t}></path></svg>`,St=t=>t>=1&&t<100?t:t>100&&t<200?t-100:0,Ct=t=>{if(t.length>=8)return[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]]];const[e,s,i,o]=t;return[[e,s],[i,s],[i,o],[e,o]]};class kt{constructor(t,e){const s=t.size;this.empty=!!t.empty_map||!s||!t.data;const[i,o,,,r,n,a,c,l]=s??[0,0,0,0,1,1,50,0,[0,0,0,0]];this.left=i,this.top=o,this.width=r,this.height=n,this.grid=a||50,this.rotation=c||0;const[h,d,p,u]=4===l?.length?l:[0,0,0,0];this.bounds={x:h,y:d,w:Math.max(1,r-h-p),h:Math.max(1,n-d-u)},this.mapId=t.map_id??0,this.frameId=t.frame_id??0,this.docked=!!t.docked,this.layers=new Map,this.roomGrid=new Uint8Array(r*n);for(const[e,s]of Object.entries(t.data??{})){const t=Number(e);this.layers.set(t,s);const i=St(t);if(i)for(let t=0;t+2<s.length;t+=3){const e=(n-1-s[t+1])*r+s[t];this.roomGrid.fill(i,e,e+s[t+2])}}this.rooms=(t.segments??[]).map(t=>{const s=Number(t[0]);return{id:s,name:e[String(s)]??`#${s}`,x:Number(t[1]),y:Number(t[2]),colorIndex:Number(t[6]??s),order:Number(t[12]??0),hidden:!1===t[10]}});const _=t=>t&&t.length>=2?{x:t[0],y:t[1],angle:t[2]??0}:null;this.robot=_(t.robot_position),this.charger=_(t.charger_position),this.walls=t.virtual_walls??[],this.noGo=(t.no_go??[]).map(Ct),this.noMop=(t.no_mop??[]).map(Ct),this.activeAreas=(t.active_areas??[]).map(Ct),this.activeSegments=t.active_segments??[],this.path=(t.path??[]).map(t=>({type:t[0],points:t.slice(1)}))}toScreen(t,e){return[(t-this.left)/this.grid,this.height-(e-this.top)/this.grid]}toMm(t,e){return[Math.round(this.left+t*this.grid),Math.round(this.top+(this.height-e)*this.grid)]}roomAt(t,e){const s=Math.floor(t),i=Math.floor(e);return s<0||i<0||s>=this.width||i>=this.height?0:this.roomGrid[i*this.width+s]}screenAngle(t){return-t}}const Et=(t,e,s,i,o)=>{const r=St(t);if(r){if(i.has(r))return s.selected;const t=o.get(r)??r;return s.rooms[t%s.rooms.length]}switch(t){case 255:case 251:return s.wall;case 254:case 253:case 252:return s.floor;default:return e.layers.has(t)&&t<250?s.floor:null}},Mt=(t,e,s,i)=>{const{x:o,y:r}=s.bounds;t.strokeStyle=i,t.lineWidth=1,t.beginPath();for(let i=0;i+2<e.length;i+=3){const n=4*(s.height-1-e[i+1]-r);for(let s=0;s<e[i+2];s++){const r=4*(e[i]+s-o);t.moveTo(r,n+4),t.lineTo(r+4,n)}}t.stroke()},Ht=Z`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,Pt=Z`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`;let Ot=class extends lt{constructor(){super(...arguments),this.selected=new Set,this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey=""}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}resetView(){this._userMoved=!1,this._refit(!0)}get _stageSize(){const t=this.model?.bounds;return t?[4*t.w,4*t.h]:[1,1]}_refit(t){if(!this.model)return;const[e,s]=this._stageSize,i=Math.round(this.model.rotation/90)%2!=0,[o,r]=i?[s,e]:[e,s],n=this.clientWidth||1,a=this.clientHeight||1,c=.92*Math.min(n/o,a/r);t?(this._scale=c,this._tx=n/2,this._ty=a/2):this._scale*=c/this._fit,this._fit=c}_matrix(){const[t,e]=this._stageSize;return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(this.model?.rotation??0).translate(-t/2,-e/2)}_project(t,e,s){const i=this.model,[o,r]=i.toScreen(e,s),n=t.transformPoint(new DOMPoint(4*(o-i.bounds.x),4*(r-i.bounds.y)));return[n.x,n.y]}_unproject(t,e){const s=this.model,i=this._matrix().inverse().transformPoint(new DOMPoint(t,e));return[i.x/4+s.bounds.x,i.y/4+s.bounds.y]}_local(t){const e=this.getBoundingClientRect();return{x:t.clientX-e.left,y:t.clientY-e.top}}_zoomAt(t,e,s){const i=Math.min(14*this._fit,Math.max(.6*this._fit,this._scale*t)),o=i/this._scale;this._tx=e-(e-this._tx)*o,this._ty=s-(s-this._ty)*o,this._scale=i,this._userMoved=!0}_onPointerDown(t){t.currentTarget.setPointerCapture(t.pointerId);const e=this._local(t);if(this._pointers.set(t.pointerId,e),1===this._pointers.size)this._tapStart={...e,t:Date.now()};else if(2===this._pointers.size){this._tapStart=void 0;const[t,e]=[...this._pointers.values()];this._pinchDist=Math.hypot(t.x-e.x,t.y-e.y)}}_onPointerMove(t){const e=this._pointers.get(t.pointerId);if(!e)return;const s=this._local(t);if(this._tapStart&&Math.hypot(s.x-this._tapStart.x,s.y-this._tapStart.y)>8&&(this._tapStart=void 0),this._gesture=!0,1===this._pointers.size)this._tx+=s.x-e.x,this._ty+=s.y-e.y,this._userMoved=!0;else if(2===this._pointers.size){this._pointers.set(t.pointerId,s);const[e,i]=[...this._pointers.values()],o=Math.hypot(e.x-i.x,e.y-i.y);return this._pinchDist>0&&this._zoomAt(o/this._pinchDist,(e.x+i.x)/2,(e.y+i.y)/2),void(this._pinchDist=o)}this._pointers.set(t.pointerId,s)}_onPointerUp(t){this._pointers.delete(t.pointerId),0===this._pointers.size&&(this._gesture=!1);const e=this._tapStart;if(this._tapStart=void 0,!e||!this.model||Date.now()-e.t>600)return;const[s,i]=this._unproject(e.x,e.y),o={room:this.model.roomAt(s,i),mm:this.model.toMm(s,i)};this.dispatchEvent(new CustomEvent("map-tap",{detail:o,bubbles:!0,composed:!0}))}_onWheel(t){t.preventDefault();const e=this._local(t);this._zoomAt(Math.exp(.0015*-t.deltaY),e.x,e.y)}willUpdate(t){if(t.has("model")&&this.model){const e=t.get("model");e&&e.mapId===this.model.mapId&&e.bounds.w===this.model.bounds.w&&e.bounds.h===this.model.bounds.h||this._refit(!this._userMoved||!e)}}updated(){if(!this.model||!this.palette||!this._canvas)return;const t=`${this.model.mapId}:${this.model.frameId}:${[...this.selected].join(",")}:${this.palette.primary}:${this.palette.text}`;t===this._drawnKey&&this._canvas.width>1||(this._drawnKey=t,((t,e,s,i)=>{const{x:o,y:r,w:n,h:a}=e.bounds;t.width=4*n,t.height=4*a;const c=t.getContext("2d");if(!c)return;c.clearRect(0,0,t.width,t.height);const l=new Map(e.rooms.map(t=>[t.id,t.colorIndex])),h=[...e.layers.keys()].sort((t,e)=>{const s=t=>255===t||251===t?3:512===t?2:1;return s(t)-s(e)});for(const t of h){const n=e.layers.get(t);if(512===t){Mt(c,n,e,s.carpet);continue}const a=Et(t,e,s,i,l);if(a){c.fillStyle=a;for(let t=0;t+2<n.length;t+=3){const s=e.height-1-n[t+1]-r;c.fillRect(4*(n[t]-o),4*s,4*n[t+2],4)}}}})(this._canvas,this.model,this.palette,this.selected))}_polygon(t){const e=this.model;return t.map(([t,s])=>{const[i,o]=e.toScreen(t,s);return`${i-e.bounds.x},${o-e.bounds.y}`}).join(" ")}_overlay(){const t=this.model,e=this.palette,{bounds:s}=t,i=(e,i)=>{const[o,r]=t.toScreen(e,i);return`${o-s.x},${r-s.y}`};return Z`
      <svg class="overlay" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="none">
        ${t.path.map(t=>{const s=[];for(let e=0;e+1<t.points.length;e+=2)s.push(i(t.points[e],t.points[e+1]));return Z`<polyline points=${s.join(" ")} fill="none" stroke=${e.path}
            stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
            stroke-dasharray=${1===t.type?"none":"4 3"} />`})}
        ${t.noGo.map(t=>Z`<polygon points=${this._polygon(t)} class="no-go" />`)}
        ${t.noMop.map(t=>Z`<polygon points=${this._polygon(t)} class="no-mop" />`)}
        ${t.activeAreas.map(t=>Z`<polygon points=${this._polygon(t)} class="active" />`)}
        ${t.walls.map(([t,e,s,o])=>{const[r,n]=[i(t,e).split(","),i(s,o).split(",")];return Z`<line x1=${r[0]} y1=${r[1]} x2=${n[0]} y2=${n[1]} class="wall" />`})}
      </svg>`}_markers(){const t=this.model,e=this._matrix(),s=t.rotation,i=t.rooms.filter(t=>!t.hidden).map(t=>{const[s,i]=this._project(e,t.x,t.y),o=this.selected.has(t.id);return W`<div class="label ${o?"selected":""}" style="transform:translate(${s}px, ${i}px) translate(-50%, -50%)">${t.name}</div>`}),o=t.charger?(()=>{const[s,i]=this._project(e,t.charger.x,t.charger.y);return W`<div class="marker charger" style="transform:translate(${s}px, ${i}px)">${Pt}</div>`})():K,r=t.robot?(()=>{const[i,o]=this._project(e,t.robot.x,t.robot.y),r=t.screenAngle(t.robot.angle)+s;return W`<div class="marker robot" style="transform:translate(${i}px, ${o}px) rotate(${r}deg)">${Ht}</div>`})():K;return W`${i}${o}${r}`}render(){if(!this.model||!this.palette)return K;const[t,e]=this._stageSize;return W`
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
      </div>
    `}};Ot.styles=n`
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
    .label.selected {
      color: var(--text-primary-color, #fff);
      background: var(--primary-color);
    }
    .marker {
      width: 0;
      height: 0;
    }
    .marker svg {
      position: absolute;
      transform: translate(-50%, -50%);
    }
    .robot {
      transition: transform 0.9s linear;
      z-index: 2;
    }
    .gesture .robot {
      transition: none;
    }
  `,t([_t({attribute:!1})],Ot.prototype,"model",void 0),t([_t({attribute:!1})],Ot.prototype,"palette",void 0),t([_t({attribute:!1})],Ot.prototype,"selected",void 0),t([mt()],Ot.prototype,"_scale",void 0),t([mt()],Ot.prototype,"_tx",void 0),t([mt()],Ot.prototype,"_ty",void 0),t([mt()],Ot.prototype,"_gesture",void 0),t([ft("canvas")],Ot.prototype,"_canvas",void 0),Ot=t([dt("dc-map-view")],Ot);const Ut=["--blue-color","--green-color","--orange-color","--purple-color","--cyan-color","--pink-color","--lime-color","--indigo-color"],Vt=["#2196f3","#4caf50","#ff9800","#9c27b0","#00bcd4","#e91e63","#cddc39","#3f51b5"],Tt=(t,e,s)=>t.getPropertyValue(e).trim()||s;let zt=null;const Nt=(t,e)=>{if(zt??=document.createElement("canvas").getContext("2d"),!zt)return t;zt.fillStyle="#000",zt.fillStyle=t;const s=String(zt.fillStyle);if(s.startsWith("#")){const t=parseInt(s.slice(1),16);return`rgba(${t>>16&255}, ${t>>8&255}, ${255&t}, ${e})`}const i=s.match(/rgba?\(([^)]+)\)/);if(!i)return t;const[o,r,n,a="1"]=i[1].split(",").map(t=>t.trim());return`rgba(${o}, ${r}, ${n}, ${Number(a)*e})`};let Rt=class extends lt{constructor(){super(...arguments),this._error=!1,this._mode="all",this._selected=new Set,this._themeKey=""}_t(t,e){return wt(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}willUpdate(t){if((t.has("device")||t.has("hass")&&!this._subscribedTo)&&this._subscribe(),t.has("hass")&&this.hass){const t=`${this.hass.themes?.darkMode}:${this.hass.themes?.theme}`;t!==this._themeKey&&(this._themeKey=t,this._palette=((t,e)=>{const s=getComputedStyle(t),i=Tt(s,"--primary-text-color",e?"#e1e1e1":"#212121"),o=e?.42:.32;return{wall:Nt(i,.8),floor:Nt(Tt(s,"--secondary-text-color","#727272"),.16),carpet:Nt(i,.18),rooms:Ut.map((t,e)=>Nt(Tt(s,t,Vt[e]),o)),selected:Nt(Tt(s,"--primary-color","#03a9f4"),.72),primary:Tt(s,"--primary-color","#03a9f4"),error:Tt(s,"--error-color","#db4437"),info:Tt(s,"--info-color","#039be5"),path:Nt(i,.55),text:i,background:Tt(s,"--card-background-color",e?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}_subscribe(){var t,e,s,i;this.hass&&this.device&&this.isConnected&&(this._subscribedTo!==this.device.entry_id&&(this._unsubscribe(),this._subscribedTo=this.device.entry_id,this._model=void 0,this._error=!1,this._unsub=(t=this.hass,e=this.device.entry_id,s=0,i=t=>{this._model=new kt(t.map,{...t.names,...this._roomNames()})},t.connection.subscribeMessage(i,{type:`${vt}/map/subscribe`,entry_id:e,map_index:s})),this._unsub.catch(()=>{this._error=!0,this._subscribedTo=void 0})))}_unsubscribe(){const t=this._unsub;this._unsub=void 0,this._subscribedTo=void 0,t?.then(t=>t()).catch(()=>{})}get _vacuum(){const t=this.device&&(e=this.device,yt(e,"vacuum",void 0,!0));var e;return t?this.hass?.states[t]:void 0}_entity(t,e){const s=this.device&&yt(this.device,t,e);return s?this.hass?.states[s]:void 0}_roomNames(){const t=this._vacuum?.attributes.rooms,e={};for(const s of Object.values(t??{}))for(const t of s)e[String(t.id)]=t.name;return e}_format(t,e){return this.hass?.formatEntityState?.(t,e)??e??t.state}_onTap(t){if("rooms"!==this._mode||!t.detail.room)return;const e=new Set(this._selected);e.has(t.detail.room)?e.delete(t.detail.room):e.add(t.detail.room),this._selected=e}_setMode(t){this._mode=t,"all"===t&&(this._selected=new Set)}async _start(){const t=this._vacuum;t&&this.hass&&("paused"!==t.state&&"all"!==this._mode&&this._selected.size?await((t,e,s,i={})=>t.callService(vt,e,{entity_id:s,...i}))(this.hass,"vacuum_clean_segment",t.entity_id,{segments:[...this._selected]}):await $t(this.hass,"start",t.entity_id))}_call(t){const e=this._vacuum;e&&this.hass&&$t(this.hass,t,e.entity_id)}_setSuction(t){const e=this._entity("select","suction_level");e&&this.hass&&this.hass.callService("select","select_option",{entity_id:e.entity_id,option:t})}_renderStatus(t){const e=t.attributes,s=e.battery_level??e.battery;return W`
      <div class="status">
        <span class="chip state">${this._format(t)}</span>
        ${null!=s?W`<span class="chip">${At("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${s} %</span>`:K}
        ${e.cleaned_area?W`<span class="chip">${At("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${e.cleaned_area} m²</span>`:K}
        ${e.cleaning_time?W`<span class="chip">${At("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${e.cleaning_time} min</span>`:K}
      </div>
    `}_renderSuction(){const t=this._entity("select","suction_level"),e=t?.attributes.options??[];return t&&e.length?W`
      <div class="row">
        <span class="row-label">${At("M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",18)} ${this._t("suction")}</span>
        <div class="segmented">
          ${e.map(e=>W`<button class=${t.state===e?"on":""} @click=${()=>this._setSuction(e)}>${this._format(t,e)}</button>`)}
        </div>
      </div>
    `:K}_renderControls(t){const e="cleaning"===t.state,s="paused"===t.state,i=this._selected.size,o=s?this._t("resume"):"rooms"===this._mode&&i?this._t("clean_rooms",{count:i}):this._t("start");return W`
      <div class="controls">
        <div class="segmented modes">
          <button class=${"all"===this._mode?"on":""} @click=${()=>this._setMode("all")}>${this._t("mode_all")}</button>
          <button class=${"rooms"===this._mode?"on":""} @click=${()=>this._setMode("rooms")}>${this._t("mode_rooms")}</button>
        </div>
        ${"rooms"!==this._mode||i?K:W`<div class="hint">${this._t("select_rooms")}</div>`}
        <div class="actions">
          ${e?W`<button class="main" @click=${()=>this._call("pause")}>${At("M14,19H18V5H14M6,19H10V5H6V19Z")} ${this._t("pause")}</button>`:W`<button class="main" ?disabled=${"rooms"===this._mode&&!i&&!s} @click=${this._start}>
                ${At("M8,5.14V19.14L19,12.14L8,5.14Z")} ${o}
              </button>`}
          <button class="secondary" title=${this._t("stop")} @click=${()=>this._call("stop")}>${At("M18,18H6V6H18V18Z")}</button>
          <button class="secondary" title=${this._t("dock")} @click=${()=>this._call("return_to_base")}>${At("M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z")}</button>
        </div>
        ${this._renderSuction()}
      </div>
    `}render(){if(!this.device)return W`<div class="message">${this._t("no_device")}</div>`;const t=this._vacuum,e=this._model;return W`
      <div class="map-area">
        ${e&&!e.empty?W`<dc-map-view .model=${e} .palette=${this._palette} .selected=${this._selected} @map-tap=${this._onTap}></dc-map-view>`:W`<div class="message">${this._error?this._t("map_error"):e?this._t("empty_map"):this._t("loading_map")}</div>`}
        ${t?this._renderStatus(t):K}
        <button class="fab" title=${this._t("reset_view")} @click=${()=>this._map?.resetView()}>${At("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>
      </div>
      ${t?this._renderControls(t):K}
    `}};Rt.styles=n`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      color: var(--primary-text-color);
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
    .status {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 56px;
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
      padding: 12px 16px 16px;
      border-top: 1px solid var(--divider-color);
    }
    .hint {
      font-size: 13px;
      color: var(--secondary-text-color);
      text-align: center;
    }
    .segmented {
      display: flex;
      gap: 2px;
      padding: 2px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
      overflow-x: auto;
    }
    .segmented button {
      flex: 1;
      min-width: 0;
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
      color: var(--primary-text-color);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
      font-weight: 500;
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    .actions button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 44px;
      border-radius: 22px;
      border: none;
      font: inherit;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
    }
    .actions .main {
      flex: 1;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .actions .main[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .actions .secondary {
      width: 44px;
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
      color: var(--primary-text-color);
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
  `,t([_t({attribute:!1})],Rt.prototype,"hass",void 0),t([_t({attribute:!1})],Rt.prototype,"device",void 0),t([mt()],Rt.prototype,"_model",void 0),t([mt()],Rt.prototype,"_error",void 0),t([mt()],Rt.prototype,"_mode",void 0),t([mt()],Rt.prototype,"_selected",void 0),t([mt()],Rt.prototype,"_palette",void 0),t([ft("dc-map-view")],Rt.prototype,"_map",void 0),Rt=t([dt("dc-vacuum-view")],Rt);let Dt=class extends lt{setConfig(t){if(!t)throw new Error("Invalid configuration");this._config=t}static getStubConfig(){return{}}getCardSize(){return 8}getGridOptions(){return{columns:12,rows:8,min_columns:6,min_rows:5}}willUpdate(){this.hass&&!this._devices&&(this._devices=[],gt(this.hass).then(t=>this._devices=t).catch(()=>this._devices=[]))}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._config?.entry_id)??t[0];return W`
      <ha-card style=${this._config?.height?`height:${this._config.height}`:""}>
        <dc-vacuum-view .hass=${this.hass} .device=${e}></dc-vacuum-view>
      </ha-card>
    `}};Dt.styles=n`
    ha-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 480px;
      overflow: hidden;
    }
    dc-vacuum-view {
      flex: 1;
    }
  `,t([_t({attribute:!1})],Dt.prototype,"hass",void 0),t([mt()],Dt.prototype,"_config",void 0),t([mt()],Dt.prototype,"_devices",void 0),Dt=t([dt("dreame-control-card")],Dt);const jt="dreame_control.panel.device";let It=class extends lt{constructor(){super(...arguments),this.narrow=!1}willUpdate(){this.hass&&!this._devices&&this._load()}async _load(){this._devices=[];try{this._devices=await gt(this.hass)}catch{this._devices=[]}const t=localStorage.getItem(jt);this._current=this._devices.find(e=>e.entry_id===t)?.entry_id??this._devices[0]?.entry_id}_select(t){this._current=t.target.value,localStorage.setItem(jt,this._current)}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._current);return W`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${e?.name??wt(this.hass,"title")}</div>
        ${t.length>1?W`<select aria-label=${wt(this.hass,"device")} @change=${this._select}>
              ${t.map(t=>W`<option value=${t.entry_id} ?selected=${t.entry_id===this._current}>${t.name}</option>`)}
            </select>`:K}
      </div>
      <div class="content">
        ${this._devices?W`<dc-vacuum-view .hass=${this.hass} .device=${e}></dc-vacuum-view>`:K}
      </div>
    `}};It.styles=n`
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
  `,t([_t({attribute:!1})],It.prototype,"hass",void 0),t([_t({type:Boolean,reflect:!0})],It.prototype,"narrow",void 0),t([mt()],It.prototype,"_devices",void 0),t([mt()],It.prototype,"_current",void 0),It=t([dt("dreame-control-panel")],It),(()=>{const t=window;t.customCards??=[],t.customCards.some(t=>"dreame-control-card"===t.type)||t.customCards.push({type:"dreame-control-card",name:wt(void 0,"card_name"),description:wt(void 0,"card_description"),preview:!1})})();
