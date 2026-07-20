/**
 * config/countries.js
 * -----------------------------------------------------------
 * Liste des pays actuellement autorisés à utiliser ChatSAM.
 * Cette liste est aussi stockée en base (table
 * chatsam_allowed_countries) pour permettre une gestion
 * dynamique depuis le tableau de bord administrateur.
 *
 * Pour ajouter un pays plus tard :
 *  1. L'ajouter ici (fallback / valeurs par défaut)
 *  2. L'ajouter dans le dashboard admin (table en BDD)
 * Le reste du code (validation d'inscription, filtres, etc.)
 * lit toujours la table BDD en priorité — ce fichier ne sert
 * que de référence / valeurs par défaut au premier lancement.
 * -----------------------------------------------------------
 */

module.exports = {
    DEFAULT_ALLOWED_COUNTRIES: [
        { name: 'Haiti', code: 'HT', prefix: '+509' },
        { name: 'Etats-Unis', code: 'US', prefix: '+1' },
        { name: 'Canada', code: 'CA', prefix: '+1' },
        { name: 'France', code: 'FR', prefix: '+33' },
        { name: 'Republique Dominicaine', code: 'DO', prefix: '+1809' },
        { name: 'Bresil', code: 'BR', prefix: '+55' },
        { name: 'Mexique', code: 'MX', prefix: '+52' },
    ],
};