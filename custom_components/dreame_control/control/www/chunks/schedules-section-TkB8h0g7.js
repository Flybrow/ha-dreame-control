import{S as t,T as s,Q as e,h as i,ab as a,ac as o,ad as n,ae as h,af as l,ag as d,a as r,m as c,ah as _,ai as m,A as u,q as p,aj as v,ak as $,V as b,al as y,K as g,n as f,am as w,an as z,ao as k,ap as x,aq as I,ar as S,as as j,at as E,aa as T,a7 as q,au as B,y as D,av as N,aw as F,I as H,ax as R,a8 as L,a1 as M,ay as V,az as C,aA as P,aB as U,aC as Z,B as A,s as K,i as Q,_ as G,r as J,t as O}from"../dreame-control.js";const W=[];let X=class extends t{constructor(){super(...arguments),this._zones=W,this._rooms=s,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=s,this._zones=W),this._mapId=e)}isDirty(){return!!this._draft&&this._changed}_enabled(t){const s=this.hass?.states[t.entityId];return s?"on"===s.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const s=await e(this.hass,this.device);t===this._reloadSeq&&(this._items=s)}catch(s){if(t!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:i(s,this.hass)}),error:!0}}}get _floors(){return a(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const s=t?o(t.mapId,this.model,this._floors):null;return!!t&&"all"!==t.mode&&null!=s&&void 0!==this.model?.floorId&&s!==this.model.floorId}mapState(){if(this._locked(this._draft?.schedule))return{shapes:W,selected:s,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:W,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:s,hideRestrictions:!1}:{shapes:W,selected:s,hideRestrictions:!1}}onMapTap(t){if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):s.add(t.room),this._rooms=s,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(s=>s.id===t.id?t:s),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(s=>s.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const s=t?.simple?{...t.simple,name:n(t.simple,[h(this.device,this.t("robot_name")),this.t("robot_name")]),days:[...t.simple.days]}:l();this._draft={schedule:s,source:t,id:t?.id??d()},this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:r(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_close(){this._draft=void 0,this._changed=!1,this._zones=W,this._rooms=s}_renderPresenceBasis(t){const s=this.hass,e=t.presenceEntities;if(null===e)return c`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${()=>this._patch({presenceEntities:[]})}>${this.t("presence_reset")}</button>
      </div>`;const i=_(s,e),a=m(s).filter(t=>!e.includes(t.id)),o=t=>String(s.states[t]?.attributes.friendly_name??t);return c`<div class="presence">
      <div class="hint">${this.t(e.length?"presence_basis_entities":"presence_basis_zone")}</div>
      <div class="hint now">${i.length?this.t("presence_now_present",{names:i.join(", ")}):this.t("presence_now_empty")}</div>
      ${e.length?c`<div class="chips">
            ${e.map(t=>c`<span class="chip">
                ${o(t)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:o(t)})}
                  @click=${()=>this._patch({presenceEntities:e.filter(s=>s!==t)})}
                >
                  ${p(v,16)}
                </button>
              </span>`)}
          </div>`:u}
      ${a.length?c`<select
            aria-label=${this.t("presence_add")}
            @change=${t=>{const s=t.target;s.value&&this._patch({presenceEntities:[...e,s.value]}),s.value=""}}
          >
            <option value="" selected>${this.t(e.length?"presence_add":"presence_choose")}</option>
            ${a.map(t=>c`<option value=${t.id}>${t.name} (${t.id})</option>`)}
          </select>`:u}
    </div>`}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const s=this._draft.schedule.days;this._patch({days:s.includes(t)?s.filter(s=>s!==t):[...s,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=$)return;const[t,s]=this.mapView.centerMm(),e=300*this._zones.length;this._zones=[...this._zones,b(t+e,s-e,y,"zone")],this._changed=!0}async _act(t,s){this._busy=!0,this._message=void 0;try{return await t(),s&&(this._message={text:s}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:i(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,s=this.device&&g(this.device);if(!(t&&this.hass&&this.device&&s))return;const e=this._locked(t.schedule)?{...t.schedule,mapId:o(t.schedule.mapId,this.model,this._floors)}:{...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:[],zones:"zone"===t.schedule.mode?this._zones.map(f):[],mapId:"all"===t.schedule.mode?null:this.model?.floorId??t.schedule.mapId},i=t.id,a=w(e,k(this.device,s),i,z(h(this.device,this.t("robot_name")),e.time)),n=x(t.source?.config,a,null===e.presenceEntities);let l;if(await this._act(async()=>{l=await I(this.hass,n,()=>this.hass)},this.t("saved_automation"))&&(S(),this._close(),await this._reload(),l)){const t=l===j?this.t("automation_not_found_yet"):l;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),S(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const s=await this._act(()=>E(this.hass,t.id));return s&&S(),await this._reload(),s}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const s=t.simple&&"all"!==t.simple.mode?o(t.simple.mapId,this.model,this._floors):null,e=this._selectedFloor();null==s||void 0===e||s===e?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(s=>new Date(2024,0,1+s).toLocaleDateString(t,{weekday:"short"}))}_summary(t){const s=this._dayNames(),e=7===t.days.length?this.t("every_day"):t.days.map(t=>s[t]).join(", "),i=o(t.mapId,this.model,this._floors),a="all"!==t.mode&&null!=i&&!!this.model&&i!==this.model.floorId,n=a?this.t("schedule_other_map"):"",h="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(s=>s.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all");return[e,h,["skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",n].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const s=t.simple,e=T(this.hass);return c`<div class="item">
      ${q(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${s?`${s.time} · `:""}${t.name}</div>
        <div class="sub">${s?this._summary(s):this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${p(B)}</button>
      ${e?s?c`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${p(D)}</button>`:t.id?c`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>N(t.id)}>${p(F)}</button>`:u:u}
    </div>`}_renderList(){const t=this._items;return c`
      ${void 0===t?c`<div class="hint center">…</div>`:t.length?c`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:c`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${T(this.hass)?c`<button class="btn outline" @click=${()=>this._edit()}>${p(H,18)} ${this.t("new_schedule")}</button>`:c`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const s=t.schedule,e=this._dayNames(),i=this.entity("select","suction_level"),a=i?.attributes.options??[],o=this._locked(s);return c`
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
      ${R(this.hass)?c`<div class="hint">${this.t("schedule_time_server",{zone:R(this.hass)})}</div>`:u}
      <div class="segmented">
        ${e.map((t,e)=>c`<button class=${s.days.includes(e)?"on":""} aria-pressed=${s.days.includes(e)?"true":"false"} @click=${()=>this._toggleDay(e)}>${t}</button>`)}
      </div>
      ${o?c`<div class="hint">${this._summary(s)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:L(u,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],s.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==s.mode||o?u:c`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${M(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==s.mode||o?u:c`<button class="btn outline" ?disabled=${this._zones.length>=$} @click=${this._addZone}>${p(H,18)} ${this.t("add_zone")}</button>`}
      ${"all"!==s.mode?V(p(C,18),this.t("passes"),s.repeats,t=>this._patch({repeats:t})):u}
      ${i&&a.length?L(p(P,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],s.suction,t=>this._patch({suction:t})):u}
      ${L(u,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],s.presence,e=>{const i=U(s,e,t.source?.simple);i&&this._patch(i)})}
      ${"any"!==s.presence?this._renderPresenceBasis(s):u}
      ${"wait"===s.presence?c`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,s.waitHours])].sort((t,s)=>t-s).map(t=>c`<option value=${t} ?selected=${s.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:u}
      ${this.device?.entities.sensor?.cleaning_history?c`<label class="check">${q(s.notToday,()=>this._patch({notToday:!s.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:u}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!Z(s.time)||!s.days.length||!o&&"rooms"===s.mode&&!this._rooms.size||!o&&"zone"===s.mode&&!this._zones.length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?c`<div class="actions">
            <button class="btn" @click=${()=>N(t.source.id)}>${p(F,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${p(A,18)} ${this.t("delete")}</button>
          </div>`:u}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `}render(){return c`<div class="block">
      ${this._draft?this._renderEditor(this._draft):this._renderList()}
      ${this._message?.text?c`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:u}
    </div>`}};X.styles=[K,Q`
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
    `],G([J()],X.prototype,"_items",void 0),G([J()],X.prototype,"_draft",void 0),G([J()],X.prototype,"_zones",void 0),G([J()],X.prototype,"_rooms",void 0),G([J()],X.prototype,"_message",void 0),G([J()],X.prototype,"_busy",void 0),X=G([O("dc-schedules-section")],X);export{X as DcSchedulesSection};
