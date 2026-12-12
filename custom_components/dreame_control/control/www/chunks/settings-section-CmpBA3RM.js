import{V as t,o as e,s as i,_ as s,b as o,r as a,t as r,c as n,l as c,ak as d,S as l,j as h,ba as _,bb as u,bc as m,bd as p,aY as v,g,be as f,C as y,aN as b,bf as $,bg as w,aO as x,a9 as k,aV as S,aM as I,a6 as R,bh as A,aQ as E,aT as j,aR as z,aX as O,aZ as N,M,bi as C,bj as q,bk as T,bl as L,$ as J,a1 as U,ab as B,ad as D,ac as F}from"../dreame-control.js";import{t as Z,b as V,m as W}from"./automation-build-BQL0L7iX.js";const G=t=>t>=-50?"excellent":t>=-60?"good":t>=-70?"fair":"weak";function H(t,e){const i=e?.attributes??{},s=i.ap&&"object"==typeof i.ap?i.ap:{},o=[],a=(t,e)=>{const i=(t=>"number"==typeof t&&Number.isFinite(t)?String(t):"string"==typeof t&&t.trim()?t.trim():void 0)(e);i&&o.push({label:t,value:i})};a("info_model",t.model),a("info_firmware",t.firmware),a("info_wifi",s.ssid);const r="number"==typeof s.rssi?s.rssi:Number.parseInt(String(s.rssi??""),10);return Number.isFinite(r)&&r<0&&o.push({label:"info_signal",value:`${r} dBm`,level:G(r)}),a("info_ip",s.ip),a("info_timezone",i.timezone),a("info_voice",i.voice_packet_id),o}const P={excellent:"signal_excellent",good:"signal_good",fair:"signal_fair",weak:"signal_weak"},Q=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),X=(t,e)=>{const i=(t=>{const e=[...new Set(t.map(t=>t.from))].sort((t,e)=>e.length-t.length);return e.length?new RegExp(`(^|(?:^|[^\\w.])states\\.|[^\\w.])(${e.map(Q).join("|")})(?![\\w])`,"g"):void 0})(e);if(!i)return{config:t,changed:!1};const s=new Map(e.map(t=>[t.from,t.to]));let o=!1;const a=t=>{if("string"==typeof t){const e=t.replace(i,(t,e,i)=>e+(s.get(i)??i));return e!==t&&(o=!0),e}return Array.isArray(t)?t.map(a):t&&"object"==typeof t?Object.fromEntries(Object.entries(t).map(([t,e])=>[t,a(e)])):t},r=a(t);return{config:o?r:t,changed:o}},Y=/^dreame_vacuum\.([a-z0-9_]+)$/,K=["device_id","area_id","floor_id","label_id"],tt=t=>{if(null==t)return[];const e="string"==typeof t?t.split(","):Array.isArray(t)?t:void 0;return e&&e.every(t=>"string"==typeof t&&!t.includes("{"))?e.map(t=>t.trim()).filter(Boolean):void 0},et=(t,e,i)=>{const s=Y.exec(t[e]);if(!s||!i.services.has(s[1]))return;const o=[t,t.target,t.data].filter(t=>t&&"object"==typeof t);if(o.some(t=>K.some(e=>null!=t[e])))return;const a=o.map(t=>tt(t.entity_id));if(a.some(t=>void 0===t))return;const r=a.flat();return r.length&&r.every(t=>i.robotEntities.has(t))?`dreame_control.${s[1]}`:void 0},it=new Set(["consumable","drainage_status","error","information","low_water","task_status","warning"]),st=/^dreame_vacuum_([a-z_]+)$/,ot=(t,e)=>{const i=(t=>Array.isArray(t)?{renames:t,robotEntities:new Set,services:new Set}:t)(e),s=X(t,i.renames);let o=s.changed,a=!1;const r=i.source,n=t=>{if("string"==typeof t)return r&&"unknown"!==r&&(r.deviceIds.has(t)||r.registryIds.has(t))&&(a=!0),t;if(Array.isArray(t))return t.map(n);if(t&&"object"==typeof t){const e=t;"unknown"===r&&null!=e.device_id&&(a=!0);const s=Object.fromEntries(Object.entries(e).map(([t,e])=>[t,n(e)]));if(null!=e.event_type){const t=((t,e)=>{const i=Array.isArray(t.event_type)?t.event_type:[t.event_type];if(!i.some(t=>"string"==typeof t&&st.test(t)))return;const s=tt(t.event_data?.entity_id);if(void 0===s||!s.every(t=>e.robotEntities.has(t)))return null;if(0===s.length&&("unknown"===e.source||!1!==e.source?.otherRobots))return null;const o=[];for(const t of i){const e="string"==typeof t?st.exec(t):null;if(e){if(!it.has(e[1]))return null;o.push(`dreame_control_${e[1]}`)}else o.push(t)}return Array.isArray(t.event_type)?o:o[0]})(e,i);null===t?a=!0:void 0!==t&&(s.event_type=t,o=!0)}for(const t of["action","service"]){if("string"!=typeof e[t]||!Y.test(e[t]))continue;const r=et(e,t,i);r?(s[t]=r,o=!0):a=!0}return s}return t},c=n(s.config);return{config:o?c:t,changed:o,manual:a}},at=(t,e)=>{const i=[],s=[];for(const o of t){if(!o.config)continue;const{config:t,changed:a,manual:r}=ot(o.config,e);a&&o.id&&i.push({automation:o,config:t}),(r||a&&!o.id)&&s.push(o)}return{editable:i,manual:s}},rt=async(t,e,i)=>{let s;try{s=await i.get(t)}catch(t){return(t=>404===t?.status_code)(t)?"manual":"failed"}const{config:o,changed:a}=ot(s,e);if(!a)return"unchanged";try{return await i.save(t,o),"updated"}catch{return"failed"}},nt=t=>`dreame_control.migration_fix.${t}`,ct=t=>Array.isArray(t)&&t.every(t=>"string"==typeof t),dt=(t,e)=>{try{t?.removeItem(nt(e))}catch{}},lt=t=>`dreame_control.migration_fix_dismissed.${t}`,ht=t=>t.map(t=>t.id??t.name),_t=(t,e)=>{try{const i=JSON.parse(t?.getItem(lt(e))??"[]");return new Set(ct(i)?i:[])}catch{return new Set}},ut=()=>{try{return window.localStorage}catch{return}};let mt=class extends n{constructor(){super(...arguments),this._details=!1,this._busy=!1}_t(t,e){return c(this.hass,t,e)}connectedCallback(){if(super.connectedCallback(),this.hass&&this.device&&d(this.hass)){const t=this.hass,e=this.device,i=l(t,e);i.then(t=>this._automations=t).catch(t=>this._automationsError=h(t,this.hass)),_(t,e.entry_id).then(t=>this._plan=t).catch(()=>this._plan={available:!1}).then(async()=>{if(!this._plan?.available)return this._loadRepair(i);try{this._source=((t,e)=>{const i=new Set(e),s=t.filter(t=>"dreame_vacuum"===t.platform&&!!t.device_id&&i.has(t.device_id)),o=t.some(t=>"dreame_vacuum"===t.platform&&!!t.device_id&&!i.has(t.device_id));return{deviceIds:[...new Set(s.map(t=>t.device_id))],registryIds:s.map(t=>t.id),otherRobots:o}})(await u(t),e.device_ids??[])}catch{this._source="unknown"}})}}_robotEntities(){return Object.values(this.device?.entities??{}).flatMap(t=>Object.values(t))}_context(t,e){return{renames:(i={renames:t,robotEntities:this._robotEntities(),services:this.hass?.services?.[m],source:e}).renames,robotEntities:new Set([...i.robotEntities,...i.renames.map(t=>t.to)]),services:new Set(Object.keys(i.services??{})),source:i.source&&"unknown"!==i.source?{deviceIds:new Set(i.source.deviceIds),registryIds:new Set(i.source.registryIds),otherRobots:i.source.otherRobots}:i.source};var i}async _loadRepair(t){const e=this.hass,i=this.device;if(!e||!i)return;const s=((t,e)=>{try{const i=JSON.parse(t?.getItem(nt(e))??"null"),s=i?.renames;if(!(Array.isArray(s)&&s.every(t=>"string"==typeof t?.from&&"string"==typeof t?.to)&&ct(i.deviceIds)&&ct(i.registryIds)))return;return{renames:s.map(t=>({from:t.from,to:t.to})),deviceIds:i.deviceIds,registryIds:i.registryIds,..."boolean"==typeof i.otherRobots?{otherRobots:i.otherRobots}:{}}}catch{return}})(ut(),i.entry_id);try{const r=s?await p(e):await(t??l(e,i)),n=this._context(s?(o=s.renames,a=await(async t=>{const e=new Set(Object.keys(t.states));try{for(const i of await u(t))e.add(i.entity_id)}catch{}return e})(e),o.filter(t=>!a.has(t.from))):[],s??void 0),{editable:c,manual:d}=at(r,n);!s||c.length||d.length?(c.length||s&&d.length)&&!((t,e,i)=>{const s=_t(t,e);return i.every(t=>s.has(t))})(ut(),i.entry_id,ht([...c.map(t=>t.automation),...d]))?this._repair={pending:s,automations:r,context:n}:this._repair=void 0:(dt(ut(),i.entry_id),this._repair=void 0)}catch{this._repair=void 0}var o,a}async _fixAutomations(t,e){const i=this.hass,{editable:s,manual:o}=at(t,e);let a=0,r=0;const n=new Set(o.map(t=>t.name)),c={get:t=>i.callApi("GET",`config/automation/config/${encodeURIComponent(t)}`),save:(t,e)=>i.callApi("POST",`config/automation/config/${encodeURIComponent(t)}`,e)};for(const{automation:t}of s){const i=await rt(t.id,e,c);"updated"===i?a+=1:"manual"===i?n.add(t.name):"failed"===i&&(r+=1)}return s.length||o.length?(v(),{text:this._t("migration_automations_done",{count:a,failed:r,manual:n.size}),problem:r>0||n.size>0,failed:r}):{problem:!1,failed:r}}async _run(){if(!this.hass||!this.device||!this._plan)return;const t=this._state();if("loading"===t||"busy"===t||"nothing"===t)return;if("without_automations"===t&&!confirm(this._t("migration_confirm_without_automations")))return;if(!confirm(this._t("migration_confirm")))return;const e=this.device.entry_id,i=(this._plan.renames??[]).map(t=>({from:t.from,to:t.to})),s=this._source;((t,e,i)=>{try{t?.setItem(nt(e),JSON.stringify(i))}catch{}})(ut(),e,{renames:i,deviceIds:s&&"unknown"!==s?s.deviceIds:[],registryIds:s&&"unknown"!==s?s.registryIds:[],otherRobots:"unknown"===s||void 0===s||!!s.otherRobots}),this._busy=!0,this._message=void 0;try{const t=await this.hass.callWS({type:`${m}/migration/run`,entry_id:e});let o=this._t("migration_done",{count:t.renamed,failed:t.failed.length});const a=((t,e)=>{const i=new Set(e.map(t=>t.entity));return t.filter(t=>!i.has(t.from))})(i,t.failed),r=await this._fixAutomations(this._automations??[],this._context(a,s));r.text&&(o+=" "+r.text),this._automationsError&&(o+=" "+this._t("migration_automations_unreadable",{error:this._automationsError})),r.failed||this._automationsError||dt(ut(),e),this._message={text:o,error:r.problem||!!this._automationsError},this._plan={available:!1},g(this,f)}catch(t){this._message={text:this._t("error_prefix",{error:h(t,this.hass)}),error:!0}}finally{this._busy=!1}}async _runRepair(){const t=this._repair;if(t&&this.hass&&this.device&&!this._busy){this._busy=!0,this._message=void 0;try{const e=await this._fixAutomations(t.automations,t.context);e.failed||dt(ut(),this.device.entry_id),this._message={text:e.text??this._t("migration_repair_nothing"),error:e.problem},this._repair=void 0}catch(t){this._message={text:this._t("error_prefix",{error:h(t,this.hass)}),error:!0}}finally{this._busy=!1}}}_dismissRepair(){if(this.device&&this._repair){const{editable:t,manual:e}=at(this._repair.automations,this._repair.context);((t,e,i)=>{try{t?.setItem(lt(e),JSON.stringify([...new Set([..._t(t,e),...i])]))}catch{}})(ut(),this.device.entry_id,ht([...t.map(t=>t.automation),...e])),dt(ut(),this.device.entry_id)}this._repair=void 0}_state(){return(t={busy:this._busy,renames:this._plan?.renames?.length??0,automationsLoaded:void 0!==this._automations&&void 0!==this._source,automationsError:!!this._automationsError}).renames?t.busy?"busy":t.automationsError?"without_automations":t.automationsLoaded?"ready":"loading":"nothing";var t}updated(){this.toggleAttribute("hidden",!(this._plan?.available||this._message||this._repair))}render(){const i=this._plan;if(this._message)return y(this._message);if(!i?.available)return this._repair?this._renderRepair(this._repair):t;const s=i.renames??[],o=i.unmatched??[];return e`
      <h3 class="block-title">${this._t("migration_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">
          ${i.resume?this._t("migration_resume",{count:s.length}):this._t("migration_text",{source:i.source_title??"Dreame Vacuum",count:s.length})}
        </div>
        ${o.length?e`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_unmatched",{count:o.length})}</div>
              <div class="sub" style="max-height:120px;overflow:auto;font-family:monospace;font-size:12px">
                ${o.map(t=>e`<div>${t}</div>`)}
              </div>`:t}
        ${this._automationsError?e`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">
              ${this._t("migration_automations_unreadable",{error:this._automationsError})}
            </div>`:void 0===this._automations&&s.length?e`<div class="hint" style="margin-top:8px">${this._t("loading")}</div>`:this._renderAutomations(s)}
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${()=>this._details=!this._details}>
          ${this._t(this._details?"migration_hide":"migration_show")}
        </button>
        ${this._details?e`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${s.map(t=>e`<div>${t.from} → <b>${t.to}</b></div>`)}
            </div>`:t}
        <button class="btn primary" style="margin-top:8px" ?disabled=${["nothing","busy","loading"].includes(this._state())} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `}_renderRepair(i){const{editable:s,manual:o}=at(i.automations,i.context);return e`
      <h3 class="block-title">${this._t("migration_repair_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">${this._t("migration_repair_text")}</div>
        ${this._renderAffected(s,o)}
        <div class="actions" style="margin-top:8px">
          ${s.length?e`<button class="btn primary" ?disabled=${this._busy} @click=${this._runRepair}>${this._t("migration_repair_run")}</button>`:t}
          <button class="btn" ?disabled=${this._busy} @click=${this._dismissRepair}>${this._t("migration_repair_dismiss")}</button>
        </div>
      </div>
    `}_renderAutomations(e){if(!this._automations||void 0===this._source)return t;const{editable:i,manual:s}=at(this._automations,this._context(e,this._source));return this._renderAffected(i,s)}_renderAffected(i,s){return i.length||s.length?e`
      ${i.length?e`<div class="hint" style="margin-top:8px">${this._t("migration_automations",{count:i.length})}</div>
            <div class="sub" style="max-height:120px;overflow:auto;font-size:12px">
              ${i.map(({automation:t})=>e`<div>${t.name}</div>`)}
            </div>`:t}
      ${s.length?e`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_automations_manual",{count:s.length})}</div>
            <div class="sub" style="font-size:12px">${s.map(t=>e`<div>${t.name}</div>`)}</div>`:t}
    `:t}};mt.styles=i,s([o({attribute:!1})],mt.prototype,"hass",void 0),s([o({attribute:!1})],mt.prototype,"device",void 0),s([a()],mt.prototype,"_plan",void 0),s([a()],mt.prototype,"_details",void 0),s([a()],mt.prototype,"_busy",void 0),s([a()],mt.prototype,"_message",void 0),s([a()],mt.prototype,"_automations",void 0),s([a()],mt.prototype,"_automationsError",void 0),s([a()],mt.prototype,"_source",void 0),s([a()],mt.prototype,"_repair",void 0),mt=s([r("dc-migration-card")],mt);const pt=(t,e)=>t.robot_id&&e.robot_id?t.robot_id!==e.robot_id:t.entry_id?t.entry_id!==e.entry_id:t.device!==e.name,vt=(t,e,i)=>null==t?e?.floorId:b(t,e,i)??void 0,gt=t=>t.flatMap(t=>{if(!t||"object"!=typeof t)return[];const e=t;let i;try{i=$(e.id)?w(e):void 0}catch{i=void 0}return i?[{id:e.id,schedule:i}]:[]}),ft=t=>JSON.stringify([t.time.slice(0,5),[...t.days].sort(),t.mode,[...t.rooms].sort((t,e)=>t-e),t.zones,t.mapId,t.suction,t.repeats,Object.entries(t.settings??{}).sort(([t],[e])=>t.localeCompare(e)),t.presence,"wait"===t.presence?t.waitHours:null,t.notToday,t.timeEnabled,[...t.extraTimes].sort(),t.triggers,t.conditions]),yt=(t,e)=>{const i=new Set(e.map(t=>t.id).filter(t=>!!t)),s=Object.entries(t).filter(([t])=>t.startsWith("automation.")).map(([,t])=>t.attributes.id).filter(t=>"string"==typeof t&&!i.has(t));return new Set(s)},bt="dreame-control-backup",$t=t=>Array.isArray(t),wt=t=>{const e=t.map(t=>t[0]),i=t.map(t=>t[1]);return[Math.min(...e),Math.min(...i),Math.max(...e),Math.max(...i)]};let xt=class extends n{constructor(){super(...arguments),this._busy=!1}_t(t,e){return c(this.hass,t,e)}async _export(){if(this.hass&&this.device&&(!this.model?.angledZones||confirm(this._t("export_angled_confirm")))){this._busy=!0;try{const t=this.model,e=(await l(this.hass,this.device)).filter(t=>t.simple&&t.config).map(t=>t.config),i={format:bt,version:1,created:(new Date).toISOString(),device:this.device.name,robot_id:this.device.robot_id,entry_id:this.device.entry_id,map_id:t?.floorId??null,restrictions:t?{walls:t.walls.map(t=>t.slice(0,4)),zones:t.noGo.map(wt),no_mops:t.noMop.map(wt)}:null,history:await k(this.hass,this.device.entry_id),automations:e},s=new Blob([JSON.stringify(i,null,2)],{type:"application/json"}),o=document.createElement("a");o.href=URL.createObjectURL(s),o.download=`dreame-control-${this.device.name.replace(/\W+/g,"-").toLowerCase()}-${i.created.slice(0,10)}.json`,o.click(),window.setTimeout(()=>URL.revokeObjectURL(o.href),1e4),this._message={text:this._t("export_done",{count:e.length})}}catch(t){this._message={text:this._t("error_prefix",{error:h(t,this.hass)}),error:!0}}finally{this._busy=!1}}}async _pick(t){const e=t.target,i=e.files?.[0];var s;if(e.value="",i)try{const t=JSON.parse(await i.text());if(!((s=t)&&s.format===bt&&$t(s.automations)&&$t(s.history??[])&&(null==s.restrictions||$t(s.restrictions.walls)&&$t(s.restrictions.zones)&&$t(s.restrictions.no_mops))))throw new Error(this._t("import_invalid"));this._pending=t,this._message=void 0}catch(t){this._message={text:this._t("error_prefix",{error:h(t,this.hass)}),error:!0}}}get _floors(){const t=this.device&&S(this.device);return I(t?this.hass?.states[t]:void 0)}_otherRobot(t){return!this.device||pt(t,this.device)}_zonesBlocked(t){return this.device?((t,e,i,s)=>pt(t,e)?"import_zones_other_robot":null!=t.map_id&&i&&vt(t.map_id,i,s)!==i.floorId?"import_zones_other_map":void 0)(t,this.device,this.model,this._floors):"import_zones_other_robot"}async _restoreZones(){const t=this._pending;if(t?.restrictions&&this.hass&&this.device&&!this._zonesBlocked(t)&&(null!=t.map_id||confirm(this._t("import_zones_no_map")))&&confirm(this._t("import_zones_confirm"))){this._busy=!0;try{const e=await R(this.hass,this.device.entry_id,t.restrictions,vt(t.map_id,this.model,this._floors)),i=!1===e?.confirmed?` ${this._t("saved_unconfirmed")}`:"";let s=0;try{s=t.history?.length?(await A(this.hass,this.device.entry_id,t.history)).added:0}catch(t){return void(this._message={text:this._t("import_versions_failed",{error:h(t,this.hass)})+i,error:!0})}const o=s?this._t("import_done_history",{count:s}):this._t("import_done");this._message={text:o+i}}catch(t){const e="other_map"===t.code?this._t("error_other_floor"):h(t,this.hass);this._message={text:this._t("error_prefix",{error:e}),error:!0}}finally{this._busy=!1}}}async _restoreAutomations(){const t=this._pending,e=this.device&&S(this.device);if(!(t&&this.hass&&this.device&&e&&confirm(this._t("import_automations_confirm"))))return;const i=gt(t.automations),s=Z(this.device,e),o=s.suction?this.hass.states[s.suction]:void 0,a=o?.attributes.options??[];this._busy=!0;let r=0,n=0;const c=[];try{const e=await l(this.hass,this.device),o=((t,e)=>{const i=new Set(e.existing.filter(t=>t.simple).map(t=>ft(t.simple)));return t.map(({id:t,schedule:s})=>{if(e.otherRobot&&x(s))return{action:"skip",reason:"other_robot_rooms"};const o={...s,suction:(a=s.suction,r=e.suctions,!a||r.length&&!r.includes(a)?null:a),mapId:e.otherRobot?null:b(s.mapId,e.live,e.knownFloors)};var a,r;const n=e.otherRobot?void 0:e.existing.find(e=>e.id===t);return n&&!n.simple?{action:"skip",reason:"advanced"}:e.otherRobot||n||!e.foreignIds?.has(t)?!n&&i.has(ft(o))?{action:"skip",reason:"duplicate"}:(i.add(ft(o)),{action:"save",id:e.otherRobot?e.newId():t,schedule:o,current:n}):{action:"skip",reason:"foreign"}})})(i,{otherRobot:this._otherRobot(t),existing:e,suctions:a,live:this.model,knownFloors:this._floors,newId:E,foreignIds:yt(this.hass.states,e)});for(const t of o){if("skip"===t.action){n++;continue}const e=V(t.schedule,s,t.id,j(z(this.device,this._t("robot_name")),t.schedule.time)),i=W(t.current?.config,e,null===t.schedule.presenceEntities||void 0),o=await O(this.hass,i,()=>this.hass);o&&c.push(o),r++}this._message=c.length?{text:this._t("category_not_applied",{error:c[0]===N?this._t("automation_not_found_yet"):c[0]}),error:!0}:{text:n?this._t("import_done_skipped",{count:n}):this._t("import_done")}}catch(t){this._message={text:this._t("import_partial",{done:r,total:i.length,error:h(t,this.hass)}),error:!0}}finally{this._busy=!1,r&&v()}}render(){const i=this._pending,s=i?gt(i.automations):[],o=i?i.automations.length-s.length:0,a=i?this._zonesBlocked(i):void 0,r=i&&this._otherRobot(i)?s.filter(t=>x(t.schedule)).length:0;return e`
      <h3 class="block-title">${this._t("backup_title")}</h3>
      <div class="hint">${this._t("backup_hint")}</div>
      <div class="actions">
        <button class="btn" ?disabled=${this._busy} @click=${this._export}>${this._t("export")}</button>
        <label
          class="btn"
          tabindex="0"
          role="button"
          @keydown=${t=>{"Enter"!==t.key&&" "!==t.key||(t.preventDefault(),t.currentTarget.querySelector("input")?.click())}}
          >${this._t("import")}<input type="file" accept="application/json,.json" hidden @change=${this._pick}
        /></label>
      </div>
      ${i?e`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
            <div class="sub">${this._t("import_summary",{date:M(this.hass,new Date(i.created),{dateStyle:"medium",timeStyle:"short"}),device:i.device})}</div>
            ${C(this._otherRobot(i)?this._t("import_other_device"):void 0)}
            ${r?e`<div class="hint">${this._t("import_other_robot_rooms",{count:r})}</div>`:t}
            ${s.length?e`<div class="list">
                  ${s.map(({schedule:t})=>e`<div class="item"><div class="grow title">${t.time} · ${t.name||this._t("robot_name")}</div></div>`)}
                </div>`:t}
            ${o?e`<div class="hint">${this._t("import_skipped",{count:o})}</div>`:t}
            ${i.restrictions&&a?e`<div class="hint">${this._t(a)}</div>`:t}
            <div class="actions">
              ${i.restrictions?e`<button class="btn" ?disabled=${this._busy||!!a} @click=${this._restoreZones}>
                    ${this._t("import_zones",{count:i.restrictions.zones.length+i.restrictions.no_mops.length+i.restrictions.walls.length})}
                  </button>`:t}
              ${s.length?e`<button class="btn" ?disabled=${this._busy} @click=${this._restoreAutomations}>
                    ${this._t("import_automations",{count:s.length})}
                  </button>`:t}
            </div>
          </div>`:t}
      ${y(this._message)}
    `}};xt.styles=i,s([o({attribute:!1})],xt.prototype,"hass",void 0),s([o({attribute:!1})],xt.prototype,"device",void 0),s([o({attribute:!1})],xt.prototype,"model",void 0),s([a()],xt.prototype,"_pending",void 0),s([a()],xt.prototype,"_busy",void 0),s([a()],xt.prototype,"_message",void 0),xt=s([r("dc-backup-card")],xt);let kt=class extends n{_t(t,e){return c(this.hass,t,e)}connectedCallback(){super.connectedCallback(),this._load().catch(t=>this._error=h(t,this.hass))}async _load(){this.hass&&this.device&&(this._data=await q(this.hass,this.device.entry_id))}async _set(t){if(!this._data||!this.hass||!this.device)return;const e=this._data,i={...e.settings,...t};this._data={...e,settings:i};try{const t=await T(this.hass,this.device.entry_id,i);L(this.device.entry_id),t&&this._data&&(this._data={...this._data,settings:{...this._data.settings,...t}}),this._error=void 0}catch(t){this._error=h(t,this.hass);try{await this._load()}catch{this._data=e}this.requestUpdate()}}_toggleTarget(t){const e=this._data.settings.notify_targets;this._set({notify_targets:e.includes(t)?e.filter(e=>e!==t):[...e,t]})}_friendly(t){return this.hass?.states[t]?.attributes.friendly_name??t}render(){const i=this._data;if(!i)return C(this._error);const s=i.settings,o=(t,i)=>e`<div class="item"><div class="grow title">${this._t(i)}</div>${J(s[t],()=>this._set({[t]:!s[t]}),this._t(i))}</div>`;return e`
      <h3 class="block-title">${this._t("notifications_title")}</h3>
      ${i.notify_services.length?e`<div class="hint">${this._t("notify_targets")}</div>
            <div class="list">
              ${i.notify_services.map(t=>e`<div class="item">
                  <div class="grow title">${t.replace(/^mobile_app_/,"").replace(/_/g," ")}</div>
                  ${J(s.notify_targets.includes(t),()=>this._toggleTarget(t),t.replace(/^mobile_app_/,"").replace(/_/g," "))}
                </div>`)}
            </div>`:e`<div class="hint">${this._t("notify_none")}</div>`}
      ${s.notify_targets.length?e`<div class="list">
            ${o("notify_finished","notify_finished")} ${o("notify_error","notify_error")}
            ${o("notify_consumable","notify_consumable")}
          </div>`:t}
      <div class="item">
        <div class="grow title">${this._t("todo_list")}</div>
        <select
          aria-label=${this._t("todo_list")}
          .value=${s.todo_entity??""}
          @change=${t=>this._set({todo_entity:t.target.value||null})}
        >
          <option value="" ?selected=${!s.todo_entity}>${this._t("todo_none")}</option>
          ${i.todo_entities.map(t=>e`<option value=${t} ?selected=${s.todo_entity===t}>${this._friendly(t)}</option>`)}
        </select>
      </div>
      <div class="item">
        <div class="grow title">${this._t("wear_threshold")}</div>
        <select
          aria-label=${this._t("wear_threshold")}
          .value=${String(s.consumable_threshold)}
          @change=${t=>this._set({consumable_threshold:Number(t.target.value)})}
        >
          ${[...new Set([5,10,15,20,30,s.consumable_threshold])].sort((t,e)=>t-e).map(t=>e`<option value=${t} ?selected=${s.consumable_threshold===t}>${t} %</option>`)}
        </select>
      </div>
      ${C(this._error)}

      <h3 class="block-title">${this._t("assist_title")}</h3>
      <div class="hint">${this._t("assist_hint")}</div>
    `}};kt.styles=i,s([o({attribute:!1})],kt.prototype,"hass",void 0),s([o({attribute:!1})],kt.prototype,"device",void 0),s([a()],kt.prototype,"_data",void 0),s([a()],kt.prototype,"_error",void 0),kt=s([r("dc-notifications-card")],kt);const St=[{title:"group_dnd",match:/^dnd/},{title:"group_station",match:/(auto_empty|dust_collect|self_clean|drying|auto_water|auto_add_detergent|auto_mount|station|washing|drainage|hot_water|wash)/},{title:"group_carpet",match:/carpet/},{title:"group_cleaning",match:/(suction|water_volume|cleaning_mode|cleaning_route|mop|wetness|resume_cleaning|cleangenius|tight_mopping|cleaning_times|side_reach|intensive|edge|collision|obstacle|pet|stain)/},{title:"group_sound",match:/(volume|voice|sound|audio)/},{title:"group_map",match:/(multi_floor|map_rotation|mapping|map_)/},{title:"group_security",match:/(child_lock|camera|light|led)/},{title:"group_other",match:/./}],It=/^(room_\d+_|selected_map$|reset_|clear_warning$|customized_cleaning$|cleaning_sequence$|start_mapping$|start_fast_mapping$|shortcut_\d+$)/,Rt=["switch","select","number","time","button"],At=/^(water_tank_draining|empty_water_tank|base_station_self_repair|backup_saved_map)$/,Et=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();let jt=class extends U{constructor(){super(...arguments),this._query=""}render(){const i=this.hass,s=this.device;if(!i||!s)return t;const o=Et(this._query),a=new Map;for(const t of Rt)for(const[e,r]of Object.entries(s.entities[t]??{})){if(It.test(e)||!B(i.states[r]))continue;const t=St.find(t=>t.match.test(e)).title;o&&!Et(`${D(i.states[r],s.name)} ${this.t(t)}`).includes(o)||(a.has(t)||a.set(t,[]),a.get(t).push({key:e,id:r}))}return e`
      <div class="block">
        <input
          class="search"
          type="search"
          .value=${this._query}
          placeholder=${this.t("settings_search")}
          aria-label=${this.t("settings_search")}
          @input=${t=>this._query=t.target.value}
        />
        ${o&&!a.size?e`<div class="hint">${this.t("settings_no_match",{text:this._query.trim()})}</div>`:t}
      </div>
      <dc-migration-card class="block" ?console=${this.hasAttribute("console")} .hass=${i} .device=${s}></dc-migration-card>
      ${St.filter(t=>a.has(t.title)).map(t=>e`
          <div class="block">
          <h3 class="block-title">${this.t(t.title)}</h3>
          <div class="list">
            ${a.get(t.title).map(({key:t,id:e})=>{const o=i.states[e];return F(i,o,D(o,s.name),At.test(t)?t=>this.t("confirm_action",{action:t}):void 0)})}
          </div>
          </div>
        `)}
      ${o?t:((i,s,o)=>{const a=H(i,s);return a.length?e`<div class="block">
    <h3 class="block-title">${o("device")}</h3>
    <div class="list">
      ${a.map(t=>e`<div class="item">
          <div class="grow title">${o(t.label)}</div>
          <div class="sub">${t.value}${t.level?` · ${o(P[t.level])}`:""}</div>
        </div>`)}
    </div>
  </div>`:t})(s,this.vacuum,t=>this.t(t))}
      ${d(i)?e`<div class="block"><dc-notifications-card ?console=${this.hasAttribute("console")} .hass=${i} .device=${s}></dc-notifications-card></div>
            <div class="block"><dc-backup-card ?console=${this.hasAttribute("console")} .hass=${i} .device=${s} .model=${this.model}></dc-backup-card></div>`:e`<div class="block"><div class="hint">${this.t("admin_only_settings")}</div></div>`}
    `}};jt.styles=i,s([a()],jt.prototype,"_query",void 0),jt=s([r("dc-settings-section")],jt);export{jt as DcSettingsSection};
