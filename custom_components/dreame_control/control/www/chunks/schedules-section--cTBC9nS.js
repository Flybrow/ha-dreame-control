import{s as t,i as e,_ as s,r as i,t as a,a7 as n,W as o,ao as r,T as l,ap as d,aq as c,ar as h,as as _,at as u,au as m,av as p,aw as v,ax as b,ay as g,af as f,az as $,ak as y,al as w,am as k,m as x,V as z,$ as S,q as I,y as E,J as j,a0 as T,aA as F,Z as C,aB as N,ah as O,aC as M,A as Z,B as A,a8 as L,a2 as q,aD as R,aE as W,aF as B,aG as D,aH as H,aI as U,aJ as V,aK as J,aL as G,aM as K,aN as P,aO as Q,aP as X,aQ as Y,aR as tt,aS as et,aT as st,aU as it,S as at,l as nt,aV as ot,aW as rt,aX as lt,a as dt,aY as ct,aZ as ht,a_ as _t,a1 as ut,a$ as mt,b0 as pt,n as vt,b1 as bt,b2 as gt,b3 as ft,b4 as $t,b5 as yt,b6 as wt,b7 as kt,b8 as xt,b9 as zt,e as St,b as It}from"../dreame-control.js";import{b as Et,t as jt,m as Tt,i as Ft}from"./automation-build-BcKacRVV.js";let Ct=class extends n{constructor(){super(...arguments),this._mode="all",this._rooms=o,this._changed=!1,this._pending=new Map,this._listOpen=!1}connectedCallback(){super.connectedCallback(),this._listOpen=!1}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._timer)}_expect(t,e){this._pending.set(t,{task:e,until:Date.now()+r}),this.requestUpdate(),window.clearTimeout(this._timer),this._timer=window.setTimeout(()=>this.requestUpdate(),r+50)}_tasks(){const t=l(this.vacuum);return t&&d(t,this._pending,Date.now())}_selection(){return void 0!==this._roomsFloor&&this._roomsFloor===this.model?.floorId?this._rooms:o}get editing(){return!!this._draft}isDirty(){return!!this._draft&&this._changed}_locked(t){return!!t?.rooms.length&&!!this.model&&t.mapId!==this.model.floorId}mapState(){return!this._draft||"rooms"!==this._mode||this._locked(this._draft)?c:{shapes:[],selected:this._selection(),hideRestrictions:!1}}onMapTap(t){if(!this._draft||"rooms"!==this._mode||!t.room||this._locked(this._draft))return;const e=new Set(this._selection());e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._roomsFloor=this.model?.floorId,this._changed=!0}_notify(){this.dispatchEvent(new CustomEvent("robot-editing",{detail:{editing:this.editing}}))}_edit(t){this._message=void 0,this._draft=t?{...t,days:[...t.days],rooms:[...t.rooms]}:h(u(this.entity("select","suction_level")?.state),_(this.entity("select","water_volume")?.state??this.vacuum?.attributes.water_volume)),this._mode=this._draft.rooms.length?"rooms":"all",this._rooms=new Set(this._draft.rooms),this._roomsFloor=this._draft.rooms.length?this._draft.mapId:this.model?.floorId,this._changed=!1,this._notify()}_close(){this._draft=void 0,this._rooms=o,this._changed=!1,this._notify()}_patch(t){this._draft&&(this._draft={...this._draft,...t},this._changed=!0)}async _save(){const t=this._draft;if(!t||!this.hass||!this.device)return;const e=this._locked(t),s={...t,rooms:e?t.rooms:"rooms"===this._mode?[...this._selection()]:[],mapId:e?t.mapId:"rooms"===this._mode?this.model?.floorId??t.mapId:0};let i;await this._act(async()=>{i=(await m(this.hass,this.device,s))?.id},this.t("robot_schedule_saved"))&&(i&&this._expect(i,{...s,id:i,invalid:!1}),this._close())}async _toggle(t){t.id&&await this._act(()=>p(this.hass,this.device,t.id,!t.enabled))&&this._expect(t.id,{...t,enabled:!t.enabled})}async _delete(t){t.id&&confirm(this.t("delete_schedule_confirm"))&&await this._act(()=>v(this.hass,this.device,t.id),this.t("robot_schedule_deleted"))&&(this._expect(t.id,null),this._close())}_suctionLabel(t){const e=b[t],s=this.entity("select","suction_level");return e?s?this.format(s,e):e:`#${t}`}_waterSelect(){const t=this.entity("select","water_volume"),e=Array.isArray(t?.attributes.options)?t.attributes.options:[];if(t&&!t.attributes.restored)return g.every(t=>e.includes(t))||!f(t)?t:void 0}_summary(t){const e=$(this.hass),s=t.once?this.t("once"):7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=this._locked(t),a=t.rooms.length?t.rooms.map(t=>(i?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):this.t("mode_all");return[s,a,this._suctionLabel(t.suction),i?this.t("robot_schedule_other_map"):"",t.invalid?this.t("robot_schedule_invalid"):"",t.enabled||y(this.hass)?"":this.t("robot_schedule_off")].filter(Boolean).join(" · ")}_renderList(t){const e=y(this.hass),s=this._listOpen;return x`
      ${w(this.t("robot_schedules"),t.length,this.t("robot_schedules_desc"),s,"dc-robot-schedules-list",()=>this._listOpen=!s)}
      ${k(s,"dc-robot-schedules-list",this._renderTasks(t,e))}
    `}_renderTasks(t,e){return x`
      ${t.length?x`<div class="list">
            ${t.map(t=>x`<div class="item">
                ${e?S(t.enabled,()=>!this._busy&&this._toggle(t),`${t.time} · ${this._summary(t)}`):z}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${e?x`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.time})} @click=${()=>this._edit(t)}>
                      ${I(E)}
                    </button>`:z}
              </div>`)}
          </div>`:x`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${e?x`<button class="btn outline" @click=${()=>this._edit()}>${I(j,18)} ${this.t("new_robot_schedule")}</button>`:z}
    `}_renderEditor(t){const e=$(this.hass),s=this._locked(t),i=this.entity("select","suction_level"),a=this._waterSelect(),n=this.vacuum?.attributes.timezone;return x`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${t=>this._patch({time:t.target.value})} />
      ${"string"==typeof n&&n&&n!==this.hass?.config?.time_zone?x`<div class="hint">${this.t("robot_time_zone",{zone:n})}</div>`:z}
      ${T(z,this.t("repeat"),[{value:!1,label:this.t("weekly")},{value:!0,label:this.t("once")}],t.once,t=>this._patch({once:t}))}
      ${t.invalid?x`<div class="message">${this.t("robot_schedule_invalid")}</div>`:z}
      ${t.once?z:F(e,t.days,this.t("weekly"),t=>this._patch({days:t}))}
      ${s?x`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:x`${T(z,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")}],this._mode,t=>{this._mode=t,this._changed=!0})}
          ${"rooms"===this._mode?x`<div class="hint">${this._selection().size?this.t("rooms_selected",{count:this._selection().size}):this.t("select_rooms")}</div>
                ${C(this.model?.rooms??[],this._selection(),this.t("mode_rooms"),t=>this.onMapTap(t))}`:z}`}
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
      ${t.id?x`<div class="actions">
            <button class="btn danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${I(Z,18)} ${this.t("delete")}</button>
          </div>`:z}
    `}render(){const t=this._tasks();return t||this._draft?x`<div class="block">
      ${this._draft?x`<h3 class="block-title">${this.t(this._draft.id?"edit_robot_schedule":"new_robot_schedule")}</h3>
            ${this._renderEditor(this._draft)}`:this._renderList(t??[])}
      ${A(this._message)}
    </div>`:z}};Ct.styles=[t,e`
      :host {
        display: contents;
      }
    `],s([i()],Ct.prototype,"_draft",void 0),s([i()],Ct.prototype,"_mode",void 0),s([i()],Ct.prototype,"_rooms",void 0),s([i()],Ct.prototype,"_listOpen",void 0),Ct=s([a("dc-robot-schedules")],Ct);const Nt=(t,e,s)=>{const i=L(s).map(t=>t.name),a=new Set(i.map(q)),n=e.namedZones.filter(t=>!a.has(q(t))),o=new Set(e.namedZones.map(q)),r=e.namedZones.length>=R;return x`<div class="hint">${t.t("select_named_zones")}</div>
    <div class="actions" role="group" aria-label=${t.t("mode_named_zones")}>
      ${[...i,...n].map(s=>{const i=o.has(q(s));return x`<button class="btn ${i?"primary":"outline"}" aria-pressed=${i?"true":"false"} ?disabled=${!i&&r} @click=${()=>(s=>t.patch({namedZones:o.has(q(s))?e.namedZones.filter(t=>q(t)!==q(s)):[...e.namedZones,s]}))(s)}>${s}</button>`})}
    </div>
    ${n.map(e=>x`<div class="message">${t.t("named_zone_missing",{zone:e})}</div>`)}`},Ot=t=>null==t?[]:Array.isArray(t)?t:[t],Mt=t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)?t.slice(0,5):String(t),Zt=t=>{if(null!=t){if("number"==typeof t)return Math.round(t/60);if("string"==typeof t){const e=t.trim().startsWith("-")?-1:1,s=t.trim().replace(/^[-+]/,"").split(":").map(Number);if(s.some(t=>!Number.isFinite(t)))return;const[i=0,a=0,n=0]=s;return e*Math.round(60*i+a+n/60)}if("object"==typeof t){const e=t;return Math.round(1440*Number(e.days??0)+60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60)}}},At=(t,e)=>Ot(e).map(e=>t.name(String(e))).join(", "),Lt=(t,e,s)=>Ot(s).map(s=>t.state(String(Ot(e)[0]??""),String(s))).join(" / "),qt=(t,e,s)=>{const i=Zt(s.for);return i?t.t("desc_for",{text:e,duration:t.t("minutes_short",{count:i})}):e},Rt=(t,e)=>Ot(e).map(e=>t.dayNames[J.indexOf(String(e))]??String(e)).join(", "),Wt=(t,e,s)=>{const i=Ot(s.target?.entity_id);return i.length?`${e} (${At(t,i)})`:e},Bt=(t,e)=>t.t("sunset"===e?"desc_sunset":"desc_sunrise");function Dt(t,e){const s=t?.trigger??t?.platform;switch(s){case"time":{const s=e.t("desc_at",{times:Ot(t.at).map(Mt).join(", ")});return t.weekday?`${s} (${Rt(e,t.weekday)})`:s}case"state":return qt(e,null!=t.to?e.t("desc_trigger_state",{entity:At(e,t.entity_id),state:Lt(e,t.entity_id,t.to)}):e.t("desc_trigger_changes",{entity:At(e,t.entity_id)}),t);case"numeric_state":{const s=At(e,t.entity_id),i=null!=t.above&&null!=t.below?e.t("desc_trigger_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_trigger_above",{entity:s,value:t.above}):e.t("desc_trigger_below",{entity:s,value:t.below});return qt(e,i,t)}case"template":return qt(e,null!==V(t.value_template)?e.t("desc_trigger_away"):e.t("desc_trigger_template"),t);case"sun":{const s=Zt(t.offset),i=e.t("desc_trigger_sun",{event:Bt(e,t.event)});return s?`${i} (${s<0?"-":"+"}${e.t("minutes_short",{count:Math.abs(s)})})`:i}case"zone":return e.t("leave"===t.event?"desc_trigger_zone_leave":"desc_trigger_zone_enter",{entity:At(e,t.entity_id),zone:e.name(String(t.zone))});case"homeassistant":return e.t("shutdown"===t.event?"desc_trigger_ha_stop":"desc_trigger_ha_start");default:return e.t("desc_trigger_other",{type:Wt(e,String(s??"?"),t??{})})}}function Ht(t,e){if("string"==typeof t)return e.t("desc_cond_template");const s=String(t?.alias??"");if(/^dc:if:workday:/.test(s))return e.t("desc_cond_workday",{entity:e.name(String(t.entity_id))});if(/^dc:if:calendar:/.test(s))return e.t("desc_cond_calendar",{entity:e.name(String(t.entity_id))});if("dc:not_today"===s)return e.t("cond_not_today");if("dc:map"===s)return e.t("desc_cond_map");switch(t?.condition){case"state":{const s=At(e,t.entity_id);return qt(e,e.t("desc_cond_state",{entity:s,state:Lt(e,t.entity_id,t.state)}),t)}case"numeric_state":{const s=At(e,t.entity_id);return null!=t.above&&null!=t.below?e.t("desc_cond_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_cond_above",{entity:s,value:t.above}):e.t("desc_cond_below",{entity:s,value:t.below})}case"time":{const s=[];return null==t.after&&null==t.before||s.push(null!=t.after&&null!=t.before?e.t("desc_cond_time_between",{after:Mt(t.after),before:Mt(t.before)}):null!=t.after?e.t("desc_cond_time_after",{time:Mt(t.after)}):e.t("desc_cond_time_before",{time:Mt(t.before)})),null!=t.weekday&&s.push(Rt(e,t.weekday)),s.join(", ")||e.t("desc_cond_other",{type:"time"})}case"sun":{const s=[];return t.after&&s.push(e.t("desc_cond_sun_after",{event:Bt(e,t.after)})),t.before&&s.push(e.t("desc_cond_sun_before",{event:Bt(e,t.before)})),s.join(", ")||e.t("desc_cond_other",{type:"sun"})}case"zone":return e.t("desc_cond_zone",{entity:At(e,t.entity_id),zone:e.name(String(t.zone))});case"template":return null!==V(t.value_template)?e.t("cond_away"):e.t("desc_cond_template");case"not":{const s=Ot(t.conditions);return 1===s.length&&"state"===s[0]?.condition&&null!=s[0].entity_id?e.t("desc_cond_state_not",{entity:At(e,s[0].entity_id),state:Lt(e,s[0].entity_id,s[0].state)}):e.t("desc_cond_not",{text:s.map(t=>Ht(t,e)).join(` ${e.t("desc_or")} `)})}case"or":return`(${Ot(t.conditions).map(t=>Ht(t,e)).join(` ${e.t("desc_or")} `)})`;case"and":return`(${Ot(t.conditions).map(t=>Ht(t,e)).join(` ${e.t("desc_and")} `)})`;default:return e.t("desc_cond_other",{type:Wt(e,String(t?.condition??"?"),t??{})})}}function Ut(t,e){if(!t)return"";const s=t=>t&&!1!==t.enabled,i=Ot(t.triggers??t.trigger).filter(s),a=Ot(t.conditions??t.condition).filter(s),n=[];return i.length&&n.push(e.t("desc_triggers",{list:i.map(t=>Dt(t,e)).join(` ${e.t("desc_or")} `)})),a.length&&n.push(e.t("desc_conditions",{list:a.map(t=>Ht(t,e)).join(` ${e.t("desc_and")} `)})),n.join(" · ")}const Vt=(t,e)=>String(t.states[e]?.attributes.friendly_name??e),Jt=(t,e)=>Object.values(t.states).filter(e).map(e=>({id:e.entity_id,name:Vt(t,e.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name)),Gt={all:"light.…",numeric:"sensor.…",calendar:"calendar.…",workday:"binary_sensor.…"},Kt={all:()=>!0,numeric:t=>null!=t.attributes.unit_of_measurement||""!==t.state&&Number.isFinite(Number(t.state)),calendar:t=>t.entity_id.startsWith("calendar."),workday:t=>t.entity_id.startsWith("binary_sensor.")&&Array.isArray(t.attributes.workdays)},Pt=(t,e,s)=>x`<datalist id=${e}>
    ${((t,e)=>{const s=t.states[e],i=e.split(".")[0],a=Array.isArray(s?.attributes.options)?s.attributes.options.filter(t=>"string"==typeof t):[];return[...new Set([...a,...{binary_sensor:["on","off"],switch:["on","off"],light:["on","off"],input_boolean:["on","off"],fan:["on","off"],person:["home","not_home"],device_tracker:["home","not_home"],alarm_control_panel:["disarmed","armed_home","armed_away","armed_night","armed_vacation","triggered"],cover:["open","closed"],lock:["locked","unlocked"],media_player:["playing","paused","idle","off"],vacuum:["docked","cleaning","returning","idle","paused","error"],calendar:["on","off"]}[i]??[],...s?[s.state]:[]])].filter(t=>t&&"unavailable"!==t&&"unknown"!==t)})(t.hass,s).map(e=>x`<option value=${e}>${t.hass.states[s]?t.format(t.hass.states[s],e):e}</option>`)}
  </datalist>`,Qt=(t,e)=>x`<label class="field"><span>${t}</span>${e}</label>`,Xt=(t,e,s,i)=>x`<input
    type="text"
    list="${t.uid}-${e}"
    autocomplete="off"
    spellcheck="false"
    placeholder=${Gt[e]??"light.…"}
    .value=${s}
    @change=${t=>i(t.target.value.trim())}
  />`,Yt=(t,e,s)=>x`<input
    type="number"
    step="any"
    min=${s??z}
    .value=${null===t?"":String(t)}
    @change=${t=>{const s=t.target.value.trim();e(""!==s&&Number.isFinite(Number(s))?Number(s):null)}}
  />`,te=(t,e)=>Yt(t,t=>e(null===t?0:Math.max(0,Math.round(t))),0),ee=(t,e)=>x`<input type="time" .value=${t} @change=${t=>e(t.target.value)} />`,se=(t,e,s,i,a,n,o)=>x`<div class="extra ${i?"":"invalid"}" role="group" aria-label=${e}>
    <div class="extra-head">
      <span>${e}</span>
      <button class="icon-button" title=${t.t("delete")} aria-label=${t.t("label_value",{label:t.t("delete"),value:`${e} ${s+1}`})} @click=${o}>
        ${I(U,18)}
      </button>
    </div>
    ${a?x`<div class="hint">${t.t("extra_off")}</div>`:z}
    <div class="extra-body">${n}</div>
    ${i?z:x`<div class="hint warn">${t.t("extra_incomplete")}</div>`}
  </div>`,ie=t=>[...t?.rooms??[]].filter(t=>!t.hidden).sort((t,e)=>t.order-e.order||t.id-e.id).map(t=>t.id),ae=t=>{const e=t.hass;return{t:t.t,name:t=>String(e?.states[t]?.attributes.friendly_name??t),state:(s,i)=>e?.states[s]?t.format(e.states[s],i):i,dayNames:$(e)}},ne=(t,e)=>{const s=ae(t);return[...e.timeEnabled&&e.extraTimes.length?[t.t("desc_at",{times:e.extraTimes.join(", ")})]:[],...Q(e.triggers,e.presenceEntities??[]).filter(t=>!1!==t.enabled).map(t=>Dt(t,s)),...X(e.conditions).filter(t=>!1!==t.enabled).map(t=>Ht(t,s))]};function oe(t,e){const{t:s,model:i}=t,a=$(t.hass),n=7===e.days.length?s("every_day"):e.days.map(t=>a[t]).join(", "),o=G(e.mapId,i,t.floors),r=K(e)&&null!=o&&!!i&&o!==i.floorId,l=r?s("schedule_other_map"):"",d="rooms"===e.mode?e.rooms.map(t=>(r?void 0:i?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):"zone"===e.mode?s("zones_count",{count:e.zones.length}):"named"===e.mode?e.namedZones.join(", "):s("mode_all"),c=Object.keys(e.settings).length+(e.suction?1:0),h=!r&&P(e)&&i?ie(i):void 0;return[n,d,[!!h&&(h.length!==e.rooms.length||h.some(t=>!e.rooms.includes(t)))?s("schedule_rooms_outdated"):"",e.repeats>1?s("passes_count",{count:e.repeats}):"",c?s("settings_count",{count:c}):"","skip"===e.presence?s("cond_away"):"wait"===e.presence?s("cond_wait"):"",e.notToday?s("cond_not_today"):"",l,...ne(t,e)].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}function re(t,e){const s=e?Ut({triggers:e.triggers,conditions:e.conditions},ae(t)):"";return s?t.t("added_in_ha",{list:s}):""}const le=t=>null===t.presenceEntities&&t.triggers.some(t=>"away"===t.kind),de=t=>({hass:t.hass,t:t.t,format:t.format,uid:"dc-sched"}),ce=(t,e,s)=>{const i=ae(t);return(e??[]).map(e=>x`<div class="hint foreign">${t.t("added_in_ha",{list:s(e,i)})}${!1===e.enabled?` · ${t.t("extra_off")}`:""}</div>`)};function he(t,e,s){const{t:i,patch:a}=t,n=de(t),o=Y(t.hass);return x`
    ${(t=>Object.entries(Kt).map(([e,s])=>x`<datalist id="${t.uid}-${e}">${Jt(t.hass,s).map(t=>x`<option value=${t.id}>${t.name}</option>`)}</datalist>`))(n)}
    <input type="text" placeholder=${i("schedule_name")} aria-label=${i("schedule_name")} .value=${e.name} @input=${t=>a({name:t.target.value})} />
    <div class="group">${i("triggers_title")}</div>
    ${e.triggers.length||!e.timeEnabled?x`<label class="check">${S(e.timeEnabled,()=>a({timeEnabled:!e.timeEnabled}),i("fixed_time"))} ${i("fixed_time")}</label>`:z}
    ${e.timeEnabled?x`<div class="actions times">
          <input type="time" aria-label=${i("schedule_time")} .value=${e.time} @change=${t=>a({time:t.target.value})} />
          ${e.extraTimes.map((t,s)=>x`<span class="extra-time">
              <input
                type="time"
                aria-label=${i("schedule_time")}
                .value=${t}
                @change=${t=>a({extraTimes:e.extraTimes.map((e,i)=>i===s?t.target.value:e)})}
              />
              <button
                class="icon-button"
                title=${i("delete")}
                aria-label=${i("label_value",{label:i("delete"),value:t})}
                @click=${()=>a({extraTimes:e.extraTimes.filter((t,e)=>e!==s)})}
              >
                ${I(U,16)}
              </button>
            </span>`)}
        </div>`:z}
    ${o?x`<div class="hint">${i("schedule_time_server",{zone:o})}</div>`:z}
    ${F($(t.hass),e.days,i("days"),t=>a({days:t}))}
    ${e.triggers.length&&e.days.length<7?x`<div class="hint">${i("days_condition_hint")}</div>`:z}
    ${e.triggers.map((t,s)=>((t,e,s,i,a)=>{const n=t.t(`trigger_kind_${e.kind}`);if("away"===e.kind)return se(t,n,s,i,e.off,x`${Qt(t.t("field_after_minutes"),te(e.minutes,t=>a({...e,minutes:t})))}
        <div class="hint">${t.t("trigger_away_hint")}</div>`,()=>a(null));const o=`${t.uid}-tstate-${s}`;return se(t,n,s,i,e.off,x`${Qt(t.t("field_entity"),Xt(t,"all",e.entity,t=>a({...e,entity:t})))}
      ${Qt(t.t("field_to"),x`<input type="text" list=${o} autocomplete="off" .value=${e.to} @change=${t=>a({...e,to:t.target.value.trim()})} />`)}
      ${Pt(t,o,e.entity)}
      ${Qt(t.t("field_for_minutes"),te(e.minutes,t=>a({...e,minutes:t})))}`,()=>a(null))})(n,t,s,tt(t),t=>a({triggers:t?e.triggers.map((e,i)=>i===s?t:e):e.triggers.filter((t,e)=>e!==s)})))}
    ${ce(t,s?.triggers,Dt)}
    ${e.timeEnabled||e.triggers.length?z:x`<div class="message">${i("no_trigger")}</div>`}
    ${le(e)?x`<div class="message">${i("away_custom_presence")}</div>`:z}
  `}function _e(t,e,s,i){const{t:a,patch:n}=t,o=de(t);return x`
    <div class="group">${a("conditions_title")}</div>
    ${T(z,a("presence"),[{value:"any",label:a("presence_any")},{value:"skip",label:a("presence_skip")},{value:"wait",label:a("presence_wait")}],e.presence,t=>{const s=st(e,t,i);s&&n(s)})}
    ${"any"!==e.presence||e.triggers.some(t=>"away"===t.kind)?((t,e)=>{const s=t.hass,i=e.presenceEntities;if(null===i)return x`<div class="presence">
      <div class="hint">${t.t("presence_custom")}</div>
      <button class="btn" @click=${()=>t.patch({presenceEntities:[]})}>${t.t("presence_reset")}</button>
    </div>`;const a=D(s,i),n=H(s).filter(t=>!i.includes(t.id)),o=t=>String(s.states[t]?.attributes.friendly_name??t);return x`<div class="presence">
    <div class="hint">${t.t(i.length?"presence_basis_entities":"presence_basis_zone")}</div>
    <div class="hint now">${a.length?t.t("presence_now_present",{names:a.join(", ")}):t.t("presence_now_empty")}</div>
    ${i.length?x`<div class="chips">
          ${i.map(e=>x`<span class="chip">
              ${o(e)}
              <button
                class="icon-button"
                title=${t.t("delete")}
                aria-label=${t.t("label_value",{label:t.t("delete"),value:o(e)})}
                @click=${()=>t.patch({presenceEntities:i.filter(t=>t!==e)})}
              >
                ${I(U,16)}
              </button>
            </span>`)}
        </div>`:z}
    ${n.length?x`<select
          aria-label=${t.t("presence_add")}
          @change=${e=>{const s=e.target;s.value&&t.patch({presenceEntities:[...i,s.value]}),s.value=""}}
        >
          <option value="" selected>${t.t(i.length?"presence_add":"presence_choose")}</option>
          ${n.map(t=>x`<option value=${t.id}>${t.name} (${t.id})</option>`)}
        </select>`:z}
  </div>`})(t,e):z}
    ${"wait"===e.presence?x`<label class="check">
          ${a("wait_up_to")}
          <select @change=${t=>n({waitHours:Number(t.target.value)})}>
            ${[...new Set([1,2,3,4,6,8,12,e.waitHours])].sort((t,e)=>t-e).map(t=>x`<option value=${t} ?selected=${e.waitHours===t}>${a("hours_short",{count:t})}</option>`)}
          </select>
        </label>`:z}
    ${t.device?.entities.sensor?.cleaning_history?x`<label class="check">${S(e.notToday,()=>n({notToday:!e.notToday}),a("not_today"))} ${a("not_today")}</label>`:z}
    ${e.conditions.map((t,s)=>((t,e,s,i,a)=>{const n=t.t(`cond_kind_${e.kind}`),o=()=>a(null);switch(e.kind){case"state":{const r=`${t.uid}-cstate-${s}`;return se(t,n,s,i,e.off,x`${Qt(t.t("field_entity"),Xt(t,"all",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            <select
              aria-label=${t.t("field_operator")}
              .value=${e.not?"ne":"eq"}
              @change=${t=>a({...e,not:"ne"===t.target.value})}
            >
              <option value="eq">=</option>
              <option value="ne">≠</option>
            </select>
            ${Qt(t.t("field_state"),x`<input type="text" list=${r} autocomplete="off" .value=${e.state} @change=${t=>a({...e,state:t.target.value.trim()})} />`)}
          </div>
          ${Pt(t,r,e.entity)}`,o)}case"numeric":return se(t,n,s,i,e.off,x`${Qt(t.t("field_entity"),Xt(t,"numeric",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            ${Qt(t.t("field_above"),Yt(e.above,t=>a({...e,above:t})))}
            ${Qt(t.t("field_below"),Yt(e.below,t=>a({...e,below:t})))}
          </div>`,o);case"time":return se(t,n,s,i,e.off,x`<div class="inline">
          ${Qt(t.t("field_after"),ee(e.after,t=>a({...e,after:t})))}
          ${Qt(t.t("field_before"),ee(e.before,t=>a({...e,before:t})))}
        </div>`,o);case"workday":case"calendar":{const r=e.kind,l=!Jt(t.hass,Kt[r]).length;return se(t,n,s,i,e.off,x`${Qt(t.t("field_entity"),Xt(t,r,e.entity,t=>a({...e,entity:t})))}
          ${l?x`<div class="hint">${t.t("workday"===r?"no_workday_sensor":"no_calendar")}</div>`:z}`,o)}}})(o,t,s,et(t),t=>n({conditions:t?e.conditions.map((e,i)=>i===s?t:e):e.conditions.filter((t,e)=>e!==s)})))}
    ${ce(t,s?.conditions,Ht)}
  `}const ue=[t,e`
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
  `],me=[],pe=t=>5===t.length?`${t}:00`:t;let ve=class extends n{constructor(){super(...arguments),this._zones=me,this._rooms=o,this._settingsOpen=!1,this._robotEditing=!1,this._listOpen=!1,this._onSchedulesChanged=()=>{this.hass&&this.device&&this._reload()},this.consoleLook=!1,this._changed=!1,this._listFailed=!1,this._reloadSeq=0}connectedCallback(){super.connectedCallback(),this._listOpen=!1,this._loadedFor=void 0,this.requestUpdate(),window.addEventListener(it,this._onSchedulesChanged)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(it,this._onSchedulesChanged)}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._itemsFor!==this.device.entry_id&&(this._items=void 0),this._loadedFor=this._itemsFor=this.device.entry_id,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=o,this._zones=me),this._mapId=e)}isDirty(){return!!this._draft&&this._changed||this._robotEditing&&!!this._robot?.isDirty()}_enabled(t){const e=this.hass?.states[t.entityId];return e?"on"===e.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const e=await at(this.hass,this.device);t===this._reloadSeq&&(this._items=e,this._listFailed=!1)}catch(e){if(t!==this._reloadSeq)return;this._items=[],this._listFailed=!0,this._message={text:this.t("error_prefix",{error:nt(e,this.hass)}),error:!0}}}get _floors(){return ot(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const e=t?G(t.mapId,this.model,this._floors):null;return!!t&&K(t)&&null!=e&&void 0!==this.model?.floorId&&e!==this.model.floorId}mapState(){if(this._robotEditing&&this._robot)return this._robot.mapState();if(this._locked(this._draft?.schedule))return{shapes:me,selected:o,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:me,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:o,hideRestrictions:!1}:{shapes:me,selected:o,hideRestrictions:!1}}onMapTap(t){if(this._robotEditing)return void this._robot?.onMapTap(t);if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(e=>e.id===t.id?t:e),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(e=>e.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const e=t?.simple??t?.editable?.schedule,s=e?{...e,name:this._editableName(e),days:[...e.days],extraTimes:[...e.extraTimes],triggers:e.triggers.map(t=>({...t})),conditions:e.conditions.map(t=>({...t}))}:rt();this._draft={schedule:s,source:t,id:t?.id??lt(),foreign:t?.editable?.foreign},this._settingsOpen=Object.keys(s.settings).length>0,this._changed=!1,this._rooms=new Set(s.rooms),this._zones=s.zones.map(t=>({id:dt(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_defaultWhen(t){return t.timeEnabled?t.time:`· ${this.t(`trigger_kind_${t.triggers[0]?.kind??"time"}`)}`}_editableName(t){const e=[ct(this.device,this.t("robot_name")),this.t("robot_name")];return ht(t,e)?e.some(e=>t.name===_t(e,this._defaultWhen(t)))?"":t.name:""}_allRooms(){return ie(this.model)}_close(){this._draft=void 0,this._changed=!1,this._zones=me,this._rooms=o}_editorCtx(){return{hass:this.hass,device:this.device,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),entity:(t,e)=>this.entity(t,e),patch:t=>this._patch(t)}}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_addZone(){if(!this.mapView||this._zones.length>=R)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,ut(t+s,e-s,mt,"zone")],this._changed=!0}async _save(t=!1){const e=this._draft,s=this.device&&pt(this.device);if(!(e&&this.hass&&this.device&&s))return;const i=this._locked(e.schedule)?{...e.schedule,mapId:G(e.schedule.mapId,this.model,this._floors)}:{...e.schedule,rooms:"rooms"===e.schedule.mode?[...this._rooms]:P(e.schedule)?this._allRooms():[],zones:"zone"===e.schedule.mode?this._zones.map(vt):[],namedZones:"named"===e.schedule.mode?e.schedule.namedZones:[],mapId:K(e.schedule)?this.model?.floorId??e.schedule.mapId:null},a=e.id,n=[i.time,...i.extraTimes].sort();i.time=n[0],i.extraTimes=n.slice(1);const o=Et(i,jt(this.device,s),a,_t(ct(this.device,this.t("robot_name")),this._defaultWhen(i))),r=Tt(e.source?.config,o,null===i.presenceEntities);let l;if(await this._act(async()=>{l=await bt(this.hass,r,()=>this.hass)},this.t("saved_automation"))){if(gt(),this._close(),t&&"string"==typeof r.id&&(!l||l===ft))return void $t(r.id);if(await this._reload(),l){const t=l===ft?this.t("automation_not_found_yet"):l;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),gt(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const e=await this._act(()=>yt(this.hass,t.id));return e&&gt(),await this._reload(),e}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const e=t.simple??t.editable?.schedule,s=e&&K(e)?G(e.mapId,this.model,this._floors):null,i=this._selectedFloor();null==s||void 0===i||s===i?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===e?.presence?this.t("schedule_started_wait",{hours:e.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_summaryCtx(){return{hass:this.hass,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),model:this.model,floors:this._floors}}_renderItem(t){const e=t.simple??t.editable?.schedule,s=y(this.hass),i=this._summaryCtx();return x`<div class="item">
      ${S(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${e?.timeEnabled?`${e.time} · `:""}${t.name}</div>
        <div class="sub">${e?[oe(i,e),re(i,t.editable?.foreign)].filter(Boolean).join(" · "):function(t,e){const s=Ut(e.config,ae(t));return s?`${t.t("custom_short")} · ${s}`:t.t("advanced_automation")}(i,t)}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${I(wt)}</button>
      ${s?e?x`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${I(E)}</button>`:t.id?x`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>$t(t.id)}>${I(kt)}</button>`:z:z}
    </div>`}_renderList(){const t=this._items,e=this._listOpen;return x`
      ${w(this.t("ha_schedules"),this._listFailed?void 0:t?.length,this.t("ha_schedules_desc"),e,"dc-ha-schedules",()=>this._listOpen=!e)}
      ${k(e,"dc-ha-schedules",x`${void 0===t?x`<div class="hint center">…</div>`:t.length?x`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:x`<div class="hint center">${this.t("no_schedule")}</div>`}
          ${y(this.hass)?x`<button class="btn outline" @click=${()=>this._edit()}>${I(j,18)} ${this.t("new_schedule")}</button>`:x`<div class="hint">${this.t("admin_only_schedules")}</div>`}
          <div class="hint"><em>${this.t("schedules_hint_automations")}</em></div>`)}
    `}_canSave(t,e){return!this._busy&&(t.timeEnabled?(s=[t.time,...t.extraTimes]).every(Ft)&&new Set(s.map(pe)).size===s.length:t.triggers.length>0)&&t.triggers.every(tt)&&t.conditions.every(et)&&!le(t)&&t.days.length>0&&(e||"rooms"!==t.mode||this._rooms.size>0)&&(e||"zone"!==t.mode||this._zones.length>0)&&(e||"named"!==t.mode||t.namedZones.length>0)&&(e||!P(t)||this._allRooms().length>0);var s}_renderMoreInHa(t,e,s){return x`<button class="btn outline" ?disabled=${!this._canSave(e,s)} @click=${()=>this._save(!0)}>
      ${I(kt,18)} ${t}
    </button>`}_renderEditor(t){const e=t.schedule,s=this.entity("select","suction_level"),i=s?.attributes.options??[],a=this._locked(e),n=this._editorCtx();return x`
      ${he(n,e,t.foreign)}
      ${a?x`<div class="hint">${oe(this._summaryCtx(),e)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:T(z,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")},...L(this.localFloor).length||"named"===e.mode?[{value:"named",label:this.t("mode_named_zones")}]:[]],e.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==e.mode||a?z:x`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${C(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==e.mode||a?z:x`<button class="btn outline" ?disabled=${this._zones.length>=R} @click=${this._addZone}>${I(j,18)} ${this.t("add_zone")}</button>`}
      ${"named"!==e.mode||a?z:Nt(n,e,this.localFloor)}
      ${xt(I(zt,18),this.t("passes"),e.repeats,t=>this._patch({repeats:t}))}
      ${P(e)&&!a?x`<div class="hint">${this.t("passes_all_rooms")}</div>`:z}
      ${s&&i.length?T(I(N,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...i.map(t=>({value:t,label:this.format(s,t)}))],e.suction,t=>this._patch({suction:t})):z}
      ${((t,e,s)=>{const i=t.t("keep_setting"),a=(s,i)=>{const a={...e.settings};null===i?delete a[s]:a[s]=i,t.patch({settings:a})},n=[...W.map(s=>{const n=t.entity("select",s),o=e.settings[s],r=(Array.isArray(n?.attributes.options)?n.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),l="string"!=typeof o||r.includes(o)?r:[...r,o];return!n&&void 0===o||l.length<2&&void 0===o?z:T(z,n?O(n,t.device?.name):s,[{value:null,label:i},...l.map(e=>({value:e,label:n?t.format(n,e):e}))],"string"==typeof o?o:null,t=>a(s,t))}),...B.map(s=>{const n=t.entity("switch",s),o=e.settings[s];return n||void 0!==o?T(z,n?O(n,t.device?.name):s,[{value:null,label:i},{value:!0,label:n?t.format(n,"on"):"on"},{value:!1,label:n?t.format(n,"off"):"off"}],"boolean"==typeof o?o:null,t=>a(s,t)):z})].filter(t=>t!==z);return n.length?x`<details class="settings" ?open=${s}>
    <summary>${t.t("schedule_settings")}</summary>
    <div class="hint">${t.t("schedule_settings_hint")}</div>
    ${n}
  </details>`:z})(n,e,this._settingsOpen)}
      ${_e(n,e,t.foreign,t.source?.simple??t.source?.editable?.schedule)}
      ${this._renderMoreInHa(this.t("more_settings"),e,a)}
      <div class="hint">${this.t("more_in_ha_hint")}</div>
      <div class="actions">
        <button class="btn primary big" ?disabled=${!this._canSave(e,a)} @click=${()=>this._save()}>
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?x`<div class="actions">
            <button class="btn" @click=${()=>$t(t.source.id)}>${I(kt,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${I(Z,18)} ${this.t("delete")}</button>
          </div>`:z}
    `}render(){return x`<div class="block" ?hidden=${this._robotEditing}>
        ${this._draft?this._renderEditor(this._draft):this._renderList()}
        ${A(this._message)}
      </div>
      ${this._draft?z:x`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${t=>this._robotEditing=t.detail.editing}
          ></dc-robot-schedules>`}`}};ve.styles=ue,s([i()],ve.prototype,"_items",void 0),s([i()],ve.prototype,"_draft",void 0),s([i()],ve.prototype,"_zones",void 0),s([i()],ve.prototype,"_rooms",void 0),s([i()],ve.prototype,"_robotEditing",void 0),s([i()],ve.prototype,"_listOpen",void 0),s([St("dc-robot-schedules")],ve.prototype,"_robot",void 0),s([It({type:Boolean,attribute:"console"})],ve.prototype,"consoleLook",void 0),s([i()],ve.prototype,"_listFailed",void 0),ve=s([a("dc-schedules-section")],ve);export{ve as DcSchedulesSection};
