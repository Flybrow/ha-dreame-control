// Point d'entrée du bundle : panneau latéral + carte Lovelace.

// En premier : protège contre un second chargement du bundle dans la même page.
import "./define-guard";
import { registerCard } from "./card/card";
import "./card/tile-card";
import "./panel/panel";

registerCard();
