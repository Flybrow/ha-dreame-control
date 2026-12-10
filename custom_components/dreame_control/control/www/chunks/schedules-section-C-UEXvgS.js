import{ac as t,s,i as e,_ as i,r as o,t as a,S as n,T as h,ad as l,h as r,ab as d,A as c,a8 as _,q as m,y as u,m as p,I as v,a9 as b,a2 as g,ae as $,a5 as y,af as f,B as w,Q as k,ag as x,ah as z,ai as I,aj as S,ak as E,al as N,am as j,a as D,an as L,ao as T,ap as F,aq as q,ar as A,as as M,W as R,at as B,K as O,n as C,au as H,av as U,aw as V,ax as W,ay as K,az as P,aA as Z,aB as G,aC as J,aD as Q,aE as X,aF as Y,aG as tt,aH as st,aI as et,aJ as it,aK as ot,e as at,b as nt}from"../dreame-control.js";const ht=["quiet","standard","strong","turbo"],lt=["low","medium","high"],rt=t=>(t+6)%7,dt=t=>[...t.padStart(7,"0").slice(-7)].flatMap((t,s)=>"1"===t?[rt(s)]:[]).sort((t,s)=>t-s),ct=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);function _t(t){const s=t?.attributes.schedule;if(!Array.isArray(s))return;const e=[];for(const t of s){const s=Number(t?.id);if(!Number.isInteger(s)||s<1||!ct(t.time))continue;const i=Array.isArray(t.options)?t.options.map(Number).filter(t=>Number.isInteger(t)&&t>0):[];e.push({id:s,enabled:!!t.enabled,invalid:!!t.invalid,time:t.time,days:t.once?[]:dt(String(t.repeats??"")),once:!!t.once,mapId:Number(t.map_id)||0,suction:Number(t.suction_level)||0,water:Number(t.water_volume)||0,rooms:i})}return mt(e)}const mt=t=>t.sort((t,s)=>t.time.localeCompare(s.time)||(t.id??0)-(s.id??0));let ut=class extends n{constructor(){super(...arguments),this._mode="all",this._rooms=h,this._busy=!1,this._changed=!1,this._pending=new Map}_expect(t,s){this._pending.set(t,{task:s,until:Date.now()+3e4}),this.requestUpdate(),setTimeout(()=>this.requestUpdate(),30050)}_tasks(){const t=_t(this.vacuum);return t&&function(t,s,e){for(const[t,i]of s)i.until<=e&&s.delete(t);if(!s.size)return t;const i=t.filter(t=>!s.has(t.id));return mt([...i,...[...s.values()].flatMap(t=>t.task?[t.task]:[])])}(t,this._pending,Date.now())}_selection(){return void 0!==this._roomsFloor&&this._roomsFloor===this.model?.floorId?this._rooms:h}get editing(){return!!this._draft}isDirty(){return!!this._draft&&this._changed}_locked(t){return!!t?.rooms.length&&!!this.model&&t.mapId!==this.model.floorId}mapState(){return!this._draft||"rooms"!==this._mode||this._locked(this._draft)?l:{shapes:[],selected:this._selection(),hideRestrictions:!1}}onMapTap(t){if(!this._draft||"rooms"!==this._mode||!t.room||this._locked(this._draft))return;const s=new Set(this._selection());s.has(t.room)?s.delete(t.room):s.add(t.room),this._rooms=s,this._roomsFloor=this.model?.floorId,this._changed=!0}_notify(){this.dispatchEvent(new CustomEvent("robot-editing",{detail:{editing:this.editing}}))}_edit(t){var s,e;this._message=void 0,this._draft=t?{...t,days:[...t.days],rooms:[...t.rooms]}:(s=((t,s=1)=>{const e=ht.indexOf(t);return e<0?s:e})(this.entity("select","suction_level")?.state),e=((t,s=2)=>{const e=lt.indexOf(String(t??"").toLowerCase());return e<0?s:e+1})(this.entity("select","water_volume")?.state??this.vacuum?.attributes.water_volume),{enabled:!0,invalid:!1,time:"10:00",days:[0,1,2,3,4],once:!1,mapId:0,suction:s,water:e,rooms:[]}),this._mode=this._draft.rooms.length?"rooms":"all",this._rooms=new Set(this._draft.rooms),this._roomsFloor=this._draft.rooms.length?this._draft.mapId:this.model?.floorId,this._changed=!1,this._notify()}_close(){this._draft=void 0,this._rooms=h,this._changed=!1,this._notify()}_patch(t){this._draft&&(this._draft={...this._draft,...t},this._changed=!0)}async _act(t,s){this._busy=!0,this._message=void 0;try{return await t(),s&&(this._message={text:s}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:r(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const s=this._draft;if(!s||!this.hass||!this.device)return;const e=this._locked(s),i={...s,rooms:e?s.rooms:"rooms"===this._mode?[...this._selection()]:[],mapId:e?s.mapId:"rooms"===this._mode?this.model?.floorId??s.mapId:0};let o;const a=await this._act(async()=>{o=(await((s,e,i)=>{return s.callWS({type:`${t}/robot_schedule/save`,entry_id:e.entry_id,task:{...i.id?{id:i.id}:{},enabled:i.enabled,time:i.time,days:(o=i.days,[0,1,2,3,4,5,6].map(t=>o.includes(rt(t))?"1":"0").join("")),once:i.once,map_id:i.rooms.length?i.mapId:0,suction:i.suction,water:i.water,rooms:i.rooms}});var o})(this.hass,this.device,i))?.id},this.t("robot_schedule_saved"));a&&(o&&this._expect(o,{...i,id:o,invalid:!1}),this._close())}async _toggle(s){s.id&&await this._act(()=>{return e=this.hass,i=this.device,o=s.id,a=!s.enabled,e.callWS({type:`${t}/robot_schedule/toggle`,entry_id:i.entry_id,schedule_id:o,enabled:a});var e,i,o,a})&&this._expect(s.id,{...s,enabled:!s.enabled})}async _delete(s){s.id&&confirm(this.t("delete_schedule_confirm"))&&await this._act(()=>{return e=this.hass,i=this.device,o=s.id,e.callWS({type:`${t}/robot_schedule/delete`,entry_id:i.entry_id,schedule_id:o});var e,i,o},this.t("robot_schedule_deleted"))&&(this._expect(s.id,null),this._close())}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(s=>new Date(2024,0,1+s).toLocaleDateString(t,{weekday:"short"}))}_suctionLabel(t){const s=ht[t],e=this.entity("select","suction_level");return s?e?this.format(e,s):s:`#${t}`}_waterSelect(){const t=this.entity("select","water_volume"),s=Array.isArray(t?.attributes.options)?t.attributes.options:[];return t&&lt.every(t=>s.includes(t))?t:void 0}_summary(t){const s=this._dayNames(),e=t.once?this.t("once"):7===t.days.length?this.t("every_day"):t.days.map(t=>s[t]).join(", "),i=this._locked(t),o=t.rooms.length?t.rooms.map(t=>(i?void 0:this.model?.rooms.find(s=>s.id===t)?.name)??`#${t}`).join(", "):this.t("mode_all");return[e,o,this._suctionLabel(t.suction),i?this.t("robot_schedule_other_map"):"",t.invalid?this.t("robot_schedule_invalid"):"",t.enabled||d(this.hass)?"":this.t("robot_schedule_off")].filter(Boolean).join(" · ")}_renderList(t){const s=d(this.hass);return p`
      ${t.length?p`<div class="list">
            ${t.map(t=>p`<div class="item">
                ${s?_(t.enabled,()=>!this._busy&&this._toggle(t),t.time):c}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${s?p`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.time})} @click=${()=>this._edit(t)}>
                      ${m(u)}
                    </button>`:c}
              </div>`)}
          </div>`:p`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${s?p`<button class="btn outline" @click=${()=>this._edit()}>${m(v,18)} ${this.t("new_robot_schedule")}</button>`:c}
    `}_renderEditor(t){const s=this._dayNames(),e=this._locked(t),i=this.entity("select","suction_level"),o=this._waterSelect(),a=this.vacuum?.attributes.timezone;return p`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${t=>this._patch({time:t.target.value})} />
      ${"string"==typeof a&&a&&a!==this.hass?.config?.time_zone?p`<div class="hint">${this.t("robot_time_zone",{zone:a})}</div>`:c}
      ${b(c,this.t("repeat"),[{value:!1,label:this.t("weekly")},{value:!0,label:this.t("once")}],t.once,t=>this._patch({once:t}))}
      ${t.invalid?p`<div class="message">${this.t("robot_schedule_invalid")}</div>`:c}
      ${t.once?c:p`<div class="segmented" role="group" aria-label=${this.t("weekly")}>
            ${s.map((s,e)=>{const i=t.days.includes(e);return p`<button class=${i?"on":""} aria-pressed=${i?"true":"false"} @click=${()=>this._patch({days:i?t.days.filter(t=>t!==e):[...t.days,e].sort((t,s)=>t-s)})}>${s}</button>`})}
          </div>`}
      ${e?p`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:p`${b(c,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")}],this._mode,t=>{this._mode=t,this._changed=!0})}
          ${"rooms"===this._mode?p`<div class="hint">${this._selection().size?this.t("rooms_selected",{count:this._selection().size}):this.t("select_rooms")}</div>
                ${g(this.model?.rooms??[],this._selection(),this.t("mode_rooms"),t=>this.onMapTap(t))}`:c}`}
      ${b(m($,18),this.t("suction"),ht.map((t,s)=>({value:s,label:i?this.format(i,t):t})),t.suction,t=>this._patch({suction:t}))}
      ${o?b(m(f,18),y(o,this.device?.name),lt.map((t,s)=>({value:s+1,label:this.format(o,t)})),t.water,t=>this._patch({water:t})):c}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!/^\d\d:\d\d$/.test(t.time)||!t.once&&!t.days.length||!e&&"rooms"===this._mode&&!this._selection().size}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.id?p`<div class="actions">
            <button class="btn danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${m(w,18)} ${this.t("delete")}</button>
          </div>`:c}
    `}render(){const t=this._tasks();return t||this._draft?p`<div class="block">
      <h3 class="block-title">${this.t(this._draft?this._draft.id?"edit_robot_schedule":"new_robot_schedule":"robot_schedules")}</h3>
      ${this._draft?this._renderEditor(this._draft):this._renderList(t??[])}
      ${this._message?.text?p`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:c}
    </div>`:c}};ut.styles=[s,e`
      :host {
        display: contents;
      }
    `],i([o()],ut.prototype,"_draft",void 0),i([o()],ut.prototype,"_mode",void 0),i([o()],ut.prototype,"_rooms",void 0),i([o()],ut.prototype,"_busy",void 0),i([o()],ut.prototype,"_message",void 0),ut=i([a("dc-robot-schedules")],ut);const pt=[];let vt=class extends n{constructor(){super(...arguments),this._zones=pt,this._rooms=h,this._settingsOpen=!1,this._robotEditing=!1,this.consoleLook=!1,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const s=this.model?.floorId;t.has("model")&&void 0!==s&&(void 0!==this._mapId&&s!==this._mapId&&(this._rooms=h,this._zones=pt),this._mapId=s)}isDirty(){return!!this._draft&&this._changed||this._robotEditing&&!!this._robot?.isDirty()}_enabled(t){const s=this.hass?.states[t.entityId];return s?"on"===s.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const s=await k(this.hass,this.device);t===this._reloadSeq&&(this._items=s)}catch(s){if(t!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:r(s,this.hass)}),error:!0}}}get _floors(){return x(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const s=t?z(t.mapId,this.model,this._floors):null;return!!t&&I(t)&&null!=s&&void 0!==this.model?.floorId&&s!==this.model.floorId}mapState(){if(this._robotEditing&&this._robot)return this._robot.mapState();if(this._locked(this._draft?.schedule))return{shapes:pt,selected:h,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:pt,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:h,hideRestrictions:!1}:{shapes:pt,selected:h,hideRestrictions:!1}}onMapTap(t){if(this._robotEditing)return void this._robot?.onMapTap(t);if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):s.add(t.room),this._rooms=s,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(s=>s.id===t.id?t:s),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(s=>s.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const s=t?.simple?{...t.simple,name:S(t.simple,[E(this.device,this.t("robot_name")),this.t("robot_name")]),days:[...t.simple.days]}:N();this._draft={schedule:s,source:t,id:t?.id??j()},this._settingsOpen=Object.keys(s.settings).length>0,this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:D(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_allRooms(){return[...this.model?.rooms??[]].filter(t=>!t.hidden).sort((t,s)=>t.order-s.order||t.id-s.id).map(t=>t.id)}_close(){this._draft=void 0,this._changed=!1,this._zones=pt,this._rooms=h}_renderPresenceBasis(t){const s=this.hass,e=t.presenceEntities;if(null===e)return p`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${()=>this._patch({presenceEntities:[]})}>${this.t("presence_reset")}</button>
      </div>`;const i=L(s,e),o=T(s).filter(t=>!e.includes(t.id)),a=t=>String(s.states[t]?.attributes.friendly_name??t);return p`<div class="presence">
      <div class="hint">${this.t(e.length?"presence_basis_entities":"presence_basis_zone")}</div>
      <div class="hint now">${i.length?this.t("presence_now_present",{names:i.join(", ")}):this.t("presence_now_empty")}</div>
      ${e.length?p`<div class="chips">
            ${e.map(t=>p`<span class="chip">
                ${a(t)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:a(t)})}
                  @click=${()=>this._patch({presenceEntities:e.filter(s=>s!==t)})}
                >
                  ${m(F,16)}
                </button>
              </span>`)}
          </div>`:c}
      ${o.length?p`<select
            aria-label=${this.t("presence_add")}
            @change=${t=>{const s=t.target;s.value&&this._patch({presenceEntities:[...e,s.value]}),s.value=""}}
          >
            <option value="" selected>${this.t(e.length?"presence_add":"presence_choose")}</option>
            ${o.map(t=>p`<option value=${t.id}>${t.name} (${t.id})</option>`)}
          </select>`:c}
    </div>`}_renderSettings(t){const s=this.t("keep_setting"),e=(s,e)=>{const i={...t.settings};null===e?delete i[s]:i[s]=e,this._patch({settings:i})},i=[...q.map(i=>{const o=this.entity("select",i),a=t.settings[i],n=(Array.isArray(o?.attributes.options)?o.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),h="string"!=typeof a||n.includes(a)?n:[...n,a];return!o&&void 0===a||h.length<2&&void 0===a?c:b(c,o?y(o,this.device?.name):i,[{value:null,label:s},...h.map(t=>({value:t,label:o?this.format(o,t):t}))],"string"==typeof a?a:null,t=>e(i,t))}),...A.map(i=>{const o=this.entity("switch",i),a=t.settings[i];return o||void 0!==a?b(c,o?y(o,this.device?.name):i,[{value:null,label:s},{value:!0,label:o?this.format(o,"on"):"on"},{value:!1,label:o?this.format(o,"off"):"off"}],"boolean"==typeof a?a:null,t=>e(i,t)):c})].filter(t=>t!==c);return i.length?p`<details class="settings" ?open=${this._settingsOpen}>
      <summary>${this.t("schedule_settings")}</summary>
      <div class="hint">${this.t("schedule_settings_hint")}</div>
      ${i}
    </details>`:c}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const s=this._draft.schedule.days;this._patch({days:s.includes(t)?s.filter(s=>s!==t):[...s,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=M)return;const[t,s]=this.mapView.centerMm(),e=300*this._zones.length;this._zones=[...this._zones,R(t+e,s-e,B,"zone")],this._changed=!0}async _act(t,s){this._busy=!0,this._message=void 0;try{return await t(),s&&(this._message={text:s}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:r(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,s=this.device&&O(this.device);if(!(t&&this.hass&&this.device&&s))return;const e=this._locked(t.schedule)?{...t.schedule,mapId:z(t.schedule.mapId,this.model,this._floors)}:{...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:H(t.schedule)?this._allRooms():[],zones:"zone"===t.schedule.mode?this._zones.map(C):[],mapId:I(t.schedule)?this.model?.floorId??t.schedule.mapId:null},i=t.id,o=U(e,W(this.device,s),i,V(E(this.device,this.t("robot_name")),e.time)),a=K(t.source?.config,o,null===e.presenceEntities);let n;if(await this._act(async()=>{n=await P(this.hass,a,()=>this.hass)},this.t("saved_automation"))&&(Z(),this._close(),await this._reload(),n)){const t=n===G?this.t("automation_not_found_yet"):n;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),Z(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const s=await this._act(()=>J(this.hass,t.id));return s&&Z(),await this._reload(),s}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const s=t.simple&&I(t.simple)?z(t.simple.mapId,this.model,this._floors):null,e=this._selectedFloor();null==s||void 0===e||s===e?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(s=>new Date(2024,0,1+s).toLocaleDateString(t,{weekday:"short"}))}_summary(t){const s=this._dayNames(),e=7===t.days.length?this.t("every_day"):t.days.map(t=>s[t]).join(", "),i=z(t.mapId,this.model,this._floors),o=I(t)&&null!=i&&!!this.model&&i!==this.model.floorId,a=o?this.t("schedule_other_map"):"",n="rooms"===t.mode?t.rooms.map(t=>(o?void 0:this.model?.rooms.find(s=>s.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all"),h=Object.keys(t.settings).length+(t.suction?1:0),l=!o&&H(t)&&this.model?this._allRooms():void 0;return[e,n,[!!l&&(l.length!==t.rooms.length||l.some(s=>!t.rooms.includes(s)))?this.t("schedule_rooms_outdated"):"",t.repeats>1?this.t("passes_count",{count:t.repeats}):"",h?this.t("settings_count",{count:h}):"","skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",a].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const s=t.simple,e=d(this.hass);return p`<div class="item">
      ${_(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${s?`${s.time} · `:""}${t.name}</div>
        <div class="sub">${s?this._summary(s):this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${m(Q)}</button>
      ${e?s?p`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${m(u)}</button>`:t.id?p`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>X(t.id)}>${m(Y)}</button>`:c:c}
    </div>`}_renderList(){const t=this._items;return p`
      <h3 class="block-title">${this.t("ha_schedules")}</h3>
      ${void 0===t?p`<div class="hint center">…</div>`:t.length?p`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:p`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${d(this.hass)?p`<button class="btn outline" @click=${()=>this._edit()}>${m(v,18)} ${this.t("new_schedule")}</button>`:p`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const s=t.schedule,e=this._dayNames(),i=this.entity("select","suction_level"),o=i?.attributes.options??[],a=this._locked(s);return p`
      <div class="actions" style="align-items:center">
        <input type="time" aria-label=${this.t("schedule_time")} .value=${s.time} @change=${t=>this._patch({time:t.target.value})} />
        <input
          type="text"
          style="flex:1;min-width:0"
          placeholder=${this.t("schedule_name")}
          aria-label=${this.t("schedule_name")}
          .value=${s.name}
          @input=${t=>this._patch({name:t.target.value})}
        />
      </div>
      ${tt(this.hass)?p`<div class="hint">${this.t("schedule_time_server",{zone:tt(this.hass)})}</div>`:c}
      <div class="segmented">
        ${e.map((t,e)=>p`<button class=${s.days.includes(e)?"on":""} aria-pressed=${s.days.includes(e)?"true":"false"} @click=${()=>this._toggleDay(e)}>${t}</button>`)}
      </div>
      ${a?p`<div class="hint">${this._summary(s)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:b(c,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],s.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==s.mode||a?c:p`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${g(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==s.mode||a?c:p`<button class="btn outline" ?disabled=${this._zones.length>=M} @click=${this._addZone}>${m(v,18)} ${this.t("add_zone")}</button>`}
      ${st(m(et,18),this.t("passes"),s.repeats,t=>this._patch({repeats:t}))}
      ${H(s)&&!a?p`<div class="hint">${this.t("passes_all_rooms")}</div>`:c}
      ${i&&o.length?b(m($,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...o.map(t=>({value:t,label:this.format(i,t)}))],s.suction,t=>this._patch({suction:t})):c}
      ${this._renderSettings(s)}
      ${b(c,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],s.presence,e=>{const i=it(s,e,t.source?.simple);i&&this._patch(i)})}
      ${"any"!==s.presence?this._renderPresenceBasis(s):c}
      ${"wait"===s.presence?p`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,s.waitHours])].sort((t,s)=>t-s).map(t=>p`<option value=${t} ?selected=${s.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:c}
      ${this.device?.entities.sensor?.cleaning_history?p`<label class="check">${_(s.notToday,()=>this._patch({notToday:!s.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:c}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!ot(s.time)||!s.days.length||!a&&"rooms"===s.mode&&!this._rooms.size||!a&&"zone"===s.mode&&!this._zones.length||!a&&H(s)&&!this._allRooms().length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?p`<div class="actions">
            <button class="btn" @click=${()=>X(t.source.id)}>${m(Y,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${m(w,18)} ${this.t("delete")}</button>
          </div>`:c}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `}render(){const t=!this._draft&&!this._robotEditing&&void 0!==_t(this.vacuum);return p`${t?p`<div class="hint compare">${this.t("schedules_compare").split("\n").map(t=>p`<div>${t}</div>`)}</div>`:c}
      <div class="block" ?hidden=${this._robotEditing}>
        ${this._draft?this._renderEditor(this._draft):this._renderList()}
        ${this._message?.text?p`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:c}
      </div>
      ${this._draft?c:p`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${t=>this._robotEditing=t.detail.editing}
          ></dc-robot-schedules>`}`}};vt.styles=[s,e`
      .presence {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .presence .now {
        font-style: italic;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px 2px 2px 10px;
        border-radius: 16px;
        font-size: 13px;
        background: rgba(3, 169, 244, 0.14);
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      }
      .presence select {
        max-width: 100%;
      }
      .compare {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      details.settings {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      details.settings > summary {
        cursor: pointer;
        font-weight: 500;
        padding: 4px 0;
      }
      details.settings[open] > summary {
        margin-bottom: 8px;
      }
      details.settings > :not(summary) + :not(summary) {
        margin-top: 8px;
      }
    `],i([o()],vt.prototype,"_items",void 0),i([o()],vt.prototype,"_draft",void 0),i([o()],vt.prototype,"_zones",void 0),i([o()],vt.prototype,"_rooms",void 0),i([o()],vt.prototype,"_robotEditing",void 0),i([at("dc-robot-schedules")],vt.prototype,"_robot",void 0),i([nt({type:Boolean,attribute:"console"})],vt.prototype,"consoleLook",void 0),i([o()],vt.prototype,"_message",void 0),i([o()],vt.prototype,"_busy",void 0),vt=i([a("dc-schedules-section")],vt);export{vt as DcSchedulesSection};
