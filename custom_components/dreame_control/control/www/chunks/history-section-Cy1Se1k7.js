import{S as t,ar as s,as as e,at as i,f as a,au as r,M as o,h as n,e as h,o as d,A as c,av as l,s as _,_ as p,r as m,t as v}from"../dreame-control.js";const u={cleaning:"hist_cleaning",room_cleaning:"hist_room_cleaning",zone_cleaning:"hist_zone_cleaning",spot_cleaning:"hist_spot_cleaning",fast_mapping:"hist_fast_mapping",cruising:"hist_cruising",cruising_path:"hist_cruising",cruising_point:"hist_cruising",shortcut:"hist_shortcut",summon_clean:"hist_summon_clean"};let g=class extends t{constructor(){super(...arguments),this._loading=!1}mapState(){return this._override?{...s,override:this._override}:s}onOverrideClose(){this._selected=void 0,this._override=void 0}get _entries(){return e(this.hass,this.device)}_status(t){const s=u[t.toLowerCase().replace(/\s+/g,"_")];return s?this.t(s):t?i(this.hass,this.device,t)??this.t("hist_other",{status:t}):""}_date(t){return a(this.hass,t,{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}async _open(t){if(this.hass&&this.device)if(this._selected!==t.timestamp){this._selected=t.timestamp,this._loading=!0,this._error=void 0;try{const s=await r(this.hass,this.device.entry_id,t.index,t.timestamp);if(this._selected!==t.timestamp)return;this._override={model:new o(s.map,n(s.map,s.names,this.vacuum)),label:`${this._status(t.status)} · ${this._date(t.timestamp)}`}}catch(s){if(this._selected!==t.timestamp)return;this._error=this.t("error_prefix",{error:h(s,this.hass)}),this._selected=void 0}finally{this._selected!==t.timestamp&&void 0!==this._selected||(this._loading=!1)}}else this.onOverrideClose()}render(){const t=this._entries;return t.length?d`<div class="block">
      <div class="hint">${this.t("history_tap")}</div>
      ${this._error?d`<div role="status" aria-live="polite" class="message error">${this._error}</div>`:c}
      <div class="list">
        ${t.map(t=>d`<div
            class="item clickable ${this._selected===t.timestamp?"active":""}"
            role="button"
            tabindex="0"
            aria-pressed=${this._selected===t.timestamp?"true":"false"}
            @click=${()=>this._open(t)}
            @keydown=${l(()=>this._open(t))}
          >
            <div class="grow">
              <div class="title">${this._date(t.timestamp)}</div>
              <div class="sub">${this._status(t.status)} · ${t.duration} · ${t.area}</div>
            </div>
            ${this._selected===t.timestamp&&this._loading?d`<span class="hint">…</span>`:void 0===t.completed?c:d`<span class="badge ${t.completed?"":"warn"}">${t.completed?this.t("completed"):this.t("interrupted")}</span>`}
          </div>`)}
      </div>
    </div>`:d`<div class="hint center">${this.t("history_none")}</div>`}};g.styles=_,p([m()],g.prototype,"_selected",void 0),p([m()],g.prototype,"_override",void 0),p([m()],g.prototype,"_error",void 0),p([m()],g.prototype,"_loading",void 0),g=p([v("dc-history-section")],g);export{g as DcHistorySection};
