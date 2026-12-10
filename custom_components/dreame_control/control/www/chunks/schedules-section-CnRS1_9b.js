import{ac as t,s as e,i as s,_ as i,r as a,t as o,S as n,T as r,ad as l,h as d,ab as c,A as h,a8 as _,q as u,y as m,m as p,I as g,a9 as v,a2 as b,ae as f,a5 as y,af as $,B as w,ag as x,ah as k,ai as S,aj as z,Q as I,ak as E,al as N,am as j,an as T,ao as A,a as M,ap as D,aq as F,ar as L,as as q,at as C,au as O,av as R,aw as W,W as B,ax as H,K as U,n as V,ay as P,az as K,aA as Q,aB as Z,aC as G,aD as J,aE as X,aF as Y,aG as tt,aH as et,aI as st,aJ as it,aK as at,aL as ot,aM as nt,aN as rt,aO as lt,aP as dt,aQ as ct,aR as ht,aS as _t,aT as ut,e as mt,b as pt}from"../dreame-control.js";const gt=["quiet","standard","strong","turbo"],vt=["low","medium","high"],bt=t=>(t+6)%7,ft=t=>[...t.padStart(7,"0").slice(-7)].flatMap((t,e)=>"1"===t?[bt(e)]:[]).sort((t,e)=>t-e),yt=t=>[0,1,2,3,4,5,6].map(e=>t.includes(bt(e))?"1":"0").join(""),$t=t=>"string"==typeof t&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);function wt(t){const e=t?.attributes.schedule;if(!Array.isArray(e))return;const s=[];for(const t of e){const e=Number(t?.id);if(!Number.isInteger(e)||e<1||!$t(t.time))continue;const i=Array.isArray(t.options)?t.options.map(Number).filter(t=>Number.isInteger(t)&&t>0):[];s.push({id:e,enabled:!!t.enabled,invalid:!!t.invalid,time:t.time,days:t.once?[]:ft(String(t.repeats??"")),once:!!t.once,mapId:Number(t.map_id)||0,suction:Number(t.suction_level)||0,water:Number(t.water_volume)||0,rooms:i})}return xt(s)}const xt=t=>t.sort((t,e)=>t.time.localeCompare(e.time)||(t.id??0)-(e.id??0));let kt=class extends n{constructor(){super(...arguments),this._mode="all",this._rooms=r,this._busy=!1,this._changed=!1,this._pending=new Map}_expect(t,e){this._pending.set(t,{task:e,until:Date.now()+3e4}),this.requestUpdate(),setTimeout(()=>this.requestUpdate(),30050)}_tasks(){const t=wt(this.vacuum);return t&&function(t,e,s){for(const[t,i]of e)i.until<=s&&e.delete(t);if(!e.size)return t;const i=t.filter(t=>!e.has(t.id));return xt([...i,...[...e.values()].flatMap(t=>t.task?[t.task]:[])])}(t,this._pending,Date.now())}_selection(){return void 0!==this._roomsFloor&&this._roomsFloor===this.model?.floorId?this._rooms:r}get editing(){return!!this._draft}isDirty(){return!!this._draft&&this._changed}_locked(t){return!!t?.rooms.length&&!!this.model&&t.mapId!==this.model.floorId}mapState(){return!this._draft||"rooms"!==this._mode||this._locked(this._draft)?l:{shapes:[],selected:this._selection(),hideRestrictions:!1}}onMapTap(t){if(!this._draft||"rooms"!==this._mode||!t.room||this._locked(this._draft))return;const e=new Set(this._selection());e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._roomsFloor=this.model?.floorId,this._changed=!0}_notify(){this.dispatchEvent(new CustomEvent("robot-editing",{detail:{editing:this.editing}}))}_edit(t){var e,s;this._message=void 0,this._draft=t?{...t,days:[...t.days],rooms:[...t.rooms]}:(e=((t,e=1)=>{const s=gt.indexOf(t);return s<0?e:s})(this.entity("select","suction_level")?.state),s=((t,e=2)=>{const s=vt.indexOf(String(t??"").toLowerCase());return s<0?e:s+1})(this.entity("select","water_volume")?.state??this.vacuum?.attributes.water_volume),{enabled:!0,invalid:!1,time:"10:00",days:[0,1,2,3,4],once:!1,mapId:0,suction:e,water:s,rooms:[]}),this._mode=this._draft.rooms.length?"rooms":"all",this._rooms=new Set(this._draft.rooms),this._roomsFloor=this._draft.rooms.length?this._draft.mapId:this.model?.floorId,this._changed=!1,this._notify()}_close(){this._draft=void 0,this._rooms=r,this._changed=!1,this._notify()}_patch(t){this._draft&&(this._draft={...this._draft,...t},this._changed=!0)}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:d(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const e=this._draft;if(!e||!this.hass||!this.device)return;const s=this._locked(e),i={...e,rooms:s?e.rooms:"rooms"===this._mode?[...this._selection()]:[],mapId:s?e.mapId:"rooms"===this._mode?this.model?.floorId??e.mapId:0};let a;const o=await this._act(async()=>{a=(await((e,s,i)=>e.callWS({type:`${t}/robot_schedule/save`,entry_id:s.entry_id,task:{...i.id?{id:i.id}:{},enabled:i.enabled,time:i.time,days:yt(i.days),once:i.once,map_id:i.rooms.length?i.mapId:0,suction:i.suction,water:i.water,rooms:i.rooms}}))(this.hass,this.device,i))?.id},this.t("robot_schedule_saved"));o&&(a&&this._expect(a,{...i,id:a,invalid:!1}),this._close())}async _toggle(e){e.id&&await this._act(()=>{return s=this.hass,i=this.device,a=e.id,o=!e.enabled,s.callWS({type:`${t}/robot_schedule/toggle`,entry_id:i.entry_id,schedule_id:a,enabled:o});var s,i,a,o})&&this._expect(e.id,{...e,enabled:!e.enabled})}async _delete(e){e.id&&confirm(this.t("delete_schedule_confirm"))&&await this._act(()=>{return s=this.hass,i=this.device,a=e.id,s.callWS({type:`${t}/robot_schedule/delete`,entry_id:i.entry_id,schedule_id:a});var s,i,a},this.t("robot_schedule_deleted"))&&(this._expect(e.id,null),this._close())}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(e=>new Date(2024,0,1+e).toLocaleDateString(t,{weekday:"short"}))}_suctionLabel(t){const e=gt[t],s=this.entity("select","suction_level");return e?s?this.format(s,e):e:`#${t}`}_waterSelect(){const t=this.entity("select","water_volume"),e=Array.isArray(t?.attributes.options)?t.attributes.options:[];return t&&vt.every(t=>e.includes(t))?t:void 0}_summary(t){const e=this._dayNames(),s=t.once?this.t("once"):7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=this._locked(t),a=t.rooms.length?t.rooms.map(t=>(i?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):this.t("mode_all");return[s,a,this._suctionLabel(t.suction),i?this.t("robot_schedule_other_map"):"",t.invalid?this.t("robot_schedule_invalid"):"",t.enabled||c(this.hass)?"":this.t("robot_schedule_off")].filter(Boolean).join(" · ")}_renderList(t){const e=c(this.hass);return p`
      ${t.length?p`<div class="list">
            ${t.map(t=>p`<div class="item">
                ${e?_(t.enabled,()=>!this._busy&&this._toggle(t),t.time):h}
                <div class="grow">
                  <div class="title">${t.time}</div>
                  <div class="sub">${this._summary(t)}</div>
                </div>
                ${e?p`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.time})} @click=${()=>this._edit(t)}>
                      ${u(m)}
                    </button>`:h}
              </div>`)}
          </div>`:p`<div class="hint center">${this.t("no_robot_schedule")}</div>`}
      ${e?p`<button class="btn outline" @click=${()=>this._edit()}>${u(g,18)} ${this.t("new_robot_schedule")}</button>`:h}
    `}_renderEditor(t){const e=this._dayNames(),s=this._locked(t),i=this.entity("select","suction_level"),a=this._waterSelect(),o=this.vacuum?.attributes.timezone;return p`
      <input type="time" aria-label=${this.t("schedule_time")} .value=${t.time} @change=${t=>this._patch({time:t.target.value})} />
      ${"string"==typeof o&&o&&o!==this.hass?.config?.time_zone?p`<div class="hint">${this.t("robot_time_zone",{zone:o})}</div>`:h}
      ${v(h,this.t("repeat"),[{value:!1,label:this.t("weekly")},{value:!0,label:this.t("once")}],t.once,t=>this._patch({once:t}))}
      ${t.invalid?p`<div class="message">${this.t("robot_schedule_invalid")}</div>`:h}
      ${t.once?h:p`<div class="segmented" role="group" aria-label=${this.t("weekly")}>
            ${e.map((e,s)=>{const i=t.days.includes(s);return p`<button class=${i?"on":""} aria-pressed=${i?"true":"false"} @click=${()=>this._patch({days:i?t.days.filter(t=>t!==s):[...t.days,s].sort((t,e)=>t-e)})}>${e}</button>`})}
          </div>`}
      ${s?p`<div class="hint">${this._summary(t)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:p`${v(h,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")}],this._mode,t=>{this._mode=t,this._changed=!0})}
          ${"rooms"===this._mode?p`<div class="hint">${this._selection().size?this.t("rooms_selected",{count:this._selection().size}):this.t("select_rooms")}</div>
                ${b(this.model?.rooms??[],this._selection(),this.t("mode_rooms"),t=>this.onMapTap(t))}`:h}`}
      ${v(u(f,18),this.t("suction"),gt.map((t,e)=>({value:e,label:i?this.format(i,t):t})),t.suction,t=>this._patch({suction:t}))}
      ${a?v(u($,18),y(a,this.device?.name),vt.map((t,e)=>({value:e+1,label:this.format(a,t)})),t.water,t=>this._patch({water:t})):h}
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
      ${t.id?p`<div class="actions">
            <button class="btn danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${u(w,18)} ${this.t("delete")}</button>
          </div>`:h}
    `}render(){const t=this._tasks();return t||this._draft?p`<div class="block">
      <h3 class="block-title">${this.t(this._draft?this._draft.id?"edit_robot_schedule":"new_robot_schedule":"robot_schedules")}</h3>
      ${this._draft?this._renderEditor(this._draft):this._renderList(t??[])}
      ${this._message?.text?p`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:h}
    </div>`:h}};kt.styles=[e,s`
      :host {
        display: contents;
      }
    `],i([a()],kt.prototype,"_draft",void 0),i([a()],kt.prototype,"_mode",void 0),i([a()],kt.prototype,"_rooms",void 0),i([a()],kt.prototype,"_busy",void 0),i([a()],kt.prototype,"_message",void 0),kt=i([o("dc-robot-schedules")],kt);const St=["mon","tue","wed","thu","fri","sat","sun"],zt=t=>null==t?[]:Array.isArray(t)?t:[t],It=t=>"string"==typeof t&&/^\d{2}:\d{2}(:\d{2})?$/.test(t)?t.slice(0,5):String(t),Et=t=>{if(null!=t){if("number"==typeof t)return Math.round(t/60);if("string"==typeof t){const e=t.trim().startsWith("-")?-1:1,s=t.trim().replace(/^[-+]/,"").split(":").map(Number);if(s.some(t=>!Number.isFinite(t)))return;const[i=0,a=0,o=0]=s;return e*Math.round(60*i+a+o/60)}if("object"==typeof t){const e=t;return Math.round(1440*Number(e.days??0)+60*Number(e.hours??0)+Number(e.minutes??0)+Number(e.seconds??0)/60)}}},Nt=(t,e)=>zt(e).map(e=>t.name(String(e))).join(", "),jt=(t,e,s)=>zt(s).map(s=>t.state(String(zt(e)[0]??""),String(s))).join(" / "),Tt=(t,e,s)=>{const i=Et(s.for);return i?t.t("desc_for",{text:e,duration:t.t("minutes_short",{count:i})}):e},At=(t,e)=>zt(e).map(e=>t.dayNames[St.indexOf(String(e))]??String(e)).join(", "),Mt=(t,e,s)=>{const i=zt(s.target?.entity_id);return i.length?`${e} (${Nt(t,i)})`:e},Dt=(t,e)=>t.t("sunset"===e?"desc_sunset":"desc_sunrise");function Ft(t,e){const s=t?.trigger??t?.platform;switch(s){case"time":{const s=e.t("desc_at",{times:zt(t.at).map(It).join(", ")});return t.weekday?`${s} (${At(e,t.weekday)})`:s}case"state":return Tt(e,null!=t.to?e.t("desc_trigger_state",{entity:Nt(e,t.entity_id),state:jt(e,t.entity_id,t.to)}):e.t("desc_trigger_changes",{entity:Nt(e,t.entity_id)}),t);case"numeric_state":{const s=Nt(e,t.entity_id),i=null!=t.above&&null!=t.below?e.t("desc_trigger_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_trigger_above",{entity:s,value:t.above}):e.t("desc_trigger_below",{entity:s,value:t.below});return Tt(e,i,t)}case"template":return Tt(e,null!==x(t.value_template)?e.t("desc_trigger_away"):e.t("desc_trigger_template"),t);case"sun":{const s=Et(t.offset),i=e.t("desc_trigger_sun",{event:Dt(e,t.event)});return s?`${i} (${s<0?"-":"+"}${e.t("minutes_short",{count:Math.abs(s)})})`:i}case"zone":return e.t("leave"===t.event?"desc_trigger_zone_leave":"desc_trigger_zone_enter",{entity:Nt(e,t.entity_id),zone:e.name(String(t.zone))});case"homeassistant":return e.t("shutdown"===t.event?"desc_trigger_ha_stop":"desc_trigger_ha_start");default:return e.t("desc_trigger_other",{type:Mt(e,String(s??"?"),t??{})})}}function Lt(t,e){if("string"==typeof t)return e.t("desc_cond_template");const s=String(t?.alias??"");if(/^dc:if:workday:/.test(s))return e.t("desc_cond_workday",{entity:e.name(String(t.entity_id))});if(/^dc:if:calendar:/.test(s))return e.t("desc_cond_calendar",{entity:e.name(String(t.entity_id))});if("dc:not_today"===s)return e.t("cond_not_today");if("dc:map"===s)return e.t("desc_cond_map");switch(t?.condition){case"state":{const s=Nt(e,t.entity_id);return Tt(e,e.t("desc_cond_state",{entity:s,state:jt(e,t.entity_id,t.state)}),t)}case"numeric_state":{const s=Nt(e,t.entity_id);return null!=t.above&&null!=t.below?e.t("desc_cond_between",{entity:s,above:t.above,below:t.below}):null!=t.above?e.t("desc_cond_above",{entity:s,value:t.above}):e.t("desc_cond_below",{entity:s,value:t.below})}case"time":{const s=[];return null==t.after&&null==t.before||s.push(null!=t.after&&null!=t.before?e.t("desc_cond_time_between",{after:It(t.after),before:It(t.before)}):null!=t.after?e.t("desc_cond_time_after",{time:It(t.after)}):e.t("desc_cond_time_before",{time:It(t.before)})),null!=t.weekday&&s.push(At(e,t.weekday)),s.join(", ")||e.t("desc_cond_other",{type:"time"})}case"sun":{const s=[];return t.after&&s.push(e.t("desc_cond_sun_after",{event:Dt(e,t.after)})),t.before&&s.push(e.t("desc_cond_sun_before",{event:Dt(e,t.before)})),s.join(", ")||e.t("desc_cond_other",{type:"sun"})}case"zone":return e.t("desc_cond_zone",{entity:Nt(e,t.entity_id),zone:e.name(String(t.zone))});case"template":return null!==x(t.value_template)?e.t("cond_away"):e.t("desc_cond_template");case"not":{const s=zt(t.conditions);return 1===s.length&&"state"===s[0]?.condition&&null!=s[0].entity_id?e.t("desc_cond_state_not",{entity:Nt(e,s[0].entity_id),state:jt(e,s[0].entity_id,s[0].state)}):e.t("desc_cond_not",{text:s.map(t=>Lt(t,e)).join(` ${e.t("desc_or")} `)})}case"or":return`(${zt(t.conditions).map(t=>Lt(t,e)).join(` ${e.t("desc_or")} `)})`;case"and":return`(${zt(t.conditions).map(t=>Lt(t,e)).join(` ${e.t("desc_and")} `)})`;default:return e.t("desc_cond_other",{type:Mt(e,String(t?.condition??"?"),t??{})})}}const qt=(t,e)=>String(t.states[e]?.attributes.friendly_name??e),Ct=(t,e)=>Object.values(t.states).filter(e).map(e=>({id:e.entity_id,name:qt(t,e.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name)),Ot={all:"light.…",numeric:"sensor.…",calendar:"calendar.…",workday:"binary_sensor.…"},Rt={all:()=>!0,numeric:t=>null!=t.attributes.unit_of_measurement||""!==t.state&&Number.isFinite(Number(t.state)),calendar:t=>t.entity_id.startsWith("calendar."),workday:t=>t.entity_id.startsWith("binary_sensor.")&&Array.isArray(t.attributes.workdays)},Wt=(t,e,s)=>p`<datalist id=${e}>
    ${((t,e)=>{const s=t.states[e],i=e.split(".")[0],a=Array.isArray(s?.attributes.options)?s.attributes.options.filter(t=>"string"==typeof t):[];return[...new Set([...a,...{binary_sensor:["on","off"],switch:["on","off"],light:["on","off"],input_boolean:["on","off"],fan:["on","off"],person:["home","not_home"],device_tracker:["home","not_home"],alarm_control_panel:["disarmed","armed_home","armed_away","armed_night","armed_vacation","triggered"],cover:["open","closed"],lock:["locked","unlocked"],media_player:["playing","paused","idle","off"],vacuum:["docked","cleaning","returning","idle","paused","error"],calendar:["on","off"]}[i]??[],...s?[s.state]:[]])].filter(t=>t&&"unavailable"!==t&&"unknown"!==t)})(t.hass,s).map(e=>p`<option value=${e}>${t.hass.states[s]?t.format(t.hass.states[s],e):e}</option>`)}
  </datalist>`,Bt=(t,e)=>p`<label class="field"><span>${t}</span>${e}</label>`,Ht=(t,e,s,i)=>p`<input
    type="text"
    list="${t.uid}-${e}"
    autocomplete="off"
    spellcheck="false"
    placeholder=${Ot[e]??"light.…"}
    .value=${s}
    @change=${t=>i(t.target.value.trim())}
  />`,Ut=(t,e,s)=>p`<input
    type="number"
    step="any"
    min=${s??h}
    .value=${null===t?"":String(t)}
    @change=${t=>{const s=t.target.value.trim();e(""!==s&&Number.isFinite(Number(s))?Number(s):null)}}
  />`,Vt=(t,e)=>Ut(t,t=>e(null===t?0:Math.max(0,Math.round(t))),0),Pt=(t,e)=>p`<input type="time" .value=${t} @change=${t=>e(t.target.value)} />`,Kt=(t,e,s,i,a,o,n)=>p`<div class="extra ${i?"":"invalid"}" role="group" aria-label=${e}>
    <div class="extra-head">
      <span>${e}</span>
      <button class="icon-button" title=${t.t("delete")} aria-label=${t.t("label_value",{label:t.t("delete"),value:`${e} ${s+1}`})} @click=${n}>
        ${u(S,18)}
      </button>
    </div>
    ${a?p`<div class="hint">${t.t("extra_off")}</div>`:h}
    <div class="extra-body">${o}</div>
    ${i?h:p`<div class="hint warn">${t.t("extra_incomplete")}</div>`}
  </div>`,Qt=(t,e,s,i)=>p`<details class="add-menu">
    <summary>+ ${t}</summary>
    <div class="add-items" role="group" aria-label=${t}>
      ${e.map(t=>p`<button
            class="btn outline"
            data-kind=${t}
            @click=${e=>{const s=e.currentTarget.closest("details");s?.removeAttribute("open"),i(t),s?.querySelector("summary")?.focus()}}
          >
            ${s(t)}
          </button>`)}
    </div>
  </details>`,Zt=[],Gt=t=>5===t.length?`${t}:00`:t,Jt=t=>{const e=new Set(t.map(t=>t.slice(0,5))),s=[...t].reverse().find(ht)??"10:00",[i,a]=s.split(":").map(Number);for(let t=1;t<=24;t++){const s=`${String((i+t)%24).padStart(2,"0")}:${String(a).padStart(2,"0")}`;if(!e.has(s))return s}return s},Xt=t=>null===t.presenceEntities&&t.triggers.some(t=>"away"===t.kind);let Yt=class extends n{constructor(){super(...arguments),this._zones=Zt,this._rooms=r,this._settingsOpen=!1,this._robotEditing=!1,this.consoleLook=!1,this._busy=!1,this._changed=!1,this._reloadSeq=0}willUpdate(t){super.willUpdate?.(t),this.hass&&this.device&&this._loadedFor!==this.device.entry_id&&(this._loadedFor=this.device.entry_id,this._items=void 0,this._reload());const e=this.model?.floorId;t.has("model")&&void 0!==e&&(void 0!==this._mapId&&e!==this._mapId&&(this._rooms=r,this._zones=Zt),this._mapId=e)}isDirty(){return!!this._draft&&this._changed||this._robotEditing&&!!this._robot?.isDirty()}_enabled(t){const e=this.hass?.states[t.entityId];return e?"on"===e.state:t.enabled}async _reload(){const t=++this._reloadSeq;try{const e=await I(this.hass,this.device);t===this._reloadSeq&&(this._items=e)}catch(e){if(t!==this._reloadSeq)return;this._items=[],this._message={text:this.t("error_prefix",{error:d(e,this.hass)}),error:!0}}}get _floors(){return E(this.vacuum)}_selectedFloor(){const t=Number(this.vacuum?.attributes.selected_map_id);return Number.isFinite(t)&&null!=this.vacuum?.attributes.selected_map_id?t:this.model?.floorId}_locked(t){const e=t?N(t.mapId,this.model,this._floors):null;return!!t&&j(t)&&null!=e&&void 0!==this.model?.floorId&&e!==this.model.floorId}mapState(){if(this._robotEditing&&this._robot)return this._robot.mapState();if(this._locked(this._draft?.schedule))return{shapes:Zt,selected:r,hideRestrictions:!1};const t=this._draft?.schedule.mode;return"rooms"===t?{shapes:Zt,selected:this._rooms,hideRestrictions:!1}:"zone"===t?{shapes:this._zones,selected:r,hideRestrictions:!1}:{shapes:Zt,selected:r,hideRestrictions:!1}}onMapTap(t){if(this._robotEditing)return void this._robot?.onMapTap(t);if("rooms"!==this._draft?.schedule.mode||!t.room||this._locked(this._draft.schedule))return;const e=new Set(this._rooms);e.has(t.room)?e.delete(t.room):e.add(t.room),this._rooms=e,this._changed=!0}onShapeChange(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.map(e=>e.id===t.id?t:e),this._changed=!0)}onShapeDelete(t){this._locked(this._draft?.schedule)||(this._zones=this._zones.filter(e=>e.id!==t.id),this._changed=!0)}_edit(t){this._message=void 0;const e=t?.simple?{...t.simple,name:this._editableName(t.simple),days:[...t.simple.days],extraTimes:[...t.simple.extraTimes],triggers:t.simple.triggers.map(t=>({...t})),conditions:t.simple.conditions.map(t=>({...t}))}:T();this._draft={schedule:e,source:t,id:t?.id??A()},this._settingsOpen=Object.keys(e.settings).length>0,this._changed=!1,this._rooms=new Set(e.rooms),this._zones=e.zones.map(t=>({id:M(),kind:"rect",style:"zone",points:t.slice(0,4)}))}_defaultWhen(t){return t.timeEnabled?t.time:`· ${this.t(`trigger_kind_${t.triggers[0]?.kind??"time"}`)}`}_editableName(t){const e=[D(this.device,this.t("robot_name")),this.t("robot_name")];return F(t,e)?e.some(e=>t.name===L(e,this._defaultWhen(t)))?"":t.name:""}_allRooms(){return[...this.model?.rooms??[]].filter(t=>!t.hidden).sort((t,e)=>t.order-e.order||t.id-e.id).map(t=>t.id)}_close(){this._draft=void 0,this._changed=!1,this._zones=Zt,this._rooms=r}_renderPresenceBasis(t){const e=this.hass,s=t.presenceEntities;if(null===s)return p`<div class="presence">
        <div class="hint">${this.t("presence_custom")}</div>
        <button class="btn" @click=${()=>this._patch({presenceEntities:[]})}>${this.t("presence_reset")}</button>
      </div>`;const i=q(e,s),a=C(e).filter(t=>!s.includes(t.id)),o=t=>String(e.states[t]?.attributes.friendly_name??t);return p`<div class="presence">
      <div class="hint">${this.t(s.length?"presence_basis_entities":"presence_basis_zone")}</div>
      <div class="hint now">${i.length?this.t("presence_now_present",{names:i.join(", ")}):this.t("presence_now_empty")}</div>
      ${s.length?p`<div class="chips">
            ${s.map(t=>p`<span class="chip">
                ${o(t)}
                <button
                  class="icon-button"
                  title=${this.t("delete")}
                  aria-label=${this.t("label_value",{label:this.t("delete"),value:o(t)})}
                  @click=${()=>this._patch({presenceEntities:s.filter(e=>e!==t)})}
                >
                  ${u(S,16)}
                </button>
              </span>`)}
          </div>`:h}
      ${a.length?p`<select
            aria-label=${this.t("presence_add")}
            @change=${t=>{const e=t.target;e.value&&this._patch({presenceEntities:[...s,e.value]}),e.value=""}}
          >
            <option value="" selected>${this.t(s.length?"presence_add":"presence_choose")}</option>
            ${a.map(t=>p`<option value=${t.id}>${t.name} (${t.id})</option>`)}
          </select>`:h}
    </div>`}_renderSettings(t){const e=this.t("keep_setting"),s=(e,s)=>{const i={...t.settings};null===s?delete i[e]:i[e]=s,this._patch({settings:i})},i=[...O.map(i=>{const a=this.entity("select",i),o=t.settings[i],n=(Array.isArray(a?.attributes.options)?a.attributes.options:[]).filter(t=>"string"==typeof t&&"unavailable"!==t),r="string"!=typeof o||n.includes(o)?n:[...n,o];return!a&&void 0===o||r.length<2&&void 0===o?h:v(h,a?y(a,this.device?.name):i,[{value:null,label:e},...r.map(t=>({value:t,label:a?this.format(a,t):t}))],"string"==typeof o?o:null,t=>s(i,t))}),...R.map(i=>{const a=this.entity("switch",i),o=t.settings[i];return a||void 0!==o?v(h,a?y(a,this.device?.name):i,[{value:null,label:e},{value:!0,label:a?this.format(a,"on"):"on"},{value:!1,label:a?this.format(a,"off"):"off"}],"boolean"==typeof o?o:null,t=>s(i,t)):h})].filter(t=>t!==h);return i.length?p`<details class="settings" ?open=${this._settingsOpen}>
      <summary>${this.t("schedule_settings")}</summary>
      <div class="hint">${this.t("schedule_settings_hint")}</div>
      ${i}
    </details>`:h}_patch(t){this._draft&&(this._draft={...this._draft,schedule:{...this._draft.schedule,...t}},this._changed=!0)}_toggleDay(t){const e=this._draft.schedule.days;this._patch({days:e.includes(t)?e.filter(e=>e!==t):[...e,t].sort()})}_addZone(){if(!this.mapView||this._zones.length>=W)return;const[t,e]=this.mapView.centerMm(),s=300*this._zones.length;this._zones=[...this._zones,B(t+s,e-s,H,"zone")],this._changed=!0}async _act(t,e){this._busy=!0,this._message=void 0;try{return await t(),e&&(this._message={text:e}),!0}catch(t){return this._message={text:this.t("error_prefix",{error:d(t,this.hass)}),error:!0},!1}finally{this._busy=!1}}async _save(){const t=this._draft,e=this.device&&U(this.device);if(!(t&&this.hass&&this.device&&e))return;const s=this._locked(t.schedule)?{...t.schedule,mapId:N(t.schedule.mapId,this.model,this._floors)}:{...t.schedule,rooms:"rooms"===t.schedule.mode?[...this._rooms]:P(t.schedule)?this._allRooms():[],zones:"zone"===t.schedule.mode?this._zones.map(V):[],mapId:j(t.schedule)?this.model?.floorId??t.schedule.mapId:null},i=t.id,a=[s.time,...s.extraTimes].sort();s.time=a[0],s.extraTimes=a.slice(1);const o=K(s,Q(this.device,e),i,L(D(this.device,this.t("robot_name")),this._defaultWhen(s))),n=Z(t.source?.config,o,null===s.presenceEntities);let r;if(await this._act(async()=>{r=await G(this.hass,n,()=>this.hass)},this.t("saved_automation"))&&(J(),this._close(),await this._reload(),r)){const t=r===X?this.t("automation_not_found_yet"):r;this._message={text:this.t("category_not_applied",{error:t}),error:!0}}}async _toggle(t){await this._act(()=>this.hass.callService("automation",this._enabled(t)?"turn_off":"turn_on",{entity_id:t.entityId})),J(),await this._reload()}async _delete(t){if(!t.id||!confirm(this.t("delete_schedule_confirm")))return!1;const e=await this._act(()=>Y(this.hass,t.id));return e&&J(),await this._reload(),e}async _run(t){if(!t.simple&&!confirm(this.t("run_advanced_confirm",{name:t.name})))return;const e=t.simple&&j(t.simple)?N(t.simple.mapId,this.model,this._floors):null,s=this._selectedFloor();null==e||void 0===s||e===s?await this._act(()=>this.hass.callService("automation","trigger",{entity_id:t.entityId,skip_condition:!0}),"wait"===t.simple?.presence?this.t("schedule_started_wait",{hours:t.simple.waitHours}):this.t("schedule_started")):this._message={text:this.t("schedule_run_other_map"),error:!0}}_dayNames(){const t=this.hass?.locale?.language??this.hass?.language;return[0,1,2,3,4,5,6].map(e=>new Date(2024,0,1+e).toLocaleDateString(t,{weekday:"short"}))}_describeCtx(){const t=this.hass;return{t:(t,e)=>this.t(t,e),name:e=>String(t?.states[e]?.attributes.friendly_name??e),state:(e,s)=>t?.states[e]?this.format(t.states[e],s):s,dayNames:this._dayNames()}}_extrasSummary(t){const e=this._describeCtx();return[...t.timeEnabled&&t.extraTimes.length?[this.t("desc_at",{times:t.extraTimes.join(", ")})]:[],...tt(t.triggers,t.presenceEntities??[]).filter(t=>!1!==t.enabled).map(t=>Ft(t,e)),...et(t.conditions).filter(t=>!1!==t.enabled).map(t=>Lt(t,e))]}_summary(t){const e=this._dayNames(),s=7===t.days.length?this.t("every_day"):t.days.map(t=>e[t]).join(", "),i=N(t.mapId,this.model,this._floors),a=j(t)&&null!=i&&!!this.model&&i!==this.model.floorId,o=a?this.t("schedule_other_map"):"",n="rooms"===t.mode?t.rooms.map(t=>(a?void 0:this.model?.rooms.find(e=>e.id===t)?.name)??`#${t}`).join(", "):"zone"===t.mode?this.t("zones_count",{count:t.zones.length}):this.t("mode_all"),r=Object.keys(t.settings).length+(t.suction?1:0),l=!a&&P(t)&&this.model?this._allRooms():void 0;return[s,n,[!!l&&(l.length!==t.rooms.length||l.some(e=>!t.rooms.includes(e)))?this.t("schedule_rooms_outdated"):"",t.repeats>1?this.t("passes_count",{count:t.repeats}):"",r?this.t("settings_count",{count:r}):"","skip"===t.presence?this.t("cond_away"):"wait"===t.presence?this.t("cond_wait"):"",t.notToday?this.t("cond_not_today"):"",o,...this._extrasSummary(t)].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}_renderItem(t){const e=t.simple,s=c(this.hass);return p`<div class="item">
      ${_(this._enabled(t),()=>this._toggle(t),t.name)}
      <div class="grow">
        <div class="title">${e?.timeEnabled?`${e.time} · `:""}${t.name}</div>
        <div class="sub">${e?this._summary(e):this._advancedSummary(t)}</div>
      </div>
      <button class="icon-button" title=${this.t("run_now")} aria-label=${this.t("label_value",{label:this.t("run_now"),value:t.name})} @click=${()=>this._run(t)}>${u(st)}</button>
      ${s?e?p`<button class="icon-button" title=${this.t("edit")} aria-label=${this.t("label_value",{label:this.t("edit"),value:t.name})} @click=${()=>this._edit(t)}>${u(m)}</button>`:t.id?p`<button class="icon-button" title=${this.t("open_in_ha")} aria-label=${this.t("label_value",{label:this.t("open_in_ha"),value:t.name})} @click=${()=>it(t.id)}>${u(at)}</button>`:h:h}
    </div>`}_advancedSummary(t){const e=function(t,e){if(!t)return"";const s=t=>t&&!1!==t.enabled,i=zt(t.triggers??t.trigger).filter(s),a=zt(t.conditions??t.condition).filter(s),o=[];return i.length&&o.push(e.t("desc_triggers",{list:i.map(t=>Ft(t,e)).join(` ${e.t("desc_or")} `)})),a.length&&o.push(e.t("desc_conditions",{list:a.map(t=>Lt(t,e)).join(` ${e.t("desc_and")} `)})),o.join(" · ")}(t.config,this._describeCtx());return e?`${this.t("custom_short")} · ${e}`:this.t("advanced_automation")}_extrasCtx(){return{hass:this.hass,t:(t,e)=>this.t(t,e),format:(t,e)=>this.format(t,e),uid:"dc-sched"}}_renderList(){const t=this._items;return p`
      <h3 class="block-title">${this.t("ha_schedules")}</h3>
      ${void 0===t?p`<div class="hint center">…</div>`:t.length?p`<div class="list">${t.map(t=>this._renderItem(t))}</div>`:p`<div class="hint center">${this.t("no_schedule")}</div>`}
      ${c(this.hass)?p`<button class="btn outline" @click=${()=>this._edit()}>${u(g,18)} ${this.t("new_schedule")}</button>`:p`<div class="hint">${this.t("admin_only_schedules")}</div>`}
      <div class="hint">${this.t("schedules_hint_automations")}</div>
    `}_renderEditor(t){const e=t.schedule,s=this._dayNames(),i=this.entity("select","suction_level"),a=i?.attributes.options??[],o=this._locked(e),n=this._extrasCtx();return p`
      ${l=n,Object.entries(Rt).map(([t,e])=>p`<datalist id="${l.uid}-${t}">${Ct(l.hass,e).map(t=>p`<option value=${t.id}>${t.name}</option>`)}</datalist>`)}
      <input
        type="text"
        placeholder=${this.t("schedule_name")}
        aria-label=${this.t("schedule_name")}
        .value=${e.name}
        @input=${t=>this._patch({name:t.target.value})}
      />
      <div class="group">${this.t("triggers_title")}</div>
      <label class="check">${_(e.timeEnabled,()=>this._patch({timeEnabled:!e.timeEnabled}),this.t("fixed_time"))} ${this.t("fixed_time")}</label>
      ${e.timeEnabled?p`<div class="actions times">
            <input type="time" aria-label=${this.t("schedule_time")} .value=${e.time} @change=${t=>this._patch({time:t.target.value})} />
            ${e.extraTimes.map((t,s)=>p`<span class="extra-time">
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
                  ${u(S,16)}
                </button>
              </span>`)}
          </div>`:h}
      ${ot(this.hass)?p`<div class="hint">${this.t("schedule_time_server",{zone:ot(this.hass)})}</div>`:h}
      <div class="segmented" role="group" aria-label=${this.t("days")}>
        ${s.map((t,s)=>p`<button class=${e.days.includes(s)?"on":""} aria-pressed=${e.days.includes(s)?"true":"false"} @click=${()=>this._toggleDay(s)}>${t}</button>`)}
      </div>
      ${e.triggers.length&&e.days.length<7?p`<div class="hint">${this.t("days_condition_hint")}</div>`:h}
      ${e.triggers.map((t,s)=>((t,e,s,i,a)=>{const o=t.t(`trigger_kind_${e.kind}`);if("away"===e.kind)return Kt(t,o,s,i,e.off,p`${Bt(t.t("field_after_minutes"),Vt(e.minutes,t=>a({...e,minutes:t})))}
        <div class="hint">${t.t("trigger_away_hint")}</div>`,()=>a(null));const n=`${t.uid}-tstate-${s}`;return Kt(t,o,s,i,e.off,p`${Bt(t.t("field_entity"),Ht(t,"all",e.entity,t=>a({...e,entity:t})))}
      ${Bt(t.t("field_to"),p`<input type="text" list=${n} autocomplete="off" .value=${e.to} @change=${t=>a({...e,to:t.target.value.trim()})} />`)}
      ${Wt(t,n,e.entity)}
      ${Bt(t.t("field_for_minutes"),Vt(e.minutes,t=>a({...e,minutes:t})))}`,()=>a(null))})(n,t,s,nt(t),t=>this._patch({triggers:t?e.triggers.map((e,i)=>i===s?t:e):e.triggers.filter((t,e)=>e!==s)})))}
      ${((t,e,s,i)=>Qt(t.t("more_triggers"),k.filter(t=>"away"!==t||s&&!e.some(t=>"away"===t.kind)),e=>t.t(`trigger_kind_${e}`),i))(n,e.triggers,null!==e.presenceEntities,t=>"time"===t?this._patch(e.timeEnabled?{extraTimes:[...e.extraTimes,Jt([e.time,...e.extraTimes])]}:{timeEnabled:!0}):this._patch({triggers:[...e.triggers,_t(t)]}))}
      ${e.timeEnabled||e.triggers.length?h:p`<div class="message">${this.t("no_trigger")}</div>`}
      ${Xt(e)?p`<div class="message">${this.t("away_custom_presence")}</div>`:h}
      ${o?p`<div class="hint">${this._summary(e)}</div>
            <div class="message">${this.t("schedule_locked_other_map")}</div>`:v(h,this.t("what"),[{value:"all",label:this.t("mode_all")},{value:"rooms",label:this.t("mode_rooms")},{value:"zone",label:this.t("mode_zone")}],e.mode,t=>this._patch({mode:t}))}
      ${"rooms"!==e.mode||o?h:p`<div class="hint">${this._rooms.size?this.t("rooms_selected",{count:this._rooms.size}):this.t("select_rooms")}</div>
            ${b(this.model?.rooms??[],this._rooms,this.t("mode_rooms"),t=>this.onMapTap(t))}`}
      ${"zone"!==e.mode||o?h:p`<button class="btn outline" ?disabled=${this._zones.length>=W} @click=${this._addZone}>${u(g,18)} ${this.t("add_zone")}</button>`}
      ${rt(u(lt,18),this.t("passes"),e.repeats,t=>this._patch({repeats:t}))}
      ${P(e)&&!o?p`<div class="hint">${this.t("passes_all_rooms")}</div>`:h}
      ${i&&a.length?v(u(f,18),this.t("suction"),[{value:null,label:this.t("unchanged")},...a.map(t=>({value:t,label:this.format(i,t)}))],e.suction,t=>this._patch({suction:t})):h}
      ${this._renderSettings(e)}
      <div class="group">${this.t("conditions_title")}</div>
      ${v(h,this.t("presence"),[{value:"any",label:this.t("presence_any")},{value:"skip",label:this.t("presence_skip")},{value:"wait",label:this.t("presence_wait")}],e.presence,s=>{const i=dt(e,s,t.source?.simple);i&&this._patch(i)})}
      ${"any"!==e.presence||e.triggers.some(t=>"away"===t.kind)?this._renderPresenceBasis(e):h}
      ${"wait"===e.presence?p`<label class="check">
            ${this.t("wait_up_to")}
            <select @change=${t=>this._patch({waitHours:Number(t.target.value)})}>
              ${[...new Set([1,2,3,4,6,8,12,e.waitHours])].sort((t,e)=>t-e).map(t=>p`<option value=${t} ?selected=${e.waitHours===t}>${this.t("hours_short",{count:t})}</option>`)}
            </select>
          </label>`:h}
      ${this.device?.entities.sensor?.cleaning_history?p`<label class="check">${_(e.notToday,()=>this._patch({notToday:!e.notToday}),this.t("not_today"))} ${this.t("not_today")}</label>`:h}
      ${e.conditions.map((t,s)=>((t,e,s,i,a)=>{const o=t.t(`cond_kind_${e.kind}`),n=()=>a(null);switch(e.kind){case"state":{const r=`${t.uid}-cstate-${s}`;return Kt(t,o,s,i,e.off,p`${Bt(t.t("field_entity"),Ht(t,"all",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            <select
              aria-label=${t.t("field_operator")}
              .value=${e.not?"ne":"eq"}
              @change=${t=>a({...e,not:"ne"===t.target.value})}
            >
              <option value="eq">=</option>
              <option value="ne">≠</option>
            </select>
            ${Bt(t.t("field_state"),p`<input type="text" list=${r} autocomplete="off" .value=${e.state} @change=${t=>a({...e,state:t.target.value.trim()})} />`)}
          </div>
          ${Wt(t,r,e.entity)}`,n)}case"numeric":return Kt(t,o,s,i,e.off,p`${Bt(t.t("field_entity"),Ht(t,"numeric",e.entity,t=>a({...e,entity:t})))}
          <div class="inline">
            ${Bt(t.t("field_above"),Ut(e.above,t=>a({...e,above:t})))}
            ${Bt(t.t("field_below"),Ut(e.below,t=>a({...e,below:t})))}
          </div>`,n);case"time":return Kt(t,o,s,i,e.off,p`<div class="inline">
          ${Bt(t.t("field_after"),Pt(e.after,t=>a({...e,after:t})))}
          ${Bt(t.t("field_before"),Pt(e.before,t=>a({...e,before:t})))}
        </div>`,n);case"workday":case"calendar":{const r=e.kind,l=!Ct(t.hass,Rt[r]).length;return Kt(t,o,s,i,e.off,p`${Bt(t.t("field_entity"),Ht(t,r,e.entity,t=>a({...e,entity:t})))}
          ${l?p`<div class="hint">${t.t("workday"===r?"no_workday_sensor":"no_calendar")}</div>`:h}`,n)}}})(n,t,s,ct(t),t=>this._patch({conditions:t?e.conditions.map((e,i)=>i===s?t:e):e.conditions.filter((t,e)=>e!==s)})))}
      ${((t,e)=>Qt(t.t("more_conditions"),z,e=>t.t(`cond_kind_${e}`),e))(n,t=>this._patch({conditions:[...e.conditions,ut(t)]}))}
      <div class="actions">
        <button
          class="btn primary big"
          ?disabled=${this._busy||!(e.timeEnabled?(r=[e.time,...e.extraTimes],r.every(ht)&&new Set(r.map(Gt)).size===r.length):e.triggers.length>0)||!e.triggers.every(nt)||!e.conditions.every(ct)||Xt(e)||!e.days.length||!o&&"rooms"===e.mode&&!this._rooms.size||!o&&"zone"===e.mode&&!this._zones.length||!o&&P(e)&&!this._allRooms().length}
          @click=${this._save}
        >
          ${this.t("save")}
        </button>
        <button class="btn" @click=${()=>this._close()}>${this.t("cancel")}</button>
      </div>
      ${t.source?.id?p`<div class="actions">
            <button class="btn" @click=${()=>it(t.source.id)}>${u(at,18)} ${this.t("open_in_ha")}</button>
            <button class="btn danger" @click=${()=>this._delete(t.source).then(t=>t&&this._close())}>${u(w,18)} ${this.t("delete")}</button>
          </div>`:h}
      <div class="hint">${this.t("more_options_in_ha")}</div>
    `;var r,l}render(){const t=!this._draft&&!this._robotEditing&&void 0!==wt(this.vacuum);return p`${t?p`<div class="hint compare">${this.t("schedules_compare").split("\n").map(t=>p`<div>${t}</div>`)}</div>`:h}
      <div class="block" ?hidden=${this._robotEditing}>
        ${this._draft?this._renderEditor(this._draft):this._renderList()}
        ${this._message?.text?p`<div role="status" aria-live="polite" class="message ${this._message.error?"error":""}">${this._message.text}</div>`:h}
      </div>
      ${this._draft?h:p`<dc-robot-schedules
            ?console=${this.consoleLook}
            .hass=${this.hass}
            .device=${this.device}
            .model=${this.model}
            .mapView=${this.mapView}
            @robot-editing=${t=>this._robotEditing=t.detail.editing}
          ></dc-robot-schedules>`}`}};Yt.styles=[e,s`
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
      .add-menu > summary {
        cursor: pointer;
        color: var(--primary-color);
        font-weight: 500;
        padding: 6px 0;
        width: fit-content;
      }
      .add-items {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 6px;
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
    `],i([a()],Yt.prototype,"_items",void 0),i([a()],Yt.prototype,"_draft",void 0),i([a()],Yt.prototype,"_zones",void 0),i([a()],Yt.prototype,"_rooms",void 0),i([a()],Yt.prototype,"_robotEditing",void 0),i([mt("dc-robot-schedules")],Yt.prototype,"_robot",void 0),i([pt({type:Boolean,attribute:"console"})],Yt.prototype,"consoleLook",void 0),i([a()],Yt.prototype,"_message",void 0),i([a()],Yt.prototype,"_busy",void 0),Yt=i([o("dc-schedules-section")],Yt);export{Yt as DcSchedulesSection};
