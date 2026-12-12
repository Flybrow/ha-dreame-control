import{n as t,a as i,s as e,i as s,_ as o,b as a,r,e as n,t as h,c as d,E as l,l as _,d as c,f as m,p,g as u,h as v,u as g,j as b,k as y,m as f,o as $,q as w,v as k,w as x,x as S,y as I,z,A as M,B as P,C as R,D,F as T,G as N,H as j,I as A,J as O,K as C,L,M as E,N as q,O as H,P as F,Q as Z,R as U,S as J,T as B,U as G,V,W,X as Q,Y as X,Z as K,$ as Y,a0 as tt,a1 as it,a2 as et,a3 as st,a4 as ot,a5 as at,a6 as rt,a7 as nt,a8 as ht,a9 as dt,aa as lt,ab as _t,ac as ct,ad as mt,ae as pt,af as ut,ag as vt,ah as gt,ai as bt,aj as yt,ak as ft}from"../dreame-control.js";const $t=(t,i)=>{const e=t.carpets?.[i],s=t.carpetEllipses[i]?1:0;if(!e)return{ellipse:s};const[o,a]=[(r=e).reduce((t,i)=>t+i[0],0)/r.length,r.reduce((t,i)=>t+i[1],0)/r.length];var r;const n=t.carpetInfo.find(t=>1===t.objectType&&t.x===o&&t.y===a);return n?null==n.type?{carpetId:n.id,ellipse:s}:{carpetId:n.id,ellipse:s,carpetType:n.type}:{ellipse:s}},wt=(t,i)=>{const e=t.meta?.carpetId;return(null!=e&&-1!==e?i?.carpetInfo.find(t=>1===t.objectType&&t.id===e)?.type:void 0)??t.meta?.carpetType??7},kt=(i,e)=>i.filter(t=>"carpet"===t.style).map(i=>[...t(i),i.meta?.carpetId??-1,i.meta?.ellipse??0,wt(i,e)]),xt=t=>{const i=t.map(t=>t[0]),e=t.map(t=>t[1]);return[Math.min(...i),Math.min(...e),Math.max(...i),Math.max(...e)]},St=t=>[...t.zones.map(t=>({id:i(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:i(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:i(),kind:"line",style:"wall",points:t.slice(0,4)}))],It=t=>{const i=Math.round(t.x-t.width/2),e=Math.round(t.y-t.height/2);return[i,e,i+Math.round(t.width),e+Math.round(t.height)]},zt=t=>({id:t.id,kind:"rect",style:"cleaning-zone",points:It(t),label:t.name,meta:{angle:t.angle,show:t.show_name?1:0}}),Mt=(t,e=[])=>[...St({zones:t.noGo.map(xt),no_mops:t.noMop.map(xt),walls:t.walls}),...(t.carpets??[]).map((e,s)=>({id:i(),kind:"rect",style:"carpet",points:xt(e),meta:$t(t,s)})),...(t.virtualThresholds??[]).map(t=>({id:i(),kind:"line",style:"threshold",points:t.slice(0,4)})),...(t.curtains??[]).map(t=>({id:i(),kind:"line",style:"curtain",points:t.slice(0,4)})),...t.furnitures.map(t=>({id:i(),kind:"rect",style:"furniture",points:[t.x-t.width/2,t.y-t.height/2,t.x+t.width/2,t.y+t.height/2].map(Math.round),meta:{type:t.type,angle:t.angle,scale:t.scale,segmentId:t.segmentId,furnitureId:t.furnitureId,editType:t.editType}})),...e.map(zt)],Pt=i=>i.filter(t=>"furniture"===t.style).map(i=>{const[e,s,o,a]=t(i),r=i.meta??{};return[r.furnitureId??-1,r.type??4,r.segmentId??0,o-e,a-s,Math.round((e+o)/2),Math.round((s+a)/2),r.angle??0,r.scale??1,r.editType??0,1]}),Rt=i=>i.filter(t=>"cleaning-zone"===t.style).map(i=>{const[e,s,o,a]=t(i);return{id:i.id,name:(i.label??"").trim(),x:(e+o)/2,y:(s+a)/2,width:o-e,height:a-s,angle:i.meta?.angle??0,show_name:!!i.meta?.show}}),Dt=(i,e)=>({carpets:kt(i,e),thresholds:i.filter(t=>"threshold"===t.style).map(t),curtains:i.filter(t=>"curtain"===t.style).map(t),furnitures:Pt(i),cleaningZones:Rt(i)}),Tt=i=>{const e=e=>i.filter(t=>t.style===e).map(t);return{walls:e("wall"),zones:e("no-go"),no_mops:e("no-mop")}},Nt=["no-go","no-mop","wall"],jt=(t,i)=>JSON.stringify(t)===JSON.stringify(i),At=9961472,Ot=["image/png","image/jpeg","image/gif"];class Ct extends Error{}class Lt extends Error{}const Et=async t=>{const i=URL.createObjectURL(t);try{const e=new Image;e.src=i;try{await e.decode()}catch{throw new Ct(t.name)}const s=e.naturalWidth||2e3,o=e.naturalHeight||2e3,[a,r]=((t,i,e=3e3)=>{const s=Math.min(1,e/Math.max(t,i));return[Math.max(1,Math.round(t*s)),Math.max(1,Math.round(i*s))]})(s,o);if(a===s&&r===o&&Ot.includes(t.type)&&t.size<=At)return{blob:t,width:s,height:o,name:t.name};const n=(t,i,s)=>{const o=document.createElement("canvas");o.width=t,o.height=i;const a=o.getContext("2d");return a&&"image/jpeg"===s&&(a.fillStyle="#fff",a.fillRect(0,0,t,i)),a?.drawImage(e,0,0,t,i),new Promise(t=>o.toBlob(t,s,.85))};return await(async(t,i,e,s,o=9961472)=>{let[a,r]=[i,e];for(let i=0;i<6;i++){for(const e of s&&0===i?["image/png","image/jpeg"]:["image/jpeg"]){const i=await t(a,r,e);if(!i)throw new Ct;if(i.size<=o)return{blob:i,width:a,height:r,name:"image/png"===e?"plan.png":"plan.jpg"}}[a,r]=[Math.max(1,Math.round(.75*a)),Math.max(1,Math.round(.75*r))]}throw new Lt})(n,a,r,"image/jpeg"!==t.type)}finally{URL.revokeObjectURL(i)}};class qt extends Error{}const Ht=[];let Ft=class extends d{constructor(){super(...arguments),this.floor=l,this._aligning=!1,this._busy=!1,this._frame={shapes:Ht}}t(t,i){return _(this.hass,t,i)}get _saved(){return this.floor.background}isDirty(){return this._aligning&&!c(this._draft,this._saved)}mapPart(){const t=this._draft;return t?this._aligning?(this._frame.of!==t&&(this._frame={of:t,shapes:[m(t)]}),{shapes:this._frame.shapes,background:t}):{shapes:Ht,background:t}:{shapes:Ht}}onFrameChange(t){this._aligning&&this._draft&&this._setDraft(p(this._draft,t))}willUpdate(t){const i=this.model?.floorId;t.has("model")&&void 0!==i&&void 0!==this._floorId&&i!==this._floorId&&(this.isDirty()&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._aligning=!1,this._setDraft(void 0)),void 0!==i&&(this._floorId=i)}_setDraft(t){t!==this._draft&&(this._draft=t,this.dispatchEvent(new CustomEvent("background-change",{bubbles:!0,composed:!0})))}async _save(t){if(!this.hass||!this.device||void 0===this._floorId)return!1;this._busy=!0,this._message=void 0;try{return await u(this.hass,this.device.entry_id,this._floorId,t),!0}catch(t){return this._message={text:this.t("error_prefix",{error:v(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _pick(){const t=this._file,i=t?.files?.[0];t&&(t.value="");const{hass:e,device:s,model:o}=this,a=this._floorId;if(!(i&&e&&s&&o&&void 0!==a))return;if(this.isDirty()&&!confirm(this.t("bg_discard_confirm")))return;let r;this._busy=!0,this._message=void 0;try{const t=await Et(i);if(r=await g(e,t.blob,t.name),this._floorId!==a)throw new qt;const n=b(o,r,t.width,t.height);if(await u(e,s.entry_id,a,n),this._floorId!==a)return;this._aligning=!0,this._setDraft(n),this._message={text:this.t("bg_added")}}catch(t){r&&y(e,r).catch(()=>{});const i=t instanceof qt?this.t("edit_map_changed"):t instanceof Ct?this.t("bg_unreadable"):t instanceof Lt||"image_too_large"===t.code?this.t("bg_too_large"):this.t("error_prefix",{error:v(t,e)});this._message={text:i,error:!0}}finally{this._busy=!1}}_startAligning(){this._saved&&(this._aligning=!0,this._message=void 0,this._setDraft({...this._saved}))}_cancel(){this._aligning=!1,this._message=void 0,this._setDraft(void 0)}async _confirmAlign(){this._draft&&await this._save(this._draft)&&(this._aligning=!1,this._setDraft(void 0),this._message={text:this.t("bg_saved")})}async _remove(){confirm(this.t("bg_remove_confirm"))&&await this._save(null)&&(this._aligning=!1,this._setDraft(void 0),this._message=void 0)}_opacity(t,i){const e=this._draft??this._saved;if(!e)return;const s={...e,opacity:Number(t.target.value)/100};this._setDraft(s),i&&!this._aligning&&this._save(s).then(()=>{this._draft!==s||this._aligning||this._setDraft(void 0)})}_adjust(t){this._draft&&this._setDraft(t(this._draft))}_renderOpacity(t){const i=Math.round(100*t.opacity);return f`<div class="row">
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
    </div>`}_renderAlign(t){const i=(t,i,e)=>f`<button class="btn icon-only" title=${this.t(t)} aria-label=${this.t(t)} @click=${()=>this._adjust(e)}>${w(i)}</button>`;return f`
      <div class="hint">${this.t("bg_align_hint")}</div>
      <div class="row">
        <span class="row-label">${this.t("bg_rotation")} · <b>${t.angle}°</b></span>
        <div class="rotation">
          ${i("bg_rotate_left",D,t=>R(t,90))}
          <input
            type="range"
            min="-180"
            max="180"
            step="0.5"
            aria-label=${this.t("bg_rotation")}
            .value=${String(t.angle)}
            @input=${t=>this._adjust(i=>({...i,angle:$(Number(t.target.value))}))}
          />
          ${i("bg_rotate_right",T,t=>R(t,-90))}
        </div>
      </div>
      <div class="item">
        <div class="grow title">${this.t("bg_size")}</div>
        ${i("bg_smaller",j,t=>N(t,1/1.02))}
        ${i("bg_larger",A,t=>N(t,1.02))}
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
    `}render(){const t=this._saved,i=this._draft??t,e=!!this.model&&!this.model.empty&&!this._busy;return f`
      <input type="file" accept="image/*" hidden @change=${this._pick} />
      <div class="hint">${this.t("bg_intro")}</div>
      ${this._aligning&&i?this._renderAlign(i):i?f`${this._renderOpacity(i)}
              <div class="actions">
                <button class="btn outline" ?disabled=${!e} @click=${this._startAligning}>${w(I,18)} ${this.t("bg_adjust")}</button>
                <button class="btn outline" ?disabled=${!e} @click=${()=>this._file?.click()}>${w(z,18)} ${this.t("bg_replace")}</button>
                <button class="btn icon-only" title=${this.t("bg_remove")} aria-label=${this.t("bg_remove")} ?disabled=${!e} @click=${this._remove}>
                  ${w(M)}
                </button>
              </div>`:f`<div class="actions">
              <button class="btn primary" ?disabled=${!e} @click=${()=>this._file?.click()}>${w(z,18)} ${this.t("bg_choose")}</button>
            </div>`}
      ${P(this._message)}
    `}};Ft.styles=[e,s`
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
    `],o([a({attribute:!1})],Ft.prototype,"hass",void 0),o([a({attribute:!1})],Ft.prototype,"device",void 0),o([a({attribute:!1})],Ft.prototype,"model",void 0),o([a({attribute:!1})],Ft.prototype,"floor",void 0),o([r()],Ft.prototype,"_draft",void 0),o([r()],Ft.prototype,"_aligning",void 0),o([r()],Ft.prototype,"_busy",void 0),o([r()],Ft.prototype,"_message",void 0),o([n("input[type=file]")],Ft.prototype,"_file",void 0),Ft=o([h("dc-background-editor")],Ft);const Zt={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},Ut=["cleaning","paused","returning"];let Jt=class extends d{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,i){return _(this.hass,t,i)}async _reload(){if(this.hass&&this.device)try{this._info=await O(this.hass,this.device.entry_id)}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}}_vacuum(){return C(this.hass,this.device)}_mapName(t){const i=this._vacuum()?.attributes.maps;return i?.find(i=>i.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){return t?L(this.hass,t,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(t){const i=this._vacuum();return i&&"unavailable"!==i.state?Ut.includes(i.state):t.running}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,i){if(this._preview?.mapId===t.map_id&&this._preview.index===i.index)return void this.clearPreview();this._preview={mapId:t.map_id,index:i.index};const e=++this._previewSeq;this._busy=!0,this._message=void 0;try{const e=await E(this.hass,this.device.entry_id,t.map_id,i.index,i.name);if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._emitPreview({model:new q(e.map,H(e.map,e.names,this._vacuum())),label:`${this._mapName(t)} · ${this._date(i.ts)}`})}catch(e){if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:v(e,this.hass)}),error:!0},"recovery_changed"===e.code&&await this._reload()}finally{e===this._previewSeq&&(this._busy=!1)}}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const t=++this._previewSeq;this._busy=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new q(t.map,t.names,!1,!0),label:this._t("wifi_map")})}catch(t){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}finally{t===this._previewSeq&&(this._busy=!1)}}async _deleteMap(t,i){if(this._busy)return;this._busy=!0;let e=0;try{e=F(await Z(this.hass,this.device),t.map_id).length}catch{}finally{this._busy=!1}e+=(U(this._vacuum())??[]).filter(i=>i.rooms.length>0&&i.mapId===t.map_id).length,await this._do({op:"delete",map_id:t.map_id},e?this._t("delete_map_confirm_schedules",{name:i,count:e}):this._t("delete_map_confirm",{name:i}))}async _fullMapping(){const t=this.device?.entities.button?.start_mapping;if(t&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:t}),this._message={text:this._t("full_mapping_started")}}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(t,i,e){if(!i||confirm(i)){this._busy=!0,this._message=void 0;try{let i=null;try{i=await J(this.hass,this.device.entry_id,t)}catch(i){const e=i.code;if("restore"!==t.op||"backup_failed"!==e)throw i;if(!confirm(this._t("restore_without_backup_confirm",{error:v(i)})))return;await J(this.hass,this.device.entry_id,{...t,skip_backup:!0})}this._message={text:!1===i?.confirmed?this._t("saved_unconfirmed"):e??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:v(t,this.hass)}),error:!0},"recovery_changed"===t.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}_renderMap(t,i){const e=this._mapName(t),s=this._running(i);return f`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?f`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${t=>this._name=t.target.value}
              />`:f`<div class="title">${e}</div>`}
          ${t.selected?f`<div class="sub">${this._t("map_active")}</div>`:B}
        </div>
        ${this._renaming===t.map_id?f`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:f`
              ${i.multi_map&&!t.selected?f`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:B}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=e)}>${this._t("rename")}</button>
              ${i.maps.length>1?f`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._deleteMap(t,e)}>${this._t("delete")}</button>`:B}
            `}
      </div>
      ${i.can_recover&&t.recovery.length?f`<div class="row-label">${this._t("recovery_title",{name:e})}</div>
            <div class="list">
              ${t.recovery.map(i=>{const e=this._preview?.mapId===t.map_id&&this._preview.index===i.index;return f`<div class="item ${e?"active":""}">
                  <button class="grow row-button" aria-pressed=${e?"true":"false"} @click=${()=>this._togglePreview(t,i)}>
                    <div class="title">${this._date(i.ts)}</div>
                    <div class="sub">${this._t(Zt[i.type]??"recovery_auto")}</div>
                  </button>
                  ${e?f`<button
                        class="btn primary"
                        ?disabled=${this._busy||s}
                        @click=${e=>{e.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:i.index,...i.name?{name:i.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:f`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:B}
    `}render(){const t=this._info;if(!t)return f`<div class="hint center">…</div>`;const i=this._running(t);return f`
      <div class="list">${t.maps.map(i=>this._renderMap(i,t))}</div>
      ${i?f`<div class="hint">${this._t("maps_running")}</div>`:B}
      ${this.device?.capabilities?.wifi_map?f`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._busy} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?f`<div class="hint">${this._t("wifi_legend")}</div>`:B}`:B}
      <button
        class="btn outline"
        ?disabled=${this._busy||i}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping?f`<button class="btn outline" ?disabled=${this._busy||i} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`:B}
      ${P(this._message)}
    `}};Jt.styles=[e,s`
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
    `],o([a({attribute:!1})],Jt.prototype,"hass",void 0),o([a({attribute:!1})],Jt.prototype,"device",void 0),o([r()],Jt.prototype,"_info",void 0),o([r()],Jt.prototype,"_preview",void 0),o([r()],Jt.prototype,"_renaming",void 0),o([r()],Jt.prototype,"_name",void 0),o([r()],Jt.prototype,"_busy",void 0),o([r()],Jt.prototype,"_message",void 0),Jt=o([h("dc-maps-panel")],Jt);const Bt=t=>new Map(t.map((t,i)=>[t,i+1])),Gt=["rooms","maps","background"],Vt=t=>Gt.includes(t)?"map":"zones",Wt=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","mop_type","order"],Qt=2e4,Xt=[];let Kt=class extends G{constructor(){super(...arguments),this._tool="no-go",this._folded=!1,this._lastTool={zones:"no-go",map:"rooms"},this._shapes=[],this._dirty=!1,this._rooms=V,this._name="",this._ordering=!1,this._picked=[],this._orderMemo={map:new Map,set:V},this._splitShapes={shapes:[]},this._furnitureType=4,this._zoneName=""}isDirty(){return this._dirty||!!this._background?.isDirty()}willUpdate(t){var i,e;if(t.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._roomPending=void 0,this._ordering=!1,this._picked=[],this._orderPending=void 0),t.has("model")&&this.model&&this._orderPending&&(i=this._orderPending.ids,e=this.model.rooms,i.every((t,i)=>e.find(i=>i.id===t)?.order===i+1))&&(this._orderPending=void 0),t.has("model")&&this.model&&(this._mapId=this.model.floorId),(t.has("model")||t.has("localFloor"))&&this.model&&!this._dirty){const t=Tt(this._modelShapes());if(this._pending&&Date.now()<this._pending.until&&!jt(t,this._pending.data))return;this._pending=void 0;jt(t,Tt(this._shapes))&&JSON.stringify(Dt(this._modelShapes(),this.model))===JSON.stringify(Dt(this._shapes,this.model))||(this._shapes=this._modelShapes())}}_modelShapes(){return this.model?Mt(this.model,W(this.localFloor)):[]}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if(this._folded)return{shapes:Xt,selected:V,hideRestrictions:!1};if("background"===this._tool){const t=this._background?.mapPart();return{shapes:t?.shapes??Xt,selected:V,hideRestrictions:!1,background:t?.background}}if("maps"===this._tool)return{shapes:Xt,selected:V,hideRestrictions:!1,override:this._preview};if("rooms"===this._tool){if(this._ordering){const t=this._memo(this._picked);return{shapes:Xt,selected:t.set,hideRestrictions:!1,order:t.map}}const t=this._splitLine;this._splitShapes.line!==t&&(this._splitShapes={line:t,shapes:t?[t]:Xt});const i=this._orderPending&&Date.now()<this._orderPending.until?this._memo(this._orderPending.ids).map:void 0;return{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1,order:i}}return{shapes:this._shapes,selected:V,hideRestrictions:!0}}_memo(t){return this._orderMemo.ids!==t&&(this._orderMemo={ids:t,map:Bt(t),set:new Set(t)}),this._orderMemo}onMapTap(t){if(this._folded||"rooms"!==this._tool||!t.room)return;if(this._ordering)return void(this._room(t.room)?.hidden||(this._picked=(i=this._picked,e=t.room,i.includes(e)?i.filter(t=>t!==e):[...i,e])));var i,e;if("split"===this._roomAction)return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):(s.add(t.room),s.size>2&&s.delete(s.values().next().value)),this._rooms=s,this._roomAction=void 0}onShapeChange(t){this._folded||("background"!==t.style?"split"!==t.style?(this._shapes=this._shapes.map(i=>i.id===t.id?t:i),this._dirty=!0):this._splitLine=t:this._background?.onFrameChange(t))}onShapeDelete(t){if(!this._folded){if("split"===t.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(i=>i.id!==t.id),this._dirty=!0}}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(t){this._setTool("rooms"),this._rooms=new Set([t])}_setTool(t){t!==this._tool&&this._background?.isDirty()&&!confirm(this.t("bg_discard_confirm"))||(this._tool=t,this._lastTool[Vt(t)]=t,this._folded=!1,this._preview=void 0,this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0,this._ordering=!1,this._picked=[])}_add(){if(!this.mapView)return;const[t,e]=this.mapView.centerMm();if("cleaning-zone"===this._tool){const i=this._zoneName.trim();if(this._zoneNameProblem(i))return;return this._shapes=[...this._shapes,{...Q(t,e,1200,"cleaning-zone"),label:i,meta:{angle:0,show:0}}],this._zoneName="",void(this._dirty=!0)}if("furniture"===this._tool){const s=X.find(t=>t.type===this._furnitureType),[o,a]=this.model?this.model.toScreen(t,e):[0,0],r=this.model?.roomAt(o,a)??0;return this._shapes=[...this._shapes,{id:i(),kind:"rect",style:"furniture",points:[t-s.w/2,e-s.h/2,t+s.w/2,e+s.h/2].map(Math.round),meta:{type:s.type,angle:0,scale:1,segmentId:r,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const s="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?K(t,e,1e3,this._tool):Q(t,e,1e3,this._tool);this._shapes=[...this._shapes,s],this._dirty=!0}_discard(){this.model&&(this._shapes=this._modelShapes()),this._dirty=!1,this._message=void 0}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const t=this._mapId,i=Tt(this._shapes),e=((t,i)=>!t||!jt(Tt(Mt(t)),i))(this.model,i);if(e&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const s=this.model?Dt(this._modelShapes(),this.model):void 0,o=Dt(this._shapes,this.model),a=t=>!!s&&JSON.stringify(s[t])!==JSON.stringify(o[t]);if((a("furnitures")||a("curtains"))&&!confirm(this.t("experimental_confirm")))return;const r={...a("furnitures")?{furnitures:o.furnitures}:{},...a("curtains")?{curtains:o.curtains}:{},...a("carpets")?{carpets:o.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...a("thresholds")?{virtual_thresholds:o.thresholds}:{}};this._busy=!0,this._message=void 0;let n=!1;try{const s=e?await Y(this.hass,this.device.entry_id,i,t):void 0;n=e,Object.keys(r).length&&await this._saveObjects(r,t),a("cleaningZones")&&void 0!==t&&await tt(this.hass,this.device.entry_id,t,o.cleaningZones),this._message={text:!1===s?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},e&&this._mapId===t&&(this._pending={data:i,until:Date.now()+Qt}),this._dirty=!1,this._history=void 0}catch(e){const s=v(e,this.hass);this._message={text:n?this.t("saved_partial",{error:s}):this.t("error_prefix",{error:s}),error:!0},n&&this._mapId===t&&(this._pending={data:i,until:Date.now()+Qt})}finally{this._busy=!1}}async _saveObjects(t,i){try{await it(this.hass,this.device.entry_id,t,i)}catch(e){if("backup_failed"!==e.code||!confirm(this.t("backup_failed_confirm",{error:v(e)})))throw e;await it(this.hass,this.device.entry_id,t,i,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._act(async()=>{this._history=await et(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;if(!confirm(this.t(this._dirty?"restore_discard_confirm":"restore_zones_confirm")))return;const i=this._mapId;let e=!0;const s=await this._act(async()=>{e=!1!==(await st(this.hass,this.device.entry_id,t.id))?.confirmed},this.t("restored"));if((!s||this._mapId===i)&&s){e||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:t.data,until:Date.now()+Qt},this._dirty=!1,this._history=void 0;const i=(this.model?this._modelShapes():this._shapes).filter(t=>!Nt.includes(t.style));this._shapes=[...St(t.data),...i]}}_room(t){return this.model?.rooms.find(i=>i.id===t)}_startAction(t){this._roomAction=t,this._message=void 0;const[i]=[...this._rooms];if("rename"===t&&(this._name=this._room(i)?.name??""),"split"===t){const t=this._room(i);t&&(this._splitLine={...K(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const i=[...this._rooms];let e;if("rename"===this._roomAction&&this._name.trim()&&(e={op:"rename",segment:i[0],name:this._name.trim()}),"merge"===this._roomAction&&2===i.length&&(e={op:"merge",segments:i}),"split"===this._roomAction&&this._splitLine&&(e={op:"split",segment:i[0],line:t(this._splitLine)}),!e)return;const s=this._mapId;let o=!0;const a=await this._act(async()=>{let t;try{t=await ot(this.hass,this.device.entry_id,e,!1,s)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:v(i)})))throw i;t=await ot(this.hass,this.device.entry_id,e,!0,s)}o=!1!==t?.confirmed},this.t("room_sent"));a&&!o&&(this._message={text:this.t("saved_unconfirmed")}),a&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=V)}get _orderSupported(){const t=this.device?.entities;return!!t?.switch?.cleaning_sequence||Object.keys(t?.select??{}).some(t=>/^room_\d+_order$/.test(t))}_startOrdering(){this._floorSelected()&&(this._ordering=!0,this._picked=[],this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0)}_cancelOrdering(){this._ordering=!1,this._picked=[]}async _saveOrder(){if(!this.model||!this._picked.length||!this._floorSelected())return;const t=((t,i)=>{const e=i.filter(t=>!t.hidden),s=new Set(e.map(t=>t.id)),o=t.filter(t=>s.has(t)),a=t=>t.order>0?t.order:Number.MAX_SAFE_INTEGER,r=e.filter(t=>!o.includes(t.id)).sort((t,i)=>a(t)-a(i)||t.id-i.id).map(t=>t.id);return[...o,...r]})(this._picked,this.model.rooms);await this._settingCall({setting:"cleaning_sequence",segments:t})&&(this._message={text:this.t("order_saved")},this._orderPending={ids:t,until:Date.now()+Qt},this._ordering=!1,this._picked=[])}_orderNames(t){return t.map((t,i)=>`${i+1}. ${this._room(t)?.name??`#${t}`}`).join(" → ")}_renderOrdering(){return f`
      <div class="hint">${this.t("order_hint")}</div>
      ${at(this.model?.rooms??[],this._memo(this._picked).set,this.t("order_title"),t=>this.onMapTap(t))}
      <div class="title" role="status" aria-live="polite">${this._picked.length?this._orderNames(this._picked):B}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy||!this._picked.length} @click=${this._saveOrder}>${this.t("save")}</button>
        <button class="btn" @click=${this._cancelOrdering}>${this.t("cancel")}</button>
      </div>
    `}_renderOrderSummary(){const t=(this.model?.rooms??[]).filter(t=>t.order>0).sort((t,i)=>t.order-i.order);return f`<div class="row-label group">${this.t("order_title")}</div>
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${t.length?this._orderNames(t.map(t=>t.id)):this.t("order_none")}</span>
        <button class="btn outline" ?disabled=${this._busy} @click=${this._startOrdering}>${this.t("order_set")}</button>
      </div>
      ${this.device?.entities.switch?.cleaning_sequence?f`<div class="list">${this._control("switch","cleaning_sequence")}</div>`:B}`}_renderRooms(){if(this._ordering)return this._renderOrdering();const t=[...this._rooms],i=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),e=this._roomAction;return f`
      <div class="hint">${t.length?i:this.t("rooms_hint")}</div>
      ${"split"===e?B:at(this.model?.rooms??[],this._rooms,this.t("tool_rooms"),t=>this.onMapTap(t))}
      ${t.length?f`<div class="actions">
            ${1===t.length?f`<button class="btn ${"rename"===e?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===e?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:f`<button class="btn ${"merge"===e?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:B}
      ${"rename"===e?f`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${t=>this._name=t.target.value} />`:B}
      ${"split"===e?f`<div class="hint">${this.t("split_hint")}</div>`:B}
      ${"merge"===e?f`<div class="hint">${this.t("merge_hint",{rooms:i})}</div>`:B}
      ${e?f`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy||"rename"===e&&(!this._name.trim()||this._name.trim()===this._room(t[0])?.name)} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:B}
      ${1!==t.length||e?B:this._renderRoomSettings(t[0])}
      ${e?B:this._renderHiddenRooms()}
      ${t.length?B:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(t,i,e){const s=this.device?.entities[t]?.[i],o=s?this.hass?.states[s]:void 0;return this.hass&&rt(o)?nt(this.hass,o,e??ht(o,this.device?.name)):B}_cap(t){return!!this.device?.capabilities?.[t]}async _settingCall(t){return!(!this.hass||!this.device)&&this._act(()=>dt(this.hass,this.device.entry_id,t,this.model?.floorId),this.t("room_sent"))}_sendRoomSetting(t,i){this._roomPending=t,this._settingCall(i).then(i=>{i||this._roomPending!==t||(this._roomPending=void 0)})}_roomState(){const t=this._roomPending;if(t&&Date.now()<t.until)return t;const i=this.model?.rooms??[];return{hidden:new Set(i.filter(t=>t.hidden).map(t=>t.id)),floors:new Map(i.map(t=>[t.id,[t.floorMaterial,t.floorDirection]])),until:0}}_floorSelected(){return!!lt(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_toggleHidden(t){if(!this._floorSelected())return;const i=this._roomState(),e=new Set(i.hidden);e.has(t)?e.delete(t):e.add(t),this._sendRoomSetting({...i,hidden:e,until:Date.now()+Qt},{setting:"hidden_segments",segments:[...e]})}_setFloor(t,i,e){if(!this._floorSelected())return;const s=this._roomState(),o=new Map(s.floors);o.set(t,[i,e]);const a={};for(const[t,[i,e]]of o)i&&(a[String(t)]=[i,e??0]);this._sendRoomSetting({...s,floors:o,until:Date.now()+Qt},{setting:"floor_material",material:a})}_renderHiddenRooms(){if(!this._cap("segment_visibility"))return B;const t=this._roomState().hidden,i=(this.model?.rooms??[]).filter(i=>t.has(i.id));return i.length?f`<div class="row-label group">${this.t("hidden_rooms")}</div>
      <div class="actions">
        ${i.map(t=>f`<button class="btn outline" ?disabled=${this._busy} @click=${()=>this._toggleHidden(t.id)}>
              ${this.t("show_room",{room:t.name||`#${t.id}`})}
            </button>`)}
      </div>`:B}_renderRoomExtras(t){const i=this.model?.rooms.find(i=>i.id===t);if(!i)return B;const e=this._roomState(),s=e.hidden.has(t),[o,a]=e.floors.get(t)??[i.floorMaterial,i.floorDirection];return f`
      <div class="list">
        ${this._control("select",`room_${t}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?f`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${_t(s,()=>this._toggleHidden(t),this.t("hide_room"))}
            </div>`:B}
      </div>
      ${this._cap("floor_material")?f`${ct(B,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,i])=>({value:t,label:this.t(i)})),o,i=>this._setFloor(t,i,a))}
          ${1===o&&this._cap("floor_direction_cleaning")?ct(B,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],a??0,i=>this._setFloor(t,1,i)):B}`:B}
    `}_renderRoomSettings(t){const i=Wt.map(i=>this._control("select",`room_${t}_${i}`)).filter(t=>t!==B);return f`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${i.length?f`<div class="list">${i}</div>`:f`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return f`${this._orderSupported?this._renderOrderSummary():B}<div class="list">
      ${this._control("switch","customized_cleaning")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,i={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),e="furniture"===this._tool||"curtain"===this._tool;return f`
      ${e?f`<div class="message">${this.t("experimental_hint")}</div>`:B}
      ${"furniture"===this._tool?f`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${t=>this._furnitureType=Number(t.target.value)}>
              ${X.map(t=>f`<option value=${t.type} ?selected=${t.type===this._furnitureType}>${this.t(t.label)}</option>`)}
            </select>
          </div>`:B}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${w(A,18)} ${i}</button>
      </div>
      ${this._renderSaveRow()}
      ${"carpet"===this._tool?this._renderCarpets():B}
    `}_renderSaveRow(){const t=this._zonesProblem();return f`${t?f`<div class="hint" role="alert">${this.t(t)}</div>`:B}
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy||!!t} @click=${this._save}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${w(S)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${w(mt)}</button>
      </div>
      ${this._history?this._renderHistory():B}`}_zoneNameProblem(t,i){const e=pt(t);if(!e)return"zone_name_empty";return this._shapes.some(t=>"cleaning-zone"===t.style&&t.id!==i&&pt(t.label??"")===e)?"zone_name_taken":void 0}_zonesProblem(){return this._shapes.filter(t=>"cleaning-zone"===t.style).map(t=>this._zoneNameProblem(t.label??"",t.id)).find(Boolean)}_updateZone(t,i){this._shapes=this._shapes.map(e=>e.id===t?{...e,...i,meta:{...e.meta,...i.meta}}:e),this._dirty=!0}_renderCleaningZones(){const t=this._shapes.filter(t=>"cleaning-zone"===t.style),i=this._zoneName.trim(),e=i?this._zoneNameProblem(i):void 0;return f`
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
        <button class="btn outline" ?disabled=${!i||!!e} @click=${this._add}>${w(A,18)} ${this.t("add_cleaning_zone")}</button>
      </div>
      ${e?f`<div class="hint" role="alert">${this.t(e)}</div>`:B}
      ${t.length?f`<div class="list">
            ${t.map(t=>{const i=!!t.meta?.show,e=this.t(i?"hide_zone_name":"show_zone_name");return f`<div class="item">
                <input
                  type="text"
                  class="grow"
                  maxlength=${ut}
                  aria-label=${this.t("zone_name")}
                  .value=${t.label??""}
                  @input=${i=>this._updateZone(t.id,{label:i.target.value})}
                />
                <button class="btn icon-only" title=${e} aria-label=${e} aria-pressed=${i?"true":"false"} @click=${()=>this._updateZone(t.id,{meta:{show:i?0:1}})}>
                  ${w(i?vt:gt)}
                </button>
              </div>`})}
          </div>`:f`<div class="hint">${this.t("cleaning_zones_none")}</div>`}
      ${this._renderSaveRow()}
    `}_carpetRoom(t){const i=this.model;if(!i)return"";const[e,s]=i.toScreen(t.x,t.y),o=i.rooms.find(t=>t.id===i.roomAt(e,s));return o?` · ${o.name}`:""}_carpetSetting(t,i,e){return!!this._floorSelected()&&(this._settingCall({setting:t,carpet_id:i.id,object_type:i.objectType,value:e}),!0)}_renderCarpets(){const t=this.model?.carpetInfo??[],i=this._cap("carpet_type"),e=this._cap("carpet_recognition");if(!t.length||!i&&!e)return B;const s=[5,6,7,...this._cap("floor_mats")?[8]:[]],o=[0,1,2,3,4,5,6],a=(t,i,e,s,o)=>f`<label class="item">
        <span class="grow sub">${t}</span>
        <select
          ?disabled=${this._busy}
          @change=${t=>{const i=t.target;o(Number(i.value))||(i.value=null==e?"":String(e))}}
        >
          ${null!=e&&i.includes(e)?B:f`<option value="" selected disabled>—</option>`}
          ${i.map(t=>f`<option value=${t} ?selected=${t===e}>${this.t(`${s}${t}`)}</option>`)}
        </select>
      </label>`;return f`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${t.map((t,r)=>f`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:r+1})}${this._carpetRoom(t)}${0===t.objectType?f` <span class="sub">(${this.t("carpet_detected")})</span>`:B}</div>
          </div>
          ${i?a(this.t("carpet_type_label"),s,t.type,"carpet_type_",i=>this._carpetSetting("carpet_type",t,i)):B}
          ${e?a(this.t("carpet_cleaning_label"),o,t.cleaning,"carpet_cleaning_",i=>this._carpetSetting("carpet_cleaning",t,i)):B}
        </div>`)}
    `}_renderHistory(){const t=(this._history??[]).filter(t=>null!=t.map_id&&(void 0===this._mapId||t.map_id===this._mapId||!t.floor_key&&t.map_id===this.model?.mapId)),i=lt(this.model?.floorId,this.vacuum);return f`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length&&!i?f`<div class="hint">${this.t("floor_not_selected")}</div>`:B}
      ${t.length?f`<div class="list">
            ${t.map(t=>f`<div class="item">
                <div class="grow">
                  <div class="title">${L(this.hass,t.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy||!i} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:f`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!bt(this.hass))return f`<div class="hint center">${this.t("admin_only")}</div>`;const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?.furnituresSupported?[["furniture",this.t("tool_furniture")]]:[],...this.model?[["cleaning-zone",this.t("tool_cleaning_zone")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")],["background",this.t("tool_background")]],i=this._folded?void 0:Vt(this._tool),e=t=>i===t?this._folded=!0:this._setTool(this._lastTool[t]),s=(s,o,a)=>{const r=t.filter(([t])=>Vt(t)===s);return f`<div class="block">
        ${yt(this.t(o),void 0,this.t(a),i===s,`dc-edit-${s}`,()=>e(s))}
        ${ft(i===s,`dc-edit-${s}`,f`<div class="segmented">
              ${r.map(([t,i])=>f`<button class=${this._tool===t?"on":""} aria-pressed=${this._tool===t?"true":"false"} @click=${()=>this._setTool(t)}>${i}</button>`)}
            </div>
            ${s===Vt(this._tool)?this._renderTool():B}`)}
        ${s===Vt(this._tool)?P(this._message):B}
      </div>`};return f`${s("zones","zone_tools_title","zone_tools_desc")} ${s("map","map_tools_title","map_tools_desc")}`}_renderTool(){return f`${"maps"===this._tool?f`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():"background"===this._tool?f`<dc-background-editor
                .hass=${this.hass}
                .device=${this.device}
                .model=${this.model}
                .floor=${this.localFloor}
                @background-change=${()=>this.requestUpdate()}
              ></dc-background-editor>`:"cleaning-zone"===this._tool?this._renderCleaningZones():this._renderRestrictions()}`}};Kt.styles=e,o([r()],Kt.prototype,"_tool",void 0),o([r()],Kt.prototype,"_folded",void 0),o([n("dc-background-editor")],Kt.prototype,"_background",void 0),o([r()],Kt.prototype,"_shapes",void 0),o([r()],Kt.prototype,"_dirty",void 0),o([r()],Kt.prototype,"_history",void 0),o([r()],Kt.prototype,"_rooms",void 0),o([r()],Kt.prototype,"_roomAction",void 0),o([r()],Kt.prototype,"_name",void 0),o([r()],Kt.prototype,"_splitLine",void 0),o([r()],Kt.prototype,"_preview",void 0),o([r()],Kt.prototype,"_ordering",void 0),o([r()],Kt.prototype,"_picked",void 0),o([r()],Kt.prototype,"_furnitureType",void 0),o([r()],Kt.prototype,"_zoneName",void 0),Kt=o([h("dc-editor-section")],Kt);export{Kt as DcEditorSection};
