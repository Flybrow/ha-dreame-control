import{S as t,T as s,Q as e,h as i,ac as a,ad as o,ae as n,af as l,ag as h,ah as r,ai as d,a as c,m as _,aj as u,ak as m,A as p,q as v,al as g,am as $,a9 as b,a5 as y,an as f,ao as w,W as z,ap as x,K as k,n as I,aq as S,ar as j,as as E,at as R,au as D,av as T,aw as q,ax as B,ay as F,ab as N,a8 as H,az as O,y as A,aA as L,aB as M,I as C,aC as P,a2 as U,aD as V,aE as Z,aF as G,aG as K,aH as Q,B as W,s as J,i as X,_ as Y,r as tt,t as st}from"../dreame-control.js";const et=[];let it=class extends t{constructor(){super(...arguments),this._zones=et,this._rooms=s,this._settingsOpen=!1,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=s,this._zones=et),this._mapId=e)}isDirty(){return!!this._draft&&this._changed}_enabled(t){const s=this.hass?.states[t.entityId];return s?"on"===s.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const s=await e(this.hass,this.device);t===this._reloadSeq&&(this._items=s)}catch(s){if(t!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:i(s,this.hass)}),error:!0}}}get _floors(){return a(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const s=t?o(t.mapId,this.model,this._floors):null;return!!t&&n(t)&&null!=s&&void 0!==this.model?.floorId&&s!==this.model.floorId}mapState(){if(this._locked(this._draft?.schedule))return{shapes:et,selected:s,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:et,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:s,hideRestrictions:!1}:{shapes:et,selected:s,hideRestrictions:!1}}onMapTap(t){if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const s=new Set(this._rooms);s.has(t.room)?s.delete(t.room):s.add(t.room),this._rooms=s,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(s=>s.id===t.id?t:s),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(s=>s.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const s=t?.simple?{...t.simple,name:l(t.simple,[h(this.device,this.t("robot_name")),this.t("robot_name")]),days:[...t.simple.days]}:r();this._draft={schedule:s,source:t,id:t?.id??d()},this._settingsOpen=Object.keys(s.settings).length>0,this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:c(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_allRooms(){return[...this.model?.rooms??[]].filter(t=>!t.hidden).sort((t,s)=>t.order-s.order||t.id-s.id).map(t=>t.id)}_close(){this._draft=void 0,this._changed=!1,this._zones=et,this._rooms=s}_renderPresenceBasis(t){const s=this.hass,e=t.presenceEntities;if(null===e)return _`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${()=>this._patch({presenceEntities:[]})}>${this.t("presence_reset")}</button>
      </div>`;const i=u(s,e),a=m(s).filter(t=>!e.includes(t.id)),o=t=>String(s.states[t]?.attributes.friendly_name??t);return _`<div class="presence">
      <div class="hint">${this.t(e.length?"presence_basis_entities":"presence_basis_zone")}</div>
      <div class="hint now">${i.length?this.t("presence_now_present",{names:i.join(", ")}):this.t("presence_now_empty")}</div>
      ${e.length?_`<div class="chips">
            ${e.map(t=>_`<span class="chip">
                ${o(t)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:o(t)})}
                  @click=${()=>this._patch({presenceEntities:e.filter(s=>s!==t)})}
                >
                  ${v(g,16)}
                </button>
              </span>`)}
          </div>`:p}
      ${a.length?_`<select
            aria-label=${this.t("presence_add")}
            @change=${t=>{const s=t.target;s.value&&this._patch({presenceEntities:[...e,s.value]}),s.value=""}}
          >
            <option value="" selected>${this.t(e.length?"presence_add":"presence_choose")}</option>
            ${a.map(t=>_`<option value=${t.id}>${t.name} (${t.id})</option>`)}
          </select>`:p}
    </div>`}_renderSettings(t){const s=this.t("keep_setting"),e=(s,e)=>{const i={...t.settings};null===e?delete i[s]:i[s]=e,this._patch({settings:i})},i=[...$.map(i=>{const a=this.entity("select",i),o=t.settings[i],n=(Array.isArray(a?.attributes.options)?a.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),l="string"!=typeof o||n.includes(o)?n:[...n,o];return!a&&void 0===o||l.length<2&&void 0===o?p:b(p,a?y(a,this.device?.name):i,[{value:null,label:s},...l.map(t=>({value:t,label:a?this.format(a,t):t}))],"string"==typeof o?o:null,t=>e(i,t))}),...f.map(i=>{const a=this.entity("switch",i),o=t.settings[i];return a||void 0!==o?b(p,a?y(a,this.device?.name):i,[{value:null,label:s},{value:!0,label:a?this.format(a,"on"):"on"},{value:!1,label:a?this.format(a,"off"):"off"}],"boolean"==typeof o?o:null,t=>e(i,t)):p})].filter(t=>t!==p);return i.length?_`<details class="settings" ?open=${this._settingsOpen}>
      <summary>${this.t("schedule_settings")}</summary>
      <div class="hint">${this.t("schedule_settings_hint")}</div>
      ${i}
    </details>`:p}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const s=this._draft.schedule.days;this._patch({days:s.includes(t)?s.filter(s=>s!==t):[...s,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=w)return;const[t,s]=this.mapView.centerMm(),e=300*this._zones.length;this._zones=[...this._zones,z(t+e,s-e,x,"zone")],this._changed=!0}async _act(t,s){this._busy=!0,this._message=void 0;try{return await t(),s&&(this._message={text:s}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:i(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,s=this.device&&k(this.device);if(!(t&&this.hass&&this.device&&s))return;const e=this._locked(t.schedule)?{...t.schedule,mapId:o(t.schedule.mapId,this.model,this._floors)}:{...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:S(t.schedule)?this._allRooms():[],zones:"zone"===t.schedule.mode?this._zones.map(I):[],mapId:n(t.schedule)?this.model?.floorId??t.schedule.mapId:null},i=t.id,a=j(e,R(this.device,s),i,E(h(this.device,this.t("robot_name")),e.time)),l=D(t.source?.config,a,null===e.presenceEntities);let r;if(await this._act(async()=>{r=await T(this.hass,l,()=>this.hass)},this.t("saved_automation"))&&(q(),this._close(),await this._reload(),r)){const t=r===B?this.t("automation_not_found_yet"):r;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),q(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const s=await this._act(()=>F(this.hass,t.id));return s&&q(),await this._reload(),s}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const s=t.simple&&n(t.simple)?o(t.simple.mapId,this.model,this._floors):null,e=this._selectedFloor();null==s||void 0===e||s===e?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(s=>new Date(2024,0,1+s).toLocaleDateString(t,{weekday:"short"}))}_summary(t){const s=this._dayNames(),e=7===t.days.length?this.t("every_day"):t.days.map(t=>s[t]).join(", "),i=o(t.mapId,this.model,this._floors),a=n(t)&&null!=i&&!!this.model&&i!==this.model.floorId,l=a?this.t("schedule_other_map"):"",h="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(s=>s.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all"),r=Object.keys(t.settings).length+(t.suction?1:0),d=!a&&S(t)&&this.model?this._allRooms():void 0;return[e,h,[!!d&&(d.length!==t.rooms.length||d.some(s=>!t.rooms.includes(s)))?this.t("schedule_rooms_outdated"):"",t.repeats>1?this.t("passes_count",{count:t.repeats}):"",r?this.t("settings_count",{count:r}):"","skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",l].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const s=t.simple,e=N(this.hass);return _`<div class="item">
      ${H(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${s?`${s.time} · `:""}${t.name}</div>
        <div class="sub">${s?this._summary(s):this.t("advanced_automation")}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${v(O)}</button>
      ${e?s?_`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${v(A)}</button>`:t.id?_`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>L(t.id)}>${v(M)}</button>`:p:p}
    </div>`}_renderList(){const t=this._items;return _`
      ${void 0===t?_`<div class="hint center">…</div>`:t.length?_`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:_`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${N(this.hass)?_`<button class="btn outline" @click=${()=>this._edit()}>${v(C,18)} ${this.t("new_schedule")}</button>`:_`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const s=t.schedule,e=this._dayNames(),i=this.entity("select","suction_level"),a=i?.attributes.options??[],o=this._locked(s);return _`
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
      ${P(this.hass)?_`<div class="hint">${this.t("schedule_time_server",{zone:P(this.hass)})}</div>`:p}
      <div class="segmented">
        ${e.map((t,e)=>_`<button class=${s.days.includes(e)?"on":""} aria-pressed=${s.days.includes(e)?"true":"false"} @click=${()=>this._toggleDay(e)}>${t}</button>`)}
      </div>
      ${o?_`<div class="hint">${this._summary(s)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:b(p,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],s.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==s.mode||o?p:_`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${U(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==s.mode||o?p:_`<button class="btn outline" ?disabled=${this._zones.length>=w} @click=${this._addZone}>${v(C,18)} ${this.t("add_zone")}</button>`}
      ${V(v(Z,18),this.t("passes"),s.repeats,t=>this._patch({repeats:t}))}
      ${S(s)&&!o?_`<div class="hint">${this.t("passes_all_rooms")}</div>`:p}
      ${i&&a.length?b(v(G,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],s.suction,t=>this._patch({suction:t})):p}
      ${this._renderSettings(s)}
      ${b(p,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],s.presence,e=>{const i=K(s,e,t.source?.simple);i&&this._patch(i)})}
      ${"any"!==s.presence?this._renderPresenceBasis(s):p}
      ${"wait"===s.presence?_`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,s.waitHours])].sort((t,s)=>t-s).map(t=>_`<option value=${t} ?selected=${s.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:p}
      ${this.device?.entities.sensor?.cleaning_history?_`<label class="check">${H(s.notToday,()=>this._patch({notToday:!s.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:p}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!Q(s.time)||!s.days.length||!o&&"rooms"===s.mode&&!this._rooms.size||!o&&"zone"===s.mode&&!this._zones.length||!o&&S(s)&&!this._allRooms().length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?_`<div class="actions">
            <button class="btn" @click=${()=>L(t.source.id)}>${v(M,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${v(W,18)} ${this.t("delete")}</button>
          </div>`:p}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `}render(){return _`<div class="block">
      ${this._draft?this._renderEditor(this._draft):this._renderList()}
      ${this._message?.text?_`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:p}
    </div>`}};it.styles=[J,X`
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
    `],Y([tt()],it.prototype,"_items",void 0),Y([tt()],it.prototype,"_draft",void 0),Y([tt()],it.prototype,"_zones",void 0),Y([tt()],it.prototype,"_rooms",void 0),Y([tt()],it.prototype,"_message",void 0),Y([tt()],it.prototype,"_busy",void 0),it=Y([st("dc-schedules-section")],it);export{it as DcSchedulesSection};
