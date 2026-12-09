import{n as t,a as i,s as e,i as s,_ as r,b as o,r as a,e as n,t as h,c as d,E as l,l as _,d as c,f as p,p as m,g as u,h as g,u as v,j as y,k as f,m as b,o as $,q as w,v as k,w as x,x as S,A as I,y as M,z as D,B as P,C as R,D as O,F as j,G as A,H as T,I as C,J as N,K as L,L as E,M as z,N as q,O as F,P as H,Q as U,R as J,S as G,T as V,U as W,V as B,W as Q,X,Y as Z,Z as K,$ as Y,a0 as tt,a1 as it,a2 as et,a3 as st,a4 as rt,a5 as ot,a6 as at,a7 as nt,a8 as ht,a9 as dt,aa as lt}from"../dreame-control.js";const _t=(t,i)=>{const e=t.carpets?.[i],s=t.carpetEllipses[i]?1:0;if(!e)return{ellipse:s};const[r,o]=[(a=e).reduce((t,i)=>t+i[0],0)/a.length,a.reduce((t,i)=>t+i[1],0)/a.length];var a;const n=t.carpetInfo.find(t=>1===t.objectType&&t.x===r&&t.y===o);return n?null==n.type?{carpetId:n.id,ellipse:s}:{carpetId:n.id,ellipse:s,carpetType:n.type}:{ellipse:s}},ct=(t,i)=>{const e=t.meta?.carpetId;return(null!=e&&-1!==e?i?.carpetInfo.find(t=>1===t.objectType&&t.id===e)?.type:void 0)??t.meta?.carpetType??7},pt=(i,e)=>i.filter(t=>"carpet"===t.style).map(i=>[...t(i),i.meta?.carpetId??-1,i.meta?.ellipse??0,ct(i,e)]),mt=t=>{const i=t.map(t=>t[0]),e=t.map(t=>t[1]);return[Math.min(...i),Math.min(...e),Math.max(...i),Math.max(...e)]},ut=t=>[...t.zones.map(t=>({id:i(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:i(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:i(),kind:"line",style:"wall",points:t.slice(0,4)}))],gt=t=>{const i=Math.round(t.x-t.width/2),e=Math.round(t.y-t.height/2);return[i,e,i+Math.round(t.width),e+Math.round(t.height)]},vt=t=>({id:i(),kind:"rect",style:"furniture",points:gt(t),meta:{local:1,type:t.type,angle:t.angle}}),yt=(t,e=[])=>[...ut({zones:t.noGo.map(mt),no_mops:t.noMop.map(mt),walls:t.walls}),...(t.carpets??[]).map((e,s)=>({id:i(),kind:"rect",style:"carpet",points:mt(e),meta:_t(t,s)})),...(t.virtualThresholds??[]).map(t=>({id:i(),kind:"line",style:"threshold",points:t.slice(0,4)})),...(t.curtains??[]).map(t=>({id:i(),kind:"line",style:"curtain",points:t.slice(0,4)})),...t.furnitures.map(t=>({id:i(),kind:"rect",style:"furniture",points:[t.x-t.width/2,t.y-t.height/2,t.x+t.width/2,t.y+t.height/2].map(Math.round),meta:{type:t.type,angle:t.angle,scale:t.scale,segmentId:t.segmentId,furnitureId:t.furnitureId,editType:t.editType}})),...t.furnituresSupported?[]:e.map(vt)],ft=i=>i.filter(t=>"furniture"===t.style&&!t.meta?.local).map(i=>{const[e,s,r,o]=t(i),a=i.meta??{};return[a.furnitureId??-1,a.type??4,a.segmentId??0,r-e,o-s,Math.round((e+r)/2),Math.round((s+o)/2),a.angle??0,a.scale??1,a.editType??0,1]}),bt=i=>i.filter(t=>"furniture"===t.style&&t.meta?.local).map(i=>{const[e,s,r,o]=t(i);return{type:i.meta?.type??4,x:(e+r)/2,y:(s+o)/2,width:r-e,height:o-s,angle:i.meta?.angle??0}}),$t=(i,e)=>({carpets:pt(i,e),thresholds:i.filter(t=>"threshold"===t.style).map(t),curtains:i.filter(t=>"curtain"===t.style).map(t),furnitures:ft(i),localFurnitures:bt(i)}),wt=i=>{const e=e=>i.filter(t=>t.style===e).map(t);return{walls:e("wall"),zones:e("no-go"),no_mops:e("no-mop")}},kt=["no-go","no-mop","wall"],xt=(t,i)=>JSON.stringify(t)===JSON.stringify(i),St=9961472,It=["image/png","image/jpeg","image/gif"];class Mt extends Error{}class Dt extends Error{}const Pt=async t=>{const i=URL.createObjectURL(t);try{const e=new Image;e.src=i;try{await e.decode()}catch{throw new Mt(t.name)}const s=e.naturalWidth||2e3,r=e.naturalHeight||2e3,[o,a]=((t,i,e=3e3)=>{const s=Math.min(1,e/Math.max(t,i));return[Math.max(1,Math.round(t*s)),Math.max(1,Math.round(i*s))]})(s,r);if(o===s&&a===r&&It.includes(t.type)&&t.size<=St)return{blob:t,width:s,height:r,name:t.name};const n=(t,i,s)=>{const r=document.createElement("canvas");r.width=t,r.height=i;const o=r.getContext("2d");return o&&"image/jpeg"===s&&(o.fillStyle="#fff",o.fillRect(0,0,t,i)),o?.drawImage(e,0,0,t,i),new Promise(t=>r.toBlob(t,s,.85))};return await(async(t,i,e,s,r=9961472)=>{let[o,a]=[i,e];for(let i=0;i<6;i++){for(const e of s&&0===i?["image/png","image/jpeg"]:["image/jpeg"]){const i=await t(o,a,e);if(!i)throw new Mt;if(i.size<=r)return{blob:i,width:o,height:a,name:"image/png"===e?"plan.png":"plan.jpg"}}[o,a]=[Math.max(1,Math.round(.75*o)),Math.max(1,Math.round(.75*a))]}throw new Dt})(n,o,a,"image/jpeg"!==t.type)}finally{URL.revokeObjectURL(i)}};class Rt extends Error{}const Ot=[];let jt=class extends d{constructor(){super(...arguments),this.floor=l,this._aligning=!1,this._busy=!1,this._frame={shapes:Ot}}t(t,i){return _(this.hass,t,i)}get _saved(){return this.floor.background}isDirty(){return this._aligning&&!c(this._draft,this._saved)}mapPart(){const t=this._draft;return t?this._aligning?(this._frame.of!==t&&(this._frame={of:t,shapes:[p(t)]}),{shapes:this._frame.shapes,background:t}):{shapes:Ot,background:t}:{shapes:Ot}}onFrameChange(t){this._aligning&&this._draft&&this._setDraft(m(this._draft,t))}willUpdate(t){const i=this.model?.floorId;t.has("model")&&void 0!==i&&void 0!==this._floorId&&i!==this._floorId&&(this.isDirty()&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._aligning=!1,this._setDraft(void 0)),void 0!==i&&(this._floorId=i)}_setDraft(t){t!==this._draft&&(this._draft=t,this.dispatchEvent(new CustomEvent("background-change",{bubbles:!0,composed:!0})))}async _save(t){if(!this.hass||!this.device||void 0===this._floorId)return!1;this._busy=!0,this._message=void 0;try{return await u(this.hass,this.device.entry_id,this._floorId,t),!0}catch(t){return this._message={text:this.t("error_prefix",{error:g(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _pick(){const t=this._file,i=t?.files?.[0];t&&(t.value="");const{hass:e,device:s,model:r}=this,o=this._floorId;if(!(i&&e&&s&&r&&void 0!==o))return;if(this.isDirty()&&!confirm(this.t("bg_discard_confirm")))return;let a;this._busy=!0,this._message=void 0;try{const t=await Pt(i);if(a=await v(e,t.blob,t.name),this._floorId!==o)throw new Rt;const n=y(r,a,t.width,t.height);if(await u(e,s.entry_id,o,n),this._floorId!==o)return;this._aligning=!0,this._setDraft(n),this._message={text:this.t("bg_added")}}catch(t){a&&f(e,a).catch(()=>{});const i=t instanceof Rt?this.t("edit_map_changed"):t instanceof Mt?this.t("bg_unreadable"):t instanceof Dt||"image_too_large"===t.code?this.t("bg_too_large"):this.t("error_prefix",{error:g(t,e)});this._message={text:i,error:!0}}finally{this._busy=!1}}_startAligning(){this._saved&&(this._aligning=!0,this._message=void 0,this._setDraft({...this._saved}))}_cancel(){this._aligning=!1,this._message=void 0,this._setDraft(void 0)}async _confirmAlign(){this._draft&&await this._save(this._draft)&&(this._aligning=!1,this._setDraft(void 0),this._message={text:this.t("bg_saved")})}async _remove(){confirm(this.t("bg_remove_confirm"))&&await this._save(null)&&(this._aligning=!1,this._setDraft(void 0),this._message=void 0)}_opacity(t,i){const e=this._draft??this._saved;if(!e)return;const s={...e,opacity:Number(t.target.value)/100};this._setDraft(s),i&&!this._aligning&&this._save(s).then(()=>{this._draft!==s||this._aligning||this._setDraft(void 0)})}_adjust(t){this._draft&&this._setDraft(t(this._draft))}_renderOpacity(t){const i=Math.round(100*t.opacity);return b`<div class="row">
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
    </div>`}_renderAlign(t){const i=(t,i,e)=>b`<button class="btn icon-only" title=${this.t(t)} aria-label=${this.t(t)} @click=${()=>this._adjust(e)}>${w(i)}</button>`;return b`
      <div class="hint">${this.t("bg_align_hint")}</div>
      <div class="row">
        <span class="row-label">${this.t("bg_rotation")} · <b>${t.angle}°</b></span>
        <div class="rotation">
          ${i("bg_rotate_left",O,t=>R(t,90))}
          <input
            type="range"
            min="-180"
            max="180"
            step="0.5"
            aria-label=${this.t("bg_rotation")}
            .value=${String(t.angle)}
            @input=${t=>this._adjust(i=>({...i,angle:$(Number(t.target.value))}))}
          />
          ${i("bg_rotate_right",j,t=>R(t,-90))}
        </div>
      </div>
      <div class="item">
        <div class="grow title">${this.t("bg_size")}</div>
        ${i("bg_smaller",T,t=>A(t,1/1.02))}
        ${i("bg_larger",C,t=>A(t,1.02))}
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
    `}render(){const t=this._saved,i=this._draft??t,e=!!this.model&&!this.model.empty&&!this._busy;return b`
      <input type="file" accept="image/*" hidden @change=${this._pick} />
      <div class="hint">${this.t("bg_intro")}</div>
      ${this._aligning&&i?this._renderAlign(i):i?b`${this._renderOpacity(i)}
              <div class="actions">
                <button class="btn outline" ?disabled=${!e} @click=${this._startAligning}>${w(M,18)} ${this.t("bg_adjust")}</button>
                <button class="btn outline" ?disabled=${!e} @click=${()=>this._file?.click()}>${w(D,18)} ${this.t("bg_replace")}</button>
                <button class="btn icon-only" title=${this.t("bg_remove")} aria-label=${this.t("bg_remove")} ?disabled=${!e} @click=${this._remove}>
                  ${w(P)}
                </button>
              </div>`:b`<div class="actions">
              <button class="btn primary" ?disabled=${!e} @click=${()=>this._file?.click()}>${w(D,18)} ${this.t("bg_choose")}</button>
            </div>`}
      ${this._message?.text?b`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
    `}};jt.styles=[e,s`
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
    `],r([o({attribute:!1})],jt.prototype,"hass",void 0),r([o({attribute:!1})],jt.prototype,"device",void 0),r([o({attribute:!1})],jt.prototype,"model",void 0),r([o({attribute:!1})],jt.prototype,"floor",void 0),r([a()],jt.prototype,"_draft",void 0),r([a()],jt.prototype,"_aligning",void 0),r([a()],jt.prototype,"_busy",void 0),r([a()],jt.prototype,"_message",void 0),r([n("input[type=file]")],jt.prototype,"_file",void 0),jt=r([h("dc-background-editor")],jt);const At={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},Tt=["cleaning","paused","returning"];let Ct=class extends d{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,i){return _(this.hass,t,i)}async _reload(){if(this.hass&&this.device)try{this._info=await N(this.hass,this.device.entry_id)}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}}_vacuum(){const t=this.device&&L(this.device);return t?this.hass?.states[t]:void 0}_mapName(t){const i=this._vacuum()?.attributes.maps;return i?.find(i=>i.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){return t?E(this.hass,t,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(t){const i=this._vacuum();return i&&"unavailable"!==i.state?Tt.includes(i.state):t.running}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,i){if(this._preview?.mapId===t.map_id&&this._preview.index===i.index)return void this.clearPreview();this._preview={mapId:t.map_id,index:i.index};const e=++this._previewSeq;this._busy=!0,this._message=void 0;try{const e=await z(this.hass,this.device.entry_id,t.map_id,i.index,i.name);if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._emitPreview({model:new q(e.map,F(e.map,e.names,this._vacuum())),label:`${this._mapName(t)} · ${this._date(i.ts)}`})}catch(e){if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:g(e,this.hass)}),error:!0},"recovery_changed"===e.code&&await this._reload()}finally{e===this._previewSeq&&(this._busy=!1)}}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const t=++this._previewSeq;this._busy=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new q(t.map,t.names,!1,!0),label:this._t("wifi_map")})}catch(t){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}finally{t===this._previewSeq&&(this._busy=!1)}}async _deleteMap(t,i){let e=0;try{e=H(await U(this.hass,this.device),t.map_id).length}catch{}await this._do({op:"delete",map_id:t.map_id},e?this._t("delete_map_confirm_schedules",{name:i,count:e}):this._t("delete_map_confirm",{name:i}))}async _fullMapping(){const t=this.device?.entities.button?.start_mapping;if(t&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:t}),this._message={text:this._t("full_mapping_started")}}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(t,i,e){if(!i||confirm(i)){this._busy=!0,this._message=void 0;try{let i=null;try{i=await J(this.hass,this.device.entry_id,t)}catch(i){const e=i.code;if("restore"!==t.op||"backup_failed"!==e)throw i;if(!confirm(this._t("restore_without_backup_confirm",{error:g(i)})))return;await J(this.hass,this.device.entry_id,{...t,skip_backup:!0})}this._message={text:!1===i?.confirmed?this._t("saved_unconfirmed"):e??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:g(t,this.hass)}),error:!0},"recovery_changed"===t.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}_renderMap(t,i){const e=this._mapName(t),s=this._running(i);return b`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?b`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${t=>this._name=t.target.value}
              />`:b`<div class="title">${e}</div>`}
          ${t.selected?b`<div class="sub">${this._t("map_active")}</div>`:I}
        </div>
        ${this._renaming===t.map_id?b`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:b`
              ${i.multi_map&&!t.selected?b`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:I}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=e)}>${this._t("rename")}</button>
              ${i.maps.length>1?b`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._deleteMap(t,e)}>${this._t("delete")}</button>`:I}
            `}
      </div>
      ${i.can_recover&&t.recovery.length?b`<div class="row-label">${this._t("recovery_title",{name:e})}</div>
            <div class="list">
              ${t.recovery.map(i=>{const e=this._preview?.mapId===t.map_id&&this._preview.index===i.index;return b`<div class="item ${e?"active":""}">
                  <button class="grow row-button" aria-pressed=${e?"true":"false"} @click=${()=>this._togglePreview(t,i)}>
                    <div class="title">${this._date(i.ts)}</div>
                    <div class="sub">${this._t(At[i.type]??"recovery_auto")}</div>
                  </button>
                  ${e?b`<button
                        class="btn primary"
                        ?disabled=${this._busy||s}
                        @click=${e=>{e.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:i.index,...i.name?{name:i.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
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
    `}};Ct.styles=[e,s`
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
    `],r([o({attribute:!1})],Ct.prototype,"hass",void 0),r([o({attribute:!1})],Ct.prototype,"device",void 0),r([a()],Ct.prototype,"_info",void 0),r([a()],Ct.prototype,"_preview",void 0),r([a()],Ct.prototype,"_renaming",void 0),r([a()],Ct.prototype,"_name",void 0),r([a()],Ct.prototype,"_busy",void 0),r([a()],Ct.prototype,"_message",void 0),Ct=r([h("dc-maps-panel")],Ct);const Nt=t=>new Map(t.map((t,i)=>[t,i+1])),Lt=[{type:1,label:"fur_single_bed",w:900,h:2e3},{type:2,label:"fur_double_bed",w:1600,h:2e3},{type:3,label:"fur_armchair",w:800,h:800},{type:4,label:"fur_sofa2",w:1500,h:900},{type:5,label:"fur_sofa3",w:2100,h:900},{type:6,label:"fur_dining_table",w:1600,h:900},{type:8,label:"fur_coffee_table",w:1100,h:600},{type:9,label:"fur_toilet",w:400,h:700},{type:11,label:"fur_pet_bed",w:700,h:600},{type:12,label:"fur_food_bowl",w:300,h:300},{type:14,label:"fur_fridge",w:700,h:700},{type:15,label:"fur_washing_machine",w:600,h:600},{type:18,label:"fur_tv_cabinet",w:1800,h:450},{type:21,label:"fur_wardrobe",w:1500,h:600},{type:26,label:"fur_table",w:1200,h:700}],Et=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","mop_type","order"],zt=2e4,qt=[];let Ft=class extends G{constructor(){super(...arguments),this._tool="no-go",this._shapes=[],this._dirty=!1,this._busy=!1,this._rooms=V,this._name="",this._ordering=!1,this._picked=[],this._orderMemo={map:new Map,set:V},this._splitShapes={shapes:[]},this._furnitureType=4}isDirty(){return this._dirty||!!this._background?.isDirty()}willUpdate(t){var i,e;if(t.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._roomPending=void 0,this._ordering=!1,this._picked=[],this._orderPending=void 0),t.has("model")&&this.model&&this._orderPending&&(i=this._orderPending.ids,e=this.model.rooms,i.every((t,i)=>e.find(i=>i.id===t)?.order===i+1))&&(this._orderPending=void 0),t.has("model")&&this.model&&(this._mapId=this.model.floorId),(t.has("model")||t.has("localFloor"))&&this.model&&!this._dirty){const t=wt(this._modelShapes());if(this._pending&&Date.now()<this._pending.until&&!xt(t,this._pending.data))return;this._pending=void 0;xt(t,wt(this._shapes))&&JSON.stringify($t(this._modelShapes(),this.model))===JSON.stringify($t(this._shapes,this.model))||(this._shapes=this._modelShapes())}}_modelShapes(){return this.model?yt(this.model,this.localFloor.furnitures):[]}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if("background"===this._tool){const t=this._background?.mapPart();return{shapes:t?.shapes??qt,selected:V,hideRestrictions:!1,background:t?.background}}if("maps"===this._tool)return{shapes:qt,selected:V,hideRestrictions:!1,override:this._preview};if("rooms"===this._tool){if(this._ordering){const t=this._memo(this._picked);return{shapes:qt,selected:t.set,hideRestrictions:!1,order:t.map}}const t=this._splitLine;this._splitShapes.line!==t&&(this._splitShapes={line:t,shapes:t?[t]:qt});const i=this._orderPending&&Date.now()<this._orderPending.until?this._memo(this._orderPending.ids).map:void 0;return{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1,order:i}}return{shapes:this._shapes,selected:V,hideRestrictions:!0}}_memo(t){return this._orderMemo.ids!==t&&(this._orderMemo={ids:t,map:Nt(t),set:new Set(t)}),this._orderMemo}onMapTap(t){if("rooms"!==this._tool||!t.room)return;if(this._ordering)return void(this._room(t.room)?.hidden||(this._picked=(i=this._picked,e=t.room,i.includes(e)?i.filter(t=>t!==e):[...i,e])));var i,e;if("split"===this._roomAction)return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):(s.add(t.room),s.size>2&&s.delete(s.values().next().value)),this._rooms=s,this._roomAction=void 0}onShapeChange(t){"background"!==t.style?"split"!==t.style?(this._shapes=this._shapes.map(i=>i.id===t.id?t:i),this._dirty=!0):this._splitLine=t:this._background?.onFrameChange(t)}onShapeDelete(t){if("split"===t.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(i=>i.id!==t.id),this._dirty=!0}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(t){this._setTool("rooms"),this._rooms=new Set([t])}_setTool(t){t!==this._tool&&this._background?.isDirty()&&!confirm(this.t("bg_discard_confirm"))||(this._tool=t,this._preview=void 0,this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0,this._ordering=!1,this._picked=[])}_add(){if(!this.mapView)return;const[t,e]=this.mapView.centerMm();if("furniture"===this._tool){const s=Lt.find(t=>t.type===this._furnitureType),[r,o]=this.model?this.model.toScreen(t,e):[0,0],a=this.model?.roomAt(r,o)??0;return this._shapes=[...this._shapes,{id:i(),kind:"rect",style:"furniture",points:[t-s.w/2,e-s.h/2,t+s.w/2,e+s.h/2].map(Math.round),meta:!1===this.model?.furnituresSupported?{local:1,type:s.type,angle:0}:{type:s.type,angle:0,scale:1,segmentId:a,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const s="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?W(t,e,1e3,this._tool):B(t,e,1e3,this._tool);this._shapes=[...this._shapes,s],this._dirty=!0}_discard(){this.model&&(this._shapes=this._modelShapes()),this._dirty=!1,this._message=void 0}async _run(t,i){this._busy=!0,this._message=void 0;try{return await t(),this._message={text:i},!0}catch(t){return this._message={text:this.t("error_prefix",{error:g(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const t=wt(this._shapes),i=((t,i)=>!t||!xt(wt(yt(t)),i))(this.model,t);if(i&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const e=this.model?$t(this._modelShapes(),this.model):void 0,s=$t(this._shapes,this.model),r=t=>!!e&&JSON.stringify(e[t])!==JSON.stringify(s[t]);if((r("furnitures")||r("curtains"))&&!confirm(this.t("experimental_confirm")))return;const o={...r("furnitures")?{furnitures:s.furnitures}:{},...r("curtains")?{curtains:s.curtains}:{},...r("carpets")?{carpets:s.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...r("thresholds")?{virtual_thresholds:s.thresholds}:{}};this._busy=!0,this._message=void 0;let a=!1;try{const e=i?await Q(this.hass,this.device.entry_id,t,this._mapId):void 0;a=i,Object.keys(o).length&&await this._saveObjects(o),r("localFurnitures")&&void 0!==this._mapId&&await X(this.hass,this.device.entry_id,this._mapId,s.localFurnitures),this._message={text:!1===e?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},i&&(this._pending={data:t,until:Date.now()+zt}),this._dirty=!1,this._history=void 0}catch(i){const e=g(i,this.hass);this._message={text:a?this.t("saved_partial",{error:e}):this.t("error_prefix",{error:e}),error:!0},a&&(this._pending={data:t,until:Date.now()+zt})}finally{this._busy=!1}}async _saveObjects(t){try{await Z(this.hass,this.device.entry_id,t,this._mapId)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:g(i)})))throw i;await Z(this.hass,this.device.entry_id,t,this._mapId,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._run(async()=>{this._history=await K(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;if(this._dirty&&!confirm(this.t("restore_discard_confirm")))return;let i=!0;if(await this._run(async()=>{i=!1!==(await Y(this.hass,this.device.entry_id,t.id))?.confirmed},this.t("restored"))){i||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:t.data,until:Date.now()+zt},this._dirty=!1,this._history=void 0;const e=(this.model?this._modelShapes():this._shapes).filter(t=>!kt.includes(t.style));this._shapes=[...ut(t.data),...e]}}_room(t){return this.model?.rooms.find(i=>i.id===t)}_startAction(t){this._roomAction=t,this._message=void 0;const[i]=[...this._rooms];if("rename"===t&&(this._name=this._room(i)?.name??""),"split"===t){const t=this._room(i);t&&(this._splitLine={...W(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const i=[...this._rooms];let e;if("rename"===this._roomAction&&this._name.trim()&&(e={op:"rename",segment:i[0],name:this._name.trim()}),"merge"===this._roomAction&&2===i.length&&(e={op:"merge",segments:i}),"split"===this._roomAction&&this._splitLine&&(e={op:"split",segment:i[0],line:t(this._splitLine)}),!e)return;let s=!0;const r=await this._run(async()=>{let t;try{t=await tt(this.hass,this.device.entry_id,e,!1,this._mapId)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:g(i)})))throw i;t=await tt(this.hass,this.device.entry_id,e,!0,this._mapId)}s=!1!==t?.confirmed},this.t("room_sent"));r&&!s&&(this._message={text:this.t("saved_unconfirmed")}),r&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=V)}get _orderSupported(){const t=this.device?.entities;return!!t?.switch?.cleaning_sequence||Object.keys(t?.select??{}).some(t=>/^room_\d+_order$/.test(t))}_startOrdering(){this._floorSelected()&&(this._ordering=!0,this._picked=[],this._rooms=V,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0)}_cancelOrdering(){this._ordering=!1,this._picked=[]}async _saveOrder(){if(!this.model||!this._picked.length||!this._floorSelected())return;const t=((t,i)=>{const e=i.filter(t=>!t.hidden),s=new Set(e.map(t=>t.id)),r=t.filter(t=>s.has(t)),o=t=>t.order>0?t.order:Number.MAX_SAFE_INTEGER,a=e.filter(t=>!r.includes(t.id)).sort((t,i)=>o(t)-o(i)||t.id-i.id).map(t=>t.id);return[...r,...a]})(this._picked,this.model.rooms);await this._settingCall({setting:"cleaning_sequence",segments:t})&&(this._message={text:this.t("order_saved")},this._orderPending={ids:t,until:Date.now()+zt},this._ordering=!1,this._picked=[])}_orderNames(t){return t.map((t,i)=>`${i+1}. ${this._room(t)?.name??`#${t}`}`).join(" → ")}_renderOrdering(){return b`
      <div class="hint">${this.t("order_hint")}</div>
      ${it(this.model?.rooms??[],this._memo(this._picked).set,this.t("order_title"),t=>this.onMapTap(t))}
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
      ${this.device?.entities.switch?.cleaning_sequence?b`<div class="list">${this._control("switch","cleaning_sequence")}</div>`:I}`}_renderRooms(){if(this._ordering)return this._renderOrdering();const t=[...this._rooms],i=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),e=this._roomAction;return b`
      <div class="hint">${t.length?i:this.t("rooms_hint")}</div>
      ${"split"===e?I:it(this.model?.rooms??[],this._rooms,this.t("tool_rooms"),t=>this.onMapTap(t))}
      ${t.length?b`<div class="actions">
            ${1===t.length?b`<button class="btn ${"rename"===e?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===e?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:b`<button class="btn ${"merge"===e?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:I}
      ${"rename"===e?b`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${t=>this._name=t.target.value} />`:I}
      ${"split"===e?b`<div class="hint">${this.t("split_hint")}</div>`:I}
      ${"merge"===e?b`<div class="hint">${this.t("merge_hint",{rooms:i})}</div>`:I}
      ${e?b`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy||"rename"===e&&(!this._name.trim()||this._name.trim()===this._room(t[0])?.name)} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:I}
      ${1!==t.length||e?I:this._renderRoomSettings(t[0])}
      ${t.length?I:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(t,i,e){const s=this.device?.entities[t]?.[i],r=s?this.hass?.states[s]:void 0;return this.hass&&et(r)?st(this.hass,r,e??rt(r,this.device?.name)):I}_cap(t){return!!this.device?.capabilities?.[t]}async _settingCall(t){return!(!this.hass||!this.device)&&this._run(()=>ot(this.hass,this.device.entry_id,t,this.model?.floorId),this.t("room_sent"))}_sendRoomSetting(t,i){this._roomPending=t,this._settingCall(i).then(i=>{i||this._roomPending!==t||(this._roomPending=void 0)})}_roomState(){const t=this._roomPending;if(t&&Date.now()<t.until)return t;const i=this.model?.rooms??[];return{hidden:new Set(i.filter(t=>t.hidden).map(t=>t.id)),floors:new Map(i.map(t=>[t.id,[t.floorMaterial,t.floorDirection]])),until:0}}_floorSelected(){return!!at(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_toggleHidden(t){if(!this._floorSelected())return;const i=this._roomState(),e=new Set(i.hidden);e.has(t)?e.delete(t):e.add(t),this._sendRoomSetting({...i,hidden:e,until:Date.now()+zt},{setting:"hidden_segments",segments:[...e]})}_setFloor(t,i,e){if(!this._floorSelected())return;const s=this._roomState(),r=new Map(s.floors);r.set(t,[i,e]);const o={};for(const[t,[i,e]]of r)i&&(o[String(t)]=[i,e??0]);this._sendRoomSetting({...s,floors:r,until:Date.now()+zt},{setting:"floor_material",material:o})}_renderRoomExtras(t){const i=this.model?.rooms.find(i=>i.id===t);if(!i)return I;const e=this._roomState(),s=e.hidden.has(t),[r,o]=e.floors.get(t)??[i.floorMaterial,i.floorDirection];return b`
      <div class="list">
        ${this._control("select",`room_${t}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?b`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${nt(s,()=>this._toggleHidden(t),this.t("hide_room"))}
            </div>`:I}
      </div>
      ${this._cap("floor_material")?b`${ht(I,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,i])=>({value:t,label:this.t(i)})),r,i=>this._setFloor(t,i,o))}
          ${1===r&&this._cap("floor_direction_cleaning")?ht(I,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],o??0,i=>this._setFloor(t,1,i)):I}`:I}
    `}_renderRoomSettings(t){const i=Et.map(i=>this._control("select",`room_${t}_${i}`)).filter(t=>t!==I);return b`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${i.length?b`<div class="list">${i}</div>`:b`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return b`${this._orderSupported?this._renderOrderSummary():I}<div class="list">
      ${this._control("switch","customized_cleaning")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,i={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),e="furniture"===this._tool&&!1===this.model?.furnituresSupported,s="furniture"===this._tool&&!e||"curtain"===this._tool;return b`
      ${s?b`<div class="message">${this.t("experimental_hint")}</div>`:I}
      ${e?b`<div class="hint">${this.t("local_furniture_hint")}</div>`:I}
      ${"furniture"===this._tool?b`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${t=>this._furnitureType=Number(t.target.value)}>
              ${Lt.map(t=>b`<option value=${t.type} ?selected=${t.type===this._furnitureType}>${this.t(t.label)}</option>`)}
            </select>
          </div>`:I}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${w(C,18)} ${i}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy} @click=${this._save}>${w(x,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${w(S)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${w(dt)}</button>
      </div>
      ${this._history?this._renderHistory():I}
      ${"carpet"===this._tool?this._renderCarpets():I}
    `}_carpetRoom(t){const i=this.model;if(!i)return"";const[e,s]=i.toScreen(t.x,t.y),r=i.rooms.find(t=>t.id===i.roomAt(e,s));return r?` · ${r.name}`:""}_carpetSetting(t,i,e){return!!this._floorSelected()&&(this._settingCall({setting:t,carpet_id:i.id,object_type:i.objectType,value:e}),!0)}_renderCarpets(){const t=this.model?.carpetInfo??[],i=this._cap("carpet_type"),e=this._cap("carpet_recognition");if(!t.length||!i&&!e)return I;const s=[5,6,7,...this._cap("floor_mats")?[8]:[]],r=[0,1,2,3,4,5,6],o=(t,i,e,s,r)=>b`<label class="item">
        <span class="grow sub">${t}</span>
        <select
          ?disabled=${this._busy}
          @change=${t=>{const i=t.target;r(Number(i.value))||(i.value=null==e?"":String(e))}}
        >
          ${null!=e&&i.includes(e)?I:b`<option value="" selected disabled>—</option>`}
          ${i.map(t=>b`<option value=${t} ?selected=${t===e}>${this.t(`${s}${t}`)}</option>`)}
        </select>
      </label>`;return b`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${t.map((t,a)=>b`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:a+1})}${this._carpetRoom(t)}${0===t.objectType?b` <span class="sub">(${this.t("carpet_detected")})</span>`:I}</div>
          </div>
          ${i?o(this.t("carpet_type_label"),s,t.type,"carpet_type_",i=>this._carpetSetting("carpet_type",t,i)):I}
          ${e?o(this.t("carpet_cleaning_label"),r,t.cleaning,"carpet_cleaning_",i=>this._carpetSetting("carpet_cleaning",t,i)):I}
        </div>`)}
    `}_renderHistory(){const t=this._history??[];return b`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length?b`<div class="list">
            ${t.map(t=>b`<div class="item">
                <div class="grow">
                  <div class="title">${E(this.hass,t.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:b`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!lt(this.hass))return b`<div class="hint center">${this.t("admin_only")}</div>`;const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?[["furniture",this.t("tool_furniture")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")],["background",this.t("tool_background")]];return b`<div class="block">
      <div class="segmented">
        ${t.map(([t,i])=>b`<button class=${this._tool===t?"on":""} aria-pressed=${this._tool===t?"true":"false"} @click=${()=>this._setTool(t)}>${i}</button>`)}
      </div>
      ${"maps"===this._tool?b`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():"background"===this._tool?b`<dc-background-editor
                .hass=${this.hass}
                .device=${this.device}
                .model=${this.model}
                .floor=${this.localFloor}
                @background-change=${()=>this.requestUpdate()}
              ></dc-background-editor>`:this._renderRestrictions()}
      ${this._message?.text?b`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
    </div>`}};Ft.styles=e,r([a()],Ft.prototype,"_tool",void 0),r([n("dc-background-editor")],Ft.prototype,"_background",void 0),r([a()],Ft.prototype,"_shapes",void 0),r([a()],Ft.prototype,"_dirty",void 0),r([a()],Ft.prototype,"_busy",void 0),r([a()],Ft.prototype,"_message",void 0),r([a()],Ft.prototype,"_history",void 0),r([a()],Ft.prototype,"_rooms",void 0),r([a()],Ft.prototype,"_roomAction",void 0),r([a()],Ft.prototype,"_name",void 0),r([a()],Ft.prototype,"_splitLine",void 0),r([a()],Ft.prototype,"_preview",void 0),r([a()],Ft.prototype,"_ordering",void 0),r([a()],Ft.prototype,"_picked",void 0),r([a()],Ft.prototype,"_furnitureType",void 0),Ft=r([h("dc-editor-section")],Ft);export{Ft as DcEditorSection};
