function t(t,e,s,o){var i,r=arguments.length,n=r<3?e:null===o?o=Object.getOwnPropertyDescriptor(e,s):o;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)n=Reflect.decorate(t,e,s,o);else for(var a=t.length-1;a>=0;a--)(i=t[a])&&(n=(r<3?i(n):r>3?i(e,s,n):i(e,s))||n);return r>3&&n&&Object.defineProperty(e,s,n),n}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,s=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,o=Symbol(),i=new WeakMap;let r=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==o)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(s&&void 0===t){const s=void 0!==e&&1===e.length;s&&(t=i.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&i.set(e,t))}return t}toString(){return this.cssText}};const n=(t,...e)=>{const s=1===t.length?t[0]:e.reduce((e,s,o)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[o+1],t[0]);return new r(s,t,o)},a=s?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return(t=>new r("string"==typeof t?t:t+"",void 0,o))(e)})(t):t,{is:c,defineProperty:h,getOwnPropertyDescriptor:l,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,_=globalThis,m=_.trustedTypes,f=m?m.emptyScript:"",v=_.reactiveElementPolyfillSupport,g=(t,e)=>t,$={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let s=t;switch(e){case Boolean:s=null!==t;break;case Number:s=null===t?null:Number(t);break;case Object:case Array:try{s=JSON.parse(t)}catch(t){s=null}}return s}},y=(t,e)=>!c(t,e),b={attribute:!0,type:String,converter:$,reflect:!1,useDefault:!1,hasChanged:y};Symbol.metadata??=Symbol("metadata"),_.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=b){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const s=Symbol(),o=this.getPropertyDescriptor(t,s,e);void 0!==o&&h(this.prototype,t,o)}}static getPropertyDescriptor(t,e,s){const{get:o,set:i}=l(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:o,set(e){const r=o?.call(this);i?.call(this,e),this.requestUpdate(t,r,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??b}static _$Ei(){if(this.hasOwnProperty(g("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(g("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(g("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const s of e)this.createProperty(s,t[s])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const s=this._$Eu(t,e);void 0!==s&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const s=new Set(t.flat(1/0).reverse());for(const t of s)e.unshift(a(t))}else void 0!==t&&e.push(a(t));return e}static _$Eu(t,e){const s=e.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,o)=>{if(s)t.adoptedStyleSheets=o.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const s of o){const o=document.createElement("style"),i=e.litNonce;void 0!==i&&o.setAttribute("nonce",i),o.textContent=s.cssText,t.appendChild(o)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){const s=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,s);if(void 0!==o&&!0===s.reflect){const i=(void 0!==s.converter?.toAttribute?s.converter:$).toAttribute(e,s.type);this._$Em=t,null==i?this.removeAttribute(o):this.setAttribute(o,i),this._$Em=null}}_$AK(t,e){const s=this.constructor,o=s._$Eh.get(t);if(void 0!==o&&this._$Em!==o){const t=s.getPropertyOptions(o),i="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:$;this._$Em=o;const r=i.fromAttribute(e,t.type);this[o]=r??this._$Ej?.get(o)??r,this._$Em=null}}requestUpdate(t,e,s,o=!1,i){if(void 0!==t){const r=this.constructor;if(!1===o&&(i=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??y)(i,e)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:o,wrapped:i},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==i||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),!0===o&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,s]of t){const{wrapped:t}=s,o=this[e];!0!==t||this._$AL.has(e)||void 0===o||this.C(e,void 0,s,o)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[g("elementProperties")]=new Map,x[g("finalized")]=new Map,v?.({ReactiveElement:x}),(_.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,A=t=>t,S=w.trustedTypes,k=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,C="$lit$",M=`lit$${Math.random().toFixed(9).slice(2)}$`,z="?"+M,E=`<${z}>`,H=document,P=()=>H.createComment(""),V=t=>null===t||"object"!=typeof t&&"function"!=typeof t,U=Array.isArray,O="[ \t\n\f\r]",T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,j=/-->/g,D=/>/g,R=RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),N=/'/g,I=/"/g,L=/^(?:script|style|textarea|title)$/i,Z=t=>(e,...s)=>({_$litType$:t,strings:e,values:s}),B=Z(1),W=Z(2),q=Symbol.for("lit-noChange"),K=Symbol.for("lit-nothing"),G=new WeakMap,F=H.createTreeWalker(H,129);function J(t,e){if(!U(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==k?k.createHTML(e):e}const Y=(t,e)=>{const s=t.length-1,o=[];let i,r=2===e?"<svg>":3===e?"<math>":"",n=T;for(let e=0;e<s;e++){const s=t[e];let a,c,h=-1,l=0;for(;l<s.length&&(n.lastIndex=l,c=n.exec(s),null!==c);)l=n.lastIndex,n===T?"!--"===c[1]?n=j:void 0!==c[1]?n=D:void 0!==c[2]?(L.test(c[2])&&(i=RegExp("</"+c[2],"g")),n=R):void 0!==c[3]&&(n=R):n===R?">"===c[0]?(n=i??T,h=-1):void 0===c[1]?h=-2:(h=n.lastIndex-c[2].length,a=c[1],n=void 0===c[3]?R:'"'===c[3]?I:N):n===I||n===N?n=R:n===j||n===D?n=T:(n=R,i=void 0);const d=n===R&&t[e+1].startsWith("/>")?" ":"";r+=n===T?s+E:h>=0?(o.push(a),s.slice(0,h)+C+s.slice(h)+M+d):s+M+(-2===h?e:d)}return[J(t,r+(t[s]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),o]};class X{constructor({strings:t,_$litType$:e},s){let o;this.parts=[];let i=0,r=0;const n=t.length-1,a=this.parts,[c,h]=Y(t,e);if(this.el=X.createElement(c,s),F.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(o=F.nextNode())&&a.length<n;){if(1===o.nodeType){if(o.hasAttributes())for(const t of o.getAttributeNames())if(t.endsWith(C)){const e=h[r++],s=o.getAttribute(t).split(M),n=/([.?@])?(.*)/.exec(e);a.push({type:1,index:i,name:n[2],strings:s,ctor:"."===n[1]?ot:"?"===n[1]?it:"@"===n[1]?rt:st}),o.removeAttribute(t)}else t.startsWith(M)&&(a.push({type:6,index:i}),o.removeAttribute(t));if(L.test(o.tagName)){const t=o.textContent.split(M),e=t.length-1;if(e>0){o.textContent=S?S.emptyScript:"";for(let s=0;s<e;s++)o.append(t[s],P()),F.nextNode(),a.push({type:2,index:++i});o.append(t[e],P())}}}else if(8===o.nodeType)if(o.data===z)a.push({type:2,index:i});else{let t=-1;for(;-1!==(t=o.data.indexOf(M,t+1));)a.push({type:7,index:i}),t+=M.length-1}i++}}static createElement(t,e){const s=H.createElement("template");return s.innerHTML=t,s}}function Q(t,e,s=t,o){if(e===q)return e;let i=void 0!==o?s._$Co?.[o]:s._$Cl;const r=V(e)?void 0:e._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),void 0===r?i=void 0:(i=new r(t),i._$AT(t,s,o)),void 0!==o?(s._$Co??=[])[o]=i:s._$Cl=i),void 0!==i&&(e=Q(t,i._$AS(t,e.values),i,o)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,o=(t?.creationScope??H).importNode(e,!0);F.currentNode=o;let i=F.nextNode(),r=0,n=0,a=s[0];for(;void 0!==a;){if(r===a.index){let e;2===a.type?e=new et(i,i.nextSibling,this,t):1===a.type?e=new a.ctor(i,a.name,a.strings,this,t):6===a.type&&(e=new nt(i,this,t)),this._$AV.push(e),a=s[++n]}r!==a?.index&&(i=F.nextNode(),r++)}return F.currentNode=H,o}p(t){let e=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,o){this.type=2,this._$AH=K,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),V(t)?t===K||null==t||""===t?(this._$AH!==K&&this._$AR(),this._$AH=K):t!==this._$AH&&t!==q&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>U(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==K&&V(this._$AH)?this._$AA.nextSibling.data=t:this.T(H.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,o="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=X.createElement(J(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===o)this._$AH.p(e);else{const t=new tt(o,this),s=t.u(this.options);t.p(e),this.T(s),this._$AH=t}}_$AC(t){let e=G.get(t.strings);return void 0===e&&G.set(t.strings,e=new X(t)),e}k(t){U(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,o=0;for(const i of t)o===e.length?e.push(s=new et(this.O(P()),this.O(P()),this,this.options)):s=e[o],s._$AI(i),o++;o<e.length&&(this._$AR(s&&s._$AB.nextSibling,o),e.length=o)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=A(t).nextSibling;A(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class st{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,o,i){this.type=1,this._$AH=K,this._$AN=void 0,this.element=t,this.name=e,this._$AM=o,this.options=i,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=K}_$AI(t,e=this,s,o){const i=this.strings;let r=!1;if(void 0===i)t=Q(this,t,e,0),r=!V(t)||t!==this._$AH&&t!==q,r&&(this._$AH=t);else{const o=t;let n,a;for(t=i[0],n=0;n<i.length-1;n++)a=Q(this,o[s+n],e,n),a===q&&(a=this._$AH[n]),r||=!V(a)||a!==this._$AH[n],a===K?t=K:t!==K&&(t+=(a??"")+i[n+1]),this._$AH[n]=a}r&&!o&&this.j(t)}j(t){t===K?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class ot extends st{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===K?void 0:t}}class it extends st{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==K)}}class rt extends st{constructor(t,e,s,o,i){super(t,e,s,o,i),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??K)===q)return;const s=this._$AH,o=t===K&&s!==K||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==K&&(s===K||o);o&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class nt{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const at=w.litHtmlPolyfillSupport;at?.(X,et),(w.litHtmlVersions??=[]).push("3.3.3");const ct=globalThis;class ht extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,s)=>{const o=s?.renderBefore??e;let i=o._$litPart$;if(void 0===i){const t=s?.renderBefore??null;o._$litPart$=i=new et(e.insertBefore(P(),t),t,void 0,s??{})}return i._$AI(t),i})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}}ht._$litElement$=!0,ht.finalized=!0,ct.litElementHydrateSupport?.({LitElement:ht});const lt=ct.litElementPolyfillSupport;lt?.({LitElement:ht}),(ct.litElementVersions??=[]).push("4.2.2");const dt=t=>(e,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},pt={attribute:!0,type:String,converter:$,reflect:!1,hasChanged:y},ut=(t=pt,e,s)=>{const{kind:o,metadata:i}=s;let r=globalThis.litPropertyMetadata.get(i);if(void 0===r&&globalThis.litPropertyMetadata.set(i,r=new Map),"setter"===o&&((t=Object.create(t)).wrapped=!0),r.set(s.name,t),"accessor"===o){const{name:o}=s;return{set(s){const i=e.get.call(this);e.set.call(this,s),this.requestUpdate(o,i,t,!0,s)},init(e){return void 0!==e&&this.C(o,void 0,t,e),e}}}if("setter"===o){const{name:o}=s;return function(s){const i=this[o];e.call(this,s),this.requestUpdate(o,i,t,!0,s)}}throw Error("Unsupported decorator location: "+o)};function _t(t){return(e,s)=>"object"==typeof s?ut(t,e,s):((t,e,s)=>{const o=e.hasOwnProperty(s);return e.constructor.createProperty(s,t),o?Object.getOwnPropertyDescriptor(e,s):void 0})(t,e,s)}function mt(t){return _t({...t,state:!0,attribute:!1})}function ft(t,e){return(e,s,o)=>((t,e,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,s),s))(e,s,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}const vt="dreame_control",gt=t=>t.callWS({type:`${vt}/devices`}),$t=(t,e,s,o=!1)=>{const i=t.entities[e];if(i)return s&&i[s]?i[s]:o?Object.values(i)[0]:void 0},yt=(t,e,s)=>t.callService("vacuum",e,{entity_id:s}),bt=(t,e,s,o={})=>t.callService(vt,e,{entity_id:s,...o}),xt={title:"Dreame Control",no_device:"No Dreame Control device configured.",loading_map:"Loading map…",empty_map:"No map available yet.",map_error:"Unable to load the map.",mode_all:"Full clean",mode_rooms:"Rooms",mode_zone:"Zone",add_zone:"Add zone",clean_zones:"Clean {count} zone(s)",zone_hint:"Add a zone, then move and resize it on the map",passes:"Passes",start:"Start",resume:"Resume",pause:"Pause",stop:"Stop",dock:"Dock",clean_rooms:"Clean {count} room(s)",select_rooms:"Tap rooms on the map",suction:"Suction",battery:"Battery",area:"Area",duration:"Time",device:"Device",reset_view:"Reset view",card_name:"Dreame Control",card_description:"Live map and full control of a Dreame robot vacuum."},wt={en:xt,fr:{title:"Dreame Control",no_device:"Aucun appareil Dreame Control configuré.",loading_map:"Chargement de la carte…",empty_map:"Aucune carte disponible pour l'instant.",map_error:"Impossible de charger la carte.",mode_all:"Nettoyage complet",mode_rooms:"Pièces",mode_zone:"Zone",add_zone:"Ajouter une zone",clean_zones:"Nettoyer {count} zone(s)",zone_hint:"Ajoutez une zone, puis déplacez-la et redimensionnez-la sur la carte",passes:"Passages",start:"Démarrer",resume:"Reprendre",pause:"Pause",stop:"Arrêter",dock:"Base",clean_rooms:"Nettoyer {count} pièce(s)",select_rooms:"Touchez les pièces sur la carte",suction:"Aspiration",battery:"Batterie",area:"Surface",duration:"Durée",device:"Appareil",reset_view:"Recentrer",card_name:"Dreame Control",card_description:"Carte en direct et contrôle complet d'un aspirateur robot Dreame."}},At=(t,e,s)=>{const o=(t?.locale?.language||t?.language||"en").split("-")[0];let i=wt[o]?.[e]??xt[e];if(s)for(const[t,e]of Object.entries(s))i=i.replace(`{${t}}`,String(e));return i};const St=(t,e=20)=>W`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${t}></path></svg>`,kt=t=>t>=1&&t<100?t:t>100&&t<200?t-100:0,Ct=t=>{if(t.length>=8)return[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]],[t[6],t[7]]];const[e,s,o,i]=t;return[[e,s],[o,s],[o,i],[e,i]]};class Mt{constructor(t,e){const s=t.size;this.empty=!!t.empty_map||!s||!t.data;const[o,i,,,r,n,a,c,h]=s??[0,0,0,0,1,1,50,0,[0,0,0,0]];this.left=o,this.top=i,this.width=r,this.height=n,this.grid=a||50,this.rotation=c||0;const[l,d,p,u]=4===h?.length?h:[0,0,0,0];this.bounds={x:l,y:d,w:Math.max(1,r-l-p),h:Math.max(1,n-d-u)},this.mapId=t.map_id??0,this.frameId=t.frame_id??0,this.docked=!!t.docked,this.layers=new Map,this.roomGrid=new Uint8Array(r*n);for(const[e,s]of Object.entries(t.data??{})){const t=Number(e);this.layers.set(t,s);const o=kt(t);if(o)for(let t=0;t+2<s.length;t+=3){const e=(n-1-s[t+1])*r+s[t];this.roomGrid.fill(o,e,e+s[t+2])}}this.rooms=(t.segments??[]).map(t=>{const s=Number(t[0]);return{id:s,name:e[String(s)]??`#${s}`,x:Number(t[1]),y:Number(t[2]),colorIndex:Number(t[6]??s),order:Number(t[12]??0),hidden:!1===t[10]}});const _=t=>t&&t.length>=2?{x:t[0],y:t[1],angle:t[2]??0}:null;this.robot=_(t.robot_position),this.charger=_(t.charger_position),this.walls=t.virtual_walls??[],this.noGo=(t.no_go??[]).map(Ct),this.noMop=(t.no_mop??[]).map(Ct),this.activeAreas=(t.active_areas??[]).map(Ct),this.activeSegments=t.active_segments??[],this.path=(t.path??[]).map(t=>({type:t[0],points:t.slice(1)}))}toScreen(t,e){return[(t-this.left)/this.grid,this.height-(e-this.top)/this.grid]}toMm(t,e){return[Math.round(this.left+t*this.grid),Math.round(this.top+(this.height-e)*this.grid)]}roomAt(t,e){const s=Math.floor(t),o=Math.floor(e);return s<0||o<0||s>=this.width||o>=this.height?0:this.roomGrid[o*this.width+s]}screenAngle(t){return-t}}const zt=(t,e,s,o,i)=>{const r=kt(t);if(r){if(o.has(r))return s.selected;const t=i.get(r)??r;return s.rooms[t%s.rooms.length]}switch(t){case 255:case 251:return s.wall;case 254:case 253:case 252:return s.floor;default:return e.layers.has(t)&&t<250?s.floor:null}},Et=(t,e,s,o)=>{const{x:i,y:r}=s.bounds;t.strokeStyle=o,t.lineWidth=1,t.beginPath();for(let o=0;o+2<e.length;o+=3){const n=4*(s.height-1-e[o+1]-r);for(let s=0;s<e[o+2];s++){const r=4*(e[o]+s-i);t.moveTo(r,n+4),t.lineTo(r+4,n)}}t.stroke()},Ht=W`
  <svg width="26" height="26" viewBox="-13 -13 26 26">
    <circle r="11.5" fill="var(--card-background-color, #fff)" stroke="var(--primary-color)" stroke-width="2" />
    <circle r="4" fill="var(--primary-color)" />
    <path d="M6 -4 L10.5 0 L6 4 Z" fill="var(--primary-color)" />
  </svg>`,Pt=W`
  <svg width="22" height="22" viewBox="-11 -11 22 22">
    <circle r="10" fill="var(--success-color, #43a047)" />
    <path d="M1.5 -6 L-4 1 H-0.5 L-1.5 6 L4 -1 H0.5 Z" fill="#fff" />
  </svg>`,Vt=400;let Ut=0;const Ot=(t,e,s,o)=>({id:`s${Date.now().toString(36)}${(Ut++).toString(36)}`,kind:"rect",style:o,points:[Math.round(t-s/2),Math.round(e-s/2),Math.round(t+s/2),Math.round(e+s/2)]}),Tt=t=>{const[e,s,o,i]=t.points.map(Math.round);return"line"===t.kind?[e,s,o,i]:[Math.min(e,o),Math.min(s,i),Math.max(e,o),Math.max(s,i)]};let jt=class extends ht{constructor(){super(...arguments),this.selected=new Set,this.shapes=[],this._scale=1,this._tx=0,this._ty=0,this._gesture=!1,this._fit=1,this._userMoved=!1,this._pointers=new Map,this._pinchDist=0,this._drawnKey=""}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(()=>this._refit(!this._userMoved)),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}resetView(){this._userMoved=!1,this._refit(!0)}centerMm(){const[t,e]=this._unproject(this.clientWidth/2,this.clientHeight/2);return this.model?this.model.toMm(t,e):[0,0]}get _stageSize(){const t=this.model?.bounds;return t?[4*t.w,4*t.h]:[1,1]}_refit(t){if(!this.model)return;const[e,s]=this._stageSize,o=Math.round(this.model.rotation/90)%2!=0,[i,r]=o?[s,e]:[e,s],n=this.clientWidth||1,a=this.clientHeight||1,c=.92*Math.min(n/i,a/r);t?(this._scale=c,this._tx=n/2,this._ty=a/2):this._scale*=c/this._fit,this._fit=c}_matrix(){const[t,e]=this._stageSize;return(new DOMMatrix).translate(this._tx,this._ty).scale(this._scale).rotate(this.model?.rotation??0).translate(-t/2,-e/2)}_project(t,e,s){const o=this.model,[i,r]=o.toScreen(e,s),n=t.transformPoint(new DOMPoint(4*(i-o.bounds.x),4*(r-o.bounds.y)));return[n.x,n.y]}_unproject(t,e){const s=this.model,o=this._matrix().inverse().transformPoint(new DOMPoint(t,e));return[o.x/4+s.bounds.x,o.y/4+s.bounds.y]}_local(t){const e=this.getBoundingClientRect();return{x:t.clientX-e.left,y:t.clientY-e.top}}_zoomAt(t,e,s){const o=Math.min(14*this._fit,Math.max(.6*this._fit,this._scale*t)),i=o/this._scale;this._tx=e-(e-this._tx)*i,this._ty=s-(s-this._ty)*i,this._scale=o,this._userMoved=!0}_onPointerDown(t){t.currentTarget.setPointerCapture(t.pointerId);const e=this._local(t);if(this._pointers.set(t.pointerId,e),1===this._pointers.size)this._tapStart={...e,t:Date.now()};else if(2===this._pointers.size){this._tapStart=void 0;const[t,e]=[...this._pointers.values()];this._pinchDist=Math.hypot(t.x-e.x,t.y-e.y)}}_onPointerMove(t){const e=this._pointers.get(t.pointerId);if(!e)return;const s=this._local(t);if(this._tapStart&&Math.hypot(s.x-this._tapStart.x,s.y-this._tapStart.y)>8&&(this._tapStart=void 0),this._gesture=!0,1===this._pointers.size)this._tx+=s.x-e.x,this._ty+=s.y-e.y,this._userMoved=!0;else if(2===this._pointers.size){this._pointers.set(t.pointerId,s);const[e,o]=[...this._pointers.values()],i=Math.hypot(e.x-o.x,e.y-o.y);return this._pinchDist>0&&this._zoomAt(i/this._pinchDist,(e.x+o.x)/2,(e.y+o.y)/2),void(this._pinchDist=i)}this._pointers.set(t.pointerId,s)}_onPointerUp(t){this._pointers.delete(t.pointerId),0===this._pointers.size&&(this._gesture=!1);const e=this._tapStart;if(this._tapStart=void 0,!e||!this.model||Date.now()-e.t>600)return;const[s,o]=this._unproject(e.x,e.y),i={room:this.model.roomAt(s,o),mm:this.model.toMm(s,o)};this.dispatchEvent(new CustomEvent("map-tap",{detail:i,bubbles:!0,composed:!0}))}_mmAt(t){const e=this._local(t),[s,o]=this._unproject(e.x,e.y);return this.model.toMm(s,o)}_onShapeDown(t,e,s){t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId),this._drag={pointerId:t.pointerId,mode:s,start:this._mmAt(t),original:e,current:e}}_onShapeMove(t){const e=this._drag;if(!e||e.pointerId!==t.pointerId)return;t.stopPropagation();const[s,o]=this._mmAt(t),i="move"===e.mode?((t,e,s)=>({...t,points:[t.points[0]+e,t.points[1]+s,t.points[2]+e,t.points[3]+s]}))(e.original,s-e.start[0],o-e.start[1]):((t,e,s,o)=>{const i=[...t.points];if("rect"===t.kind){const r=0===e?i[2]:i[0],n=0===e?i[3]:i[1],a=Math.abs(s-r)<Vt?r+Math.sign(s-r||1)*Vt:s,c=Math.abs(o-n)<Vt?n+Math.sign(o-n||1)*Vt:o;return{...t,points:0===e?[a,c,r,n]:[r,n,a,c]}}return 0===e?(i[0]=s,i[1]=o):(i[2]=s,i[3]=o),{...t,points:i}})(e.original,e.mode,s,o);this._drag={...e,current:i}}_onShapeUp(t){const e=this._drag;e&&e.pointerId===t.pointerId&&(t.stopPropagation(),this._drag=void 0,this.dispatchEvent(new CustomEvent("shape-change",{detail:e.current,bubbles:!0,composed:!0})))}_deleteShape(t,e){t.stopPropagation(),this.dispatchEvent(new CustomEvent("shape-delete",{detail:e,bubbles:!0,composed:!0}))}_renderShapes(){if(!this.shapes.length)return K;const t=this._matrix(),e=this.shapes.map(t=>this._drag?.original.id===t.id?this._drag.current:t);return B`<svg class="shapes">
      ${e.map(e=>{const[s,o,i,r]=e.points,n=this._project(t,s,o),a=this._project(t,i,r),c=t=>s=>this._onShapeDown(s,e,t),h=t=>this._onShapeMove(t),l=t=>this._onShapeUp(t),d=(t,e)=>W`
          <circle class="handle" cx=${t[0]} cy=${t[1]} r="11"
            @pointerdown=${c(e)} @pointermove=${h} @pointerup=${l} @pointercancel=${l} />`;let p,u;if("rect"===e.kind){const d=this._project(t,i,o),_=this._project(t,s,r);p=W`<polygon class="body ${e.style}" points="${n} ${d} ${a} ${_}"
            @pointerdown=${c("move")} @pointermove=${h} @pointerup=${l} @pointercancel=${l} />`,u=d}else p=W`<line class="body ${e.style}" x1=${n[0]} y1=${n[1]} x2=${a[0]} y2=${a[1]}
            @pointerdown=${c("move")} @pointermove=${h} @pointerup=${l} @pointercancel=${l} />`,u=[(n[0]+a[0])/2,(n[1]+a[1])/2-22];return W`<g>
          ${p}${d(n,0)}${d(a,1)}
          <g class="delete" transform="translate(${u[0]} ${u[1]})" @pointerdown=${t=>this._deleteShape(t,e)}>
            <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
          </g>
        </g>`})}
    </svg>`}_onWheel(t){t.preventDefault();const e=this._local(t);this._zoomAt(Math.exp(.0015*-t.deltaY),e.x,e.y)}willUpdate(t){if(t.has("model")&&this.model){const e=t.get("model");e&&e.mapId===this.model.mapId&&e.bounds.w===this.model.bounds.w&&e.bounds.h===this.model.bounds.h||this._refit(!this._userMoved||!e)}}updated(){if(!this.model||!this.palette||!this._canvas)return;const t=`${this.model.mapId}:${this.model.frameId}:${[...this.selected].join(",")}:${this.palette.primary}:${this.palette.text}`;t===this._drawnKey&&this._canvas.width>1||(this._drawnKey=t,((t,e,s,o)=>{const{x:i,y:r,w:n,h:a}=e.bounds;t.width=4*n,t.height=4*a;const c=t.getContext("2d");if(!c)return;c.clearRect(0,0,t.width,t.height);const h=new Map(e.rooms.map(t=>[t.id,t.colorIndex])),l=[...e.layers.keys()].sort((t,e)=>{const s=t=>255===t||251===t?3:512===t?2:1;return s(t)-s(e)});for(const t of l){const n=e.layers.get(t);if(512===t){Et(c,n,e,s.carpet);continue}const a=zt(t,e,s,o,h);if(a){c.fillStyle=a;for(let t=0;t+2<n.length;t+=3){const s=e.height-1-n[t+1]-r;c.fillRect(4*(n[t]-i),4*s,4*n[t+2],4)}}}})(this._canvas,this.model,this.palette,this.selected))}_polygon(t){const e=this.model;return t.map(([t,s])=>{const[o,i]=e.toScreen(t,s);return`${o-e.bounds.x},${i-e.bounds.y}`}).join(" ")}_overlay(){const t=this.model,e=this.palette,{bounds:s}=t,o=(e,o)=>{const[i,r]=t.toScreen(e,o);return`${i-s.x},${r-s.y}`};return W`
      <svg class="overlay" viewBox="0 0 ${s.w} ${s.h}" preserveAspectRatio="none">
        ${t.path.map(t=>{const s=[];for(let e=0;e+1<t.points.length;e+=2)s.push(o(t.points[e],t.points[e+1]));return W`<polyline points=${s.join(" ")} fill="none" stroke=${e.path}
            stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"
            stroke-dasharray=${1===t.type?"none":"4 3"} />`})}
        ${t.noGo.map(t=>W`<polygon points=${this._polygon(t)} class="no-go" />`)}
        ${t.noMop.map(t=>W`<polygon points=${this._polygon(t)} class="no-mop" />`)}
        ${t.activeAreas.map(t=>W`<polygon points=${this._polygon(t)} class="active" />`)}
        ${t.walls.map(([t,e,s,i])=>{const[r,n]=[o(t,e).split(","),o(s,i).split(",")];return W`<line x1=${r[0]} y1=${r[1]} x2=${n[0]} y2=${n[1]} class="wall" />`})}
      </svg>`}_markers(){const t=this.model,e=this._matrix(),s=t.rotation,o=t.rooms.filter(t=>!t.hidden).map(t=>{const[s,o]=this._project(e,t.x,t.y),i=this.selected.has(t.id);return B`<div class="label ${i?"selected":""}" style="transform:translate(${s}px, ${o}px) translate(-50%, -50%)">${t.name}</div>`}),i=t.charger?(()=>{const[s,o]=this._project(e,t.charger.x,t.charger.y);return B`<div class="marker charger" style="transform:translate(${s}px, ${o}px)">${Pt}</div>`})():K,r=t.robot?(()=>{const[o,i]=this._project(e,t.robot.x,t.robot.y),r=t.screenAngle(t.robot.angle)+s;return B`<div class="marker robot" style="transform:translate(${o}px, ${i}px) rotate(${r}deg)">${Ht}</div>`})():K;return B`${o}${i}${r}`}render(){if(!this.model||!this.palette)return K;const[t,e]=this._stageSize;return B`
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
    `}};jt.styles=n`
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
    .shapes .handle {
      fill: var(--card-background-color, #fff);
      stroke: var(--primary-color);
      stroke-width: 2.5;
      cursor: nwse-resize;
    }
    .shapes .delete {
      cursor: pointer;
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
      transition: transform 0.9s linear;
      z-index: 2;
    }
    .gesture .robot {
      transition: none;
    }
  `,t([_t({attribute:!1})],jt.prototype,"model",void 0),t([_t({attribute:!1})],jt.prototype,"palette",void 0),t([_t({attribute:!1})],jt.prototype,"selected",void 0),t([_t({attribute:!1})],jt.prototype,"shapes",void 0),t([mt()],jt.prototype,"_scale",void 0),t([mt()],jt.prototype,"_tx",void 0),t([mt()],jt.prototype,"_ty",void 0),t([mt()],jt.prototype,"_gesture",void 0),t([mt()],jt.prototype,"_drag",void 0),t([ft("canvas")],jt.prototype,"_canvas",void 0),jt=t([dt("dc-map-view")],jt);const Dt=["--blue-color","--green-color","--orange-color","--purple-color","--cyan-color","--pink-color","--lime-color","--indigo-color"],Rt=["#2196f3","#4caf50","#ff9800","#9c27b0","#00bcd4","#e91e63","#cddc39","#3f51b5"],Nt=(t,e,s)=>t.getPropertyValue(e).trim()||s;let It=null;const Lt=(t,e)=>{if(It??=document.createElement("canvas").getContext("2d"),!It)return t;It.fillStyle="#000",It.fillStyle=t;const s=String(It.fillStyle);if(s.startsWith("#")){const t=parseInt(s.slice(1),16);return`rgba(${t>>16&255}, ${t>>8&255}, ${255&t}, ${e})`}const o=s.match(/rgba?\(([^)]+)\)/);if(!o)return t;const[i,r,n,a="1"]=o[1].split(",").map(t=>t.trim());return`rgba(${i}, ${r}, ${n}, ${Number(a)*e})`};let Zt=class extends ht{constructor(){super(...arguments),this._error=!1,this._mode="all",this._selected=new Set,this._zones=[],this._repeats=1,this._themeKey=""}_t(t,e){return At(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}willUpdate(t){if((t.has("device")||t.has("hass")&&!this._subscribedTo)&&this._subscribe(),t.has("hass")&&this.hass){const t=`${this.hass.themes?.darkMode}:${this.hass.themes?.theme}`;t!==this._themeKey&&(this._themeKey=t,this._palette=((t,e)=>{const s=getComputedStyle(t),o=Nt(s,"--primary-text-color",e?"#e1e1e1":"#212121"),i=e?.42:.32;return{wall:Lt(o,.8),floor:Lt(Nt(s,"--secondary-text-color","#727272"),.16),carpet:Lt(o,.18),rooms:Dt.map((t,e)=>Lt(Nt(s,t,Rt[e]),i)),selected:Lt(Nt(s,"--primary-color","#03a9f4"),.72),primary:Nt(s,"--primary-color","#03a9f4"),error:Nt(s,"--error-color","#db4437"),info:Nt(s,"--info-color","#039be5"),path:Lt(o,.55),text:o,background:Nt(s,"--card-background-color",e?"#1c1c1c":"#ffffff")}})(this,!!this.hass.themes?.darkMode))}}_subscribe(){var t,e,s,o;this.hass&&this.device&&this.isConnected&&(this._subscribedTo!==this.device.entry_id&&(this._unsubscribe(),this._subscribedTo=this.device.entry_id,this._model=void 0,this._error=!1,this._unsub=(t=this.hass,e=this.device.entry_id,s=0,o=t=>{this._model=new Mt(t.map,{...t.names,...this._roomNames()})},t.connection.subscribeMessage(o,{type:`${vt}/map/subscribe`,entry_id:e,map_index:s})),this._unsub.catch(()=>{this._error=!0,this._subscribedTo=void 0})))}_unsubscribe(){const t=this._unsub;this._unsub=void 0,this._subscribedTo=void 0,t?.then(t=>t()).catch(()=>{})}get _vacuum(){const t=this.device&&(e=this.device,$t(e,"vacuum",void 0,!0));var e;return t?this.hass?.states[t]:void 0}_entity(t,e){const s=this.device&&$t(this.device,t,e);return s?this.hass?.states[s]:void 0}_roomNames(){const t=this._vacuum?.attributes.rooms,e={};for(const s of Object.values(t??{}))for(const t of s)e[String(t.id)]=t.name;return e}_format(t,e){return this.hass?.formatEntityState?.(t,e)??e??t.state}_onTap(t){if("rooms"!==this._mode||!t.detail.room)return;const e=new Set(this._selected);e.has(t.detail.room)?e.delete(t.detail.room):e.add(t.detail.room),this._selected=e}_setMode(t){this._mode=t,"rooms"!==t&&(this._selected=new Set),"zone"!==t&&(this._zones=[]),"zone"!==t||this._zones.length||this._addZone()}_addZone(){if(!this._map||this._zones.length>=5)return;const[t,e]=this._map.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,Ot(t+s,e-s,1500,"zone")]}_onShapeChange(t){this._zones=this._zones.map(e=>e.id===t.detail.id?t.detail:e)}_onShapeDelete(t){this._zones=this._zones.filter(e=>e.id!==t.detail.id)}async _start(){const t=this._vacuum;t&&this.hass&&("paused"===t.state||"all"===this._mode?await yt(this.hass,"start",t.entity_id):"zone"===this._mode&&this._zones.length?await bt(this.hass,"vacuum_clean_zone",t.entity_id,{zone:this._zones.map(Tt),repeats:this._repeats}):"rooms"===this._mode&&this._selected.size&&await bt(this.hass,"vacuum_clean_segment",t.entity_id,{segments:[...this._selected],repeats:this._repeats}))}_call(t){const e=this._vacuum;e&&this.hass&&yt(this.hass,t,e.entity_id)}_setSuction(t){const e=this._entity("select","suction_level");e&&this.hass&&this.hass.callService("select","select_option",{entity_id:e.entity_id,option:t})}_renderStatus(t){const e=t.attributes,s=e.battery_level??e.battery;return B`
      <div class="status">
        <span class="chip state">${this._format(t)}</span>
        ${null!=s?B`<span class="chip">${St("M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",16)} ${s} %</span>`:K}
        ${e.cleaned_area?B`<span class="chip">${St("M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",16)} ${e.cleaned_area} m²</span>`:K}
        ${e.cleaning_time?B`<span class="chip">${St("M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",16)} ${e.cleaning_time} min</span>`:K}
      </div>
    `}_renderSuction(){const t=this._entity("select","suction_level"),e=t?.attributes.options??[];return t&&e.length?B`
      <div class="row">
        <span class="row-label">${St("M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",18)} ${this._t("suction")}</span>
        <div class="segmented">
          ${e.map(e=>B`<button class=${t.state===e?"on":""} @click=${()=>this._setSuction(e)}>${this._format(t,e)}</button>`)}
        </div>
      </div>
    `:K}_renderZoneTools(){return B`
      <div class="zone-tools">
        <span class="hint">${this._t("zone_hint")}</span>
        <button class="chip-button" ?disabled=${this._zones.length>=5} @click=${this._addZone}>
          ${St("M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",18)} ${this._t("add_zone")}
        </button>
      </div>
    `}_renderRepeats(){return B`
      <div class="row">
        <span class="row-label">${St("M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",18)} ${this._t("passes")}</span>
        <div class="segmented">
          ${[1,2,3].map(t=>B`<button class=${this._repeats===t?"on":""} @click=${()=>this._repeats=t}>${t}×</button>`)}
        </div>
      </div>
    `}_renderControls(t){const e="cleaning"===t.state,s="paused"===t.state,o="zone"===this._mode?this._zones.length:this._selected.size,i=s||"all"===this._mode||o>0,r=s?this._t("resume"):"rooms"===this._mode&&o?this._t("clean_rooms",{count:o}):"zone"===this._mode&&o?this._t("clean_zones",{count:o}):this._t("start");return B`
      <div class="controls">
        <div class="segmented modes">
          <button class=${"all"===this._mode?"on":""} @click=${()=>this._setMode("all")}>${this._t("mode_all")}</button>
          <button class=${"rooms"===this._mode?"on":""} @click=${()=>this._setMode("rooms")}>${this._t("mode_rooms")}</button>
          <button class=${"zone"===this._mode?"on":""} @click=${()=>this._setMode("zone")}>${this._t("mode_zone")}</button>
        </div>
        ${"rooms"!==this._mode||o?K:B`<div class="hint">${this._t("select_rooms")}</div>`}
        ${"zone"===this._mode?this._renderZoneTools():K}
        ${"all"!==this._mode?this._renderRepeats():K}
        <div class="actions">
          ${e?B`<button class="main" @click=${()=>this._call("pause")}>${St("M14,19H18V5H14M6,19H10V5H6V19Z")} ${this._t("pause")}</button>`:B`<button class="main" ?disabled=${!i} @click=${this._start}>
                ${St("M8,5.14V19.14L19,12.14L8,5.14Z")} ${r}
              </button>`}
          <button class="secondary" title=${this._t("stop")} @click=${()=>this._call("stop")}>${St("M18,18H6V6H18V18Z")}</button>
          <button class="secondary" title=${this._t("dock")} @click=${()=>this._call("return_to_base")}>${St("M15 13L11 17V14H2V12H11V9L15 13M5 20V16H7V18H17V10.19L12 5.69L7.21 10H4.22L12 3L22 12H19V20H5Z")}</button>
        </div>
        ${this._renderSuction()}
      </div>
    `}render(){if(!this.device)return B`<div class="message">${this._t("no_device")}</div>`;const t=this._vacuum,e=this._model;return B`
      <div class="layout">
      <div class="map-area">
        ${e&&!e.empty?B`<dc-map-view
              .model=${e}
              .palette=${this._palette}
              .selected=${this._selected}
              .shapes=${this._zones}
              @map-tap=${this._onTap}
              @shape-change=${this._onShapeChange}
              @shape-delete=${this._onShapeDelete}
            ></dc-map-view>`:B`<div class="message">${this._error?this._t("map_error"):e?this._t("empty_map"):this._t("loading_map")}</div>`}
        ${t?this._renderStatus(t):K}
        <button class="fab" title=${this._t("reset_view")} @click=${()=>this._map?.resetView()}>${St("M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z")}</button>
      </div>
      ${t?this._renderControls(t):K}
      </div>
    `}};Zt.styles=n`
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
    /* Écran large (PC, tablette paysage) : commandes en colonne à droite. */
    @container (min-width: 820px) {
      .layout {
        flex-direction: row;
      }
      .controls {
        width: 340px;
        flex-shrink: 0;
        border-top: none;
        border-left: 1px solid var(--divider-color);
        overflow-y: auto;
        justify-content: flex-start;
      }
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
    .zone-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .zone-tools .hint {
      text-align: left;
    }
    .chip-button {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid var(--primary-color);
      background: transparent;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    .chip-button[disabled] {
      opacity: 0.4;
      cursor: default;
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
  `,t([_t({attribute:!1})],Zt.prototype,"hass",void 0),t([_t({attribute:!1})],Zt.prototype,"device",void 0),t([mt()],Zt.prototype,"_model",void 0),t([mt()],Zt.prototype,"_error",void 0),t([mt()],Zt.prototype,"_mode",void 0),t([mt()],Zt.prototype,"_selected",void 0),t([mt()],Zt.prototype,"_zones",void 0),t([mt()],Zt.prototype,"_repeats",void 0),t([mt()],Zt.prototype,"_palette",void 0),t([ft("dc-map-view")],Zt.prototype,"_map",void 0),Zt=t([dt("dc-vacuum-view")],Zt);let Bt=class extends ht{setConfig(t){if(!t)throw new Error("Invalid configuration");this._config=t}static getStubConfig(){return{}}getCardSize(){return 8}getGridOptions(){return{columns:12,rows:8,min_columns:6,min_rows:5}}willUpdate(){this.hass&&!this._devices&&(this._devices=[],gt(this.hass).then(t=>this._devices=t).catch(()=>this._devices=[]))}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._config?.entry_id)??t[0];return B`
      <ha-card style=${this._config?.height?`height:${this._config.height}`:""}>
        <dc-vacuum-view .hass=${this.hass} .device=${e}></dc-vacuum-view>
      </ha-card>
    `}};Bt.styles=n`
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
  `,t([_t({attribute:!1})],Bt.prototype,"hass",void 0),t([mt()],Bt.prototype,"_config",void 0),t([mt()],Bt.prototype,"_devices",void 0),Bt=t([dt("dreame-control-card")],Bt);const Wt="dreame_control.panel.device";let qt=class extends ht{constructor(){super(...arguments),this.narrow=!1}willUpdate(){this.hass&&!this._devices&&this._load()}async _load(){this._devices=[];try{this._devices=await gt(this.hass)}catch{this._devices=[]}const t=localStorage.getItem(Wt);this._current=this._devices.find(e=>e.entry_id===t)?.entry_id??this._devices[0]?.entry_id}_select(t){this._current=t.target.value,localStorage.setItem(Wt,this._current)}render(){const t=this._devices??[],e=t.find(t=>t.entry_id===this._current);return B`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">${e?.name??At(this.hass,"title")}</div>
        ${t.length>1?B`<select aria-label=${At(this.hass,"device")} @change=${this._select}>
              ${t.map(t=>B`<option value=${t.entry_id} ?selected=${t.entry_id===this._current}>${t.name}</option>`)}
            </select>`:K}
      </div>
      <div class="content">
        ${this._devices?B`<dc-vacuum-view .hass=${this.hass} .device=${e}></dc-vacuum-view>`:K}
      </div>
    `}};qt.styles=n`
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
  `,t([_t({attribute:!1})],qt.prototype,"hass",void 0),t([_t({type:Boolean,reflect:!0})],qt.prototype,"narrow",void 0),t([mt()],qt.prototype,"_devices",void 0),t([mt()],qt.prototype,"_current",void 0),qt=t([dt("dreame-control-panel")],qt),(()=>{const t=window;t.customCards??=[],t.customCards.some(t=>"dreame-control-card"===t.type)||t.customCards.push({type:"dreame-control-card",name:At(void 0,"card_name"),description:At(void 0,"card_description"),preview:!1})})();
