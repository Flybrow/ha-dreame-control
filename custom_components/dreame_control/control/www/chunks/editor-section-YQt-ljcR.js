import{n as t,a as i,s,i as e,_ as o,b as r,r as a,e as n,t as h,c as d,E as l,l as _,d as c,f as p,p as m,g as u,h as v,u as g,j as y,k as f,m as b,o as $,q as w,v as k,w as x,x as S,A as I,y as M,z as R,B as D,C as P,D as T,F as O,G as j,H as A,I as z,J as C,K as N,L,M as E,N as q,O as F,P as H,Q as U,R as J,S as G,T as V,U as W,V as B,W as Q,X,Y as Z,Z as K,$ as Y,a0 as tt,a1 as it,a2 as st,a3 as et,a4 as ot,a5 as rt,a6 as at,a7 as nt,a8 as ht,a9 as dt,aa as lt,ab as _t,ac as ct,ad as pt,ae as mt}from"../dreame-control.js";const ut=(t,i)=>{const s=t.carpets?.[i],e=t.carpetEllipses[i]?1:0;if(!s)return{ellipse:e};const[o,r]=[(a=s).reduce((t,i)=>t+i[0],0)/a.length,a.reduce((t,i)=>t+i[1],0)/a.length];var a;const n=t.carpetInfo.find(t=>1===t.objectType&&t.x===o&&t.y===r);return n?null==n.type?{carpetId:n.id,ellipse:e}:{carpetId:n.id,ellipse:e,carpetType:n.type}:{ellipse:e}},vt=(t,i)=>{const s=t.meta?.carpetId;return(null!=s&&-1!==s?i?.carpetInfo.find(t=>1===t.objectType&&t.id===s)?.type:void 0)??t.meta?.carpetType??7},gt=(i,s)=>i.filter(t=>"carpet"===t.style).map(i=>[...t(i),i.meta?.carpetId??-1,i.meta?.ellipse??0,vt(i,s)]),yt=t=>{const i=t.map(t=>t[0]),s=t.map(t=>t[1]);return[Math.min(...i),Math.min(...s),Math.max(...i),Math.max(...s)]},ft=t=>[...t.zones.map(t=>({id:i(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:i(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:i(),kind:"line",style:"wall",points:t.slice(0,4)}))],bt=t=>{const i=Math.round(t.x-t.width/2),s=Math.round(t.y-t.height/2);return[i,s,i+Math.round(t.width),s+Math.round(t.height)]},$t=t=>({id:i(),kind:"rect",style:"furniture",points:bt(t),meta:{local:1,type:t.type,angle:t.angle}}),wt=(t,s=[])=>[...ft({zones:t.noGo.map(yt),no_mops:t.noMop.map(yt),walls:t.walls}),...(t.carpets??[]).map((s,e)=>({id:i(),kind:"rect",style:"carpet",points:yt(s),meta:ut(t,e)})),...(t.virtualThresholds??[]).map(t=>({id:i(),kind:"line",style:"threshold",points:t.slice(0,4)})),...(t.curtains??[]).map(t=>({id:i(),kind:"line",style:"curtain",points:t.slice(0,4)})),...t.furnitures.map(t=>({id:i(),kind:"rect",style:"furniture",points:[t.x-t.width/2,t.y-t.height/2,t.x+t.width/2,t.y+t.height/2].map(Math.round),meta:{type:t.type,angle:t.angle,scale:t.scale,segmentId:t.segmentId,furnitureId:t.furnitureId,editType:t.editType}})),...t.furnituresSupported?[]:s.map($t)],kt=i=>i.filter(t=>"furniture"===t.style&&!t.meta?.local).map(i=>{const[s,e,o,r]=t(i),a=i.meta??{};return[a.furnitureId??-1,a.type??4,a.segmentId??0,o-s,r-e,Math.round((s+o)/2),Math.round((e+r)/2),a.angle??0,a.scale??1,a.editType??0,1]}),xt=i=>i.filter(t=>"furniture"===t.style&&t.meta?.local).map(i=>{const[s,e,o,r]=t(i);return{type:i.meta?.type??4,x:(s+o)/2,y:(e+r)/2,width:o-s,height:r-e,angle:i.meta?.angle??0}}),St=(i,s)=>({carpets:gt(i,s),thresholds:i.filter(t=>"threshold"===t.style).map(t),curtains:i.filter(t=>"curtain"===t.style).map(t),furnitures:kt(i),localFurnitures:xt(i)}),It=i=>{const s=s=>i.filter(t=>t.style===s).map(t);return{walls:s("wall"),zones:s("no-go"),no_mops:s("no-mop")}},Mt=["no-go","no-mop","wall"],Rt=(t,i)=>JSON.stringify(t)===JSON.stringify(i),Dt=9961472,Pt=["image/png","image/jpeg","image/gif"];class Tt extends Error{}class Ot extends Error{}const jt=async t=>{const i=URL.createObjectURL(t);try{const s=new Image;s.src=i;try{await s.decode()}catch{throw new Tt(t.name)}const e=s.naturalWidth||2e3,o=s.naturalHeight||2e3,[r,a]=((t,i,s=3e3)=>{const e=Math.min(1,s/Math.max(t,i));return[Math.max(1,Math.round(t*e)),Math.max(1,Math.round(i*e))]})(e,o);if(r===e&&a===o&&Pt.includes(t.type)&&t.size<=Dt)return{blob:t,width:e,height:o,name:t.name};const n=(t,i,e)=>{const o=document.createElement("canvas");o.width=t,o.height=i;const r=o.getContext("2d");return r&&"image/jpeg"===e&&(r.fillStyle="#fff",r.fillRect(0,0,t,i)),r?.drawImage(s,0,0,t,i),new Promise(t=>o.toBlob(t,e,.85))};return await(async(t,i,s,e,o=9961472)=>{let[r,a]=[i,s];for(let i=0;i<6;i++){for(const s of e&&0===i?["image/png","image/jpeg"]:["image/jpeg"]){const i=await t(r,a,s);if(!i)throw new Tt;if(i.size<=o)return{blob:i,width:r,height:a,name:"image/png"===s?"plan.png":"plan.jpg"}}[r,a]=[Math.max(1,Math.round(.75*r)),Math.max(1,Math.round(.75*a))]}throw new Ot})(n,r,a,"image/jpeg"!==t.type)}finally{URL.revokeObjectURL(i)}};class At extends Error{}const zt=[];let Ct=class extends d{constructor(){super(...arguments),this.floor=l,this._aligning=!1,this._busy=!1,this._frame={shapes:zt}}t(t,i){return _(this.hass,t,i)}get _saved(){return this.floor.background}isDirty(){return this._aligning&&!c(this._draft,this._saved)}mapPart(){const t=this._draft;return t?this._aligning?(this._frame.of!==t&&(this._frame={of:t,shapes:[p(t)]}),{shapes:this._frame.shapes,background:t}):{shapes:zt,background:t}:{shapes:zt}}onFrameChange(t){this._aligning&&this._draft&&this._setDraft(m(this._draft,t))}willUpdate(t){const i=this.model?.floorId;t.has("model")&&void 0!==i&&void 0!==this._floorId&&i!==this._floorId&&(this.isDirty()&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._aligning=!1,this._setDraft(void 0)),void 0!==i&&(this._floorId=i)}_setDraft(t){t!==this._draft&&(this._draft=t,this.dispatchEvent(new CustomEvent("background-change",{bubbles:!0,composed:!0})))}async _save(t){if(!this.hass||!this.device||void 0===this._floorId)return!1;this._busy=!0,this._message=void 0;try{return await u(this.hass,this.device.entry_id,this._floorId,t),!0}catch(t){return this._message={text:this.t("error_prefix",{error:v(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _pick(){const t=this._file,i=t?.files?.[0];t&&(t.value="");const{hass:s,device:e,model:o}=this,r=this._floorId;if(!(i&&s&&e&&o&&void 0!==r))return;if(this.isDirty()&&!confirm(this.t("bg_discard_confirm")))return;let a;this._busy=!0,this._message=void 0;try{const t=await jt(i);if(a=await g(s,t.blob,t.name),this._floorId!==r)throw new At;const n=y(o,a,t.width,t.height);if(await u(s,e.entry_id,r,n),this._floorId!==r)return;this._aligning=!0,this._setDraft(n),this._message={text:this.t("bg_added")}}catch(t){a&&f(s,a).catch(()=>{});const i=t instanceof At?this.t("edit_map_changed"):t instanceof Tt?this.t("bg_unreadable"):t instanceof Ot||"image_too_large"===t.code?this.t("bg_too_large"):this.t("error_prefix",{error:v(t,s)});this._message={text:i,error:!0}}finally{this._busy=!1}}_startAligning(){this._saved&&(this._aligning=!0,this._message=void 0,this._setDraft({...this._saved}))}_cancel(){this._aligning=!1,this._message=void 0,this._setDraft(void 0)}async _confirmAlign(){this._draft&&await this._save(this._draft)&&(this._aligning=!1,this._setDraft(void 0),this._message={text:this.t("bg_saved")})}async _remove(){confirm(this.t("bg_remove_confirm"))&&await this._save(null)&&(this._aligning=!1,this._setDraft(void 0),this._message=void 0)}_opacity(t,i){const s=this._draft??this._saved;if(!s)return;const e={...s,opacity:Number(t.target.value)/100};this._setDraft(e),i&&!this._aligning&&this._save(e).then(()=>{this._draft!==e||this._aligning||this._setDraft(void 0)})}_adjust(t){this._draft&&this._setDraft(t(this._draft))}_renderOpacity(t){const i=Math.round(100*t.opacity);return b`<div class="row">
      <span class="row-label">${this.t("bg_opacity")} · <b>${i} %</b></span>
      <input
        type="range"
        min="5"
        max="100"
        step="5"
        aria-label=${this.t("bg_opacity")}
        .value=${String(i)}
        ?disabled=${this._busy}
        @input=${t=>this._opacity(t,!1)}
        @change=${t=>this._opacity(t,!0)}
      />
    </div>`}_renderAlign(t){const i=(t,i,s)=>b`<button class="btn icon-only" title=${this.t(t)} aria-label=${this.t(t)} @click=${()=>this._adjust(s)}>${w(i)}</button>`;return b`
      <div class="hint">${this.t("bg_align_hint")}</div>
      <div class="row">
        <span class="row-label">${this.t("bg_rotation")} · <b>${t.angle}°</b></span>
        <div class="rotation">
          ${i("bg_rotate_left",T,t=>P(t,90))}
          <input
            type="range"
            min="-180"
            max="180"
            step="0.5"
            aria-label=${this.t("bg_rotation")}
            .value=${String(t.angle)}
            @input=${t=>this._adjust(i=>({...i,angle:$(Number(t.target.value))}))}
          />
          ${i("bg_rotate_right",O,t=>P(t,-90))}
        </div>
      </div>
      <div class="item">
        <div class="grow title">${this.t("bg_size")}</div>
        ${i("bg_smaller",A,t=>j(t,1/1.02))}
        ${i("bg_larger",z,t=>j(t,1.02))}
        <button
          class="btn outline"
          @click=${()=>this.model&&this._adjust(t=>({...y(this.model,t.image_id,t.width,t.height),opacity:t.opacity}))}
        >
          ${w(k,18)} ${this.t("bg_fit")}
        </button>
      </div>
      ${this._renderOpacity(t)}
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy||!this.isDirty()} @click=${this._confirmAlign}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("cancel")} aria-label=${this.t("cancel")} ?disabled=${this._busy} @click=${this._cancel}>${w(S)}</button>
      </div>
    `}render(){const t=this._saved,i=this._draft??t,s=!!this.model&&!this.model.empty&&!this._busy;return b`
      <input type="file" accept="image/*" hidden @change=${this._pick} />
      <div class="hint">${this.t("bg_intro")}</div>
      ${this._aligning&&i?this._renderAlign(i):i?b`${this._renderOpacity(i)}
              <div class="actions">
                <button class="btn outline" ?disabled=${!s} @click=${this._startAligning}>${w(M,18)} ${this.t("bg_adjust")}</button>
                <button class="btn outline" ?disabled=${!s} @click=${()=>this._file?.click()}>${w(R,18)} ${this.t("bg_replace")}</button>
                <button class="btn icon-only" title=${this.t("bg_remove")} aria-label=${this.t("bg_remove")} ?disabled=${!s} @click=${this._remove}>
                  ${w(D)}
                </button>
              </div>`:b`<div class="actions">
              <button class="btn primary" ?disabled=${!s} @click=${()=>this._file?.click()}>${w(R,18)} ${this.t("bg_choose")}</button>
            </div>`}
      ${this._message?.text?b`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
    `}};Ct.styles=[s,e`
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
    `],o([r({attribute:!1})],Ct.prototype,"hass",void 0),o([r({attribute:!1})],Ct.prototype,"device",void 0),o([r({attribute:!1})],Ct.prototype,"model",void 0),o([r({attribute:!1})],Ct.prototype,"floor",void 0),o([a()],Ct.prototype,"_draft",void 0),o([a()],Ct.prototype,"_aligning",void 0),o([a()],Ct.prototype,"_busy",void 0),o([a()],Ct.prototype,"_message",void 0),o([n("input[type=file]")],Ct.prototype,"_file",void 0),Ct=o([h("dc-background-editor")],Ct);const Nt={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},Lt=["cleaning","paused","returning"];let Et=class extends d{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,i){return _(this.hass,t,i)}async _reload(){if(this.hass&&this.device)try{this._info=await C(this.hass,this.device.entry_id)}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}}_vacuum(){const t=this.device&&N(this.device);return t?this.hass?.states[t]:void 0}_mapName(t){const i=this._vacuum()?.attributes.maps;return i?.find(i=>i.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){return t?L(this.hass,t,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(t){const i=this._vacuum();return i&&"unavailable"!==i.state?Lt.includes(i.state):t.running}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,i){if(this._preview?.mapId===t.map_id&&this._preview.index===i.index)return void this.clearPreview();this._preview={mapId:t.map_id,index:i.index};const s=++this._previewSeq;this._busy=!0,this._message=void 0;try{const s=await E(this.hass,this.device.entry_id,t.map_id,i.index,i.name);if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._emitPreview({model:new q(s.map,F(s.map,s.names,this._vacuum())),label:`${this._mapName(t)} · ${this._date(i.ts)}`})}catch(s){if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:v(s,this.hass)}),error:!0},"recovery_changed"===s.code&&await this._reload()}finally{s===this._previewSeq&&(this._busy=!1)}}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const t=++this._previewSeq;this._busy=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new q(t.map,t.names,!1,!0),label:this._t("wifi_map")})}catch(t){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}finally{t===this._previewSeq&&(this._busy=!1)}}async _deleteMap(t,i){if(this._busy)return;this._busy=!0;let s=0;try{s=H(await U(this.hass,this.device),t.map_id).length}catch{}finally{this._busy=!1}s+=(J(this._vacuum())??[]).filter(i=>i.rooms.length>0&&i.mapId===t.map_id).length,await this._do({op:"delete",map_id:t.map_id},s?this._t("delete_map_confirm_schedules",{name:i,count:s}):this._t("delete_map_confirm",{name:i}))}async _fullMapping(){const t=this.device?.entities.button?.start_mapping;if(t&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:t}),this._message={text:this._t("full_mapping_started")}}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(t,i,s){if(!i||confirm(i)){this._busy=!0,this._message=void 0;try{let i=null;try{i=await G(this.hass,this.device.entry_id,t)}catch(i){const s=i.code;if("restore"!==t.op||"backup_failed"!==s)throw i;if(!confirm(this._t("restore_without_backup_confirm",{error:v(i)})))return;await G(this.hass,this.device.entry_id,{...t,skip_backup:!0})}this._message={text:!1===i?.confirmed?this._t("saved_unconfirmed"):s??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0},"recovery_changed"===t.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}_renderMap(t,i){const s=this._mapName(t),e=this._running(i);return b`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?b`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${t=>this._name=t.target.value}
              />`:b`<div class="title">${s}</div>`}
          ${t.selected?b`<div class="sub">${this._t("map_active")}</div>`:I}
        </div>
        ${this._renaming===t.map_id?b`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:b`
              ${i.multi_map&&!t.selected?b`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:I}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=s)}>${this._t("rename")}</button>
              ${i.maps.length>1?b`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._deleteMap(t,s)}>${this._t("delete")}</button>`:I}
            `}
      </div>
      ${i.can_recover&&t.recovery.length?b`<div class="row-label">${this._t("recovery_title",{name:s})}</div>
            <div class="list">
              ${t.recovery.map(i=>{const s=this._preview?.mapId===t.map_id&&this._preview.index===i.index;return b`<div class="item ${s?"active":""}">
                  <button class="grow row-button" aria-pressed=${s?"true":"false"} @click=${()=>this._togglePreview(t,i)}>
                    <div class="title">${this._date(i.ts)}</div>
                    <div class="sub">${this._t(Nt[i.type]??"recovery_auto")}</div>
                  </button>
                  ${s?b`<button
                        class="btn primary"
                        ?disabled=${this._busy||e}
                        @click=${s=>{s.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:i.index,...i.name?{name:i.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:b`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:I}
    `}render(){const t=this._info;if(!t)return b`<div class="hint center">…</div>`;const i=this._running(t);return b`
      <div class="list">${t.maps.map(i=>this._renderMap(i,t))}</div>
      ${i?b`<div class="hint">${this._t("maps_running")}</div>`:I}
      ${this.device?.capabilities?.wifi_map?b`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._busy} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?b`<div class="hint">${this._t("wifi_legend")}</div>`:I}`:I}
      <button
        class="btn outline"
        ?disabled=${this._busy||i}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping?b`<button class="btn outline" ?disabled=${this._busy||i} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`:I}
      ${this._message?.text?b`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
    `}};Et.styles=[s,e`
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
    `],o([r({attribute:!1})],Et.prototype,"hass",void 0),o([r({attribute:!1})],Et.prototype,"device",void 0),o([a()],Et.prototype,"_info",void 0),o([a()],Et.prototype,"_preview",void 0),o([a()],Et.prototype,"_renaming",void 0),o([a()],Et.prototype,"_name",void 0),o([a()],Et.prototype,"_busy",void 0),o([a()],Et.prototype,"_message",void 0),Et=o([h("dc-maps-panel")],Et);const qt=t=>new Map(t.map((t,i)=>[t,i+1])),Ft=["rooms","maps","background"],Ht=t=>Ft.includes(t)?"map":"zones",Ut=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","mop_type","order"],Jt=2e4,Gt=[];let Vt=class extends V{constructor(){super(...arguments),this._tool="no-go",this._folded=!1,this._lastTool={zones:"no-go",map:"rooms"},this._shapes=[],this._dirty=!1,this._busy=!1,this._rooms=W,this._name="",this._ordering=!1,this._picked=[],this._orderMemo={map:new Map,set:W},this._splitShapes={shapes:[]},this._furnitureType=4}isDirty(){return this._dirty||!!this._background?.isDirty()}willUpdate(t){var i,s;if(t.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._rooms=W,this._roomAction=void 0,this._splitLine=void 0,this._roomPending=void 0,this._ordering=!1,this._picked=[],this._orderPending=void 0),t.has("model")&&this.model&&this._orderPending&&(i=this._orderPending.ids,s=this.model.rooms,i.every((t,i)=>s.find(i=>i.id===t)?.order===i+1))&&(this._orderPending=void 0),t.has("model")&&this.model&&(this._mapId=this.model.floorId),(t.has("model")||t.has("localFloor"))&&this.model&&!this._dirty){const t=It(this._modelShapes());if(this._pending&&Date.now()<this._pending.until&&!Rt(t,this._pending.data))return;this._pending=void 0;Rt(t,It(this._shapes))&&JSON.stringify(St(this._modelShapes(),this.model))===JSON.stringify(St(this._shapes,this.model))||(this._shapes=this._modelShapes())}}_modelShapes(){return this.model?wt(this.model,this.localFloor.furnitures):[]}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if(this._folded)return{shapes:Gt,selected:W,hideRestrictions:!1};if("background"===this._tool){const t=this._background?.mapPart();return{shapes:t?.shapes??Gt,selected:W,hideRestrictions:!1,background:t?.background}}if("maps"===this._tool)return{shapes:Gt,selected:W,hideRestrictions:!1,override:this._preview};if("rooms"===this._tool){if(this._ordering){const t=this._memo(this._picked);return{shapes:Gt,selected:t.set,hideRestrictions:!1,order:t.map}}const t=this._splitLine;this._splitShapes.line!==t&&(this._splitShapes={line:t,shapes:t?[t]:Gt});const i=this._orderPending&&Date.now()<this._orderPending.until?this._memo(this._orderPending.ids).map:void 0;return{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1,order:i}}return{shapes:this._shapes,selected:W,hideRestrictions:!0}}_memo(t){return this._orderMemo.ids!==t&&(this._orderMemo={ids:t,map:qt(t),set:new Set(t)}),this._orderMemo}onMapTap(t){if(this._folded||"rooms"!==this._tool||!t.room)return;if(this._ordering)return void(this._room(t.room)?.hidden||(this._picked=(i=this._picked,s=t.room,i.includes(s)?i.filter(t=>t!==s):[...i,s])));var i,s;if("split"===this._roomAction)return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):(e.add(t.room),e.size>2&&e.delete(e.values().next().value)),this._rooms=e,this._roomAction=void 0}onShapeChange(t){this._folded||("background"!==t.style?"split"!==t.style?(this._shapes=this._shapes.map(i=>i.id===t.id?t:i),this._dirty=!0):this._splitLine=t:this._background?.onFrameChange(t))}onShapeDelete(t){if(!this._folded){if("split"===t.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(i=>i.id!==t.id),this._dirty=!0}}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(t){this._setTool("rooms"),this._rooms=new Set([t])}_setTool(t){t!==this._tool&&this._background?.isDirty()&&!confirm(this.t("bg_discard_confirm"))||(this._tool=t,this._lastTool[Ht(t)]=t,this._folded=!1,this._preview=void 0,this._rooms=W,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0,this._ordering=!1,this._picked=[])}_add(){if(!this.mapView)return;const[t,s]=this.mapView.centerMm();if("furniture"===this._tool){const e=B.find(t=>t.type===this._furnitureType),[o,r]=this.model?this.model.toScreen(t,s):[0,0],a=this.model?.roomAt(o,r)??0;return this._shapes=[...this._shapes,{id:i(),kind:"rect",style:"furniture",points:[t-e.w/2,s-e.h/2,t+e.w/2,s+e.h/2].map(Math.round),meta:!1===this.model?.furnituresSupported?{local:1,type:e.type,angle:0}:{type:e.type,angle:0,scale:1,segmentId:a,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const e="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?Q(t,s,1e3,this._tool):X(t,s,1e3,this._tool);this._shapes=[...this._shapes,e],this._dirty=!0}_discard(){this.model&&(this._shapes=this._modelShapes()),this._dirty=!1,this._message=void 0}async _run(t,i){this._busy=!0,this._message=void 0;try{return await t(),this._message={text:i},!0}catch(t){return this._message={text:this.t("error_prefix",{error:v(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const t=this._mapId,i=It(this._shapes),s=((t,i)=>!t||!Rt(It(wt(t)),i))(this.model,i);if(s&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const e=this.model?St(this._modelShapes(),this.model):void 0,o=St(this._shapes,this.model),r=t=>!!e&&JSON.stringify(e[t])!==JSON.stringify(o[t]);if((r("furnitures")||r("curtains"))&&!confirm(this.t("experimental_confirm")))return;const a={...r("furnitures")?{furnitures:o.furnitures}:{},...r("curtains")?{curtains:o.curtains}:{},...r("carpets")?{carpets:o.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...r("thresholds")?{virtual_thresholds:o.thresholds}:{}};this._busy=!0,this._message=void 0;let n=!1;try{const e=s?await Z(this.hass,this.device.entry_id,i,t):void 0;n=s,Object.keys(a).length&&await this._saveObjects(a,t),r("localFurnitures")&&void 0!==t&&await K(this.hass,this.device.entry_id,t,o.localFurnitures),this._message={text:!1===e?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},s&&this._mapId===t&&(this._pending={data:i,until:Date.now()+Jt}),this._dirty=!1,this._history=void 0}catch(s){const e=v(s,this.hass);this._message={text:n?this.t("saved_partial",{error:e}):this.t("error_prefix",{error:e}),error:!0},n&&this._mapId===t&&(this._pending={data:i,until:Date.now()+Jt})}finally{this._busy=!1}}async _saveObjects(t,i){try{await Y(this.hass,this.device.entry_id,t,i)}catch(s){if("backup_failed"!==s.code||!confirm(this.t("backup_failed_confirm",{error:v(s)})))throw s;await Y(this.hass,this.device.entry_id,t,i,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._run(async()=>{this._history=await tt(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;if(!confirm(this.t(this._dirty?"restore_discard_confirm":"restore_zones_confirm")))return;const i=this._mapId;let s=!0;const e=await this._run(async()=>{s=!1!==(await it(this.hass,this.device.entry_id,t.id))?.confirmed},this.t("restored"));if((!e||this._mapId===i)&&e){s||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:t.data,until:Date.now()+Jt},this._dirty=!1,this._history=void 0;const i=(this.model?this._modelShapes():this._shapes).filter(t=>!Mt.includes(t.style));this._shapes=[...ft(t.data),...i]}}_room(t){return this.model?.rooms.find(i=>i.id===t)}_startAction(t){this._roomAction=t,this._message=void 0;const[i]=[...this._rooms];if("rename"===t&&(this._name=this._room(i)?.name??""),"split"===t){const t=this._room(i);t&&(this._splitLine={...Q(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const i=[...this._rooms];let s;if("rename"===this._roomAction&&this._name.trim()&&(s={op:"rename",segment:i[0],name:this._name.trim()}),"merge"===this._roomAction&&2===i.length&&(s={op:"merge",segments:i}),"split"===this._roomAction&&this._splitLine&&(s={op:"split",segment:i[0],line:t(this._splitLine)}),!s)return;const e=this._mapId;let o=!0;const r=await this._run(async()=>{let t;try{t=await st(this.hass,this.device.entry_id,s,!1,e)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:v(i)})))throw i;t=await st(this.hass,this.device.entry_id,s,!0,e)}o=!1!==t?.confirmed},this.t("room_sent"));r&&!o&&(this._message={text:this.t("saved_unconfirmed")}),r&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=W)}get _orderSupported(){const t=this.device?.entities;return!!t?.switch?.cleaning_sequence||Object.keys(t?.select??{}).some(t=>/^room_\d+_order$/.test(t))}_startOrdering(){this._floorSelected()&&(this._ordering=!0,this._picked=[],this._rooms=W,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0)}_cancelOrdering(){this._ordering=!1,this._picked=[]}async _saveOrder(){if(!this.model||!this._picked.length||!this._floorSelected())return;const t=((t,i)=>{const s=i.filter(t=>!t.hidden),e=new Set(s.map(t=>t.id)),o=t.filter(t=>e.has(t)),r=t=>t.order>0?t.order:Number.MAX_SAFE_INTEGER,a=s.filter(t=>!o.includes(t.id)).sort((t,i)=>r(t)-r(i)||t.id-i.id).map(t=>t.id);return[...o,...a]})(this._picked,this.model.rooms);await this._settingCall({setting:"cleaning_sequence",segments:t})&&(this._message={text:this.t("order_saved")},this._orderPending={ids:t,until:Date.now()+Jt},this._ordering=!1,this._picked=[])}_orderNames(t){return t.map((t,i)=>`${i+1}. ${this._room(t)?.name??`#${t}`}`).join(" → ")}_renderOrdering(){return b`
      <div class="hint">${this.t("order_hint")}</div>
      ${et(this.model?.rooms??[],this._memo(this._picked).set,this.t("order_title"),t=>this.onMapTap(t))}
      <div class="title" role="status" aria-live="polite">${this._picked.length?this._orderNames(this._picked):I}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy||!this._picked.length} @click=${this._saveOrder}>${this.t("save")}</button>
        <button class="btn" @click=${this._cancelOrdering}>${this.t("cancel")}</button>
      </div>
    `}_renderOrderSummary(){const t=(this.model?.rooms??[]).filter(t=>t.order>0).sort((t,i)=>t.order-i.order);return b`<div class="row-label group">${this.t("order_title")}</div>
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${t.length?this._orderNames(t.map(t=>t.id)):this.t("order_none")}</span>
        <button class="btn outline" ?disabled=${this._busy} @click=${this._startOrdering}>${this.t("order_set")}</button>
      </div>
      ${this.device?.entities.switch?.cleaning_sequence?b`<div class="list">${this._control("switch","cleaning_sequence")}</div>`:I}`}_renderRooms(){if(this._ordering)return this._renderOrdering();const t=[...this._rooms],i=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),s=this._roomAction;return b`
      <div class="hint">${t.length?i:this.t("rooms_hint")}</div>
      ${"split"===s?I:et(this.model?.rooms??[],this._rooms,this.t("tool_rooms"),t=>this.onMapTap(t))}
      ${t.length?b`<div class="actions">
            ${1===t.length?b`<button class="btn ${"rename"===s?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===s?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:b`<button class="btn ${"merge"===s?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:I}
      ${"rename"===s?b`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${t=>this._name=t.target.value} />`:I}
      ${"split"===s?b`<div class="hint">${this.t("split_hint")}</div>`:I}
      ${"merge"===s?b`<div class="hint">${this.t("merge_hint",{rooms:i})}</div>`:I}
      ${s?b`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy||"rename"===s&&(!this._name.trim()||this._name.trim()===this._room(t[0])?.name)} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:I}
      ${1!==t.length||s?I:this._renderRoomSettings(t[0])}
      ${s?I:this._renderHiddenRooms()}
      ${t.length?I:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(t,i,s){const e=this.device?.entities[t]?.[i],o=e?this.hass?.states[e]:void 0;return this.hass&&ot(o)?rt(this.hass,o,s??at(o,this.device?.name)):I}_cap(t){return!!this.device?.capabilities?.[t]}async _settingCall(t){return!(!this.hass||!this.device)&&this._run(()=>nt(this.hass,this.device.entry_id,t,this.model?.floorId),this.t("room_sent"))}_sendRoomSetting(t,i){this._roomPending=t,this._settingCall(i).then(i=>{i||this._roomPending!==t||(this._roomPending=void 0)})}_roomState(){const t=this._roomPending;if(t&&Date.now()<t.until)return t;const i=this.model?.rooms??[];return{hidden:new Set(i.filter(t=>t.hidden).map(t=>t.id)),floors:new Map(i.map(t=>[t.id,[t.floorMaterial,t.floorDirection]])),until:0}}_floorSelected(){return!!ht(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_toggleHidden(t){if(!this._floorSelected())return;const i=this._roomState(),s=new Set(i.hidden);s.has(t)?s.delete(t):s.add(t),this._sendRoomSetting({...i,hidden:s,until:Date.now()+Jt},{setting:"hidden_segments",segments:[...s]})}_setFloor(t,i,s){if(!this._floorSelected())return;const e=this._roomState(),o=new Map(e.floors);o.set(t,[i,s]);const r={};for(const[t,[i,s]]of o)i&&(r[String(t)]=[i,s??0]);this._sendRoomSetting({...e,floors:o,until:Date.now()+Jt},{setting:"floor_material",material:r})}_renderHiddenRooms(){if(!this._cap("segment_visibility"))return I;const t=this._roomState().hidden,i=(this.model?.rooms??[]).filter(i=>t.has(i.id));return i.length?b`<div class="row-label group">${this.t("hidden_rooms")}</div>
      <div class="actions">
        ${i.map(t=>b`<button class="btn outline" ?disabled=${this._busy} @click=${()=>this._toggleHidden(t.id)}>
              ${this.t("show_room",{room:t.name||`#${t.id}`})}
            </button>`)}
      </div>`:I}_renderRoomExtras(t){const i=this.model?.rooms.find(i=>i.id===t);if(!i)return I;const s=this._roomState(),e=s.hidden.has(t),[o,r]=s.floors.get(t)??[i.floorMaterial,i.floorDirection];return b`
      <div class="list">
        ${this._control("select",`room_${t}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?b`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${dt(e,()=>this._toggleHidden(t),this.t("hide_room"))}
            </div>`:I}
      </div>
      ${this._cap("floor_material")?b`${lt(I,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,i])=>({value:t,label:this.t(i)})),o,i=>this._setFloor(t,i,r))}
          ${1===o&&this._cap("floor_direction_cleaning")?lt(I,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],r??0,i=>this._setFloor(t,1,i)):I}`:I}
    `}_renderRoomSettings(t){const i=Ut.map(i=>this._control("select",`room_${t}_${i}`)).filter(t=>t!==I);return b`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${i.length?b`<div class="list">${i}</div>`:b`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return b`${this._orderSupported?this._renderOrderSummary():I}<div class="list">
      ${this._control("switch","customized_cleaning")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,i={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),s="furniture"===this._tool&&!1===this.model?.furnituresSupported,e="furniture"===this._tool&&!s||"curtain"===this._tool;return b`
      ${e?b`<div class="message">${this.t("experimental_hint")}</div>`:I}
      ${s?b`<div class="hint">${this.t("local_furniture_hint")}</div>`:I}
      ${"furniture"===this._tool?b`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${t=>this._furnitureType=Number(t.target.value)}>
              ${B.map(t=>b`<option value=${t.type} ?selected=${t.type===this._furnitureType}>${this.t(t.label)}</option>`)}
            </select>
          </div>`:I}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${w(z,18)} ${i}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy} @click=${this._save}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${w(S)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${w(_t)}</button>
      </div>
      ${this._history?this._renderHistory():I}
      ${"carpet"===this._tool?this._renderCarpets():I}
    `}_carpetRoom(t){const i=this.model;if(!i)return"";const[s,e]=i.toScreen(t.x,t.y),o=i.rooms.find(t=>t.id===i.roomAt(s,e));return o?` · ${o.name}`:""}_carpetSetting(t,i,s){return!!this._floorSelected()&&(this._settingCall({setting:t,carpet_id:i.id,object_type:i.objectType,value:s}),!0)}_renderCarpets(){const t=this.model?.carpetInfo??[],i=this._cap("carpet_type"),s=this._cap("carpet_recognition");if(!t.length||!i&&!s)return I;const e=[5,6,7,...this._cap("floor_mats")?[8]:[]],o=[0,1,2,3,4,5,6],r=(t,i,s,e,o)=>b`<label class="item">
        <span class="grow sub">${t}</span>
        <select
          ?disabled=${this._busy}
          @change=${t=>{const i=t.target;o(Number(i.value))||(i.value=null==s?"":String(s))}}
        >
          ${null!=s&&i.includes(s)?I:b`<option value="" selected disabled>—</option>`}
          ${i.map(t=>b`<option value=${t} ?selected=${t===s}>${this.t(`${e}${t}`)}</option>`)}
        </select>
      </label>`;return b`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${t.map((t,a)=>b`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:a+1})}${this._carpetRoom(t)}${0===t.objectType?b` <span class="sub">(${this.t("carpet_detected")})</span>`:I}</div>
          </div>
          ${i?r(this.t("carpet_type_label"),e,t.type,"carpet_type_",i=>this._carpetSetting("carpet_type",t,i)):I}
          ${s?r(this.t("carpet_cleaning_label"),o,t.cleaning,"carpet_cleaning_",i=>this._carpetSetting("carpet_cleaning",t,i)):I}
        </div>`)}
    `}_renderHistory(){const t=(this._history??[]).filter(t=>null!=t.map_id&&(void 0===this._mapId||t.map_id===this._mapId||!t.floor_key&&t.map_id===this.model?.mapId)),i=ht(this.model?.floorId,this.vacuum);return b`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length&&!i?b`<div class="hint">${this.t("floor_not_selected")}</div>`:I}
      ${t.length?b`<div class="list">
            ${t.map(t=>b`<div class="item">
                <div class="grow">
                  <div class="title">${L(this.hass,t.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy||!i} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:b`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!ct(this.hass))return b`<div class="hint center">${this.t("admin_only")}</div>`;const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?[["furniture",this.t("tool_cleaning_zone")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")],["background",this.t("tool_background")]],i=this._folded?void 0:Ht(this._tool),s=t=>i===t?this._folded=!0:this._setTool(this._lastTool[t]),e=(e,o,r)=>{const a=t.filter(([t])=>Ht(t)===e);return b`<div class="block">
        ${pt(this.t(o),void 0,this.t(r),i===e,`dc-edit-${e}`,()=>s(e))}
        ${mt(i===e,`dc-edit-${e}`,b`<div class="segmented">
              ${a.map(([t,i])=>b`<button class=${this._tool===t?"on":""} aria-pressed=${this._tool===t?"true":"false"} @click=${()=>this._setTool(t)}>${i}</button>`)}
            </div>
            ${e===Ht(this._tool)?this._renderTool():I}`)}
        ${e===Ht(this._tool)&&this._message?.text?b`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
      </div>`};return b`${e("zones","zone_tools_title","zone_tools_desc")} ${e("map","map_tools_title","map_tools_desc")}`}_renderTool(){return b`${"maps"===this._tool?b`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():"background"===this._tool?b`<dc-background-editor
                .hass=${this.hass}
                .device=${this.device}
                .model=${this.model}
                .floor=${this.localFloor}
                @background-change=${()=>this.requestUpdate()}
              ></dc-background-editor>`:this._renderRestrictions()}`}};Vt.styles=s,o([a()],Vt.prototype,"_tool",void 0),o([a()],Vt.prototype,"_folded",void 0),o([n("dc-background-editor")],Vt.prototype,"_background",void 0),o([a()],Vt.prototype,"_shapes",void 0),o([a()],Vt.prototype,"_dirty",void 0),o([a()],Vt.prototype,"_busy",void 0),o([a()],Vt.prototype,"_message",void 0),o([a()],Vt.prototype,"_history",void 0),o([a()],Vt.prototype,"_rooms",void 0),o([a()],Vt.prototype,"_roomAction",void 0),o([a()],Vt.prototype,"_name",void 0),o([a()],Vt.prototype,"_splitLine",void 0),o([a()],Vt.prototype,"_preview",void 0),o([a()],Vt.prototype,"_ordering",void 0),o([a()],Vt.prototype,"_picked",void 0),o([a()],Vt.prototype,"_furnitureType",void 0),Vt=o([h("dc-editor-section")],Vt);export{Vt as DcEditorSection};
