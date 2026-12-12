import{n as t,a as e,s as i,i as s,_ as o,b as a,r,e as n,t as h,c as d,E as l,l as _,d as c,f as p,p as m,g as u,h as g,u as v,j as b,k as f,m as y,o as $,q as w,v as k,w as x,x as S,y as I,z,A as M,B as P,C as T,D as R,F as D,G as C,H as N,I as j,J as O,K as A,L,M as E,N as q,O as F,P as H,Q as Z,R as U,S as J,T as B,U as G,V,W,X as Q,Y as X,Z as K,$ as Y,a0 as tt,a1 as et,a2 as it,a3 as st,a4 as ot,a5 as at,a6 as rt,a7 as nt,a8 as ht,a9 as dt,aa as lt,ab as _t,ac as ct,ad as pt,ae as mt,af as ut,ag as gt,ah as vt,ai as bt,aj as ft,ak as yt}from"../dreame-control.js";const $t=(t,e)=>{const i=t.carpets?.[e],s=t.carpetEllipses[e]?1:0;if(!i)return{ellipse:s};const[o,a]=[(r=i).reduce((t,e)=>t+e[0],0)/r.length,r.reduce((t,e)=>t+e[1],0)/r.length];var r;const n=t.carpetInfo.find(t=>1===t.objectType&&t.x===o&&t.y===a);return n?null==n.type?{carpetId:n.id,ellipse:s}:{carpetId:n.id,ellipse:s,carpetType:n.type}:{ellipse:s}},wt=(t,e)=>{const i=t.meta?.carpetId;return(null!=i&&-1!==i?e?.carpetInfo.find(t=>1===t.objectType&&t.id===i)?.type:void 0)??t.meta?.carpetType??7},kt=(e,i)=>e.filter(t=>"carpet"===t.style).map(e=>[...t(e),e.meta?.carpetId??-1,e.meta?.ellipse??0,wt(e,i)]),xt=t=>{const e=t.map(t=>t[0]),i=t.map(t=>t[1]);return[Math.min(...e),Math.min(...i),Math.max(...e),Math.max(...i)]},St=t=>[...t.zones.map(t=>({id:e(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:e(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:e(),kind:"line",style:"wall",points:t.slice(0,4)}))],It=t=>{const e=Math.round(t.x-t.width/2),i=Math.round(t.y-t.height/2);return[e,i,e+Math.round(t.width),i+Math.round(t.height)]},zt=t=>({id:t.id,kind:"rect",style:"cleaning-zone",points:It(t),label:t.name,meta:{angle:t.angle,show:t.show_name?1:0}}),Mt=(t,i=[])=>[...St({zones:t.noGo.map(xt),no_mops:t.noMop.map(xt),walls:t.walls}),...(t.carpets??[]).map((i,s)=>({id:e(),kind:"rect",style:"carpet",points:xt(i),meta:$t(t,s)})),...(t.virtualThresholds??[]).map(t=>({id:e(),kind:"line",style:"threshold",points:t.slice(0,4)})),...(t.curtains??[]).map(t=>({id:e(),kind:"line",style:"curtain",points:t.slice(0,4)})),...t.furnitures.map(t=>({id:e(),kind:"rect",style:"furniture",points:[t.x-t.width/2,t.y-t.height/2,t.x+t.width/2,t.y+t.height/2].map(Math.round),meta:{type:t.type,angle:t.angle,scale:t.scale,segmentId:t.segmentId,furnitureId:t.furnitureId,editType:t.editType}})),...i.map(zt)],Pt=e=>e.filter(t=>"furniture"===t.style).map(e=>{const[i,s,o,a]=t(e),r=e.meta??{};return[r.furnitureId??-1,r.type??4,r.segmentId??0,o-i,a-s,Math.round((i+o)/2),Math.round((s+a)/2),r.angle??0,r.scale??1,r.editType??0,1]}),Tt=e=>e.filter(t=>"cleaning-zone"===t.style).map(e=>{const[i,s,o,a]=t(e);return{id:e.id,name:(e.label??"").trim(),x:(i+o)/2,y:(s+a)/2,width:o-i,height:a-s,angle:e.meta?.angle??0,show_name:!!e.meta?.show}}),Rt=(e,i)=>({carpets:kt(e,i),thresholds:e.filter(t=>"threshold"===t.style).map(t),curtains:e.filter(t=>"curtain"===t.style).map(t),furnitures:Pt(e),cleaningZones:Tt(e)}),Dt=e=>{const i=i=>e.filter(t=>t.style===i).map(t);return{walls:i("wall"),zones:i("no-go"),no_mops:i("no-mop")}},Ct=["no-go","no-mop","wall"],Nt=(t,e)=>JSON.stringify(t)===JSON.stringify(e),jt=9961472,Ot=["image/png","image/jpeg","image/gif"];class At extends Error{}class Lt extends Error{}const Et=async t=>{const e=URL.createObjectURL(t);try{const i=new Image;i.src=e;try{await i.decode()}catch{throw new At(t.name)}const s=i.naturalWidth||2e3,o=i.naturalHeight||2e3,[a,r]=((t,e,i=3e3)=>{const s=Math.min(1,i/Math.max(t,e));return[Math.max(1,Math.round(t*s)),Math.max(1,Math.round(e*s))]})(s,o);if(a===s&&r===o&&Ot.includes(t.type)&&t.size<=jt)return{blob:t,width:s,height:o,name:t.name};const n=(t,e,s)=>{const o=document.createElement("canvas");o.width=t,o.height=e;const a=o.getContext("2d");return a&&"image/jpeg"===s&&(a.fillStyle="#fff",a.fillRect(0,0,t,e)),a?.drawImage(i,0,0,t,e),new Promise(t=>o.toBlob(t,s,.85))};return await(async(t,e,i,s,o=9961472)=>{let[a,r]=[e,i];for(let e=0;e<6;e++){for(const i of s&&0===e?["image/png","image/jpeg"]:["image/jpeg"]){const e=await t(a,r,i);if(!e)throw new At;if(e.size<=o)return{blob:e,width:a,height:r,name:"image/png"===i?"plan.png":"plan.jpg"}}[a,r]=[Math.max(1,Math.round(.75*a)),Math.max(1,Math.round(.75*r))]}throw new Lt})(n,a,r,"image/jpeg"!==t.type)}finally{URL.revokeObjectURL(e)}};class qt extends Error{}const Ft=[];let Ht=class extends d{constructor(){super(...arguments),this.floor=l,this._aligning=!1,this._busy=!1,this._frame={shapes:Ft}}t(t,e){return _(this.hass,t,e)}get _saved(){return this.floor.background}isDirty(){return this._aligning&&!c(this._draft,this._saved)}mapPart(){const t=this._draft;return t?this._aligning?(this._frame.of!==t&&(this._frame={of:t,shapes:[p(t)]}),{shapes:this._frame.shapes,background:t}):{shapes:Ft,background:t}:{shapes:Ft}}onFrameChange(t){this._aligning&&this._draft&&this._setDraft(m(this._draft,t))}willUpdate(t){const e=this.model?.floorId;t.has("model")&&void 0!==e&&void 0!==this._floorId&&e!==this._floorId&&(this.isDirty()&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._aligning=!1,this._setDraft(void 0)),void 0!==e&&(this._floorId=e)}_setDraft(t){t!==this._draft&&(this._draft=t,this.dispatchEvent(new CustomEvent("background-change",{bubbles:!0,composed:!0})))}async _save(t){if(!this.hass||!this.device||void 0===this._floorId)return!1;this._busy=!0,this._message=void 0;try{return await u(this.hass,this.device.entry_id,this._floorId,t),!0}catch(t){return this._message={text:this.t("error_prefix",{error:g(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _pick(){const t=this._file,e=t?.files?.[0];t&&(t.value="");const{hass:i,device:s,model:o}=this,a=this._floorId;if(!(e&&i&&s&&o&&void 0!==a))return;if(this.isDirty()&&!confirm(this.t("bg_discard_confirm")))return;let r;this._busy=!0,this._message=void 0;try{const t=await Et(e);if(r=await v(i,t.blob,t.name),this._floorId!==a)throw new qt;const n=b(o,r,t.width,t.height);if(await u(i,s.entry_id,a,n),this._floorId!==a)return;this._aligning=!0,this._setDraft(n),this._message={text:this.t("bg_added")}}catch(t){r&&f(i,r).catch(()=>{});const e=t instanceof qt?this.t("edit_map_changed"):t instanceof At?this.t("bg_unreadable"):t instanceof Lt||"image_too_large"===t.code?this.t("bg_too_large"):this.t("error_prefix",{error:g(t,i)});this._message={text:e,error:!0}}finally{this._busy=!1}}_startAligning(){this._saved&&(this._aligning=!0,this._message=void 0,this._setDraft({...this._saved}))}_cancel(){this._aligning=!1,this._message=void 0,this._setDraft(void 0)}async _confirmAlign(){this._draft&&await this._save(this._draft)&&(this._aligning=!1,this._setDraft(void 0),this._message={text:this.t("bg_saved")})}async _remove(){confirm(this.t("bg_remove_confirm"))&&await this._save(null)&&(this._aligning=!1,this._setDraft(void 0),this._message=void 0)}_opacity(t,e){const i=this._draft??this._saved;if(!i)return;const s={...i,opacity:Number(t.target.value)/100};this._setDraft(s),e&&!this._aligning&&this._save(s).then(()=>{this._draft!==s||this._aligning||this._setDraft(void 0)})}_adjust(t){this._draft&&this._setDraft(t(this._draft))}_renderOpacity(t){const e=Math.round(100*t.opacity);return y`<div class="row">
      <span class="row-label">${this.t("bg_opacity")} · <b>${e} %</b></span>
      <input
        type="range"
        min="5"
        max="100"
        step="5"
        aria-label=${this.t("bg_opacity")}
        .value=${String(e)}
        ?disabled=${this._busy}
        @input=${t=>this._opacity(t,!1)}
        @change=${t=>this._opacity(t,!0)}
      />
    </div>`}_renderAlign(t){const e=(t,e,i)=>y`<button class="btn icon-only" title=${this.t(t)} aria-label=${this.t(t)} @click=${()=>this._adjust(i)}>${w(e)}</button>`;return y`
      <div class="hint">${this.t("bg_align_hint")}</div>
      <div class="row">
        <span class="row-label">${this.t("bg_rotation")} · <b>${t.angle}°</b></span>
        <div class="rotation">
          ${e("bg_rotate_left",R,t=>T(t,90))}
          <input
            type="range"
            min="-180"
            max="180"
            step="0.5"
            aria-label=${this.t("bg_rotation")}
            .value=${String(t.angle)}
            @input=${t=>this._adjust(e=>({...e,angle:$(Number(t.target.value))}))}
          />
          ${e("bg_rotate_right",D,t=>T(t,-90))}
        </div>
      </div>
      <div class="item">
        <div class="grow title">${this.t("bg_size")}</div>
        ${e("bg_smaller",N,t=>C(t,1/1.02))}
        ${e("bg_larger",j,t=>C(t,1.02))}
        <button
          class="btn outline"
          @click=${()=>this.model&&this._adjust(t=>({...b(this.model,t.image_id,t.width,t.height),opacity:t.opacity}))}
        >
          ${w(k,18)} ${this.t("bg_fit")}
        </button>
      </div>
      ${this._renderOpacity(t)}
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy||!this.isDirty()} @click=${this._confirmAlign}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("cancel")} aria-label=${this.t("cancel")} ?disabled=${this._busy} @click=${this._cancel}>${w(S)}</button>
      </div>
    `}render(){const t=this._saved,e=this._draft??t,i=!!this.model&&!this.model.empty&&!this._busy;return y`
      <input type="file" accept="image/*" hidden @change=${this._pick} />
      <div class="hint">${this.t("bg_intro")}</div>
      ${this._aligning&&e?this._renderAlign(e):e?y`${this._renderOpacity(e)}
              <div class="actions">
                <button class="btn outline" ?disabled=${!i} @click=${this._startAligning}>${w(I,18)} ${this.t("bg_adjust")}</button>
                <button class="btn outline" ?disabled=${!i} @click=${()=>this._file?.click()}>${w(z,18)} ${this.t("bg_replace")}</button>
                <button class="btn icon-only" title=${this.t("bg_remove")} aria-label=${this.t("bg_remove")} ?disabled=${!i} @click=${this._remove}>
                  ${w(M)}
                </button>
              </div>`:y`<div class="actions">
              <button class="btn primary" ?disabled=${!i} @click=${()=>this._file?.click()}>${w(z,18)} ${this.t("bg_choose")}</button>
            </div>`}
      ${P(this._message)}
    `}};Ht.styles=[i,s`
      /* Quart de tour, réglage fin, quart de tour : sur une ligne. */
      .rotation {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rotation input {
        flex: 1;
        min-width: 0;
      }
    `],o([a({attribute:!1})],Ht.prototype,"hass",void 0),o([a({attribute:!1})],Ht.prototype,"device",void 0),o([a({attribute:!1})],Ht.prototype,"model",void 0),o([a({attribute:!1})],Ht.prototype,"floor",void 0),o([r()],Ht.prototype,"_draft",void 0),o([r()],Ht.prototype,"_aligning",void 0),o([r()],Ht.prototype,"_busy",void 0),o([r()],Ht.prototype,"_message",void 0),o([n("input[type=file]")],Ht.prototype,"_file",void 0),Ht=o([h("dc-background-editor")],Ht);const Zt={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},Ut=["cleaning","paused","returning"];let Jt=class extends d{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewing=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,e){return _(this.hass,t,e)}async _reload(){if(this.hass&&this.device)try{this._info=await O(this.hass,this.device.entry_id)}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}}_retry(){this._message=void 0,this._reload()}_vacuum(){return A(this.hass,this.device)}_mapName(t){const e=this._vacuum()?.attributes.maps;return e?.find(e=>e.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){return t?L(this.hass,t,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(t){const e=this._vacuum();return e&&"unavailable"!==e.state?Ut.includes(e.state):t.running}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,e){if(this._preview?.mapId===t.map_id&&this._preview.index===e.index)return void this.clearPreview();this._preview={mapId:t.map_id,index:e.index};const i=++this._previewSeq;this._previewing=!0,this._message=void 0;try{const i=await E(this.hass,this.device.entry_id,t.map_id,e.index,e.name);if(this._preview?.mapId!==t.map_id||this._preview.index!==e.index)return;this._emitPreview({model:new q(i.map,F(i.map,i.names,this._vacuum())),label:`${this._mapName(t)} · ${this._date(e.ts)}`})}catch(i){if(this._preview?.mapId!==t.map_id||this._preview.index!==e.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:g(i,this.hass)}),error:!0},"recovery_changed"===i.code&&await this._reload()}finally{i===this._previewSeq&&(this._previewing=!1)}}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const t=++this._previewSeq;this._previewing=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new q(t.map,t.names,!1,!0),label:this._t("wifi_map")})}catch(t){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}finally{t===this._previewSeq&&(this._previewing=!1)}}async _deleteMap(t,e){if(this._blocked)return;this._busy=!0;let i=0;try{i=H(await Z(this.hass,this.device),t.map_id).length}catch{}finally{this._busy=!1}i+=(U(this._vacuum())??[]).filter(e=>e.rooms.length>0&&e.mapId===t.map_id).length,await this._do({op:"delete",map_id:t.map_id},i?this._t("delete_map_confirm_schedules",{name:e,count:i}):this._t("delete_map_confirm",{name:e}))}async _fullMapping(){const t=this.device?.entities.button?.start_mapping;if(t&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:t}),this._message={text:this._t("full_mapping_started")}}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(t,e,i){if(!e||confirm(e)){this._busy=!0,this._message=void 0;try{let e=null;try{e=await J(this.hass,this.device.entry_id,t)}catch(e){const i=e.code;if("restore"!==t.op||"backup_failed"!==i)throw e;if(!confirm(this._t("restore_without_backup_confirm",{error:g(e)})))return;await J(this.hass,this.device.entry_id,{...t,skip_backup:!0})}this._message={text:!1===e?.confirmed?this._t("saved_unconfirmed"):i??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0},"recovery_changed"===t.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}get _blocked(){return this._busy||this._previewing}_renderMap(t,e){const i=this._mapName(t),s=this._running(e);return y`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?y`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${t=>this._name=t.target.value}
              />`:y`<div class="title">${i}</div>`}
          ${t.selected?y`<div class="sub">${this._t("map_active")}</div>`:B}
        </div>
        ${this._renaming===t.map_id?y`<button class="btn primary" ?disabled=${this._blocked||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:y`
              ${e.multi_map&&!t.selected?y`<button class="btn" ?disabled=${this._blocked} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:B}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=i)}>${this._t("rename")}</button>
              ${e.maps.length>1?y`<button class="btn danger" ?disabled=${this._blocked} @click=${()=>this._deleteMap(t,i)}>${this._t("delete")}</button>`:B}
            `}
      </div>
      ${e.can_recover&&t.recovery.length?y`<div class="row-label">${this._t("recovery_title",{name:i})}</div>
            <div class="list">
              ${t.recovery.map(e=>{const i=this._preview?.mapId===t.map_id&&this._preview.index===e.index;return y`<div class="item ${i?"active":""}">
                  <button class="grow row-button" aria-pressed=${i?"true":"false"} @click=${()=>this._togglePreview(t,e)}>
                    <div class="title">${this._date(e.ts)}</div>
                    <div class="sub">${this._t(Zt[e.type]??"recovery_auto")}</div>
                  </button>
                  ${i?y`<button
                        class="btn primary"
                        ?disabled=${this._blocked||s}
                        @click=${i=>{i.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:e.index,...e.name?{name:e.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:y`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:B}
    `}render(){const t=this._info;if(!t)return this._message?.error?y`${P(this._message)}
            <button class="btn" @click=${()=>this._retry()}>${this._t("reload")}</button>`:y`<div class="hint center">…</div>`;const e=this._running(t);return y`
      <div class="list">${t.maps.map(e=>this._renderMap(e,t))}</div>
      ${e?y`<div class="hint">${this._t("maps_running")}</div>`:B}
      ${this.device?.capabilities?.wifi_map?y`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._blocked} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?y`<div class="hint">${this._t("wifi_legend")}</div>`:B}`:B}
      <button
        class="btn outline"
        ?disabled=${this._blocked||e}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping?y`<button class="btn outline" ?disabled=${this._blocked||e} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`:B}
      ${P(this._message)}
    `}};Jt.styles=[i,s`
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
    `],o([a({attribute:!1})],Jt.prototype,"hass",void 0),o([a({attribute:!1})],Jt.prototype,"device",void 0),o([r()],Jt.prototype,"_info",void 0),o([r()],Jt.prototype,"_preview",void 0),o([r()],Jt.prototype,"_renaming",void 0),o([r()],Jt.prototype,"_name",void 0),o([r()],Jt.prototype,"_busy",void 0),o([r()],Jt.prototype,"_previewing",void 0),o([r()],Jt.prototype,"_message",void 0),Jt=o([h("dc-maps-panel")],Jt);const Bt=t=>new Map(t.map((t,e)=>[t,e+1])),Gt=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","mop_type","order"],Vt=2e4,Wt=[],Qt=()=>({rooms:G,action:void 0,name:"",ordering:!1,picked:[]});class Xt{constructor(t,e){this._host=t,this._deps=e,this._s=Qt(),this._orderMemo={map:new Map,set:G},this._splitShapes={shapes:[]},t.addController(this)}hostConnected(){}_set(t){this._s={...this._s,...t},this._host.requestUpdate()}get _rooms(){return this._s.rooms}set _rooms(t){this._set({rooms:t})}get _roomAction(){return this._s.action}set _roomAction(t){this._set({action:t})}get _name(){return this._s.name}set _name(t){this._set({name:t})}get _splitLine(){return this._s.splitLine}set _splitLine(t){this._set({splitLine:t})}get _ordering(){return this._s.ordering}set _ordering(t){this._set({ordering:t})}get _picked(){return this._s.picked}set _picked(t){this._set({picked:t})}get _orderPending(){return this._s.orderPending}set _orderPending(t){this._set({orderPending:t})}get _roomPending(){return this._s.roomPending}set _roomPending(t){this._set({roomPending:t})}reset(){this._set({rooms:G,action:void 0,splitLine:void 0,ordering:!1,picked:[]})}floorChanged(){this._set({...Qt(),name:this._s.name,splitLine:void 0,orderPending:void 0,roomPending:void 0})}modelChanged(t){var e,i;this._s.orderPending&&(e=this._s.orderPending.ids,i=t.rooms,e.every((t,e)=>i.find(e=>e.id===t)?.order===e+1))&&(this._s={...this._s,orderPending:void 0})}select(t){this._rooms=new Set([t])}mapState(){if(this._ordering){const t=this._memo(this._picked);return{shapes:Wt,selected:t.set,hideRestrictions:!1,order:t.map}}const t=this._splitLine;this._splitShapes.line!==t&&(this._splitShapes={line:t,shapes:t?[t]:Wt});const e=this._orderPending&&Date.now()<this._orderPending.until?this._memo(this._orderPending.ids).map:void 0;return{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1,order:e}}_memo(t){return this._orderMemo.ids!==t&&(this._orderMemo={ids:t,map:Bt(t),set:new Set(t)}),this._orderMemo}onMapTap(t){if(!t.room)return;if(this._ordering)return void(this._room(t.room)?.hidden||(this._picked=(e=this._picked,i=t.room,e.includes(i)?e.filter(t=>t!==i):[...e,i])));var e,i;if("split"===this._roomAction)return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):(s.add(t.room),s.size>2&&s.delete(s.values().next().value)),this._set({rooms:s,action:void 0})}onSplitChange(t){this._splitLine=t}onSplitDelete(){this._set({splitLine:void 0,action:void 0})}_room(t){return this._host.model?.rooms.find(e=>e.id===t)}_startAction(t){this._roomAction=t,this._deps.message(void 0);const[e]=[...this._rooms];if("rename"===t&&(this._name=this._room(e)?.name??""),"split"===t){const t=this._room(e);t&&(this._splitLine={...V(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this._host.hass||!this._host.device)return;const e=[...this._rooms];let i;if("rename"===this._roomAction&&this._name.trim()&&(i={op:"rename",segment:e[0],name:this._name.trim()}),"merge"===this._roomAction&&2===e.length&&(i={op:"merge",segments:e}),"split"===this._roomAction&&this._splitLine&&(i={op:"split",segment:e[0],line:t(this._splitLine)}),!i)return;const s=this._deps.mapId();let o=!0;const a=await this._deps.act(async()=>{let t;try{t=await W(this._host.hass,this._host.device.entry_id,i,!1,s)}catch(e){if("backup_failed"!==e.code||!confirm(this._deps.t("backup_failed_confirm",{error:g(e)})))throw e;t=await W(this._host.hass,this._host.device.entry_id,i,!0,s)}o=!1!==t?.confirmed},this._deps.t("room_sent"));a&&!o&&this._deps.message({text:this._deps.t("saved_unconfirmed")}),a&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=G)}get _orderSupported(){const t=this._host.device?.entities;return!!t?.switch?.cleaning_sequence||Object.keys(t?.select??{}).some(t=>/^room_\d+_order$/.test(t))}_startOrdering(){this._deps.floorSelected()&&(this._ordering=!0,this._picked=[],this._rooms=G,this._roomAction=void 0,this._splitLine=void 0,this._deps.message(void 0))}_cancelOrdering(){this._ordering=!1,this._picked=[]}async _saveOrder(){if(!this._host.model||!this._picked.length||!this._deps.floorSelected())return;const t=((t,e)=>{const i=e.filter(t=>!t.hidden),s=new Set(i.map(t=>t.id)),o=t.filter(t=>s.has(t)),a=t=>t.order>0?t.order:Number.MAX_SAFE_INTEGER,r=i.filter(t=>!o.includes(t.id)).sort((t,e)=>a(t)-a(e)||t.id-e.id).map(t=>t.id);return[...o,...r]})(this._picked,this._host.model.rooms);await this._deps.settingCall({setting:"cleaning_sequence",segments:t})&&(this._deps.message({text:this._deps.t("order_saved")}),this._orderPending={ids:t,until:Date.now()+Vt},this._ordering=!1,this._picked=[])}_orderNames(t){return t.map((t,e)=>`${e+1}. ${this._room(t)?.name??`#${t}`}`).join(" → ")}_renderOrdering(){return y`
      <div class="hint">${this._deps.t("order_hint")}</div>
      ${Q(this._host.model?.rooms??[],this._memo(this._picked).set,this._deps.t("order_title"),t=>this.onMapTap(t))}
      <div class="title" role="status" aria-live="polite">${this._picked.length?this._orderNames(this._picked):B}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._deps.busy()||!this._picked.length} @click=${()=>this._saveOrder()}>${this._deps.t("save")}</button>
        <button class="btn" @click=${()=>this._cancelOrdering()}>${this._deps.t("cancel")}</button>
      </div>
    `}_renderOrderSummary(){const t=(this._host.model?.rooms??[]).filter(t=>t.order>0).sort((t,e)=>t.order-e.order);return y`<div class="row-label group">${this._deps.t("order_title")}</div>
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${t.length?this._orderNames(t.map(t=>t.id)):this._deps.t("order_none")}</span>
        <button class="btn outline" ?disabled=${this._deps.busy()} @click=${()=>this._startOrdering()}>${this._deps.t("order_set")}</button>
      </div>
      ${this._host.device?.entities.switch?.cleaning_sequence?y`<div class="list">${this._deps.control("switch","cleaning_sequence")}</div>`:B}`}render(){if(this._ordering)return this._renderOrdering();const t=[...this._rooms],e=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),i=this._roomAction;return y`
      <div class="hint">${t.length?e:this._deps.t("rooms_hint")}</div>
      ${"split"===i?B:Q(this._host.model?.rooms??[],this._rooms,this._deps.t("tool_rooms"),t=>this.onMapTap(t))}
      ${t.length?y`<div class="actions">
            ${1===t.length?y`<button class="btn ${"rename"===i?"primary":""}" @click=${()=>this._startAction("rename")}>${this._deps.t("rename")}</button>
                  <button class="btn ${"split"===i?"primary":""}" @click=${()=>this._startAction("split")}>${this._deps.t("split")}</button>`:y`<button class="btn ${"merge"===i?"primary":""}" @click=${()=>this._startAction("merge")}>${this._deps.t("merge")}</button>`}
          </div>`:B}
      ${"rename"===i?y`<input type="text" aria-label=${this._deps.t("rename")} .value=${this._name} @input=${t=>this._name=t.target.value} />`:B}
      ${"split"===i?y`<div class="hint">${this._deps.t("split_hint")}</div>`:B}
      ${"merge"===i?y`<div class="hint">${this._deps.t("merge_hint",{rooms:e})}</div>`:B}
      ${i?y`<div class="actions">
            <button class="btn primary big" ?disabled=${this._deps.busy()||"rename"===i&&(!this._name.trim()||this._name.trim()===this._room(t[0])?.name)} @click=${()=>this._applyRoom()}>${this._deps.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this._deps.t("cancel")}</button>
          </div>`:B}
      ${1!==t.length||i?B:this._deps.onSelectedFloor()?this._renderRoomSettings(t[0]):y`<div class="hint">${this._deps.t("floor_not_selected")}</div>`}
      ${i?B:this._renderHiddenRooms()}
      ${t.length?B:this._renderRoomOptions()}
      <div class="hint">${this._deps.t("rooms_safety")}</div>
    `}_sendRoomSetting(t,e){this._roomPending=t,this._deps.settingCall(e).then(e=>{e||this._roomPending!==t||(this._roomPending=void 0)})}_roomState(){const t=this._roomPending;if(t&&Date.now()<t.until)return t;const e=this._host.model?.rooms??[];return{hidden:new Set(e.filter(t=>t.hidden).map(t=>t.id)),floors:new Map(e.map(t=>[t.id,[t.floorMaterial,t.floorDirection]])),until:0}}_toggleHidden(t){if(!this._deps.floorSelected())return;const e=this._roomState(),i=new Set(e.hidden);i.has(t)?i.delete(t):i.add(t),this._sendRoomSetting({...e,hidden:i,until:Date.now()+Vt},{setting:"hidden_segments",segments:[...i]})}_setFloor(t,e,i){if(!this._deps.floorSelected())return;const s=this._roomState(),o=new Map(s.floors);o.set(t,[e,i]);const a={};for(const[t,[e,i]]of o)e&&(a[String(t)]=[e,i??0]);this._sendRoomSetting({...s,floors:o,until:Date.now()+Vt},{setting:"floor_material",material:a})}_renderHiddenRooms(){if(!this._deps.cap("segment_visibility"))return B;const t=this._roomState().hidden,e=(this._host.model?.rooms??[]).filter(e=>t.has(e.id));return e.length?y`<div class="row-label group">${this._deps.t("hidden_rooms")}</div>
      <div class="actions">
        ${e.map(t=>y`<button class="btn outline" ?disabled=${this._deps.busy()} @click=${()=>this._toggleHidden(t.id)}>
              ${this._deps.t("show_room",{room:t.name||`#${t.id}`})}
            </button>`)}
      </div>`:B}_renderRoomExtras(t){const e=this._host.model?.rooms.find(e=>e.id===t);if(!e)return B;const i=this._roomState(),s=i.hidden.has(t),[o,a]=i.floors.get(t)??[e.floorMaterial,e.floorDirection];return y`
      <div class="list">
        ${this._deps.control("select",`room_${t}_name`,this._deps.t("room_type"))}
        ${this._deps.cap("segment_visibility")?y`<div class="item">
              <div class="grow title">${this._deps.t("hide_room")}</div>
              ${X(s,()=>this._toggleHidden(t),this._deps.t("hide_room"))}
            </div>`:B}
      </div>
      ${this._deps.cap("floor_material")?y`${K(B,this._deps.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,e])=>({value:t,label:this._deps.t(e)})),o,e=>this._setFloor(t,e,a))}
          ${1===o&&this._deps.cap("floor_direction_cleaning")?K(B,this._deps.t("floor_direction"),[{value:0,label:this._deps.t("floor_horizontal")},{value:90,label:this._deps.t("floor_vertical")}],a??0,e=>this._setFloor(t,1,e)):B}`:B}
    `}_renderRoomSettings(t){const e=Gt.map(e=>this._deps.control("select",`room_${t}_${e}`)).filter(t=>t!==B);return y`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this._deps.t("room_settings")}</div>
      ${e.length?y`<div class="list">${e}</div>`:y`<div class="hint">${this._deps.t("room_settings_off")}</div>`}
      <div class="list">${this._deps.control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return y`${this._orderSupported?this._renderOrderSummary():B}<div class="list">
      ${this._deps.control("switch","customized_cleaning")}
      ${this._deps.control("select","selected_map")}
    </div>`}}const Kt=["rooms","maps","background"],Yt=t=>Kt.includes(t)?"map":"zones",te=2e4,ee=[];let ie=class extends Y{constructor(){super(...arguments),this._tool="no-go",this._folded=!1,this._lastTool={zones:"no-go",map:"rooms"},this._shapes=[],this._dirty=!1,this._roomsTool=new Xt(this,{t:(t,e)=>this.t(t,e),act:(t,e)=>this._act(t,e),busy:()=>this._busy,message:t=>this._message=t,mapId:()=>this._mapId,floorSelected:()=>this._floorSelected(),onSelectedFloor:()=>tt(this.model?.floorId,this.vacuum),settingCall:t=>this._settingCall(t),cap:t=>this._cap(t),control:(t,e,i)=>this._control(t,e,i)}),this._furnitureType=4,this._zoneName=""}isDirty(){return this._dirty||!!this._background?.isDirty()}willUpdate(t){if(t.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._roomsTool.floorChanged()),t.has("model")&&this.model&&this._roomsTool.modelChanged(this.model),t.has("model")&&this.model&&(this._mapId=this.model.floorId),(t.has("model")||t.has("localFloor"))&&this.model&&!this._dirty){const t=Dt(this._modelShapes());if(this._pending&&Date.now()<this._pending.until&&!Nt(t,this._pending.data))return;this._pending=void 0;Nt(t,Dt(this._shapes))&&JSON.stringify(Rt(this._modelShapes(),this.model))===JSON.stringify(Rt(this._shapes,this.model))||(this._shapes=this._modelShapes())}}_modelShapes(){return this.model?Mt(this.model,et(this.localFloor)):[]}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if(this._folded)return{shapes:ee,selected:G,hideRestrictions:!1};if("background"===this._tool){const t=this._background?.mapPart();return{shapes:t?.shapes??ee,selected:G,hideRestrictions:!1,background:t?.background}}return"maps"===this._tool?{shapes:ee,selected:G,hideRestrictions:!1,override:this._preview}:"rooms"===this._tool?this._roomsTool.mapState():{shapes:this._shapes,selected:G,hideRestrictions:!0}}onMapTap(t){this._folded||"rooms"!==this._tool||this._roomsTool.onMapTap(t)}onShapeChange(t){this._folded||("background"!==t.style?"split"!==t.style?(this._shapes=this._shapes.map(e=>e.id===t.id?t:e),this._dirty=!0):this._roomsTool.onSplitChange(t):this._background?.onFrameChange(t))}onShapeDelete(t){this._folded||("split"!==t.style?(this._shapes=this._shapes.filter(e=>e.id!==t.id),this._dirty=!0):this._roomsTool.onSplitDelete())}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(t){this._setTool("rooms"),this._roomsTool.select(t)}_setTool(t){t!==this._tool&&this._background?.isDirty()&&!confirm(this.t("bg_discard_confirm"))||(this._tool=t,this._lastTool[Yt(t)]=t,this._folded=!1,this._preview=void 0,this._roomsTool.reset(),this._message=void 0)}_add(){if(!this.mapView)return;const[t,i]=this.mapView.centerMm();if("cleaning-zone"===this._tool){const e=this._zoneName.trim();if(this._zoneNameProblem(e))return;return this._shapes=[...this._shapes,{...it(t,i,1200,"cleaning-zone"),label:e,meta:{angle:0,show:0}}],this._zoneName="",void(this._dirty=!0)}if("furniture"===this._tool){const s=st.find(t=>t.type===this._furnitureType),[o,a]=this.model?this.model.toScreen(t,i):[0,0],r=this.model?.roomAt(o,a)??0;return this._shapes=[...this._shapes,{id:e(),kind:"rect",style:"furniture",points:[t-s.w/2,i-s.h/2,t+s.w/2,i+s.h/2].map(Math.round),meta:{type:s.type,angle:0,scale:1,segmentId:r,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const s="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?V(t,i,1e3,this._tool):it(t,i,1e3,this._tool);this._shapes=[...this._shapes,s],this._dirty=!0}_discard(){this.model&&(this._shapes=this._modelShapes()),this._dirty=!1,this._message=void 0}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const t=this._mapId,e=Dt(this._shapes),i=((t,e)=>!t||!Nt(Dt(Mt(t)),e))(this.model,e);if(i&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const s=this.model?Rt(this._modelShapes(),this.model):void 0,o=Rt(this._shapes,this.model),a=t=>!!s&&JSON.stringify(s[t])!==JSON.stringify(o[t]);if((a("furnitures")||a("curtains"))&&!confirm(this.t("experimental_confirm")))return;const r={...a("furnitures")?{furnitures:o.furnitures}:{},...a("curtains")?{curtains:o.curtains}:{},...a("carpets")?{carpets:o.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...a("thresholds")?{virtual_thresholds:o.thresholds}:{}};this._busy=!0,this._message=void 0;let n=!1;try{const s=i?await ot(this.hass,this.device.entry_id,e,t):void 0;n=i,Object.keys(r).length&&await this._saveObjects(r,t),a("cleaningZones")&&void 0!==t&&await at(this.hass,this.device.entry_id,t,o.cleaningZones),this._message={text:!1===s?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},i&&this._mapId===t&&(this._pending={data:e,until:Date.now()+te}),this._dirty=!1,this._history=void 0}catch(i){const s=g(i,this.hass);this._message={text:n?this.t("saved_partial",{error:s}):this.t("error_prefix",{error:s}),error:!0},n&&this._mapId===t&&(this._pending={data:e,until:Date.now()+te})}finally{this._busy=!1}}async _saveObjects(t,e){try{await rt(this.hass,this.device.entry_id,t,e)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:g(i)})))throw i;await rt(this.hass,this.device.entry_id,t,e,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._act(async()=>{this._history=await nt(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;if(!confirm(this.t(this._dirty?"restore_discard_confirm":"restore_zones_confirm")))return;const e=this._mapId;let i=!0;const s=await this._act(async()=>{i=!1!==(await ht(this.hass,this.device.entry_id,t.id))?.confirmed},this.t("restored"));if((!s||this._mapId===e)&&s){i||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:t.data,until:Date.now()+te},this._dirty=!1,this._history=void 0;const e=(this.model?this._modelShapes():this._shapes).filter(t=>!Ct.includes(t.style));this._shapes=[...St(t.data),...e]}}_control(t,e,i){const s=this.device?.entities[t]?.[e],o=s?this.hass?.states[s]:void 0;return this.hass&&dt(o)?lt(this.hass,o,i??_t(o,this.device?.name)):B}_cap(t){return!!this.device?.capabilities?.[t]}async _settingCall(t){return!(!this.hass||!this.device)&&this._act(()=>ct(this.hass,this.device.entry_id,t,this.model?.floorId),this.t("room_sent"))}_floorSelected(){return!!tt(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,e={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),i="furniture"===this._tool||"curtain"===this._tool;return y`
      ${i?y`<div class="message">${this.t("experimental_hint")}</div>`:B}
      ${"furniture"===this._tool?y`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${t=>this._furnitureType=Number(t.target.value)}>
              ${st.map(t=>y`<option value=${t.type} ?selected=${t.type===this._furnitureType}>${this.t(t.label)}</option>`)}
            </select>
          </div>`:B}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${w(j,18)} ${e}</button>
      </div>
      ${this._renderSaveRow()}
      ${"carpet"===this._tool?this._renderCarpets():B}
    `}_renderSaveRow(){const t=this._zonesProblem();return y`${t?y`<div class="hint" role="alert">${this.t(t)}</div>`:B}
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy||!!t} @click=${this._save}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${w(S)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${w(pt)}</button>
      </div>
      ${this._history?this._renderHistory():B}`}_zoneNameProblem(t,e){const i=mt(t);if(!i)return"zone_name_empty";return this._shapes.some(t=>"cleaning-zone"===t.style&&t.id!==e&&mt(t.label??"")===i)?"zone_name_taken":void 0}_zonesProblem(){return this._shapes.filter(t=>"cleaning-zone"===t.style).map(t=>this._zoneNameProblem(t.label??"",t.id)).find(Boolean)}_updateZone(t,e){this._shapes=this._shapes.map(i=>i.id===t?{...i,...e,meta:{...i.meta,...e.meta}}:i),this._dirty=!0}_renderCleaningZones(){const t=this._shapes.filter(t=>"cleaning-zone"===t.style),e=this._zoneName.trim(),i=e?this._zoneNameProblem(e):void 0;return y`
      <div class="hint">${this.t("cleaning_zone_hint")}</div>
      <div class="actions" style="align-items:center">
        <input
          type="text"
          style="flex:1;min-width:0"
          maxlength=${ut}
          aria-label=${this.t("zone_name")}
          placeholder=${this.t("zone_name")}
          .value=${this._zoneName}
          @input=${t=>this._zoneName=t.target.value}
          @keydown=${t=>"Enter"===t.key&&this._add()}
        />
        <button class="btn outline" ?disabled=${!e||!!i} @click=${this._add}>${w(j,18)} ${this.t("add_cleaning_zone")}</button>
      </div>
      ${i?y`<div class="hint" role="alert">${this.t(i)}</div>`:B}
      ${t.length?y`<div class="list">
            ${t.map(t=>{const e=!!t.meta?.show,i=this.t(e?"hide_zone_name":"show_zone_name");return y`<div class="item">
                <input
                  type="text"
                  class="grow"
                  maxlength=${ut}
                  aria-label=${this.t("zone_name")}
                  .value=${t.label??""}
                  @input=${e=>this._updateZone(t.id,{label:e.target.value})}
                />
                <button class="btn icon-only" title=${i} aria-label=${i} aria-pressed=${e?"true":"false"} @click=${()=>this._updateZone(t.id,{meta:{show:e?0:1}})}>
                  ${w(e?gt:vt)}
                </button>
              </div>`})}
          </div>`:y`<div class="hint">${this.t("cleaning_zones_none")}</div>`}
      ${this._renderSaveRow()}
    `}_carpetRoom(t){const e=this.model;if(!e)return"";const[i,s]=e.toScreen(t.x,t.y),o=e.rooms.find(t=>t.id===e.roomAt(i,s));return o?` · ${o.name}`:""}_carpetSetting(t,e,i){return!!this._floorSelected()&&(this._settingCall({setting:t,carpet_id:e.id,object_type:e.objectType,value:i}),!0)}_renderCarpets(){const t=this.model?.carpetInfo??[],e=this._cap("carpet_type"),i=this._cap("carpet_recognition");if(!t.length||!e&&!i)return B;const s=[5,6,7,...this._cap("floor_mats")?[8]:[]],o=[0,1,2,3,4,5,6],a=(t,e,i,s,o)=>y`<label class="item">
        <span class="grow sub">${t}</span>
        <select
          ?disabled=${this._busy}
          @change=${t=>{const e=t.target;o(Number(e.value))||(e.value=null==i?"":String(i))}}
        >
          ${null!=i&&e.includes(i)?B:y`<option value="" selected disabled>—</option>`}
          ${e.map(t=>y`<option value=${t} ?selected=${t===i}>${this.t(`${s}${t}`)}</option>`)}
        </select>
      </label>`;return y`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${t.map((t,r)=>y`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:r+1})}${this._carpetRoom(t)}${0===t.objectType?y` <span class="sub">(${this.t("carpet_detected")})</span>`:B}</div>
          </div>
          ${e?a(this.t("carpet_type_label"),s,t.type,"carpet_type_",e=>this._carpetSetting("carpet_type",t,e)):B}
          ${i?a(this.t("carpet_cleaning_label"),o,t.cleaning,"carpet_cleaning_",e=>this._carpetSetting("carpet_cleaning",t,e)):B}
        </div>`)}
    `}_renderHistory(){const t=(this._history??[]).filter(t=>null!=t.map_id&&(void 0===this._mapId||t.map_id===this._mapId||!t.floor_key&&t.map_id===this.model?.mapId)),e=tt(this.model?.floorId,this.vacuum);return y`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length&&!e?y`<div class="hint">${this.t("floor_not_selected")}</div>`:B}
      ${t.length?y`<div class="list">
            ${t.map(t=>y`<div class="item">
                <div class="grow">
                  <div class="title">${L(this.hass,t.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy||!e} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:y`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!bt(this.hass))return y`<div class="hint center">${this.t("admin_only")}</div>`;const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?.furnituresSupported?[["furniture",this.t("tool_furniture")]]:[],...this.model?[["cleaning-zone",this.t("tool_cleaning_zone")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")],["background",this.t("tool_background")]],e=this._folded?void 0:Yt(this._tool),i=t=>e===t?this._folded=!0:this._setTool(this._lastTool[t]),s=(s,o,a)=>{const r=t.filter(([t])=>Yt(t)===s);return y`<div class="block">
        ${ft(this.t(o),void 0,this.t(a),e===s,`dc-edit-${s}`,()=>i(s))}
        ${yt(e===s,`dc-edit-${s}`,y`<div class="segmented">
              ${r.map(([t,e])=>y`<button class=${this._tool===t?"on":""} aria-pressed=${this._tool===t?"true":"false"} @click=${()=>this._setTool(t)}>${e}</button>`)}
            </div>
            ${s===Yt(this._tool)?this._renderTool():B}`)}
        ${s===Yt(this._tool)?P(this._message):B}
      </div>`};return y`${s("zones","zone_tools_title","zone_tools_desc")} ${s("map","map_tools_title","map_tools_desc")}`}_renderTool(){return y`${"maps"===this._tool?y`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._roomsTool.render():"background"===this._tool?y`<dc-background-editor
                .hass=${this.hass}
                .device=${this.device}
                .model=${this.model}
                .floor=${this.localFloor}
                @background-change=${()=>this.requestUpdate()}
              ></dc-background-editor>`:"cleaning-zone"===this._tool?this._renderCleaningZones():this._renderRestrictions()}`}};ie.styles=i,o([r()],ie.prototype,"_tool",void 0),o([r()],ie.prototype,"_folded",void 0),o([n("dc-background-editor")],ie.prototype,"_background",void 0),o([r()],ie.prototype,"_shapes",void 0),o([r()],ie.prototype,"_dirty",void 0),o([r()],ie.prototype,"_history",void 0),o([r()],ie.prototype,"_preview",void 0),o([r()],ie.prototype,"_furnitureType",void 0),o([r()],ie.prototype,"_zoneName",void 0),ie=o([h("dc-editor-section")],ie);export{ie as DcEditorSection};
