import{n as t,a as i,s as e,i as s,_ as r,b as o,r as a,t as n,c as h,l as d,d as l,e as _,v as c,f as p,g as m,M as u,h as v,j as y,k as g,m as f,A as b,o as $,S as w,E as x,p as k,q as S,u as I,w as M,x as P,y as O,z as R,B as T,C as A,D as N,F as C,G as j,H as D,I as L,J as q,K as z,L as E,N as H,O as J,P as F,Q as G}from"../dreame-control.js";const V=(t,i)=>{const e=t.carpets?.[i],s=t.carpetEllipses[i]?1:0;if(!e)return{ellipse:s};const[r,o]=[(a=e).reduce((t,i)=>t+i[0],0)/a.length,a.reduce((t,i)=>t+i[1],0)/a.length];var a;const n=t.carpetInfo.find(t=>1===t.objectType&&t.x===r&&t.y===o);return n?null==n.type?{carpetId:n.id,ellipse:s}:{carpetId:n.id,ellipse:s,carpetType:n.type}:{ellipse:s}},B=(t,i)=>{const e=t.meta?.carpetId;return(null!=e&&-1!==e?i?.carpetInfo.find(t=>1===t.objectType&&t.id===e)?.type:void 0)??t.meta?.carpetType??7},K=(i,e)=>i.filter(t=>"carpet"===t.style).map(i=>[...t(i),i.meta?.carpetId??-1,i.meta?.ellipse??0,B(i,e)]),Q=t=>{const i=t.map(t=>t[0]),e=t.map(t=>t[1]);return[Math.min(...i),Math.min(...e),Math.max(...i),Math.max(...e)]},U=t=>[...t.zones.map(t=>({id:i(),kind:"rect",style:"no-go",points:t.slice(0,4)})),...t.no_mops.map(t=>({id:i(),kind:"rect",style:"no-mop",points:t.slice(0,4)})),...t.walls.map(t=>({id:i(),kind:"line",style:"wall",points:t.slice(0,4)}))],W=t=>[...U({zones:t.noGo.map(Q),no_mops:t.noMop.map(Q),walls:t.walls}),...(t.carpets??[]).map((e,s)=>({id:i(),kind:"rect",style:"carpet",points:Q(e),meta:V(t,s)})),...(t.virtualThresholds??[]).map(t=>({id:i(),kind:"line",style:"threshold",points:t.slice(0,4)})),...(t.curtains??[]).map(t=>({id:i(),kind:"line",style:"curtain",points:t.slice(0,4)})),...t.furnitures.map(t=>({id:i(),kind:"rect",style:"furniture",points:[t.x-t.width/2,t.y-t.height/2,t.x+t.width/2,t.y+t.height/2].map(Math.round),meta:{type:t.type,angle:t.angle,scale:t.scale,segmentId:t.segmentId,furnitureId:t.furnitureId,editType:t.editType}}))],X=i=>i.filter(t=>"furniture"===t.style).map(i=>{const[e,s,r,o]=t(i),a=i.meta??{};return[a.furnitureId??-1,a.type??4,a.segmentId??0,r-e,o-s,Math.round((e+r)/2),Math.round((s+o)/2),a.angle??0,a.scale??1,a.editType??0,1]}),Z=(i,e)=>({carpets:K(i,e),thresholds:i.filter(t=>"threshold"===t.style).map(t),curtains:i.filter(t=>"curtain"===t.style).map(t),furnitures:X(i)}),Y=i=>{const e=e=>i.filter(t=>t.style===e).map(t);return{walls:e("wall"),zones:e("no-go"),no_mops:e("no-mop")}},tt=["no-go","no-mop","wall"],it=(t,i)=>JSON.stringify(t)===JSON.stringify(i),et={original:"recovery_original",edited:"recovery_edited",backup:"recovery_backup"},st=["cleaning","paused","returning"];let rt=class extends h{constructor(){super(...arguments),this._name="",this._busy=!1,this._previewSeq=0}connectedCallback(){super.connectedCallback(),this._reload()}disconnectedCallback(){super.disconnectedCallback(),this._emitPreview(void 0)}_t(t,i){return d(this.hass,t,i)}async _reload(){if(this.hass&&this.device)try{this._info=await l(this.hass,this.device.entry_id)}catch(t){this._message={text:this._t("error_prefix",{error:_(t,this.hass)}),error:!0}}}_vacuum(){const t=this.device&&c(this.device);return t?this.hass?.states[t]:void 0}_mapName(t){const i=this._vacuum()?.attributes.maps;return i?.find(i=>i.id===t.map_id)?.name??t.custom_name??this._t("map_n",{n:t.map_index})}_date(t){return t?p(this.hass,t,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—"}_running(t){const i=this._vacuum();return i&&"unavailable"!==i.state?st.includes(i.state):t.running}_emitPreview(t){this.dispatchEvent(new CustomEvent("preview",{detail:t,bubbles:!0,composed:!0}))}clearPreview(){this._preview=void 0,this._emitPreview(void 0)}async _togglePreview(t,i){if(this._preview?.mapId===t.map_id&&this._preview.index===i.index)return void this.clearPreview();this._preview={mapId:t.map_id,index:i.index};const e=++this._previewSeq;this._busy=!0,this._message=void 0;try{const e=await m(this.hass,this.device.entry_id,t.map_id,i.index,i.name);if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._emitPreview({model:new u(e.map,v(e.map,e.names,this._vacuum())),label:`${this._mapName(t)} · ${this._date(i.ts)}`})}catch(e){if(this._preview?.mapId!==t.map_id||this._preview.index!==i.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:_(e,this.hass)}),error:!0},"recovery_changed"===e.code&&await this._reload()}finally{e===this._previewSeq&&(this._busy=!1)}}async _wifi(){if(-1===this._preview?.index)return void this.clearPreview();this._preview={mapId:-1,index:-1};const t=++this._previewSeq;this._busy=!0;try{const t=await this.hass.callWS({type:"dreame_control/map/wifi",entry_id:this.device.entry_id});if(-1!==this._preview?.index)return;this._emitPreview({model:new u(t.map,t.names,!1,!0),label:this._t("wifi_map")})}catch(t){if(-1!==this._preview?.index)return;this._preview=void 0,this._message={text:this._t("error_prefix",{error:_(t,this.hass)}),error:!0}}finally{t===this._previewSeq&&(this._busy=!1)}}async _deleteMap(t,i){let e=0;try{e=y(await g(this.hass,this.device),t.map_id).length}catch{}await this._do({op:"delete",map_id:t.map_id},e?this._t("delete_map_confirm_schedules",{name:i,count:e}):this._t("delete_map_confirm",{name:i}))}async _fullMapping(){const t=this.device?.entities.button?.start_mapping;if(t&&this.hass&&confirm(this._t("full_mapping_confirm"))){this._busy=!0,this._message=void 0;try{await this.hass.callService("button","press",{entity_id:t}),this._message={text:this._t("full_mapping_started")}}catch(t){this._message={text:this._t("error_prefix",{error:_(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _do(t,i,e){if(!i||confirm(i)){this._busy=!0,this._message=void 0;try{let i=null;try{i=await f(this.hass,this.device.entry_id,t)}catch(i){const e=i.code;if("restore"!==t.op||"backup_failed"!==e)throw i;if(!confirm(this._t("restore_without_backup_confirm",{error:_(i)})))return;await f(this.hass,this.device.entry_id,{...t,skip_backup:!0})}this._message={text:!1===i?.confirmed?this._t("saved_unconfirmed"):e??this._t("room_sent")},this._renaming=void 0,this.clearPreview(),await this._reload()}catch(t){this._message={text:this._t("error_prefix",{error:_(t,this.hass)}),error:!0},"recovery_changed"===t.code&&(this.clearPreview(),await this._reload())}finally{this._busy=!1}}}_renderMap(t,i){const e=this._mapName(t),s=this._running(i);return $`
      <div class="item">
        <div class="grow">
          ${this._renaming===t.map_id?$`<input
                type="text"
                aria-label=${this._t("rename")}
                style="width:100%;box-sizing:border-box"
                .value=${this._name}
                @input=${t=>this._name=t.target.value}
              />`:$`<div class="title">${e}</div>`}
          ${t.selected?$`<div class="sub">${this._t("map_active")}</div>`:b}
        </div>
        ${this._renaming===t.map_id?$`<button class="btn primary" ?disabled=${this._busy||!this._name.trim()} @click=${()=>this._do({op:"rename",map_id:t.map_id,name:this._name.trim()})}>${this._t("apply")}</button>
              <button class="btn" @click=${()=>this._renaming=void 0}>${this._t("cancel")}</button>`:$`
              ${i.multi_map&&!t.selected?$`<button class="btn" ?disabled=${this._busy} @click=${()=>this._do({op:"select",map_id:t.map_id})}>${this._t("use_map")}</button>`:b}
              <button class="btn" @click=${()=>(this._renaming=t.map_id,this._name=e)}>${this._t("rename")}</button>
              ${i.maps.length>1?$`<button class="btn danger" ?disabled=${this._busy} @click=${()=>this._deleteMap(t,e)}>${this._t("delete")}</button>`:b}
            `}
      </div>
      ${i.can_recover&&t.recovery.length?$`<div class="row-label">${this._t("recovery_title",{name:e})}</div>
            <div class="list">
              ${t.recovery.map(i=>{const e=this._preview?.mapId===t.map_id&&this._preview.index===i.index;return $`<div class="item ${e?"active":""}">
                  <button class="grow row-button" aria-pressed=${e?"true":"false"} @click=${()=>this._togglePreview(t,i)}>
                    <div class="title">${this._date(i.ts)}</div>
                    <div class="sub">${this._t(et[i.type]??"recovery_auto")}</div>
                  </button>
                  ${e?$`<button
                        class="btn primary"
                        ?disabled=${this._busy||s}
                        @click=${e=>{e.stopPropagation(),this._do({op:"restore",map_id:t.map_id,index:i.index,...i.name?{name:i.name}:{}},this._t("restore_map_confirm"),this._t("map_restored"))}}
                      >
                        ${this._t("restore")}
                      </button>`:$`<span class="hint">${this._t("preview")}</span>`}
                </div>`})}
            </div>`:b}
    `}render(){const t=this._info;if(!t)return $`<div class="hint center">…</div>`;const i=this._running(t);return $`
      <div class="list">${t.maps.map(i=>this._renderMap(i,t))}</div>
      ${i?$`<div class="hint">${this._t("maps_running")}</div>`:b}
      ${this.device?.capabilities?.wifi_map?$`<button class="btn ${-1===this._preview?.index?"primary":""}" ?disabled=${this._busy} @click=${this._wifi}>${this._t("wifi_map")}</button>
            ${-1===this._preview?.index?$`<div class="hint">${this._t("wifi_legend")}</div>`:b}`:b}
      <button
        class="btn outline"
        ?disabled=${this._busy||i}
        @click=${()=>this._do({op:"fast_mapping"},this._t("fast_mapping_confirm"),this._t("fast_mapping_started"))}
      >
        ${this._t("fast_mapping")}
      </button>
      ${this.device?.entities.button?.start_mapping?$`<button class="btn outline" ?disabled=${this._busy||i} @click=${this._fullMapping}>${this._t("full_mapping")}</button>`:b}
      ${this._message?.text?$`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:b}
    `}};rt.styles=[e,s`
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
    `],r([o({attribute:!1})],rt.prototype,"hass",void 0),r([o({attribute:!1})],rt.prototype,"device",void 0),r([a()],rt.prototype,"_info",void 0),r([a()],rt.prototype,"_preview",void 0),r([a()],rt.prototype,"_renaming",void 0),r([a()],rt.prototype,"_name",void 0),r([a()],rt.prototype,"_busy",void 0),r([a()],rt.prototype,"_message",void 0),rt=r([n("dc-maps-panel")],rt);const ot=t=>new Map(t.map((t,i)=>[t,i+1])),at=[{type:1,label:"fur_single_bed",w:900,h:2e3},{type:2,label:"fur_double_bed",w:1600,h:2e3},{type:3,label:"fur_armchair",w:800,h:800},{type:4,label:"fur_sofa2",w:1500,h:900},{type:5,label:"fur_sofa3",w:2100,h:900},{type:6,label:"fur_dining_table",w:1600,h:900},{type:8,label:"fur_coffee_table",w:1100,h:600},{type:9,label:"fur_toilet",w:400,h:700},{type:11,label:"fur_pet_bed",w:700,h:600},{type:12,label:"fur_food_bowl",w:300,h:300},{type:14,label:"fur_fridge",w:700,h:700},{type:15,label:"fur_washing_machine",w:600,h:600},{type:18,label:"fur_tv_cabinet",w:1800,h:450},{type:21,label:"fur_wardrobe",w:1500,h:600},{type:26,label:"fur_table",w:1200,h:700}],nt=["suction_level","water_volume","mop_pad_humidity","cleaning_times","cleaning_mode","cleaning_route","custom_mopping_route","mop_pressure","mop_temperature","mop_type","order"],ht=2e4,dt=[];let lt=class extends w{constructor(){super(...arguments),this._tool="no-go",this._shapes=[],this._dirty=!1,this._busy=!1,this._rooms=x,this._name="",this._ordering=!1,this._picked=[],this._orderMemo={map:new Map,set:x},this._splitShapes={shapes:[]},this._furnitureType=4}isDirty(){return this._dirty}willUpdate(t){var i,e;if(t.has("model")&&this.model&&void 0!==this._mapId&&this.model.floorId!==this._mapId&&(this._dirty&&(this._message={text:this.t("edit_map_changed"),error:!0}),this._dirty=!1,this._pending=void 0,this._history=void 0,this._shapes=[],this._rooms=x,this._roomAction=void 0,this._splitLine=void 0,this._roomPending=void 0,this._ordering=!1,this._picked=[],this._orderPending=void 0),t.has("model")&&this.model&&this._orderPending&&(i=this._orderPending.ids,e=this.model.rooms,i.every((t,i)=>e.find(i=>i.id===t)?.order===i+1))&&(this._orderPending=void 0),t.has("model")&&this.model&&(this._mapId=this.model.floorId),t.has("model")&&this.model&&!this._dirty){const t=Y(W(this.model));if(this._pending&&Date.now()<this._pending.until&&!it(t,this._pending.data))return;this._pending=void 0;it(t,Y(this._shapes))&&JSON.stringify(Z(W(this.model),this.model))===JSON.stringify(Z(this._shapes,this.model))||(this._shapes=W(this.model))}}get _mopSupported(){return void 0!==this.vacuum?.attributes.water_volume}mapState(){if("maps"===this._tool)return{shapes:dt,selected:x,hideRestrictions:!1,override:this._preview};if("rooms"===this._tool){if(this._ordering){const t=this._memo(this._picked);return{shapes:dt,selected:t.set,hideRestrictions:!1,order:t.map}}const t=this._splitLine;this._splitShapes.line!==t&&(this._splitShapes={line:t,shapes:t?[t]:dt});const i=this._orderPending&&Date.now()<this._orderPending.until?this._memo(this._orderPending.ids).map:void 0;return{shapes:this._splitShapes.shapes,selected:this._rooms,hideRestrictions:!1,order:i}}return{shapes:this._shapes,selected:x,hideRestrictions:!0}}_memo(t){return this._orderMemo.ids!==t&&(this._orderMemo={ids:t,map:ot(t),set:new Set(t)}),this._orderMemo}onMapTap(t){if("rooms"!==this._tool||!t.room)return;if(this._ordering)return void(this._room(t.room)?.hidden||(this._picked=(i=this._picked,e=t.room,i.includes(e)?i.filter(t=>t!==e):[...i,e])));var i,e;if("split"===this._roomAction)return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):(s.add(t.room),s.size>2&&s.delete(s.values().next().value)),this._rooms=s,this._roomAction=void 0}onShapeChange(t){"split"!==t.style?(this._shapes=this._shapes.map(i=>i.id===t.id?t:i),this._dirty=!0):this._splitLine=t}onShapeDelete(t){if("split"===t.style)return this._splitLine=void 0,void(this._roomAction=void 0);this._shapes=this._shapes.filter(i=>i.id!==t.id),this._dirty=!0}onOverrideClose(){this.renderRoot.querySelector("dc-maps-panel")?.clearPreview(),this._preview=void 0}openRoom(t){this._setTool("rooms"),this._rooms=new Set([t])}_setTool(t){this._tool=t,this._preview=void 0,this._rooms=x,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0,this._ordering=!1,this._picked=[]}_add(){if(!this.mapView)return;const[t,e]=this.mapView.centerMm();if("furniture"===this._tool){const s=at.find(t=>t.type===this._furnitureType),[r,o]=this.model?this.model.toScreen(t,e):[0,0],a=this.model?.roomAt(r,o)??0;return this._shapes=[...this._shapes,{id:i(),kind:"rect",style:"furniture",points:[t-s.w/2,e-s.h/2,t+s.w/2,e+s.h/2].map(Math.round),meta:{type:s.type,angle:0,scale:1,segmentId:a,furnitureId:-1,editType:0}}],void(this._dirty=!0)}const s="wall"===this._tool||"threshold"===this._tool||"curtain"===this._tool?k(t,e,1e3,this._tool):S(t,e,1e3,this._tool);this._shapes=[...this._shapes,s],this._dirty=!0}_discard(){this.model&&(this._shapes=W(this.model)),this._dirty=!1,this._message=void 0}async _run(t,i){this._busy=!0,this._message=void 0;try{return await t(),this._message={text:i},!0}catch(t){return this._message={text:this.t("error_prefix",{error:_(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){if(!this.hass||!this.device)return;if(this.model&&this._mapId!==this.model.floorId)return void(this._message={text:this.t("edit_map_changed"),error:!0});const t=Y(this._shapes),i=((t,i)=>!t||!it(Y(W(t)),i))(this.model,t);if(i&&this.model?.angledZones&&!confirm(this.t("angled_zones_confirm")))return;const e=this.model?Z(W(this.model),this.model):void 0,s=Z(this._shapes,this.model),r=t=>!!e&&JSON.stringify(e[t])!==JSON.stringify(s[t]);if((r("furnitures")||r("curtains"))&&!confirm(this.t("experimental_confirm")))return;const o={...r("furnitures")?{furnitures:s.furnitures}:{},...r("curtains")?{curtains:s.curtains}:{},...r("carpets")?{carpets:s.carpets,...this.model?.deletedCarpets?{deleted_carpets:this.model.deletedCarpets}:{}}:{},...r("thresholds")?{virtual_thresholds:s.thresholds}:{}};this._busy=!0,this._message=void 0;let a=!1;try{const e=i?await I(this.hass,this.device.entry_id,t,this._mapId):void 0;a=i,Object.keys(o).length&&await this._saveObjects(o),this._message={text:!1===e?.confirmed?this.t("saved_unconfirmed"):this.t("saved")},i&&(this._pending={data:t,until:Date.now()+ht}),this._dirty=!1,this._history=void 0}catch(i){const e=_(i,this.hass);this._message={text:a?this.t("saved_partial",{error:e}):this.t("error_prefix",{error:e}),error:!0},a&&(this._pending={data:t,until:Date.now()+ht})}finally{this._busy=!1}}async _saveObjects(t){try{await M(this.hass,this.device.entry_id,t,this._mapId)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:_(i)})))throw i;await M(this.hass,this.device.entry_id,t,this._mapId,!0)}}async _toggleHistory(){if(this._history)return void(this._history=void 0);if(!this.hass||!this.device)return;await this._run(async()=>{this._history=await P(this.hass,this.device.entry_id)},"")&&(this._message=void 0)}async _restore(t){if(!this.hass||!this.device)return;if(this._dirty&&!confirm(this.t("restore_discard_confirm")))return;let i=!0;if(await this._run(async()=>{i=!1!==(await O(this.hass,this.device.entry_id,t.id))?.confirmed},this.t("restored"))){i||(this._message={text:this.t("saved_unconfirmed")}),this._pending={data:t.data,until:Date.now()+ht},this._dirty=!1,this._history=void 0;const e=(this.model?W(this.model):this._shapes).filter(t=>!tt.includes(t.style));this._shapes=[...U(t.data),...e]}}_room(t){return this.model?.rooms.find(i=>i.id===t)}_startAction(t){this._roomAction=t,this._message=void 0;const[i]=[...this._rooms];if("rename"===t&&(this._name=this._room(i)?.name??""),"split"===t){const t=this._room(i);t&&(this._splitLine={...k(t.x,t.y,2e3,"split"),style:"split"})}else this._splitLine=void 0}async _applyRoom(){if(!this.hass||!this.device)return;const i=[...this._rooms];let e;if("rename"===this._roomAction&&this._name.trim()&&(e={op:"rename",segment:i[0],name:this._name.trim()}),"merge"===this._roomAction&&2===i.length&&(e={op:"merge",segments:i}),"split"===this._roomAction&&this._splitLine&&(e={op:"split",segment:i[0],line:t(this._splitLine)}),!e)return;let s=!0;const r=await this._run(async()=>{let t;try{t=await R(this.hass,this.device.entry_id,e,!1,this._mapId)}catch(i){if("backup_failed"!==i.code||!confirm(this.t("backup_failed_confirm",{error:_(i)})))throw i;t=await R(this.hass,this.device.entry_id,e,!0,this._mapId)}s=!1!==t?.confirmed},this.t("room_sent"));r&&!s&&(this._message={text:this.t("saved_unconfirmed")}),r&&(this._roomAction=void 0,this._splitLine=void 0,this._rooms=x)}get _orderSupported(){const t=this.device?.entities;return!!t?.switch?.cleaning_sequence||Object.keys(t?.select??{}).some(t=>/^room_\d+_order$/.test(t))}_startOrdering(){this._floorSelected()&&(this._ordering=!0,this._picked=[],this._rooms=x,this._roomAction=void 0,this._splitLine=void 0,this._message=void 0)}_cancelOrdering(){this._ordering=!1,this._picked=[]}async _saveOrder(){if(!this.model||!this._picked.length||!this._floorSelected())return;const t=((t,i)=>{const e=i.filter(t=>!t.hidden),s=new Set(e.map(t=>t.id)),r=t.filter(t=>s.has(t)),o=t=>t.order>0?t.order:Number.MAX_SAFE_INTEGER,a=e.filter(t=>!r.includes(t.id)).sort((t,i)=>o(t)-o(i)||t.id-i.id).map(t=>t.id);return[...r,...a]})(this._picked,this.model.rooms);await this._settingCall({setting:"cleaning_sequence",segments:t})&&(this._message={text:this.t("order_saved")},this._orderPending={ids:t,until:Date.now()+ht},this._ordering=!1,this._picked=[])}_orderNames(t){return t.map((t,i)=>`${i+1}. ${this._room(t)?.name??`#${t}`}`).join(" → ")}_renderOrdering(){return $`
      <div class="hint">${this.t("order_hint")}</div>
      ${T(this.model?.rooms??[],this._memo(this._picked).set,this.t("order_title"),t=>this.onMapTap(t))}
      <div class="title" role="status" aria-live="polite">${this._picked.length?this._orderNames(this._picked):b}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${this._busy||!this._picked.length} @click=${this._saveOrder}>${this.t("save")}</button>
        <button class="btn" @click=${this._cancelOrdering}>${this.t("cancel")}</button>
      </div>
    `}_renderOrderSummary(){const t=(this.model?.rooms??[]).filter(t=>t.order>0).sort((t,i)=>t.order-i.order);return $`<div class="row-label group">${this.t("order_title")}</div>
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${t.length?this._orderNames(t.map(t=>t.id)):this.t("order_none")}</span>
        <button class="btn outline" ?disabled=${this._busy} @click=${this._startOrdering}>${this.t("order_set")}</button>
      </div>
      ${this.device?.entities.switch?.cleaning_sequence?$`<div class="list">${this._control("switch","cleaning_sequence")}</div>`:b}`}_renderRooms(){if(this._ordering)return this._renderOrdering();const t=[...this._rooms],i=t.map(t=>this._room(t)?.name??`#${t}`).join(" + "),e=this._roomAction;return $`
      <div class="hint">${t.length?i:this.t("rooms_hint")}</div>
      ${"split"===e?b:T(this.model?.rooms??[],this._rooms,this.t("tool_rooms"),t=>this.onMapTap(t))}
      ${t.length?$`<div class="actions">
            ${1===t.length?$`<button class="btn ${"rename"===e?"primary":""}" @click=${()=>this._startAction("rename")}>${this.t("rename")}</button>
                  <button class="btn ${"split"===e?"primary":""}" @click=${()=>this._startAction("split")}>${this.t("split")}</button>`:$`<button class="btn ${"merge"===e?"primary":""}" @click=${()=>this._startAction("merge")}>${this.t("merge")}</button>`}
          </div>`:b}
      ${"rename"===e?$`<input type="text" aria-label=${this.t("rename")} .value=${this._name} @input=${t=>this._name=t.target.value} />`:b}
      ${"split"===e?$`<div class="hint">${this.t("split_hint")}</div>`:b}
      ${"merge"===e?$`<div class="hint">${this.t("merge_hint",{rooms:i})}</div>`:b}
      ${e?$`<div class="actions">
            <button class="btn primary big" ?disabled=${this._busy||"rename"===e&&(!this._name.trim()||this._name.trim()===this._room(t[0])?.name)} @click=${this._applyRoom}>${this.t("apply")}</button>
            <button class="btn" @click=${()=>this._startAction(void 0)}>${this.t("cancel")}</button>
          </div>`:b}
      ${1!==t.length||e?b:this._renderRoomSettings(t[0])}
      ${t.length?b:this._renderRoomOptions()}
      <div class="hint">${this.t("rooms_safety")}</div>
    `}_control(t,i,e){const s=this.device?.entities[t]?.[i],r=s?this.hass?.states[s]:void 0;return this.hass&&A(r)?N(this.hass,r,e??C(r,this.device?.name)):b}_cap(t){return!!this.device?.capabilities?.[t]}async _settingCall(t){return!(!this.hass||!this.device)&&this._run(()=>j(this.hass,this.device.entry_id,t,this.model?.floorId),this.t("room_sent"))}_sendRoomSetting(t,i){this._roomPending=t,this._settingCall(i).then(i=>{i||this._roomPending!==t||(this._roomPending=void 0)})}_roomState(){const t=this._roomPending;if(t&&Date.now()<t.until)return t;const i=this.model?.rooms??[];return{hidden:new Set(i.filter(t=>t.hidden).map(t=>t.id)),floors:new Map(i.map(t=>[t.id,[t.floorMaterial,t.floorDirection]])),until:0}}_floorSelected(){return!!D(this.model?.floorId,this.vacuum)||(this._message={text:this.t("floor_not_selected"),error:!0},!1)}_toggleHidden(t){if(!this._floorSelected())return;const i=this._roomState(),e=new Set(i.hidden);e.has(t)?e.delete(t):e.add(t),this._sendRoomSetting({...i,hidden:e,until:Date.now()+ht},{setting:"hidden_segments",segments:[...e]})}_setFloor(t,i,e){if(!this._floorSelected())return;const s=this._roomState(),r=new Map(s.floors);r.set(t,[i,e]);const o={};for(const[t,[i,e]]of r)i&&(o[String(t)]=[i,e??0]);this._sendRoomSetting({...s,floors:r,until:Date.now()+ht},{setting:"floor_material",material:o})}_renderRoomExtras(t){const i=this.model?.rooms.find(i=>i.id===t);if(!i)return b;const e=this._roomState(),s=e.hidden.has(t),[r,o]=e.floors.get(t)??[i.floorMaterial,i.floorDirection];return $`
      <div class="list">
        ${this._control("select",`room_${t}_name`,this.t("room_type"))}
        ${this._cap("segment_visibility")?$`<div class="item">
              <div class="grow title">${this.t("hide_room")}</div>
              ${L(s,()=>this._toggleHidden(t),this.t("hide_room"))}
            </div>`:b}
      </div>
      ${this._cap("floor_material")?$`${q(b,this.t("floor_type"),[[0,"floor_none"],[1,"floor_wood"],[2,"floor_tile"]].map(([t,i])=>({value:t,label:this.t(i)})),r,i=>this._setFloor(t,i,o))}
          ${1===r&&this._cap("floor_direction_cleaning")?q(b,this.t("floor_direction"),[{value:0,label:this.t("floor_horizontal")},{value:90,label:this.t("floor_vertical")}],o??0,i=>this._setFloor(t,1,i)):b}`:b}
    `}_renderRoomSettings(t){const i=nt.map(i=>this._control("select",`room_${t}_${i}`)).filter(t=>t!==b);return $`
      ${this._renderRoomExtras(t)}
      <div class="row-label group">${this.t("room_settings")}</div>
      ${i.length?$`<div class="list">${i}</div>`:$`<div class="hint">${this.t("room_settings_off")}</div>`}
      <div class="list">${this._control("switch","customized_cleaning")}</div>
    `}_renderRoomOptions(){return $`${this._orderSupported?this._renderOrderSummary():b}<div class="list">
      ${this._control("switch","customized_cleaning")}
      ${this._control("select","selected_map")}
    </div>`}_renderRestrictions(){const t=this._shapes.filter(t=>t.style===this._tool).length,i={wall:this.t("add_wall"),"no-mop":this.t("add_no_mop"),carpet:this.t("add_carpet"),threshold:this.t("add_threshold"),curtain:this.t("add_curtain"),furniture:this.t("add_furniture")}[this._tool]??this.t("add_no_go"),e="furniture"===this._tool||"curtain"===this._tool;return $`
      ${e?$`<div class="message">${this.t("experimental_hint")}</div>`:b}
      ${"furniture"===this._tool?$`<div class="item">
            <div class="grow title">${this.t("furniture_type")}</div>
            <select aria-label=${this.t("furniture_type")} @change=${t=>this._furnitureType=Number(t.target.value)}>
              ${at.map(t=>$`<option value=${t.type} ?selected=${t.type===this._furnitureType}>${this.t(t.label)}</option>`)}
            </select>
          </div>`:b}
      <div class="actions" style="align-items:center;justify-content:space-between">
        <span class="hint">${this.t("restrictions_count",{count:t})}</span>
        <button class="btn outline" @click=${this._add}>${z(E,18)} ${i}</button>
      </div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._dirty||this._busy} @click=${this._save}>${z(H,18)} ${this.t("save")}</button>
        <button class="btn icon-only" title=${this.t("discard")} ?disabled=${!this._dirty} @click=${this._discard}>${z(J)}</button>
        <button class="btn icon-only" title=${this.t("history")} @click=${this._toggleHistory}>${z(F)}</button>
      </div>
      ${this._history?this._renderHistory():b}
      ${"carpet"===this._tool?this._renderCarpets():b}
    `}_carpetRoom(t){const i=this.model;if(!i)return"";const[e,s]=i.toScreen(t.x,t.y),r=i.rooms.find(t=>t.id===i.roomAt(e,s));return r?` · ${r.name}`:""}_carpetSetting(t,i,e){return!!this._floorSelected()&&(this._settingCall({setting:t,carpet_id:i.id,object_type:i.objectType,value:e}),!0)}_renderCarpets(){const t=this.model?.carpetInfo??[],i=this._cap("carpet_type"),e=this._cap("carpet_recognition");if(!t.length||!i&&!e)return b;const s=[5,6,7,...this._cap("floor_mats")?[8]:[]],r=[0,1,2,3,4,5,6],o=(t,i,e,s,r)=>$`<label class="item">
        <span class="grow sub">${t}</span>
        <select
          ?disabled=${this._busy}
          @change=${t=>{const i=t.target;r(Number(i.value))||(i.value=null==e?"":String(e))}}
        >
          ${null!=e&&i.includes(e)?b:$`<option value="" selected disabled>—</option>`}
          ${i.map(t=>$`<option value=${t} ?selected=${t===e}>${this.t(`${s}${t}`)}</option>`)}
        </select>
      </label>`;return $`
      <div class="row-label group">${this.t("carpets_title")}</div>
      ${t.map((t,a)=>$`<div class="list">
          <div class="item">
            <div class="grow title">${this.t("carpet_n",{n:a+1})}${this._carpetRoom(t)}${0===t.objectType?$` <span class="sub">(${this.t("carpet_detected")})</span>`:b}</div>
          </div>
          ${i?o(this.t("carpet_type_label"),s,t.type,"carpet_type_",i=>this._carpetSetting("carpet_type",t,i)):b}
          ${e?o(this.t("carpet_cleaning_label"),r,t.cleaning,"carpet_cleaning_",i=>this._carpetSetting("carpet_cleaning",t,i)):b}
        </div>`)}
    `}_renderHistory(){const t=this._history??[];return $`
      <div class="row-label">${this.t("history_title")}</div>
      ${t.length?$`<div class="list">
            ${t.map(t=>$`<div class="item">
                <div class="grow">
                  <div class="title">${p(this.hass,t.ts,{dateStyle:"medium",timeStyle:"short"})}</div>
                  <div class="sub">
                    ${this.t("history_counts",{no_go:t.data.zones.length,no_mop:t.data.no_mops.length,walls:t.data.walls.length})}
                  </div>
                </div>
                <button class="btn" ?disabled=${this._busy} @click=${()=>this._restore(t)}>${this.t("restore")}</button>
              </div>`)}
          </div>`:$`<div class="hint">${this.t("history_empty")}</div>`}
    `}render(){if(!G(this.hass))return $`<div class="hint center">${this.t("admin_only")}</div>`;const t=[["no-go",this.t("tool_no_go")],...this._mopSupported?[["no-mop",this.t("tool_no_mop")]]:[],["wall",this.t("tool_wall")],...this.model?.carpets?[["carpet",this.t("tool_carpet")]]:[],...this.model?.virtualThresholds?[["threshold",this.t("tool_threshold")]]:[],...this.model?.furnituresSupported?[["furniture",this.t("tool_furniture")]]:[],...this.model?.curtains?[["curtain",this.t("tool_curtain")]]:[],["rooms",this.t("tool_rooms")],["maps",this.t("tool_maps")]];return $`<div class="block">
      <div class="segmented">
        ${t.map(([t,i])=>$`<button class=${this._tool===t?"on":""} aria-pressed=${this._tool===t?"true":"false"} @click=${()=>this._setTool(t)}>${i}</button>`)}
      </div>
      ${"maps"===this._tool?$`<dc-maps-panel
            .hass=${this.hass}
            .device=${this.device}
            @preview=${t=>this._preview=t.detail}
          ></dc-maps-panel>`:"rooms"===this._tool?this._renderRooms():this._renderRestrictions()}
      ${this._message?.text?$`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:b}
    </div>`}};lt.styles=e,r([a()],lt.prototype,"_tool",void 0),r([a()],lt.prototype,"_shapes",void 0),r([a()],lt.prototype,"_dirty",void 0),r([a()],lt.prototype,"_busy",void 0),r([a()],lt.prototype,"_message",void 0),r([a()],lt.prototype,"_history",void 0),r([a()],lt.prototype,"_rooms",void 0),r([a()],lt.prototype,"_roomAction",void 0),r([a()],lt.prototype,"_name",void 0),r([a()],lt.prototype,"_splitLine",void 0),r([a()],lt.prototype,"_preview",void 0),r([a()],lt.prototype,"_ordering",void 0),r([a()],lt.prototype,"_picked",void 0),r([a()],lt.prototype,"_furnitureType",void 0),lt=r([n("dc-editor-section")],lt);export{lt as DcEditorSection};
