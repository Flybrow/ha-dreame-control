import{S as t,E as s,k as e,e as i,R as a,T as o,U as h,V as l,W as d,X as n,a as r,Y as c,q as _,Z as m,v as u,n as p,$ as v,a0 as $,a1 as b,a2 as y,a3 as g,a4 as f,a5 as w,a6 as z,Q as k,A as I,I as S,K as x,a7 as T,a8 as D,o as N,a9 as j,aa as q,L as F,ab as R,J as H,B as L,ac as B,ad as E,ae as M,af as U,ag as V,s as Z,_ as C,r as J,t as K}from"../dreame-control.js";const Q=[];let W=class extends t{constructor(){super(...arguments),this._zones=Q,this._rooms=s,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=s,this._zones=Q),this._mapId=e)}isDirty(){return!!this._draft&&this._changed}_enabled(t){const s=this.hass?.states[t.entityId];return s?"on"===s.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const s=await e(this.hass,this.device);t===this._reloadSeq&&(this._items=s)}catch(s){if(t!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:i(s,this.hass)}),error:!0}}}get _floors(){return a(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const s=t?o(t.mapId,this.model,this._floors):null;return!!t&&"all"!==t.mode&&null!=s&&void 0!==this.model?.floorId&&s!==this.model.floorId}mapState(){if(this._locked(this._draft?.schedule))return{shapes:Q,selected:s,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:Q,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:s,hideRestrictions:!1}:{shapes:Q,selected:s,hideRestrictions:!1}}onMapTap(t){if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):s.add(t.room),this._rooms=s,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(s=>s.id===t.id?t:s),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(s=>s.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const s=t?.simple?{...t.simple,name:h(t.simple,[l(this.device,this.t("robot_name")),this.t("robot_name")]),days:[...t.simple.days]}:d();this._draft={schedule:s,source:t,id:t?.id??n()},this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:r(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_close(){this._draft=void 0,this._changed=!1,this._zones=Q,this._rooms=s}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const s=this._draft.schedule.days;this._patch({days:s.includes(t)?s.filter(s=>s!==t):[...s,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=c)return;const[t,s]=this.mapView.centerMm(),e=300*this._zones.length;this._zones=[...this._zones,_(t+e,s-e,m,"zone")],this._changed=!0}async _act(t,s){this._busy=!0,this._message=void 0;try{return await t(),s&&(this._message={text:s}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:i(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,s=this.device&&u(this.device);if(!(t&&this.hass&&this.device&&s))return;const e=this._locked(t.schedule)?{...t.schedule,mapId:o(t.schedule.mapId,this.model,this._floors)}:{...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:[],zones:"zone"===t.schedule.mode?this._zones.map(p):[],mapId:"all"===t.schedule.mode?null:this.model?.floorId??t.schedule.mapId},i=t.id,a=v(e,b(this.device,s),i,$(l(this.device,this.t("robot_name")),e.time)),h=y(t.source?.config,a);let d;if(await this._act(async()=>{d=await g(this.hass,h,()=>this.hass)},this.t("saved_automation"))&&(f(),this._close(),await this._reload(),d)){const t=d===w?this.t("automation_not_found_yet"):d;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),f(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const s=await this._act(()=>z(this.hass,t.id));return s&&f(),await this._reload(),s}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const s=t.simple&&"all"!==t.simple.mode?o(t.simple.mapId,this.model,this._floors):null,e=this._selectedFloor();null==s||void 0===e||s===e?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(s=>new Date(2024,0,1+s).toLocaleDateString(t,{weekday:"short"}))}_summary(t){const s=this._dayNames(),e=7===t.days.length?this.t("every_day"):t.days.map(t=>s[t]).join(", "),i=o(t.mapId,this.model,this._floors),a="all"!==t.mode&&null!=i&&!!this.model&&i!==this.model.floorId,h=a?this.t("schedule_other_map"):"",l="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(s=>s.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all");return[e,l,["skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",h].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const s=t.simple,e=k(this.hass);return N`<div class="item">
      ${S(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${s?`${s.time} · `:""}${t.name}</div>
        <div class="sub">${s?this._summary(s):this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${x(T)}</button>
      ${e?s?N`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${x(D)}</button>`:t.id?N`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>j(t.id)}>${x(q)}</button>`:I:I}
    </div>`}_renderList(){const t=this._items;return N`
      ${void 0===t?N`<div class="hint center">…</div>`:t.length?N`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:N`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${k(this.hass)?N`<button class="btn outline" @click=${()=>this._edit()}>${x(F,18)} ${this.t("new_schedule")}</button>`:N`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const s=t.schedule,e=this._dayNames(),i=this.entity("select","suction_level"),a=i?.attributes.options??[],o=this._locked(s);return N`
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
      ${R(this.hass)?N`<div class="hint">${this.t("schedule_time_server",{zone:R(this.hass)})}</div>`:I}
      <div class="segmented">
        ${e.map((t,e)=>N`<button class=${s.days.includes(e)?"on":""} aria-pressed=${s.days.includes(e)?"true":"false"} @click=${()=>this._toggleDay(e)}>${t}</button>`)}
      </div>
      ${o?N`<div class="hint">${this._summary(s)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:H(I,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],s.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==s.mode||o?I:N`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${L(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==s.mode||o?I:N`<button class="btn outline" ?disabled=${this._zones.length>=c} @click=${this._addZone}>${x(F,18)} ${this.t("add_zone")}</button>`}
      ${"all"!==s.mode?B(x(E,18),this.t("passes"),s.repeats,t=>this._patch({repeats:t})):I}
      ${i&&a.length?H(x(M,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],s.suction,t=>this._patch({suction:t})):I}
      ${H(I,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],s.presence,t=>this._patch({presence:t}))}
      ${"wait"===s.presence?N`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,s.waitHours])].sort((t,s)=>t-s).map(t=>N`<option value=${t} ?selected=${s.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:I}
      ${this.device?.entities.sensor?.cleaning_history?N`<label class="check">${S(s.notToday,()=>this._patch({notToday:!s.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:I}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!U(s.time)||!s.days.length||!o&&"rooms"===s.mode&&!this._rooms.size||!o&&"zone"===s.mode&&!this._zones.length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?N`<div class="actions">
            <button class="btn" @click=${()=>j(t.source.id)}>${x(q,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${x(V,18)} ${this.t("delete")}</button>
          </div>`:I}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `}render(){return N`<div class="block">
      ${this._draft?this._renderEditor(this._draft):this._renderList()}
      ${this._message?.text?N`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:I}
    </div>`}};W.styles=Z,C([J()],W.prototype,"_items",void 0),C([J()],W.prototype,"_draft",void 0),C([J()],W.prototype,"_zones",void 0),C([J()],W.prototype,"_rooms",void 0),C([J()],W.prototype,"_message",void 0),C([J()],W.prototype,"_busy",void 0),W=C([K("dc-schedules-section")],W);export{W as DcSchedulesSection};
