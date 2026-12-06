// Après une mise à jour sans rechargement complet, une page peut charger le
// bundle une deuxième fois (adresse avec une autre empreinte) : redéfinir nos
// éléments lèverait une erreur et casserait la page. On ignore alors la
// redéfinition de NOS éléments (préfixes dc- et dreame-control-) seulement ;
// l'ancienne version reste active jusqu'au rechargement proposé.

const OURS = /^(dc-|dreame-control-)/;
const registry = window.customElements;
const define = registry.define.bind(registry);

registry.define = (name: string, ctor: CustomElementConstructor, options?: ElementDefinitionOptions) => {
  if (OURS.test(name) && registry.get(name)) return;
  define(name, ctor, options);
};
