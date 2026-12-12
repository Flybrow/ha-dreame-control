import{s as t,i as e,_ as s,r as i,t as a,$ as n,U as o,al as r,R as l,am as d,an as h,ao as c,ap as _,aq as u,ar as m,as as p,at as v,au as b,av as g,a8 as $,aw as f,ai as y,aj as w,ak as x,m as k,T as z,Y as S,q as I,y as E,I as j,Z as T,ax as C,X as F,ay as N,aa as O,az as M,A as Z,B as A,a0 as L,ae as q,aA as R,aB as B,aC as D,aD as H,aE as U,aF as W,aG as V,aH as Q,aI as X,Q as Y,h as G,aJ as J,aK as K,aL as P,aM as tt,aN as et,a as st,aO as it,aP as at,aQ as nt,a1 as ot,aR as rt,aS as lt,n as dt,aT as ht,aU as ct,aV as _t,aW as ut,aX as mt,aY as pt,aZ as vt,a_ as bt,a$ as gt,b0 as $t,b1 as ft,b2 as yt,b3 as wt,b4 as xt,b5 as kt,b6 as zt,e as St,b as It}from"../dreame-control.js";import{b as Et,t as jt,m as Tt,i as Ct}from"./automation-build-CeaMeD7K.js";let Ft=class extends n{constructor(){super(...arguments),this._mode="all",this._rooms=o,this._changed=!1,this._pending=new Map,this._listOpen=!1}connectedCallback(){super.connectedCallback(),this._listOpen=!1}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._timer)}_expect(t,e){this._pending.set(t,{task:e,until:Date.now()+r}),this.requestUpdate(),window.clearTimeout(this._timer),this._timer=window.setTimeout(()=>this.requestUpdate(),r+50)}_tasks(){const t=l(this.vacuum);return t&&d(t,this._pending,Date.now())}_selection(){return void 0!==this._roomsFloor&&this._roomsFloor===this.model?.floorId?this._rooms:o}get editing(){return!!this._draft}isDirty(){return!!this._draft&&this._changed}_locked(t){return!!t?.rooms.length&&!!this.model&&t.mapId!==this.model.floorId}mapState(){return!this._draft||"rooms"!==this._mode||this._locked(this._draft)?h:{shapes:[],selected:this._selection(),hideRestrictions:!1}}onMapTap(t){if(!this._draft||"rooms"!==this._mode||!t.room||this._locked(this._draft))return;const e=new Set(this._selection());e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._roomsFloor=this.model?.floorId,this._changed=!0}_notify(){this.dispatchEvent(new CustomEvent("robot-editing",{detail:{editing:this.editing}}))}_edit(t){this._message=void 0,this._draft=t?{...t,days:[...t.days],rooms:[...t.rooms]}:c(u(this.entity("select","suction_level")?.state),_(this.entity("select","water_volume")?.state??this.vacuum?.attributes.water_volume)),this._mode=this._draft.rooms.length?"rooms":"all",this._rooms=new Set(this._draft.rooms),this._roomsFloor=this._draft.rooms.length?this._draft.mapId:this.model?.floorId,this._changed=!1,this._notify()}_close(){this._draft=void 0,this._rooms=o,this._changed=!1,this._notify()}_patch(t){this._draft&&(this._draft={...this._draft,...t},this._changed=!0)}async _save(){const t=this._draft;if(!t||!this.hass||!this.device)return;const e=this._locked(t),s={...t,rooms:e?t.rooms:"rooms"===this._mode?[...this._selection()]:[],mapId:e?t.mapId:"rooms"===this._mode?this.model?.floorId??t.mapId:0};let i;await this._act(async()=>{i=(await m(this.hass,this.device,s))?.id},this.t("robot_schedule_saved"))&&(i&&this._expect(i,{...s,id:i,invalid:!1}),this._close())}async _toggle(t){t.id&&await this._act(()=>p(this.hass,this.device,t.id,!t.enabled))&&this._expect(t.id,{...t,enabled:!t.enabled})}async _delete(t){t.id&&confirm(this.t("delete_schedule_confirm"))&&await this._act(()=>v(this.hass,this.device,t.id),this.t("robot_schedule_deleted"))&&(this._expect(t.id,null),this._close())}_suctionLabel(t){const e=b[t],s=this.entity("select","suction_level");return e?s?this.format(s,e):e:`#${t}`}_waterSelect(){const t=this.entity("select","water_volume"),e=Array.isArray(t?.attributes.options)?t.attributes.options:[];if(t&&!t.attributes.restored)return g.every(t=>e.includes(t))||!$(t)?t:void 0}_summary(t){const e=f(this.hass),s=t.once?this.t("once"):7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=this._locked(t),a=t.rooms.length?t.rooms.map(t=>(i?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):this.t("mode_all");return[s,a,this._suctionLabel(t.suction),i?this.t("robot_schedule_other_map"):"",t.invalid?this.t("robot_schedule_invalid"):"",t.enabled||y(this.hass)?"":this.t("robot_schedule_off")].filter(Boolean).join(" · ")}_renderList(t){const e=y(this.hass),s=this._listOpen;return k`
      ${w(this.t("robot_schedules"),t.length,this.t("robot_schedules_desc"),s,"dc-robot-schedules-list",()=>this._listOpen=!s)}
      ${x(s,"dc-robot-schedules-list",this._renderTasks(t,e))}
    `}_renderTasks(t,e){return k`
      ${t.length?k`<div class="list">
            ${t.map(t=>k`<div class="item">
                ${e?S(t.enabled,()=>!this._busy&&this._toggle(t),`${t.time} · ${this._summary(t)}`):z}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${e?k`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.time})} @click=${()=>this._edit(t)}>
                      ${I(E)}
                    </button>`:z}
              </div>`)}
          </div>`:k`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${e?k`<button class="btn outline" @click=${()=>this._edit()}>${I(j,18)} ${this.t("new_robot_schedule")}</button>`:z}
    `}_renderEditor(t){const e=f(this.hass),s=this._locked(t),i=this.entity("select","suction_level"),a=this._waterSelect(),n=this.vacuum?.attributes.timezone;return k`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${t=>this._patch({time:t.target.value})} />
      ${"string"==typeof n&&n&&n!==this.hass?.config?.time_zone?k`<div class="hint">${this.t("robot_time_zone",{zone:n})}</div>`:z}
      ${T(z,this.t("repeat"),[{value:!1,label:this.t("weekly")},{value:!0,label:this.t("once")}],t.once,t=>this._patch({once:t}))}
      ${t.invalid?k`<div class="message">${this.t("robot_schedule_invalid")}</div>`:z}
      ${t.once?z:C(e,t.days,this.t("weekly"),t=>this._patch({days:t}))}
      ${s?k`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:k`${T(z,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")}],this._mode,t=>{this._mode=t,this._changed=!0})}
          ${"rooms"===this._mode?k`<div class="hint">${this._selection().size?this.t("rooms_selected",{count:this._selection().size}):this.t("select_rooms")}</div>
                ${F(this.model?.rooms??[],this._selection(),this.t("mode_rooms"),t=>this.onMapTap(t))}`:z}`}
      ${T(I(N,18),this.t("suction"),b.map((t,e)=>({value:e,label:i?this.format(i,t):t})),t.suction,t=>this._patch({suction:t}))}
      ${a?T(I(M,18),O(a,this.device?.name),g.map((t,e)=>({value:e+1,label:this.format(a,t)})),t.water,t=>this._patch({water:t})):z}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!/^\d\d:\d\d$/.test(t.time)||!t.once&&!t.days.length||!s&&"rooms"===this._mode&&!this._selection().size}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.id?k`<div class="actions">
            <button class="btn danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${I(Z,18)} ${this.t("delete")}</button>
          </div>`:z}
    `}render(){const t=this._tasks();return t||this._draft?k`<div class="block">
      ${this._draft?k`<h3 class="block-title">${this.t(this._draft.id?"edit_robot_schedule":"new_robot_schedule")}</h3>
            ${this._renderEditor(this._draft)}`:this._renderList(t??[])}
      ${A(this._message)}
    </div>`:z}};Ft.styles=[t,e`
      :host {
        display: contents;
      }
    `],s([i()],Ft.prototype,"_draft",void 0),s([i()],Ft.prototype,"_mode",void 0),s([i()],Ft.prototype,"_rooms",void 0),s([i()],Ft.prototype,"_listOpen",void 0),Ft=s([a("dc-robot-schedules")],Ft);const Nt=(t,e,s)=>{const i=L(s).map(t=>t.name),a=new Set(i.map(q)),n=e.namedZones.filter(t=>!a.has(q(t))),o=new Set(e.namedZones.map(q)),r=e.namedZones.length>=R;return k`<div class="hint">${t.t("select_named_zones")}</div>
    <div class="actions" role="group" aria-label=${t.t("mode_named_zones")}>
      ${[...i,...n].map(s=>{const i=o.has(q(s));return k`<button class="btn ${i?"primary":"outline"}" aria-pressed=${i?"true":"false"} ?disabled=${!i&&r} @click=${()=>(s=>t.patch({namedZones:o.has(q(s))?e.namedZones.filter(t=>q(t)!==q(s)):[...e.namedZones,s]}))(s)}>${s}</button>`})}
    </div>
    ${n.map(e=>k`<div class="message">${t.t("named_zone_missing",{zone:e})}</div>`)}`},Ot=[t,e`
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
    .extra {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
    }
    .extra.invalid {
      border-color: var(--warning-color, #ffa600);
    }
    .extra-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 500;
    }
    .extra-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      color: var(--secondary-text-color);
      min-width: 0;
      flex: 1;
    }
    .field input,
    .field select {
      color: var(--primary-text-color);
    }
    .inline {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
    .inline > input {
      flex: 1;
      min-width: 0;
    }
    .times {
      align-items: center;
      flex-wrap: wrap;
    }
    .extra-time {
      display: inline-flex;
      align-items: center;
    }
    .hint.warn {
      color: var(--warning-color, #ffa600);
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
  `],Mt=t=>null==t?[]:Array.isArray(t)?t:[t],Zt=t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)?t.slice(0,5):String(t),At=t=>{if(null!=t){if("number"==typeof t)return Math.round(t/60);if("string"==typeof t){const e=t.trim().startsWith("-")?-1:1,s=t.trim().replace(/^[-+]/,"").split(":").map(Number);if(s.some(t=>!Number.isFinite(t)))return;const[i=0,a=0,n=0]=s;return e*Math.round(60*i+a+n/60)}if("object"==typeof t){const e=t;return Math.round(1440*Number(e.days??0)+60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60)}}},Lt=(t,e)=>Mt(e).map(e=>t.name(String(e))).join(", "),qt=(t,e,s)=>Mt(s).map(s=>t.state(String(Mt(e)[0]??""),String(s))).join(" / "),Rt=(t,e,s)=>{const i=At(s.for);return i?t.t("desc_for",{text:e,duration:t.t("minutes_short",{count:i})}):e},Bt=(t,e)=>Mt(e).map(e=>t.dayNames[Q.indexOf(String(e))]??String(e)).join(", "),Dt=(t,e,s)=>{const i=Mt(s.target?.entity_id);return i.length?`${e} (${Lt(t,i)})`:e},Ht=(t,e)=>t.t("sunset"===e?"desc_sunset":"desc_sunrise");function Ut(t,e){const s=t?.trigger??t?.platform;switch(s){case"time":{const s=e.t("desc_at",{times:Mt(t.at).map(Zt).join(", ")});return t.weekday?`${s} (${Bt(e,t.weekday)})`:s}case"state":return Rt(e,null!=t.to?e.t("desc_trigger_state",{entity:Lt(e,t.entity_id),state:qt(e,t.entity_id,t.to)}):e.t("desc_trigger_changes",{entity:Lt(e,t.entity_id)}),t);case"numeric_state":{const s=Lt(e,t.entity_id),i=null!=t.above&&null!=t.below?e.t("desc_trigger_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_trigger_above",{entity:s,value:t.above}):e.t("desc_trigger_below",{entity:s,value:t.below});return Rt(e,i,t)}case"template":return Rt(e,null!==V(t.value_template)?e.t("desc_trigger_away"):e.t("desc_trigger_template"),t);case"sun":{const s=At(t.offset),i=e.t("desc_trigger_sun",{event:Ht(e,t.event)});return s?`${i} (${s<0?"-":"+"}${e.t("minutes_short",{count:Math.abs(s)})})`:i}case"zone":return e.t("leave"===t.event?"desc_trigger_zone_leave":"desc_trigger_zone_enter",{entity:Lt(e,t.entity_id),zone:e.name(String(t.zone))});case"homeassistant":return e.t("shutdown"===t.event?"desc_trigger_ha_stop":"desc_trigger_ha_start");default:return e.t("desc_trigger_other",{type:Dt(e,String(s??"?"),t??{})})}}function Wt(t,e){if("string"==typeof t)return e.t("desc_cond_template");const s=String(t?.alias??"");if(/^dc:if:workday:/.test(s))return e.t("desc_cond_workday",{entity:e.name(String(t.entity_id))});if(/^dc:if:calendar:/.test(s))return e.t("desc_cond_calendar",{entity:e.name(String(t.entity_id))});if("dc:not_today"===s)return e.t("cond_not_today");if("dc:map"===s)return e.t("desc_cond_map");switch(t?.condition){case"state":{const s=Lt(e,t.entity_id);return Rt(e,e.t("desc_cond_state",{entity:s,state:qt(e,t.entity_id,t.state)}),t)}case"numeric_state":{const s=Lt(e,t.entity_id);return null!=t.above&&null!=t.below?e.t("desc_cond_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_cond_above",{entity:s,value:t.above}):e.t("desc_cond_below",{entity:s,value:t.below})}case"time":{const s=[];return null==t.after&&null==t.before||s.push(null!=t.after&&null!=t.before?e.t("desc_cond_time_between",{after:Zt(t.after),before:Zt(t.before)}):null!=t.after?e.t("desc_cond_time_after",{time:Zt(t.after)}):e.t("desc_cond_time_before",{time:Zt(t.before)})),null!=t.weekday&&s.push(Bt(e,t.weekday)),s.join(", ")||e.t("desc_cond_other",{type:"time"})}case"sun":{const s=[];return t.after&&s.push(e.t("desc_cond_sun_after",{event:Ht(e,t.after)})),t.before&&s.push(e.t("desc_cond_sun_before",{event:Ht(e,t.before)})),s.join(", ")||e.t("desc_cond_other",{type:"sun"})}case"zone":return e.t("desc_cond_zone",{entity:Lt(e,t.entity_id),zone:e.name(String(t.zone))});case"template":return null!==V(t.value_template)?e.t("cond_away"):e.t("desc_cond_template");case"not":{const s=Mt(t.conditions);return 1===s.length&&"state"===s[0]?.condition&&null!=s[0].entity_id?e.t("desc_cond_state_not",{entity:Lt(e,s[0].entity_id),state:qt(e,s[0].entity_id,s[0].state)}):e.t("desc_cond_not",{text:s.map(t=>Wt(t,e)).join(` ${e.t("desc_or")} `)})}case"or":return`(${Mt(t.conditions).map(t=>Wt(t,e)).join(` ${e.t("desc_or")} `)})`;case"and":return`(${Mt(t.conditions).map(t=>Wt(t,e)).join(` ${e.t("desc_and")} `)})`;default:return e.t("desc_cond_other",{type:Dt(e,String(t?.condition??"?"),t??{})})}}function Vt(t,e){if(!t)return"";const s=t=>t&&!1!==t.enabled,i=Mt(t.triggers??t.trigger).filter(s),a=Mt(t.conditions??t.condition).filter(s),n=[];return i.length&&n.push(e.t("desc_triggers",{list:i.map(t=>Ut(t,e)).join(` ${e.t("desc_or")} `)})),a.length&&n.push(e.t("desc_conditions",{list:a.map(t=>Wt(t,e)).join(` ${e.t("desc_and")} `)})),n.join(" · ")}const Qt=(t,e)=>String(t.states[e]?.attributes.friendly_name??e),Xt=(t,e)=>Object.values(t.states).filter(e).map(e=>({id:e.entity_id,name:Qt(t,e.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name)),Yt={all:"light.…",numeric:"sensor.…",calendar:"calendar.…",workday:"binary_sensor.…"},Gt={all:()=>!0,numeric:t=>null!=t.attributes.unit_of_measurement||""!==t.state&&Number.isFinite(Number(t.state)),calendar:t=>t.entity_id.startsWith("calendar."),workday:t=>t.entity_id.startsWith("binary_sensor.")&&Array.isArray(t.attributes.workdays)},Jt=(t,e,s)=>k`<datalist id=${e}>
    ${((t,e)=>{const s=t.states[e],i=e.split(".")[0],a=Array.isArray(s?.attributes.options)?s.attributes.options.filter(t=>"string"==typeof t):[];return[...new Set([...a,...{binary_sensor:["on","off"],switch:["on","off"],light:["on","off"],input_boolean:["on","off"],fan:["on","off"],person:["home","not_home"],device_tracker:["home","not_home"],alarm_control_panel:["disarmed","armed_home","armed_away","armed_night","armed_vacation","triggered"],cover:["open","closed"],lock:["locked","unlocked"],media_player:["playing","paused","idle","off"],vacuum:["docked","cleaning","returning","idle","paused","error"],calendar:["on","off"]}[i]??[],...s?[s.state]:[]])].filter(t=>t&&"unavailable"!==t&&"unknown"!==t)})(t.hass,s).map(e=>k`<option value=${e}>${t.hass.states[s]?t.format(t.hass.states[s],e):e}</option>`)}
  </datalist>`,Kt=(t,e)=>k`<label class="field"><span>${t}</span>${e}</label>`,Pt=(t,e,s,i)=>k`<input
    type="text"
    list="${t.uid}-${e}"
    autocomplete="off"
    spellcheck="false"
    placeholder=${Yt[e]??"light.…"}
    .value=${s}
    @change=${t=>i(t.target.value.trim())}
  />`,te=(t,e,s)=>k`<input
    type="number"
    step="any"
    min=${s??z}
    .value=${null===t?"":String(t)}
    @change=${t=>{const s=t.target.value.trim();e(""!==s&&Number.isFinite(Number(s))?Number(s):null)}}
  />`,ee=(t,e)=>te(t,t=>e(null===t?0:Math.max(0,Math.round(t))),0),se=(t,e)=>k`<input type="time" .value=${t} @change=${t=>e(t.target.value)} />`,ie=(t,e,s,i,a,n,o)=>k`<div class="extra ${i?"":"invalid"}" role="group" aria-label=${e}>
    <div class="extra-head">
      <span>${e}</span>
      <button class="icon-button" title=${t.t("delete")} aria-label=${t.t("label_value",{label:t.t("delete"),value:`${e} ${s+1}`})} @click=${o}>
        ${I(W,18)}
      </button>
    </div>
    ${a?k`<div class="hint">${t.t("extra_off")}</div>`:z}
    <div class="extra-body">${n}</div>
    ${i?z:k`<div class="hint warn">${t.t("extra_incomplete")}</div>`}
  </div>`,ae=[],ne=t=>5===t.length?`${t}:00`:t,oe=t=>null===t.presenceEntities&&t.triggers.some(t=>"away"===t.kind);let re=class extends n{constructor(){super(...arguments),this._zones=ae,this._rooms=o,this._settingsOpen=!1,this._robotEditing=!1,this._listOpen=!1,this._onSchedulesChanged=()=>{this.hass&&this.device&&this._reload()},this.consoleLook=!1,this._changed=!1,this._listFailed=!1,this._reloadSeq=0}connectedCallback(){super.connectedCallback(),this._listOpen=!1,this._loadedFor=void 0,this.requestUpdate(),window.addEventListener(X,this._onSchedulesChanged)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(X,this._onSchedulesChanged)}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._itemsFor!==this.device.entry_id&&(this._items=void 0),this._loadedFor=this._itemsFor=this.device.entry_id,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=o,this._zones=ae),this._mapId=e)}isDirty(){return!!this._draft&&this._changed||this._robotEditing&&!!this._robot?.isDirty()}_enabled(t){const e=this.hass?.states[t.entityId];return e?"on"===e.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const e=await Y(this.hass,this.device);t===this._reloadSeq&&(this._items=e,this._listFailed=!1)}catch(e){if(t!==this._reloadSeq)return;this._items=[],this._listFailed=!0,this._message={text:this.t("error_prefix",{error:G(e,this.hass)}),error:!0}}}get _floors(){return J(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const e=t?K(t.mapId,this.model,this._floors):null;return!!t&&P(t)&&null!=e&&void 0!==this.model?.floorId&&e!==this.model.floorId}mapState(){if(this._robotEditing&&this._robot)return this._robot.mapState();if(this._locked(this._draft?.schedule))return{shapes:ae,selected:o,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:ae,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:o,hideRestrictions:!1}:{shapes:ae,selected:o,hideRestrictions:!1}}onMapTap(t){if(this._robotEditing)return void this._robot?.onMapTap(t);if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(e=>e.id===t.id?t:e),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(e=>e.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const e=t?.simple??t?.editable?.schedule,s=e?{...e,name:this._editableName(e),days:[...e.days],extraTimes:[...e.extraTimes],triggers:e.triggers.map(t=>({...t})),conditions:e.conditions.map(t=>({...t}))}:tt();this._draft={schedule:s,source:t,id:t?.id??et(),foreign:t?.editable?.foreign},this._settingsOpen=Object.keys(s.settings).length>0,this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:st(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_defaultWhen(t){return t.timeEnabled?t.time:`· ${this.t(`trigger_kind_${t.triggers[0]?.kind??"time"}`)}`}_editableName(t){const e=[it(this.device,this.t("robot_name")),this.t("robot_name")];return at(t,e)?e.some(e=>t.name===nt(e,this._defaultWhen(t)))?"":t.name:""}_allRooms(){return[...this.model?.rooms??[]].filter(t=>!t.hidden).sort((t,e)=>t.order-e.order||t.id-e.id).map(t=>t.id)}_close(){this._draft=void 0,this._changed=!1,this._zones=ae,this._rooms=o}_editorCtx(){return{hass:this.hass,device:this.device,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),entity:(t,e)=>this.entity(t,e),patch:t=>this._patch(t)}}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_addZone(){if(!this.mapView||this._zones.length>=R)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,ot(t+s,e-s,rt,"zone")],this._changed=!0}async _save(t=!1){const e=this._draft,s=this.device&&lt(this.device);if(!(e&&this.hass&&this.device&&s))return;const i=this._locked(e.schedule)?{...e.schedule,mapId:K(e.schedule.mapId,this.model,this._floors)}:{...e.schedule,rooms:"rooms"===e.schedule.mode?[...this._rooms]:ht(e.schedule)?this._allRooms():[],zones:"zone"===e.schedule.mode?this._zones.map(dt):[],namedZones:"named"===e.schedule.mode?e.schedule.namedZones:[],mapId:P(e.schedule)?this.model?.floorId??e.schedule.mapId:null},a=e.id,n=[i.time,...i.extraTimes].sort();i.time=n[0],i.extraTimes=n.slice(1);const o=Et(i,jt(this.device,s),a,nt(it(this.device,this.t("robot_name")),this._defaultWhen(i))),r=Tt(e.source?.config,o,null===i.presenceEntities);let l;if(await this._act(async()=>{l=await ct(this.hass,r,()=>this.hass)},this.t("saved_automation"))){if(_t(),this._close(),t&&"string"==typeof r.id&&(!l||l===ut))return void mt(r.id);if(await this._reload(),l){const t=l===ut?this.t("automation_not_found_yet"):l;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),_t(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const e=await this._act(()=>pt(this.hass,t.id));return e&&_t(),await this._reload(),e}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const e=t.simple??t.editable?.schedule,s=e&&P(e)?K(e.mapId,this.model,this._floors):null,i=this._selectedFloor();null==s||void 0===i||s===i?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===e?.presence?this.t("schedule_started_wait",{hours:e.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_describeCtx(){const t=this.hass;return{t:(t,e)=>this.t(t,e),name:e=>String(t?.states[e]?.attributes.friendly_name??e),state:(e,s)=>t?.states[e]?this.format(t.states[e],s):s,dayNames:f(this.hass)}}_extrasSummary(t){const e=this._describeCtx();return[...t.timeEnabled&&t.extraTimes.length?[this.t("desc_at",{times:t.extraTimes.join(", ")})]:[],...vt(t.triggers,t.presenceEntities??[]).filter(t=>!1!==t.enabled).map(t=>Ut(t,e)),...bt(t.conditions).filter(t=>!1!==t.enabled).map(t=>Wt(t,e))]}_summary(t){const e=f(this.hass),s=7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=K(t.mapId,this.model,this._floors),a=P(t)&&null!=i&&!!this.model&&i!==this.model.floorId,n=a?this.t("schedule_other_map"):"",o="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):"named"===t.mode?t.namedZones.join(", "):this.t("mode_all"),r=Object.keys(t.settings).length+(t.suction?1:0),l=!a&&ht(t)&&this.model?this._allRooms():void 0;return[s,o,[!!l&&(l.length!==t.rooms.length||l.some(e=>!t.rooms.includes(e)))?this.t("schedule_rooms_outdated"):"",t.repeats>1?this.t("passes_count",{count:t.repeats}):"",r?this.t("settings_count",{count:r}):"","skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",n,...this._extrasSummary(t)].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const e=t.simple??t.editable?.schedule,s=y(this.hass);return k`<div class="item">
      ${S(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${e?.timeEnabled?`${e.time} · `:""}${t.name}</div>
        <div class="sub">${e?[this._summary(e),this._foreignSummary(t.editable?.foreign)].filter(Boolean).join(" · "):this._advancedSummary(t)}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${I(gt)}</button>
      ${s?e?k`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${I(E)}</button>`:t.id?k`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>mt(t.id)}>${I($t)}</button>`:z:z}
    </div>`}_foreignSummary(t){const e=t?Vt({triggers:t.triggers,conditions:t.conditions},this._describeCtx()):"";return e?this.t("added_in_ha",{list:e}):""}_renderForeign(t,e){const s=this._describeCtx();return(t??[]).map(t=>k`<div class="hint foreign">${this.t("added_in_ha",{list:e(t,s)})}${!1===t.enabled?` · ${this.t("extra_off")}`:""}</div>`)}_advancedSummary(t){const e=Vt(t.config,this._describeCtx());return e?`${this.t("custom_short")} · ${e}`:this.t("advanced_automation")}_extrasCtx(){return{hass:this.hass,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),uid:"dc-sched"}}_renderList(){const t=this._items,e=this._listOpen;return k`
      ${w(this.t("ha_schedules"),this._listFailed?void 0:t?.length,this.t("ha_schedules_desc"),e,"dc-ha-schedules",()=>this._listOpen=!e)}
      ${x(e,"dc-ha-schedules",k`${void 0===t?k`<div class="hint center">…</div>`:t.length?k`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:k`<div class="hint center">${this.t("no_schedule")}</div>`}
          ${y(this.hass)?k`<button class="btn outline" @click=${()=>this._edit()}>${I(j,18)} ${this.t("new_schedule")}</button>`:k`<div class="hint">${this.t("admin_only_schedules")}</div>`}
          <div class="hint"><em>${this.t("schedules_hint_automations")}</em></div>`)}
    `}_canSave(t,e){return!this._busy&&(t.timeEnabled?(s=[t.time,...t.extraTimes]).every(Ct)&&new Set(s.map(ne)).size===s.length:t.triggers.length>0)&&t.triggers.every(ft)&&t.conditions.every(yt)&&!oe(t)&&t.days.length>0&&(e||"rooms"!==t.mode||this._rooms.size>0)&&(e||"zone"!==t.mode||this._zones.length>0)&&(e||"named"!==t.mode||t.namedZones.length>0)&&(e||!ht(t)||this._allRooms().length>0);var s}_renderMoreInHa(t,e,s){return k`<button class="btn outline" ?disabled=${!this._canSave(e,s)} @click=${()=>this._save(!0)}>
      ${I($t,18)} ${t}
    </button>`}_renderEditor(t){const e=t.schedule,s=f(this.hass),i=this.entity("select","suction_level"),a=i?.attributes.options??[],n=this._locked(e),o=this._extrasCtx();return k`
      ${r=o,Object.entries(Gt).map(([t,e])=>k`<datalist id="${r.uid}-${t}">${Xt(r.hass,e).map(t=>k`<option value=${t.id}>${t.name}</option>`)}</datalist>`)}
      <input
        type="text"
        placeholder=${this.t("schedule_name")}
        aria-label=${this.t("schedule_name")}
        .value=${e.name}
        @input=${t=>this._patch({name:t.target.value})}
      />
      <div class="group">${this.t("triggers_title")}</div>
      ${e.triggers.length||!e.timeEnabled?k`<label class="check">${S(e.timeEnabled,()=>this._patch({timeEnabled:!e.timeEnabled}),this.t("fixed_time"))} ${this.t("fixed_time")}</label>`:z}
      ${e.timeEnabled?k`<div class="actions times">
            <input type="time" aria-label=${this.t("schedule_time")} .value=${e.time} @change=${t=>this._patch({time:t.target.value})} />
            ${e.extraTimes.map((t,s)=>k`<span class="extra-time">
                <input
                  type="time"
                  aria-label=${this.t("schedule_time")}
                  .value=${t}
                  @change=${t=>this._patch({extraTimes:e.extraTimes.map((e,i)=>i===s?t.target.value:e)})}
                />
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:t})}
                  @click=${()=>this._patch({extraTimes:e.extraTimes.filter((t,e)=>e!==s)})}
                >
                  ${I(W,16)}
                </button>
              </span>`)}
          </div>`:z}
      ${wt(this.hass)?k`<div class="hint">${this.t("schedule_time_server",{zone:wt(this.hass)})}</div>`:z}
      ${C(s,e.days,this.t("days"),t=>this._patch({days:t}))}
      ${e.triggers.length&&e.days.length<7?k`<div class="hint">${this.t("days_condition_hint")}</div>`:z}
      ${e.triggers.map((t,s)=>((t,e,s,i,a)=>{const n=t.t(`trigger_kind_${e.kind}`);if("away"===e.kind)return ie(t,n,s,i,e.off,k`${Kt(t.t("field_after_minutes"),ee(e.minutes,t=>a({...e,minutes:t})))}
        <div class="hint">${t.t("trigger_away_hint")}</div>`,()=>a(null));const o=`${t.uid}-tstate-${s}`;return ie(t,n,s,i,e.off,k`${Kt(t.t("field_entity"),Pt(t,"all",e.entity,t=>a({...e,entity:t})))}
      ${Kt(t.t("field_to"),k`<input type="text" list=${o} autocomplete="off" .value=${e.to} @change=${t=>a({...e,to:t.target.value.trim()})} />`)}
      ${Jt(t,o,e.entity)}
      ${Kt(t.t("field_for_minutes"),ee(e.minutes,t=>a({...e,minutes:t})))}`,()=>a(null))})(o,t,s,ft(t),t=>this._patch({triggers:t?e.triggers.map((e,i)=>i===s?t:e):e.triggers.filter((t,e)=>e!==s)})))}
      ${this._renderForeign(t.foreign?.triggers,Ut)}
      ${e.timeEnabled||e.triggers.length?z:k`<div class="message">${this.t("no_trigger")}</div>`}
      ${oe(e)?k`<div class="message">${this.t("away_custom_presence")}</div>`:z}
      ${n?k`<div class="hint">${this._summary(e)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:T(z,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")},...L(this.localFloor).length||"named"===e.mode?[{value:"named",label:this.t("mode_named_zones")}]:[]],e.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==e.mode||n?z:k`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${F(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==e.mode||n?z:k`<button class="btn outline" ?disabled=${this._zones.length>=R} @click=${this._addZone}>${I(j,18)} ${this.t("add_zone")}</button>`}
      ${"named"!==e.mode||n?z:Nt(this._editorCtx(),e,this.localFloor)}
      ${xt(I(kt,18),this.t("passes"),e.repeats,t=>this._patch({repeats:t}))}
      ${ht(e)&&!n?k`<div class="hint">${this.t("passes_all_rooms")}</div>`:z}
      ${i&&a.length?T(I(N,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],e.suction,t=>this._patch({suction:t})):z}
      ${((t,e,s)=>{const i=t.t("keep_setting"),a=(s,i)=>{const a={...e.settings};null===i?delete a[s]:a[s]=i,t.patch({settings:a})},n=[...B.map(s=>{const n=t.entity("select",s),o=e.settings[s],r=(Array.isArray(n?.attributes.options)?n.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),l="string"!=typeof o||r.includes(o)?r:[...r,o];return!n&&void 0===o||l.length<2&&void 0===o?z:T(z,n?O(n,t.device?.name):s,[{value:null,label:i},...l.map(e=>({value:e,label:n?t.format(n,e):e}))],"string"==typeof o?o:null,t=>a(s,t))}),...D.map(s=>{const n=t.entity("switch",s),o=e.settings[s];return n||void 0!==o?T(z,n?O(n,t.device?.name):s,[{value:null,label:i},{value:!0,label:n?t.format(n,"on"):"on"},{value:!1,label:n?t.format(n,"off"):"off"}],"boolean"==typeof o?o:null,t=>a(s,t)):z})].filter(t=>t!==z);return n.length?k`<details class="settings" ?open=${s}>
    <summary>${t.t("schedule_settings")}</summary>
    <div class="hint">${t.t("schedule_settings_hint")}</div>
    ${n}
  </details>`:z})(this._editorCtx(),e,this._settingsOpen)}
      <div class="group">${this.t("conditions_title")}</div>
      ${T(z,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],e.presence,s=>{const i=zt(e,s,t.source?.simple??t.source?.editable?.schedule);i&&this._patch(i)})}
      ${"any"!==e.presence||e.triggers.some(t=>"away"===t.kind)?((t,e)=>{const s=t.hass,i=e.presenceEntities;if(null===i)return k`<div class="presence">
      <div class="hint">${t.t("presence_custom")}</div>
      <button class="btn" @click=${()=>t.patch({presenceEntities:[]})}>${t.t("presence_reset")}</button>
    </div>`;const a=H(s,i),n=U(s).filter(t=>!i.includes(t.id)),o=t=>String(s.states[t]?.attributes.friendly_name??t);return k`<div class="presence">
    <div class="hint">${t.t(i.length?"presence_basis_entities":"presence_basis_zone")}</div>
    <div class="hint now">${a.length?t.t("presence_now_present",{names:a.join(", ")}):t.t("presence_now_empty")}</div>
    ${i.length?k`<div class="chips">
          ${i.map(e=>k`<span class="chip">
              ${o(e)}
              <button
                class="icon-button"
                title=${t.t("delete")}
                aria-label=${t.t("label_value",{label:t.t("delete"),value:o(e)})}
                @click=${()=>t.patch({presenceEntities:i.filter(t=>t!==e)})}
              >
                ${I(W,16)}
              </button>
            </span>`)}
        </div>`:z}
    ${n.length?k`<select
          aria-label=${t.t("presence_add")}
          @change=${e=>{const s=e.target;s.value&&t.patch({presenceEntities:[...i,s.value]}),s.value=""}}
        >
          <option value="" selected>${t.t(i.length?"presence_add":"presence_choose")}</option>
          ${n.map(t=>k`<option value=${t.id}>${t.name} (${t.id})</option>`)}
        </select>`:z}
  </div>`})(this._editorCtx(),e):z}
      ${"wait"===e.presence?k`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,e.waitHours])].sort((t,e)=>t-e).map(t=>k`<option value=${t} ?selected=${e.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:z}
      ${this.device?.entities.sensor?.cleaning_history?k`<label class="check">${S(e.notToday,()=>this._patch({notToday:!e.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:z}
      ${e.conditions.map((t,s)=>((t,e,s,i,a)=>{const n=t.t(`cond_kind_${e.kind}`),o=()=>a(null);switch(e.kind){case"state":{const r=`${t.uid}-cstate-${s}`;return ie(t,n,s,i,e.off,k`${Kt(t.t("field_entity"),Pt(t,"all",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            <select
              aria-label=${t.t("field_operator")}
              .value=${e.not?"ne":"eq"}
              @change=${t=>a({...e,not:"ne"===t.target.value})}
            >
              <option value="eq">=</option>
              <option value="ne">≠</option>
            </select>
            ${Kt(t.t("field_state"),k`<input type="text" list=${r} autocomplete="off" .value=${e.state} @change=${t=>a({...e,state:t.target.value.trim()})} />`)}
          </div>
          ${Jt(t,r,e.entity)}`,o)}case"numeric":return ie(t,n,s,i,e.off,k`${Kt(t.t("field_entity"),Pt(t,"numeric",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            ${Kt(t.t("field_above"),te(e.above,t=>a({...e,above:t})))}
            ${Kt(t.t("field_below"),te(e.below,t=>a({...e,below:t})))}
          </div>`,o);case"time":return ie(t,n,s,i,e.off,k`<div class="inline">
          ${Kt(t.t("field_after"),se(e.after,t=>a({...e,after:t})))}
          ${Kt(t.t("field_before"),se(e.before,t=>a({...e,before:t})))}
        </div>`,o);case"workday":case"calendar":{const r=e.kind,l=!Xt(t.hass,Gt[r]).length;return ie(t,n,s,i,e.off,k`${Kt(t.t("field_entity"),Pt(t,r,e.entity,t=>a({...e,entity:t})))}
          ${l?k`<div class="hint">${t.t("workday"===r?"no_workday_sensor":"no_calendar")}</div>`:z}`,o)}}})(o,t,s,yt(t),t=>this._patch({conditions:t?e.conditions.map((e,i)=>i===s?t:e):e.conditions.filter((t,e)=>e!==s)})))}
      ${this._renderForeign(t.foreign?.conditions,Wt)}
      ${this._renderMoreInHa(this.t("more_settings"),e,n)}
      <div class="hint">${this.t("more_in_ha_hint")}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._canSave(e,n)} @click=${()=>this._save()}>
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?k`<div class="actions">
            <button class="btn" @click=${()=>mt(t.source.id)}>${I($t,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${I(Z,18)} ${this.t("delete")}</button>
          </div>`:z}
    `;var r}render(){return k`<div class="block" ?hidden=${this._robotEditing}>
        ${this._draft?this._renderEditor(this._draft):this._renderList()}
        ${A(this._message)}
      </div>
      ${this._draft?z:k`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${t=>this._robotEditing=t.detail.editing}
          ></dc-robot-schedules>`}`}};re.styles=Ot,s([i()],re.prototype,"_items",void 0),s([i()],re.prototype,"_draft",void 0),s([i()],re.prototype,"_zones",void 0),s([i()],re.prototype,"_rooms",void 0),s([i()],re.prototype,"_robotEditing",void 0),s([i()],re.prototype,"_listOpen",void 0),s([St("dc-robot-schedules")],re.prototype,"_robot",void 0),s([It({type:Boolean,attribute:"console"})],re.prototype,"consoleLook",void 0),s([i()],re.prototype,"_listFailed",void 0),re=s([a("dc-schedules-section")],re);export{re as DcSchedulesSection};
