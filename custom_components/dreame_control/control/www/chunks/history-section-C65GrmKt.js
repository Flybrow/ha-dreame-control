import{b9 as t,T as e,K as s,ac as i,A as a,m as r,af as n,ba as o,bb as h,L as c,bc as l,N as d,O as _,h as u,bd as p,be as m,bf as v,bg as g,bh as b,bi as y,bj as w,s as f,i as $,_ as k,r as x,t as C}from"../dreame-control.js";const S=new Set(["returning","docked","idle"]),I=new Set(["no_error","unavailable","unknown",""]),A=/^(start|clean_spot|vacuum_clean_(segment|zone|spot)|vacuum_start_.*)$/,O=/^(stop|pause|return_to_base|vacuum_stop.*)$/,M=new Set(["turn_on","turn_off","toggle","reload"]),T=t=>!!(t.context_user_id||t.context_event_type||t.context_domain),j=t=>(Array.isArray(t)?t:[t]).filter(t=>"string"==typeof t),E=(t,e)=>{const s=j(t.service_data?.entity_id),i=j(t.service_data?.device_id);return!(!s.includes(e.vacuumId)&&!i.some(t=>e.deviceIds?.includes(t)))||(!!s.some(t=>t.startsWith("vacuum.")&&!e.others?.has(t))||!s.length&&!i.length&&void 0)},z=t=>{if("automation_triggered"===t.context_event_type||"automation"===t.context_domain)return{kind:"automation",name:t.context_name??t.context_entity_id_name??t.context_entity_id??""};const e="script"===t.context_domain,s=e&&t.context_service&&!M.has(t.context_service)?t.context_service:void 0;return t.context_user_id?{kind:"user",userId:t.context_user_id,...s?{script:s}:{}}:e?{kind:"script",...s?{script:s}:{}}:{kind:"ha"}},D=(t,e,s)=>{if(T(t))return z(t);if(!s.calls)return;const i="start"===e?A:O,a=s.calls.filter(t=>("vacuum"===t.domain||"dreame_control"===t.domain)&&i.test(t.service??"")).filter(e=>e.when>=t.when-90&&e.when<=t.when+5).map(t=>({c:t,ours:E(t,s)})).filter(t=>!1!==t.ours).sort((t,e)=>e.c.when-t.c.when);return a.length?a[0].ours?z(a[0].c):void 0:{kind:"robot"}},K=(t,e)=>{const s=e.filter(s=>{return"cleaning"===s.state&&Math.abs(s.when-t.timestamp)<=120&&(i=s,!e.some(e=>S.has(e.state)&&e.when>i.when&&e.when<t.timestamp-5));var i}),i=s.filter(T);return(i.length?i:s).sort((e,s)=>Math.abs(e.when-t.timestamp)-Math.abs(s.when-t.timestamp))[0]},W=(e,s,i)=>{const a=[...s].sort((t,e)=>t.when-e.when),r=a.filter(t=>t.entity_id===i.vacuumId),n=e.map(t=>K(t,r));return e.map((s,o)=>{const h={errors:[],pauses:0,unresolved:[]},c=n[o];if(!c)return h;const l=o>0?n[o-1]?.when??e[o-1].timestamp-120:1/0,d=Math.min(l,s.timestamp+60*t(s)+10800);h.started=D(c,"start",i),T(c)||h.unresolved.push(c.when);const _=r.filter(t=>t.when>c.when&&t.when<d),u=_.findIndex(t=>S.has(t.state)),p=u<0?_:_.slice(0,u);if(h.pauses=p.filter(t=>"paused"===t.state).length,!1===s.completed&&u>=0){const t=_[u],e=p[p.length-1],s=T(t)||"paused"!==e?.state?t:e;h.stopped=D(s,"stop",i),T(s)||h.unresolved.push(s.when)}const m=u>=0?_[u].when:d,v=a.filter(t=>t.entity_id===i.errorId&&t.when>=c.when&&t.when<=m&&!I.has(t.state));return h.errors=[...new Set(v.map(t=>t.state))],h})};let N=!0;const L={blocked_by_virtual_wall:"block_virtual_wall",blocked_by_door:"block_door",blocked_by_threshold:"block_threshold",blocked_by_obstacle:"block_obstacle",blocked_by_carpet:"block_carpet",blocked_by_detected_carpet:"block_carpet",blocked_by_hidden_obstacle:"block_obstacle",blocked_by_dynamic_obstacle:"block_obstacle",passage_too_low:"block_low_passage",step_too_low:"block_step",failed_to_cross_threshold:"block_threshold"},U={customized_cleaning:"method_customized",cleangenius:"method_cleangenius",water_stain_cleaning:"method_water_stain"},F={cleaning:"hist_cleaning",room_cleaning:"hist_room_cleaning",zone_cleaning:"hist_zone_cleaning",spot_cleaning:"hist_spot_cleaning",fast_mapping:"hist_fast_mapping",cruising:"hist_cruising",cruising_path:"hist_cruising",cruising_point:"hist_cruising",shortcut:"hist_shortcut",summon_clean:"hist_summon_clean"};let H=class extends e{constructor(){super(...arguments),this._loading=!1,this._showCancelled=!1,this._details={list:[]},this._callsCache=new Map}willUpdate(){const t=this._entries,e=t[0]?.timestamp,i=this.device&&s(this.device);if(void 0===e||!this.hass||!i)return;const a=`${this.device.entry_id}|${e}|${this.hass.states[i]?.state}`;if(a===this._eventsKey)return;const r=!!this._eventsKey?.startsWith(`${this.device.entry_id}|`),n=this._eventsNewest!==e;this._eventsKey=a,this._eventsNewest=e,clearTimeout(this._reloadTimer),r||this._callsCache.clear(),r&&!n||this._loadEvents(t,a),r&&(this._reloadTimer=setTimeout(()=>{this._loadEvents(this._entries,a)},1e4))}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._reloadTimer),this._eventsKey=void 0}async _loadEvents(t,e){const i=this.device&&s(this.device);if(!this.hass||!i||!t.length)return;const a=this.device?.entities.sensor?.error,r=t[t.length-1].timestamp;let n;try{const t=await this.hass.callWS({type:"logbook/get_events",start_time:new Date(1e3*(r-300)).toISOString(),end_time:(new Date).toISOString(),entity_ids:a?[i,a]:[i]});n=Array.isArray(t)?t:[]}catch{n=[]}if(this._eventsKey!==e)return;const o=await this._loadCalls(t,n);this._eventsKey===e&&(this._events=n,this._calls=o)}async _loadCalls(t,e){if(!this.hass||!i(this.hass)||!N)return;const s=W(t,e,this._options()).flatMap(t=>t.unresolved).sort((t,e)=>t-e),a=[];for(const t of s){const e=a[a.length-1];e&&t-90<=e[1]?e[1]=t+5:a.push([t-90,t+5])}if(!a.length)return[];const r=t=>new Date(1e3*t).toISOString(),n=([t,e])=>`${t}|${e}`,o=a.filter(t=>!this._callsCache.has(n(t))),h=await Promise.allSettled(o.map(([t,e])=>this.hass.callWS({type:"logbook/get_action_calls",start_time:r(t),end_time:r(e)})));if(h.some(t=>"rejected"===t.status&&"unknown_command"===t.reason?.code))N=!1;else if(h.forEach((t,e)=>{"fulfilled"===t.status&&1e3*o[e][1]<Date.now()-1e4&&this._callsCache.set(n(o[e]),Array.isArray(t.value)?t.value:[])}),!h.some(t=>"rejected"===t.status))return a.flatMap(t=>{const e=o.indexOf(t),s=e>=0?h[e]:void 0;return this._callsCache.get(n(t))??("fulfilled"===s?.status&&Array.isArray(s.value)?s.value:[])})}_options(){const t=(this.device&&s(this.device))??"";return{vacuumId:t,errorId:this.device?.entities.sensor?.error,calls:this._calls,others:new Set(Object.keys(this.hass?.states??{}).filter(e=>e.startsWith("vacuum.")&&e!==t)),deviceIds:this.device?.device_ids}}_detailsOf(t){return this._events?(this._details.entries===t&&this._details.events===this._events&&this._details.calls===this._calls||(this._details={entries:t,events:this._events,calls:this._calls,list:W(t,this._events,this._options())}),this._details.list):[]}_personName(t){const e=this.hass?.states;if(e){if(this._people?.states!==e){const t=new Map;for(const s of Object.values(e))s.entity_id.startsWith("person.")&&"string"==typeof s.attributes.user_id&&t.set(s.attributes.user_id,String(s.attributes.friendly_name??s.entity_id));this._people={states:e,byUser:t}}return this._people.byUser.get(t)??(this.hass?.user?.id===t?this.hass?.user?.name:void 0)}}_who(t){const e=t=>this.hass?.states[`script.${t}`]?.attributes.friendly_name??t;switch(t.kind){case"user":{const s=this._personName(t.userId)??this.t("hist_someone");return t.script?this.t("hist_user_script",{who:s,name:e(t.script)}):s}case"script":return t.script?this.t("hist_script",{name:e(t.script)}):this.t("hist_a_script");case"automation":return this.t("hist_automation",{name:t.name});case"ha":return"Home Assistant";default:return}}_errorText(t){const e=this.device?.entities.sensor?.error,s=e?this.hass?.states[e]:void 0,i=s&&this.hass?.formatEntityState?.(s,t)||t;let a=s?this.hass?.formatEntityAttributeValue?.(s,"description",t):void 0;return a&&a!==t?a.startsWith(i)&&(a=a.slice(i.length).replace(/^[\s.:]+/,"")||void 0):a=void 0,{title:i,description:a}}_renderDetails(t,e){const s=[];if(e?.started){const t=this._who(e.started);s.push(t?this.t("hist_started_by",{who:t}):this.t("hist_started_robot"))}if(e?.stopped){const t=this._who(e.stopped);s.push(t?this.t("hist_stopped_by",{who:t}):this.t("hist_stopped_robot"))}e?.pauses&&s.push(1===e.pauses?this.t("hist_pauses_one"):this.t("hist_pauses",{count:e.pauses})),t.method&&s.unshift(U[t.method]?this.t(U[t.method]):t.method.replace(/_/g," "));const i=this._selected===t.timestamp,n=(e?.errors??[]).map(t=>this._errorText(t)),o=(i&&this._override?.model&&this._overrideFor===t.timestamp?this._override.model:this.model)?.rooms,h=(t.blocked??[]).map(t=>{const e=o?.find(e=>e.id===t.room)?.name||this.t("room_n",{n:t.room}),s=L[t.reason];return s?`${e} (${this.t(s)})`:e});return s.length||n.length||t.reason||h.length?r`${s.length?r`<div class="sub detail">${s.join(" · ")}</div>`:a}
      ${h.length?r`<div class="sub warn-text">${this.t("hist_blocked",{rooms:h.join(", ")})}</div>`:a}
      ${t.reason?r`<div class="sub warn-text">${this.t("hist_reason",{reason:t.reason})}</div>`:a}
      ${n.map(t=>r`<div class="sub warn-text">${this.t("hist_error",{error:t.title})}</div>
          ${i&&t.description?r`<div class="sub explain">${t.description}</div>`:a}`)}`:a}mapState(){return this._override?{...n,override:this._override}:n}onOverrideClose(){this._selected=void 0,this._override=void 0}get _entries(){const t=this.device?.entities.sensor?.cleaning_history,e=t?this.hass?.states[t]:void 0;return this._entriesCache&&this._entriesCache.source===e||(this._entriesCache={source:e,list:o(this.hass,this.device)}),this._entriesCache.list}_status(t){const e=F[t.toLowerCase().replace(/\s+/g,"_")];return e?this.t(e):t?h(this.hass,this.device,t)??this.t("hist_other",{status:t}):""}_date(t){return c(this.hass,t,{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}async _open(t){if(this.hass&&this.device)if(this._selected!==t.timestamp){this._selected=t.timestamp,this._loading=!0,this._error=void 0;try{const e=await l(this.hass,this.device.entry_id,t.index,t.timestamp);if(this._selected!==t.timestamp)return;this._override={model:new d(e.map,_(e.map,e.names,this.vacuum)),label:`${this._status(t.status)} · ${this._date(t.timestamp)}`},this._overrideFor=t.timestamp}catch(e){if(this._selected!==t.timestamp)return;this._error=this.t("error_prefix",{error:u(e,this.hass)}),this._selected=void 0}finally{this._selected!==t.timestamp&&void 0!==this._selected||(this._loading=!1)}}else this.onOverrideClose()}_dayLabel(t,e){const s=p(this.hass,t),i=p(this.hass,e);if(s===i)return this.t("today");if(s===m(i))return this.t("yesterday");const a=c(this.hass,t,{weekday:"long",day:"numeric",month:"long"});return a.charAt(0).toUpperCase()+a.slice(1)}_renderSummary(t,e){const s=v(t,e);return s.count?r`<div class="summary" role="group" aria-label=${this.t("hist_week")}>
      <div class="row-label">${this.t("hist_week")}</div>
      <div class="stats">
        <span class="stat"><strong>${s.count}</strong> ${this.t(1===s.count?"hist_count_one":"hist_count")}</span>
        <span class="stat"><strong>${g(s.minutes)}</strong></span>
        <span class="stat"><strong>${s.area} m²</strong></span>
      </div>
    </div>`:a}render(){const t=this._entries;if(!t.length)return r`<div class="hint center">${this.t("history_none")}</div>`;const e=Date.now()/1e3,s=t.filter(b).length,i=this._showCancelled?t:t.filter(t=>!b(t)||this._selected===t.timestamp),n=y(i,t=>p(this.hass,t)),o=this._detailsOf(t),h=new Map(t.map((t,e)=>[t,o[e]]));return r`<div class="block">
      ${this._renderSummary(t,e)}
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error?r`<div role="status" aria-live="polite" class="message error">${this._error}</div>`:a}
      ${n.map(t=>r`<div class="row-label day" role="heading" aria-level="3">${this._dayLabel(t.entries[0].timestamp,e)}</div>
          <div class="list">${t.entries.map(t=>this._renderEntry(t,h.get(t)))}</div>`)}
      ${s?r`<button class="btn outline more" aria-expanded=${this._showCancelled?"true":"false"} @click=${()=>this._showCancelled=!this._showCancelled}>
            ${this._showCancelled?this.t("hist_hide_cancelled"):this.t("hist_show_cancelled",{count:s})}
          </button>`:a}
    </div>`}_renderEntry(t,e){const s=b(t);return r`<div
            class="item clickable ${this._selected===t.timestamp?"active":""} ${s?"cancelled":""}"
            role="button"
            tabindex="0"
            aria-pressed=${this._selected===t.timestamp?"true":"false"}
            @click=${()=>this._open(t)}
            @keydown=${w(()=>this._open(t))}
          >
            <div class="grow">
              <div class="title">${c(this.hass,t.timestamp,{hour:"2-digit",minute:"2-digit"})}</div>
              <div class="sub">${this._status(t.status)} · ${s?this.t("hist_cancelled"):`${t.duration} · ${t.area}`}</div>
              ${this._renderDetails(t,e)}
            </div>
            ${this._selected===t.timestamp&&this._loading?r`<span class="hint">…</span>`:void 0===t.completed||s?a:r`<span class="badge ${t.completed?"":"warn"}">${t.completed?this.t("completed"):this.t("interrupted")}</span>`}
          </div>`}};H.styles=[f,$`
      .stats {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .stat {
        padding: 6px 12px;
        border-radius: 12px;
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
        color: var(--secondary-text-color);
        font-size: 13px;
      }
      .stat strong {
        color: var(--primary-text-color);
        font-weight: 600;
      }
      /* Orange de HA assombri (clair) ou éclairci (sombre) par la couleur du texte : lisible sur les deux. */
      .item .sub.warn-text {
        color: var(--warning-color, #ffa600);
        color: color-mix(in srgb, var(--warning-color, #ffa600) 55%, var(--primary-text-color, #212121));
      }
      .explain {
        margin-top: 2px;
        font-size: 12px;
      }
      .item.cancelled {
        opacity: 0.65;
      }
      .row-label.day {
        margin-top: 4px;
      }
      .more {
        align-self: center;
      }
    `],k([x()],H.prototype,"_selected",void 0),k([x()],H.prototype,"_override",void 0),k([x()],H.prototype,"_error",void 0),k([x()],H.prototype,"_loading",void 0),k([x()],H.prototype,"_showCancelled",void 0),k([x()],H.prototype,"_events",void 0),k([x()],H.prototype,"_calls",void 0),H=k([C("dc-history-section")],H);export{H as DcHistorySection};
