import{s as t,i as e,_ as s,r as i,t as a,T as o,U as n,ad as r,R as l,ae as d,af as h,ag as c,ah as _,ai as u,h as m,aj as p,ak as v,al as g,am as b,an as $,a4 as f,ac as y,A as w,ao as x,m as k,a9 as z,q as S,y as I,I as E,aa as j,a3 as T,ap as N,a6 as F,aq as C,B as O,ar as M,as as L,at as D,Q as q,au as A,av as R,aw as B,ax as H,ay as U,a as W,az as V,aA as P,aB as Z,aC as K,aD as Q,aE as X,aF as G,aG as J,X as Y,aH as tt,K as et,n as st,aI as it,aJ as at,aK as ot,aL as nt,aM as rt,aN as lt,aO as dt,aP as ht,aQ as ct,aR as _t,aS as ut,aT as mt,aU as pt,aV as vt,aW as gt,aX as bt,aY as $t,aZ as ft,a_ as yt,a$ as wt,e as xt,b as kt}from"../dreame-control.js";let zt=class extends o{constructor(){super(...arguments),this._mode="all",this._rooms=n,this._busy=!1,this._changed=!1,this._pending=new Map,this._listOpen=!1}connectedCallback(){super.connectedCallback(),this._listOpen=!1}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._timer)}_expect(t,e){this._pending.set(t,{task:e,until:Date.now()+r}),this.requestUpdate(),window.clearTimeout(this._timer),this._timer=window.setTimeout(()=>this.requestUpdate(),r+50)}_tasks(){const t=l(this.vacuum);return t&&d(t,this._pending,Date.now())}_selection(){return void 0!==this._roomsFloor&&this._roomsFloor===this.model?.floorId?this._rooms:n}get editing(){return!!this._draft}isDirty(){return!!this._draft&&this._changed}_locked(t){return!!t?.rooms.length&&!!this.model&&t.mapId!==this.model.floorId}mapState(){return!this._draft||"rooms"!==this._mode||this._locked(this._draft)?h:{shapes:[],selected:this._selection(),hideRestrictions:!1}}onMapTap(t){if(!this._draft||"rooms"!==this._mode||!t.room||this._locked(this._draft))return;const e=new Set(this._selection());e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._roomsFloor=this.model?.floorId,this._changed=!0}_notify(){this.dispatchEvent(new CustomEvent("robot-editing",{detail:{editing:this.editing}}))}_edit(t){this._message=void 0,this._draft=t?{...t,days:[...t.days],rooms:[...t.rooms]}:c(u(this.entity("select","suction_level")?.state),_(this.entity("select","water_volume")?.state??this.vacuum?.attributes.water_volume)),this._mode=this._draft.rooms.length?"rooms":"all",this._rooms=new Set(this._draft.rooms),this._roomsFloor=this._draft.rooms.length?this._draft.mapId:this.model?.floorId,this._changed=!1,this._notify()}_close(){this._draft=void 0,this._rooms=n,this._changed=!1,this._notify()}_patch(t){this._draft&&(this._draft={...this._draft,...t},this._changed=!0)}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:m(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft;if(!t||!this.hass||!this.device)return;const e=this._locked(t),s={...t,rooms:e?t.rooms:"rooms"===this._mode?[...this._selection()]:[],mapId:e?t.mapId:"rooms"===this._mode?this.model?.floorId??t.mapId:0};let i;await this._act(async()=>{i=(await p(this.hass,this.device,s))?.id},this.t("robot_schedule_saved"))&&(i&&this._expect(i,{...s,id:i,invalid:!1}),this._close())}async _toggle(t){t.id&&await this._act(()=>v(this.hass,this.device,t.id,!t.enabled))&&this._expect(t.id,{...t,enabled:!t.enabled})}async _delete(t){t.id&&confirm(this.t("delete_schedule_confirm"))&&await this._act(()=>g(this.hass,this.device,t.id),this.t("robot_schedule_deleted"))&&(this._expect(t.id,null),this._close())}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(e=>new Date(2024,0,1+e).toLocaleDateString(t,{weekday:"short"}))}_suctionLabel(t){const e=b[t],s=this.entity("select","suction_level");return e?s?this.format(s,e):e:`#${t}`}_waterSelect(){const t=this.entity("select","water_volume"),e=Array.isArray(t?.attributes.options)?t.attributes.options:[];if(t&&!t.attributes.restored)return $.every(t=>e.includes(t))||!f(t)?t:void 0}_summary(t){const e=this._dayNames(),s=t.once?this.t("once"):7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=this._locked(t),a=t.rooms.length?t.rooms.map(t=>(i?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):this.t("mode_all");return[s,a,this._suctionLabel(t.suction),i?this.t("robot_schedule_other_map"):"",t.invalid?this.t("robot_schedule_invalid"):"",t.enabled||y(this.hass)?"":this.t("robot_schedule_off")].filter(Boolean).join(" · ")}_renderList(t){const e=y(this.hass),s=this._listOpen;return k`
      ${x(this.t("robot_schedules"),t.length,this.t("robot_schedules_desc"),s,"dc-robot-schedules-list",()=>this._listOpen=!s)}
      <div id="dc-robot-schedules-list" class="fold-body" ?hidden=${!s}>${s?this._renderTasks(t,e):w}</div>
    `}_renderTasks(t,e){return k`
      ${t.length?k`<div class="list">
            ${t.map(t=>k`<div class="item">
                ${e?z(t.enabled,()=>!this._busy&&this._toggle(t),`${t.time} · ${this._summary(t)}`):w}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${e?k`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.time})} @click=${()=>this._edit(t)}>
                      ${S(I)}
                    </button>`:w}
              </div>`)}
          </div>`:k`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${e?k`<button class="btn outline" @click=${()=>this._edit()}>${S(E,18)} ${this.t("new_robot_schedule")}</button>`:w}
    `}_renderEditor(t){const e=this._dayNames(),s=this._locked(t),i=this.entity("select","suction_level"),a=this._waterSelect(),o=this.vacuum?.attributes.timezone;return k`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${t=>this._patch({time:t.target.value})} />
      ${"string"==typeof o&&o&&o!==this.hass?.config?.time_zone?k`<div class="hint">${this.t("robot_time_zone",{zone:o})}</div>`:w}
      ${j(w,this.t("repeat"),[{value:!1,label:this.t("weekly")},{value:!0,label:this.t("once")}],t.once,t=>this._patch({once:t}))}
      ${t.invalid?k`<div class="message">${this.t("robot_schedule_invalid")}</div>`:w}
      ${t.once?w:k`<div class="segmented" role="group" aria-label=${this.t("weekly")}>
            ${e.map((e,s)=>{const i=t.days.includes(s);return k`<button class=${i?"on":""} aria-pressed=${i?"true":"false"} @click=${()=>this._patch({days:i?t.days.filter(t=>t!==s):[...t.days,s].sort((t,e)=>t-e)})}>${e}</button>`})}
          </div>`}
      ${s?k`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:k`${j(w,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")}],this._mode,t=>{this._mode=t,this._changed=!0})}
          ${"rooms"===this._mode?k`<div class="hint">${this._selection().size?this.t("rooms_selected",{count:this._selection().size}):this.t("select_rooms")}</div>
                ${T(this.model?.rooms??[],this._selection(),this.t("mode_rooms"),t=>this.onMapTap(t))}`:w}`}
      ${j(S(N,18),this.t("suction"),b.map((t,e)=>({value:e,label:i?this.format(i,t):t})),t.suction,t=>this._patch({suction:t}))}
      ${a?j(S(C,18),F(a,this.device?.name),$.map((t,e)=>({value:e+1,label:this.format(a,t)})),t.water,t=>this._patch({water:t})):w}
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
            <button class="btn danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${S(O,18)} ${this.t("delete")}</button>
          </div>`:w}
    `}render(){const t=this._tasks();return t||this._draft?k`<div class="block">
      ${this._draft?k`<h3 class="block-title">${this.t(this._draft.id?"edit_robot_schedule":"new_robot_schedule")}</h3>
            ${this._renderEditor(this._draft)}`:this._renderList(t??[])}
      ${this._message?.text?k`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:w}
    </div>`:w}};zt.styles=[t,e`
      :host {
        display: contents;
      }
    `],s([i()],zt.prototype,"_draft",void 0),s([i()],zt.prototype,"_mode",void 0),s([i()],zt.prototype,"_rooms",void 0),s([i()],zt.prototype,"_busy",void 0),s([i()],zt.prototype,"_message",void 0),s([i()],zt.prototype,"_listOpen",void 0),zt=s([a("dc-robot-schedules")],zt);const St=["mon","tue","wed","thu","fri","sat","sun"],It=t=>null==t?[]:Array.isArray(t)?t:[t],Et=t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)?t.slice(0,5):String(t),jt=t=>{if(null!=t){if("number"==typeof t)return Math.round(t/60);if("string"==typeof t){const e=t.trim().startsWith("-")?-1:1,s=t.trim().replace(/^[-+]/,"").split(":").map(Number);if(s.some(t=>!Number.isFinite(t)))return;const[i=0,a=0,o=0]=s;return e*Math.round(60*i+a+o/60)}if("object"==typeof t){const e=t;return Math.round(1440*Number(e.days??0)+60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60)}}},Tt=(t,e)=>It(e).map(e=>t.name(String(e))).join(", "),Nt=(t,e,s)=>It(s).map(s=>t.state(String(It(e)[0]??""),String(s))).join(" / "),Ft=(t,e,s)=>{const i=jt(s.for);return i?t.t("desc_for",{text:e,duration:t.t("minutes_short",{count:i})}):e},Ct=(t,e)=>It(e).map(e=>t.dayNames[St.indexOf(String(e))]??String(e)).join(", "),Ot=(t,e,s)=>{const i=It(s.target?.entity_id);return i.length?`${e} (${Tt(t,i)})`:e},Mt=(t,e)=>t.t("sunset"===e?"desc_sunset":"desc_sunrise");function Lt(t,e){const s=t?.trigger??t?.platform;switch(s){case"time":{const s=e.t("desc_at",{times:It(t.at).map(Et).join(", ")});return t.weekday?`${s} (${Ct(e,t.weekday)})`:s}case"state":return Ft(e,null!=t.to?e.t("desc_trigger_state",{entity:Tt(e,t.entity_id),state:Nt(e,t.entity_id,t.to)}):e.t("desc_trigger_changes",{entity:Tt(e,t.entity_id)}),t);case"numeric_state":{const s=Tt(e,t.entity_id),i=null!=t.above&&null!=t.below?e.t("desc_trigger_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_trigger_above",{entity:s,value:t.above}):e.t("desc_trigger_below",{entity:s,value:t.below});return Ft(e,i,t)}case"template":return Ft(e,null!==M(t.value_template)?e.t("desc_trigger_away"):e.t("desc_trigger_template"),t);case"sun":{const s=jt(t.offset),i=e.t("desc_trigger_sun",{event:Mt(e,t.event)});return s?`${i} (${s<0?"-":"+"}${e.t("minutes_short",{count:Math.abs(s)})})`:i}case"zone":return e.t("leave"===t.event?"desc_trigger_zone_leave":"desc_trigger_zone_enter",{entity:Tt(e,t.entity_id),zone:e.name(String(t.zone))});case"homeassistant":return e.t("shutdown"===t.event?"desc_trigger_ha_stop":"desc_trigger_ha_start");default:return e.t("desc_trigger_other",{type:Ot(e,String(s??"?"),t??{})})}}function Dt(t,e){if("string"==typeof t)return e.t("desc_cond_template");const s=String(t?.alias??"");if(/^dc:if:workday:/.test(s))return e.t("desc_cond_workday",{entity:e.name(String(t.entity_id))});if(/^dc:if:calendar:/.test(s))return e.t("desc_cond_calendar",{entity:e.name(String(t.entity_id))});if("dc:not_today"===s)return e.t("cond_not_today");if("dc:map"===s)return e.t("desc_cond_map");switch(t?.condition){case"state":{const s=Tt(e,t.entity_id);return Ft(e,e.t("desc_cond_state",{entity:s,state:Nt(e,t.entity_id,t.state)}),t)}case"numeric_state":{const s=Tt(e,t.entity_id);return null!=t.above&&null!=t.below?e.t("desc_cond_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_cond_above",{entity:s,value:t.above}):e.t("desc_cond_below",{entity:s,value:t.below})}case"time":{const s=[];return null==t.after&&null==t.before||s.push(null!=t.after&&null!=t.before?e.t("desc_cond_time_between",{after:Et(t.after),before:Et(t.before)}):null!=t.after?e.t("desc_cond_time_after",{time:Et(t.after)}):e.t("desc_cond_time_before",{time:Et(t.before)})),null!=t.weekday&&s.push(Ct(e,t.weekday)),s.join(", ")||e.t("desc_cond_other",{type:"time"})}case"sun":{const s=[];return t.after&&s.push(e.t("desc_cond_sun_after",{event:Mt(e,t.after)})),t.before&&s.push(e.t("desc_cond_sun_before",{event:Mt(e,t.before)})),s.join(", ")||e.t("desc_cond_other",{type:"sun"})}case"zone":return e.t("desc_cond_zone",{entity:Tt(e,t.entity_id),zone:e.name(String(t.zone))});case"template":return null!==M(t.value_template)?e.t("cond_away"):e.t("desc_cond_template");case"not":{const s=It(t.conditions);return 1===s.length&&"state"===s[0]?.condition&&null!=s[0].entity_id?e.t("desc_cond_state_not",{entity:Tt(e,s[0].entity_id),state:Nt(e,s[0].entity_id,s[0].state)}):e.t("desc_cond_not",{text:s.map(t=>Dt(t,e)).join(` ${e.t("desc_or")} `)})}case"or":return`(${It(t.conditions).map(t=>Dt(t,e)).join(` ${e.t("desc_or")} `)})`;case"and":return`(${It(t.conditions).map(t=>Dt(t,e)).join(` ${e.t("desc_and")} `)})`;default:return e.t("desc_cond_other",{type:Ot(e,String(t?.condition??"?"),t??{})})}}const qt=(t,e)=>String(t.states[e]?.attributes.friendly_name??e),At=(t,e)=>Object.values(t.states).filter(e).map(e=>({id:e.entity_id,name:qt(t,e.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name)),Rt={all:"light.…",numeric:"sensor.…",calendar:"calendar.…",workday:"binary_sensor.…"},Bt={all:()=>!0,numeric:t=>null!=t.attributes.unit_of_measurement||""!==t.state&&Number.isFinite(Number(t.state)),calendar:t=>t.entity_id.startsWith("calendar."),workday:t=>t.entity_id.startsWith("binary_sensor.")&&Array.isArray(t.attributes.workdays)},Ht=(t,e,s)=>k`<datalist id=${e}>
    ${((t,e)=>{const s=t.states[e],i=e.split(".")[0],a=Array.isArray(s?.attributes.options)?s.attributes.options.filter(t=>"string"==typeof t):[];return[...new Set([...a,...{binary_sensor:["on","off"],switch:["on","off"],light:["on","off"],input_boolean:["on","off"],fan:["on","off"],person:["home","not_home"],device_tracker:["home","not_home"],alarm_control_panel:["disarmed","armed_home","armed_away","armed_night","armed_vacation","triggered"],cover:["open","closed"],lock:["locked","unlocked"],media_player:["playing","paused","idle","off"],vacuum:["docked","cleaning","returning","idle","paused","error"],calendar:["on","off"]}[i]??[],...s?[s.state]:[]])].filter(t=>t&&"unavailable"!==t&&"unknown"!==t)})(t.hass,s).map(e=>k`<option value=${e}>${t.hass.states[s]?t.format(t.hass.states[s],e):e}</option>`)}
  </datalist>`,Ut=(t,e)=>k`<label class="field"><span>${t}</span>${e}</label>`,Wt=(t,e,s,i)=>k`<input
    type="text"
    list="${t.uid}-${e}"
    autocomplete="off"
    spellcheck="false"
    placeholder=${Rt[e]??"light.…"}
    .value=${s}
    @change=${t=>i(t.target.value.trim())}
  />`,Vt=(t,e,s)=>k`<input
    type="number"
    step="any"
    min=${s??w}
    .value=${null===t?"":String(t)}
    @change=${t=>{const s=t.target.value.trim();e(""!==s&&Number.isFinite(Number(s))?Number(s):null)}}
  />`,Pt=(t,e)=>Vt(t,t=>e(null===t?0:Math.max(0,Math.round(t))),0),Zt=(t,e)=>k`<input type="time" .value=${t} @change=${t=>e(t.target.value)} />`,Kt=(t,e,s,i,a,o,n)=>k`<div class="extra ${i?"":"invalid"}" role="group" aria-label=${e}>
    <div class="extra-head">
      <span>${e}</span>
      <button class="icon-button" title=${t.t("delete")} aria-label=${t.t("label_value",{label:t.t("delete"),value:`${e} ${s+1}`})} @click=${n}>
        ${S(L,18)}
      </button>
    </div>
    ${a?k`<div class="hint">${t.t("extra_off")}</div>`:w}
    <div class="extra-body">${o}</div>
    ${i?w:k`<div class="hint warn">${t.t("extra_incomplete")}</div>`}
  </div>`,Qt=[],Xt=t=>5===t.length?`${t}:00`:t,Gt=t=>null===t.presenceEntities&&t.triggers.some(t=>"away"===t.kind);let Jt=class extends o{constructor(){super(...arguments),this._zones=Qt,this._rooms=n,this._settingsOpen=!1,this._robotEditing=!1,this._listOpen=!1,this._onSchedulesChanged=()=>{this.hass&&this.device&&this._reload()},this.consoleLook=!1,this._busy=!1,this._changed=!1,this._listFailed=!1,this._reloadSeq=0}connectedCallback(){super.connectedCallback(),this._listOpen=!1,this._loadedFor=void 0,this.requestUpdate(),window.addEventListener(D,this._onSchedulesChanged)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(D,this._onSchedulesChanged)}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._itemsFor!==this.device.entry_id&&(this._items=void 0),this._loadedFor=this._itemsFor=this.device.entry_id,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=n,this._zones=Qt),this._mapId=e)}isDirty(){return!!this._draft&&this._changed||this._robotEditing&&!!this._robot?.isDirty()}_enabled(t){const e=this.hass?.states[t.entityId];return e?"on"===e.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const e=await q(this.hass,this.device);t===this._reloadSeq&&(this._items=e,this._listFailed=!1)}catch(e){if(t!==this._reloadSeq)return;this._items=[],this._listFailed=!0,this._message={text:this.t("error_prefix",{error:m(e,this.hass)}),error:!0}}}get _floors(){return A(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const e=t?R(t.mapId,this.model,this._floors):null;return!!t&&B(t)&&null!=e&&void 0!==this.model?.floorId&&e!==this.model.floorId}mapState(){if(this._robotEditing&&this._robot)return this._robot.mapState();if(this._locked(this._draft?.schedule))return{shapes:Qt,selected:n,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:Qt,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:n,hideRestrictions:!1}:{shapes:Qt,selected:n,hideRestrictions:!1}}onMapTap(t){if(this._robotEditing)return void this._robot?.onMapTap(t);if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(e=>e.id===t.id?t:e),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(e=>e.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const e=t?.simple?{...t.simple,name:this._editableName(t.simple),days:[...t.simple.days],extraTimes:[...t.simple.extraTimes],triggers:t.simple.triggers.map(t=>({...t})),conditions:t.simple.conditions.map(t=>({...t}))}:H();this._draft={schedule:e,source:t,id:t?.id??U()},this._settingsOpen=Object.keys(e.settings).length>0,this._changed=!1,this._rooms=new Set(e.rooms),this._zones=e.zones.map(t=>({id:W(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_defaultWhen(t){return t.timeEnabled?t.time:`· ${this.t(`trigger_kind_${t.triggers[0]?.kind??"time"}`)}`}_editableName(t){const e=[V(this.device,this.t("robot_name")),this.t("robot_name")];return P(t,e)?e.some(e=>t.name===Z(e,this._defaultWhen(t)))?"":t.name:""}_allRooms(){return[...this.model?.rooms??[]].filter(t=>!t.hidden).sort((t,e)=>t.order-e.order||t.id-e.id).map(t=>t.id)}_close(){this._draft=void 0,this._changed=!1,this._zones=Qt,this._rooms=n}_renderPresenceBasis(t){const e=this.hass,s=t.presenceEntities;if(null===s)return k`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${()=>this._patch({presenceEntities:[]})}>${this.t("presence_reset")}</button>
      </div>`;const i=K(e,s),a=Q(e).filter(t=>!s.includes(t.id)),o=t=>String(e.states[t]?.attributes.friendly_name??t);return k`<div class="presence">
      <div class="hint">${this.t(s.length?"presence_basis_entities":"presence_basis_zone")}</div>
      <div class="hint now">${i.length?this.t("presence_now_present",{names:i.join(", ")}):this.t("presence_now_empty")}</div>
      ${s.length?k`<div class="chips">
            ${s.map(t=>k`<span class="chip">
                ${o(t)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:o(t)})}
                  @click=${()=>this._patch({presenceEntities:s.filter(e=>e!==t)})}
                >
                  ${S(L,16)}
                </button>
              </span>`)}
          </div>`:w}
      ${a.length?k`<select
            aria-label=${this.t("presence_add")}
            @change=${t=>{const e=t.target;e.value&&this._patch({presenceEntities:[...s,e.value]}),e.value=""}}
          >
            <option value="" selected>${this.t(s.length?"presence_add":"presence_choose")}</option>
            ${a.map(t=>k`<option value=${t.id}>${t.name} (${t.id})</option>`)}
          </select>`:w}
    </div>`}_renderSettings(t){const e=this.t("keep_setting"),s=(e,s)=>{const i={...t.settings};null===s?delete i[e]:i[e]=s,this._patch({settings:i})},i=[...X.map(i=>{const a=this.entity("select",i),o=t.settings[i],n=(Array.isArray(a?.attributes.options)?a.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),r="string"!=typeof o||n.includes(o)?n:[...n,o];return!a&&void 0===o||r.length<2&&void 0===o?w:j(w,a?F(a,this.device?.name):i,[{value:null,label:e},...r.map(t=>({value:t,label:a?this.format(a,t):t}))],"string"==typeof o?o:null,t=>s(i,t))}),...G.map(i=>{const a=this.entity("switch",i),o=t.settings[i];return a||void 0!==o?j(w,a?F(a,this.device?.name):i,[{value:null,label:e},{value:!0,label:a?this.format(a,"on"):"on"},{value:!1,label:a?this.format(a,"off"):"off"}],"boolean"==typeof o?o:null,t=>s(i,t)):w})].filter(t=>t!==w);return i.length?k`<details class="settings" ?open=${this._settingsOpen}>
      <summary>${this.t("schedule_settings")}</summary>
      <div class="hint">${this.t("schedule_settings_hint")}</div>
      ${i}
    </details>`:w}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const e=this._draft.schedule.days;this._patch({days:e.includes(t)?e.filter(e=>e!==t):[...e,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=J)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,Y(t+s,e-s,tt,"zone")],this._changed=!0}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:m(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(t=!1){const e=this._draft,s=this.device&&et(this.device);if(!(e&&this.hass&&this.device&&s))return;const i=this._locked(e.schedule)?{...e.schedule,mapId:R(e.schedule.mapId,this.model,this._floors)}:{...e.schedule,rooms:"rooms"===e.schedule.mode?[...this._rooms]:it(e.schedule)?this._allRooms():[],zones:"zone"===e.schedule.mode?this._zones.map(st):[],mapId:B(e.schedule)?this.model?.floorId??e.schedule.mapId:null},a=e.id,o=[i.time,...i.extraTimes].sort();i.time=o[0],i.extraTimes=o.slice(1);const n=at(i,ot(this.device,s),a,Z(V(this.device,this.t("robot_name")),this._defaultWhen(i))),r=nt(e.source?.config,n,null===i.presenceEntities);let l;if(await this._act(async()=>{l=await rt(this.hass,r,()=>this.hass)},this.t("saved_automation"))){if(lt(),this._close(),t&&"string"==typeof r.id&&(!l||l===dt))return void ht(r.id);if(await this._reload(),l){const t=l===dt?this.t("automation_not_found_yet"):l;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),lt(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const e=await this._act(()=>ct(this.hass,t.id));return e&&lt(),await this._reload(),e}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const e=t.simple&&B(t.simple)?R(t.simple.mapId,this.model,this._floors):null,s=this._selectedFloor();null==e||void 0===s||e===s?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(e=>new Date(2024,0,1+e).toLocaleDateString(t,{weekday:"short"}))}_describeCtx(){const t=this.hass;return{t:(t,e)=>this.t(t,e),name:e=>String(t?.states[e]?.attributes.friendly_name??e),state:(e,s)=>t?.states[e]?this.format(t.states[e],s):s,dayNames:this._dayNames()}}_extrasSummary(t){const e=this._describeCtx();return[...t.timeEnabled&&t.extraTimes.length?[this.t("desc_at",{times:t.extraTimes.join(", ")})]:[],..._t(t.triggers,t.presenceEntities??[]).filter(t=>!1!==t.enabled).map(t=>Lt(t,e)),...ut(t.conditions).filter(t=>!1!==t.enabled).map(t=>Dt(t,e))]}_summary(t){const e=this._dayNames(),s=7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=R(t.mapId,this.model,this._floors),a=B(t)&&null!=i&&!!this.model&&i!==this.model.floorId,o=a?this.t("schedule_other_map"):"",n="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all"),r=Object.keys(t.settings).length+(t.suction?1:0),l=!a&&it(t)&&this.model?this._allRooms():void 0;return[s,n,[!!l&&(l.length!==t.rooms.length||l.some(e=>!t.rooms.includes(e)))?this.t("schedule_rooms_outdated"):"",t.repeats>1?this.t("passes_count",{count:t.repeats}):"",r?this.t("settings_count",{count:r}):"","skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",o,...this._extrasSummary(t)].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const e=t.simple,s=y(this.hass);return k`<div class="item">
      ${z(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${e?.timeEnabled?`${e.time} · `:""}${t.name}</div>
        <div class="sub">${e?this._summary(e):this._advancedSummary(t)}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${S(mt)}</button>
      ${s?e?k`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${S(I)}</button>`:t.id?k`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>ht(t.id)}>${S(pt)}</button>`:w:w}
    </div>`}_advancedSummary(t){const e=function(t,e){if(!t)return"";const s=t=>t&&!1!==t.enabled,i=It(t.triggers??t.trigger).filter(s),a=It(t.conditions??t.condition).filter(s),o=[];return i.length&&o.push(e.t("desc_triggers",{list:i.map(t=>Lt(t,e)).join(` ${e.t("desc_or")} `)})),a.length&&o.push(e.t("desc_conditions",{list:a.map(t=>Dt(t,e)).join(` ${e.t("desc_and")} `)})),o.join(" · ")}(t.config,this._describeCtx());return e?`${this.t("custom_short")} · ${e}`:this.t("advanced_automation")}_extrasCtx(){return{hass:this.hass,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),uid:"dc-sched"}}_renderList(){const t=this._items,e=this._listOpen;return k`
      ${x(this.t("ha_schedules"),this._listFailed?void 0:t?.length,this.t("ha_schedules_desc"),e,"dc-ha-schedules",()=>this._listOpen=!e)}
      <div id="dc-ha-schedules" class="fold-body" ?hidden=${!e}>
        ${e?k`${void 0===t?k`<div class="hint center">…</div>`:t.length?k`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:k`<div class="hint center">${this.t("no_schedule")}</div>`}
              ${y(this.hass)?k`<button class="btn outline" @click=${()=>this._edit()}>${S(E,18)} ${this.t("new_schedule")}</button>`:k`<div class="hint">${this.t("admin_only_schedules")}</div>`}
              <div class="hint">${this.t("schedules_hint_automations")}</div>`:w}
      </div>
    `}_canSave(t,e){return!this._busy&&(t.timeEnabled?(s=[t.time,...t.extraTimes]).every(wt)&&new Set(s.map(Xt)).size===s.length:t.triggers.length>0)&&t.triggers.every(vt)&&t.conditions.every(gt)&&!Gt(t)&&t.days.length>0&&(e||"rooms"!==t.mode||this._rooms.size>0)&&(e||"zone"!==t.mode||this._zones.length>0)&&(e||!it(t)||this._allRooms().length>0);var s}_renderMoreInHa(t,e,s){return k`<button class="btn outline" ?disabled=${!this._canSave(e,s)} @click=${()=>this._save(!0)}>
      ${S(pt,18)} ${t}
    </button>`}_renderEditor(t){const e=t.schedule,s=this._dayNames(),i=this.entity("select","suction_level"),a=i?.attributes.options??[],o=this._locked(e),n=this._extrasCtx();return k`
      ${r=n,Object.entries(Bt).map(([t,e])=>k`<datalist id="${r.uid}-${t}">${At(r.hass,e).map(t=>k`<option value=${t.id}>${t.name}</option>`)}</datalist>`)}
      <input
        type="text"
        placeholder=${this.t("schedule_name")}
        aria-label=${this.t("schedule_name")}
        .value=${e.name}
        @input=${t=>this._patch({name:t.target.value})}
      />
      <div class="group">${this.t("triggers_title")}</div>
      ${e.triggers.length||!e.timeEnabled?k`<label class="check">${z(e.timeEnabled,()=>this._patch({timeEnabled:!e.timeEnabled}),this.t("fixed_time"))} ${this.t("fixed_time")}</label>`:w}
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
                  ${S(L,16)}
                </button>
              </span>`)}
          </div>`:w}
      ${bt(this.hass)?k`<div class="hint">${this.t("schedule_time_server",{zone:bt(this.hass)})}</div>`:w}
      <div class="segmented" role="group" aria-label=${this.t("days")}>
        ${s.map((t,s)=>k`<button class=${e.days.includes(s)?"on":""} aria-pressed=${e.days.includes(s)?"true":"false"} @click=${()=>this._toggleDay(s)}>${t}</button>`)}
      </div>
      ${e.triggers.length&&e.days.length<7?k`<div class="hint">${this.t("days_condition_hint")}</div>`:w}
      ${e.triggers.map((t,s)=>((t,e,s,i,a)=>{const o=t.t(`trigger_kind_${e.kind}`);if("away"===e.kind)return Kt(t,o,s,i,e.off,k`${Ut(t.t("field_after_minutes"),Pt(e.minutes,t=>a({...e,minutes:t})))}
        <div class="hint">${t.t("trigger_away_hint")}</div>`,()=>a(null));const n=`${t.uid}-tstate-${s}`;return Kt(t,o,s,i,e.off,k`${Ut(t.t("field_entity"),Wt(t,"all",e.entity,t=>a({...e,entity:t})))}
      ${Ut(t.t("field_to"),k`<input type="text" list=${n} autocomplete="off" .value=${e.to} @change=${t=>a({...e,to:t.target.value.trim()})} />`)}
      ${Ht(t,n,e.entity)}
      ${Ut(t.t("field_for_minutes"),Pt(e.minutes,t=>a({...e,minutes:t})))}`,()=>a(null))})(n,t,s,vt(t),t=>this._patch({triggers:t?e.triggers.map((e,i)=>i===s?t:e):e.triggers.filter((t,e)=>e!==s)})))}
      ${this._renderMoreInHa(this.t("more_triggers"),e,o)}
      ${e.timeEnabled||e.triggers.length?w:k`<div class="message">${this.t("no_trigger")}</div>`}
      ${Gt(e)?k`<div class="message">${this.t("away_custom_presence")}</div>`:w}
      ${o?k`<div class="hint">${this._summary(e)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:j(w,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],e.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==e.mode||o?w:k`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${T(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==e.mode||o?w:k`<button class="btn outline" ?disabled=${this._zones.length>=J} @click=${this._addZone}>${S(E,18)} ${this.t("add_zone")}</button>`}
      ${$t(S(ft,18),this.t("passes"),e.repeats,t=>this._patch({repeats:t}))}
      ${it(e)&&!o?k`<div class="hint">${this.t("passes_all_rooms")}</div>`:w}
      ${i&&a.length?j(S(N,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],e.suction,t=>this._patch({suction:t})):w}
      ${this._renderSettings(e)}
      <div class="group">${this.t("conditions_title")}</div>
      ${j(w,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],e.presence,s=>{const i=yt(e,s,t.source?.simple);i&&this._patch(i)})}
      ${"any"!==e.presence||e.triggers.some(t=>"away"===t.kind)?this._renderPresenceBasis(e):w}
      ${"wait"===e.presence?k`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,e.waitHours])].sort((t,e)=>t-e).map(t=>k`<option value=${t} ?selected=${e.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:w}
      ${this.device?.entities.sensor?.cleaning_history?k`<label class="check">${z(e.notToday,()=>this._patch({notToday:!e.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:w}
      ${e.conditions.map((t,s)=>((t,e,s,i,a)=>{const o=t.t(`cond_kind_${e.kind}`),n=()=>a(null);switch(e.kind){case"state":{const r=`${t.uid}-cstate-${s}`;return Kt(t,o,s,i,e.off,k`${Ut(t.t("field_entity"),Wt(t,"all",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            <select
              aria-label=${t.t("field_operator")}
              .value=${e.not?"ne":"eq"}
              @change=${t=>a({...e,not:"ne"===t.target.value})}
            >
              <option value="eq">=</option>
              <option value="ne">≠</option>
            </select>
            ${Ut(t.t("field_state"),k`<input type="text" list=${r} autocomplete="off" .value=${e.state} @change=${t=>a({...e,state:t.target.value.trim()})} />`)}
          </div>
          ${Ht(t,r,e.entity)}`,n)}case"numeric":return Kt(t,o,s,i,e.off,k`${Ut(t.t("field_entity"),Wt(t,"numeric",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            ${Ut(t.t("field_above"),Vt(e.above,t=>a({...e,above:t})))}
            ${Ut(t.t("field_below"),Vt(e.below,t=>a({...e,below:t})))}
          </div>`,n);case"time":return Kt(t,o,s,i,e.off,k`<div class="inline">
          ${Ut(t.t("field_after"),Zt(e.after,t=>a({...e,after:t})))}
          ${Ut(t.t("field_before"),Zt(e.before,t=>a({...e,before:t})))}
        </div>`,n);case"workday":case"calendar":{const r=e.kind,l=!At(t.hass,Bt[r]).length;return Kt(t,o,s,i,e.off,k`${Ut(t.t("field_entity"),Wt(t,r,e.entity,t=>a({...e,entity:t})))}
          ${l?k`<div class="hint">${t.t("workday"===r?"no_workday_sensor":"no_calendar")}</div>`:w}`,n)}}})(n,t,s,gt(t),t=>this._patch({conditions:t?e.conditions.map((e,i)=>i===s?t:e):e.conditions.filter((t,e)=>e!==s)})))}
      ${this._renderMoreInHa(this.t("more_conditions"),e,o)}
      <div class="hint">${this.t("more_in_ha_hint")}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._canSave(e,o)} @click=${()=>this._save()}>
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?k`<div class="actions">
            <button class="btn" @click=${()=>ht(t.source.id)}>${S(pt,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${S(O,18)} ${this.t("delete")}</button>
          </div>`:w}
    `;var r}render(){return k`<div class="block" ?hidden=${this._robotEditing}>
        ${this._draft?this._renderEditor(this._draft):this._renderList()}
        ${this._message?.text?k`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:w}
      </div>
      ${this._draft?w:k`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${t=>this._robotEditing=t.detail.editing}
          ></dc-robot-schedules>`}`}};Jt.styles=[t,e`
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
    `],s([i()],Jt.prototype,"_items",void 0),s([i()],Jt.prototype,"_draft",void 0),s([i()],Jt.prototype,"_zones",void 0),s([i()],Jt.prototype,"_rooms",void 0),s([i()],Jt.prototype,"_robotEditing",void 0),s([i()],Jt.prototype,"_listOpen",void 0),s([xt("dc-robot-schedules")],Jt.prototype,"_robot",void 0),s([kt({type:Boolean,attribute:"console"})],Jt.prototype,"consoleLook",void 0),s([i()],Jt.prototype,"_message",void 0),s([i()],Jt.prototype,"_busy",void 0),s([i()],Jt.prototype,"_listFailed",void 0),Jt=s([a("dc-schedules-section")],Jt);export{Jt as DcSchedulesSection};
